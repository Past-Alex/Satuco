import { Dish } from '../types/restaurant';
import { useCustomization } from '../context/CustomizationContext';
import { dishPhoto, dishShortName } from '../utils/dishes';
import DishPhoto from './DishPhoto';
import { Dialog, primaryButton } from './ui';

interface WishlistModalProps {
  onClose: () => void;
  wishlistIds: string[];
  onToggleWishlist: (dishId: string) => void;
  onAddAllToCart: (dishes: Dish[]) => void;
  onSelectDish: (dish: Dish) => void;
}

export default function WishlistModal({ onClose, wishlistIds, onToggleWishlist, onAddAllToCart, onSelectDish }: WishlistModalProps) {
  const { state } = useCustomization();
  const favorites = state.dishes.filter((dish) => wishlistIds.includes(dish.id));

  return (
    <Dialog
      title="Mis favoritos"
      onClose={onClose}
      footer={
        favorites.length > 0 && (
          <button
            type="button"
            onClick={() => {
              onAddAllToCart(favorites);
              onClose();
            }}
            className={`${primaryButton} w-full`}
          >
            {favorites.length === 1 ? 'Añadir al carrito' : `Añadir una de cada (${favorites.length})`}
          </button>
        )
      }
    >
      {favorites.length === 0 ? (
        <p className="py-6 text-base text-muted">Aún no tienes favoritos. Toca el corazón de una empanada para guardarla aquí.</p>
      ) : (
        <ul className="divide-y divide-line">
          {favorites.map((dish) => (
            <li key={dish.id} className="py-3 first:pt-0 flex items-center gap-3">
              <button type="button" onClick={() => onSelectDish(dish)} className="flex-1 min-w-0 flex items-center gap-3 text-left cursor-pointer">
                <DishPhoto src={dishPhoto(dish, state.dishes)} alt="" className="w-16 h-16 shrink-0 rounded-xl" />
                <span>
                  <span className="block text-base font-bold leading-snug">{dishShortName(dish)}</span>
                  <span className="text-sm text-muted tabular-nums">${dish.price.toFixed(2)}</span>
                </span>
              </button>
              <button
                type="button"
                onClick={() => onToggleWishlist(dish.id)}
                aria-label={`Quitar ${dishShortName(dish)} de favoritos`}
                className="min-h-11 px-2 text-sm font-semibold underline underline-offset-4 cursor-pointer"
              >
                Quitar
              </button>
            </li>
          ))}
        </ul>
      )}
    </Dialog>
  );
}
