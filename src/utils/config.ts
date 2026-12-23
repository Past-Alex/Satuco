import type { AppCustomizationState } from '../data/defaultConfig';

/** Applies a change to every text inside a configuration, at any depth. */
export function mapStrings<T>(value: T, change: (text: string) => string): T {
  if (typeof value === 'string') return change(value) as T;
  if (Array.isArray(value)) return value.map((item) => mapStrings(item, change)) as T;
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, mapStrings(item, change)])) as T;
  }
  return value;
}

export function collectStrings(value: unknown, matches: (text: string) => boolean): Set<string> {
  const found = new Set<string>();
  mapStrings(value, (text) => {
    if (matches(text)) found.add(text);
    return text;
  });
  return found;
}

const luminance = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const channel = parseInt(hex.slice(i, i + 2), 16) / 255;
    return channel <= 0.03928 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

/** The dark text of the buttons must stay readable over the brand colour. */
export function isReadableBrand(hex: string): boolean {
  if (!/^#[0-9a-f]{6}$/i.test(hex)) return false;
  return (luminance(hex) + 0.05) / (luminance('#1C1712') + 0.05) >= 4.5;
}

/** Links typed by the owner: page anchors, web, mail or phone. Anything else goes to the menu. */
export function safeLink(link?: string): string {
  const value = link?.trim() ?? '';
  return /^(#|https?:\/\/|mailto:|tel:)/i.test(value) ? value : '#sabores';
}

/** What must be fixed before customers can see the changes. */
export function findProblems(config: AppCustomizationState): string[] {
  const problems: string[] = [];
  const label = (name: string | undefined, kind: string) => (name?.trim() ? `"${name.trim()}"` : `Hay ${kind} sin nombre`);
  const check = (items: { name: string; price: number }[], kind: string) =>
    items.forEach((item) => {
      if (!item.name?.trim()) problems.push(`${label('', kind)}.`);
      else if (!(item.price > 0)) problems.push(`${label(item.name, kind)} no tiene precio.`);
    });

  check(config.dishes, 'una empanada');
  check(config.packs, 'un cofre');
  check(config.sauces, 'una salsa');
  config.packs.forEach((pack) => {
    if (!(pack.empanadasCount >= 1)) problems.push(`${label(pack.name, 'un cofre')} no indica cuántas empanadas trae.`);
  });

  const codes = config.coupons.map((coupon) => coupon.code.trim().toUpperCase());
  if (codes.some((code) => !code)) problems.push('Hay un cupón sin código.');
  codes.forEach((code, i) => {
    if (code && codes.indexOf(code) !== i) problems.push(`El cupón ${code} está repetido.`);
  });
  const visible = new Set(config.sectionsOrder.filter((section) => section.enabled).map((section) => section.id));
  if (visible.has('promos')) {
    config.promoCards.filter((promo) => promo.enabled !== false).forEach((promo) => {
      const target = (promo.actionTarget || promo.codeOrPrice).toUpperCase();
      if (promo.actionType === 'coupon' && !config.coupons.some((coupon) => coupon.active && coupon.code.toUpperCase() === target)) {
        problems.push(`La promoción ${label(promo.title, 'una promoción')} usa un cupón que no existe o está desactivado.`);
      }
      if (promo.actionType === 'pack' && !config.packs.some((pack) => pack.id === promo.actionTarget)) {
        problems.push(`La promoción ${label(promo.title, 'una promoción')} usa un cofre que ya no existe.`);
      }
    });
  }
  config.customSections.filter((section) => visible.has(section.id)).forEach((section) => {
    const cards = section.cards?.some((card) => card.title.trim() || card.description.trim());
    if (!section.title.trim() && !section.description.trim() && !section.image && !section.galleryImages?.length && !cards) {
      problems.push('Hay una sección nueva vacía. Escribe algo en ella o quítala.');
    }
  });
  if (config.restaurantInfo.whatsapp.replace(/\D/g, '').length < 9) problems.push('Falta un número de WhatsApp válido.');
  return problems;
}

/** Same content, whatever the order of the fields (Firestore returns them sorted). */
export function sameConfig(a: unknown, b: unknown): boolean {
  if (a === b) return true;
  if (!a || !b || typeof a !== 'object' || typeof b !== 'object' || Array.isArray(a) !== Array.isArray(b)) return false;
  const left = a as Record<string, unknown>;
  const right = b as Record<string, unknown>;
  return [...new Set([...Object.keys(left), ...Object.keys(right)])].every((key) => sameConfig(left[key], right[key]));
}

/** Applies a change to one item of a list. */
export function changeById<T extends { id: string }>(list: T[], id: string, change: Partial<T>): T[] {
  return list.map((item) => (item.id === id ? { ...item, ...change } : item));
}

export function changeAt<T>(list: T[], index: number, change: Partial<T>): T[] {
  return list.map((item, i) => (i === index ? { ...item, ...change } : item));
}
