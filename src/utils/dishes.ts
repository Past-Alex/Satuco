import { DISHES } from '../data/restaurantData';
import { Dish } from '../types/restaurant';

/** Short name for lists. The built-in one only applies while the dish keeps its original name. */
export function dishShortName(dish: Dish): string {
  if (dish.shortName?.trim()) return dish.shortName.trim();
  const original = DISHES.find((d) => d.id === dish.id && d.name === dish.name);
  return original?.shortName || dish.name;
}

/** Photo of the dish, unless an earlier dish already uses the same one. */
export function dishPhoto(dish: Dish, dishes: Dish[]): string | undefined {
  if (!dish.image) return undefined;
  const firstWithPhoto = dishes.find((d) => d.image === dish.image);
  return !firstWithPhoto || firstWithPhoto.id === dish.id ? dish.image : undefined;
}

/** The three dishes shown first: those the owner chose, or the highlighted ones, better with photo. */
export function favoriteDishes(dishes: Dish[], chosenIds: string[] = []): Dish[] {
  const chosen = chosenIds.map((id) => dishes.find((d) => d.id === id)).filter((d): d is Dish => Boolean(d));
  if (chosen.length > 0) return chosen.slice(0, 3);
  const highlighted = dishes.filter((d) => d.isBestseller || d.isChefSpecial);
  return [...(highlighted.length >= 3 ? highlighted : dishes)]
    .sort((a, b) => Number(Boolean(dishPhoto(b, dishes))) - Number(Boolean(dishPhoto(a, dishes))))
    .slice(0, 3);
}
