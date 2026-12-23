import { useCustomization } from '../context/CustomizationContext';
import { favoriteDishes } from '../utils/dishes';
import { DishListProps } from './dishParts';
import { StoreCard } from './StoreCard';
import { Section } from './ui';

export default function FavoritesSection(props: DishListProps) {
  const { state, editing } = useCustomization();
  const favorites = favoriteDishes(state.dishes, state.sectionHeaders.favorites?.dishIds);
  if (favorites.length === 0 && !editing) return null;

  return (
    <Section id="favoritos" copyKey="favorites">
      <div className="flex md:grid md:grid-cols-3 gap-4 lg:gap-6 overflow-x-auto no-scrollbar snap-x">
        {favorites.map((dish) => (
          <div key={dish.id} className="w-[min(85%,19rem)] md:w-auto shrink-0 snap-start">
            <StoreCard dish={dish} {...props} />
          </div>
        ))}
      </div>
    </Section>
  );
}
