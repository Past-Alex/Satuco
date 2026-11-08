import { useState } from 'react';
import { X, Sparkles, ShoppingBag } from 'lucide-react';
import { useCustomization } from '../context/CustomizationContext';
import { BoxPackOrderItem, Dish, SauceItem } from '../types/restaurant';
import { soundFx } from '../utils/audioEffects';

interface TasteQuizModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddRecommendedPack: (packOrder: BoxPackOrderItem) => void;
}

export default function TasteQuizModal({ isOpen, onClose, onAddRecommendedPack }: TasteQuizModalProps) {
  const { state } = useCustomization();
  const [step, setStep] = useState(1);
  const [stylePreference, setStylePreference] = useState<'carnes' | 'quesos' | 'gourmet' | 'mix'>('mix');
  const [spicyPreference, setSpicyPreference] = useState<'no' | 'poco' | 'si'>('poco');

  if (!isOpen) return null;

  const calculateRecommendation = (): { empanadas: { dish: Dish; quantity: number }[]; sauces: { sauce: SauceItem; quantity: number }[] } => {
    const dishesPool = state.dishes.length > 0 ? state.dishes : [];
    let selectedDishes: Dish[] = [];

    if (stylePreference === 'carnes') {
      const meatDishes = dishesPool.filter(d => d.category === 'clasicas' || !d.isVegetarian);
      const pool = meatDishes.length > 0 ? meatDishes : dishesPool;
      for (let i = 0; i < 6; i++) {
        selectedDishes.push(pool[i % pool.length]);
      }
    } else if (stylePreference === 'quesos') {
      const vegDishes = dishesPool.filter(d => d.isVegetarian || d.category === 'quesos');
      const pool = vegDishes.length > 0 ? vegDishes : dishesPool;
      for (let i = 0; i < 6; i++) {
        selectedDishes.push(pool[i % pool.length]);
      }
    } else if (stylePreference === 'gourmet') {
      const gourmetDishes = dishesPool.filter(d => d.category === 'gourmet' || d.isChefSpecial);
      const pool = gourmetDishes.length > 0 ? gourmetDishes : dishesPool;
      for (let i = 0; i < 6; i++) {
        selectedDishes.push(pool[i % pool.length]);
      }
    } else {
      // Balanced Top 6 Mix
      for (let i = 0; i < 6; i++) {
        selectedDishes.push(dishesPool[i % dishesPool.length]);
      }
    }

    const grouped: Record<string, { dish: Dish; quantity: number }> = {};
    selectedDishes.forEach((d) => {
      if (!grouped[d.id]) grouped[d.id] = { dish: d, quantity: 0 };
      grouped[d.id].quantity++;
    });

    const recommendedSauces = state.sauces.slice(0, 2).map((s) => ({ sauce: s, quantity: 1 }));

    return {
      empanadas: Object.values(grouped),
      sauces: recommendedSauces,
    };
  };

  const handleFinish = () => {
    const pack6 = state.packs.find(p => p.empanadasCount === 6) || state.packs[1] || state.packs[0];
    const rec = calculateRecommendation();
    const boxOrder: BoxPackOrderItem = {
      pack: pack6,
      empanadas: rec.empanadas,
      sauces: rec.sauces,
      bakingStyle: 'horneadas_calientes',
      totalPrice: pack6.price,
    };
    onAddRecommendedPack(boxOrder);
    soundFx.playBell();
    onClose();
  };

  return (
    <div data-lenis-prevent="true" className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-900/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div 
        data-lenis-prevent="true"
        className="w-full max-w-lg bg-white border border-[#EADFC2] rounded-3xl p-7 sm:p-9 shadow-2xl relative text-[#2A2118] animate-in zoom-in-95 duration-200 max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-full text-[#8a7966] hover:text-[#2A2118] hover:bg-[#FFFBF0] transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2 mb-2 text-xs font-serif uppercase tracking-widest text-[#7A6A55]">
          <Sparkles className="w-4 h-4" />
          <span>Guía de Cata & Maridaje</span>
        </div>
        <h3 className="text-3xl font-serif text-[#2A2118] mb-1 font-normal">
          Descubra su Coffret Ideal
        </h3>
        <p className="text-xs text-[#7a6a58] mb-6 font-sans">
          Responda brevemente a estas cuestiones para configurar un maridaje de 6 piezas de autor a su medida.
        </p>

        {step === 1 && (
          <div className="space-y-4">
            <span className="text-xs font-serif text-[#2A2118] block text-sm">
              1. ¿Qué perfil de alta cocina prefiere para esta ocasión?
            </span>
            <div className="grid grid-cols-2 gap-3">
              {[
                { id: 'mix', label: '✦ Selección 4 Mundos (Armonía)', desc: 'Equilibrio entre Sierra, Costa y quesos andinos' },
                { id: 'carnes', label: '✦ Guisos & Tradición Andina', desc: 'Lomo fino andino, seco de chivo lojano' },
                { id: 'gourmet', label: '✦ Mar del Pacífico & Autor', desc: 'Encocado esmeraldeño, hornado pastuso' },
                { id: 'quesos', label: '✦ Quesos de Hacienda & Chakra', desc: 'Queso de hoja de Cayambe, manaba y hongos' },
              ].map((opt) => (
                <button
                  key={opt.id}
                  onClick={() => {
                    setStylePreference(opt.id as any);
                    setStep(2);
                    soundFx.playBoxDrop();
                  }}
                  className={`p-4 rounded-2xl border text-left transition-all cursor-pointer ${
                    stylePreference === opt.id
                      ? 'bg-[#FFFBF0] border-[#7A6A55] text-[#2A2118]'
                      : 'bg-[#FFFBF0] border-[#EADFC2] text-[#2A2118] hover:bg-white'
                  }`}
                >
                  <div className="font-serif text-sm font-bold mb-1">{opt.label}</div>
                  <div className="text-[10px] text-[#7a6a58] font-sans">{opt.desc}</div>
                </button>
              ))}
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4">
            <span className="text-xs font-serif text-[#2A2118] block text-sm">
              2. ¿Desea incluir notas de picor especiado o perfil puramente suave?
            </span>
            <div className="grid grid-cols-3 gap-3">
              {[
                { id: 'no', label: 'Perfil Suave & Sedoso', emoji: '🌿' },
                { id: 'poco', label: 'Toque Cálido Especiado', emoji: '🍷' },
                { id: 'si', label: 'Picante Noble Ahumado', emoji: '🔥' },
              ].map((opt) => (
                <button
                  key={opt.id}
                  onClick={() => {
                    setSpicyPreference(opt.id as any);
                    setStep(3);
                    soundFx.playBoxDrop();
                  }}
                  className={`p-4 rounded-2xl border text-center transition-all cursor-pointer ${
                    spicyPreference === opt.id
                      ? 'bg-[#FFFBF0] border-[#7A6A55] text-[#2A2118]'
                      : 'bg-[#FFFBF0] border-[#EADFC2] text-[#2A2118] hover:bg-white'
                  }`}
                >
                  <span className="text-2xl block mb-2">{opt.emoji}</span>
                  <span className="font-serif text-xs block">{opt.label}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-4">
            <span className="text-xs font-serif text-[#2A2118] block text-sm">
              3. ¡Su Coffret Degustación de 6 Piezas ha sido Configurado!
            </span>
            <div className="p-5 rounded-2xl bg-[#FFFBF0] border border-[#EADFC2] space-y-2 text-xs font-sans">
              <div className="font-serif font-bold text-sm text-[#2A2118] mb-2">Composición del Coffret:</div>
              {calculateRecommendation().empanadas.map((e, idx) => (
                <div key={idx} className="flex justify-between text-[#6b5844]">
                  <span>{e.quantity}x {e.dish.name}</span>
                  <span className="text-[10px] font-mono text-[#7A6A55]">{e.dish.sealStamp}</span>
                </div>
              ))}
              <div className="pt-2 border-t border-[#EADFC2] text-[11px] text-[#7A6A55] font-serif italic">
                + 2 Emulsiones: {calculateRecommendation().sauces.map(s => s.sauce.name).join(', ')}
              </div>
            </div>

            <button
              onClick={handleFinish}
              className="w-full py-4 px-6 rounded-full bg-[#7A6A55] hover:bg-[#785c40] text-white text-xs font-serif uppercase tracking-widest shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer hover:scale-105"
            >
              <ShoppingBag className="w-4 h-4 text-white" />
              <span>Añadir Coffret Degustación</span>
            </button>
          </div>
        )}

        <div className="flex justify-center gap-2 mt-6 pt-4 border-t border-[#FFF4D1]">
          {[1, 2, 3].map((s) => (
            <div
              key={s}
              className={`w-2 h-2 rounded-full transition-all ${
                step === s ? 'bg-[#7A6A55] w-6' : 'bg-[#EADFC2]'
              }`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
