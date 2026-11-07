import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Volume2, Layers } from 'lucide-react';
import { soundFx } from '../utils/audioEffects';

export default function CrossSectionExplorer() {
  const [activePin, setActivePin] = useState<number>(0);
  const [activeFlavor, setActiveFlavor] = useState<'carne' | 'trufa' | 'cuatro_quesos'>('carne');

  const flavorsData = {
    carne: {
      name: 'Lomo Fino Andino Madurado & Chicha de Jora',
      tag: 'Grand Cru de los Andes',
      dough: 'Hojaldre laminado a mano con mantequilla de hacienda de Machachi y achiote de Manabí. 72 capas microscópicas de textura etérea y crujiente.',
      filling: 'Lomo fino de res de hacienda andina cortado a cuchillo, estofado 8 horas con cebolla blanca de Machachi, comino molido en piedra y reducción de chicha de jora.',
      specialIngredient: 'Huevo de campo, aceituna seleccionada y un sutil perfume de cilantro fresco y pimienta dulce.',
      juiciness: 10,
      crispiness: 9.8,
      richness: 9.6,
      steamNote: 'Guisado en paila de bronce a 88°C para preservar la jugosidad de la fibra andina.',
    },
    trufa: {
      name: 'Hornado Pastuso de Leña & Queso de Hoja',
      tag: 'Especialidad Patrimonio Quiteño',
      dough: 'Masa fina dorada con sal en grano de Salinas de Guaranda y doble sellado en corona imperial.',
      filling: 'Queso de hoja artesanal de Cayambe hilado a mano con hebras jugosas de hornado asado 12 horas en horno de leña y agrio criollo.',
      specialIngredient: 'Chicharrón crocante al momento y mote tierno perfumado con hierbabuena andina.',
      juiciness: 9.6,
      crispiness: 9.9,
      richness: 10,
      steamNote: 'El queso de hoja funde a 65°C abrazando el hornado dorado y creando un buqué tradicional único.',
    },
    cuatro_quesos: {
      name: '4 Quesos del Ecuador & Miel de Panela de Pacto',
      tag: 'Colección Quesera de Hacienda',
      dough: 'Masa hojaldrada enriquecida con mantequilla avellanada de la Sierra y perfume de orégano de loja.',
      filling: 'Afinados ecuatorianos: Queso de hoja de Cayambe, Queso Manaba de Chone, Andino madurado en páramo de Zuleta y Mozzarella de hacienda.',
      specialIngredient: 'Cebolla blanca caramelizada 6 horas a fuego lento con miel de panela orgánica de Pacto (Chocó Andino).',
      juiciness: 9.7,
      crispiness: 9.5,
      richness: 9.8,
      steamNote: 'Contraste sublime entre el punto salino del queso manaba y la melosidad de la caña de Pacto.',
    },
  };

  const current = flavorsData[activeFlavor];

  const pins = [
    {
      id: 0,
      title: 'Costra Hojaldrada de Alta Pastelería Quiteña',
      x: '22%',
      y: '28%',
      shortDesc: 'Sellado manual que preserva la humedad y fragancia.',
    },
    {
      id: 1,
      title: 'Corazón Guisado en Paila (8 Horas a Fuego Lento)',
      x: '52%',
      y: '54%',
      shortDesc: 'Melosidad pura con refrito tradicional ecuatoriano.',
    },
    {
      id: 2,
      title: 'Mantequilla Pura de Hacienda Andina (Machachi)',
      x: '78%',
      y: '35%',
      shortDesc: 'Láminas ingrávidas que crujen con extrema delicadeza.',
    },
  ];

  const handleCrunch = () => {
    soundFx.playCrunch();
  };

  return (
    <section id="anatomia" className="py-12 sm:py-20 px-3 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="text-center max-w-3xl mx-auto mb-8 sm:mb-12">
        <div className="inline-flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-1.5 rounded-full bg-[#f2ebd9] border border-[#ded2be] text-[10px] sm:text-xs font-semibold uppercase tracking-widest text-[#543d2b] mb-2 sm:mb-3">
          <Layers className="w-3.5 h-3.5 text-[#8c6f50]" />
          <span>Haute Couture Culinaria</span>
          <span className="text-[#8c6f50]">·</span>
          <span>Radiografía del Hojaldre</span>
        </div>

        <h2 className="text-2xl sm:text-4xl lg:text-5xl font-serif text-[#543d2b] tracking-tight leading-tight mb-2 font-normal">
          Anatomía de la Excelencia
        </h2>

        <p className="text-xs sm:text-sm lg:text-base text-[#6b5844] font-normal font-sans px-2">
          Descubra las capas de técnica, procedencia y sabor que definen cada creación de nuestro obrador.
        </p>

        {/* Flavor Selector Tabs */}
        <div className="mt-5 sm:mt-7 inline-flex p-1 bg-[#ede4d5] rounded-full gap-1 border border-[#ded2be] max-w-full overflow-x-auto no-scrollbar">
          {(['carne', 'trufa', 'cuatro_quesos'] as const).map((key) => (
            <button
              key={key}
              onClick={() => {
                setActiveFlavor(key);
                soundFx.playBoxDrop();
              }}
              className={`px-3.5 sm:px-5 py-1.5 sm:py-2 rounded-full text-[11px] sm:text-xs font-serif tracking-wide transition-all cursor-pointer whitespace-nowrap ${
                activeFlavor === key
                  ? 'bg-[#8c6f50] text-white shadow-md'
                  : 'text-[#543d2b] hover:text-[#2b2520]'
              }`}
            >
              {key === 'carne' ? 'Lomo Fino Andino' : key === 'trufa' ? 'Hornado & Queso de Hoja' : '4 Quesos del Ecuador'}
            </button>
          ))}
        </div>
      </div>

      {/* Main Interactive Stage */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 sm:gap-8 items-center bg-white border border-[#ded2be] rounded-3xl p-4 sm:p-7 lg:p-10 shadow-xl shadow-[#8c6f50]/5 relative overflow-hidden">
        {/* Left: Cutaway Graphic */}
        <div className="md:col-span-7 relative flex flex-col items-center justify-center min-h-[260px] sm:min-h-[340px] p-3 sm:p-6 bg-gradient-to-b from-[#fbf9f5] to-[#f5efe6] rounded-2xl sm:rounded-3xl border border-[#e5dcd0]">
          <div className="relative w-full max-w-md aspect-[4/3] flex items-center justify-center select-none">
            <svg viewBox="0 0 500 380" className="w-full h-full filter drop-shadow-xl">
              {/* Outer Golden Crust Dome */}
              <path
                d="M50 260 C70 120, 220 50, 420 120 C460 170, 460 260, 420 270 C240 310, 110 300, 50 260 Z"
                fill="url(#luxuryCrust)"
                stroke="#8c6f50"
                strokeWidth="3"
              />
              {/* Braided Repulgue Top Edge */}
              <path
                d="M50 260 C65 240, 75 210, 95 180 C120 145, 160 110, 210 85 C260 65, 320 65, 370 85 C410 105, 435 135, 455 170"
                fill="none"
                stroke="#b89b72"
                strokeWidth="15"
                strokeLinecap="round"
                strokeDasharray="16 10"
              />
              {/* Internal Cavity */}
              <ellipse
                cx="260"
                cy="195"
                rx="155"
                ry="75"
                fill={activeFlavor === 'trufa' ? '#faf7f2' : activeFlavor === 'cuatro_quesos' ? '#fef3c7' : '#5c3d28'}
                stroke="#785c40"
                strokeWidth="2.5"
              />
              {activeFlavor === 'carne' && (
                <>
                  <circle cx="210" cy="185" r="18" fill="#3d2719" />
                  <circle cx="270" cy="195" r="22" fill="#4a3020" />
                  <circle cx="320" cy="180" r="16" fill="#3d2719" />
                  <circle cx="240" cy="220" r="13" fill="#f59e0b" />
                  <circle cx="295" cy="215" r="11" fill="#4d7c0f" />
                </>
              )}
              {activeFlavor === 'trufa' && (
                <>
                  <path d="M180 185 Q260 220 340 185" stroke="#f0ebe1" strokeWidth="16" fill="none" />
                  <circle cx="220" cy="190" r="6" fill="#543d2b" />
                  <circle cx="270" cy="180" r="8" fill="#543d2b" />
                  <circle cx="300" cy="205" r="5" fill="#543d2b" />
                  <rect x="235" y="195" width="28" height="12" rx="3" fill="#991b1b" />
                </>
              )}
              {activeFlavor === 'cuatro_quesos' && (
                <>
                  <path d="M170 190 Q260 230 350 185" stroke="#fde68a" strokeWidth="20" fill="none" />
                  <circle cx="220" cy="195" r="9" fill="#b45309" />
                  <circle cx="310" cy="185" r="7" fill="#b45309" />
                  <path d="M230 175 Q260 190 290 175" stroke="#713f12" strokeWidth="3" fill="none" />
                </>
              )}

              {/* Steam */}
              <path
                d="M210 110 Q220 80 210 50 M260 95 Q275 65 260 35 M310 110 Q325 80 315 50"
                stroke="#ded2be"
                strokeWidth="3.5"
                strokeLinecap="round"
                fill="none"
                opacity="0.8"
                className="animate-pulse"
              />

              <defs>
                <linearGradient id="luxuryCrust" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#e5c89f" />
                  <stop offset="40%" stopColor="#c5a880" />
                  <stop offset="85%" stopColor="#8c6f50" />
                  <stop offset="100%" stopColor="#6e5238" />
                </linearGradient>
              </defs>
            </svg>

            {/* Pins */}
            {pins.map((pin) => {
              const isSelected = activePin === pin.id;
              return (
                <button
                  key={pin.id}
                  onClick={() => {
                    setActivePin(pin.id);
                    soundFx.playBoxDrop();
                  }}
                  style={{ left: pin.x, top: pin.y }}
                  className={`absolute -translate-x-1/2 -translate-y-1/2 p-1.5 sm:p-2 rounded-full cursor-pointer transition-all duration-300 group z-20 ${
                    isSelected ? 'scale-125' : 'hover:scale-110'
                  }`}
                  aria-label={pin.title}
                >
                  <span className="relative flex h-5 w-5 sm:h-7 sm:w-7 items-center justify-center">
                    <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${
                      isSelected ? 'bg-[#8c6f50]' : 'bg-[#c5a880]'
                    }`} />
                    <span className={`relative inline-flex rounded-full h-5 w-5 sm:h-7 sm:w-7 items-center justify-center text-[9px] sm:text-[10px] font-serif font-bold shadow-md ${
                      isSelected ? 'bg-[#8c6f50] text-white ring-2 sm:ring-4 ring-[#ded2be]' : 'bg-white text-[#543d2b] border border-[#8c6f50]'
                    }`}>
                      {pin.id + 1}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>

          <button
            onClick={handleCrunch}
            className="mt-3 px-3.5 py-1.5 rounded-full bg-white border border-[#ded2be] text-[#543d2b] hover:bg-[#f5efe6] text-[11px] sm:text-xs font-serif font-medium flex items-center gap-1.5 shadow-2xs hover:scale-105 transition-all cursor-pointer"
          >
            <Volume2 className="w-3.5 h-3.5 text-[#8c6f50]" />
            <span>Escuchar Crujido Hojaldre 🔊</span>
          </button>
        </div>

        {/* Right: Explanations */}
        <div className="md:col-span-5 space-y-3 sm:space-y-5">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#8c6f50] block mb-0.5">
              {current.tag}
            </span>
            <h3 className="text-xl sm:text-2xl lg:text-3xl font-serif text-[#543d2b] font-normal leading-snug">
              {current.name}
            </h3>
            <p className="text-[11px] sm:text-xs text-[#7a6a58] mt-0.5 font-serif italic">
              {current.steamNote}
            </p>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={`${activeFlavor}-${activePin}`}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.25 }}
              className="p-3.5 sm:p-4 rounded-2xl bg-[#faf7f2] border border-[#ded2be] space-y-1.5 shadow-2xs"
            >
              <div className="flex items-center gap-2 text-xs font-serif text-[#8c6f50] font-bold uppercase tracking-wider">
                <span className="w-4 h-4 rounded-full bg-[#8c6f50] text-white flex items-center justify-center text-[10px]">
                  {activePin + 1}
                </span>
                <span className="truncate">{pins[activePin].title}</span>
              </div>
              <p className="text-[11px] sm:text-xs text-[#543d2b] leading-relaxed font-sans font-normal">
                {activePin === 0 && current.dough}
                {activePin === 1 && current.filling}
                {activePin === 2 && current.specialIngredient}
              </p>
            </motion.div>
          </AnimatePresence>

          <div className="space-y-2.5 pt-1">
            <div className="space-y-1">
              <div className="flex justify-between text-xs font-medium text-[#543d2b]">
                <span className="flex items-center gap-1.5 font-serif text-xs sm:text-sm">✦ Melosidad & Jugo:</span>
                <span className="font-serif text-xs sm:text-sm font-bold text-[#8c6f50]">{current.juiciness} / 10</span>
              </div>
              <div className="w-full bg-[#ede4d5] h-1.5 rounded-full overflow-hidden">
                <div className="bg-[#8c6f50] h-full rounded-full" style={{ width: `${current.juiciness * 10}%` }} />
              </div>
            </div>

            <div className="space-y-1">
              <div className="flex justify-between text-xs font-medium text-[#543d2b]">
                <span className="flex items-center gap-1.5 font-serif text-xs sm:text-sm">✦ Finura del Crujido:</span>
                <span className="font-serif text-xs sm:text-sm font-bold text-[#a88967]">{current.crispiness} / 10</span>
              </div>
              <div className="w-full bg-[#ede4d5] h-1.5 rounded-full overflow-hidden">
                <div className="bg-[#a88967] h-full rounded-full" style={{ width: `${current.crispiness * 10}%` }} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
