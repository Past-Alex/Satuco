import { BoxPackOrderItem, CartItem, Dish, DeliveryOrder, EmpanadaPack, SauceItem } from '../types/restaurant';

/** What was bought last time. Only products: no name, phone, address or prices. */
export interface SavedOrder {
  dishes: { id: string; quantity: number; bakingStyle?: CartItem['bakingStyle']; notes?: string }[];
  packs: {
    id: string;
    empanadas: { id: string; quantity: number }[];
    sauces: { id: string; quantity: number }[];
    bakingStyle: BoxPackOrderItem['bakingStyle'];
  }[];
  sauces: { id: string; quantity: number }[];
}

export interface RestoredCart {
  items: CartItem[];
  packItems: BoxPackOrderItem[];
  sauceItems: { sauce: SauceItem; quantity: number }[];
  /** Something is no longer sold */
  incomplete: boolean;
}

const STORAGE_KEY = 'satuco_repeat_order';

export function summarizeOrder(order: Pick<DeliveryOrder, 'items' | 'packItems' | 'sauceItems'>): SavedOrder {
  return {
    dishes: order.items.map(({ dish, quantity, bakingStyle, notes }) => ({ id: dish.id, quantity, bakingStyle, notes })),
    packs: (order.packItems ?? []).map((box) => ({
      id: box.pack.id,
      empanadas: box.empanadas.map((e) => ({ id: e.dish.id, quantity: e.quantity })),
      sauces: box.sauces.map((s) => ({ id: s.sauce.id, quantity: s.quantity })),
      bakingStyle: box.bakingStyle,
    })),
    sauces: (order.sauceItems ?? []).map((s) => ({ id: s.sauce.id, quantity: s.quantity })),
  };
}

/** Rebuilds the cart with today's products and prices, leaving out what is no longer sold. */
export function restoreOrder(
  saved: SavedOrder,
  catalog: { dishes: Dish[]; packs: EmpanadaPack[]; sauces: SauceItem[] }
): RestoredCart {
  const dishOf = (id: string) => catalog.dishes.find((d) => d.id === id);
  const sauceOf = (id: string) => catalog.sauces.find((s) => s.id === id);

  const items = saved.dishes.flatMap(({ id, ...line }) => {
    const dish = dishOf(id);
    return dish ? [{ ...line, dish }] : [];
  });
  const sauceItems = saved.sauces.flatMap(({ id, quantity }) => {
    const sauce = sauceOf(id);
    return sauce ? [{ sauce, quantity }] : [];
  });
  const packItems = saved.packs.flatMap((box) => {
    const pack = catalog.packs.find((p) => p.id === box.id);
    if (!pack) return [];
    const empanadas = box.empanadas.flatMap(({ id, quantity }) => {
      const dish = dishOf(id);
      return dish ? [{ dish, quantity }] : [];
    });
    const sauces = box.sauces.flatMap(({ id, quantity }) => {
      const sauce = sauceOf(id);
      return sauce ? [{ sauce, quantity }] : [];
    });
    // A box with flavours missing would be charged in full
    const count = empanadas.reduce((sum, e) => sum + e.quantity, 0);
    const sauceCount = sauces.reduce((sum, s) => sum + s.quantity, 0);
    if (count !== pack.empanadasCount || sauces.length !== box.sauces.length || sauceCount > pack.saucesCount) return [];
    return [{ pack, empanadas, sauces, bakingStyle: box.bakingStyle, totalPrice: pack.price }];
  });

  return {
    items,
    packItems,
    sauceItems,
    incomplete:
      items.length < saved.dishes.length || packItems.length < saved.packs.length || sauceItems.length < saved.sauces.length,
  };
}

const isLine = (line: unknown): line is { id: string; quantity: number } => {
  const { id, quantity } = (line ?? {}) as { id?: unknown; quantity?: unknown };
  return typeof id === 'string' && Number.isInteger(quantity) && (quantity as number) > 0;
};

/** Reads stored text; anything unexpected counts as no order. */
export function parseSavedOrder(text: string | null): SavedOrder | null {
  try {
    const saved = JSON.parse(text ?? 'null') as SavedOrder | null;
    const valid =
      saved &&
      [saved.dishes, saved.packs, saved.sauces].every(Array.isArray) &&
      saved.dishes.every(isLine) &&
      saved.sauces.every(isLine) &&
      saved.packs.every(
        (box) => typeof box?.id === 'string' && [box.empanadas, box.sauces].every((list) => Array.isArray(list) && list.every(isLine))
      );
    return valid ? saved : null;
  } catch {
    return null;
  }
}

export function loadSavedOrder(): SavedOrder | null {
  try {
    return parseSavedOrder(localStorage.getItem(STORAGE_KEY));
  } catch {
    return null;
  }
}

/** Without storage the shortcut is simply not offered. */
export function storeSavedOrder(saved: SavedOrder | null): void {
  try {
    if (saved) localStorage.setItem(STORAGE_KEY, JSON.stringify(saved));
    else localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Private browsing
  }
}
