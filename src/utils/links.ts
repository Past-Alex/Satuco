/** Menu entries and the page section each one needs to be visible */
export const SECTION_LINKS = [
  { label: 'Carta', anchor: 'sabores', section: 'menu' },
  { label: 'Cofres', anchor: 'packs', section: 'boxBuilder' },
  { label: 'Historia', anchor: 'historia', section: 'craftStory' },
  { label: 'Locales', anchor: 'ubicacion', section: 'locationMap' },
];

const ANCHORS: Record<string, string> = {
  hero: 'inicio',
  favorites: 'favoritos',
  menu: 'sabores',
  boxBuilder: 'packs',
  craftStory: 'historia',
  locationMap: 'ubicacion',
  promos: 'promos',
  sauces: 'salsas',
  reviews: 'opiniones',
  faq: 'faq',
  tracking: 'seguimiento',
  photoGallery: 'galeria-visual',
  catering: 'eventos',
  bakingGuide: 'guia-horno',
  paymentGatewaySection: 'pasarela-pagos',
};

/** Where a link to a section points; sections made by the owner use their own id. */
export const sectionAnchor = (sectionId: string) => `#${ANCHORS[sectionId] ?? sectionId}`;
