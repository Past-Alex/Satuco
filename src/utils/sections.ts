import { CustomSection, CustomSectionLayout, SectionHeaderCopy, SectionOrderItem } from '../types/restaurant';

const section = (id: string, name: string, description: string, enabled = false): SectionOrderItem => ({
  id,
  name,
  description,
  enabled,
  type: 'standard',
});

export const DEFAULT_SECTIONS_ORDER: SectionOrderItem[] = [
  section('hero', 'Portada', 'Foto grande, título y botón para pedir', true),
  section('menu', 'Carta', 'Todas las empanadas y salsas, por unidad', true),
  section('boxBuilder', 'Cofres', 'Cajas de varias unidades para armar o pedir surtidas', true),
  section('favorites', 'Las favoritas', 'Tres empanadas destacadas', true),
  section('craftStory', 'Nuestra historia', 'Quiénes son y cómo hacen las empanadas', true),
  section('locationMap', 'Locales', 'Direcciones, horarios y mapa', true),
  section('promos', 'Promociones', 'Ofertas y cupones activos'),
  section('sauces', 'Salsas', 'Las salsas por separado (también están en la carta)'),
  section('reviews', 'Opiniones', 'Reseñas de clientes'),
  section('faq', 'Preguntas frecuentes', 'Dudas sobre envíos, horneado y pagos'),
  section('tracking', 'Consulta de pedido', 'El cliente pregunta por su pedido en WhatsApp'),
  section('photoGallery', 'Galería de fotos', 'Fotos de productos, cocina y eventos'),
  section('catering', 'Eventos', 'Formulario para pedidos grandes'),
  section('bakingGuide', 'Cómo hornear en casa', 'Temperaturas y tiempos'),
  section('paymentGatewaySection', 'Formas de pago', 'Medios de pago aceptados'),
];

// Decorative sections that no longer exist
const RETIRED = ['crossSection', 'workshop', 'marqueeTicker'];

/** Brings a saved list up to date, keeping the owner's order and visibility. */
export function normalizeSections(saved: unknown): SectionOrderItem[] {
  if (!Array.isArray(saved)) return DEFAULT_SECTIONS_ORDER;
  const known = new Map(DEFAULT_SECTIONS_ORDER.map((s) => [s.id, s]));
  const kept = (saved as SectionOrderItem[])
    .filter((s) => s && typeof s.id === 'string' && !RETIRED.includes(s.id))
    .map((s) => {
      const current = known.get(s.id);
      return current ? { ...s, name: current.name, description: current.description } : s;
    });
  if (!kept.some((s) => s.enabled)) return DEFAULT_SECTIONS_ORDER;
  // The favourites used to be the top of the menu
  const menu = kept.findIndex((s) => s.id === 'menu');
  if (menu >= 0 && !kept.some((s) => s.id === 'favorites')) {
    kept.splice(menu, 0, { ...known.get('favorites')!, enabled: kept[menu].enabled });
  }
  const missing = DEFAULT_SECTIONS_ORDER.filter((s) => !kept.some((k) => k.id === s.id)).map((s) => ({ ...s, enabled: false }));
  return [...kept, ...missing];
}

/** Designs offered for the owner's own sections */
export const SECTION_MODELS: { layout: CustomSectionLayout; name: string; description: string }[] = [
  { layout: 'feature_split', name: 'Foto con texto', description: 'Una foto grande y un texto al lado' },
  { layout: 'banner_cta', name: 'Banner', description: 'Un aviso destacado con un botón' },
  { layout: 'grid_cards', name: 'Tres ventajas', description: 'Tres recuadros con título y texto' },
  { layout: 'text_quote', name: 'Cita', description: 'Una frase grande y quién la dijo' },
  { layout: 'image_showcase', name: 'Galería', description: 'Varias fotos juntas' },
];

/** Name of a section for the owner. */
export function sectionTitle(section: SectionOrderItem, customSections: CustomSection[]): string {
  const custom = customSections.find((s) => s.id === section.id);
  if (!custom) return section.name;
  return custom.title.trim() || SECTION_MODELS.find((model) => model.layout === custom.layout)?.name || section.name;
}

/** Swaps a section with the next one customers can see, skipping the hidden ones. */
export function moveSectionInOrder(order: SectionOrderItem[], id: string, direction: 'up' | 'down'): SectionOrderItem[] {
  const visible = order.filter((s) => s.enabled);
  const position = visible.findIndex((s) => s.id === id);
  const neighbour = visible[position + (direction === 'up' ? -1 : 1)];
  if (position < 0 || !neighbour) return order;
  const rest = order.filter((s) => s.id !== id);
  const target = rest.findIndex((s) => s.id === neighbour.id) + (direction === 'up' ? 0 : 1);
  return [...rest.slice(0, target), visible[position], ...rest.slice(target)];
}

