import { useState } from 'react';
import { X, Flame, Plus, Minus, ShoppingBag, Snowflake } from 'lucide-react';
import { Dish } from '../types/restaurant';
import { useCustomization } from '../context/CustomizationContext';
import ProductVisual from './ProductVisual';

interface DishDetailModalProps {
  dish: Dish | null;
  onClose: () => void;
  onAddToCart: (dish: Dish, quantity: number, bakingStyle: 'horneadas_calientes' | 'para_hornear_en_casa', notes?: string) => void;
}

export default function DishDetailModal({ dish, onClose, onAddToCart }: DishDetailModalProps) {
  const { state } = useCustomization();
  const [quantity, setQuantity] = useState(2);
  const [bakingStyle, setBakingStyle] = useState<'horneadas_calientes' | 'para_hornear_en_casa'>('horneadas_calientes');
  const [notes, setNotes] = useState('');

  if (!dish) return null;

  const handleAdd = () => {
    onAddToCart(dish, quantity, bakingStyle, notes.trim() ? notes : undefined);
    setNotes('');
    setQuantity(2);
    onClose();
  };

  return (
    <div data-lenis-prevent="true" className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-900/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div 
        data-lenis-prevent="true"
        className="relative w-full max-w-xl bg-white border border-[#ded2be] rounded-3xl shadow-2xl overflow-hidden text-[#543d2b] max-h-[90vh] flex flex-col animate-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="relative p-6 sm:p-9 bg-gradient-to-r from-[#fbf9f5] via-[#f7f2e8] to-[#f2ebd9] border-b border-[#e5dcd0]">
          <button
            onClick={onClose}
            className="absolute top-4 sm:top-5 right-4 sm:right-5 p-2 rounded-full bg-white/80 text-[#7a6a58] hover:text-[#543d2b] hover:bg-white shadow-2xs transition-colors cursor-pointer"
            aria-label="Cerrar"
          >
            <X className="w-5 h-5" />
          </button>

          {/* Product Visual Studio Image */}
          <div className="mb-4 pr-6">
            <ProductVisual
              item={dish}
              kind="dish"
              className="w-full h-44 sm:h-52 rounded-2xl border border-[#ded2be] shadow-sm"
            />
          </div>

          {/* Sello de Lacre */}
          <div className="flex items-center gap-2 text-xs font-serif uppercase tracking-wider mb-2">
            <span className="bg-white/90 px-3 py-1 rounded-md shadow-2xs border border-[#ded2be] font-mono text-[10px] text-[#543d2b]">
              🏷️ Sello: {dish.sealStamp || state.restaurantInfo.name}
            </span>
            {dish.isBestseller && (
              <span 
                style={{ color: state.theme.primaryColor }}
                className="bg-[#f2ebd9] px-3 py-1 rounded-md text-[10px] font-bold"
              >
                ★ Gran Reserva
              </span>
            )}
          </div>

          <h2 
            style={{ color: state.theme.textHeadingColor }}
            className="text-2xl sm:text-4xl font-serif leading-snug font-normal pr-8"
          >
            {dish.name}
          </h2>

          <div className="mt-2 sm:mt-3 flex items-baseline gap-2">
            <span 
              style={{ color: state.theme.primaryColor }}
              className="text-2xl sm:text-3xl font-serif tabular-nums font-normal"
            >
              ${dish.price.toFixed(2)} USD
            </span>
            <span className="text-xs text-[#7a6a58] font-sans">por pieza de autor</span>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="p-5 sm:p-9 overflow-y-auto space-y-5 sm:space-y-6 text-xs leading-relaxed font-sans">
          <div>
            <h4 
              style={{ color: state.theme.primaryColor }}
              className="text-[10px] font-serif uppercase tracking-[0.25em] mb-2 font-bold"
            >
              Procedencia & Relleno Noble
            </h4>
            <p className="text-[#6b5844] text-xs sm:text-sm leading-relaxed font-normal">
              {dish.description}
            </p>
          </div>

          {/* Repulgue Box */}
          <div className="p-4 rounded-2xl bg-[#faf7f2] border border-[#ded2be] space-y-2">
            <div className="flex items-center justify-between">
              <span 
                style={{ color: state.theme.textHeadingColor }}
                className="font-serif font-bold"
              >
                Cierre & Repulgue:
              </span>
              <span className="text-[#6b5844] font-serif italic truncate">{dish.repulgue}</span>
            </div>
            {dish.pairingSauce && (
              <div 
                style={{ color: state.theme.primaryColor }}
                className="flex items-center justify-between pt-2 border-t border-[#f0e7d8]"
              >
                <span className="font-serif font-bold">Emulsión recomendada:</span>
                <span className="font-serif italic truncate">{dish.pairingSauce}</span>
              </div>
            )}
          </div>

          {/* Temperature Preference */}
          <div>
            <label 
              style={{ color: state.theme.textHeadingColor }}
              className="block text-xs font-serif mb-2"
            >
              Modalidad de entrega:
            </label>
            <div className="grid grid-cols-2 gap-2 p-1 bg-[#f5efe6] rounded-2xl">
              <button
                type="button"
                onClick={() => setBakingStyle('horneadas_calientes')}
                style={bakingStyle === 'horneadas_calientes' ? { backgroundColor: state.theme.primaryColor, color: '#ffffff' } : undefined}
                className={`py-2.5 px-3 rounded-xl text-xs font-serif flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                  bakingStyle === 'horneadas_calientes'
                    ? 'font-bold shadow-xs'
                    : 'text-[#6b5844] hover:text-[#543d2b]'
                }`}
              >
                <Flame className="w-3.5 h-3.5 text-white" />
                <span>🔥 Listas para Servir</span>
              </button>
              <button
                type="button"
                onClick={() => setBakingStyle('para_hornear_en_casa')}
                style={bakingStyle === 'para_hornear_en_casa' ? { backgroundColor: state.theme.primaryColor, color: '#ffffff' } : undefined}
                className={`py-2.5 px-3 rounded-xl text-xs font-serif flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                  bakingStyle === 'para_hornear_en_casa'
                    ? 'font-bold shadow-xs'
                    : 'text-[#6b5844] hover:text-[#543d2b]'
                }`}
              >
                <Snowflake className="w-3.5 h-3.5 text-sky-300" />
                <span>❄️ Para Hornear en Casa</span>
              </button>
            </div>
          </div>

          {/* Quantity Stepper */}
          <div className="flex items-center justify-between pt-2">
            <div className="flex items-center gap-3">
              <span 
                style={{ color: state.theme.textHeadingColor }}
                className="font-serif text-sm"
              >
                Unidades:
              </span>
              <div className="flex items-center border border-[#ded2be] rounded-full bg-white">
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  disabled={quantity <= 1}
                  className="p-2 text-[#6b5844] hover:text-[#543d2b] disabled:opacity-30 cursor-pointer"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="px-3 text-sm font-serif tabular-nums font-bold text-[#543d2b]">
                  {quantity}
                </span>
                <button
                  onClick={() => setQuantity(quantity + 1)}
                  className="p-2 text-[#6b5844] hover:text-[#543d2b] cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="text-right">
              <span className="text-[10px] text-[#8a7966] block uppercase tracking-wider">Subtotal (USD)</span>
              <span 
                style={{ color: state.theme.textHeadingColor }}
                className="text-2xl font-serif tabular-nums font-normal"
              >
                ${(dish.price * quantity).toFixed(2)} USD
              </span>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-4 sm:p-6 bg-[#faf7f2] border-t border-[#ded2be] flex items-center justify-end gap-3">
          <button
            onClick={onClose}
            className="px-4 py-2 text-xs font-serif text-[#7a6a58] hover:text-[#543d2b] cursor-pointer"
          >
            Cerrar
          </button>
          <button
            onClick={handleAdd}
            style={{ backgroundColor: state.theme.primaryColor }}
            className="inline-flex items-center gap-2 px-5 sm:px-6 py-2.5 sm:py-3 text-xs font-serif uppercase tracking-widest text-white rounded-full shadow-md cursor-pointer hover:scale-105 transition-all"
          >
            <ShoppingBag className="w-4 h-4 text-white" />
            <span>Añadir (${(dish.price * quantity).toFixed(2)} USD)</span>
          </button>
        </div>
      </div>
    </div>
  );
}
