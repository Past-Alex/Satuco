import { randomInt } from 'node:crypto';
import { initializeApp } from 'firebase-admin/app';
import { FieldValue, getFirestore } from 'firebase-admin/firestore';
import { logger, setGlobalOptions } from 'firebase-functions/v2';
import { CallableRequest, HttpsError, onCall, onRequest } from 'firebase-functions/v2/https';
import { INITIAL_STATE, mergeConfig } from '../../src/data/defaultConfig';
import type { DeliveryOrder } from '../../src/types/restaurant';
import { buildOrderDetail, createOrderId } from '../../src/utils/orderMessage';
import { orderTotals } from '../../src/utils/orderTotals';
import { ATTEMPT_PATTERN, enabledMethods, OnlineMethod, PaidOrder, parsePaymentRequest, PaymentResult, StartResult } from '../../src/utils/payments';
import { dishLineTotal } from '../../src/utils/pricing';
import { restoreOrder } from '../../src/utils/repeatOrder';
import * as providers from './providers';

initializeApp();
const db = getFirestore();

// A ceiling for the bill if someone floods the store with requests
setGlobalOptions({ region: 'us-central1', maxInstances: 5, memory: '256MiB', timeoutSeconds: 60 });

const secrets = [
  providers.PAYPHONE_TOKEN,
  providers.PAYPHONE_STORE_ID,
  providers.PAYPAL_CLIENT_ID,
  providers.PAYPAL_SECRET,
  providers.PAYPAL_WEBHOOK_ID,
];

/** Addresses customers may be sent back to after paying. */
const SITES = ['https://satucolasempanas.com', 'https://www.satucolasempanas.com', 'https://satucoweb.web.app', 'https://satucoweb.firebaseapp.com'];

function siteOf(request: CallableRequest): string {
  const origin = request.rawRequest.headers.origin ?? '';
  const isLocalTest = process.env.FUNCTIONS_EMULATOR === 'true' && /^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(origin);
  if (SITES.includes(origin) || isLocalTest) return origin;
  throw new HttpsError('permission-denied', 'Esta página no puede cobrar pagos.');
}

/** `payments/{attempt}`: only this server reads or writes it. */
interface Payment {
  status: 'iniciado' | 'pagado' | 'cancelado' | 'pendiente' | 'revisar';
  method: OnlineMethod;
  cents: number;
  providerId: string;
  /** Number PayPhone gives the charge, known when the customer comes back */
  transactionId?: number;
  reference?: string;
  /** The customer started again: this one must not be charged any more */
  replaced?: boolean;
  isTest: boolean;
  /** What becomes `orders/{orderId}` once paid */
  order: Omit<DeliveryOrder, 'items' | 'packItems' | 'sauceItems' | 'bakingStylePreference' | 'paymentStatus' | 'createdAt'> & { detail: string };
}

const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const newAttempt = () => Array.from({ length: 15 }, () => ALPHABET[randomInt(ALPHABET.length)]).join('');
const paymentRef = (attempt: string) => db.collection('payments').doc(attempt);

const paidOrder = ({ order }: Payment, reference: string): PaidOrder => ({
  orderId: order.orderId,
  orderType: order.orderType,
  preferredTime: order.preferredTime,
  subtotal: order.subtotal,
  deliveryFee: order.deliveryFee,
  tipAmount: order.tipAmount,
  total: order.total,
  paymentMethod: order.paymentMethod,
  paymentStatus: 'pagado',
  paymentReference: reference,
  ...(order.couponCode ? { couponCode: order.couponCode } : {}),
  detail: order.detail,
  createdAt: new Date().toISOString(),
});

