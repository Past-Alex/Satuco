import { useState, useEffect } from 'react';
import {
  PackageCheck,
  Flame,
  Bike,
  CheckCircle2,
  Clock,
  MapPin,
  Phone,
  MessageCircle,
  Copy,
  Check,
  Search,
  Sparkles,
  ShoppingBag,
  ExternalLink,
} from 'lucide-react';
import { useCustomization } from '../context/CustomizationContext';

interface OrderTrackingSectionProps {
  onGoToShop: () => void;
  currentOrderId?: string;
}

export default function OrderTrackingSection({ onGoToShop, currentOrderId }: OrderTrackingSectionProps) {
  const { state } = useCustomization();
  const [orderQuery, setOrderQuery] = useState(currentOrderId || 'SAT-88492');
  const [copied, setCopied] = useState(false);
  const [simulatedMinutesLeft, setSimulatedMinutesLeft] = useState(26);
  const [currentStep, setCurrentStep] = useState<number>(3); // 1: Recibido, 2: Horneando, 3: En camino, 4: Entregado

  useEffect(() => {
    const timer = setInterval(() => {
      setSimulatedMinutesLeft((prev) => (prev > 1 ? prev - 1 : 1));
    }, 60000);
    return () => clearInterval(timer);
  }, []);

  const handleCopyCode = () => {
    navigator.clipboard?.writeText(orderQuery);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const steps = [
    {
      step: 1,
      title: 'Comanda Recibida & Pago Confirmado',
      desc: 'El atelier ha recibido la orden y los vinos han sido seleccionados.',
      time: '13:12 h',
      icon: PackageCheck,
      done: true,
      current: currentStep === 1,
    },
    {
      step: 2,
      title: 'Horneando a la Piedra Volcánica (240°C)',
      desc: 'Masa de hojaldre soufflé dorándose con su sello de lacre artesanal.',
      time: '13:20 h',
      icon: Flame,
      done: true,
      current: currentStep === 2,
    },
    {
      step: 3,
      title: 'Rider Especializado en Camino',
      desc: 'Cofre isotérmico sellado para mantener el crujiente y calor perfecto.',
      time: '13:35 h',
      icon: Bike,
      done: currentStep >= 3,
      current: currentStep === 3,
    },
    {
      step: 4,
      title: 'Entrega en su Domicilio',
      desc: 'Degustación servida con emulsiones y guía de cata sensorial.',
      time: 'Estimada ~ 13:48 h',
      icon: CheckCircle2,
      done: currentStep === 4,
      current: currentStep === 4,
    },
  ];

  return (
    <section id="seguimiento" className="py-14 sm:py-20 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto">
      {/* Title & E-Commerce Tracker Header */}
      <div className="text-center max-w-2xl mx-auto mb-10">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#FFF4D1] border border-[#EADFC2] text-[#7A6A55] text-xs font-serif uppercase tracking-widest font-bold mb-4 shadow-2xs">
          <Bike className="w-3.5 h-3.5 text-[#7A6A55]" />
          <span>E-Commerce Live Dispatch & Tracking</span>
        </div>
        <h2 className="font-serif text-3xl sm:text-4xl text-[#2A2118] font-bold tracking-tight">
          Seguimiento de su Pedido en Tiempo Real
        </h2>
        <p className="text-sm text-[#7A6A55] mt-2.5">
          Consulte el estado exacto de cocción de sus empanadas y la ubicación de nuestro motorizado en Quito, Valles y Samborondón.
        </p>

        {/* Order search bar */}
        <div className="mt-6 flex items-center justify-center max-w-md mx-auto">
          <div className="relative w-full flex items-center">
            <Search className="w-4 h-4 text-[#7A6A55] absolute left-3.5" />
            <input
              type="text"
              value={orderQuery}
              onChange={(e) => setOrderQuery(e.target.value)}
              placeholder="Número de pedido (ej: SAT-88492)"
              className="w-full pl-10 pr-24 py-2.5 bg-white border border-[#EADFC2] rounded-full text-xs font-mono text-[#2A2118] focus:outline-none focus:border-[#7A6A55] shadow-2xs"
            />
            <button
              onClick={() => setCurrentStep(3)}
              style={{ backgroundColor: state.theme.primaryColor }}
              className="absolute right-1 px-4 py-1.5 rounded-full text-white text-xs font-serif font-bold cursor-pointer hover:opacity-90"
            >
              Consultar
            </button>
          </div>
        </div>
      </div>

      {/* Main Order Card */}
      <div className="bg-[#FFFBF0] border border-[#EADFC2] rounded-3xl p-6 sm:p-8 shadow-sm">
        {/* Top status bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#EADFC2]">
          <div>
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs font-bold bg-[#FFF4D1] text-[#2A2118] px-2.5 py-1 rounded-md border border-[#EADFC2]">
                PEDIDO: {orderQuery}
              </span>
              <button
                onClick={handleCopyCode}
                title="Copiar código"
                className="text-[#7A6A55] hover:text-[#2A2118] p-1 rounded-md transition-colors cursor-pointer text-xs flex items-center gap-1"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                <span className="text-[11px] font-sans">{copied ? 'Copiado' : 'Copiar'}</span>
              </button>
            </div>
            <div className="flex items-center gap-2 mt-2">
              <span className="inline-block w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-sm font-serif font-bold text-[#2A2118]">
                En Reparto Express · Llegada en ~{simulatedMinutesLeft} minutos
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3 self-start sm:self-auto">
            <a
              href={`https://wa.me/${state.restaurantInfo.whatsapp.replace(/[^0-9]/g, '')}?text=Hola,%20quisiera%20consultar%20por%20mi%20pedido%20${orderQuery}`}
              target="_blank"
              rel="noopener noreferrer"
              className="px-3.5 py-2 rounded-full bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 text-xs font-serif font-bold flex items-center gap-1.5 transition-all cursor-pointer shadow-2xs"
            >
              <MessageCircle className="w-3.5 h-3.5 text-emerald-600" />
              <span>Soporte WhatsApp</span>
            </a>
            <button
              onClick={onGoToShop}
              className="px-3.5 py-2 rounded-full bg-white hover:bg-[#FFF4D1] text-[#2A2118] border border-[#EADFC2] text-xs font-serif font-bold flex items-center gap-1.5 transition-all cursor-pointer shadow-2xs"
            >
              <ShoppingBag className="w-3.5 h-3.5 text-[#7A6A55]" />
              <span>Nueva Compra</span>
            </button>
          </div>
        </div>

        {/* Step Timeline */}
        <div className="py-8 grid grid-cols-1 md:grid-cols-4 gap-4 relative">
          {steps.map((s, idx) => {
            const Icon = s.icon;
            return (
              <div
                key={s.step}
                className={`p-4 rounded-2xl border transition-all ${
                  s.current
                    ? 'bg-white border-[#7A6A55] shadow-sm ring-2 ring-[#7A6A55]/20'
                    : s.done
                    ? 'bg-white/70 border-emerald-200'
                    : 'bg-[#FFFBF0]/50 border-[#EADFC2]/60 opacity-60'
                }`}
              >
                <div className="flex items-center justify-between mb-3">
                  <div
                    className={`w-9 h-9 rounded-xl flex items-center justify-center ${
                      s.current
                        ? 'bg-[#7A6A55] text-white shadow-xs'
                        : s.done
                        ? 'bg-emerald-500 text-white'
                        : 'bg-[#EADFC2] text-[#7A6A55]'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                  </div>
                  <span className="text-[10px] font-mono font-bold text-[#7A6A55] bg-[#FFF4D1] px-2 py-0.5 rounded-full">
                    {s.time}
                  </span>
                </div>
                <h4 className="font-serif text-xs font-bold text-[#2A2118] mb-1">
                  {s.title}
                </h4>
                <p className="text-[11px] text-[#7A6A55] leading-snug">
                  {s.desc}
                </p>
              </div>
            );
          })}
        </div>

        {/* Courier details & Map representation */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 pt-6 border-t border-[#EADFC2]">
          {/* Courier Card */}
          <div className="bg-white p-4 sm:p-5 rounded-2xl border border-[#EADFC2] flex flex-col justify-between">
            <div>
              <span className="text-[10px] uppercase font-bold text-[#7A6A55] tracking-wider block mb-2">
                Repartidor Asignado
              </span>
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-[#FFF4D1] border border-[#EADFC2] flex items-center justify-center font-serif font-bold text-[#2A2118] text-base">
                  CM
                </div>
                <div>
                  <h5 className="font-serif text-sm font-bold text-[#2A2118]">Carlos Mendoza</h5>
                  <p className="text-[11px] text-[#7A6A55] flex items-center gap-1">
                    <span>Moto Eléctrica Ecológica</span>
                    <span>· 4.95 ★</span>
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-[#FFF4D1] flex items-center gap-2">
              <a
                href={`tel:${state.restaurantInfo.phone}`}
                className="flex-1 py-2 px-3 rounded-xl bg-[#FFFBF0] hover:bg-[#FFF4D1] text-[#2A2118] border border-[#EADFC2] text-xs font-serif font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <Phone className="w-3.5 h-3.5 text-[#7A6A55]" />
                <span>Llamar</span>
              </a>
              <button
                onClick={() => alert('Mensaje enviado al repartidor: ¡Estamos atentos en el portero automático!')}
                className="flex-1 py-2 px-3 rounded-xl bg-white hover:bg-[#FFF4D1] text-[#2A2118] border border-[#EADFC2] text-xs font-serif font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <MessageCircle className="w-3.5 h-3.5 text-[#7A6A55]" />
                <span>Mensaje</span>
              </button>
            </div>
          </div>

          {/* Delivery destination card */}
          <div className="bg-white p-4 sm:p-5 rounded-2xl border border-[#EADFC2] flex flex-col justify-between">
            <div>
              <span className="text-[10px] uppercase font-bold text-[#7A6A55] tracking-wider block mb-2">
                Destino de Entrega
              </span>
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#7A6A55] shrink-0 mt-0.5" />
                <div>
                  <p className="font-serif text-xs font-bold text-[#2A2118]">
                    La Carolina / Cumbayá · Quito, Ecuador
                  </p>
                  <p className="text-[11px] text-[#7A6A55] mt-0.5">
                    Empanadas acondicionadas en cofre térmico micro-ventilado.
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-[#FFF4D1] flex items-center justify-between text-xs">
              <span className="text-[#7A6A55]">Tipo de embalaje:</span>
              <span className="font-serif font-bold text-[#2A2118]">Cofre de Lujo Satinado</span>
            </div>
          </div>

          {/* Simulated Route Snapshot */}
          <div className="bg-white p-4 sm:p-5 rounded-2xl border border-[#EADFC2] flex flex-col justify-between relative overflow-hidden">
            <div className="absolute inset-0 opacity-15 bg-[radial-gradient(#8c6f50_1px,transparent_1px)] [background-size:12px_12px]" />
            <div className="relative z-10">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] uppercase font-bold text-[#7A6A55] tracking-wider">
                  Ruta GPS Activa
                </span>
                <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full">
                  En tiempo real
                </span>
              </div>
              <div className="text-xs font-serif text-[#2A2118] space-y-1">
                <div className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-amber-500" />
                  <span>Origen: Obrador Central {state.restaurantInfo.name}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-500" />
                  <span>Destino: Domicilio del Cliente</span>
                </div>
              </div>
            </div>

            <div className="relative z-10 mt-4 pt-3 border-t border-[#FFF4D1] text-[11px] text-[#7A6A55] flex items-center justify-between">
              <span>Distancia: 1.8 km</span>
              <span>Tráfico fluido</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
