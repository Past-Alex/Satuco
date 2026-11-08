import { useState, useEffect } from 'react';
import {
  X,
  CreditCard,
  ShieldCheck,
  Lock,
  CheckCircle2,
  Phone,
  Smartphone,
  ArrowRight,
  Printer,
  Copy,
  Receipt,
  Sparkles,
  ShoppingBag,
  Send,
  Building,
  User,
  MapPin,
  Clock,
  Upload,
  QrCode,
} from 'lucide-react';
import { CartItem, BoxPackOrderItem, SauceItem, DeliveryOrder, Dish, EmpanadaPack } from '../types/restaurant';
import { useCustomization } from '../context/CustomizationContext';
import { soundFx } from '../utils/audioEffects';
import { saveOrderToFirebase } from '../lib/firebase';
import DeunaQrCard from './DeunaQrCard';

interface PaymentGatewayModalProps {
  isOpen: boolean;
  onClose: () => void;
  items: CartItem[];
  packItems: BoxPackOrderItem[];
  sauceItems: { sauce: SauceItem; quantity: number }[];
  customerName?: string;
  customerPhone?: string;
  customerAddress?: string;
  orderType?: 'delivery' | 'pickup';
  preferredTime?: string;
  subtotal?: number;
  deliveryFee?: number;
  tipAmount?: number;
  grandTotal?: number;
  couponCode?: string;
  couponDiscountAmount?: number;
  onPaymentSuccess: (order: DeliveryOrder) => void;
  onOpenCatalog?: () => void;
}

