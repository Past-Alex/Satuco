import {
  RESTAURANT_INFO as DEFAULT_RESTAURANT_INFO,
  DISHES as DEFAULT_DISHES,
  EMPANADA_PACKS as DEFAULT_PACKS,
  SAUCES as DEFAULT_SAUCES,
  TESTIMONIALS as DEFAULT_TESTIMONIALS,
} from '../data/restaurantData';
import { DEFAULT_SECTIONS_ORDER, DEFAULT_SECTION_HEADERS, normalizeHeaders, normalizeSections } from '../utils/sections';
import {
  Dish,
  EmpanadaPack,
  SauceItem,
  Testimonial,
  CustomSection,
  SectionOrderItem,
  BranchLocation,
  GalleryItem,
  PricingAndPercentagesConfig,
  PromoCardItem,
  CouponRuleItem,
  SectionHeaderCopy,
} from '../types/restaurant';

export interface FaqItem {
  q: string;
  a: string;
}

export interface CraftSecretItem {
  title: string;
  desc: string;
  image?: string;
}

export interface ThemeConfig {
  primaryColor: string;
  primaryHoverColor: string;
  textHeadingColor: string;
  bodyBgColor: string;
  cardBgColor: string;
  accentGoldColor: string;
  footerBgColor: string;
  activePreset: string;
  /** Main colour chosen by the owner; the brand yellow when empty */
  brandColor?: string;
}

export interface HeroConfig {
  badgeText: string;
  ratingText: string;
  headlinePre: string;
  headlineHighlight: string;
  description: string;
  deliveryTimeEstimate: string;
  bannerImage?: string;
}

export interface RestaurantInfoConfig {
  name: string;
  fullName: string;
  subtitle: string;
  tagline: string;
  address: string;
  phone: string;
  whatsapp: string;
  email: string;
  instagram: string;
  scheduleContinuous: string;
  announcementText: string;
  couponCode: string;
  couponDiscountPercent: number;
  freeShippingThreshold: number;
  /** Where orders are delivered, as the owner writes it; empty to not mention it */
  deliveryZones: string;
}

export interface OvenConfig {
  enabled: boolean;
  temperature: number;
  initialBatch: number;
  intervalMinutes: number;
}

export interface DeunaConfig {
  merchantName: string;
  ruc: string;
  deunaPhone: string;
  deunaAlias: string;
  bankName: string;
  accountType: string;
  accountNumber: string;
  secondaryBankName: string;
  secondaryAccountNumber: string;
  customQrImageUrl?: string;
  paymentInstructions: string;
  /** Online payments need their keys on the server, so they start off */
  cardEnabled?: boolean;
  paypalEnabled?: boolean;
  /** On unless turned off */
  deunaEnabled?: boolean;
  transferEnabled?: boolean;
  cashEnabled?: boolean;
}

export const DEFAULT_PRICING_RULES: PricingAndPercentagesConfig = {
  taxPercent: 15,
  taxIncludedInPrices: true,
  pickupDiscountPercent: 5,
  deliveryFee: 2.5,
  freeShippingThreshold: 20,
  packagingFee: 0,
  qty3DiscountPercent: 6,
  qty6DiscountPercent: 12,
  packDefaultSavingPercent: 15,
  strikethroughMarkupPercent: 12,
  tipPercentages: [0, 5, 10, 15],
};

