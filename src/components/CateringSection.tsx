import { useState } from 'react';
import { Users, Sparkles, CheckCircle2, ArrowRight } from 'lucide-react';
import { soundFx } from '../utils/audioEffects';
import { saveCateringRequestToFirebase } from '../lib/firebase';

export default function CateringSection() {
  const [guests, setGuests] = useState(20);
  const [needSommelier, setNeedSommelier] = useState(true);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [date, setDate] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const recommendedEmpanadas = Math.ceil(guests * 3);
  const estimatedPrice = recommendedEmpanadas * 4.2 + (needSommelier ? guests * 12.0 : 0);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim()) return;
    soundFx.playBell();
    saveCateringRequestToFirebase({
      name: name.trim(),
      phone: phone.trim(),
      date: date.trim(),
      guests,
      needSommelier,
      recommendedEmpanadas,
      estimatedPrice,
    });
    setSubmitted(true);
  };

  return (
    <section id="eventos" className="py-12 sm:py-20 px-3 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      <div className="grid grid-cols-1 md:grid-cols-12 gap-8 sm:gap-12 items-center">
        {/* Left Column: Description */}
        <div className="md:col-span-6 space-y-4 sm:space-y-6">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#FFF4D1] border border-[#EADFC2] text-[11px] sm:text-xs font-semibold uppercase tracking-widest text-[#2A2118]">
            <Sparkles className="w-3.5 h-3.5 text-[#7A6A55]" />
            <span>Salones Privados & Recepciones</span>
          </div>

          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-serif text-[#2A2118] tracking-tight leading-tight font-normal">
            Alta Gastronomía para Ocasiones Inolvidables
          </h2>

          <p className="text-xs sm:text-sm lg:text-base text-[#6b5844] font-normal leading-relaxed font-sans">
            Diseñamos experiencias culinarias a medida para cenas de empresa, celebraciones privadas y recepciones de embajada. Servicio de coctelería, sommelier de finca y cofres prestige servidos a temperatura de atelier.
          </p>

          <div className="space-y-2.5 pt-1">
            <div className="flex items-center gap-2.5 text-xs text-[#2A2118] font-medium font-sans">
              <span className="w-5 h-5 rounded-full bg-[#7A6A55] text-white flex items-center justify-center text-[10px] shrink-0">✦</span>
              <span>Presentación en cofres rígidos satinados con sello de cera heráldico</span>
            </div>
            <div className="flex items-center gap-2.5 text-xs text-[#2A2118] font-medium font-sans">
              <span className="w-5 h-5 rounded-full bg-[#7A6A55] text-white flex items-center justify-center text-[10px] shrink-0">✦</span>
              <span>Maridaje con coctelería de autor andina, vinos de altura y café de especialidad de Loja</span>
            </div>
            <div className="flex items-center gap-2.5 text-xs text-[#2A2118] font-medium font-sans">
              <span className="w-5 h-5 rounded-full bg-[#7A6A55] text-white flex items-center justify-center text-[10px] shrink-0">✦</span>
              <span>Servicio de camareros de sala y vajilla de porcelana bajo solicitud</span>
            </div>
          </div>
        </div>

        {/* Right Column: Estimator */}
        <div className="md:col-span-6 bg-white border border-[#EADFC2] rounded-3xl p-5 sm:p-7 lg:p-9 shadow-xl shadow-[#7A6A55]/5">
          <div className="flex items-center justify-between pb-3 sm:pb-4 mb-4 sm:mb-6 border-b border-[#FFF4D1]">
            <h3 className="text-lg sm:text-xl font-serif text-[#2A2118] font-normal">
              Presupuesto & Reserva Privada
            </h3>
            <span className="text-xs font-serif italic text-[#7A6A55]">
              Respuesta en &lt; 2h
            </span>
          </div>

          {submitted ? (
            <div className="py-8 sm:py-12 text-center text-[#2A2118] space-y-3">
              <CheckCircle2 className="w-10 sm:w-12 h-10 sm:h-12 text-[#7A6A55] mx-auto" />
              <h4 className="text-xl sm:text-2xl font-serif text-[#2A2118]">
                Solicitud de Evento Recibida
              </h4>
              <p className="text-xs sm:text-sm text-[#6b5844] max-w-md mx-auto font-sans">
                Nuestro Maître d’Hôtel se pondrá en contacto personal con usted para coordinar el menú maridado, horarios y atenciones especiales.
              </p>
              <button
                onClick={() => setSubmitted(false)}
                className="mt-3 px-5 py-2 text-xs font-serif uppercase tracking-wider bg-[#FFFBF0] border border-[#EADFC2] rounded-full text-[#2A2118]"
              >
                Nueva consulta
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-3.5 sm:space-y-4 text-xs font-sans">
              {/* Slider */}
              <div className="p-3.5 sm:p-4 rounded-2xl bg-[#FFFBF0] border border-[#EADFC2]">
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <span className="text-[#2A2118] font-serif font-bold flex items-center gap-1.5 text-xs sm:text-sm">
                    <Users className="w-4 h-4 text-[#7A6A55]" />
                    Número de Comensales:
                  </span>
                  <span className="font-serif text-lg sm:text-xl text-[#2A2118] tabular-nums font-bold">
                    {guests} Invitados
                  </span>
                </div>
                <input
                  type="range"
                  min="6"
                  max="120"
                  step="2"
                  value={guests}
                  onChange={(e) => setGuests(Number(e.target.value))}
                  className="w-full accent-[#7A6A55] cursor-pointer"
                />
                <div className="flex justify-between text-[10px] sm:text-[11px] text-[#7a6a58] font-serif italic mt-1.5">
                  <span>Recomendación: <strong className="text-[#2A2118]">{recommendedEmpanadas} Piezas</strong></span>
                  <span>+ Emulsiones</span>
                </div>
              </div>

              {/* Estimate Strip */}
              <div className="p-3.5 sm:p-4 rounded-2xl bg-[#FFFBF0] border border-[#EADFC2] flex items-center justify-between gap-2">
                <div>
                  <span className="text-[9px] sm:text-[10px] text-[#8a7966] uppercase tracking-wider block">Estimación orientativa:</span>
                  <span className="text-xl sm:text-2xl font-serif text-[#2A2118] tabular-nums font-normal">
                    ~${estimatedPrice.toFixed(0)} USD
                  </span>
                </div>
                <span className="text-[9px] sm:text-[10px] text-[#7a6a58] max-w-[140px] text-right font-serif italic">
                  * Incluye servicio en cofres térmicos y maridaje.
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                <div>
                  <label className="block text-[#2A2118] mb-1 font-serif">Nombre o Entidad *</label>
                  <input
                    type="text"
                    required
                    placeholder="Su nombre o empresa"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-3.5 py-2 sm:py-2.5 rounded-full bg-[#FFFBF0] border border-[#EADFC2] text-[#2A2118] focus:outline-none focus:border-[#7A6A55]"
                  />
                </div>
                <div>
                  <label className="block text-[#2A2118] mb-1 font-serif">Teléfono de Contacto *</label>
                  <input
                    type="tel"
                    required
                    placeholder="+593 99 888 9900"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full px-3.5 py-2 sm:py-2.5 rounded-full bg-[#FFFBF0] border border-[#EADFC2] text-[#2A2118] focus:outline-none focus:border-[#7A6A55]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[#2A2118] mb-1 font-serif">Fecha deseada</label>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full px-3.5 py-2 sm:py-2.5 rounded-full bg-[#FFFBF0] border border-[#EADFC2] text-[#2A2118] focus:outline-none focus:border-[#7A6A55]"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 sm:py-4 px-5 text-xs font-serif font-bold uppercase tracking-[0.1em] sm:tracking-[0.15em] text-white bg-[#7A6A55] hover:bg-[#785c40] rounded-full shadow-lg transition-all cursor-pointer flex items-center justify-center gap-2 hover:scale-102"
              >
                <span>Solicitar Asesoramiento Gastronómico</span>
                <ArrowRight className="w-4 h-4 text-white shrink-0" />
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
