import { defineSecret, defineString } from 'firebase-functions/params';

// Written by the owner with `firebase functions:secrets:set NAME`. Never in the repository.
export const PAYPHONE_TOKEN = defineSecret('PAYPHONE_TOKEN');
export const PAYPHONE_STORE_ID = defineSecret('PAYPHONE_STORE_ID');
export const PAYPAL_CLIENT_ID = defineSecret('PAYPAL_CLIENT_ID');
export const PAYPAL_SECRET = defineSecret('PAYPAL_SECRET');
export const PAYPAL_WEBHOOK_ID = defineSecret('PAYPAL_WEBHOOK_ID');

const PAYPAL_ENV = defineString('PAYPAL_ENV', {
  default: 'sandbox',
  description: '"sandbox" para pruebas o "live" para cobrar de verdad',
});

/** A secret that is not ready yet is stored as "pendiente", so the rest can be deployed. */
export class NotConfigured extends Error {}

const secret = (param: { value(): string; name: string }): string => {
  const value = param.value().trim();
  if (!value || value.toLowerCase() === 'pendiente') throw new NotConfigured(param.name);
  return value;
};

/** On this computer only the simulated providers exist: a test can never reach the real ones. */
function baseUrl(real: string, simulated: string): string {
  if (process.env.FUNCTIONS_EMULATOR !== 'true') return real;
  const simulator = process.env.SIMULATED_PROVIDERS_URL;
  if (!simulator || !/^http:\/\/(127\.0\.0\.1|localhost):\d+$/.test(simulator)) {
    throw new Error('SIMULATED_PROVIDERS_URL is required in the emulator');
  }
  return simulator + simulated;
}

const payphoneUrl = () => baseUrl('https://pay.payphonetodoesposible.com/api/button', '/payphone');
export const isPaypalTest = () => PAYPAL_ENV.value() !== 'live';
const paypalUrl = () => baseUrl(isPaypalTest() ? 'https://api-m.sandbox.paypal.com' : 'https://api-m.paypal.com', '/paypal');

interface Reply {
  ok: boolean;
  status: number;
  body: any;
}

async function call(url: string, init: RequestInit): Promise<Reply> {
  const response = await fetch(url, { ...init, signal: AbortSignal.timeout(20_000) });
  const body = await response.json().catch(() => null);
  return { ok: response.ok, status: response.status, body };
}

/** Error text for the log: codes only, no personal data. */
const reason = ({ status, body }: Reply) =>
  `${status} ${body?.errorCode ?? body?.name ?? ''} ${JSON.stringify(body?.errors ?? body?.details ?? '').slice(0, 300)}`;

export interface Charge {
  attempt: string;
  orderId: string;
  storeName: string;
  /** Cents. `total` is the sum of the others. */
  total: number;
  taxed: number;
  untaxed: number;
  tax: number;
  tip: number;
  returnUrl: string;
  cancelUrl: string;
}

export type Outcome =
  | { status: 'pagado'; cents: number; currency: string; attempt: string; reference: string }
  | { status: 'cancelado' }
  | { status: 'pendiente' };

// ------------------------------------------------------------- PayPhone

const payphoneHeaders = () => ({ Authorization: `Bearer ${secret(PAYPHONE_TOKEN)}`, 'Content-Type': 'application/json' });

export async function startPayphone(charge: Charge): Promise<{ url: string; providerId: string }> {
  const reply = await call(`${payphoneUrl()}/Prepare`, {
    method: 'POST',
    headers: payphoneHeaders(),
    body: JSON.stringify({
      amount: charge.total,
      amountWithTax: charge.taxed,
      amountWithoutTax: charge.untaxed,
      tax: charge.tax,
      service: 0,
      tip: charge.tip,
      currency: 'USD',
      storeId: secret(PAYPHONE_STORE_ID),
      clientTransactionId: charge.attempt,
      reference: `${charge.storeName} ${charge.orderId}`.slice(0, 100),
      responseUrl: charge.returnUrl,
      cancellationUrl: charge.cancelUrl,
      timeZone: -5,
    }),
  });
  if (!reply.ok || !reply.body?.payWithCard) throw new Error(`PayPhone Prepare: ${reason(reply)}`);
  return { url: reply.body.payWithCard, providerId: String(reply.body.paymentId ?? '') };
}

/** `transactionId` comes from the address PayPhone sends the customer back to. */
export async function checkPayphone(attempt: string, transactionId: number): Promise<Outcome> {
  const reply = await call(`${payphoneUrl()}/V2/Confirm`, {
    method: 'POST',
    headers: payphoneHeaders(),
    body: JSON.stringify({ id: transactionId, clientTxId: attempt }),
  });
  if (!reply.ok) throw new Error(`PayPhone Confirm: ${reason(reply)}`);
  const { statusCode, amount, currency, clientTransactionId, transactionId: reference } = reply.body ?? {};
  if (statusCode === 3) {
    return {
      status: 'pagado',
      cents: Number(amount),
      currency: String(currency),
      attempt: String(clientTransactionId),
      reference: String(reference),
    };
  }
  return { status: statusCode === 2 ? 'cancelado' : 'pendiente' };
}

