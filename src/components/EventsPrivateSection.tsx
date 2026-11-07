import { useState } from 'react';
import { GlassWater, Sparkles, Send, CheckCircle2, Users, ArrowRight } from 'lucide-react';

export default function EventsPrivateSection() {
  const [eventType, setEventType] = useState<'corporativo' | 'familiar' | 'boda_intima'>('corporativo');
  const [guests, setGuests] = useState(20);
  const [format, setFormat] = useState<'sentado' | 'cocktail'>('sentado');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [date, setDate] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const basePricePerPerson = format === 'sentado' ? 85 : 58;
  const estimatedTotal = guests * basePricePerPerson;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) return;
    setSubmitted(true);
  };

  return (
    <section id="eventos" className="py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        {/* Left Column: Description & Spaces */}
        <div className="lg:col-span-6 space-y-6">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-orange-100 border border-orange-200 text-xs tracking-widest uppercase text-[#d84315] font-bold">
            <GlassWater className="w-3.5 h-3.5 text-[#ff5722]" />
            <span>Eventos Privados & Celebraciones</span>
          </div>

          <h2 
            className="text-3xl sm:text-4xl md:text-5xl font-serif text-stone-900 tracking-tight leading-tight font-bold"
            style={{ textWrap: 'balance' }}
          >
            Espacios Únicos y Luminosos en SATUCO
          </h2>

          <p className="text-sm sm:text-base text-stone-600 font-normal leading-relaxed">
            Ponemos a tu disposición nuestra Terraza Jardín, la Cava Privada o la exclusividad completa del restaurante para eventos corporativos, bodas íntimas o aniversarios inolvidables.
          </p>

          <div className="space-y-4 pt-2">
            <div className="p-5 rounded-2xl bg-white border border-stone-200 shadow-xs hover:shadow-md transition-all">
              <div className="text-xs font-serif font-bold text-stone-900 mb-1">
                La Terraza Climatizada (Hasta 40 comensales)
              </div>
              <p className="text-xs text-stone-600">
                Espacio luminoso rodeado de olivos, ideal para cócteles y comidas de empresa.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-white border border-stone-200 shadow-xs hover:shadow-md transition-all">
              <div className="text-xs font-serif font-bold text-stone-900 mb-1">
                La Cava Privada (Hasta 14 comensales)
              </div>
              <p className="text-xs text-stone-600">
                Mesa de roble macizo con servicio exclusivo de sala y bodega premium.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-white border border-stone-200 shadow-xs hover:shadow-md transition-all">
              <div className="text-xs font-serif font-bold text-stone-900 mb-1">
                Restaurante Completo en Exclusiva (Hasta 85 invitados)
              </div>
              <p className="text-xs text-stone-600">
                Acceso total a los salones, terraza y barra del fuego en vivo con menú a medida.
              </p>
            </div>
          </div>
        </div>

        {/* Right Column: Estimator & Request Proposal Form */}
        <div className="lg:col-span-6 bg-white border border-stone-200 rounded-3xl p-6 sm:p-8 shadow-xl shadow-stone-900/5">
          <div className="flex items-center justify-between pb-4 mb-6 border-b border-stone-100">
            <h3 className="text-lg font-serif font-bold text-stone-900">
              Calculadora & Solicitud de Propuesta
            </h3>
            <span className="text-xs text-[#e64a19] font-bold flex items-center gap-1 bg-orange-50 px-2.5 py-1 rounded-lg">
              <Sparkles className="w-3.5 h-3.5" />
              Sin compromiso
            </span>
          </div>

          {submitted ? (
            <div className="py-12 text-center text-stone-800 space-y-3">
              <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto" />
              <h4 className="text-xl font-serif font-bold text-stone-900">
                ¡Solicitud de Evento Recibida!
              </h4>
              <p className="text-xs sm:text-sm text-stone-600 max-w-md mx-auto">
                El equipo de eventos de SATUCO contactará contigo en menos de 24 horas con una propuesta a medida.
              </p>
              <button
                onClick={() => setSubmitted(false)}
                className="mt-4 px-5 py-2.5 text-xs font-bold bg-stone-100 hover:bg-stone-200 rounded-xl text-stone-700 transition-colors"
              >
                Modificar solicitud
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              {/* Event Type & Format */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-stone-600 mb-1 font-bold">Tipo de Evento:</label>
                  <select
                    value={eventType}
                    onChange={(e) => setEventType(e.target.value as any)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-300 text-stone-900 focus:outline-none focus:border-[#ff5722]"
                  >
                    <option value="corporativo">Corporativo / Empresa</option>
                    <option value="familiar">Celebración Familiar / Cumpleaños</option>
                    <option value="boda_intima">Boda Íntima de Autor</option>
                  </select>
                </div>

                <div>
                  <label className="block text-stone-600 mb-1 font-bold">Formato:</label>
                  <select
                    value={format}
                    onChange={(e) => setFormat(e.target.value as any)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-300 text-stone-900 focus:outline-none focus:border-[#ff5722]"
                  >
                    <option value="sentado">Banquete Sentado ($85 USD/pax aprox)</option>
                    <option value="cocktail">Cóctel de Pie & Brasas ($58 USD/pax aprox)</option>
                  </select>
                </div>
              </div>

              {/* Number of Guests Slider */}
              <div className="p-4 rounded-2xl bg-orange-50/60 border border-orange-200">
                <div className="flex items-center justify-between text-xs mb-2">
                  <span className="text-stone-700 font-bold flex items-center gap-1.5">
                    <Users className="w-4 h-4 text-[#ff5722]" />
                    Invitados Estimados:
                  </span>
                  <span className="font-serif font-black text-lg text-[#e64a19] tabular-nums">
                    {guests} Personas
                  </span>
                </div>
                <input
                  type="range"
                  min="8"
                  max="85"
                  step="1"
                  value={guests}
                  onChange={(e) => setGuests(Number(e.target.value))}
                  className="w-full accent-[#ff5722] cursor-pointer"
                />
                <div className="flex justify-between text-[10px] text-stone-500 font-semibold mt-1">
                  <span>8 pax (Cava)</span>
                  <span>40 pax (Terraza)</span>
                  <span>85 pax (Todo SATUCO)</span>
                </div>
              </div>

              {/* Estimate Strip */}
              <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 flex items-center justify-between">
                <div>
                  <span className="text-[11px] text-amber-800 font-bold block">Presupuesto orientativo:</span>
                  <span className="text-xl font-serif font-black text-[#e64a19] tabular-nums">
                    ~${estimatedTotal.toLocaleString()} USD
                  </span>
                </div>
                <span className="text-[10px] text-stone-500 max-w-[150px] text-right font-medium">
                  * Incluye aperitivo de bienvenida, menú completo y bodega.
                </span>
              </div>

              {/* Contact Information */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                <div>
                  <label className="block text-stone-600 mb-1 font-bold">Nombre / Empresa *</label>
                  <input
                    type="text"
                    required
                    placeholder="Tu nombre o empresa"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-300 text-stone-900 focus:outline-none focus:border-[#ff5722]"
                  />
                </div>
                <div>
                  <label className="block text-stone-600 mb-1 font-bold">Fecha estimada</label>
                  <input
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-300 text-stone-900 focus:outline-none focus:border-[#ff5722]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-stone-600 mb-1 font-bold">Email *</label>
                  <input
                    type="email"
                    required
                    placeholder="contacto@correo.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-300 text-stone-900 focus:outline-none focus:border-[#ff5722]"
                  />
                </div>
                <div>
                  <label className="block text-stone-600 mb-1 font-bold">Teléfono *</label>
                  <input
                    type="tel"
                    required
                    placeholder="+593 99 888 9900"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-300 text-stone-900 focus:outline-none focus:border-[#ff5722]"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3.5 px-6 text-xs font-bold uppercase tracking-wider text-white bg-gradient-to-r from-[#ff5722] to-[#ff9800] hover:from-[#f4511e] hover:to-[#ffa726] rounded-xl shadow-md shadow-orange-500/25 hover:shadow-lg hover:-translate-y-0.5 transition-all cursor-pointer flex items-center justify-center gap-2"
              >
                <Send className="w-4 h-4" />
                <span>Solicitar Dossier & Menús para Eventos</span>
                <ArrowRight className="w-4 h-4 ml-1" />
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
