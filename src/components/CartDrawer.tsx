import { useState } from 'react';
import {
  X,
  Trash2,
  Plus,
  Minus,
  ShoppingBag,
  Send,
  Bike,
  Store,
  CheckCircle2,
  Clock,
  ArrowRight,
  Lock,
  CreditCard,
  Smartphone,
  ShieldCheck,
} from 'lucide-react';
import { CartItem, BoxPackOrderItem, DeliveryOrder, SauceItem } from '../types/restaurant';
import { useCustomization } from '../context/CustomizationContext';
import PaymentGatewayModal from './PaymentGatewayModal';
import ProductVisual from './ProductVisual';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  items: CartItem[];
  packItems: BoxPackOrderItem[];
  sauceItems: { sauce: SauceItem; quantity: number }[];
  onUpdateQuantity: (dishId: string, quantity: number) => void;
  onRemoveItem: (dishId: string) => void;
  onRemovePackItem: (index: number) => void;
  onRemoveSauceItem: (sauceId: string) => void;
  onClearCart: () => void;
}

export default function CartDrawer({
  isOpen,
  onClose,
  items,
  packItems,
  sauceItems,
  onUpdateQuantity,
  onRemoveItem,
  onRemovePackItem,
  onRemoveSauceItem,
  onClearCart,
}: CartDrawerProps) {
  const { state } = useCustomization();
  const [orderType, setOrderType] = useState<'pickup' | 'delivery'>('delivery');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerAddress, setCustomerAddress] = useState('');
  const [preferredTime, setPreferredTime] = useState('En 35-45 minutos (Servicio Preferente)');
  const [tipPercent, setTipPercent] = useState<number>(state.pricingRules?.tipPercentages?.[1] ?? 5);
  const [couponInput, setCouponInput] = useState('');
  const [appliedCouponCode, setAppliedCouponCode] = useState<string>('');
  const [couponError, setCouponError] = useState<string>('');
  
  const [isPaymentGatewayOpen, setIsPaymentGatewayOpen] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState<DeliveryOrder | null>(null);

  if (!isOpen) return null;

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

  const subtotalItems = items.reduce((sum, item) => sum + item.dish.price * item.quantity, 0);
  const subtotalPacks = packItems.reduce((sum, pack) => sum + pack.totalPrice, 0);
  const subtotalSauces = sauceItems.reduce((sum, s) => sum + s.sauce.price * s.quantity, 0);
  
  const subtotal = subtotalItems + subtotalPacks + subtotalSauces;
  const freeThreshold = pricing.freeShippingThreshold ?? state.restaurantInfo.freeShippingThreshold ?? 20;
  const isFreeDelivery = subtotal >= freeThreshold;
  const deliveryFee = orderType === 'delivery' ? (isFreeDelivery ? 0 : pricing.deliveryFee) : 0;
  const pickupPct = pricing.pickupDiscountPercent ?? 5;
  const discountPickup = orderType === 'pickup' ? +(subtotal * (pickupPct / 100)).toFixed(2) : 0;

  // Match applied coupon against state.coupons or state.restaurantInfo.couponCode
  const activeCoupons = (state.coupons || []).filter((c) => c.active);
  const matchedCoupon = appliedCouponCode
    ? activeCoupons.find((c) => c.code.toUpperCase() === appliedCouponCode.toUpperCase()) ||
      (appliedCouponCode.toUpperCase() === (state.restaurantInfo.couponCode || '').toUpperCase()
        ? {
            id: 'main-coupon',
            code: state.restaurantInfo.couponCode,
            discountPercent: state.restaurantInfo.couponDiscountPercent || 10,
            minOrderAmount: 0,
            description: 'Cupón promocional principal',
            active: true,
          }
        : undefined)
    : undefined;

  const isCouponEligible = matchedCoupon ? subtotal >= (matchedCoupon.minOrderAmount || 0) : false;
  const couponDiscountAmount =
    matchedCoupon && isCouponEligible ? +((subtotal * matchedCoupon.discountPercent) / 100).toFixed(2) : 0;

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
    const found =
      activeCoupons.find((c) => c.code.toUpperCase() === raw) ||
      (raw === (state.restaurantInfo.couponCode || '').toUpperCase()
        ? {
            id: 'main',
            code: state.restaurantInfo.couponCode,
            discountPercent: state.restaurantInfo.couponDiscountPercent || 10,
            minOrderAmount: 0,
            description: 'Cupón oficial',
            active: true,
          }
        : undefined);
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

  const handleProceedToPaymentGateway = (e: React.FormEvent) => {
    e.preventDefault();
    if (totalCartCount === 0) return;
    if (!customerName.trim() || !customerPhone.trim()) return;
    if (orderType === 'delivery' && !customerAddress.trim()) return;

    // Open full payment gateway
    setIsPaymentGatewayOpen(true);
  };

  const handlePaymentSuccess = (newOrder: DeliveryOrder) => {
    setConfirmedOrder(newOrder);
    setIsPaymentGatewayOpen(false);
    onClearCart();
  };

  const createWhatsAppOrderLink = () => {
    if (!confirmedOrder) return '';
    
    let details = '';
    
    if (confirmedOrder.packItems && confirmedOrder.packItems.length > 0) {
      details += `*📦 COFRES GASTRONÓMICOS:*\n`;
      confirmedOrder.packItems.forEach((p, idx) => {
        details += `\n*Cofre #${idx + 1}: ${p.pack.name} (${p.bakingStyle === 'horneadas_calientes' ? '🔥 Calientes' : '❄️ Para Hornear'})*\n`;
        p.empanadas.forEach((emp) => {
          details += `  • ${emp.quantity}x ${emp.dish.name} [Lacre: ${emp.dish.sealStamp}]\n`;
        });
        if (p.sauces.length > 0) {
          details += `  _Emulsiones:_ ${p.sauces.map((s) => `${s.quantity}x ${s.sauce.name}`).join(', ')}\n`;
        }
      });
    }

    if (confirmedOrder.items.length > 0) {
      details += `\n*🥟 PIEZAS DE AUTOR SUELTAS:*\n`;
      confirmedOrder.items.forEach((it) => {
        details += `• ${it.quantity}x ${it.dish.name} ($${(it.dish.price * it.quantity).toFixed(2)} USD)\n`;
      });
    }

    const paymentLabel = confirmedOrder.paymentMethod === 'bizum' ? 'DEUNA! / TRANSFERENCIA QR' : confirmedOrder.paymentMethod.toUpperCase();
    const msg = `*COMANDA CONFIRMADA ${state.restaurantInfo.name.toUpperCase()} #${confirmedOrder.orderId}*\n` +
      `👤 *Comensal:* ${confirmedOrder.customerName}\n` +
      `📱 *Teléfono:* ${confirmedOrder.customerPhone}\n` +
      `🛵 *Modalidad:* ${confirmedOrder.orderType === 'delivery' ? `Entrega en: ${confirmedOrder.customerAddress}` : `Recogida en Atelier ${state.restaurantInfo.name}`}\n` +
      `⏰ *Hora:* ${confirmedOrder.preferredTime}\n\n` +
      details + `\n` +
      `💳 *Pago:* ${paymentLabel} (PAGADO Y AUTORIZADO)\n` +
      `💰 *TOTAL PAGADO:* $${confirmedOrder.total.toFixed(2)} USD`;

    const phoneDigits = state.restaurantInfo.whatsapp.replace(/[^0-9]/g, '') || '593998889900';
    return `https://wa.me/${phoneDigits}?text=${encodeURIComponent(msg)}`;
  };

  return (
    <>
      <div 
        data-lenis-prevent="true"
        className="fixed inset-0 z-50 overflow-hidden bg-stone-950/60 backdrop-blur-xs animate-in fade-in duration-300"
      >
        <div className="absolute inset-0" onClick={onClose} />

        <div 
          data-lenis-prevent="true"
          className="fixed inset-y-0 right-0 max-w-full flex pl-6 sm:pl-10"
        >
          <div 
            data-lenis-prevent="true"
            className="w-screen max-w-lg bg-[#FFFBF0] border-l border-[#1C1712]/15 shadow-2xl flex flex-col h-full text-[#16120E] relative z-10"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div 
              className="p-5 sm:p-6 bg-[#1C1712] text-[#FFFBF0] border-b border-black/10 flex items-center justify-between shrink-0 transition-colors"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-white/10 border border-white/20 flex items-center justify-center">
                  <ShoppingBag className="w-5 h-5 text-[#FFCD00]" />
                </div>
                <div>
                  <h3 className="font-serif text-lg sm:text-xl font-normal text-[#FFFBF0]">
                    Tu Carrito de Compra
                  </h3>
                  <span className="text-[11px] text-[#FFF4D1]/80 font-sans block">
                    {totalCartCount} {totalCartCount === 1 ? 'producto seleccionado' : 'productos seleccionados'}
                  </span>
                </div>
              </div>

              <button
                onClick={onClose}
                className="p-2 rounded-full text-[#FFFBF0]/80 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                aria-label="Cerrar carrito"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Free Shipping Progress Bar */}
            {!confirmedOrder && (
              <div className="px-5 py-3 bg-[#FFF4D1] border-b border-[#1C1712]/10 shrink-0">
                <div className="flex items-center justify-between text-xs font-sans mb-1.5">
                  {subtotal >= freeThreshold ? (
                    <span className="text-[#1C1712] font-semibold flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 text-[#9A6B00]" />
                      <span>¡Tienes envío GRATIS en tu pedido!</span>
                    </span>
                  ) : (
                    <span className="text-[#16120E]/85">
                      Te faltan <strong className="text-[#1C1712]">${(freeThreshold - subtotal).toFixed(2)} USD</strong> para <strong className="text-[#9A6B00]">Envío GRATIS</strong>
                    </span>
                  )}
                  <span className="text-[11px] font-mono font-semibold text-[#1C1712]">
                    {Math.min(100, Math.round((subtotal / freeThreshold) * 100))}%
                  </span>
                </div>
                <div className="w-full h-2 rounded-full bg-[#FFFBF0] overflow-hidden border border-[#1C1712]/10">
                  <div
                    style={{ width: `${Math.min(100, (subtotal / freeThreshold) * 100)}%` }}
                    className="h-full bg-[#9A6B00] transition-all duration-300 rounded-full"
                  />
                </div>
              </div>
            )}

            {/* Body */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6 text-xs font-sans">
              {confirmedOrder ? (
                /* Order Placed Success View */
                <div className="py-8 text-center space-y-4">
                  <div className="w-16 h-16 bg-emerald-100 text-emerald-800 rounded-full flex items-center justify-center mx-auto shadow-inner">
                    <CheckCircle2 className="w-8 h-8" />
                  </div>
                  <div>
                    <span className="text-[10px] font-serif uppercase tracking-[0.25em] text-[#9A6B00] font-bold block mb-1">
                      Pedido Confirmado & Pagado
                    </span>
                    <h4 className="text-2xl font-serif text-[#1C1712] font-normal">
                      ¡Pedido #{confirmedOrder.orderId} en preparación!
                    </h4>
                  </div>
                  
                  <p className="text-xs text-[#16120E]/75 max-w-sm mx-auto leading-relaxed">
                    Hemos recibido tu pago con éxito. Nuestro obrador artesanal está horneando tu pedido para que llegue recién hecho a tu mesa.
                  </p>

                  <div className="p-4 rounded-2xl bg-white border border-[#1C1712]/12 text-left space-y-2 text-xs">
                    <div className="flex justify-between border-b border-[#FFF4D1] pb-2 font-bold font-serif text-[#1C1712]">
                      <span>Total Pagado:</span>
                      <span className="text-[#9A6B00]">${confirmedOrder.total.toFixed(2)} USD</span>
                    </div>
                    <div className="flex justify-between text-[11px] text-[#16120E]/75">
                      <span>Cliente:</span>
                      <span>{confirmedOrder.customerName}</span>
                    </div>
                    <div className="flex justify-between text-[11px] text-[#16120E]/75">
                      <span>Entrega estimada:</span>
                      <span>{confirmedOrder.preferredTime}</span>
                    </div>
                  </div>

                  <div className="pt-4 space-y-2">
                    <a
                      href={createWhatsAppOrderLink()}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full py-3.5 px-6 bg-[#1C1712] hover:bg-[#0F0C09] text-[#FFFBF0] rounded-xl font-sans font-semibold text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-sm transition-all cursor-pointer"
                    >
                      <Send className="w-4 h-4 text-[#FFCD00]" />
                      <span>Recibir comprobante por WhatsApp</span>
                    </a>

                    <button
                      type="button"
                      onClick={() => setConfirmedOrder(null)}
                      className="w-full py-2.5 text-xs text-[#1C1712] hover:text-[#9A6B00] font-sans underline cursor-pointer"
                    >
                      Realizar otro pedido
                    </button>
                  </div>
                </div>
              ) : totalCartCount === 0 ? (
                /* Empty Cart */
                <div className="py-20 text-center space-y-4">
                  <div className="w-16 h-16 rounded-full bg-[#FFF4D1] text-[#1C1712] flex items-center justify-center mx-auto">
                    <ShoppingBag className="w-8 h-8 opacity-70" />
                  </div>
                  <div>
                    <h4 className="text-xl font-serif text-[#1C1712]">Tu carrito está vacío</h4>
                    <p className="text-xs text-[#16120E]/70 mt-1 max-w-xs mx-auto leading-relaxed">
                      Explora nuestras empanadas recién horneadas o arma tu cofre de degustación a medida.
                    </p>
                  </div>
                  <button
                    onClick={onClose}
                    className="px-6 py-3 rounded-xl bg-[#1C1712] hover:bg-[#0F0C09] text-[#FFFBF0] font-sans uppercase tracking-[0.14em] text-xs font-semibold shadow-sm cursor-pointer"
                  >
                    Explorar empanadas
                  </button>
                </div>
              ) : (
                /* Active Cart Items & Checkout Trigger */
                <form onSubmit={handleProceedToPaymentGateway} className="space-y-6">
                  {/* Delivery / Pickup Tabs */}
                  <div className="grid grid-cols-2 p-1 bg-[#FFF4D1] rounded-xl border border-[#1C1712]/12">
                    <button
                      type="button"
                      onClick={() => setOrderType('delivery')}
                      className={`py-2 rounded-lg font-sans text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                        orderType === 'delivery'
                          ? 'bg-white text-[#1C1712] shadow-2xs'
                          : 'text-[#16120E]/70 hover:text-[#1C1712]'
                      }`}
                    >
                      <Bike className="w-3.5 h-3.5 text-[#9A6B00]" />
                      <span>Entrega a domicilio</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setOrderType('pickup')}
                      className={`py-2 rounded-lg font-sans text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                        orderType === 'pickup'
                          ? 'bg-white text-[#1C1712] shadow-2xs'
                          : 'text-[#16120E]/70 hover:text-[#1C1712]'
                      }`}
                    >
                      <Store className="w-3.5 h-3.5 text-[#9A6B00]" />
                      <span>Recogida en local (-{pickupPct}%)</span>
                    </button>
                  </div>

                  {/* List of Custom Boxes */}
                  {packItems.length > 0 && (
                    <div className="space-y-3">
                      <div className="font-serif font-bold text-xs text-[#7A6A55] uppercase tracking-wider">
                        Cofres Configurados ({packItems.length})
                      </div>
                      {packItems.map((box, idx) => (
                        <div
                          key={idx}
                          className="p-4 rounded-2xl bg-white border border-[#EADFC2] space-y-2 relative"
                        >
                          <button
                            type="button"
                            onClick={() => onRemovePackItem(idx)}
                            className="absolute top-3 right-3 text-[#a89988] hover:text-red-600 p-1 cursor-pointer"
                            title="Eliminar cofre"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>

                          <div className="flex items-center justify-between pr-6">
                            <span className="font-serif font-bold text-sm text-[#2A2118]">
                              {box.pack.name} ({box.pack.empanadasCount} piezas)
                            </span>
                            <span className="font-serif font-bold text-[#7A6A55] tabular-nums">
                              ${box.totalPrice.toFixed(2)} USD
                            </span>
                          </div>

                          <div className="text-[11px] text-[#7a6a58] space-y-1">
                            <div className="line-clamp-2">
                              {box.empanadas.map((e) => `${e.quantity}x ${e.dish.name}`).join(' · ')}
                            </div>
                            {box.sauces.length > 0 && (
                              <div className="text-[10px] text-[#7A6A55] italic">
                                Salsas: {box.sauces.map((s) => `${s.quantity}x ${s.sauce.name}`).join(', ')}
                              </div>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* List of Single Dishes */}
                  {items.length > 0 && (
                    <div className="space-y-3">
                      <div className="font-serif font-bold text-xs text-[#7A6A55] uppercase tracking-wider">
                        Empanadas Individuales ({items.reduce((s, i) => s + i.quantity, 0)})
                      </div>
                      {items.map((item) => (
                        <div
                          key={item.dish.id}
                          className="p-3.5 rounded-2xl bg-white border border-[#EADFC2] flex items-center justify-between gap-3"
                        >
                          <ProductVisual
                            item={item.dish}
                            kind="dish"
                            compact
                            className="w-14 h-11 rounded-xl border border-[#EADFC2] shrink-0"
                          />
                          <div className="min-w-0 flex-1">
                            <div className="font-serif font-bold text-xs text-[#2A2118] truncate">
                              {item.dish.name}
                            </div>
                            <div className="text-[10px] text-[#7a6a58] font-mono">
                              {item.dish.sealStamp} · ${item.dish.price.toFixed(2)} USD / ud
                            </div>
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            <div className="flex items-center bg-[#FFFBF0] rounded-full border border-[#EADFC2] p-0.5">
                              <button
                                type="button"
                                onClick={() => onUpdateQuantity(item.dish.id, item.quantity - 1)}
                                className="w-6 h-6 rounded-full flex items-center justify-center hover:bg-white text-[#2A2118] cursor-pointer"
                              >
                                <Minus className="w-3 h-3" />
                              </button>
                              <span className="w-6 text-center font-bold text-xs tabular-nums">
                                {item.quantity}
                              </span>
                              <button
                                type="button"
                                onClick={() => onUpdateQuantity(item.dish.id, item.quantity + 1)}
                                className="w-6 h-6 rounded-full flex items-center justify-center hover:bg-white text-[#2A2118] cursor-pointer"
                              >
                                <Plus className="w-3 h-3" />
                              </button>
                            </div>

                            <span className="font-serif font-bold text-xs text-[#7A6A55] w-16 text-right tabular-nums">
                              ${(item.dish.price * item.quantity).toFixed(2)}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Customer Information Inputs */}
                  <div className="p-4 sm:p-5 rounded-2xl bg-white border border-[#EADFC2] space-y-3 text-xs">
                    <span className="font-serif font-bold text-sm text-[#2A2118] block">
                      Datos de Contacto & Entrega
                    </span>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[#2A2118] mb-1 font-serif">Nombre Completo *</label>
                        <input
                          type="text"
                          required
                          placeholder="Ej: Camila Andrade"
                          value={customerName}
                          onChange={(e) => setCustomerName(e.target.value)}
                          className="w-full px-3.5 py-2 rounded-xl bg-[#FFFBF0] border border-[#EADFC2] text-[#2A2118]"
                        />
                      </div>

                      <div>
                        <label className="block text-[#2A2118] mb-1 font-serif">Teléfono Celular *</label>
                        <input
                          type="tel"
                          required
                          placeholder="+593 99 888 9900"
                          value={customerPhone}
                          onChange={(e) => setCustomerPhone(e.target.value)}
                          className="w-full px-3.5 py-2 rounded-xl bg-[#FFFBF0] border border-[#EADFC2] text-[#2A2118]"
                        />
                      </div>
                    </div>

                    {orderType === 'delivery' && (
                      <div>
                        <label className="block text-[#2A2118] mb-1 font-serif">Dirección de Entrega en Ecuador *</label>
                        <input
                          type="text"
                          required
                          placeholder="Av. República del Salvador, edificio, departamento, sector (Quito / Cumbayá / Samborondón)"
                          value={customerAddress}
                          onChange={(e) => setCustomerAddress(e.target.value)}
                          className="w-full px-3.5 py-2 rounded-xl bg-[#FFFBF0] border border-[#EADFC2] text-[#2A2118]"
                        />
                      </div>
                    )}
                  </div>

                  {/* Coupon Code & Tip Percentage Selector */}
                  <div className="p-4 rounded-2xl bg-white border border-[#EADFC2] space-y-3 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-serif font-bold text-[#2A2118]">Cupón Promocional de Descuento:</span>
                      {matchedCoupon && isCouponEligible && (
                        <span className="text-[11px] text-emerald-700 font-bold">
                          ✓ {matchedCoupon.code} (-{matchedCoupon.discountPercent}%)
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        placeholder={`Ej: ${state.restaurantInfo.couponCode || 'SATUCO10'}`}
                        value={couponInput}
                        onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                        className="flex-1 px-3 py-2 rounded-xl bg-[#FFFBF0] border border-[#EADFC2] text-[#2A2118] font-mono uppercase text-xs"
                      />
                      <button
                        type="button"
                        onClick={() => handleApplyCouponCode()}
                        style={{ backgroundColor: state.theme.primaryColor }}
                        className="px-4 py-2 rounded-xl text-white font-serif font-bold text-xs cursor-pointer"
                      >
                        Aplicar
                      </button>
                      {appliedCouponCode && (
                        <button
                          type="button"
                          onClick={() => {
                            setAppliedCouponCode('');
                            setCouponInput('');
                            setCouponError('');
                          }}
                          className="px-2.5 py-2 rounded-xl bg-rose-50 text-rose-700 text-xs font-serif font-bold cursor-pointer"
                        >
                          Quitar
                        </button>
                      )}
                    </div>

                    {couponError && <p className="text-[11px] text-rose-600 font-medium">{couponError}</p>}

                    {/* Active 1-Click Coupons */}
                    {activeCoupons.length > 0 && (
                      <div className="flex flex-wrap items-center gap-1.5 pt-1">
                        <span className="text-[10px] text-[#7a6a58]">Cupones activos:</span>
                        {activeCoupons.map((c) => (
                          <button
                            key={c.id}
                            type="button"
                            onClick={() => handleApplyCouponCode(c.code)}
                            className={`px-2 py-0.5 rounded-md text-[10px] font-mono font-bold border transition-colors cursor-pointer ${
                              appliedCouponCode.toUpperCase() === c.code.toUpperCase()
                                ? 'bg-emerald-600 text-white border-emerald-600'
                                : 'bg-[#FFFBF0] text-[#2A2118] border-[#EADFC2] hover:bg-[#FFF4D1]'
                            }`}
                          >
                            {c.code} (-{c.discountPercent}%)
                          </button>
                        ))}
                      </div>
                    )}

                    {/* Tip Percentages Selector */}
                    <div className="pt-2 border-t border-[#FFF4D1] flex items-center justify-between gap-2 flex-wrap">
                      <span className="font-serif text-[#6b5844]">Cortesía / Propina voluntaria al equipo:</span>
                      <div className="flex items-center gap-1">
                        {(pricing.tipPercentages || [0, 5, 10, 15]).map((pct) => (
                          <button
                            key={pct}
                            type="button"
                            onClick={() => setTipPercent(pct)}
                            className={`px-2.5 py-1 rounded-lg text-[11px] font-serif font-bold border transition-all cursor-pointer ${
                              tipPercent === pct
                                ? 'bg-[#2A2118] text-white border-[#2A2118]'
                                : 'bg-[#FFFBF0] text-[#2A2118] border-[#EADFC2]'
                            }`}
                          >
                            {pct}%
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Summary Breakdown Card */}
                  <div className="p-4 sm:p-5 rounded-2xl bg-white border border-[#EADFC2] space-y-2 text-xs">
                    <div className="flex justify-between text-[#6b5844]">
                      <span className="font-serif">Subtotal:</span>
                      <span className="tabular-nums font-serif">${subtotal.toFixed(2)} USD</span>
                    </div>
                    {discountPickup > 0 && (
                      <div className="flex justify-between text-[#3b694a] font-serif">
                        <span>Cortesía Recogida en Atelier (-{pickupPct}%):</span>
                        <span className="tabular-nums">-${discountPickup.toFixed(2)} USD</span>
                      </div>
                    )}
                    {couponDiscountAmount > 0 && matchedCoupon && (
                      <div className="flex justify-between text-emerald-700 font-serif font-bold">
                        <span>Cupón {matchedCoupon.code} (-{matchedCoupon.discountPercent}%):</span>
                        <span className="tabular-nums">-${couponDiscountAmount.toFixed(2)} USD</span>
                      </div>
                    )}
                    {deliveryFee > 0 && (
                      <div className="flex justify-between text-[#6b5844]">
                        <span className="font-serif">Servicio de Transporte:</span>
                        <span className="tabular-nums font-serif">${deliveryFee.toFixed(2)} USD</span>
                      </div>
                    )}
                    {packagingFee > 0 && (
                      <div className="flex justify-between text-[#6b5844]">
                        <span className="font-serif">Cofre Térmico Satinado:</span>
                        <span className="tabular-nums font-serif">${packagingFee.toFixed(2)} USD</span>
                      </div>
                    )}
                    {isFreeDelivery && orderType === 'delivery' && (
                      <div className="flex justify-between text-emerald-700 font-serif">
                        <span>Envío Protegido:</span>
                        <span className="font-bold">¡Gratis! (&gt;${freeThreshold} USD)</span>
                      </div>
                    )}
                    {taxPct > 0 && (
                      <div className="flex justify-between text-[#7a6a58] text-[11px]">
                        <span className="font-serif">
                          IVA Ecuador ({taxPct}% {pricing.taxIncludedInPrices ? 'incluido' : 'adicional'}):
                        </span>
                        <span className="tabular-nums font-serif">
                          {pricing.taxIncludedInPrices ? `($${taxAmount.toFixed(2)} USD)` : `+$${taxAmount.toFixed(2)} USD`}
                        </span>
                      </div>
                    )}
                    {tipAmount > 0 && (
                      <div className="flex justify-between text-[#6b5844]">
                        <span className="font-serif">Propina Voluntaria ({tipPercent}%):</span>
                        <span className="tabular-nums font-serif">+${tipAmount.toFixed(2)} USD</span>
                      </div>
                    )}
                    <div className="pt-2.5 border-t border-[#FFF4D1] flex justify-between text-xl sm:text-2xl font-serif text-[#1C1712]">
                      <span>Total:</span>
                      <span className="tabular-nums text-[#1C1712] font-semibold">${grandTotal.toFixed(2)} USD</span>
                    </div>
                  </div>

                  {/* Primary Checkout Button */}
                  <div className="space-y-2.5">
                    <button
                      type="submit"
                      className="w-full py-4 px-6 text-xs font-sans font-semibold uppercase tracking-[0.16em] bg-[#1C1712] hover:bg-[#0F0C09] text-[#FFFBF0] rounded-xl shadow-md transition-all cursor-pointer flex items-center justify-center gap-2"
                    >
                      <Lock className="w-4 h-4 text-[#FFCD00]" />
                      <span>Finalizar compra · ${grandTotal.toFixed(2)} USD</span>
                      <ArrowRight className="w-4 h-4 ml-1" />
                    </button>

                    <div className="flex items-center justify-center gap-3 text-[10px] text-[#16120E]/60 pt-1 font-sans">
                      <span>Deuna! QR</span>
                      <span>·</span>
                      <span>Tarjeta Débito / Crédito</span>
                      <span>·</span>
                      <span>Efectivo</span>
                    </div>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Full Integrated Interactive Payment Gateway Modal */}
      <PaymentGatewayModal
        isOpen={isPaymentGatewayOpen}
        onClose={() => setIsPaymentGatewayOpen(false)}
        items={items}
        packItems={packItems}
        sauceItems={sauceItems}
        customerName={customerName}
        customerPhone={customerPhone}
        customerAddress={customerAddress}
        orderType={orderType}
        preferredTime={preferredTime}
        subtotal={subtotal}
        deliveryFee={deliveryFee}
        tipAmount={tipAmount}
        grandTotal={grandTotal}
        onPaymentSuccess={handlePaymentSuccess}
      />
    </>
  );
}
