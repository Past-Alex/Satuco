import { ArrowRight } from 'lucide-react';
import { HeroConfig, useCustomization } from '../context/CustomizationContext';
import Photo from './Photo';
import { EditableText, PhotoButton } from './edit';

interface HeroProps {
  onExploreMenu: () => void;
}

const DEFAULT_IMAGE = '/src/assets/images/satuco_hero_empanadas_1794015850822.jpg';
const DEFAULT_TITLE = 'Empanadas ecuatorianas, recién horneadas';
const DEFAULT_TEXT =
  'Hojaldre hecho a mano con ingredientes de la Sierra y la Costa. Pídelas calientes o listas para hornear en casa.';

// Texts from the previous design, saved in stores that never customised them.
const OLD_TITLES = ['Las Empanadas', 'una empanada extraordinaria.'];
const OLD_TEXT = 'Hojaldre artesanal, ingredientes seleccionados y sabores inspirados en nuestra tierra.';

export default function Hero({ onExploreMenu }: HeroProps) {
  const { state, editing, edit } = useCustomization();
  const { hero, pricingRules } = state;
  const editHero = (change: Partial<HeroConfig>) => edit((config) => ({ hero: { ...config.hero, ...change } }));

  const title = (!OLD_TITLES.includes(hero.headlineHighlight) && hero.headlineHighlight?.trim()) || DEFAULT_TITLE;
  const text = (!hero.description?.startsWith(OLD_TEXT) && hero.description?.trim()) || DEFAULT_TEXT;

  return (
    <section
      id="inicio"
      className="relative isolate overflow-hidden bg-ink text-white flex items-end md:items-center min-h-[580px] lg:min-h-[640px]"
    >
      <Photo
        eager
        src={hero.bannerImage || DEFAULT_IMAGE}
        alt="Empanadas Satuco recién horneadas"
        className="absolute inset-0 -z-20 w-full h-full object-cover object-[62%_50%] md:object-center"
      />
      {/* Darkens only the side with text, so any photo keeps it readable */}
      <div className="absolute inset-0 -z-10 bg-linear-to-t from-[#140E08]/95 via-[#140E08]/75 via-50% to-transparent to-85% md:bg-linear-to-r md:from-[#140E08]/90 md:via-[#140E08]/65 md:via-45% md:to-80%" />

      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-40 pb-8 md:py-16">
        <h1 className="font-sans font-extrabold tracking-tight leading-[1.05] text-[2.5rem] md:text-6xl xl:text-7xl max-w-[11em] break-words">
          <EditableText label="Título de la portada" maxLength={70} value={title} onChange={(headlineHighlight) => editHero({ headlineHighlight })} />
        </h1>
        <p className="mt-4 md:mt-5 text-base md:text-lg leading-relaxed text-white/90 max-w-md">
          <EditableText label="Texto de la portada" maxLength={200} value={text} onChange={(description) => editHero({ description })} />
        </p>
        <button
          type="button"
          onClick={onExploreMenu}
          className="mt-6 md:mt-8 w-full sm:w-auto h-14 px-8 rounded-full bg-brand hover:bg-brand-hover text-ink text-base font-bold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
        >
          Pedir ahora
          <ArrowRight className="w-5 h-5" />
        </button>
        <p className="mt-4 text-sm text-white/90">
          Envío gratis desde ${pricingRules.freeShippingThreshold} · Entrega en {hero.deliveryTimeEstimate || '30-40 min'}
        </p>
      </div>

      {editing && <PhotoButton maxSide={1600} className="absolute top-4 right-4" onPhoto={(bannerImage) => editHero({ bannerImage })} />}
    </section>
  );
}
