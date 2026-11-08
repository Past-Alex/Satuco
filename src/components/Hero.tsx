import { ArrowRight, Camera } from 'lucide-react';
import { useCustomization } from '../context/CustomizationContext';
import { Dish } from '../types/restaurant';

interface HeroProps {
  onQuickOrder: (dish: Dish) => void;
  onExploreMenu: () => void;
  onOpenAddressModal: () => void;
  onOpenCatalog?: () => void;
  onOpenPaymentGateway?: () => void;
  onApplyCoupon?: (code: string) => void;
  onOpenBoxBuilder?: () => void;
  selectedAddress: string;
}

const DEFAULT_HERO_IMAGE = '/src/assets/images/satuco_hero_empanadas_1794015850822.jpg';

export default function Hero({
  onExploreMenu,
  onOpenCatalog,
}: HeroProps) {
  const { state, updateHero, updatePricingRules, updateRestaurantInfo, liveEditMode, isAdmin } = useCustomization();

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

  const heroImage = state.hero.bannerImage || DEFAULT_HERO_IMAGE;

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    } else if (onOpenCatalog) {
      onOpenCatalog();
    } else {
      onExploreMenu();
    }
  };

  return (
    <section className="relative isolate overflow-hidden bg-[#16120E] text-white">
      {/* Fotografía protagonista a sangre completa (estilo banner Castores) */}
      <img
        src={heroImage}
        alt="Empanadas Satuco recién horneadas"
        referrerPolicy="no-referrer"
        className="absolute inset-0 -z-20 w-full h-full object-cover"
      />
      <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#16120E] via-[#16120E]/85 to-[#16120E]/30" />
      <div className="absolute inset-x-0 bottom-0 -z-10 h-32 bg-gradient-to-t from-[#16120E] to-transparent" />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 sm:pt-20 lg:pt-24 pb-14 sm:pb-20">
        {/* Controles rápidos de edición en vivo cuando el usuario activa el Modo Edición */}
        {liveEditMode && (
          <div className="mb-8 p-4 rounded-2xl bg-white border border-[#FFCD00] shadow-sm text-xs grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
            <div>
              <label className="block font-semibold text-[#1C1712] mb-1">Etiqueta Superior:</label>
              <input
                type="text"
                value={state.hero.badgeText}
                onChange={(e) => updateHero({ badgeText: e.target.value })}
                className="w-full px-3 py-1.5 rounded-lg bg-[#FFFBF0] border border-[#1C1712]/20 text-[#16120E]"
              />
            </div>
            <div>
              <label className="block font-semibold text-[#1C1712] mb-1">Titular Principal:</label>
              <input
                type="text"
                value={state.hero.headlineHighlight}
                onChange={(e) => updateHero({ headlineHighlight: e.target.value })}
                className="w-full px-3 py-1.5 rounded-lg bg-[#FFFBF0] border border-[#1C1712]/20 text-[#16120E]"
              />
            </div>
            <div>
              <label className="block font-semibold text-[#1C1712] mb-1">Cupón & % Dto:</label>
              <div className="flex gap-1.5">
                <input
                  type="text"
                  value={state.restaurantInfo.couponCode}
                  onChange={(e) => updateRestaurantInfo({ couponCode: e.target.value.toUpperCase() })}
                  className="w-2/3 px-2.5 py-1.5 rounded-lg bg-[#FFFBF0] border border-[#1C1712]/20 font-mono"
                />
                <input
                  type="number"
                  value={state.restaurantInfo.couponDiscountPercent}
                  onChange={(e) => updateRestaurantInfo({ couponDiscountPercent: Number(e.target.value) })}
                  className="w-1/3 px-2 py-1.5 rounded-lg bg-[#FFFBF0] border border-[#1C1712]/20"
                />
              </div>
            </div>
            <div>
              <label className="block font-semibold text-[#1C1712] mb-1">Envío Gratis desde ($):</label>
              <input
                type="number"
                value={pricing.freeShippingThreshold}
                onChange={(e) => updatePricingRules({ freeShippingThreshold: Number(e.target.value) })}
                className="w-full px-3 py-1.5 rounded-lg bg-[#FFFBF0] border border-[#1C1712]/20 text-[#16120E]"
              />
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          {/* Columna Izquierda */}
          <div className="lg:col-span-7 space-y-6 sm:space-y-7">
            <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#FFCD00] text-[#16120E] text-[11px] sm:text-xs font-extrabold tracking-[0.18em] uppercase">
              {!state.hero.badgeText || state.hero.badgeText === 'ALTA EMPANADERÍA ECUATORIANA' ? 'Recién salidas del horno' : state.hero.badgeText}
            </span>

            <h1 className="leading-[0.95]">
              <span
                style={{ fontSize: 'clamp(3.2rem, 8vw, 6.5rem)' }}
                className="satuco-title block text-[#FFCD00] drop-shadow-[4px_4px_0_#000]"
              >
                Satuco
              </span>
              <span
                style={{ fontSize: 'clamp(1.6rem, 3.4vw, 2.6rem)' }}
                className="block mt-2 font-sans font-extrabold uppercase tracking-tight text-white"
              >
                {!state.hero.headlineHighlight || state.hero.headlineHighlight === 'una empanada extraordinaria.' ? 'Las Empanadas' : state.hero.headlineHighlight}
              </span>
            </h1>

            <p className="text-base sm:text-lg text-white/80 leading-relaxed max-w-xl">
              {state.hero.description ||
                'Hojaldre artesanal, ingredientes seleccionados y sabores inspirados en nuestra tierra. Cada empanada es una experiencia recién salida del horno.'}
            </p>

            {/* Botones de Acción */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 pt-1">
              <button
                type="button"
                onClick={() => scrollToSection('favoritos')}
                className="px-7 py-4 rounded-full bg-[#FFCD00] hover:bg-white text-[#16120E] text-sm font-extrabold tracking-[0.1em] uppercase transition-colors flex items-center justify-center gap-2.5 cursor-pointer whitespace-nowrap shadow-[0_6px_0_#000]"
              >
                <span>Haz tu pedido</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => scrollToSection('categorias')}
                className="px-7 py-4 rounded-full border-2 border-white/80 hover:border-[#FFCD00] hover:text-[#FFCD00] text-white text-sm font-extrabold tracking-[0.1em] uppercase transition-colors flex items-center justify-center cursor-pointer whitespace-nowrap"
              >
                <span>Ver sabores</span>
              </button>
            </div>
          </div>

          {/* Columna Derecha: mascota Satuco */}
          <div className="hidden lg:flex lg:col-span-5 justify-center">
            <img
              src="/brand/satuco-mascota.png"
              alt="Mascota de Satuco Las Empanadas"
              className="w-full max-w-[380px] drop-shadow-[0_20px_30px_rgba(0,0,0,0.6)] animate-[satuco-bob_4s_ease-in-out_infinite]"
            />
          </div>
        </div>

        {/* Tres Atributos de Marca (tarjetas tipo Castores) */}
        <div className="mt-12 sm:mt-16 grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
          {[
            ['Elaboración artesanal', 'Masa hecha y cerrada a mano'],
            ['Ingredientes seleccionados', 'Lo mejor de los Andes y la Costa'],
            ['Horneado al momento', 'Crujientes y calientes en tu mesa'],
          ].map(([title, desc]) => (
            <div
              key={title}
              className="rounded-2xl border-2 border-[#FFCD00]/70 bg-[#16120E]/85 px-5 py-4"
            >
              <span className="block text-sm font-extrabold uppercase tracking-wide text-[#FFCD00]">{title}</span>
              <span className="text-xs text-white/70">{desc}</span>
            </div>
          ))}
        </div>

              {/* Botón discreto para cambiar fotografía cuando el administrador edita */}
              {(liveEditMode || isAdmin) && (
                <label
                  className="absolute top-4 right-4 z-10 px-3.5 py-2 rounded-full bg-[#16120E]/80 hover:bg-[#16120E] text-white text-xs font-medium flex items-center gap-1.5 cursor-pointer backdrop-blur-sm transition-colors"
                  title="Cambiar fotografía principal del Hero"
                >
                  <Camera className="w-3.5 h-3.5 text-[#FFCD00]" />
                  <span>Cambiar fotografía</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      const reader = new FileReader();
                      reader.onload = () => {
                        if (typeof reader.result === 'string') {
                          updateHero({ bannerImage: reader.result });
                        }
                      };
                      reader.readAsDataURL(file);
                    }}
                    className="hidden"
                  />
                </label>
              )}
      </div>
    </section>
  );
}