export const DEFAULT_PROMO_CARDS: PromoCardItem[] = [
  {
    id: 'promo-1',
    badge: 'Cortesía de Bienvenida',
    discountBadge: '10% DTO',
    title: 'Privilegio de Primer Pedido',
    description: 'Disfrute de un 10% de cortesía en su primer cofre de degustación o selección de autor en Ecuador.',
    codeOrPrice: 'SATUCO10',
    ctaText: 'Activar Cupón',
    actionType: 'coupon',
    actionTarget: 'SATUCO10',
    styleVariant: 'primary',
    enabled: true,
  },
  {
    id: 'promo-2',
    badge: 'Cofre Insignia',
    discountBadge: '-18% Selección',
    title: 'Cofre Familiar (12 Piezas + 4 Ajíes)',
    description: 'La selección más alabada de Quito, Cumbayá y Samborondón, presentada en estuche térmico satinado.',
    codeOrPrice: '$49.00 USD',
    originalPriceText: '$59.80',
    ctaText: 'Personalizar Cofre',
    actionType: 'pack',
    actionTarget: 'pack-12',
    styleVariant: 'white',
    enabled: true,
  },
  {
    id: 'promo-3',
    badge: 'Envío de Cortesía',
    discountBadge: 'Siempre Activo',
    title: 'Servicio Gratuito desde $20 USD',
    description: 'Cofres entregados a temperatura precisa mediante servicio de transporte térmico protegido o -5% en retiro Pick-Up.',
    codeOrPrice: 'Tiempo: 30-40 min',
    ctaText: 'Ver Catálogo',
    actionType: 'link',
    actionTarget: '#catalogo',
    styleVariant: 'cream',
    enabled: true,
  },
];

export const DEFAULT_COUPONS: CouponRuleItem[] = [
  {
    id: 'coup-1',
    code: 'SATUCO10',
    discountPercent: 10,
    minOrderAmount: 0,
    description: '10% de descuento de bienvenida en toda la carta',
    active: true,
  },
  {
    id: 'coup-2',
    code: 'DEUNA15',
    discountPercent: 15,
    minOrderAmount: 25,
    description: '15% de descuento pagando con Deuna! en compras desde $25 USD',
    active: true,
  },
  {
    id: 'coup-3',
    code: 'FAMILIA20',
    discountPercent: 20,
    minOrderAmount: 45,
    description: '20% de descuento en pedidos familiares superiores a $45 USD',
    active: true,
  },
];

export { DEFAULT_SECTIONS_ORDER, DEFAULT_SECTION_HEADERS };

export const DEFAULT_GALLERY_ITEMS: GalleryItem[] = [
  {
    id: 'gal-1',
    title: 'Horno de Piedra Volcánica Andina a 240°C',
    category: 'obrador',
    subtitle: 'Tandas recién horneadas cada 30 minutos',
    description: 'Nuestro obrador central en Quito hornea cada pieza sobre piedra volcánica para sellar los jugos del relleno y lograr un hojaldre dorado de 72 capas.',
    badge: 'Obrador en Vivo',
    ctaText: 'Pedir de la Próxima Hornada',
    ctaLink: '#catalogo',
    featuredWide: true,
  },
  {
    id: 'gal-2',
    title: 'Cofres Térmicos de Degustación & Regalo',
    category: 'productos',
    subtitle: 'Presentación de lujo con ahorro de hasta 18%',
    description: 'Estuches rígidos con micro-ventilación térmica que conservan el crujido intacto hasta tu mesa en Quito, Cumbayá y Samborondón.',
    badge: 'Cofres Ahorro',
    ctaText: 'Armar Mi Cofre',
    ctaLink: '#armar-caja',
    featuredWide: false,
  },
  {
    id: 'gal-3',
    title: 'Rellenos Patrimoniales de 8 Horas en Paila',
    category: 'productos',
    subtitle: 'Lomo Fino Andino, Seco Lojano y Encocado Esmeraldeño',
    description: 'Cortes nobles cocinados a fuego lento con especias de la Sierra y la Costa, envueltos en masa laminada con mantequilla de Machachi.',
    badge: 'Alta Gastronomía',
    ctaText: 'Ver los 12 Sabores',
    ctaLink: '#catalogo',
    featuredWide: false,
  },
  {
    id: 'gal-4',
    title: 'Ingredientes 100% Ecuatorianos de Origen',
    category: 'obrador',
    subtitle: 'Mantequilla de Machachi, Queso de Cayambe y Cacao Arriba',
    description: 'Seleccionamos directamente de haciendas locales cada ingrediente: choclo tierno del Valle de Los Chillos, maní de Chone y cacao fino de aroma.',
    badge: 'Trazabilidad Local',
    ctaText: 'Conocer Pilares',
    ctaLink: '#historia',
    featuredWide: false,
  },
  {
    id: 'gal-5',
    title: 'Mesas de Degustación & Eventos Corporativos',
    category: 'eventos',
    subtitle: 'Catering de autor para empresas, bodas y embajadas',
    description: 'Montajes gastronómicos completos con empanadas calientes, ajíes en piedra volcánica y facturación electrónica SRI inmediata.',
    badge: 'Catering VIP',
    ctaText: 'Cotizar Evento',
    ctaLink: '#catering',
    featuredWide: false,
  },
  {
    id: 'gal-6',
    title: 'Nuestras Boutiques en Quito, Cumbayá y Samborondón',
    category: 'sucursales',
    subtitle: 'Salones de degustación y retiro Pick-Up con 5% de descuento',
    description: 'Visítanos en Av. República del Salvador (La Carolina), Parque de Cumbayá o Plaza Lagos (Samborondón) para disfrutar recién salidas del horno.',
    badge: '3 Sucursales en Ecuador',
    ctaText: 'Ver Mapas y Horarios',
    ctaLink: '#ubicacion',
    featuredWide: true,
  },
];