/** Asks the provider, checks the amount and, only then, creates the order. Safe to repeat. */
async function settle(attempt: string, transactionId: number, mayCharge: boolean): Promise<PaymentResult> {
  const ref = paymentRef(attempt);
  const payment = (await ref.get()).data() as Payment | undefined;
  if (!payment) throw new HttpsError('not-found', 'No encontramos ese pago.');
  if (payment.status === 'pagado') return { status: 'pagado', order: paidOrder(payment, payment.reference ?? '') };
  if (payment.method === 'tarjeta') {
    if (!transactionId) transactionId = payment.transactionId ?? 0;
    // Never came back from PayPhone, or started again: PayPhone returns the money by itself
    if (!transactionId || payment.replaced) return { status: 'cancelado' };
    // Kept before asking: if the answer is lost, we can still ask again
    if (transactionId !== payment.transactionId) await ref.update({ transactionId });
  }

  const outcome =
    payment.method === 'tarjeta'
      ? await providers.checkPayphone(attempt, transactionId)
      : await providers.checkPaypal(attempt, payment.providerId, mayCharge && !payment.replaced);

  /** Two answers can arrive at once: a confirmed payment is never undone. */
  const leaveUnpaid = (status: Payment['status'], result: PaymentResult): Promise<PaymentResult> =>
    db.runTransaction(async (transaction) => {
      const latest = (await transaction.get(ref)).data() as Payment;
      if (latest.status === 'pagado') return { status: 'pagado', order: paidOrder(latest, latest.reference ?? '') };
      transaction.update(ref, { status, updatedAt: FieldValue.serverTimestamp() });
      return result;
    });

  if (outcome.status !== 'pagado') return leaveUnpaid(outcome.status, outcome);

  if (outcome.attempt !== attempt || outcome.currency !== 'USD' || outcome.cents !== payment.cents) {
    logger.error('El pago no coincide con el pedido', { attempt, expected: payment.cents, received: outcome.cents });
    return leaveUnpaid('revisar', { status: 'pendiente' });
  }

  await db.runTransaction(async (transaction) => {
    const latest = (await transaction.get(ref)).data() as Payment;
    if (latest.status === 'pagado') return;
    transaction.create(db.collection('orders').doc(payment.order.orderId), {
      ...payment.order,
      paymentStatus: 'pagado',
      paymentReference: outcome.reference.slice(0, 60),
      createdAt: FieldValue.serverTimestamp(),
    });
    transaction.update(ref, { status: 'pagado', reference: outcome.reference, updatedAt: FieldValue.serverTimestamp() });
  });
  return { status: 'pagado', order: paidOrder(payment, outcome.reference) };
}

const unavailable = (error: unknown): HttpsError => {
  if (error instanceof HttpsError) return error;
  if (error instanceof providers.NotConfigured) {
    logger.error(`Falta configurar la clave ${error.message}`);
    return new HttpsError('failed-precondition', 'Esta forma de pago no está disponible por ahora. Elige otra.');
  }
  logger.error('Error con el proveedor de pagos', { message: (error as Error)?.message });
  return new HttpsError('unavailable', 'No pudimos comunicarnos con el servicio de pagos.');
};

