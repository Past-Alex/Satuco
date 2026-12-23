import { DeliveryOrder } from '../types/restaurant';

export const PAYMENT_METHOD_LABELS: Record<DeliveryOrder['paymentMethod'], string> = {
  tarjeta: 'Tarjeta',
  paypal: 'PayPal',
  deuna: 'Deuna!',
  transferencia: 'Transferencia bancaria',
  efectivo: 'Contra entrega',
};

export const ORDER_STATUS_LABELS: Record<DeliveryOrder['status'], string> = {
  recibido: 'Recibido',
  en_horno: 'En preparación',
  listo: 'Listo',
  en_camino: 'En camino',
  entregado: 'Entregado',
};

export const PAYMENT_STATUS_LABELS: Record<DeliveryOrder['paymentStatus'], string> = {
  pagado: 'Pagado',
  por_verificar: 'Pendiente de verificar',
  contra_entrega: 'Se paga al recibir el pedido',
  rechazado: 'Pago rechazado',
};

export const paymentStatusLabel = (order: Pick<DeliveryOrder, 'paymentStatus'>) => PAYMENT_STATUS_LABELS[order.paymentStatus];

const bakingLabel = (style?: string) =>
  style === 'para_hornear_en_casa' ? 'Para hornear' : 'Calientes';

/** Plain-text list of everything the kitchen has to prepare. */
export function buildOrderDetail(order: DeliveryOrder): string {
  const lines: string[] = [];

  (order.packItems || []).forEach((p, idx) => {
    lines.push(`Cofre #${idx + 1}: ${p.pack.name} (${bakingLabel(p.bakingStyle)}) - $${p.totalPrice.toFixed(2)}`);
    p.empanadas.forEach((e) => lines.push(`  • ${e.quantity}x ${e.dish.name}`));
    p.sauces.forEach((s) => lines.push(`  • Salsa: ${s.quantity}x ${s.sauce.name}`));
  });

  order.items.forEach((it) => {
    const note = it.notes ? ` [${it.notes}]` : '';
    lines.push(
      `• ${it.quantity}x ${it.dish.name} (${bakingLabel(it.bakingStyle)})${note} - $${(it.lineTotal ?? it.dish.price * it.quantity).toFixed(2)}`
    );
  });

  (order.sauceItems || []).forEach((s) => {
    lines.push(`• Salsa extra: ${s.quantity}x ${s.sauce.name} - $${(s.sauce.price * s.quantity).toFixed(2)}`);
  });

  return lines.join('\n');
}

/** `detail` replaces the list of products when only its text is known.
 * `registered: false` warns the staff that the order is not in the database. */
export function buildOrderMessage(order: DeliveryOrder & { detail?: string }, storeName: string, registered = true): string {
  const lines = [
    `*PEDIDO ${storeName.toUpperCase()} #${order.orderId}*`,
    ...(registered ? [] : ['⚠️ La web no pudo confirmar el registro de este pedido.']),
    `👤 *Cliente:* ${order.customerName} (${order.customerPhone})`,
    `📍 *Entrega:* ${order.orderType === 'delivery' ? order.customerAddress : 'Recogida en local'}`,
    `⏰ *Hora:* ${order.preferredTime}`,
    '',
    order.detail ?? buildOrderDetail(order),
    '',
    `Subtotal: $${order.subtotal.toFixed(2)} · Envío: $${order.deliveryFee.toFixed(2)} · Propina: $${order.tipAmount.toFixed(2)}`,
    ...(order.couponCode ? [`Cupón: ${order.couponCode}`] : []),
    `💰 *TOTAL:* $${order.total.toFixed(2)} USD`,
    `💳 *Pago:* ${PAYMENT_METHOD_LABELS[order.paymentMethod]} (${paymentStatusLabel(order)})`,
    ...(order.paymentReference ? [`🔢 *Nº de comprobante${order.paymentStatus === 'pagado' ? '' : ' indicado'}:* ${order.paymentReference}`] : []),
    ...(order.notes ? [`📝 ${order.notes}`] : []),
    ...(order.paymentStatus === 'por_verificar' ? ['', 'Adjunto la captura de mi pago.'] : []),
  ];
  return lines.join('\n');
}

export function buildOrderWhatsAppLink(
  order: DeliveryOrder & { detail?: string },
  store: { name: string; whatsapp: string },
  registered = true
): string {
  const phone = store.whatsapp.replace(/[^0-9]/g, '');
  return `https://wa.me/${phone}?text=${encodeURIComponent(buildOrderMessage(order, store.name, registered))}`;
}

/** Order status is not public, so customers ask the store directly. */
export function buildOrderInquiryLink(whatsapp: string, orderId: string): string {
  const text = orderId.trim()
    ? `Hola, quisiera consultar mi pedido #${orderId.trim()}`
    : 'Hola, quisiera consultar mi pedido';
  return `https://wa.me/${whatsapp.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(text)}`;
}

/** 8 random characters without look-alikes (0/O, 1/I). */
export function createOrderId(): string {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const bytes = crypto.getRandomValues(new Uint8Array(8));
  return 'SAT-' + Array.from(bytes, (b) => alphabet[b % alphabet.length]).join('');
}