export const DEFAULT_BRANCHES: BranchLocation[] = [
  {
    id: 'branch-carolina',
    name: 'Casa Matriz La Carolina (Quito)',
    badge: 'Casa Matriz & Salón Gastronómico',
    tagline: 'Obrador central con horno de piedra volcánica a la vista, salón de degustación y cofres de regalo',
    address: 'Av. República del Salvador N36-84 y Naciones Unidas, La Carolina, Quito, Ecuador',
    phone: '+593 2 245 8800',
    schedule: 'Almuerzos: 12:30 - 16:30 · Tardes & Cenas: 17:00 - 22:45 (Martes a Domingo)',
    metro: 'Metro de Quito: Estación La Carolina / Parada Ecovía Naciones Unidas · 3 min a pie',
    parking: 'Parqueadero Privado Subterráneo SATUCO & Servicio de Valet',
    isMain: true,
  },
  {
    id: 'branch-cumbaya',
    name: 'Atelier Cumbayá (Valle de Quito)',
    badge: 'Obrador a la Vista & Terraza del Valle',
    tagline: 'Horno continuo artesanal, terraza ajardinada, recogida exprés en cofre térmico y café de altura de Loja',
    address: 'Av. Pampite y Chimborazo, Paseo San Francisco / Parque Central, Cumbayá, Quito, Ecuador',
    phone: '+593 2 289 5510',
    schedule: 'Horario Ininterrumpido: 12:00 - 23:00 (Martes a Domingo)',
    metro: 'Acceso directo por Vía Interoceánica / Ruta Viva · Frente a Plaza Cumbayá',
    parking: 'Parqueadero privado exclusivo para clientes',
    isMain: false,
  },
  {
    id: 'branch-samborondon',
    name: 'Boutique Samborondón (Guayaquil)',
    badge: 'Boutique Gourmet & Pick-Up Express',
    tagline: 'Salón climatizado, maridaje de autor y despacho express en cofres térmicos para La Puntilla y Samborondón',
    address: 'Av. Samborondón Km 2.5, Plaza Lagos Town Center, Samborondón, Guayas, Ecuador',
    phone: '+593 4 283 9920',
    schedule: '12:00 - 23:30 (Ininterrumpido con servicio de terraza frente al lago)',
    metro: 'Corredor Vial Samborondón / Puente de la Unidad Nacional',
    parking: 'Parqueadero Plaza Lagos con validación de ticket',
    isMain: false,
  },
];

export interface AppCustomizationState {
  restaurantInfo: RestaurantInfoConfig;
  pricingRules: PricingAndPercentagesConfig;
  promoCards: PromoCardItem[];
  coupons: CouponRuleItem[];
  sectionHeaders: Record<string, SectionHeaderCopy>;
  hero: HeroConfig;
  theme: ThemeConfig;
  dishes: Dish[];
  packs: EmpanadaPack[];
  sauces: SauceItem[];
  faqs: FaqItem[];
  craftSecrets: CraftSecretItem[];
  testimonials: Testimonial[];
  oven: OvenConfig;
  deunaConfig: DeunaConfig;
  sectionsOrder: SectionOrderItem[];
  customSections: CustomSection[];
  branches: BranchLocation[];
  galleryItems: GalleryItem[];
}

