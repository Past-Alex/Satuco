import { useCustomization } from '../context/CustomizationContext';
import { DeliveryOrder } from '../types/restaurant';
import { buildOrderInquiryLink, buildOrderWhatsAppLink, paymentStatusLabel } from '../utils/orderMessage';
import { primaryButton } from './ui';

interface OrderConfirmationProps {
  order: DeliveryOrder & { detail?: string };
  onAnother: () => void;
}

/** What the customer sees once the order is registered. */
export default function OrderConfirmation({ order, onAnother }: OrderConfirmationProps) {
  const { state } = useCustomization();
  const isPaid = order.paymentStatus === 'pagado';
  const rows = [
    ['Total', `$${order.total.toFixed(2)}`],
    ['Nombre', order.customerName],
    ['Pago', paymentStatusLabel(order)],
    ['Tiempo estimado', order.preferredTime],
  ].filter(([, value]) => value);

  return (
    <div role="status">
      <h3 className="font-sans text-2xl font-bold tracking-tight">{isPaid ? 'Pago recibido' : 'Pedido registrado'}</h3>
      <p className="mt-1 text-base text-muted">Pedido {order.orderId}</p>
      <p className="mt-4 text-base leading-relaxed">
        {isPaid
          ? 'Ya tenemos tu pedido. Si quieres avisarnos algo sobre la entrega, escríbenos por WhatsApp.'
          : order.paymentStatus === 'por_verificar'
          ? 'Tu pago está pendiente de verificar. Envíanos la captura por WhatsApp para que empecemos a prepararlo.'
          : 'Pagarás al recibirlo. Envíanos el pedido por WhatsApp para confirmarlo.'}
      </p>
      <dl className="my-6 p-5 rounded-2xl bg-mist space-y-2 text-base">
        {rows.map(([label, value]) => (
          <div key={label} className="flex justify-between gap-4">
            <dt className="text-muted">{label}</dt>
            <dd className="font-semibold text-right">{value}</dd>
          </div>
        ))}
      </dl>
      <a
        // Back in another browser we no longer know the customer: ask by order number
        href={order.customerName ? buildOrderWhatsAppLink(order, state.restaurantInfo) : buildOrderInquiryLink(state.restaurantInfo.whatsapp, order.orderId)}
        target="_blank"
        rel="noopener noreferrer"
        className={`${primaryButton} w-full`}
      >
        {isPaid ? 'Escribir por WhatsApp' : order.paymentStatus === 'por_verificar' ? 'Enviar pedido y captura' : 'Confirmar por WhatsApp'}
      </a>
      <button type="button" onClick={onAnother} className="mt-3 w-full min-h-11 text-sm font-semibold underline underline-offset-4 cursor-pointer">
        Hacer otro pedido
      </button>
    </div>
  );
}
