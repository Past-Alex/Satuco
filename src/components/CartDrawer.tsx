import { useEffect, useState } from 'react';
import { CartItem, BoxPackOrderItem, DeliveryOrder, SauceItem } from '../types/restaurant';
import { useCustomization } from '../context/CustomizationContext';
import { dishPhoto, dishShortName } from '../utils/dishes';
import { buildOrderWhatsAppLink, paymentStatusLabel } from '../utils/orderMessage';
import { dishLineTotal, volumeDiscountPercent } from '../utils/pricing';
import DishPhoto from './DishPhoto';
import PaymentGatewayModal from './PaymentGatewayModal';
import { Choices, Dialog, QuantityControl, fieldClass, labelClass, outlineButton, primaryButton } from './ui';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  items: CartItem[];
  packItems: BoxPackOrderItem[];
  sauceItems: { sauce: SauceItem; quantity: number }[];
  onUpdateQuantity: (index: number, quantity: number) => void;
  onRemovePackItem: (index: number) => void;
  deliveryAddress: string;
  onSetSauceQuantity: (sauce: SauceItem, quantity: number) => void;
  onClearCart: () => void;
  onOrderPlaced: (order: DeliveryOrder) => void;
  /** Coupon chosen outside the cart; a new object applies it again. */
  requestedCoupon: { code: string } | null;
}