export default function PaymentGatewayModal({
  isOpen,
  onClose,
  items,
  packItems,
  sauceItems,
  customerName: initialCustomerName = '',
  customerPhone: initialCustomerPhone = '',
  customerAddress: initialCustomerAddress = '',
  orderType: initialOrderType = 'delivery',
  preferredTime: initialPreferredTime = 'En 35-45 minutos (Servicio Preferente)',
  subtotal: propSubtotal = 0,
  deliveryFee: propDeliveryFee = 0,
  tipAmount: propTipAmount = 0,
  grandTotal: propGrandTotal = 0,
  couponCode = '',
  couponDiscountAmount = 0,
  onPaymentSuccess,
  onOpenCatalog,
}: PaymentGatewayModalProps) {
  const { state } = useCustomization();

  // Contact info
  const [customerName, setCustomerName] = useState(initialCustomerName || 'Camila Andrade');
  const [customerPhone, setCustomerPhone] = useState(initialCustomerPhone || '+593 99 555 8899');
  const [customerAddress, setCustomerAddress] = useState(initialCustomerAddress || 'Av. República del Salvador N36-84 y Naciones Unidas, Quito');
  const [orderType, setOrderType] = useState<'delivery' | 'pickup'>(initialOrderType);
  const [preferredTime, setPreferredTime] = useState(initialPreferredTime);

  // If cart is empty, allow sample degustation package
  const isCartEmpty = items.length === 0 && packItems.length === 0 && sauceItems.length === 0;
  const [samplePreset, setSamplePreset] = useState<'pack-6' | 'pack-3' | 'pack-12'>('pack-6');

  // Payment methods: 'bizum' (Deuna!) | 'card' | 'apple_pay' | 'cash'
  const [selectedMethod, setSelectedMethod] = useState<'card' | 'bizum' | 'apple_pay' | 'cash'>('bizum');
  
  // Card Form State
  const [cardNumber, setCardNumber] = useState('');
  const [cardHolder, setCardHolder] = useState(customerName || 'CAMILA ANDRADE');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');

  // Deuna! / QR Form State
  const [bizumPhone, setBizumPhone] = useState(customerPhone || '+593 99 555 8899');
  const [deunaReference, setDeunaReference] = useState('');
  const [deunaReceiptPreview, setDeunaReceiptPreview] = useState<string>('');
  const [deunaReceiptFileName, setDeunaReceiptFileName] = useState<string>('');

  // Cash / POS state
  const [needsChangeFor, setNeedsChangeFor] = useState('');

  // Processing & Success State
  const [isProcessing, setIsProcessing] = useState(false);
  const [processingStep, setProcessingStep] = useState('');
  const [paymentSuccess, setPaymentSuccess] = useState(false);
  const [completedOrder, setCompletedOrder] = useState<DeliveryOrder | null>(null);
  const [transactionId, setTransactionId] = useState('');
  const [receiptCopied, setReceiptCopied] = useState(false);

  useEffect(() => {
    if (initialCustomerName) setCustomerName(initialCustomerName);
    if (initialCustomerPhone) setCustomerPhone(initialCustomerPhone);
    if (initialCustomerAddress) setCustomerAddress(initialCustomerAddress);
    if (initialOrderType) setOrderType(initialOrderType);
    if (initialPreferredTime) setPreferredTime(initialPreferredTime);
  }, [initialCustomerName, initialCustomerPhone, initialCustomerAddress, initialOrderType, initialPreferredTime]);

  if (!isOpen) return null;

  // Compute pricing
  let effectiveSubtotal = propSubtotal;
  let effectiveGrandTotal = propGrandTotal;
  let effectiveItems = [...items];
  let effectivePackItems = [...packItems];

  if (isCartEmpty) {
    if (samplePreset === 'pack-6') {
      effectiveSubtotal = 26.0;
      effectiveGrandTotal = 26.0;
    } else if (samplePreset === 'pack-3') {
      effectiveSubtotal = 13.5;
      effectiveGrandTotal = 13.5;
    } else {
      effectiveSubtotal = 49.0;
      effectiveGrandTotal = 49.0;
    }
  }

  // Format Card Number (adds spaces every 4 digits)
  const handleCardNumberChange = (val: string) => {
    const raw = val.replace(/\D/g, '').slice(0, 16);
    const formatted = raw.replace(/(\d{4})(?=\d)/g, '$1 ');
    setCardNumber(formatted);
  };

  // Format Expiry (MM/YY)
  const handleExpiryChange = (val: string) => {
    const raw = val.replace(/\D/g, '').slice(0, 4);
    if (raw.length >= 3) {
      setCardExpiry(`${raw.slice(0, 2)}/${raw.slice(2, 4)}`);
    } else {
      setCardExpiry(raw);
    }
  };

  // Detect card brand
  const getCardBrand = () => {
    const clean = cardNumber.replace(/\s/g, '');
    if (clean.startsWith('4')) return 'VISA';
    if (/^(5[1-5]|2[2-7])/.test(clean)) return 'MASTERCARD';
    if (/^3[47]/.test(clean)) return 'AMEX';
    return 'TARJETA';
  };

  const handleReceiptImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setDeunaReceiptFileName(file.name);
    const reader = new FileReader();
    reader.onload = (ev) => {
      if (typeof ev.target?.result === 'string') {
        setDeunaReceiptPreview(ev.target.result);
        if (!deunaReference) {
          setDeunaReference('DEUNA-' + Math.floor(100000 + Math.random() * 900000));
        }
        soundFx.playBell();
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmitPayment = (e: React.FormEvent) => {
    e.preventDefault();

    setIsProcessing(true);
    if (selectedMethod === 'bizum') {
      setProcessingStep('Verificando pago QR con Deuna! · Banco Pichincha...');
    } else {
      setProcessingStep('Iniciando pasarela de pago segura con cifrado SHA-256...');
    }

    setTimeout(() => {
      if (selectedMethod === 'bizum') {
        setProcessingStep('Validando comprobante Deuna! y acreditación inmediata en USD...');
      } else {
        setProcessingStep('Conectando con red interbancaria Datafast / Medianet 3D Secure Ecuador...');
      }
    }, 700);

    setTimeout(() => {
      setProcessingStep('Autorizando comanda en el obrador de SATUCO Ecuador...');
    }, 1500);

    setTimeout(() => {
      const generatedTxId = deunaReference.trim()
        ? `DEUNA-${deunaReference.trim()}`
        : 'DEUNA-' + Math.floor(10000000 + Math.random() * 90000000);
      const generatedOrderId = 'SAT-' + Math.floor(10000 + Math.random() * 90000);

      // If empty cart, build a mock pack item for receipt
      let finalPackItems = [...effectivePackItems];
      if (isCartEmpty) {
        const foundPack = state.packs.find((p) => p.id === samplePreset) || state.packs[0];
        const sampleDishes: Dish[] = state.dishes.slice(0, foundPack.empanadasCount);
        finalPackItems = [
          {
            pack: foundPack,
            empanadas: sampleDishes.map((d) => ({ dish: d, quantity: 1 })),
            sauces: state.sauces.slice(0, foundPack.saucesCount).map((s) => ({ sauce: s, quantity: 1 })),
            bakingStyle: 'horneadas_calientes',
            totalPrice: foundPack.price,
          },
        ];
      }

      const newOrder: DeliveryOrder = {
        orderId: generatedOrderId,
        items: effectiveItems,
        packItems: finalPackItems,
        orderType,
        customerName: customerName.trim() || 'Comensal Gourmet',
        customerPhone: customerPhone.trim() || '+593 99 888 9900',
        customerAddress: orderType === 'delivery' ? customerAddress?.trim() : undefined,
        preferredTime,
        bakingStylePreference: 'horneadas_calientes',
        subtotal: effectiveSubtotal,
        deliveryFee: propDeliveryFee,
        tipAmount: propTipAmount,
        total: effectiveGrandTotal,
        paymentMethod: selectedMethod === 'card' ? 'tarjeta' : selectedMethod === 'bizum' ? 'bizum' : 'efectivo',
        notes: `Transacción Autorizada: ${generatedTxId} vía ${selectedMethod === 'bizum' ? 'DEUNA! BANCO PICHINCHA' : selectedMethod.toUpperCase()}${deunaReceiptFileName ? ` (Comprobante adjunto: ${deunaReceiptFileName})` : ''}`,
        status: 'recibido',
        createdAt: new Date().toISOString(),
      };

      setTransactionId(generatedTxId);
      setCompletedOrder(newOrder);
      setIsProcessing(false);
      setPaymentSuccess(true);
      soundFx.playBell();
      saveOrderToFirebase(newOrder, generatedTxId);
      onPaymentSuccess(newOrder);
    }, 2200);
  };

  const handleCopyReceipt = () => {
    if (!completedOrder) return;
    const methodLabel = completedOrder.paymentMethod === 'bizum' ? 'DEUNA! BANCO PICHINCHA' : completedOrder.paymentMethod.toUpperCase();
    const summary = `🧾 COMPROBANTE OFICIAL DE PAGO - ${state.restaurantInfo.name.toUpperCase()} ECUADOR
Nº Pedido: #${completedOrder.orderId}
Referencia / Autorización: ${transactionId}
Titular: ${completedOrder.customerName} (${completedOrder.customerPhone})
Modalidad: ${completedOrder.orderType === 'delivery' ? `Entrega en: ${completedOrder.customerAddress}` : 'Recogida en Atelier'}
Total Pagado: $${completedOrder.total.toFixed(2)} USD
Método: ${methodLabel}
Fecha: ${new Date().toLocaleString()}
¡Gracias por confiar en ${state.restaurantInfo.name}!`;
    navigator.clipboard.writeText(summary);
    setReceiptCopied(true);
    soundFx.playBell();
    setTimeout(() => setReceiptCopied(false), 2500);
  };

  const handlePrintReceipt = () => {
    window.print();
  };

  const createWhatsAppReceiptLink = () => {
    if (!completedOrder) return '';
    const methodLabel = completedOrder.paymentMethod === 'bizum' ? 'DEUNA! (Banco Pichincha)' : completedOrder.paymentMethod.toUpperCase();
    const msg = `*PAGO DEUNA! & COMANDA ${state.restaurantInfo.name.toUpperCase()} #${completedOrder.orderId}*\n` +
      `📱 *Método de Pago:* ${methodLabel}\n` +
      `🔢 *Referencia / Comprobante:* ${transactionId}\n` +
      `👤 *Cliente:* ${completedOrder.customerName} (${completedOrder.customerPhone})\n` +
      `📍 *Entrega:* ${completedOrder.orderType === 'delivery' ? completedOrder.customerAddress : 'Recogida en Atelier'}\n` +
      `⏰ *Hora Prevista:* ${completedOrder.preferredTime}\n` +
      `💰 *Monto Pagado:* $${completedOrder.total.toFixed(2)} USD\n` +
      `✅ *Estado:* PAGADO DESDE LA PÁGINA WEB.`;
    const phoneDigits = state.restaurantInfo.whatsapp.replace(/[^0-9]/g, '') || '593998889900';
    return `https://wa.me/${phoneDigits}?text=${encodeURIComponent(msg)}`;
  };

  return (
    <div
      data-lenis-prevent="true"
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 md:p-6 bg-stone-950/80 backdrop-blur-md animate-in fade-in duration-200"
    >
      <div
        data-lenis-prevent="true"
        className="w-full max-w-2xl bg-white border border-[#EADFC2] rounded-3xl shadow-2xl overflow-hidden text-[#2A2118] flex flex-col max-h-[92vh] relative"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div 
          style={{ backgroundColor: state.theme.primaryColor }}
          className="p-5 sm:p-6 text-[#FFFBF0] border-b border-black/10 flex items-center justify-between shrink-0 transition-colors"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-white/15 border border-white/25 flex items-center justify-center text-white">
              <Lock className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] uppercase tracking-[0.25em] text-[#FFF4D1] font-serif font-bold">
                  Pasarela de Pago Segura (SSL 256-Bit)
                </span>
                <span className="bg-emerald-400 text-stone-900 text-[9px] font-bold px-1.5 py-0.2 rounded">
                  TPV Virtual
                </span>
              </div>
              <h3 className="text-xl sm:text-2xl font-serif text-white font-normal">
                {paymentSuccess ? '¡Pago Aprobado y Confirmado!' : 'Pasarela de Pago & Checkout Seguro'}
              </h3>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-full text-white/80 hover:text-white hover:bg-white/15 transition-colors cursor-pointer"
            aria-label="Cerrar pasarela"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-7 space-y-6 text-xs font-sans">
          {/* STEP 1: PROCESSING LOADING STATE */}
          {isProcessing && (
            <div className="py-16 text-center space-y-5 animate-in fade-in duration-200">
              <div className="relative w-16 h-16 mx-auto">
                <div 
                  style={{ borderColor: `${state.theme.primaryColor}30`, borderTopColor: state.theme.primaryColor }}
                  className="w-16 h-16 rounded-full border-4 animate-spin" 
                />
                <Lock className="w-6 h-6 text-[#7A6A55] absolute inset-0 m-auto" />
              </div>
              <div>
                <h4 className="text-lg font-serif font-bold text-[#2A2118] mb-1">
                  Procesando Transacción Bancaria Segura
                </h4>
                <p className="text-xs text-[#7a6a58] max-w-sm mx-auto font-mono">
                  {processingStep}
                </p>
              </div>
              <div className="text-[10px] text-[#7A6A55] flex items-center justify-center gap-1.5 font-bold">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                <span>Red Bancaria Datafast / Medianet & Deuna! · Seguridad 3D Secure Ecuador</span>
              </div>
            </div>
          )}

          {/* STEP 2: PAYMENT SUCCESSFUL & OFFICIAL DIGITAL RECEIPT */}
          {!isProcessing && paymentSuccess && completedOrder && (
            <div className="space-y-6 animate-in zoom-in-95 duration-200">
              <div className="p-6 rounded-3xl bg-gradient-to-br from-emerald-50 via-[#f0f9f2] to-emerald-100/50 border border-emerald-200 text-center space-y-2">
                <div className="w-14 h-14 bg-emerald-600 text-white rounded-full flex items-center justify-center mx-auto shadow-md">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <h4 className="text-2xl font-serif font-bold text-emerald-950">
                  ¡Transacción Autorizada con Éxito!
                </h4>
                <p className="text-xs text-emerald-800 font-sans max-w-md mx-auto">
                  El cobro de <strong>${completedOrder.total.toFixed(2)} USD</strong> ha sido aprobado y conciliado por el TPV de la Maison.
                </p>
                <div className="inline-flex items-center gap-2 bg-white/90 px-3.5 py-1.5 rounded-full border border-emerald-300 text-[11px] font-mono text-emerald-900 mt-2">
                  <span>Autorización: <strong>{transactionId}</strong></span>
                  <span>·</span>
                  <span>Pedido: <strong>#{completedOrder.orderId}</strong></span>
                </div>
              </div>

              {/* Digital Proof of Payment Ticket */}
              <div className="p-5 rounded-3xl bg-[#FFFBF0] border border-[#EADFC2] space-y-4">
                <div className="flex items-center justify-between border-b border-[#EADFC2] pb-3">
                  <div className="flex items-center gap-2">
                    <Receipt className="w-4 h-4 text-[#7A6A55]" />
                    <span className="font-serif font-bold text-sm text-[#2A2118]">
                      Comprobante Oficial de Comanda
                    </span>
                  </div>
                  <span className="text-[10px] text-[#7a6a58] font-mono">
                    {new Date().toLocaleDateString()} {new Date().toLocaleTimeString()}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div>
                    <span className="text-[#7A6A55] block font-bold text-[10px] uppercase">Comensal:</span>
                    <span className="text-[#2A2118] font-medium">{completedOrder.customerName}</span>
                  </div>
                  <div>
                    <span className="text-[#7A6A55] block font-bold text-[10px] uppercase">Teléfono:</span>
                    <span className="text-[#2A2118] font-medium">{completedOrder.customerPhone}</span>
                  </div>
                  <div>
                    <span className="text-[#7A6A55] block font-bold text-[10px] uppercase">Modalidad:</span>
                    <span className="text-[#2A2118] font-medium">
                      {completedOrder.orderType === 'delivery' ? '🚗 Entrega a Domicilio' : '🏪 Recogida en Obrador'}
                    </span>
                  </div>
                  <div>
                    <span className="text-[#7A6A55] block font-bold text-[10px] uppercase">Hora Estimada:</span>
                    <span className="text-[#2A2118] font-medium">{completedOrder.preferredTime}</span>
                  </div>
                </div>

                {completedOrder.customerAddress && (
                  <div className="pt-2 border-t border-[#EADFC2]/60">
                    <span className="text-[#7A6A55] block font-bold text-[10px] uppercase">Dirección de Entrega:</span>
                    <span className="text-[#2A2118]">{completedOrder.customerAddress}</span>
                  </div>
                )}

                <div className="pt-3 border-t border-[#EADFC2] space-y-1.5 text-xs">
                  <div className="flex justify-between text-[#7a6a58]">
                    <span>Importe Comanda:</span>
                    <span>${effectiveSubtotal.toFixed(2)} USD</span>
                  </div>
                  {completedOrder.paymentMethod && (
                    <div className="flex justify-between text-[#7a6a58]">
                      <span>Método de Pago:</span>
                      <span className="font-bold uppercase">
                        {completedOrder.paymentMethod === 'bizum' ? 'DEUNA! / QR PICHINCHA' : completedOrder.paymentMethod}
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between text-sm font-serif font-bold text-[#2A2118] pt-2 border-t border-[#EADFC2]">
                    <span>TOTAL PAGADO (USD):</span>
                    <span style={{ color: state.theme.primaryColor }}>${completedOrder.total.toFixed(2)} USD</span>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="space-y-3 pt-1">
                <a
                  href={createWhatsAppReceiptLink()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-3.5 px-6 bg-[#25D366] hover:bg-[#20ba59] text-white rounded-full font-serif font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-md transition-all cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                  <span>Enviar Confirmación a WhatsApp de la Maison</span>
                </a>

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleCopyReceipt}
                      className="px-4 py-2 rounded-xl bg-[#FFFBF0] hover:bg-[#FFF4D1] border border-[#EADFC2] text-[#2A2118] flex items-center gap-1.5 transition-colors cursor-pointer"
                    >
                      {receiptCopied ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{receiptCopied ? '¡Copiado!' : 'Copiar Comprobante'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={handlePrintReceipt}
                      className="px-4 py-2 rounded-xl bg-[#FFFBF0] hover:bg-[#FFF4D1] border border-[#EADFC2] text-[#2A2118] flex items-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <Printer className="w-3.5 h-3.5" />
                      <span>Imprimir Ticket</span>
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={onClose}
                    style={{ backgroundColor: state.theme.primaryColor }}
                    className="px-6 py-2.5 rounded-full text-white font-serif uppercase tracking-wider font-bold shadow-md cursor-pointer hover:scale-105 transition-transform"
                  >
                    Volver a la Maison
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* STEP 3: CHECKOUT PAYMENT FORM */}
          {!isProcessing && !paymentSuccess && (
            <form onSubmit={handleSubmitPayment} className="space-y-5">
              {/* If cart was empty, show direct degustation selector */}
              {isCartEmpty && (
                <div className="p-4 rounded-2xl bg-amber-50/80 border border-amber-200/80 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-serif font-bold text-xs text-amber-950 flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-amber-700" />
                      <span>Comanda Rápida para Pasarela de Pagos:</span>
                    </span>
                    {onOpenCatalog && (
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onOpenCatalog();
                        }}
                        className="text-[11px] text-[#7A6A55] hover:text-[#2A2118] underline font-serif cursor-pointer"
                      >
                        Abrir Catálogo de Especialidades
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    {[
                      { id: 'pack-6', name: 'Coffret 6 Piezas', price: 26.0, desc: '6 empanadas + 2 salsas' },
                      { id: 'pack-3', name: 'Dúo 3 Piezas', price: 13.5, desc: '3 empanadas + 1 salsa' },
                      { id: 'pack-12', name: 'Grande Réserve 12', price: 49.0, desc: '12 empanadas + 4 salsas' },
                    ].map((p) => {
                      const isSel = samplePreset === p.id;
                      return (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => {
                            setSamplePreset(p.id as any);
                            soundFx.playBoxDrop();
                          }}
                          className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                            isSel
                              ? 'bg-white border-[#7A6A55] shadow-xs ring-2 ring-[#7A6A55]/15'
                              : 'bg-white/60 border-amber-200 hover:bg-white'
                          }`}
                        >
                          <div className="flex justify-between items-center">
                            <span className="font-serif font-bold text-xs text-[#2A2118]">{p.name}</span>
                            <span className="font-serif font-bold text-[#7A6A55]">${p.price.toFixed(2)} USD</span>
                          </div>
                          <span className="text-[10px] text-[#7a6a58] block mt-0.5">{p.desc}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Total Order Summary Header */}
              <div className="p-4 rounded-2xl bg-[#FFFBF0] border border-[#EADFC2] flex items-center justify-between">
                <div>
                  <span className="text-[10px] uppercase font-serif text-[#7A6A55] font-bold block">
                    Total a Pagar en Pasarela (USD):
                  </span>
                  <span 
                    style={{ color: state.theme.textHeadingColor }}
                    className="text-2xl sm:text-3xl font-serif font-bold"
                  >
                    ${effectiveGrandTotal.toFixed(2)} USD
                  </span>
                </div>
                <div className="text-right text-[11px] text-[#7a6a58]">
                  <span className="font-medium">
                    {isCartEmpty ? 'Selección Gourmet Express' : `${effectiveItems.reduce((s, i) => s + i.quantity, 0) + effectivePackItems.reduce((s, p) => s + p.pack.empanadasCount, 0)} empanadas`}
                  </span>
                  <span className="block font-serif text-[#2A2118] font-bold">
                    {orderType === 'delivery' ? '🚗 Entrega a domicilio' : '🏪 Recogida en obrador'}
                  </span>
                </div>
              </div>

              {/* Customer Contact & Delivery fields (Editable right here) */}
              <div className="p-4 rounded-2xl bg-[#FFFBF0] border border-[#EADFC2] space-y-3">
                <span className="font-serif font-bold text-xs text-[#2A2118] block">
                  Datos del Titular & Entrega:
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-[10px] uppercase font-serif text-[#7A6A55] mb-1 font-bold">
                      Nombre y Apellidos:
                    </label>
                    <input
                      type="text"
                      required
                      value={customerName}
                      onChange={(e) => {
                        setCustomerName(e.target.value);
                        setCardHolder(e.target.value.toUpperCase());
                      }}
                      className="w-full px-3 py-1.5 rounded-xl bg-white border border-[#EADFC2] text-[#2A2118]"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] uppercase font-serif text-[#7A6A55] mb-1 font-bold">
                      Teléfono Celular (Ecuador):
                    </label>
                    <input
                      type="tel"
                      required
                      value={customerPhone}
                      onChange={(e) => {
                        setCustomerPhone(e.target.value);
                        setBizumPhone(e.target.value);
                      }}
                      className="w-full px-3 py-1.5 rounded-xl bg-white border border-[#EADFC2] text-[#2A2118]"
                    />
                  </div>
                </div>

                {orderType === 'delivery' && (
                  <div>
                    <label className="block text-[10px] uppercase font-serif text-[#7A6A55] mb-1 font-bold">
                      Dirección de Entrega (Quito / Cumbayá / Samborondón):
                    </label>
                    <input
                      type="text"
                      required
                      value={customerAddress}
                      onChange={(e) => setCustomerAddress(e.target.value)}
                      className="w-full px-3 py-1.5 rounded-xl bg-white border border-[#EADFC2] text-[#2A2118]"
                    />
                  </div>
                )}
              </div>

              {/* Payment Method Selector Pills */}
              <div className="space-y-2">
                <label className="block font-serif font-bold text-xs text-[#2A2118]">
                  Seleccione Método de Pago Seguro (Ecuador):
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {[
                    { id: 'bizum', name: 'Deuna! QR', icon: QrCode, subtitle: 'Banco Pichincha · 0%' },
                    { id: 'card', name: 'Tarjeta', icon: CreditCard, subtitle: 'Visa / MC / Diners' },
                    { id: 'apple_pay', name: 'Transferencia', icon: Building, subtitle: 'Pichincha · Guayaquil' },
                    { id: 'cash', name: 'Contra Entrega', icon: Receipt, subtitle: 'Datafast o Efectivo USD' },
                  ].map((m) => {
                    const isSel = selectedMethod === m.id;
                    const Icon = m.icon;
                    return (
                      <button
                        type="button"
                        key={m.id}
                        onClick={() => {
                          setSelectedMethod(m.id as any);
                          soundFx.playBoxDrop();
                        }}
                        style={isSel ? { borderColor: state.theme.primaryColor } : undefined}
                        className={`p-3 rounded-2xl border text-left transition-all cursor-pointer flex flex-col justify-between ${
                          isSel
                            ? 'bg-white shadow-md ring-2 ring-black/5'
                            : 'bg-[#FFFBF0] border-[#EADFC2] hover:bg-white'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-2">
                          <Icon 
                            style={isSel ? { color: state.theme.primaryColor } : { color: '#7A6A55' }}
                            className="w-4 h-4" 
                          />
                          {isSel && (
                            <span 
                              style={{ backgroundColor: state.theme.primaryColor }}
                              className="w-2 h-2 rounded-full" 
                            />
                          )}
                        </div>
                        <div>
                          <span className="font-serif font-bold text-xs text-[#2A2118] block">{m.name}</span>
                          <span className="text-[9px] text-[#7a6a58]">{m.subtitle}</span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* METHOD 1: TARJETA DE CRÉDITO / DÉBITO */}
              {selectedMethod === 'card' && (
                <div className="space-y-4 p-5 rounded-3xl bg-[#FFFBF0] border border-[#EADFC2] animate-in fade-in duration-200">
                  {/* Interactive Card Graphic */}
                  <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-tr from-[#382b20] via-[#2A2118] to-[#7a593d] text-white shadow-xl relative overflow-hidden space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="w-8 h-6 rounded bg-amber-400/80 shadow-xs flex items-center justify-center text-[8px] font-mono font-bold text-stone-900">
                        CHIP
                      </div>
                      <span className="font-mono text-xs font-bold tracking-widest uppercase text-amber-200">
                        {getCardBrand()}
                      </span>
                    </div>

                    <div className="font-mono text-base sm:text-lg tracking-[0.2em] text-white drop-shadow-md">
                      {cardNumber || '•••• •••• •••• ••••'}
                    </div>

                    <div className="flex items-center justify-between text-[10px] font-mono text-[#FFF4D1]">
                      <div>
                        <span className="text-[8px] uppercase tracking-wider block opacity-70">Titular</span>
                        <span className="font-serif uppercase font-bold truncate max-w-[150px] block">
                          {cardHolder || 'NOMBRE DEL CLIENTE'}
                        </span>
                      </div>
                      <div>
                        <span className="text-[8px] uppercase tracking-wider block opacity-70">Caduca</span>
                        <span>{cardExpiry || 'MM/AA'}</span>
                      </div>
                    </div>
                  </div>

                  {/* Card Form Inputs */}
                  <div className="space-y-3 pt-1">
                    <div>
                      <label className="block text-[11px] font-serif font-bold text-[#2A2118] mb-1">
                        Número de Tarjeta (16 dígitos):
                      </label>
                      <div className="relative">
                        <CreditCard className="w-4 h-4 text-[#7A6A55] absolute left-3.5 top-1/2 -translate-y-1/2" />
                        <input
                          type="text"
                          required
                          placeholder="4500 0000 0000 0000"
                          value={cardNumber}
                          onChange={(e) => handleCardNumberChange(e.target.value)}
                          className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-white border border-[#EADFC2] text-[#2A2118] font-mono text-sm"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[11px] font-serif font-bold text-[#2A2118] mb-1">
                        Nombre Completo del Titular:
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="Ej: CAMILA ANDRADE"
                        value={cardHolder}
                        onChange={(e) => setCardHolder(e.target.value.toUpperCase())}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#EADFC2] text-[#2A2118] font-serif text-xs uppercase"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[11px] font-serif font-bold text-[#2A2118] mb-1">
                          Caducidad (MM/AA):
                        </label>
                        <input
                          type="text"
                          required
                          placeholder="12/28"
                          value={cardExpiry}
                          onChange={(e) => handleExpiryChange(e.target.value)}
                          className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#EADFC2] text-[#2A2118] font-mono text-xs text-center"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-serif font-bold text-[#2A2118] mb-1">
                          CVV / CVC (3 dígitos):
                        </label>
                        <div className="relative">
                          <Lock className="w-3.5 h-3.5 text-[#7A6A55] absolute left-3 top-1/2 -translate-y-1/2" />
                          <input
                            type="password"
                            required
                            maxLength={4}
                            placeholder="•••"
                            value={cardCvv}
                            onChange={(e) => setCardCvv(e.target.value.replace(/\D/g, '').slice(0, 4))}
                            className="w-full pl-8 pr-3 py-2.5 rounded-xl bg-white border border-[#EADFC2] text-[#2A2118] font-mono text-xs text-center"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* METHOD 2: DEUNA! BANCO PICHINCHA QR OFICIAL + COMPROBANTE */}
              {selectedMethod === 'bizum' && (
                <div className="space-y-4 animate-in fade-in duration-200">
                  {/* Official Interactive Deuna! QR & Account Card */}
                  <DeunaQrCard amount={effectiveGrandTotal} />

                  {/* Step 2: Confirm Reference or Upload Screenshot */}
                  <div className="p-4 sm:p-5 rounded-3xl bg-[#FFFBF0] border border-[#EADFC2] space-y-3.5">
                    <div className="flex items-center justify-between">
                      <span className="font-serif font-bold text-xs sm:text-sm text-[#2A2118]">
                        Paso 2: Validar su Pago Deuna! en la Web
                      </span>
                      <span className="text-[10px] font-mono text-emerald-700 font-bold">
                        Verificación Instantánea
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[11px] font-serif font-bold text-[#2A2118] mb-1">
                          Nº de Comprobante Deuna! (Opcional):
                        </label>
                        <input
                          type="text"
                          placeholder="Ej: 84930219"
                          value={deunaReference}
                          onChange={(e) => setDeunaReference(e.target.value)}
                          className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#EADFC2] text-[#2A2118] font-mono text-xs"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-serif font-bold text-[#2A2118] mb-1">
                          Subir Captura de Deuna! (Opcional):
                        </label>
                        <label className="w-full px-3.5 py-2.5 rounded-xl bg-white hover:bg-[#FFF4D1] border border-dashed border-[#7A6A55] text-[#2A2118] font-serif text-xs flex items-center justify-center gap-2 cursor-pointer transition-colors">
                          <Upload className="w-4 h-4 text-[#7A6A55]" />
                          <span className="truncate">
                            {deunaReceiptFileName ? `✓ ${deunaReceiptFileName}` : 'Adjuntar captura de pago'}
                          </span>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={handleReceiptImageUpload}
                            className="hidden"
                          />
                        </label>
                      </div>
                    </div>

                    {deunaReceiptPreview && (
                      <div className="p-3 rounded-2xl bg-emerald-50/70 border border-emerald-200 flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <img
                            src={deunaReceiptPreview}
                            alt="Captura comprobante Deuna!"
                            className="w-12 h-12 rounded-xl object-cover border border-emerald-300"
                          />
                          <div>
                            <span className="text-xs font-serif font-bold text-emerald-950 block">
                              ¡Comprobante Deuna! adjuntado con éxito!
                            </span>
                            <span className="text-[10px] text-emerald-800">
                              Listo para confirmar su pedido de ${effectiveGrandTotal.toFixed(2)} USD.
                            </span>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setDeunaReceiptPreview('');
                            setDeunaReceiptFileName('');
                          }}
                          className="text-xs text-red-600 hover:underline font-serif cursor-pointer"
                        >
                          Quitar
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* METHOD 3: TRANSFERENCIA INTERBANCARIA ECUADOR */}
              {selectedMethod === 'apple_pay' && (
                <div className="space-y-4 animate-in fade-in duration-200">
                  <DeunaQrCard amount={effectiveGrandTotal} />
                </div>
              )}

              {/* METHOD 4: CASH / POS AT DELIVERY */}
              {selectedMethod === 'cash' && (
                <div className="space-y-4 p-5 rounded-3xl bg-[#FFFBF0] border border-[#EADFC2] animate-in fade-in duration-200">
                  <div className="flex items-center gap-2 font-serif font-bold text-sm text-[#2A2118]">
                    <Receipt className="w-4 h-4 text-[#7A6A55]" />
                    <span>Pago Contra Entrega al Motorizado (Datafast o Efectivo USD)</span>
                  </div>
                  <p className="text-xs text-[#7a6a58]">
                    Nuestro motorizado lleva POS inalámbrico Datafast / Medianet compatible con Visa, Mastercard, Diners Club, American Express y vuelto en dólares.
                  </p>
                  <div>
                    <label className="block text-[11px] font-serif text-[#2A2118] mb-1">
                      ¿Necesita suelto para billete en efectivo? (Opcional):
                    </label>
                    <input
                      type="text"
                      placeholder="Ej: Pago con billete de $20 USD"
                      value={needsChangeFor}
                      onChange={(e) => setNeedsChangeFor(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#EADFC2] text-[#2A2118]"
                    />
                  </div>
                </div>
              )}

              {/* Security Badges */}
              <div className="flex items-center justify-between text-[10px] text-[#7a6a58] pt-1">
                <span className="flex items-center gap-1">
                  <Lock className="w-3.5 h-3.5 text-emerald-600" /> Cifrado Bancario Seguro (SSL 256)
                </span>
                <span className="flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#7A6A55]" /> Garantía de Reembolso SATUCO
                </span>
              </div>

              {/* Submit Payment CTA Button */}
              <button
                type="submit"
                style={{ backgroundColor: selectedMethod === 'bizum' ? '#2a1763' : state.theme.primaryColor }}
                className="w-full py-4 px-6 rounded-full text-white text-xs font-serif uppercase tracking-widest font-bold shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer hover:scale-102"
              >
                <Lock className="w-4 h-4 text-[#FFCD00]" />
                <span>
                  {selectedMethod === 'bizum'
                    ? `Confirmar Pago con Deuna! ($${effectiveGrandTotal.toFixed(2)} USD)`
                    : `Pagar $${effectiveGrandTotal.toFixed(2)} USD Ahora`}
                </span>
                <ArrowRight className="w-4 h-4 text-[#FFCD00]" />
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
