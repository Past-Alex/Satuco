import { useState, useEffect, useRef } from 'react';
import { CartItem, BoxPackOrderItem, SauceItem, DeliveryOrder } from '../types/restaurant';
import { useCustomization } from '../context/CustomizationContext';
import { soundFx } from '../utils/audioEffects';
import { saveOrderToFirebase } from '../lib/firebase';
import {
  buildOrderWhatsAppLink,
  createOrderId,
} from '../utils/orderMessage';
import DeunaQrCard from './DeunaQrCard';
import { Choices, Dialog, fieldClass, labelClass, outlineButton, primaryButton } from './ui';

interface PaymentGatewayModalProps {
  isOpen: boolean;
  onClose: () => void;
  items: CartItem[];
  packItems: BoxPackOrderItem[];
  sauceItems: { sauce: SauceItem; quantity: number }[];
  /** Address chosen before checkout */
  deliveryAddress?: string;
  orderType?: 'delivery' | 'pickup';
  preferredTime: string;
  subtotal: number;
  deliveryFee?: number;
  tipAmount?: number;
  grandTotal: number;
  couponCode?: string;
  /** Called once the order is stored. The payment itself is still unverified. */
  onOrderPlaced: (order: DeliveryOrder) => void;
}

type PaymentMethod = DeliveryOrder['paymentMethod'];

const PAYMENT_METHODS: { id: PaymentMethod; label: string }[] = [
  { id: 'deuna', label: 'Deuna!' },
  { id: 'transferencia', label: 'Transferencia' },
  { id: 'efectivo', label: 'Al recibir' },
];

// Firestore waits forever while offline, so the checkout stops waiting after this.
const SAVE_TIMEOUT_MS = 12000;

