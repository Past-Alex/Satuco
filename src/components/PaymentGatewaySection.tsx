import { useState } from 'react';
import {
  Lock,
  CreditCard,
  Smartphone,
  ShieldCheck,
  CheckCircle2,
  Sparkles,
  ArrowRight,
  Receipt,
  Phone,
  Store,
  Bike,
  QrCode,
} from 'lucide-react';
import { useCustomization } from '../context/CustomizationContext';
import { soundFx } from '../utils/audioEffects';
import DeunaQrCard from './DeunaQrCard';

interface PaymentGatewaySectionProps {
  cartCount: number;
  cartSubtotal: number;
  onOpenPaymentGateway: () => void;
  onOpenCatalog: () => void;
}

export default function PaymentGatewaySection({
  cartCount,
  cartSubtotal,
  onOpenPaymentGateway,
  onOpenCatalog,
}: PaymentGatewaySectionProps) {
  const { state } = useCustomization();
  const [activeTab, setActiveTab] = useState<'card' | 'bizum' | 'apple' | 'pos'>('bizum');
  const [testSuccess, setTestSuccess] = useState(false);

  const handleSimulatePayment = () => {
    soundFx.playBell();
    setTestSuccess(true);
    setTimeout(() => {
      onOpenPaymentGateway();
      setTestSuccess(false);
    }, 600);
  };

  return (
    <section id="pasarela-pagos" className="py-16 sm:py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto scroll-mt-20">
      {/* Anchor for checkout */}
      <div id="checkout" className="-mt-20 pt-20" />

      {/* Header */}
      <div className="text-center max-w-3xl mx-auto mb-10 sm:mb-14">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#FFF4D1] border border-[#EADFC2] text-xs font-semibold uppercase tracking-widest text-[#2A2118] mb-3">
          <Lock style={{ color: state.theme.primaryColor }} className="w-3.5 h-3.5" />
          <span>Pasarela de Pago Oficial & Cobro QR Deuna!</span>
          <span style={{ color: state.theme.primaryColor }}>·</span>
          <span>Cifrado SSL 256-Bit</span>
        </div>

        <h2
          style={{ color: state.theme.textHeadingColor }}
          className="text-3xl sm:text-4xl lg:text-5xl font-serif tracking-tight leading-tight mb-3 font-normal"
        >
          Pague con Deuna! QR & Pasarela Segura
        </h2>

        <p className="text-xs sm:text-sm lg:text-base text-[#6b5844] font-normal font-sans">
          Escanee nuestro código QR oficial de <strong>Deuna! (Banco Pichincha)</strong> para pagar en segundos desde su celular sin comisión, o utilice tarjetas Visa, Mastercard y Diners Club en dólares ($ USD).
        </p>
      </div>

      {/* Main Interactive Showcase Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        {/* Left: Payment Terminal Mockup */}
        <div className="lg:col-span-7 bg-white border border-[#EADFC2] rounded-3xl p-6 sm:p-8 shadow-xl relative overflow-hidden">
          {/* Top Status Bar */}
          <div className="flex items-center justify-between pb-4 border-b border-[#FFF4D1] mb-6">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
              <span className="font-mono text-xs font-bold text-[#2A2118] uppercase tracking-wider">
                TPV SATUCO ECUADOR · DEUNA! & DATAFAST ACTIVO
              </span>
            </div>
            <span className="bg-[#FFCD00] text-[#0f265c] font-serif text-[10px] font-extrabold px-2.5 py-0.5 rounded-full uppercase">
              Deuna! Banco Pichincha
            </span>
          </div>

          {/* Interactive Method Tabs */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-6">
            {[
              { id: 'bizum', name: 'Deuna! QR', icon: QrCode },
              { id: 'card', name: 'Tarjeta', icon: CreditCard },
              { id: 'apple', name: 'Transferencia', icon: Sparkles },
              { id: 'pos', name: 'Datafast POS', icon: Receipt },
            ].map((tab) => {
              const isSel = activeTab === tab.id;
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => {
                    setActiveTab(tab.id as any);
                    soundFx.playBoxDrop();
                  }}
                  style={isSel ? { backgroundColor: state.theme.primaryColor, color: '#ffffff' } : undefined}
                  className={`p-2.5 rounded-2xl text-xs font-serif flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                    isSel
                      ? 'shadow-md font-bold'
                      : 'bg-[#FFFBF0] hover:bg-[#FFF4D1] text-[#2A2118] border border-[#EADFC2]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{tab.name}</span>
                </button>
              );
            })}
          </div>

          {/* Preview Tab Body */}
          {activeTab === 'card' && (
            <div className="space-y-4 animate-in fade-in duration-200">
              {/* Virtual Credit Card Graphic */}
              <div className="p-5 sm:p-6 rounded-2xl bg-gradient-to-tr from-[#2b2118] via-[#483526] to-[#6e4e33] text-white shadow-xl relative overflow-hidden space-y-4">
                <div className="flex items-center justify-between">
                  <div className="w-9 h-7 rounded bg-amber-400/90 flex items-center justify-center text-[9px] font-mono font-bold text-stone-900 shadow-xs">
                    CHIP
                  </div>
                  <span className="font-mono text-xs font-bold tracking-widest uppercase text-amber-200">
                    VISA / MASTERCARD / DINERS
                  </span>
                </div>

                <div className="font-mono text-base sm:text-xl tracking-[0.25em] text-white drop-shadow-md">
                  •••• •••• •••• 4242
                </div>

                <div className="flex items-center justify-between text-[11px] font-mono text-[#FFF4D1]">
                  <div>
                    <span className="text-[8px] uppercase tracking-wider block opacity-70">Titular</span>
                    <span className="font-serif uppercase font-bold tracking-wider">COMENSAL SATUCO</span>
                  </div>
                  <div>
                    <span className="text-[8px] uppercase tracking-wider block opacity-70">Caduca</span>
                    <span>12/28</span>
                  </div>
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-[#FFFBF0] border border-[#EADFC2] text-xs text-[#6b5844] flex items-center justify-between">
                <span className="flex items-center gap-1.5 font-serif">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                  <span>Procesamiento nacional en dólares ($ USD) vía Datafast y Medianet</span>
                </span>
                <span className="font-mono font-bold text-[#2A2118]">SSL 256</span>
              </div>
            </div>
          )}

          {activeTab === 'bizum' && (
            <div className="animate-in fade-in duration-200">
              <DeunaQrCard amount={cartSubtotal > 0 ? cartSubtotal : 26.0} compact />
            </div>
          )}

          {activeTab === 'apple' && (
            <div className="p-6 rounded-2xl bg-[#FFFBF0] border border-[#EADFC2] text-center space-y-3 animate-in fade-in duration-200">
              <div className="w-12 h-12 rounded-2xl bg-[#2A2118] text-white flex items-center justify-center mx-auto shadow-md">
                <Sparkles className="w-6 h-6 text-amber-300" />
              </div>
              <h4 className="font-serif font-bold text-base text-[#2A2118]">
                Transferencia Bancaria Directa (Pichincha, Guayaquil, Produbanco, Pacífico)
              </h4>
              <p className="text-xs text-[#7a6a58] max-w-sm mx-auto">
                Realice su transferencia directa o interbancaria en línea y reciba su factura electrónica autorizada por el SRI.
              </p>
            </div>
          )}

          {activeTab === 'pos' && (
            <div className="p-6 rounded-2xl bg-[#FFFBF0] border border-[#EADFC2] text-center space-y-3 animate-in fade-in duration-200">
              <div className="w-12 h-12 rounded-2xl bg-[#2A2118] text-white flex items-center justify-center mx-auto shadow-md">
                <Receipt className="w-6 h-6 text-[#FFF4D1]" />
              </div>
              <h4 className="font-serif font-bold text-base text-[#2A2118]">
                Pago Contra Entrega en Domicilio o Sucursal
              </h4>
              <p className="text-xs text-[#7a6a58] max-w-sm mx-auto">
                Puede abonar al recibir su pedido con datáfono inalámbrico Datafast / Medianet o en efectivo ($ USD) con cambio garantizado.
              </p>
            </div>
          )}

          {/* Bottom Action */}
          <div className="pt-6 mt-6 border-t border-[#FFF4D1] flex flex-col sm:flex-row items-center justify-between gap-3">
            <div>
              <span className="text-[10px] text-[#7A6A55] uppercase font-serif font-bold block">
                Comanda Actual:
              </span>
              <span className="text-sm font-serif font-bold text-[#2A2118]">
                {cartCount > 0 ? `${cartCount} piezas seleccionadas ($${cartSubtotal.toFixed(2)} USD)` : 'Cofre Degustación Express ($26.00 USD)'}
              </span>
            </div>

            <button
              onClick={handleSimulatePayment}
              style={{ backgroundColor: state.theme.primaryColor }}
              className="w-full sm:w-auto px-6 py-3 rounded-full text-white text-xs font-serif font-bold uppercase tracking-wider shadow-md hover:scale-105 transition-all cursor-pointer flex items-center justify-center gap-2"
            >
              <Lock className="w-4 h-4 text-white" />
              <span>Abrir Pasarela de Pago Seguro</span>
              <ArrowRight className="w-4 h-4 text-white" />
            </button>
          </div>
        </div>

        {/* Right: Security & Value Pillars */}
        <div className="lg:col-span-5 space-y-4">
          <div className="p-6 rounded-3xl bg-[#FFFBF0] border border-[#EADFC2] space-y-4">
            <h3
              style={{ color: state.theme.textHeadingColor }}
              className="text-2xl font-serif font-normal"
            >
              Garantías de la Pasarela SATUCO
            </h3>
            <p className="text-xs text-[#6b5844] leading-relaxed">
              Cada transacción se procesa a través de las redes bancarias ecuatorianas Datafast, Medianet y Deuna! con autenticación segura y emisión inmediata de comprobante y Factura Electrónica SRI.
            </p>

            <div className="space-y-3 pt-2 text-xs">
              <div className="flex items-start gap-3">
                <div className="p-2 rounded-xl bg-white border border-[#EADFC2] text-[#7A6A55]">
                  <ShieldCheck className="w-4 h-4" />
                </div>
                <div>
                  <span className="font-serif font-bold text-[#2A2118] block">Cifrado Bancario SHA-256 (Ecuador)</span>
                  <span className="text-[#7a6a58] text-[11px]">Conexión protegida SSL compatible con Pichincha, Guayaquil, Produbanco, Pacífico y Diners.</span>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="p-2 rounded-xl bg-white border border-[#EADFC2] text-[#7A6A55]">
                  <Receipt className="w-4 h-4" />
                </div>
                <div>
                  <span className="font-serif font-bold text-[#2A2118] block">Comprobante Digital & Factura Electrónica SRI</span>
                  <span className="text-[#7a6a58] text-[11px]">Descarga inmediata de ticket con número de autorización y seguimiento en vivo por WhatsApp.</span>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="p-2 rounded-xl bg-white border border-[#EADFC2] text-[#7A6A55]">
                  <Bike className="w-4 h-4" />
                </div>
                <div>
                  <span className="font-serif font-bold text-[#2A2118] block">Envío Térmico & Cuidado Extremo</span>
                  <span className="text-[#7a6a58] text-[11px]">Embalaje rígido sellado al fuego que mantiene la temperatura perfecta.</span>
                </div>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={onOpenCatalog}
              className="flex-1 py-3 px-4 rounded-2xl bg-white hover:bg-[#FFF4D1] border border-[#EADFC2] text-[#2A2118] font-serif text-xs font-bold text-center transition-all cursor-pointer shadow-2xs hover:scale-102"
            >
              📖 Abrir Catálogo Completo
            </button>

            <button
              onClick={onOpenPaymentGateway}
              style={{ backgroundColor: state.theme.primaryColor }}
              className="flex-1 py-3 px-4 rounded-2xl text-white font-serif text-xs font-bold uppercase tracking-wider text-center transition-all cursor-pointer shadow-md hover:scale-102"
            >
              💳 Pagar Comanda
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
