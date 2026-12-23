import type { AppCustomizationState } from '../data/defaultConfig';
import { DeliveryOrder } from '../types/restaurant';
import { parseSavedOrder, SavedOrder } from './repeatOrder';

/** Messages between the checkout and the payment server. */

export type OnlineMethod = 'tarjeta' | 'paypal';

export const isOnlineMethod = (method: string): method is OnlineMethod => method === 'tarjeta' || method === 'paypal';

/** What the customer chose. Never prices: the server works them out. */
export interface PaymentRequest {
  method: OnlineMethod;
  cart: SavedOrder;
  orderType: 'delivery' | 'pickup';
  tipPercent: number;
  couponCode: string;
  customerName: string;
  customerPhone: string;
  customerAddress: string;
  /** Total on the customer's screen; if it changed, nothing is charged */
  seenTotal: number;
  /** Earlier attempt of the same purchase, to never charge it twice */
  previousAttempt: string;
}

/** The order as the customer sees it after paying, without personal data. */
export type PaidOrder = Pick<
  DeliveryOrder,
  'orderId' | 'orderType' | 'preferredTime' | 'subtotal' | 'deliveryFee' | 'tipAmount' | 'total' | 'paymentMethod' | 'paymentStatus' | 'paymentReference' | 'couponCode' | 'createdAt'
> & { detail: string };

export type PaymentResult =
  | { status: 'pagado'; order: PaidOrder }
  /** Nothing was charged */
  | { status: 'cancelado' }
  /** The provider has not decided yet */
  | { status: 'pendiente' };

export type StartResult = { status: 'ir'; url: string; attempt: string } | { status: 'cambio'; total: number } | PaymentResult;

export const ATTEMPT_PATTERN = /^[A-Z0-9]{15}$/;

const MAX_LINES = 60;
const MAX_UNITS = 500;

const text = (value: unknown, max: number): string | null =>
  typeof value === 'string' && value.trim().length <= max ? value.trim() : null;

/** Checks everything that comes from the browser. Returns null when something is not as expected. */
export function parsePaymentRequest(data: unknown): PaymentRequest | null {
  const raw = (data ?? {}) as Record<string, unknown>;
  const cart = parseSavedOrder(JSON.stringify(raw.cart ?? null));
  if (!cart) return null;

  const lines = [...cart.dishes, ...cart.sauces, ...cart.packs.flatMap((box) => [...box.empanadas, ...box.sauces])];
  const styles = [...cart.dishes, ...cart.packs].map((line) => line.bakingStyle);
  if (
    cart.dishes.length + cart.sauces.length + cart.packs.length === 0 ||
    lines.length > MAX_LINES * 5 ||
    cart.dishes.length + cart.sauces.length + cart.packs.length > MAX_LINES ||
    lines.some((line) => line.quantity > MAX_UNITS) ||
    cart.dishes.some((line) => line.notes !== undefined && text(line.notes, 300) === null) ||
    styles.some((style) => style !== undefined && style !== 'horneadas_calientes' && style !== 'para_hornear_en_casa')
  ) {
    return null;
  }

  const customerName = text(raw.customerName, 100);
  const customerPhone = text(raw.customerPhone, 25);
  const customerAddress = text(raw.customerAddress ?? '', 250);
  const couponCode = text(raw.couponCode ?? '', 40);
  const previousAttempt = raw.previousAttempt || '';
  if (
    typeof raw.method !== 'string' || !isOnlineMethod(raw.method) ||
    (raw.orderType !== 'delivery' && raw.orderType !== 'pickup') ||
    customerName === null || customerName.length < 2 ||
    customerPhone === null || !/^[0-9+() -]{7,25}$/.test(customerPhone) ||
    customerAddress === null || (raw.orderType === 'delivery' && customerAddress.length < 5) ||
    couponCode === null ||
    typeof raw.tipPercent !== 'number' || !Number.isFinite(raw.tipPercent) ||
    typeof raw.seenTotal !== 'number' || !Number.isFinite(raw.seenTotal) ||
    typeof previousAttempt !== 'string' || (previousAttempt !== '' && !ATTEMPT_PATTERN.test(previousAttempt))
  ) {
    return null;
  }

  return {
    method: raw.method,
    cart,
    orderType: raw.orderType,
    tipPercent: raw.tipPercent,
    couponCode,
    customerName,
    customerPhone,
    customerAddress,
    seenTotal: raw.seenTotal,
    previousAttempt,
  };
}

/** Ways to pay the owner has turned on. Online ones start off; the others, on. */
export function enabledMethods(config: AppCustomizationState['deunaConfig']): DeliveryOrder['paymentMethod'][] {
  return [
    ...(config.cardEnabled ? (['tarjeta'] as const) : []),
    ...(config.paypalEnabled ? (['paypal'] as const) : []),
    ...(config.deunaEnabled !== false ? (['deuna'] as const) : []),
    ...(config.transferEnabled !== false ? (['transferencia'] as const) : []),
    ...(config.cashEnabled !== false ? (['efectivo'] as const) : []),
  ];
}