const DEFAULT_FAQS: FaqItem[] = [
  {
    q: '¿Cómo se garantiza la temperatura y el crujido del hojaldre en los envíos a domicilio?',
    a: 'Nuestros cofres de degustación cuentan con forro térmico especial y micro-ventilación que impide la acumulación de vapor, garantizando que el hojaldrado con mantequilla de hacienda andina llegue a su mesa en Quito, Valles o Samborondón con el crujido intacto.',
  },
  {
    q: '¿Qué métodos de pago aceptan en Ecuador?',
    a: 'Aceptamos pagos con Deuna! (Banco Pichincha), Peigo, Transferencia Bancaria QR (Banco Pichincha, Banco Guayaquil, Produbanco, Banco del Pacífico), y pago contra entrega en efectivo ($ USD) o con tarjeta. Las transferencias se verifican antes de preparar el pedido.',
  },
  {
    q: '¿Puedo pedir las empanadas listas para hornear en casa?',
    a: '¡Por supuesto! Al armar su pedido puede elegir la modalidad "Para hornear en casa". Se hornean directamente sin descongelar durante 12-14 minutos a 200°C en horno convencional o 6-7 minutos en Airfryer a 185°C.',
  },
  {
    q: '¿Cómo se identifican los diferentes sabores ecuatorianos dentro del cofre?',
    a: 'Cada pieza lleva impreso en su masa un sello artesanal y un repulgue manual único (como "LOMO ANDINO", "SECO LOJANO", "HORNADO", "ENCOCADO", "QUESOS ECUADOR"). Dentro de cada cofre incluimos nuestra guía ilustrada de sabores.',
  },
  {
    q: '¿Realizan entregas para eventos corporativos y reuniones familiares?',
    a: 'Contamos con servicio de catering en cofres térmicos de lujo para empresas, embajadas y reuniones familiares en Quito, Cumbayá, Los Chillos y Samborondón con facturación electrónica SRI inmediata.',
  },
];

