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
    <section className="relative bg-[#F7F1E7] border-b border-[#543724]/10 py-10 sm:py-16 lg:py-20 px-4 sm:px-6 lg:px-8 overflow-hidden">
      <div className="max-w-7xl mx-auto">
        {/* Controles rápidos de edición en vivo cuando el usuario activa el Modo Edición */}
        {liveEditMode && (
          <div className="mb-8 p-4 rounded-2xl bg-white border border-[#D7A64B] shadow-sm text-xs grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
            <div>
              <label className="block font-semibold text-[#543724] mb-1">Etiqueta Superior:</label>
              <input
                type="text"
                value={state.hero.badgeText}
                onChange={(e) => updateHero({ badgeText: e.target.value })}
                className="w-full px-3 py-1.5 rounded-lg bg-[#F7F1E7] border border-[#543724]/20 text-[#29251F]"
              />
            </div>
            <div>
              <label className="block font-semibold text-[#543724] mb-1">Titular Principal:</label>
              <input
                type="text"
                value={state.hero.headlineHighlight}
                onChange={(e) => updateHero({ headlineHighlight: e.target.value })}
                className="w-full px-3 py-1.5 rounded-lg bg-[#F7F1E7] border border-[#543724]/20 text-[#29251F]"
              />
            </div>
            <div>
              <label className="block font-semibold text-[#543724] mb-1">Cupón & % Dto:</label>
              <div className="flex gap-1.5">
                <input
                  type="text"
                  value={state.restaurantInfo.couponCode}
                  onChange={(e) => updateRestaurantInfo({ couponCode: e.target.value.toUpperCase() })}
                  className="w-2/3 px-2.5 py-1.5 rounded-lg bg-[#F7F1E7] border border-[#543724]/20 font-mono"
                />
                <input
                  type="number"
                  value={state.restaurantInfo.couponDiscountPercent}
                  onChange={(e) => updateRestaurantInfo({ couponDiscountPercent: Number(e.target.value) })}
                  className="w-1/3 px-2 py-1.5 rounded-lg bg-[#F7F1E7] border border-[#543724]/20"
                />
              </div>
            </div>
            <div>
              <label className="block font-semibold text-[#543724] mb-1">Envío Gratis desde ($):</label>
              <input
                type="number"
                value={pricing.freeShippingThreshold}
                onChange={(e) => updatePricingRules({ freeShippingThreshold: Number(e.target.value) })}
                className="w-full px-3 py-1.5 rounded-lg bg-[#F7F1E7] border border-[#543724]/20 text-[#29251F]"
              />
            </div>
          </div>
        )}

        {/* Diseño Editorial Dividido en Dos Columnas */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Columna Izquierda */}
          <div className="lg:col-span-6 space-y-6 sm:space-y-8">
            <div className="space-y-4">
              <span className="block text-xs sm:text-sm font-medium tracking-[0.22em] uppercase text-[#A66B3F]">
                {state.hero.badgeText || 'ALTA EMPANADERÍA ECUATORIANA'}
              </span>

              <h1
                style={{ fontSize: 'clamp(2.35rem, 4.2vw, 3.85rem)' }}
                className="font-serif font-normal text-[#543724] leading-[1.08] tracking-tight max-w-xl"
              >
                El arte de disfrutar una empanada extraordinaria.
              </h1>

              <p className="text-base sm:text-lg text-[#29251F]/80 font-sans leading-relaxed max-w-xl">
                {state.hero.description ||
                  'Hojaldre artesanal, ingredientes seleccionados y sabores inspirados en nuestra tierra. Cada empanada es una experiencia recién salida del horno.'}
              </p>
            </div>

            {/* Botones de Acción */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 pt-1">
              <button
                type="button"
                onClick={() => scrollToSection('favoritos')}
                className="px-7 py-4 rounded-full bg-[#543724] hover:bg-[#A66B3F] text-white text-xs sm:text-sm font-medium tracking-[0.12em] uppercase transition-colors flex items-center justify-center gap-2.5 cursor-pointer whitespace-nowrap"
              >
                <span>EXPLORAR EMPANADAS</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => scrollToSection('categorias')}
                className="px-7 py-4 rounded-full bg-[#EFE5D6] hover:bg-[#543724] text-[#543724] hover:text-white border border-[#543724]/15 text-xs sm:text-sm font-medium tracking-[0.12em] uppercase transition-colors flex items-center justify-center cursor-pointer whitespace-nowrap"
              >
                <span>DESCUBRIR NUESTROS SABORES</span>
              </button>
            </div>

            {/* Tres Atributos de Marca */}
            <div className="pt-6 border-t border-[#543724]/12 grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6">
              <div>
                <span className="block text-sm font-serif font-semibold text-[#543724]">
                  Elaboración artesanal
                </span>
                <span className="text-xs text-[#29251F]/70">
                  Hojaldre laminado y cerrado a mano
                </span>
              </div>

              <div>
                <span className="block text-sm font-serif font-semibold text-[#543724]">
                  Ingredientes seleccionados
                </span>
                <span className="text-xs text-[#29251F]/70">
                  Origen noble de los Andes y la Costa
                </span>
              </div>

              <div>
                <span className="block text-sm font-serif font-semibold text-[#543724]">
                  Horneado al momento
                </span>
                <span className="text-xs text-[#29251F]/70">
                  Crujientes y calientes en tu mesa
                </span>
              </div>
            </div>
          </div>

          {/* Columna Derecha: Fotografía Gastronómica Protagonista */}
          <div className="lg:col-span-6">
            <div className="relative rounded-3xl overflow-hidden bg-[#EFE5D6] border border-[#543724]/10 shadow-lg aspect-[4/3]">
              <img
                src={heroImage}
                alt="Empanadas artesanales SATUCO recién horneadas con hojaldre dorado"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />

              {/* Botón discreto para cambiar fotografía cuando el administrador edita */}
              {(liveEditMode || isAdmin) && (
                <label
                  className="absolute top-4 right-4 px-3.5 py-2 rounded-full bg-[#29251F]/80 hover:bg-[#29251F] text-white text-xs font-medium flex items-center gap-1.5 cursor-pointer backdrop-blur-sm transition-colors"
                  title="Cambiar fotografía principal del Hero"
                >
                  <Camera className="w-3.5 h-3.5 text-[#D7A64B]" />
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
          </div>
        </div>
      </div>
    </section>
  );
}
