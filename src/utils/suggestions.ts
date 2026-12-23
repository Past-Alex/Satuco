import { CartItem, Dish, SauceItem } from '../types/restaurant';

export type Suggestion = { kind: 'dish'; item: Dish } | { kind: 'sauce'; item: SauceItem };

interface SuggestionInput {
  items: CartItem[];
  sauceItems: { sauce: SauceItem; quantity: number }[];
  sauces: SauceItem[];
  /** Dishes worth recommending, best first */
  dishes: Dish[];
  /** What is left for free delivery; 0 when it does not apply */
  missingForFreeDelivery: number;
}

const MAX_SUGGESTIONS = 3;
const MAX_SAUCES = 2;

const longWords = (text: string) => text.toLowerCase().split(/[^\p{L}]+/u).filter((word) => word.length > 3);

/** Products to offer in the cart: matching sauces and favourites, first those that complete the free delivery. */
export function suggestForCart({ items, sauceItems, sauces, dishes, missingForFreeDelivery }: SuggestionInput): Suggestion[] {
  // Pairings are written by hand, usually shorter than the name of the sauce
  const pairings = items.map(({ dish }) => longWords(dish.pairingSauce ?? '')).filter((words) => words.length > 0);
  const isPaired = (sauce: SauceItem) => {
    const name = longWords(sauce.name);
    return pairings.some((words) => words.every((word) => name.includes(word)));
  };

  const freeSauces = sauces
    .filter((sauce) => sauce.price > 0 && !sauceItems.some((s) => s.sauce.id === sauce.id))
    .sort((a, b) => Number(isPaired(b)) - Number(isPaired(a)))
    .slice(0, MAX_SAUCES);
  const freeDishes = dishes.filter((dish) => dish.price > 0 && !items.some((i) => i.dish.id === dish.id));

  const offers: Suggestion[] = [
    ...freeSauces.map((item) => ({ kind: 'sauce' as const, item })),
    ...freeDishes.slice(0, MAX_SUGGESTIONS - freeSauces.length).map((item) => ({ kind: 'dish' as const, item })),
  ];
  return offers.sort((a, b) => Number(completesFreeDelivery(b, missingForFreeDelivery)) - Number(completesFreeDelivery(a, missingForFreeDelivery)));
}

export const completesFreeDelivery = ({ item }: Suggestion, missing: number) => missing > 0 && item.price >= missing;
