import { FormEvent, useEffect, useState } from 'react';
import { useCustomization } from '../context/CustomizationContext';
import { buildOrderInquiryLink } from '../utils/orderMessage';
import { Section, fieldClass, labelClass, primaryButton } from './ui';

interface OrderTrackingSectionProps {
  currentOrderId?: string;
}

export default function OrderTrackingSection({ currentOrderId = '' }: OrderTrackingSectionProps) {
  const { state } = useCustomization();
  const [orderId, setOrderId] = useState(currentOrderId);

  useEffect(() => {
    if (currentOrderId) setOrderId(currentOrderId);
  }, [currentOrderId]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    window.open(buildOrderInquiryLink(state.restaurantInfo.whatsapp, orderId), '_blank', 'noopener');
  };

  return (
    <Section id="seguimiento" copyKey="tracking" narrow>
      <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row sm:items-end gap-3">
        <label className={`${labelClass} flex-1`}>
          Número de pedido
          <input
            type="text"
            required
            placeholder="SAT-AB12CD34"
            maxLength={20}
            value={orderId}
            onChange={(e) => setOrderId(e.target.value.toUpperCase())}
            className={fieldClass}
          />
        </label>
        <button type="submit" className={primaryButton}>Consultar por WhatsApp</button>
      </form>
    </Section>
  );
}