/** Works out the total with the published prices and returns the address to pay at. */
export const iniciarPago = onCall({ secrets }, async (request): Promise<StartResult> => {
  const site = siteOf(request);
  const input = parsePaymentRequest(request.data);
  if (!input) throw new HttpsError('invalid-argument', 'Revisa los datos del pedido.');

  try {
    if (input.previousAttempt && (await paymentRef(input.previousAttempt).get()).exists) {
      const before = await settle(input.previousAttempt, 0, false);
      if (before.status !== 'cancelado') return before;
      await paymentRef(input.previousAttempt).update({ replaced: true });
    }

    const published = await db.collection('satuco_config').doc('main').get();
    const config = mergeConfig(INITIAL_STATE, published.data() ?? {});
    if (!enabledMethods(config.deunaConfig).includes(input.method)) {
      throw new HttpsError('failed-precondition', 'Esta forma de pago no está disponible por ahora. Elige otra.');
    }
    if (input.tipPercent !== 0 && !config.pricingRules.tipPercentages.includes(input.tipPercent)) {
      throw new HttpsError('invalid-argument', 'Revisa la propina.');
    }

    const cart = restoreOrder(input.cart, config);
    if (cart.incomplete) {
      throw new HttpsError('failed-precondition', 'Algún producto de tu carrito ya no está disponible. Revísalo y vuelve a intentar.');
    }
    const totals = orderTotals({ ...cart, orderType: input.orderType, tipPercent: input.tipPercent, couponCode: input.couponCode }, config);
    const cents = Math.round(totals.total * 100);
    if (cents < 100 || cents > 500_000) throw new HttpsError('failed-precondition', 'Este monto no se puede pagar en línea. Elige otra forma de pago.');
    if (cents !== Math.round(input.seenTotal * 100)) return { status: 'cambio', total: totals.total };

    const attempt = newAttempt();
    const isTest = input.method === 'paypal' && providers.isPaypalTest();
    const items = cart.items.map((item) => ({ ...item, lineTotal: dishLineTotal(item.dish, item.quantity, config.pricingRules) }));
    const order: Payment['order'] = {
      orderId: createOrderId(),
      orderType: input.orderType,
      customerName: input.customerName,
      customerPhone: input.customerPhone,
      ...(input.orderType === 'delivery' ? { customerAddress: input.customerAddress } : {}),
      preferredTime: (config.hero.deliveryTimeEstimate || '30-40 min').slice(0, 100),
      subtotal: totals.subtotal,
      deliveryFee: totals.deliveryFee,
      tipAmount: totals.tipAmount,
      total: totals.total,
      paymentMethod: input.method,
      ...(totals.couponDiscount > 0 && totals.coupon ? { couponCode: totals.coupon.code } : {}),
      ...(isTest ? { notes: 'PAGO DE PRUEBA: no se cobró dinero real.' } : {}),
      status: 'recibido',
      detail: buildOrderDetail({ ...cart, items } as unknown as DeliveryOrder).slice(0, 6000),
    };

    const tax = config.pricingRules.taxPercent > 0 ? Math.round(totals.taxAmount * 100) : 0;
    const tip = Math.round(totals.tipAmount * 100);
    const untaxed = tax > 0 ? Math.round((totals.deliveryFee + totals.packagingFee) * 100) : cents - tip;
    const charge: providers.Charge = {
      attempt,
      orderId: order.orderId,
      storeName: config.restaurantInfo.name,
      total: cents,
      tax,
      tip,
      untaxed,
      taxed: cents - tax - tip - untaxed,
      // PayPhone adds the attempt by itself; PayPal does not
      returnUrl: input.method === 'tarjeta' ? `${site}/pago/tarjeta` : `${site}/pago/paypal?pago=${attempt}`,
      cancelUrl: `${site}/pago/cancelado?pago=${attempt}`,
    };

    const { url, providerId } = await (input.method === 'tarjeta' ? providers.startPayphone(charge) : providers.startPaypal(charge));
    await paymentRef(attempt).create({
      status: 'iniciado',
      method: input.method,
      cents,
      providerId,
      isTest,
      order,
      createdAt: FieldValue.serverTimestamp(),
    } satisfies Payment & { createdAt: FieldValue });
    return { status: 'ir', url, attempt };
  } catch (error) {
    throw unavailable(error);
  }
});

/** The customer is back from the payment page: find out what happened. */
export const confirmarPago = onCall({ secrets }, async (request): Promise<PaymentResult> => {
  const { attempt, transactionId } = (request.data ?? {}) as Record<string, unknown>;
  if (typeof attempt !== 'string' || !ATTEMPT_PATTERN.test(attempt)) throw new HttpsError('invalid-argument', 'No encontramos ese pago.');
  const id = Number(transactionId ?? 0);
  if (!Number.isSafeInteger(id) || id < 0) throw new HttpsError('invalid-argument', 'No encontramos ese pago.');
  try {
    return await settle(attempt, id, true);
  } catch (error) {
    throw unavailable(error);
  }
});

/** PayPal tells us about a charge, in case its answer was lost or it took time to approve. */
export const avisoPaypal = onRequest({ secrets }, async (request, response) => {
  const rawBody = request.rawBody?.toString('utf8') ?? '';
  try {
    if (request.method !== 'POST' || !rawBody || !(await providers.isPaypalNotice(request.headers, rawBody))) {
      response.status(400).send('');
      return;
    }
    const event = JSON.parse(rawBody);
    const attempt = String(event.resource?.custom_id ?? '');
    if (String(event.event_type).startsWith('PAYMENT.CAPTURE.') && ATTEMPT_PATTERN.test(attempt) && (await paymentRef(attempt).get()).exists) {
      await settle(attempt, 0, false);
    }
    response.status(200).send('');
  } catch (error) {
    logger.error('Aviso de PayPal sin procesar', { message: (error as Error)?.message });
    response.status(500).send(''); // PayPal tries again later
  }
});
