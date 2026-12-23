import { Heart } from 'lucide-react';
import { useCustomization } from '../context/CustomizationContext';
import { CartItem, Dish } from '../types/restaurant';
import { changeById } from '../utils/config';
import { dishShortName } from '../utils/dishes';
import { dishLineTotal, volumeDiscountPercent } from '../utils/pricing';
import { EditableText } from './edit';

/** What the favourites and the menu need to sell a dish */
export interface DishListProps {
  cartItems: CartItem[];
  onSelectDish: (dish: Dish) => void;
  onSetDishQuantity: (dish: Dish, quantity: number) => void;
  wishlistIds: string[];
  onToggleWishlist: (dishId: string) => void;
}

/** The lists add freshly baked units; other options are chosen in the dish detail. */
export const quantityInCart = (cartItems: CartItem[], dish: Dish) =>
  cartItems.find((i) => i.dish.id === dish.id && i.bakingStyle === 'horneadas_calientes' && !i.notes)?.quantity ?? 0;

export function DishName({ dish, onSelect }: { dish: Dish; onSelect: (dish: Dish) => void }) {
  const { editing, edit } = useCustomization();
  if (editing) {
    return (
      <EditableText
        label="Nombre corto"
        maxLength={60}
        value={dishShortName(dish)}
        onChange={(shortName) => edit((config) => ({ dishes: changeById(config.dishes, dish.id, { shortName }) }))}
      />
    );
  }
  return (
    <button type="button" onClick={() => onSelect(dish)} className="text-left hover:underline cursor-pointer">
      {dishShortName(dish)}
    </button>
  );
}

export function DishDescription({ dish, className }: { dish: Dish; className: string }) {
  const { editing, edit } = useCustomization();
  return (
    // The whole text is needed to edit it
    <p className={editing ? className.replace(/\S*line-clamp-\d/g, '') : className}>
      <EditableText
        label="Descripción"
        maxLength={400}
        value={dish.description}
        onChange={(description) => edit((config) => ({ dishes: changeById(config.dishes, dish.id, { description }) }))}
      />
    </p>
  );
}

export function LinePrice({ dish, quantity }: { dish: Dish; quantity: number }) {
  const { state } = useCustomization();
  const percent = volumeDiscountPercent(quantity, state.pricingRules);
  return (
    <span className="text-base font-bold tabular-nums">
      ${dish.price.toFixed(2)}
      {quantity > 1 && (
        <span className="block text-sm font-normal text-muted">
          {quantity} por ${dishLineTotal(dish, quantity, state.pricingRules).toFixed(2)}
          {percent > 0 && ` (-${percent}%)`}
        </span>
      )}
    </span>
  );
}

export function HeartButton({ dish, saved, onToggle, className }: { dish: Dish; saved: boolean; onToggle: (id: string) => void; className: string }) {
  return (
    <button
      type="button"
      onClick={() => onToggle(dish.id)}
      aria-pressed={saved}
      aria-label={`Guardar ${dishShortName(dish)} en favoritos`}
      className={`w-10 h-10 rounded-full flex items-center justify-center cursor-pointer ${className}`}
    >
      <Heart className={`w-5 h-5 text-ink ${saved ? 'fill-brand' : ''}`} />
    </button>
  );
}
