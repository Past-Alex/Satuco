import {
  BoxPackOrderItem,
  Dish,
  EmpanadaPack,
  PricingAndPercentagesConfig,
  SauceItem,
} from '../types/restaurant';

type VolumeRules = Pick<PricingAndPercentagesConfig, 'qty3DiscountPercent' | 'qty6DiscountPercent'>;

/** Discount for buying several units of the same empanada (same cart line). */
export function volumeDiscountPercent(quantity: number, rules: VolumeRules): number {
  if (quantity >= 6) return rules.qty6DiscountPercent ?? 12;
  if (quantity >= 3) return rules.qty3DiscountPercent ?? 6;
  return 0;
}

/** Price of a cart line. The catalog, the cart and the order must all use this. */
export function dishLineTotal(dish: Dish, quantity: number, rules: VolumeRules): number {
  const factor = 1 - volumeDiscountPercent(quantity, rules) / 100;
  return +(dish.price * quantity * factor).toFixed(2);
}

/** Picks `count` units going around the list, grouped by product. */
function spread<T extends { id: string }>(list: T[], count: number): { item: T; quantity: number }[] {
  if (list.length === 0) return [];
  return list
    .map((item, i) => ({
      item,
      quantity: Math.floor(count / list.length) + (i < count % list.length ? 1 : 0),
    }))
    .filter((entry) => entry.quantity > 0);
}

/** Box with an assorted selection, always with every empanada and sauce it promises. */
export function buildAssortedBox(pack: EmpanadaPack, dishes: Dish[], sauces: SauceItem[]): BoxPackOrderItem {
  return {
    pack,
    empanadas: spread(dishes, pack.empanadasCount).map(({ item, quantity }) => ({ dish: item, quantity })),
    sauces: spread(sauces, pack.saucesCount).map(({ item, quantity }) => ({ sauce: item, quantity })),
    bakingStyle: 'horneadas_calientes',
    totalPrice: pack.price,
  };
}
