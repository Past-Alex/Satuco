import { Section, cardClass } from './ui';

const METHODS = [
  { name: 'Deuna!', text: 'Paga desde la app y envíanos la captura por WhatsApp.' },
  { name: 'Transferencia', text: 'Verás los datos de la cuenta al finalizar tu pedido.' },
  { name: 'Contra entrega', text: 'En efectivo o con tarjeta, cuando recibes tu pedido.' },
];

export default function PaymentGatewaySection() {
  return (
    <Section id="pasarela-pagos" copyKey="paymentGatewaySection">
      <ul className="grid md:grid-cols-3 gap-4">
        {METHODS.map((method) => (
          <li key={method.name} className={`${cardClass} p-5 sm:p-6`}>
            <h3 className="font-sans text-lg font-bold">{method.name}</h3>
            <p className="mt-1 text-base leading-relaxed text-muted">{method.text}</p>
          </li>
        ))}
      </ul>
      <p className="mt-5 text-base text-muted">
        Preparamos los pedidos pagados con Deuna! o transferencia cuando comprobamos el pago. Nunca pedimos datos de tarjetas en
        esta web.
      </p>
    </Section>
  );
}
