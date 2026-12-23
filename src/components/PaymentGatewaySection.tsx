import { useCustomization } from '../context/CustomizationContext';
import { enabledMethods } from '../utils/payments';
import { Section, cardClass } from './ui';

const METHODS = [
  { id: 'tarjeta', name: 'Tarjeta', text: 'Crédito o débito, en la página segura de PayPhone.' },
  { id: 'paypal', name: 'PayPal', text: 'Con tu cuenta de PayPal.' },
  { id: 'deuna', name: 'Deuna!', text: 'Paga desde la app y envíanos la captura por WhatsApp.' },
  { id: 'transferencia', name: 'Transferencia', text: 'Verás los datos de la cuenta al finalizar tu pedido.' },
  { id: 'efectivo', name: 'Contra entrega', text: 'En efectivo o con tarjeta, cuando recibes tu pedido.' },
] as const;

export default function PaymentGatewaySection() {
  const enabled = enabledMethods(useCustomization().state.deunaConfig);
  const methods = METHODS.filter((method) => enabled.includes(method.id));
  const isVerified = enabled.includes('deuna') || enabled.includes('transferencia');
  return (
    <Section id="pasarela-pagos" copyKey="paymentGatewaySection">
      <ul className="grid sm:grid-cols-2 lg:grid-cols-[repeat(auto-fit,minmax(14rem,1fr))] gap-4">
        {methods.map((method) => (
          <li key={method.name} className={`${cardClass} p-5 sm:p-6`}>
            <h3 className="font-sans text-lg font-bold">{method.name}</h3>
            <p className="mt-1 text-base leading-relaxed text-muted">{method.text}</p>
          </li>
        ))}
      </ul>
      <p className="mt-5 text-base text-muted">
        {isVerified && 'Preparamos los pedidos pagados con Deuna! o transferencia cuando comprobamos el pago. '}
        Los datos de tu tarjeta nunca pasan por esta web.
      </p>
    </Section>
  );
}