// --------------------------------------------------------------- PayPal

async function paypalToken(): Promise<string> {
  const credentials = Buffer.from(`${secret(PAYPAL_CLIENT_ID)}:${secret(PAYPAL_SECRET)}`).toString('base64');
  const reply = await call(`${paypalUrl()}/v1/oauth2/token`, {
    method: 'POST',
    headers: { Authorization: `Basic ${credentials}`, 'Content-Type': 'application/x-www-form-urlencoded' },
    body: 'grant_type=client_credentials',
  });
  if (!reply.ok || !reply.body?.access_token) throw new Error(`PayPal token: ${reply.status}`);
  return reply.body.access_token;
}

async function paypal(path: string, init: { method: string; body?: string; requestId?: string }): Promise<Reply> {
  return call(`${paypalUrl()}${path}`, {
    method: init.method,
    body: init.body,
    headers: {
      Authorization: `Bearer ${await paypalToken()}`,
      'Content-Type': 'application/json',
      Prefer: 'return=representation',
      ...(init.requestId ? { 'PayPal-Request-Id': init.requestId } : {}),
    },
  });
}

export async function startPaypal(charge: Charge): Promise<{ url: string; providerId: string }> {
  const reply = await paypal('/v2/checkout/orders', {
    method: 'POST',
    requestId: `crear-${charge.attempt}`,
    body: JSON.stringify({
      intent: 'CAPTURE',
      purchase_units: [
        {
          custom_id: charge.attempt,
          description: `${charge.storeName} ${charge.orderId}`.slice(0, 127),
          amount: { currency_code: 'USD', value: (charge.total / 100).toFixed(2) },
        },
      ],
      payment_source: {
        paypal: {
          experience_context: {
            user_action: 'PAY_NOW',
            shipping_preference: 'NO_SHIPPING',
            locale: 'es-EC',
            return_url: charge.returnUrl,
            cancel_url: charge.cancelUrl,
          },
        },
      },
    }),
  });
  const links: { rel: string; href: string }[] = reply.body?.links ?? [];
  const url = links.find((link) => link.rel === 'payer-action' || link.rel === 'approve')?.href;
  if (!reply.ok || !url) throw new Error(`PayPal create: ${reason(reply)}`);
  return { url, providerId: String(reply.body.id) };
}

function paypalOutcome(order: any): Outcome {
  const unit = order?.purchase_units?.[0];
  const capture = unit?.payments?.captures?.[0];
  if (capture?.status === 'COMPLETED') {
    return {
      status: 'pagado',
      cents: Math.round(Number(capture.amount?.value) * 100),
      currency: String(capture.amount?.currency_code),
      attempt: String(capture.custom_id ?? unit?.custom_id),
      reference: String(capture.id),
    };
  }
  if (capture?.status === 'DECLINED' || capture?.status === 'FAILED') return { status: 'cancelado' };
  return { status: 'pendiente' };
}

/** Charges an order the customer has approved. Repeating it never charges twice. */
export async function checkPaypal(attempt: string, orderId: string, mayCharge: boolean): Promise<Outcome> {
  const path = `/v2/checkout/orders/${encodeURIComponent(orderId)}`;
  const current = await paypal(path, { method: 'GET' });
  if (!current.ok) throw new Error(`PayPal get: ${reason(current)}`);
  if (current.body.status === 'COMPLETED') return paypalOutcome(current.body);
  // Not approved: PayPal has taken nothing
  if (current.body.status !== 'APPROVED') return { status: 'cancelado' };
  if (!mayCharge) return { status: 'cancelado' };

  const captured = await paypal(`${path}/capture`, { method: 'POST', body: '{}', requestId: `cobrar-${attempt}` });
  if (captured.ok) return paypalOutcome(captured.body);
  const issue = captured.body?.details?.[0]?.issue;
  if (issue === 'ORDER_ALREADY_CAPTURED') {
    const again = await paypal(path, { method: 'GET' });
    if (again.ok) return paypalOutcome(again.body);
  }
  if (issue === 'INSTRUMENT_DECLINED') return { status: 'cancelado' };
  throw new Error(`PayPal capture: ${reason(captured)}`);
}

/** Asks PayPal whether a notice is really theirs. `rawBody` must be the exact text received. */
export async function isPaypalNotice(headers: Record<string, unknown>, rawBody: string): Promise<boolean> {
  const header = (name: string) => JSON.stringify(String(headers[`paypal-${name}`] ?? ''));
  const reply = await paypal('/v1/notifications/verify-webhook-signature', {
    method: 'POST',
    // Built by hand: writing the notice again as JSON could change it and break its signature
    body: `{"auth_algo":${header('auth-algo')},"cert_url":${header('cert-url')},"transmission_id":${header('transmission-id')},"transmission_sig":${header('transmission-sig')},"transmission_time":${header('transmission-time')},"webhook_id":${JSON.stringify(secret(PAYPAL_WEBHOOK_ID))},"webhook_event":${rawBody}}`,
  });
  return reply.ok && reply.body?.verification_status === 'SUCCESS';
}
