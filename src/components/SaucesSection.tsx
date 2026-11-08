import { Plus, Sparkles } from 'lucide-react';
import { useCustomization } from '../context/CustomizationContext';
import { SauceItem } from '../types/restaurant';
import ProductVisual from './ProductVisual';

interface SaucesSectionProps {
  onAddSauce: (sauce: SauceItem) => void;
}

export default function SaucesSection({ onAddSauce }: SaucesSectionProps) {
  const { state } = useCustomization();

  return (
    <section id="salsas" className="py-16 sm:py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-14">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#FFF4D1] border border-[#EADFC2] text-xs font-semibold uppercase tracking-widest text-[#2A2118] mb-3">
          <Sparkles 
            style={{ color: state.theme.primaryColor }}
            className="w-3.5 h-3.5" 
          />
          <span>L'Art des Sauces</span>
        </div>
        <h2 
          style={{ color: state.theme.textHeadingColor }}
          className="text-3xl sm:text-4xl font-serif mb-3 font-normal"
        >
          Ajíes de Piedra & Emulsiones Ecuatorianas
        </h2>
        <p className="text-xs sm:text-sm text-[#6b5844] font-normal font-sans">
          Elaboradas cada mañana en piedra volcánica con tomate de árbol asado, maní tostado de Chone, chochos andinos y limón sutil de Portoviejo.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6">
        {state.sauces.map((sauce) => (
          <div
            key={sauce.id}
            className="p-5 sm:p-6 rounded-3xl bg-white border border-[#EADFC2] hover:shadow-xl transition-all duration-300 flex flex-col justify-between"
          >
            <div>
              <ProductVisual
                item={sauce}
                kind="sauce"
                className="w-full aspect-[4/3] rounded-2xl border border-[#EADFC2] mb-4"
              />
              <div className="flex items-center justify-between text-xs mb-2">
                <span 
                  style={{ color: state.theme.textHeadingColor }}
                  className="font-serif font-bold text-base"
                >
                  {sauce.name}
                </span>
              </div>
              <p className="text-xs text-[#6b5844] leading-relaxed mb-4 font-sans">
                {sauce.description}
              </p>
              <div 
                style={{ color: state.theme.primaryColor }}
                className="text-[11px] bg-[#FFFBF0] px-3 py-1.5 rounded-xl font-serif mb-5 border border-[#FFF4D1] italic"
              >
                {sauce.pairing}
              </div>
            </div>

            <div className="pt-3 border-t border-[#FFF4D1] flex items-center justify-between">
              <span 
                style={{ color: state.theme.textHeadingColor }}
                className="text-xl font-serif tabular-nums font-normal"
              >
                ${sauce.price.toFixed(2)} <span className="text-[10px] font-sans text-[#8a7966]">USD</span>
              </span>
              <button
                onClick={() => onAddSauce(sauce)}
                style={{ backgroundColor: state.theme.primaryColor }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-white text-xs font-serif uppercase tracking-wider transition-all cursor-pointer hover:scale-105"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Añadir</span>
              </button>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
