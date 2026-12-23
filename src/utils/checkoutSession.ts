import { ATTEMPT_PATTERN, OnlineMethod } from './payments';
import { parseSavedOrder, SavedOrder } from './repeatOrder';

/** The purchase in progress, kept while the customer is on the payment page. */
export interface CheckoutSession {
  attempt: string;
  method: OnlineMethod;
  cart: SavedOrder;
  orderType: 'delivery' | 'pickup';
  tipPercent: number;
  couponCode: string;
  customerName: string;
  customerPhone: string;
  customerAddress: string;
}

const STORAGE_KEY = 'satuco_checkout';

/** Only for this tab: it holds the customer's name and address, and goes away when the tab closes. */
export function storeCheckout(session: CheckoutSession | null) {
  try {
    if (session) sessionStorage.setItem(STORAGE_KEY, JSON.stringify(session));
    else sessionStorage.removeItem(STORAGE_KEY);
  } catch {}
}

export function parseCheckout(text: string | null): CheckoutSession | null {
  try {
    const session = JSON.parse(text ?? 'null');
    const cart = parseSavedOrder(JSON.stringify(session?.cart ?? null));
    return cart && ATTEMPT_PATTERN.test(session.attempt) ? { ...session, cart } : null;
  } catch {
    return null;
  }
}

export function loadCheckout(): CheckoutSession | null {
  try {
    return parseCheckout(sessionStorage.getItem(STORAGE_KEY));
  } catch {
    return null;
  }
}

export interface PaymentToCheck {
  attempt: string;
  /** Number PayPhone adds to the address when it sends the customer back */
  transactionId: number;
}

/** The payment to ask about when the page opens, if there is one. */
export function paymentToCheck(address: { pathname: string; search: string }, session: CheckoutSession | null): PaymentToCheck | null {
  const params = new URLSearchParams(address.pathname.startsWith('/pago/') ? address.search : '');
  const attempt = params.get('clientTransactionId') || params.get('pago') || session?.attempt || '';
  const transactionId = Number(params.get('id') ?? 0);
  return ATTEMPT_PATTERN.test(attempt)
    ? { attempt, transactionId: Number.isSafeInteger(transactionId) && transactionId > 0 ? transactionId : 0 }
    : null;
}
