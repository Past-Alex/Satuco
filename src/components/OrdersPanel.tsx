import { useEffect, useState } from 'react';
import { StoredOrder, updateOrder, watchOrders } from '../lib/firebase';
import { ORDER_STATUS_LABELS, PAYMENT_METHOD_LABELS, PAYMENT_STATUS_LABELS } from '../utils/orderMessage';
import { textButton } from './edit';
import { fieldClass, labelClass, outlineButton } from './ui';

const when = (date: Date | null) =>
  date ? date.toLocaleString('es-EC', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : 'Ahora';

/** Local numbers (09…) need the country code to open a chat. */
const chatLink = (phone: string) => `https://wa.me/${phone.replace(/\D/g, '').replace(/^0/, '593')}`;

/** Latest orders, live. These changes are saved at once: they are not part of the draft. */
export default function OrdersPanel() {
  const [orders, setOrders] = useState<StoredOrder[] | null>(null);
  const [failed, setFailed] = useState('');

  useEffect(() => watchOrders(setOrders, () => setFailed('No pudimos leer los pedidos. Revisa tu conexión y vuelve a abrir esta ventana.')), []);

  const change = async (order: StoredOrder, data: Parameters<typeof updateOrder>[1]) => {
    setFailed('');
    try {
      await updateOrder(order.orderId, data);
    } catch (error) {
      console.error('No se pudo actualizar el pedido:', error);
      setFailed(`No se guardó el cambio del pedido ${order.orderId}. Inténtalo de nuevo.`);
    }
  };

  return (
    <div>
      {failed && <p role="alert" className="mb-4 p-4 rounded-2xl border border-red-700 text-base text-red-800">{failed}</p>}
      {!orders && !failed && <p role="status" className="py-10 text-center text-base">Cargando pedidos…</p>}
      {orders?.length === 0 && <p className="py-10 text-center text-base">Todavía no hay pedidos. Aquí aparecerán apenas entren.</p>}
      <ul className="border-t border-line empty:border-0">
        {orders?.map((order) => (
          <li key={order.orderId} className="border-b border-line">
            <details>
              <summary className="py-3 px-2 cursor-pointer hover:bg-mist">
                <span className="inline-flex w-[calc(100%-1.5rem)] align-top justify-between gap-3">
                  <span className="min-w-0">
                    <span className="block text-base font-semibold break-words">{order.customerName}</span>
                    <span className="block text-sm text-muted">{when(order.date)} · {ORDER_STATUS_LABELS[order.status]}</span>
                  </span>
                  <span className="shrink-0 text-right">
                    <span className="block text-base font-bold tabular-nums">${order.total.toFixed(2)}</span>
                    <span className={`block text-sm font-semibold ${order.paymentStatus === 'pagado' ? 'text-green-800' : order.paymentStatus === 'rechazado' ? 'text-red-700' : 'text-muted'}`}>
                      {order.paymentStatus === 'contra_entrega' ? 'Al recibir' : order.paymentStatus === 'por_verificar' ? 'Por verificar' : PAYMENT_STATUS_LABELS[order.paymentStatus]}
                    </span>
                  </span>
                </span>
              </summary>
              <div className="px-2 pb-5 space-y-4 text-base">
                {order.notes && <p className="p-3 rounded-xl bg-mist font-semibold">{order.notes}</p>}
                <p className="whitespace-pre-line break-words">{order.detail}</p>
                <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1">
                  <dt className="text-muted">Pedido</dt>
                  <dd>{order.orderId}</dd>
                  <dt className="text-muted">Entrega</dt>
                  <dd className="break-words">{order.orderType === 'delivery' ? order.customerAddress : 'Retira en el local'}</dd>
                  <dt className="text-muted">Celular</dt>
                  <dd>{order.customerPhone}</dd>
                  <dt className="text-muted">Pago</dt>
                  <dd className="break-words">
                    {PAYMENT_METHOD_LABELS[order.paymentMethod]}: {PAYMENT_STATUS_LABELS[order.paymentStatus].toLowerCase()}
                    {order.paymentReference && ` (comprobante ${order.paymentReference})`}
                  </dd>
                </dl>
                <label className={labelClass}>
                  Cómo va el pedido
                  <select value={order.status} onChange={(e) => change(order, { status: e.target.value as StoredOrder['status'] })} className={fieldClass}>
                    {Object.entries(ORDER_STATUS_LABELS).map(([id, label]) => <option key={id} value={id}>{label}</option>)}
                  </select>
                </label>
                <div className="flex flex-wrap items-center gap-3">
                  <a href={chatLink(order.customerPhone)} target="_blank" rel="noopener noreferrer" className={outlineButton}>Escribir al cliente</a>
                  {order.paymentStatus === 'por_verificar' && (
                    <>
                      <button type="button" onClick={() => change(order, { paymentStatus: 'pagado' })} className={outlineButton}>Ya recibí el pago</button>
                      <button type="button" onClick={() => change(order, { paymentStatus: 'rechazado' })} className={`${textButton} text-red-700`}>El pago no llegó</button>
                    </>
                  )}
                  {order.paymentStatus === 'rechazado' && (
                    <button type="button" onClick={() => change(order, { paymentStatus: 'por_verificar' })} className={textButton}>Volver a verificar</button>
                  )}
                  {order.paymentStatus === 'contra_entrega' && (
                    <button type="button" onClick={() => change(order, { paymentStatus: 'pagado' })} className={outlineButton}>Ya me pagó</button>
                  )}
                </div>
              </div>
            </details>
          </li>
        ))}
      </ul>
      {orders && orders.length >= 50 && <p className="mt-3 text-sm text-muted">Se muestran los 50 más recientes.</p>}
    </div>
  );
}