export const INITIAL_STATE: AppCustomizationState = {
  restaurantInfo: {
    name: DEFAULT_RESTAURANT_INFO.name,
    fullName: DEFAULT_RESTAURANT_INFO.fullName,
    subtitle: DEFAULT_RESTAURANT_INFO.subtitle,
    tagline: DEFAULT_RESTAURANT_INFO.tagline,
    address: DEFAULT_RESTAURANT_INFO.address,
    phone: DEFAULT_RESTAURANT_INFO.phone,
    whatsapp: DEFAULT_RESTAURANT_INFO.whatsapp,
    email: DEFAULT_RESTAURANT_INFO.email,
    instagram: DEFAULT_RESTAURANT_INFO.instagram,
    scheduleContinuous: DEFAULT_RESTAURANT_INFO.schedule.continuous,
    announcementText: 'Envío GRATIS desde $20 | Utiliza SATUCO10 y ahorra 10%',
    couponCode: 'SATUCO10',
    couponDiscountPercent: 10,
    freeShippingThreshold: 20,
    deliveryZones: 'Quito, Cumbayá y Guayaquil',
  },
  pricingRules: DEFAULT_PRICING_RULES,
  promoCards: DEFAULT_PROMO_CARDS,
  coupons: DEFAULT_COUPONS,
  sectionHeaders: DEFAULT_SECTION_HEADERS,
  hero: {
    badgeText: 'Recién salidas del horno',
    ratingText: '4.9 ★ · Alta Empanadería Artesanal',
    headlinePre: 'El arte de disfrutar',
    headlineHighlight: 'Las Empanadas',
    description:
      'Hojaldre artesanal, ingredientes seleccionados y sabores inspirados en nuestra tierra. Cada empanada es una experiencia recién salida del horno.',
    deliveryTimeEstimate: '30-40 min',
    bannerImage: '/src/assets/images/satuco_hero_empanadas_1794015850822.jpg',
  },
  theme: {
    primaryColor: '#1C1712',
    primaryHoverColor: '#9A6B00',
    textHeadingColor: '#1C1712',
    bodyBgColor: '#FFFBF0',
    cardBgColor: '#FFFFFF',
    accentGoldColor: '#FFCD00',
    footerBgColor: '#16120E',
    activePreset: 'satuco_amarillo',
  },
  dishes: DEFAULT_DISHES,
  packs: DEFAULT_PACKS,
  sauces: DEFAULT_SAUCES,
  faqs: DEFAULT_FAQS,
  craftSecrets: DEFAULT_RESTAURANT_INFO.craftSecrets,
  testimonials: DEFAULT_TESTIMONIALS,
  oven: {
    enabled: true,
    temperature: 240,
    initialBatch: 24,
    intervalMinutes: 30,
  },
  deunaConfig: {
    merchantName: 'SATUCO ECUADOR S.A.S.',
    ruc: '1793204891001',
    deunaPhone: '099 888 9900',
    deunaAlias: '@satuco.ec',
    bankName: 'Banco Pichincha',
    accountType: 'Cuenta Corriente',
    accountNumber: '2100284910',
    secondaryBankName: 'Banco Guayaquil',
    secondaryAccountNumber: '0018492019 (Corriente)',
    customQrImageUrl: '',
    paymentInstructions: 'Escanee el código QR desde su app Deuna! o Banco Pichincha, o transfiera al número de cuenta/celular y adjunte su comprobante.',
  },
  sectionsOrder: DEFAULT_SECTIONS_ORDER,
  customSections: [],
  branches: DEFAULT_BRANCHES,
  galleryItems: DEFAULT_GALLERY_ITEMS,
};

const isList = Array.isArray;

/** Completes a saved configuration, from any earlier version, on top of another one. */
export function mergeConfig(base: AppCustomizationState, source: unknown): AppCustomizationState {
  const saved = (source && typeof source === 'object' ? source : {}) as Partial<AppCustomizationState>;
  const list = <T,>(value: T[] | undefined, fallback: T[]) => (isList(value) ? value : fallback);
  const config: AppCustomizationState = {
    restaurantInfo: { ...base.restaurantInfo, ...saved.restaurantInfo },
    pricingRules: { ...base.pricingRules, ...saved.pricingRules },
    hero: { ...base.hero, ...saved.hero },
    theme: { ...base.theme, ...saved.theme },
    oven: { ...base.oven, ...saved.oven },
    deunaConfig: { ...base.deunaConfig, ...saved.deunaConfig },
    sectionHeaders: saved.sectionHeaders ? normalizeHeaders(saved.sectionHeaders) : base.sectionHeaders,
    sectionsOrder: saved.sectionsOrder ? normalizeSections(saved.sectionsOrder) : base.sectionsOrder,
    promoCards: list(saved.promoCards, base.promoCards),
    coupons: list(saved.coupons, base.coupons),
    dishes: list(saved.dishes, base.dishes),
    packs: list(saved.packs, base.packs),
    sauces: list(saved.sauces, base.sauces),
    faqs: list(saved.faqs, base.faqs),
    craftSecrets: list(saved.craftSecrets, base.craftSecrets),
    testimonials: list(saved.testimonials, base.testimonials),
    customSections: list(saved.customSections, base.customSections),
    branches: list(saved.branches, base.branches),
    galleryItems: list(saved.galleryItems, base.galleryItems),
  };

  // The announced coupon used to work on its own; now every coupon is in the list.
  const { couponCode, couponDiscountPercent } = config.restaurantInfo;
  if (couponCode && !config.coupons.some((c) => c.code.toUpperCase() === couponCode.toUpperCase())) {
    config.coupons = [
      ...config.coupons,
      { id: 'coup-main', code: couponCode, discountPercent: couponDiscountPercent || 10, minOrderAmount: 0, description: '', active: true },
    ];
  }
  return config;
}
