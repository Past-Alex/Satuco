import { useState } from 'react';
import { Sparkles, Check } from 'lucide-react';
import { soundFx } from '../utils/audioEffects';

export default function RepulgueWorkshop() {
  const [selectedRepulgueIndex, setSelectedRepulgueIndex] = useState(0);

  const repulgues = [
    {
      id: 'trenza',
      name: 'Trenzado Quiteño de 13 Pliegues',
      flavor: 'Lomo Fino Andino Madurado & Chicha de Jora',
      stamp: 'LOMO ANDINO',
      foldsCount: '13 Pliegues Milimétricos',
      description: 'El cierre clásico quiteño por excelencia. Un trenzado continuo hermético realizado a mano para retener la totalidad de los jugos nobles del lomo fino y la reducción de chicha de jora.',
      difficulty: 'Técnica Tradicional Maestra',
      sealMeaning: 'Garantía de estofado lento en paila de bronce y corte de hacienda andina.',
    },
    {
      id: 'corona',
      name: 'Corona Imperial de Cayambe',
      flavor: 'Hornado Pastuso de Leña & Queso de Hoja',
      stamp: 'HORNADO',
      foldsCount: 'Doble Pellizco en Flor',
      description: 'Forma circular con el borde plegado hacia arriba en forma de corona. Permite que el queso de hoja artesanal de Cayambe y el hornado de leña fundan en un domo cremoso perfecto.',
      difficulty: 'Alta Precisión',
      sealMeaning: 'Identifica las piezas con hornado tradicional y quesos de la Sierra.',
    },
    {
      id: 'picos',
      name: 'Picos de Fuego Imbabureño',
      flavor: 'Carne Colorada de Cotacachi & Aguacate',
      stamp: 'CARNE COLORADA',
      foldsCount: '9 Puntas Esculpidas',
      description: 'Pliegues en punta que sobresalen con elegancia, sirviendo de código visual para los amantes del adobo ancestral en achiote de Manabí y especias cálidas.',
      difficulty: 'Estilo Andino Refinado',
      sealMeaning: 'Maceración tradicional en achiote natural, ajo asado y cerveza artesanal.',
    },
    {
      id: 'hoja',
      name: 'Pliegue Hoja de Páramo',
      flavor: 'Hongos Silvestres del Cotopaxi & Queso de Zuleta',
      stamp: 'HONGOS COTOPAXI',
      foldsCount: 'Laminado Suave',
      description: 'Cierre botánico asimétrico inspirado en la chakra andina y los bosques de pino de las faldas del volcán Cotopaxi.',
      difficulty: 'Orfebrería Culinaria',
      sealMeaning: 'Creaciones 100% vegetarianas con hongos andinos y quesos de hacienda.',
    },
  ];

  const current = repulgues[selectedRepulgueIndex];

  return (
    <section className="py-12 sm:py-20 px-3 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      <div className="p-5 sm:p-10 lg:p-14 rounded-3xl bg-[#7A6A55] text-[#FFFBF0] shadow-2xl relative overflow-hidden border border-[#785c40]">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 sm:gap-10 items-center">
          {/* Left Column: Workshop Story */}
          <div className="md:col-span-6 space-y-4 sm:space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/20 border border-white/25 text-[10px] sm:text-xs font-serif tracking-widest uppercase text-[#FFFBF0]">
              <Sparkles className="w-3.5 h-3.5 text-[#fff3e0]" />
              <span>Orfebrería en Masa Hojaldrada</span>
            </div>

            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-serif text-white font-normal leading-tight">
              L'Art du Pliage & Repulgue Manual
            </h2>

            <p className="text-xs sm:text-sm text-[#FFF4D1] font-normal leading-relaxed font-sans">
              En SATUCO no intervienen prensas mecánicas. Cada empanada se pliega y sella a mano por nuestras maestras hojaldreras siguiendo códigos heráldicos centenarios que garantizan la pureza y el sabor de cada receta.
            </p>

            <div className="grid grid-cols-2 gap-2 sm:gap-2.5 pt-1">
              {repulgues.map((rep, idx) => (
                <button
                  key={rep.id}
                  onClick={() => {
                    setSelectedRepulgueIndex(idx);
                    soundFx.playBoxDrop();
                  }}
                  className={`p-2.5 sm:p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
                    selectedRepulgueIndex === idx
                      ? 'bg-white text-[#2A2118] border-transparent shadow-md font-bold'
                      : 'bg-white/10 border-white/20 text-[#FFFBF0] hover:bg-white/20'
                  }`}
                >
                  <div className="text-[8px] sm:text-[9px] uppercase tracking-wider font-mono opacity-80">
                    Sello: {rep.stamp}
                  </div>
                  <div className="truncate font-serif text-xs sm:text-sm font-bold mt-0.5">{rep.name}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Right Column */}
          <div className="md:col-span-6 p-5 sm:p-7 lg:p-9 rounded-3xl bg-white/15 backdrop-blur-md border border-white/20 space-y-3 sm:space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-[10px] sm:text-[11px] font-serif uppercase tracking-widest text-[#FFFBF0]">
                {current.difficulty} · {current.foldsCount}
              </span>
              <span className="bg-white text-[#2A2118] text-[9px] sm:text-[10px] font-mono font-bold px-2.5 sm:px-3 py-1 rounded-full uppercase tracking-wider">
                Lacre: {current.stamp}
              </span>
            </div>

            <h3 className="text-xl sm:text-2xl font-serif text-white font-normal">
              {current.name}
            </h3>

            <div className="p-3 rounded-xl bg-black/20 border border-white/20 text-xs text-white font-serif italic">
              ✦ Creación asociada: <strong>{current.flavor}</strong>
            </div>

            <p className="text-xs sm:text-sm text-[#FFF4D1] leading-relaxed font-sans">
              {current.description}
            </p>

            <div className="pt-2 sm:pt-3 border-t border-white/20 text-xs text-[#FFFBF0] flex items-center gap-2">
              <Check className="w-4 h-4 text-[#fff3e0] shrink-0" />
              <span className="font-serif italic text-[11px] sm:text-xs">{current.sealMeaning}</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
