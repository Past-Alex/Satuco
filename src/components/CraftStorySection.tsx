import React from 'react';
import { Camera, Truck, Store, Leaf, Flame, MessageCircleHeart } from 'lucide-react';
import { useCustomization } from '../context/CustomizationContext';
import { soundFx } from '../utils/audioEffects';

const TRUST_ELEMENTS = [
  {
    icon: Truck,
    title: 'Entregas a domicilio',
    subtitle: 'En cofres térmicos que conservan el calor',
  },
  {
    icon: Store,
    title: 'Recogida en local',
    subtitle: 'Lista al momento en nuestro obrador',
  },
  {
    icon: Leaf,
    title: 'Ingredientes seleccionados',
    subtitle: 'De productores locales de los Andes y la Costa',
  },
  {
    icon: Flame,
    title: 'Preparación artesanal',
    subtitle: 'Repulgue a mano y horneado al instante',
  },
  {
    icon: MessageCircleHeart,
    title: 'Atención personalizada',
    subtitle: 'Cuidamos cada detalle de tu pedido',
  },
];

export default function CraftStorySection() {
  const { state, saveCraftSecret } = useCustomization();

  const handleUploadPillarImage = (idx: number, file: File) => {
    const secret = state.craftSecrets[idx];
    if (!secret) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        saveCraftSecret(idx, { ...secret, image: reader.result });
        soundFx.playBell();
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div id="historia" className="scroll-mt-24">
      {/* =====================================================================
          9. SECCIÓN DE IDENTIDAD DE MARCA ("De nuestra tierra, a tu mesa.")
         ===================================================================== */}
      <section className="py-16 sm:py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        {/* Editorial Two-Column Feature */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center mb-16 sm:mb-20">
          {/* Left: Story & Ecuadorian Inspiration */}
          <div className="lg:col-span-6 space-y-5">
            <span className="inline-block text-[11px] font-sans font-semibold uppercase tracking-[0.22em] text-[#9A6B00]">
              Nuestra Historia & Origen
            </span>

            <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl text-[#1C1712] font-normal leading-[1.12] tracking-tight">
              De nuestra tierra, a tu mesa.
            </h2>

            <p className="font-sans text-sm sm:text-base text-[#16120E]/85 leading-relaxed">
              SATUCO nace como un homenaje a la riqueza gastronómica del Ecuador. Seleccionamos mantequilla de hacienda andina, quesos de hoja frescos, carnes maduradas, mariscos de Esmeraldas y cacao fino de aroma para dar vida a empanadas extraordinarias.
            </p>

            <p className="font-sans text-sm sm:text-base text-[#16120E]/75 leading-relaxed">
              Cada pieza se amasa en nuestro obrador siguiendo tiempos de reposo lentos, se cierra a mano con su repulgue tradicional y se hornea al momento para que disfrutes un hojaldre dorado, crujiente y lleno de sabor.
            </p>

            <div className="pt-3 grid grid-cols-3 gap-4 border-t border-[#1C1712]/12">
              <div>
                <span className="font-serif text-2xl sm:text-3xl text-[#1C1712] font-semibold block">
                  72 capas
                </span>
                <span className="text-xs text-[#16120E]/70 font-sans">
                  Hojaldre artesanal
                </span>
              </div>
              <div>
                <span className="font-serif text-2xl sm:text-3xl text-[#1C1712] font-semibold block">
                  8 horas
                </span>
                <span className="text-xs text-[#16120E]/70 font-sans">
                  Cocción en paila de bronce
                </span>
              </div>
              <div>
                <span className="font-serif text-2xl sm:text-3xl text-[#1C1712] font-semibold block">
                  100%
                </span>
                <span className="text-xs text-[#16120E]/70 font-sans">
                  Origen ecuatoriano
                </span>
              </div>
            </div>
          </div>

          {/* Right: Editorial Kitchen & Dough Photography */}
          <div className="lg:col-span-6">
            <div className="relative rounded-3xl overflow-hidden border border-[#1C1712]/12 shadow-md bg-[#FFF4D1]">
              <img
                src="/src/assets/images/satuco_obrador_artesanal_1794015856486.jpg"
                alt="Preparación artesanal de empanadas SATUCO"
                className="w-full aspect-[16/11] object-cover"
              />
              <div className="absolute bottom-4 left-4 right-4 sm:right-auto bg-[#FFFBF0]/95 backdrop-blur-xs px-4 py-3 rounded-2xl border border-[#1C1712]/15 shadow-xs">
                <span className="text-[10px] font-sans font-semibold uppercase tracking-[0.18em] text-[#9A6B00] block">
                  Obrador Artesanal · Quito, Ecuador
                </span>
                <span className="font-serif text-sm text-[#1C1712]">
                  Trenzado a mano y horneado al instante en cada pedido
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* 4 Artisanal Pillars Cards (with optional photo upload) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {state.craftSecrets.map((secret, idx) => (
            <div
              key={idx}
              className="rounded-2xl bg-white border border-[#1C1712]/10 hover:border-[#9A6B00]/40 transition-all duration-300 overflow-hidden flex flex-col justify-between group shadow-2xs hover:shadow-md"
            >
              <div>
                <div className="relative aspect-[4/3] w-full bg-[#FFF4D1] overflow-hidden">
                  {secret.image ? (
                    <img
                      src={secret.image}
                      alt={secret.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  ) : (
                    <img
                      src="/src/assets/images/satuco_obrador_artesanal_1794015856486.jpg"
                      alt={secret.title}
                      className="w-full h-full object-cover"
                    />
                  )}

                  {/* Pillar Number */}
                  <div className="absolute top-3 left-3 w-8 h-8 rounded-full bg-[#FFFBF0]/95 text-[#1C1712] border border-[#1C1712]/15 flex items-center justify-center font-serif text-xs font-semibold shadow-2xs">
                    0{idx + 1}
                  </div>

                  {/* Subtle Photo Upload Trigger on Hover */}
                  <label
                    className="absolute top-3 right-3 px-2.5 py-1 rounded-lg bg-[#16120E]/75 hover:bg-[#16120E] text-[#FFFBF0] text-[10px] font-sans font-medium flex items-center gap-1 cursor-pointer opacity-0 group-hover:opacity-100 transition-opacity"
                    title="Cambiar fotografía"
                  >
                    <Camera className="w-3 h-3 text-[#FFCD00]" />
                    <span>Cambiar foto</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) handleUploadPillarImage(idx, file);
                      }}
                      className="hidden"
                    />
                  </label>
                </div>

                <div className="p-5 sm:p-6">
                  <h3 className="font-serif text-lg sm:text-xl text-[#1C1712] mb-2 font-normal leading-snug">
                    {secret.title}
                  </h3>
                  <p className="text-xs text-[#16120E]/75 leading-relaxed font-sans">
                    {secret.desc}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* =====================================================================
          10. ELEMENTOS DE CONFIANZA (Minimalist Iconography Strip)
         ===================================================================== */}
      <section className="bg-[#FFCD00] text-[#16120E] border-y-4 border-black py-12 sm:py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6 sm:gap-8">
            {TRUST_ELEMENTS.map((item, idx) => {
              const IconComponent = item.icon;
              return (
                <div
                  key={idx}
                  className="flex items-start gap-3.5 p-4 rounded-2xl bg-[#FFFBF0]/75 border border-[#1C1712]/8"
                >
                  <div className="w-10 h-10 rounded-xl bg-white border border-[#1C1712]/12 text-[#1C1712] flex items-center justify-center shrink-0">
                    <IconComponent className="w-5 h-5 text-[#9A6B00]" strokeWidth={1.75} />
                  </div>
                  <div>
                    <h4 className="font-serif text-base text-[#1C1712] font-semibold leading-snug">
                      {item.title}
                    </h4>
                    <p className="font-sans text-xs text-[#16120E]/70 mt-0.5 leading-relaxed">
                      {item.subtitle}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