export default function PaymentGatewayModal({
  isOpen,
  onClose,
  items,
  packItems,
  sauceItems,
  deliveryAddress = '',
  orderType = 'delivery',
  preferredTime,
  subtotal,
  deliveryFee = 0,
  tipAmount = 0,
  grandTotal,
  couponCode = '',
  onOrderPlaced,
}: PaymentGatewayModalProps) {
  const { state, isAdmin } = useCustomization();

  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerAddress, setCustomerAddress] = useState(deliveryAddress);
  const [method, setMethod] = useState<PaymentMethod>('deuna');
  const [paymentReference, setPaymentReference] = useState('');
  const [needsChangeFor, setNeedsChangeFor] = useState('');

  const [status, setStatus] = useState<'form' | 'saving' | 'unconfirmed'>('form');
  const [saveFailed, setSaveFailed] = useState(false);
  const [order, setOrder] = useState<DeliveryOrder | null>(null);
  // Kept while Firestore has not answered, so a retry never creates a second order.
  const pendingSave = useRef<Promise<void> | null>(null);

  // Start clean each time it opens, unless an order is still waiting for an answer.
  useEffect(() => {
    if (!isOpen || pendingSave.current) return;
    setStatus('form');
    setSaveFailed(false);
    setOrder(null);
    setPaymentReference('');
    setNeedsChangeFor('');
  }, [isOpen]);

  useEffect(() => {
    if (deliveryAddress) setCustomerAddress(deliveryAddress);
  }, [deliveryAddress]);

  if (!isOpen) return null;

  const isCartEmpty = items.length === 0 && packItems.length === 0 && sauceItems.length === 0;

  const waitForSave = async (placedOrder: DeliveryOrder) => {
    if (!pendingSave.current) return;
    setStatus('saving');
    let timer: number | undefined;
    const timeout = new Promise<'timeout'>((resolve) => {
      timer = window.setTimeout(() => resolve('timeout'), SAVE_TIMEOUT_MS);
    });
    try {
      const result = await Promise.race([pendingSave.current.then(() => 'saved' as const), timeout]);
      if (result === 'timeout') {
        setStatus('unconfirmed');
        return;
      }
      pendingSave.current = null;
      soundFx.playBell();
      onOrderPlaced(placedOrder);
    } catch (err) {
      console.error('No se pudo registrar el pedido:', err);
      pendingSave.current = null;
      setSaveFailed(true);
      setStatus('form');
    } finally {
      window.clearTimeout(timer);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (status !== 'form' || isCartEmpty || isAdmin) return;

    const newOrder: DeliveryOrder = {
      orderId: createOrderId(),
      items,
      packItems,
      sauceItems,
      orderType,
      customerName: customerName.trim(),
      customerPhone: customerPhone.trim(),
      customerAddress: orderType === 'delivery' ? customerAddress.trim() : undefined,
      preferredTime,
      bakingStylePreference: 'horneadas_calientes',
      subtotal,
      deliveryFee,
      tipAmount,
      total: grandTotal,
      paymentMethod: method,
      paymentStatus: method === 'efectivo' ? 'contra_entrega' : 'por_verificar',
      paymentReference: method !== 'efectivo' && paymentReference.trim() ? paymentReference.trim() : undefined,
      couponCode: couponCode || undefined,
      notes: method === 'efectivo' && needsChangeFor.trim() ? `Necesita cambio: ${needsChangeFor.trim()}` : undefined,
      status: 'recibido',
      createdAt: new Date().toISOString(),
    };

    setSaveFailed(false);
    setOrder(newOrder);
    pendingSave.current = saveOrderToFirebase(newOrder);
    waitForSave(newOrder);
  };

  const unregisteredWhatsAppButton = () =>
    order && (
      <a
        href={buildOrderWhatsAppLink(order, state.restaurantInfo, false)}
        target="_blank"
        rel="noopener noreferrer"
        className={`${primaryButton} w-full`}
      >
        Enviar pedido por WhatsApp
      </a>
    );

  return (
    <Dialog title="Finalizar pedido" onClose={onClose} keepOnOutsideClick>
      {status === 'saving' && (
        <p role="status" className="py-16 text-center text-base">Registrando tu pedido…</p>
      )}

      {status === 'unconfirmed' && order && (
        <div role="alert" className="space-y-4">
          <h3 className="font-sans text-lg font-bold">Aún no podemos confirmar tu pedido</h3>
          <p className="text-base leading-relaxed">
            La conexión está tardando. No hagas otro pedido: envíanos este (#{order.orderId}) por WhatsApp o comprueba de
            nuevo.
          </p>
          {unregisteredWhatsAppButton()}
          <button type="button" onClick={() => waitForSave(order)} className={`${outlineButton} w-full`}>
            Comprobar de nuevo
          </button>
        </div>
      )}

      {status === 'form' && !isCartEmpty && (
        <form onSubmit={handleSubmit} className="space-y-6">
          <p className="flex items-baseline justify-between gap-3">
            <span className="text-base">{orderType === 'delivery' ? 'Entrega a domicilio' : 'Retiro en el local'}</span>
            <span className="text-2xl font-bold tabular-nums">${grandTotal.toFixed(2)}</span>
          </p>

          <div className="grid sm:grid-cols-2 gap-4">
            <label className={labelClass}>
              Nombre y apellido
              <input
                id="checkout-name"
                type="text"
                required
                minLength={2}
                maxLength={100}
                data-autofocus
                autoComplete="name"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                className={fieldClass}
              />
            </label>
            <label className={labelClass}>
              Celular
              <input
                id="checkout-phone"
                type="tel"
                required
                minLength={7}
                maxLength={25}
                pattern="[0-9+\(\) \-]{7,25}"
                title="Solo números, espacios, +, - y paréntesis"
                autoComplete="tel"
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                className={fieldClass}
              />
            </label>
            {orderType === 'delivery' && (
              <label className={`${labelClass} sm:col-span-2`}>
                Dirección de entrega
                <input
                  id="checkout-address"
                  type="text"
                  required
                  minLength={5}
                  maxLength={250}
                  autoComplete="street-address"
                  placeholder="Calle, número, edificio y sector"
                  value={customerAddress}
                  onChange={(e) => setCustomerAddress(e.target.value)}
                  className={fieldClass}
                />
              </label>
            )}
          </div>

          <Choices label="¿Cómo quieres pagar?" value={method} onChange={setMethod} options={PAYMENT_METHODS} />

          {method === 'efectivo' ? (
            <>
              <p className="text-base">Pagas en efectivo o con tarjeta cuando recibes el pedido.</p>
              <label className={labelClass}>
                ¿Necesitas cambio? (opcional)
                <input
                  id="checkout-change"
                  type="text"
                  maxLength={100}
                  placeholder="Ej: pago con billete de $20"
                  value={needsChangeFor}
                  onChange={(e) => setNeedsChangeFor(e.target.value)}
                  className={fieldClass}
                />
              </label>
            </>
          ) : (
            <>
              <DeunaQrCard amount={grandTotal} method={method} />
              <p className="text-base leading-relaxed">
                Haz el pago, registra el pedido y envíanos la captura por WhatsApp. Lo preparamos cuando comprobamos el pago.
              </p>
              <label className={labelClass}>
                Número de comprobante (opcional)
                <input
                  id="checkout-reference"
                  type="text"
                  maxLength={60}
                  value={paymentReference}
                  onChange={(e) => setPaymentReference(e.target.value)}
                  className={fieldClass}
                />
              </label>
            </>
          )}

          {saveFailed && (
            <div role="alert" className="p-4 rounded-2xl border border-red-700 space-y-3">
              <p className="text-base text-red-800">
                <strong>No pudimos registrar tu pedido.</strong> Inténtalo de nuevo o envíanoslo por WhatsApp. Si ya
                pagaste, no vuelvas a pagar.
              </p>
              {unregisteredWhatsAppButton()}
            </div>
          )}

          <button type="submit" className={`${primaryButton} w-full`}>
            {method === 'efectivo' ? 'Registrar pedido' : 'Ya pagué, registrar pedido'}
          </button>
        </form>
      )}
    </Dialog>
  );
}
