import { useCustomization } from '../context/CustomizationContext';
import { dishShortName, favoriteDishes } from '../utils/dishes';
import { DishPagePhoto } from './DishPhoto';
import { DishDescription, DishListProps, DishName, HeartButton, LinePrice, quantityInCart } from './dishParts';
import { QuantityControl, Section } from './ui';

export default function FavoritesSection({ cartItems, onSelectDish, onSetDishQuantity, wishlistIds, onToggleWishlist }: DishListProps) {
  const { state, editing } = useCustomization();
  const favorites = favoriteDishes(state.dishes, state.sectionHeaders.favorites?.dishIds);
  if (favorites.length === 0 && !editing) return null;

  return (
    <Section id="favoritos" copyKey="favorites">
      <div className="-mx-4 px-4 sm:mx-0 sm:px-0 flex sm:grid sm:grid-cols-3 gap-4 lg:gap-6 overflow-x-auto no-scrollbar snap-x">
        {favorites.map((dish) => (
          <article key={dish.id} className="w-[78%] sm:w-auto shrink-0 snap-center bg-white border border-line rounded-2xl overflow-hidden flex flex-col">
            <div className="relative">
              <DishPagePhoto dish={dish} className="w-full aspect-[4/3]" />
              <HeartButton dish={dish} saved={wishlistIds.includes(dish.id)} onToggle={onToggleWishlist} className="absolute top-2 right-2 bg-white" />
            </div>
            <div className="p-4 sm:p-5 flex flex-col flex-1">
              <h3 className="font-sans text-lg font-bold leading-snug">
                <DishName dish={dish} onSelect={onSelectDish} />
              </h3>
              <DishDescription dish={dish} className="mt-1 mb-4 text-sm leading-relaxed text-muted line-clamp-2" />
              <div className="mt-auto flex items-center justify-between gap-3">
                <LinePrice dish={dish} quantity={quantityInCart(cartItems, dish)} />
                <QuantityControl name={dishShortName(dish)} quantity={quantityInCart(cartItems, dish)} onChange={(q) => onSetDishQuantity(dish, q)} />
              </div>
            </div>
          </article>
        ))}
      </div>
    </Section>
  );
}