export default function CartDrawer({
  isOpen,
  onClose,
  items,
  packItems,
  sauceItems,
  onUpdateQuantity,
  onRemovePackItem,
  onSetSauceQuantity,
  deliveryAddress,
  onClearCart,
  onOrderPlaced,
  requestedCoupon,
}: CartDrawerProps) {
  const { state, isAdmin } = useCustomization();
  const [orderType, setOrderType] = useState<'pickup' | 'delivery'>('delivery');
  const [tipPercent, setTipPercent] = useState<number>(0);
  const [couponInput, setCouponInput] = useState('');
  const [appliedCouponCode, setAppliedCouponCode] = useState<string>('');
  const [couponError, setCouponError] = useState<string>('');
  
  const [isPaymentGatewayOpen, setIsPaymentGatewayOpen] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState<DeliveryOrder | null>(null);

  useEffect(() => {
    if (!requestedCoupon) return;
    setAppliedCouponCode(requestedCoupon.code);
    setCouponInput(requestedCoupon.code);
    setCouponError('');
  }, [requestedCoupon]);

  const pricing = state.pricingRules || {
    taxPercent: 15,
    taxIncludedInPrices: true,
    pickupDiscountPercent: 5,
    deliveryFee: 2.5,
    freeShippingThreshold: state.restaurantInfo.freeShippingThreshold || 20,
    packagingFee: 0,
    qty3DiscountPercent: 6,
    qty6DiscountPercent: 12,
    packDefaultSavingPercent: 15,
    strikethroughMarkupPercent: 12,
    tipPercentages: [0, 5, 10, 15],
  };

  const subtotalItems = items.reduce((sum, item) => sum + dishLineTotal(item.dish, item.quantity, pricing), 0);
  const subtotalPacks = packItems.reduce((sum, pack) => sum + pack.totalPrice, 0);
  const subtotalSauces = sauceItems.reduce((sum, s) => sum + s.sauce.price * s.quantity, 0);
  
  const subtotal = subtotalItems + subtotalPacks + subtotalSauces;
  const freeThreshold = pricing.freeShippingThreshold ?? state.restaurantInfo.freeShippingThreshold ?? 20;
  const isFreeDelivery = subtotal >= freeThreshold;
  const deliveryFee = orderType === 'delivery' ? (isFreeDelivery ? 0 : pricing.deliveryFee) : 0;
  const pickupPct = pricing.pickupDiscountPercent ?? 5;
  const discountPickup = orderType === 'pickup' ? +(subtotal * (pickupPct / 100)).toFixed(2) : 0;

  const activeCoupons = (state.coupons || []).filter((c) => c.active);
  const findCoupon = (code: string) => activeCoupons.find((c) => c.code.toUpperCase() === code.toUpperCase());
  const matchedCoupon = appliedCouponCode ? findCoupon(appliedCouponCode) : undefined;

  const isCouponEligible = matchedCoupon ? subtotal >= (matchedCoupon.minOrderAmount || 0) : false;
  const couponDiscountAmount =
    matchedCoupon && isCouponEligible ? +((subtotal * matchedCoupon.discountPercent) / 100).toFixed(2) : 0;

  const couponNotice =
    couponError ||
    (appliedCouponCode && !matchedCoupon
      ? 'Código no válido o inactivo'
      : matchedCoupon && !isCouponEligible
      ? `${matchedCoupon.code} se aplicará cuando tu compra llegue a $${matchedCoupon.minOrderAmount.toFixed(2)} USD`
      : '');

  const packagingFee = pricing.packagingFee || 0;
  const netAfterDiscounts = Math.max(0, subtotal - discountPickup - couponDiscountAmount);
  const taxPct = pricing.taxPercent ?? 15;
  const taxAmount = pricing.taxIncludedInPrices
    ? +((netAfterDiscounts * taxPct) / (100 + taxPct)).toFixed(2)
    : +((netAfterDiscounts * taxPct) / 100).toFixed(2);

  const tipAmount = +((subtotal * tipPercent) / 100).toFixed(2);
  const grandTotal = Math.max(
    0,
    +(
      netAfterDiscounts +
      deliveryFee +
      packagingFee +
      (pricing.taxIncludedInPrices ? 0 : taxAmount) +
      tipAmount
    ).toFixed(2)
  );

  const handleApplyCouponCode = (codeToApply?: string) => {
    const raw = (codeToApply ?? couponInput).trim().toUpperCase();
    if (!raw) return;
    const found = findCoupon(raw);
    if (!found) {
      setCouponError('Código no válido o inactivo');
      return;
    }
    if (subtotal < (found.minOrderAmount || 0)) {
      setCouponError(`Compra mínima de $${found.minOrderAmount.toFixed(2)} USD para usar ${found.code}`);
      return;
    }
    setAppliedCouponCode(found.code);
    setCouponInput(found.code);
    setCouponError('');
  };

  const totalCartCount = items.reduce((sum, i) => sum + i.quantity, 0) + 
    packItems.reduce((sum, p) => sum + p.pack.empanadasCount, 0) + 
    sauceItems.reduce((sum, s) => sum + s.quantity, 0);

  const handleOrderPlaced = (newOrder: DeliveryOrder) => {
    setConfirmedOrder(newOrder);
    setIsPaymentGatewayOpen(false);
    onClearCart();
    onOrderPlaced(newOrder);
  };

  const money = (amount: number) => `$${amount.toFixed(2)}`;
  const removeButton = 'min-h-11 text-sm font-semibold underline underline-offset-4 cursor-pointer';
  const missingForFreeDelivery = freeThreshold - subtotal;

  const summary: { label: string; value: string }[] = [
    { label: 'Subtotal', value: money(subtotal) },
    ...(discountPickup > 0 ? [{ label: `Retiro en el local (-${pickupPct}%)`, value: `-${money(discountPickup)}` }] : []),
    ...(matchedCoupon && couponDiscountAmount > 0
      ? [{ label: `Cupón ${matchedCoupon.code} (-${matchedCoupon.discountPercent}%)`, value: `-${money(couponDiscountAmount)}` }]
      : []),
    ...(orderType === 'delivery' ? [{ label: 'Envío', value: deliveryFee > 0 ? money(deliveryFee) : 'Gratis' }] : []),
    ...(packagingFee > 0 ? [{ label: 'Empaque', value: money(packagingFee) }] : []),
    ...(tipAmount > 0 ? [{ label: `Propina (${tipPercent}%)`, value: money(tipAmount) }] : []),
    ...(taxPct > 0
      ? [{ label: `IVA ${taxPct}%${pricing.taxIncludedInPrices ? ' (incluido)' : ''}`, value: money(taxAmount) }]
      : []),
  ];

  const orderView = confirmedOrder && (
    <div role="status">
      <h3 className="font-sans text-2xl font-bold tracking-tight">Pedido registrado</h3>
      <p className="mt-1 text-base text-muted">Número {confirmedOrder.orderId}</p>
      <p className="mt-4 text-base leading-relaxed">
        {confirmedOrder.paymentStatus === 'por_verificar'
          ? 'Tu pago está pendiente de verificar. Envíanos la captura por WhatsApp para que empecemos a prepararlo.'
          : 'Pagarás al recibirlo. Envíanos el pedido por WhatsApp para confirmarlo.'}
      </p>
      <dl className="my-6 p-5 rounded-2xl bg-mist space-y-2 text-base">
        {[
          ['Total', money(confirmedOrder.total)],
          ['Nombre', confirmedOrder.customerName],
          ['Pago', paymentStatusLabel(confirmedOrder)],
          ['Tiempo estimado', confirmedOrder.preferredTime],
        ].map(([label, value]) => (
          <div key={label} className="flex justify-between gap-4">
            <dt className="text-muted">{label}</dt>
            <dd className="font-semibold text-right">{value}</dd>
          </div>
        ))}
      </dl>
      <a
        href={buildOrderWhatsAppLink(confirmedOrder, state.restaurantInfo)}
        target="_blank"
        rel="noopener noreferrer"
        className={`${primaryButton} w-full`}
      >
        {confirmedOrder.paymentStatus === 'por_verificar' ? 'Enviar pedido y captura' : 'Confirmar por WhatsApp'}
      </a>
      <button type="button" onClick={() => setConfirmedOrder(null)} className={`${removeButton} mt-3 w-full`}>
        Hacer otro pedido
      </button>
    </div>
  );

  const cartView = (
    <div className="space-y-7">
      <ul className="divide-y divide-line">
        {packItems.map((box, index) => (
          <li key={`box-${index}`} className="pb-4 pt-4 first:pt-0">
            <div className="flex justify-between gap-3 text-base font-bold">
              <span>{box.pack.name}</span>
              <span className="tabular-nums">{money(box.totalPrice)}</span>
            </div>
            <p className="mt-1 text-sm leading-relaxed text-muted">
              {box.empanadas.map((e) => `${e.quantity} ${dishShortName(e.dish)}`).join(', ')}
              {box.sauces.length > 0 && `. Salsas: ${box.sauces.map((s) => `${s.quantity} ${s.sauce.name}`).join(', ')}`}
              {`. ${box.bakingStyle === 'para_hornear_en_casa' ? 'Para hornear en casa' : 'Recién horneadas'}.`}
            </p>
            <button type="button" onClick={() => onRemovePackItem(index)} aria-label={`Quitar ${box.pack.name}`} className={removeButton}>
              Quitar
            </button>
          </li>
        ))}

        {items.map((item, index) => {
          const discount = volumeDiscountPercent(item.quantity, pricing);
          const name = dishShortName(item.dish);
          return (
            <li key={`${item.dish.id}-${item.bakingStyle}-${item.notes || ''}`} className="py-4 first:pt-0 flex gap-3">
              <DishPhoto src={dishPhoto(item.dish, state.dishes)} alt="" className="w-16 h-16 shrink-0 rounded-xl" />
              <div className="flex-1 min-w-0">
                <p className="text-base font-bold leading-snug">{name}</p>
                <p className="text-sm text-muted">
                  {item.bakingStyle === 'para_hornear_en_casa' ? 'Para hornear en casa' : 'Recién horneada'}
                  {item.notes && ` · ${item.notes}`}
                </p>
                <div className="mt-2 flex items-center justify-between gap-2">
                  <QuantityControl name={name} quantity={item.quantity} onChange={(n) => onUpdateQuantity(index, n)} />
                  <span className="text-right text-base font-bold tabular-nums">
                    {money(dishLineTotal(item.dish, item.quantity, pricing))}
                    {discount > 0 && <span className="block text-sm font-normal text-muted">Ahorras {discount}%</span>}
                  </span>
                </div>
              </div>
            </li>
          );
        })}

        {sauceItems.map(({ sauce, quantity }) => (
          <li key={sauce.id} className="py-4 first:pt-0">
            <p className="text-base font-bold leading-snug">{sauce.name}</p>
            <div className="mt-2 flex items-center justify-between gap-2">
              <QuantityControl name={sauce.name} quantity={quantity} onChange={(n) => onSetSauceQuantity(sauce, n)} />
              <span className="text-base font-bold tabular-nums">{money(sauce.price * quantity)}</span>
            </div>
          </li>
        ))}
      </ul>

      <div>
        <Choices
          label="¿Cómo lo recibes?"
          value={orderType}
          onChange={setOrderType}
          options={[
            { id: 'delivery', label: 'A domicilio' },
            { id: 'pickup', label: pickupPct > 0 ? `Retiro en el local (-${pickupPct}%)` : 'Retiro en el local' },
          ]}
        />
        {orderType === 'delivery' && !isFreeDelivery && (
          <p className="mt-2 text-sm text-muted">Te faltan {money(missingForFreeDelivery)} para el envío gratis.</p>
        )}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleApplyCouponCode();
        }}
      >
        <label htmlFor="cart-coupon" className={labelClass}>Cupón (opcional)</label>
        <div className="flex items-center gap-2">
          <input
            id="cart-coupon"
            type="text"
            maxLength={30}
            value={couponInput}
            onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
            className={fieldClass}
          />
          {appliedCouponCode && appliedCouponCode.toUpperCase() === couponInput.trim() ? (
            <button
              type="button"
              onClick={() => {
                setAppliedCouponCode('');
                setCouponInput('');
                setCouponError('');
              }}
              className={`${outlineButton} mt-1`}
            >
              Quitar
            </button>
          ) : (
            <button type="submit" className={`${outlineButton} mt-1`}>Aplicar</button>
          )}
        </div>
        {couponNotice && <p role="status" className="mt-2 text-sm font-semibold text-red-700">{couponNotice}</p>}
      </form>

      <Choices
        label="Propina para el equipo (opcional)"
        value={String(tipPercent)}
        onChange={(value) => setTipPercent(Number(value))}
        options={(pricing.tipPercentages || [0, 5, 10, 15]).map((pct) => ({ id: String(pct), label: pct === 0 ? 'No' : `${pct}%` }))}
      />

      <dl className="pt-5 border-t border-line space-y-2 text-base">
        {summary.map((row) => (
          <div key={row.label} className="flex justify-between gap-4">
            <dt className="text-muted">{row.label}</dt>
            <dd className="tabular-nums">{row.value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );

  return (
    <>
      {isOpen && (
        <Dialog
          title={confirmedOrder ? 'Tu pedido' : 'Tu carrito'}
          onClose={onClose}
          side
          footer={
            !confirmedOrder &&
            totalCartCount > 0 && (
              <div className="flex items-center justify-between gap-4">
                <span>
                  <span className="block text-sm text-muted">Total</span>
                  <span className="block text-2xl font-bold tabular-nums">{money(grandTotal)}</span>
                </span>
                {/* The admin may be seeing prices that are not published yet */}
                {isAdmin ? (
                  <p className="text-sm text-muted">Para hacer un pedido, sal del editor.</p>
                ) : (
                  <button type="button" onClick={() => setIsPaymentGatewayOpen(true)} className={primaryButton}>
                    Continuar
                  </button>
                )}
              </div>
            )
          }
        >
          {orderView ||
            (totalCartCount === 0 ? (
              <div className="py-10 text-center">
                <p className="text-lg font-bold">Tu carrito está vacío</p>
                <p className="mt-1 mb-6 text-base text-muted">Elige tus empanadas en la carta.</p>
                <button type="button" onClick={onClose} className={primaryButton}>Volver a la página</button>
              </div>
            ) : (
              cartView
            ))}
        </Dialog>
      )}

      {/* Stays mounted so an order waiting for an answer is not lost when the cart closes */}
      <PaymentGatewayModal
        isOpen={isPaymentGatewayOpen}
        onClose={() => setIsPaymentGatewayOpen(false)}
        items={items.map((item) => ({
          ...item,
          lineTotal: dishLineTotal(item.dish, item.quantity, pricing),
        }))}
        packItems={packItems}
        sauceItems={sauceItems}
        deliveryAddress={deliveryAddress}
        orderType={orderType}
        preferredTime={state.hero.deliveryTimeEstimate || '30-40 min'}
        subtotal={subtotal}
        deliveryFee={deliveryFee}
        tipAmount={tipAmount}
        grandTotal={grandTotal}
        couponCode={couponDiscountAmount > 0 ? appliedCouponCode : ''}
        onOrderPlaced={handleOrderPlaced}
      />
    </>
  );
}
