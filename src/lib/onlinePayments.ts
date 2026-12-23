import { connectFunctionsEmulator, getFunctions, httpsCallable } from 'firebase/functions';
import { PaymentRequest, PaymentResult, StartResult } from '../utils/payments';
import { app, useEmulators } from './firebase';

const functions = getFunctions(app, 'us-central1');
if (useEmulators) connectFunctionsEmulator(functions, '127.0.0.1', 5001);

// Firebase sends undefined fields as null, which the server would not accept
const clean = <T>(data: T): T => JSON.parse(JSON.stringify(data));

/** Asks the server for the payment page. It charges its own total, never the one in the browser. */
export const startPayment = async (request: PaymentRequest): Promise<StartResult> =>
  (await httpsCallable<PaymentRequest, StartResult>(functions, 'iniciarPago')(clean(request))).data;

/** Asks the server, and it asks the provider, what happened with a payment. */
export const confirmPayment = async (attempt: string, transactionId: number): Promise<PaymentResult> =>
  (await httpsCallable<object, PaymentResult>(functions, 'confirmarPago')({ attempt, transactionId })).data;

/** Messages of the server are written for the customer; the rest are not. */
export function paymentErrorMessage(error: unknown): string {
  const { code = '', message = '' } = (error ?? {}) as { code?: string; message?: string };
  return /failed-precondition|invalid-argument/.test(code) && message
    ? message
    : 'No pudimos abrir la página de pago. No se cobró nada. Inténtalo de nuevo o elige otra forma de pago.';
}
