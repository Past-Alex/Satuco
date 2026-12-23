import { useState } from 'react';
import { Dish } from '../types/restaurant';
import { useCustomization } from '../context/CustomizationContext';
import { dishPhoto } from '../utils/dishes';
import { dishLineTotal, volumeDiscountPercent } from '../utils/pricing';
import DishPhoto from './DishPhoto';
import { BakingChoice, Dialog, QuantityControl, fieldClass, labelClass, primaryButton } from './ui';

interface DishDetailModalProps {
  dish: Dish;
  onClose: () => void;
  onAddToCart: (dish: Dish, quantity: number, bakingStyle: 'horneadas_calientes' | 'para_hornear_en_casa', notes?: string) => void;
}

export default function DishDetailModal({ dish, onClose, onAddToCart }: DishDetailModalProps) {
  const { state } = useCustomization();
  const [quantity, setQuantity] = useState(1);
  const [bakingStyle, setBakingStyle] = useState<'horneadas_calientes' | 'para_hornear_en_casa'>('horneadas_calientes');
  const [notes, setNotes] = useState('');

  const lineTotal = dishLineTotal(dish, quantity, state.pricingRules);
  const discount = volumeDiscountPercent(quantity, state.pricingRules);

  return (
    <Dialog
      title={dish.name}
      onClose={onClose}
      footer={
        <div className="flex items-center justify-between gap-3">
          <QuantityControl name={dish.name} quantity={quantity} onChange={(n) => setQuantity(Math.max(1, n))} />
          <button
            type="button"
            onClick={() => {
              onAddToCart(dish, quantity, bakingStyle, notes.trim() || undefined);
              onClose();
            }}
            className={primaryButton}
          >
            Añadir · ${lineTotal.toFixed(2)}
          </button>
        </div>
      }
    >
      <DishPhoto src={dishPhoto(dish, state.dishes)} alt={dish.name} className="w-full aspect-[16/9] rounded-2xl" />
      <p className="mt-4 text-lg font-bold tabular-nums">
        ${dish.price.toFixed(2)} <span className="text-sm font-normal text-muted">cada una</span>
      </p>
      <p className="mt-2 text-base leading-relaxed">{dish.description}</p>
      {dish.pairingSauce && <p className="mt-2 text-base text-muted">Va bien con: {dish.pairingSauce}</p>}
      <div className="mt-6">
        <BakingChoice value={bakingStyle} onChange={setBakingStyle} />
      </div>
      <label className={`${labelClass} mt-5`}>
        Nota para la cocina (opcional)
        <input maxLength={200} value={notes} onChange={(e) => setNotes(e.target.value)} className={fieldClass} />
      </label>
      {discount > 0 && <p className="mt-4 text-sm font-semibold">Ahorras {discount}% por llevar {quantity} iguales.</p>}
    </Dialog>
  );
}
