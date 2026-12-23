import { ArrowRight } from 'lucide-react';
import { HeroConfig, useCustomization } from '../context/CustomizationContext';
import Photo from './Photo';
import { EditableText, PhotoButton } from './edit';

interface HeroProps {
  onExploreMenu: () => void;
}

const DEFAULT_IMAGE = '/src/assets/images/satuco_hero_empanadas_1794015850822.jpg';
const DEFAULT_TITLE = 'Del horno a tu mesa.';

// Texts from the previous design, saved in stores that never customised them.
const OLD_TITLES = ['Las Empanadas', 'una empanada extraordinaria.'];
const OLD_TEXT = 'Hojaldre artesanal, ingredientes seleccionados y sabores inspirados en nuestra tierra.';

export default function Hero({ onExploreMenu }: HeroProps) {
  const { state, editing, edit } = useCustomization();
  const { hero, packs, sectionsOrder } = state;
  const hasBoxes = packs.length > 0 && sectionsOrder.some((s) => s.enabled && s.id === 'boxBuilder');
  const editHero = (change: Partial<HeroConfig>) => edit((config) => ({ hero: { ...config.hero, ...change } }));

  const title = (!OLD_TITLES.includes(hero.headlineHighlight) && hero.headlineHighlight?.trim()) || DEFAULT_TITLE;
  const text = (!hero.description?.startsWith(OLD_TEXT) && hero.description?.trim()) || '';

  return (
    <section id="inicio" className="bg-[#fffcf5] px-4 sm:px-6 lg:px-8 pt-5 sm:pt-7 max-w-7xl mx-auto">
      <div className="relative isolate overflow-hidden rounded-3xl bg-brand flex items-center min-h-60 sm:min-h-72 lg:min-h-80">
        <Photo eager src={hero.bannerImage || DEFAULT_IMAGE} alt="Empanadas Satuco"
          className="absolute right-0 inset-y-0 -z-20 w-full sm:w-[52%] h-full object-cover sm:[clip-path:ellipse(98%_100%_at_100%_50%)]" />
        <div className="absolute inset-0 -z-10 bg-linear-to-r from-black/85 via-black/55 to-black/10 sm:hidden" />
        <div className="hero-copy w-full sm:w-[49%] p-5 sm:p-7 lg:p-12 text-white sm:text-ink">
          <p className="font-extrabold uppercase tracking-[.16em] text-xs">Hechas en Ecuador</p>
          <h1 className="mt-4 font-sans font-extrabold tracking-[-.055em] leading-[1.02] text-[clamp(2.1rem,5.7vw,4.75rem)] max-w-[8em] sm:max-w-[10em]">
            <EditableText label="Título de la portada" maxLength={70} value={title} onChange={(headlineHighlight) => editHero({ headlineHighlight })} />
          </h1>
          {(text || editing) && (
            <p className="mt-3 text-base">
              <EditableText label="Texto de la portada" maxLength={200} value={text} onChange={(description) => editHero({ description })} />
            </p>
          )}
          <button type="button" onClick={hasBoxes ? () => document.getElementById('packs')?.scrollIntoView({ behavior: 'auto' }) : onExploreMenu}
            className="mt-6 min-h-12 px-6 rounded-full bg-brand text-ink sm:bg-ink sm:text-white font-bold inline-flex items-center gap-3 cursor-pointer hover:opacity-90">
            {hasBoxes ? 'Ver cajas' : 'Ver carta'} <ArrowRight className="w-5 h-5" />
          </button>
        </div>
        {editing && <PhotoButton maxSide={1600} className="absolute top-4 right-4" onPhoto={(bannerImage) => editHero({ bannerImage })} />}
      </div>
    </section>
  );
}
