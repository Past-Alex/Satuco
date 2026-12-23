import { useEffect, useRef, useState } from 'react';
import { useCustomization } from '../context/CustomizationContext';
import { confirmPayment } from '../lib/onlinePayments';
import { DeliveryOrder } from '../types/restaurant';
import { CheckoutSession, PaymentToCheck, storeCheckout } from '../utils/checkoutSession';
import { soundFx } from '../utils/audioEffects';
import OrderConfirmation from './OrderConfirmation';
import { Dialog, outlineButton, primaryButton } from './ui';

interface PaymentReturnProps {
  payment: PaymentToCheck;
  session: CheckoutSession | null;
  onPaid: (orderId: string) => void;
  /** Nothing was charged: go back to the purchase */
  onResume: () => void;
  onClose: () => void;
}

type Status = 'checking' | 'paid' | 'cancelled' | 'pending' | 'error';

/** Shown when the customer comes back from the payment page. */
export default function PaymentReturn({ payment, session, onPaid, onResume, onClose }: PaymentReturnProps) {
  const { state } = useCustomization();
  const [status, setStatus] = useState<Status>('checking');
  const [order, setOrder] = useState<(DeliveryOrder & { detail: string }) | null>(null);

  const check = async () => {
    setStatus('checking');
    try {
      const result = await confirmPayment(payment.attempt, payment.transactionId);
      if (result.status === 'pendiente') return setStatus('pending');
      // Settled: reloading the page must not ask again
      storeCheckout(null);
      window.history.replaceState(null, '', '/');
      if (result.status === 'cancelado') return setStatus('cancelled');
      setOrder({
        ...result.order,
        items: [],
        packItems: [],
        sauceItems: [],
        bakingStylePreference: 'horneadas_calientes',
        status: 'recibido',
        customerName: session?.customerName ?? '',
        customerPhone: session?.customerPhone ?? '',
        customerAddress: session?.customerAddress || undefined,
      });
      setStatus('paid');
      soundFx.playBell();
      onPaid(result.order.orderId);
    } catch (error) {
      console.error('No se pudo comprobar el pago:', error);
      setStatus('error');
    }
  };

  const started = useRef(false);
  useEffect(() => {
    if (started.current) return;
    started.current = true;
    check();
  }, []);

  const close = status === 'cancelled' && session ? onResume : onClose;
  const help = `https://wa.me/${state.restaurantInfo.whatsapp.replace(/\D/g, '')}?text=${encodeURIComponent(
    `Hola, hice un pago en la web y quiero saber si llegó. Código del pago: ${payment.attempt}`
  )}`;

  return (
    <Dialog title="Tu pago" onClose={close} keepOnOutsideClick>
      {status === 'checking' && <p role="status" className="py-16 text-center text-base">Comprobando tu pago…</p>}

      {status === 'paid' && order && <OrderConfirmation order={order} onAnother={onClose} />}

      {status === 'cancelled' && (
        <div role="status">
          <h3 className="font-sans text-2xl font-bold tracking-tight">El pago no se completó</h3>
          <p className="mt-4 text-base leading-relaxed">
            No registramos ningún pedido. {session ? 'Tu carrito sigue igual: puedes intentarlo de nuevo o pagar de otra forma.' : 'Puedes volver a armarlo cuando quieras.'}
          </p>
          <button type="button" data-autofocus onClick={close} className={`${primaryButton} mt-6 w-full`}>
            {session ? 'Volver a mi pedido' : 'Volver a la tienda'}
          </button>
        </div>
      )}

      {(status === 'pending' || status === 'error') && (
        <div role="alert">
          <h3 className="font-sans text-2xl font-bold tracking-tight">Aún no podemos confirmar tu pago</h3>
          <p className="mt-4 text-base leading-relaxed">
            {status === 'pending' ? 'El pago está en revisión.' : 'La conexión falló al comprobarlo.'} No vuelvas a pagar: comprueba de nuevo en un
            momento o escríbenos con este código: <strong className="break-all">{payment.attempt}</strong>
          </p>
          <button type="button" data-autofocus onClick={check} className={`${primaryButton} mt-6 w-full`}>Comprobar de nuevo</button>
          <a href={help} target="_blank" rel="noopener noreferrer" className={`${outlineButton} mt-3 w-full`}>Escribir por WhatsApp</a>
        </div>
      )}
    </Dialog>
  );
}