/** Shows a section right after another one, or first when `afterId` is null. */
export function insertSectionInOrder(order: SectionOrderItem[], item: SectionOrderItem, afterId: string | null): SectionOrderItem[] {
  const rest = order.filter((s) => s.id !== item.id);
  const target = afterId === null ? 0 : rest.findIndex((s) => s.id === afterId) + 1;
  return [...rest.slice(0, target), { ...item, enabled: true }, ...rest.slice(target)];
}

const copy = (title: string, description = ''): SectionHeaderCopy => ({ badge: '', title, description });

export const DEFAULT_SECTION_HEADERS: Record<string, SectionHeaderCopy> = {
  favorites: copy('Las favoritas'),
  menu: copy('La carta'),
  boxBuilder: copy('Cofres para compartir', 'Elige el tamaño y los sabores. Las salsas van incluidas.'),
  craftStory: copy(
    'De nuestra tierra, a tu mesa',
    'Satuco nace como un homenaje a la cocina del Ecuador. Usamos mantequilla de hacienda andina, quesos de hoja frescos, mariscos de Esmeraldas y cacao fino de aroma.\n\nCada empanada se amasa en nuestro obrador, se cierra a mano con su repulgue y se hornea al momento.'
  ),
  locationMap: copy('Nuestros locales', 'Ven a comer o retira tu pedido.'),
  promos: copy('Promociones', 'Toca un cupón para usarlo en tu pedido.'),
  sauces: copy('Salsas', 'Hechas cada mañana con tomate de árbol, maní tostado, hierbas andinas y limón.'),
  reviews: copy('Opiniones', 'Lo que dicen quienes ya nos probaron.'),
  faq: copy('Preguntas frecuentes'),
  tracking: copy('Consulta tu pedido', 'Escribe tu número de pedido y te contamos por WhatsApp cómo va.'),
  photoGallery: copy('Galería', 'Nuestra cocina, los productos y los eventos.'),
  catering: copy('Eventos y pedidos grandes', 'Cuéntanos cuántos son y te preparamos una propuesta.'),
  bakingGuide: copy('Cómo hornear en casa', 'Para que queden crujientes, como recién hechas.'),
  paymentGatewaySection: copy('Formas de pago', 'Paga con Deuna!, por transferencia o al recibir tu pedido.'),
};

// Built-in texts of the previous design. They were saved with every store, even if nobody wrote them.
const OLD_TEXTS = new Set([
  'Nuestros favoritos',
  'Descubre nuestras empanadas horneadas al momento con hojaldre artesanal e ingredientes seleccionados de los Andes y la Costa.',
  'Momentos para disfrutar y ahorrar',
  'Activa cualquiera de nuestros cupones promocionales en 1 clic o personaliza tu cofre con descuento automático.',
  'Armador de Cajas & Cofres a Medida',
  'Cada cofre incluye nuestras salsas artesanales y se entrega recién horneado o listo para hornear en casa.',
  'Ajíes de Piedra & Emulsiones de la Casa',
  'Elaboradas cada mañana con tomate de árbol asado, maní tostado de Chone, hierbas andinas y limón sutil.',
  'Nuestro Obrador, Eventos & Boutiques',
  'Conoce de cerca nuestro hojaldre artesanal, cofres de degustación y sucursales.',
  'De nuestra tierra, a tu mesa.',
  'Elaboramos cada pieza a mano respetando los tiempos del hojaldre y la cocción lenta de nuestros guisos tradicionales.',
]);

/** Section titles and texts: what the owner wrote, or the current built-in text. */
export function normalizeHeaders(saved: unknown): Record<string, SectionHeaderCopy> {
  const headers = { ...DEFAULT_SECTION_HEADERS };
  if (!saved || typeof saved !== 'object') return headers;
  for (const [id, header] of Object.entries(saved as Record<string, SectionHeaderCopy>)) {
    if (!header) continue;
    const current = DEFAULT_SECTION_HEADERS[id] ?? copy('');
    headers[id] = {
      ...header,
      title: OLD_TEXTS.has(header.title) ? current.title : header.title ?? current.title,
      description: OLD_TEXTS.has(header.description) ? current.description : header.description ?? current.description,
    };
  }
  return headers;
}
