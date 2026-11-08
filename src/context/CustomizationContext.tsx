import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  saveStoreConfigToFirebase,
  subscribeToStoreConfig,
  saveReviewToFirebase,
} from '../lib/firebase';
import {
  RESTAURANT_INFO as DEFAULT_RESTAURANT_INFO,
  DISHES as DEFAULT_DISHES,
  EMPANADA_PACKS as DEFAULT_PACKS,
  SAUCES as DEFAULT_SAUCES,
  TESTIMONIALS as DEFAULT_TESTIMONIALS,
} from '../data/restaurantData';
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
}

export interface ThemePreset {
  id: string;
  name: string;
  previewColor: string;
  accentColor: string;
  config: Omit<ThemeConfig, 'activePreset'>;
}

export const THEME_PRESETS: ThemePreset[] = [
  {
    id: 'satuco_amarillo',
    name: 'SATUCO Las Empanadas (Amarillo, Negro & Madera)',
    previewColor: '#1C1712',
    accentColor: '#FFCD00',
    config: {
      primaryColor: '#1C1712',
      primaryHoverColor: '#9A6B00',
      textHeadingColor: '#1C1712',
      bodyBgColor: '#FFFBF0',
      cardBgColor: '#FFFFFF',
      accentGoldColor: '#FFCD00',
      footerBgColor: '#16120E',
    },
  },
  {
    id: 'moca_oro',
    name: 'Moca Real & Oro Satinado',
    previewColor: '#7a593d',
    accentColor: '#d4af37',
    config: {
      primaryColor: '#7a593d',
      primaryHoverColor: '#63452b',
      textHeadingColor: '#422e1e',
      bodyBgColor: '#fbf8f3',
      cardBgColor: '#ffffff',
      accentGoldColor: '#d4af37',
      footerBgColor: '#5c4028',
    },
  },
  {
    id: 'terracota_noble',
    name: 'Terracota Artesanal & Arcilla',
    previewColor: '#994d2c',
    accentColor: '#d97736',
    config: {
      primaryColor: '#994d2c',
      primaryHoverColor: '#803e21',
      textHeadingColor: '#592612',
      bodyBgColor: '#f9f5f0',
      cardBgColor: '#ffffff',
      accentGoldColor: '#d97736',
      footerBgColor: '#733217',
    },
  },
  {
    id: 'borgona_finca',
    name: 'Borgoña & Vino de Finca',
    previewColor: '#7a2e3a',
    accentColor: '#c5a880',
    config: {
      primaryColor: '#7a2e3a',
      primaryHoverColor: '#63222d',
      textHeadingColor: '#45141d',
      bodyBgColor: '#f8f3f4',
      cardBgColor: '#ffffff',
      accentGoldColor: '#c5a880',
      footerBgColor: '#591d27',
    },
  },
  {
    id: 'noir_haute',
    name: 'Noir & Champagne (Haute Élegance)',
    previewColor: '#2b231f',
    accentColor: '#d4af37',
    config: {
      primaryColor: '#2b231f',
      primaryHoverColor: '#1a1412',
      textHeadingColor: '#1c1714',
      bodyBgColor: '#faf8f5',
      cardBgColor: '#ffffff',
      accentGoldColor: '#c5a880',
      footerBgColor: '#1c1714',
    },
  },
  {
    id: 'verde_olivo',
    name: 'Verde Olivo & Trufa Silvestre',
    previewColor: '#546b4e',
    accentColor: '#c5a880',
    config: {
      primaryColor: '#546b4e',
      primaryHoverColor: '#41553c',
      textHeadingColor: '#2e3d2b',
      bodyBgColor: '#f7f8f5',
      cardBgColor: '#ffffff',
      accentGoldColor: '#c5a880',
      footerBgColor: '#364733',
    },
  },
];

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

export const DEFAULT_SECTION_HEADERS: Record<string, SectionHeaderCopy> = {
  menu: {
    badge: 'Selección Artesanal',
    title: 'Nuestros favoritos',
    subtitle: 'Pequeñas obras de arte, elaboradas para disfrutar.',
    description: 'Descubre nuestras empanadas horneadas al momento con hojaldre artesanal e ingredientes seleccionados de los Andes y la Costa.',
    ctaText: 'Finalizar Compra',
  },
  promos: {
    badge: 'Promociones & Beneficios',
    title: 'Momentos para disfrutar y ahorrar',
    subtitle: 'Descuentos directos, cofres de degustación y cupones de temporada',
    description: 'Activa cualquiera de nuestros cupones promocionales en 1 clic o personaliza tu cofre con descuento automático.',
  },
  boxBuilder: {
    badge: 'Experiencia Interactiva SATUCO',
    title: 'Armador de Cajas & Cofres a Medida',
    subtitle: 'Elige el tamaño de tu caja, selecciona tus sabores favoritos y consulta tu ahorro por volumen',
    description: 'Cada cofre incluye nuestras salsas artesanales y se entrega recién horneado o listo para hornear en casa.',
  },
  sauces: {
    badge: 'Salsas Artesanales',
    title: 'Ajíes de Piedra & Emulsiones de la Casa',
    subtitle: 'El acompañamiento indispensable para cada empanada',
    description: 'Elaboradas cada mañana con tomate de árbol asado, maní tostado de Chone, hierbas andinas y limón sutil.',
  },
  photoGallery: {
    badge: 'Galería Visual SATUCO',
    title: 'Nuestro Obrador, Eventos & Boutiques',
    subtitle: 'Fotografías reales de nuestra cocina de fuego',
    description: 'Conoce de cerca nuestro hojaldre artesanal, cofres de degustación y sucursales.',
  },
  craftStory: {
    badge: 'Identidad & Origen',
    title: 'De nuestra tierra, a tu mesa.',
    subtitle: 'Alta empanadería ecuatoriana, cocina de fuego y sabores de los Andes y la Costa',
    description: 'Elaboramos cada pieza a mano respetando los tiempos del hojaldre y la cocción lenta de nuestros guisos tradicionales.',
  },
};

export const DEFAULT_SECTIONS_ORDER: SectionOrderItem[] = [
  { id: 'hero', name: 'Hero Editorial Principal (2 Columnas)', type: 'standard', enabled: true, description: 'Portada gastronómica con titular, atributos de marca y fotografía protagonista' },
  { id: 'menu', name: 'Nuestros Favoritos, Categorías, Catálogo & Packs', type: 'standard', enabled: true, description: 'Productos destacados, las 6 categorías visuales, catálogo completo y sección Momentos Compartidos (Cofres y Packs)' },
  { id: 'boxBuilder', name: 'Armador de Cajas 3D Interactivo', type: 'standard', enabled: true, description: 'Configurador visual para elegir tamaño de caja, sabores, salsas y descuentos' },
  { id: 'craftStory', name: 'Identidad de Marca (De nuestra tierra, a tu mesa) & Confianza', type: 'standard', enabled: true, description: 'Historia editorial de SATUCO, fotografía de obrador y los 5 elementos de confianza' },
  { id: 'locationMap', name: 'Sucursales & Mapas Interactivos', type: 'standard', enabled: true, description: 'Direcciones y horarios en Quito, Cumbayá y Samborondón' },
  { id: 'promos', name: 'Promociones Especiales & Cupones Activos', type: 'standard', enabled: false, description: 'Tarjetas promocionales y cupones de descuento (activable desde el gestor)' },
  { id: 'sauces', name: 'Sección Dedicada: Salsas Artesanales', type: 'standard', enabled: false, description: 'Vitrina adicional de ajíes y emulsiones (también integrada en el catálogo)' },
  { id: 'reviews', name: 'Opiniones Verificadas de Clientes', type: 'standard', enabled: false, description: 'Testimonios y reseñas de comensales' },
  { id: 'faq', name: 'Preguntas Frecuentes (FAQ)', type: 'standard', enabled: false, description: 'Dudas sobre envíos, horneado en casa y métodos de pago' },
  { id: 'tracking', name: 'Rastreo de Pedido en Tiempo Real', type: 'standard', enabled: false, description: 'Seguimiento en vivo del estado de preparación y entrega' },
  { id: 'photoGallery', name: 'Galería Fotográfica & Lookbook', type: 'standard', enabled: false, description: 'Mosaico adicional de fotos y eventos' },
  { id: 'catering', name: 'Catering & Pedidos Corporativos', type: 'standard', enabled: false, description: 'Cotizador de eventos y reuniones' },
  { id: 'crossSection', name: 'Anatomía del Hojaldre Artesanal', type: 'standard', enabled: false, description: 'Detalle interactivo de las capas de masa y relleno' },
  { id: 'workshop', name: 'Taller de Repulgue & Sellos', type: 'standard', enabled: false, description: 'Guía visual de nuestros cierres artesanales' },
  { id: 'bakingGuide', name: 'Guía de Horneado en Casa', type: 'standard', enabled: false, description: 'Instrucciones para horno y airfryer' },
  { id: 'paymentGatewaySection', name: 'Información de Pagos & Deuna!', type: 'standard', enabled: false, description: 'Resumen de medios de pago aceptados' },
  { id: 'marqueeTicker', name: 'Cinta Informativa en Movimiento', type: 'standard', enabled: false, description: 'Franja continua de atributos' },
];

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
  adminPin: string;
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
    a: 'Aceptamos pagos inmediatos con Deuna! (Banco Pichincha), Peigo, Transferencia Bancaria QR (Banco Pichincha, Banco Guayaquil, Produbanco, Banco del Pacífico), todas las tarjetas de crédito y débito vía Datafast / Medianet (Visa, Mastercard, Diners Club, American Express) y Efectivo en dólares ($ USD) contra entrega.',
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

const INITIAL_STATE: AppCustomizationState = {
  adminPin: 'SATUCO2026',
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

const STORAGE_KEY = 'satuco_customization_v1';
const AUTH_KEY = 'satuco_admin_auth_v1';

interface CustomizationContextType {
  state: AppCustomizationState;
  isAdmin: boolean;
  liveEditMode: boolean;
  setLiveEditMode: (enabled: boolean) => void;
  loginAdmin: (pin: string) => boolean;
  logoutAdmin: () => void;
  updateAdminPin: (newPin: string) => void;
  updateRestaurantInfo: (info: Partial<RestaurantInfoConfig>) => void;
  updatePricingRules: (rules: Partial<PricingAndPercentagesConfig>) => void;
  adjustAllPricesByPercent: (percentDelta: number) => void;
  savePromoCard: (promo: PromoCardItem) => void;
  addPromoCard: (promo: Omit<PromoCardItem, 'id'>) => void;
  deletePromoCard: (id: string) => void;
  saveCoupon: (coupon: CouponRuleItem) => void;
  addCoupon: (coupon: Omit<CouponRuleItem, 'id'>) => void;
  deleteCoupon: (id: string) => void;
  updateSectionHeader: (sectionId: string, header: Partial<SectionHeaderCopy>) => void;
  updateHero: (hero: Partial<HeroConfig>) => void;
  updateTheme: (theme: Partial<ThemeConfig>) => void;
  applyThemePreset: (presetId: string) => void;
  updateOven: (oven: Partial<OvenConfig>) => void;
  updateDeunaConfig: (config: Partial<DeunaConfig>) => void;
  saveDish: (dish: Dish) => void;
  deleteDish: (id: string) => void;
  savePack: (pack: EmpanadaPack) => void;
  addPack: (pack: Omit<EmpanadaPack, 'id'>) => void;
  deletePack: (id: string) => void;
  saveSauce: (sauce: SauceItem) => void;
  addSauce: (sauce: Omit<SauceItem, 'id'>) => void;
  deleteSauce: (id: string) => void;
  saveFaq: (index: number, faq: FaqItem) => void;
  addFaq: (faq: FaqItem) => void;
  deleteFaq: (index: number) => void;
  saveCraftSecret: (index: number, secret: CraftSecretItem) => void;
  addCraftSecret: (secret: CraftSecretItem) => void;
  deleteCraftSecret: (index: number) => void;
  saveTestimonial: (testimonial: Testimonial) => void;
  addTestimonial: (testimonial: Omit<Testimonial, 'id'>) => void;
  deleteTestimonial: (id: string) => void;
  // Branches management
  saveBranch: (branch: BranchLocation) => void;
  addBranch: (branch: Omit<BranchLocation, 'id'>) => void;
  deleteBranch: (id: string) => void;
  // Photo Gallery & Banners management
  saveGalleryItem: (item: GalleryItem) => void;
  addGalleryItem: (item: Omit<GalleryItem, 'id'>) => void;
  deleteGalleryItem: (id: string) => void;
  // Section Manager & Custom Sections methods
  toggleSectionVisibility: (sectionId: string, enabled?: boolean) => void;
  moveSection: (index: number, direction: 'up' | 'down') => void;
  reorderSections: (newOrder: SectionOrderItem[]) => void;
  addCustomSection: (section: Omit<CustomSection, 'id' | 'createdAt'>) => void;
  updateCustomSection: (id: string, section: Partial<CustomSection>) => void;
  deleteCustomSection: (id: string) => void;
  resetSectionsOrder: () => void;
  // Backup & Storage
  resetToDefaults: () => void;
  exportConfigJson: () => string;
  importConfigJson: (jsonString: string) => boolean;
}

// Themes saved before the Satuco brand redesign (old 'cafe_claro' default) are
// replaced by the new yellow/black brand theme; custom admin themes are kept.
const migrateTheme = (saved?: Partial<ThemeConfig>): ThemeConfig => {
  if (!saved || !saved.activePreset || saved.activePreset === 'cafe_claro') {
    return INITIAL_STATE.theme;
  }
  return { ...INITIAL_STATE.theme, ...saved };
};

const CustomizationContext = createContext<CustomizationContextType | undefined>(undefined);

export const CustomizationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<AppCustomizationState>(() => {
    if (typeof window !== 'undefined') {
      try {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved) {
          const parsed = JSON.parse(saved);
          if (!parsed.ecuadorV1 || !parsed.artisanalRedesignV5) {
            return INITIAL_STATE;
          }

          let loadedSections: SectionOrderItem[] =
            Array.isArray(parsed.sectionsOrder) && parsed.sectionsOrder.length > 0
              ? parsed.sectionsOrder
              : DEFAULT_SECTIONS_ORDER;

          const enabledCount = loadedSections.filter((s) => s && s.enabled).length;
          if (enabledCount === 0) {
            loadedSections = DEFAULT_SECTIONS_ORDER;
          }

          const loadedBranches = Array.isArray(parsed.branches) && parsed.branches.length > 0 ? parsed.branches : DEFAULT_BRANCHES;
          const loadedGallery = Array.isArray(parsed.galleryItems) && parsed.galleryItems.length > 0 ? parsed.galleryItems : DEFAULT_GALLERY_ITEMS;
          const loadedPromoCards = Array.isArray(parsed.promoCards) && parsed.promoCards.length > 0 ? parsed.promoCards : DEFAULT_PROMO_CARDS;
          const loadedCoupons = Array.isArray(parsed.coupons) && parsed.coupons.length > 0 ? parsed.coupons : DEFAULT_COUPONS;

          const migratedDishes = Array.isArray(parsed.dishes) && parsed.dishes.length > 0
            ? parsed.dishes.map((d: Dish) => ({ ...d, currency: '$' }))
            : INITIAL_STATE.dishes;

          return {
            ...INITIAL_STATE,
            ...parsed,
            dishes: migratedDishes,
            restaurantInfo: {
              ...INITIAL_STATE.restaurantInfo,
              ...(parsed.restaurantInfo || {}),
            },
            pricingRules: {
              ...DEFAULT_PRICING_RULES,
              ...(parsed.pricingRules || {}),
            },
            promoCards: loadedPromoCards,
            coupons: loadedCoupons,
            sectionHeaders: {
              ...DEFAULT_SECTION_HEADERS,
              ...(parsed.sectionHeaders || {}),
            },
            hero: { ...INITIAL_STATE.hero, ...(parsed.hero || {}) },
            theme: migrateTheme(parsed.theme),
            oven: { ...INITIAL_STATE.oven, ...(parsed.oven || {}) },
            deunaConfig: { ...INITIAL_STATE.deunaConfig, ...(parsed.deunaConfig || {}) },
            sectionsOrder: loadedSections,
            customSections: Array.isArray(parsed.customSections) ? parsed.customSections : [],
            branches: loadedBranches,
            galleryItems: loadedGallery,
          };
        }
      } catch (err) {
        console.error('Error loading customized state:', err);
      }
    }
    return INITIAL_STATE;
  });

  const [isAdmin, setIsAdmin] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      return sessionStorage.getItem(AUTH_KEY) === 'true';
    }
    return false;
  });

  const [liveEditMode, setLiveEditMode] = useState<boolean>(false);

  // Dynamically inject theme CSS Custom Properties into document root
  useEffect(() => {
    if (typeof document !== 'undefined') {
      const root = document.documentElement;
      root.style.setProperty('--theme-primary', state.theme.primaryColor);
      root.style.setProperty('--theme-primary-hover', state.theme.primaryHoverColor);
      root.style.setProperty('--theme-text-heading', state.theme.textHeadingColor);
      root.style.setProperty('--theme-body-bg', state.theme.bodyBgColor);
      root.style.setProperty('--theme-card-bg', state.theme.cardBgColor);
      root.style.setProperty('--theme-accent-gold', state.theme.accentGoldColor);
      root.style.setProperty('--theme-footer-bg', state.theme.footerBgColor);
    }
  }, [state.theme]);

  // Real-time synchronization with Firebase Firestore (`satuco_config/main`)
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const unsubscribe = subscribeToStoreConfig((remoteData) => {
      if (!remoteData || typeof remoteData !== 'object') return;
      setState((prev) => {
        const merged: AppCustomizationState = {
          ...prev,
          ...(remoteData as Partial<AppCustomizationState>),
          restaurantInfo: {
            ...prev.restaurantInfo,
            ...((remoteData.restaurantInfo as Partial<RestaurantInfoConfig>) || {}),
          },
          pricingRules: {
            ...prev.pricingRules,
            ...((remoteData.pricingRules as Partial<PricingAndPercentagesConfig>) || {}),
          },
          hero: { ...prev.hero, ...((remoteData.hero as Partial<HeroConfig>) || {}) },
          theme: remoteData.theme ? migrateTheme(remoteData.theme as Partial<ThemeConfig>) : prev.theme,
          oven: { ...prev.oven, ...((remoteData.oven as Partial<OvenConfig>) || {}) },
          deunaConfig: {
            ...prev.deunaConfig,
            ...((remoteData.deunaConfig as Partial<DeunaConfig>) || {}),
          },
        };
        try {
          localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify({
              ...merged,
              catalogFirstV2: true,
              ecuadorV1: true,
              artisanalRedesignV5: true,
            })
          );
        } catch {
          // Ignore localStorage quota issues
        }
        return merged;
      });
    });
    return () => unsubscribe();
  }, []);

  // Persist state to localStorage and Firebase Firestore on update
  const persist = (newState: AppCustomizationState) => {
    setState(newState);
    const payload = {
      ...newState,
      catalogFirstV2: true,
      ecuadorV1: true,
      artisanalRedesignV5: true,
    };
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
      } catch (err) {
        console.error('Failed to persist to localStorage', err);
      }
      saveStoreConfigToFirebase(payload);
    }
  };

  const loginAdmin = (pin: string): boolean => {
    if (pin.trim() === state.adminPin) {
      setIsAdmin(true);
      if (typeof window !== 'undefined') {
        sessionStorage.setItem(AUTH_KEY, 'true');
      }
      return true;
    }
    return false;
  };

  const logoutAdmin = () => {
    setIsAdmin(false);
    setLiveEditMode(false);
    if (typeof window !== 'undefined') {
      sessionStorage.removeItem(AUTH_KEY);
    }
  };

  const updateAdminPin = (newPin: string) => {
    persist({ ...state, adminPin: newPin });
  };

  const updateRestaurantInfo = (info: Partial<RestaurantInfoConfig>) => {
    const nextRestaurant = { ...state.restaurantInfo, ...info };
    const nextPricing = {
      ...state.pricingRules,
      ...(info.freeShippingThreshold !== undefined ? { freeShippingThreshold: info.freeShippingThreshold } : {}),
    };
    persist({
      ...state,
      restaurantInfo: nextRestaurant,
      pricingRules: nextPricing,
    });
  };

  const updatePricingRules = (rules: Partial<PricingAndPercentagesConfig>) => {
    const nextPricing = { ...state.pricingRules, ...rules };
    const nextRestaurant = {
      ...state.restaurantInfo,
      ...(rules.freeShippingThreshold !== undefined ? { freeShippingThreshold: rules.freeShippingThreshold } : {}),
    };
    persist({
      ...state,
      pricingRules: nextPricing,
      restaurantInfo: nextRestaurant,
    });
  };

  const adjustAllPricesByPercent = (percentDelta: number) => {
    const factor = 1 + percentDelta / 100;
    const updatedDishes = state.dishes.map((d) => ({
      ...d,
      price: Math.max(0.5, +((d.price * factor).toFixed(2))),
    }));
    const updatedPacks = state.packs.map((p) => ({
      ...p,
      price: Math.max(1, +((p.price * factor).toFixed(2))),
      ...(p.originalPrice ? { originalPrice: +((p.originalPrice * factor).toFixed(2)) } : {}),
    }));
    const updatedSauces = state.sauces.map((s) => ({
      ...s,
      price: Math.max(0.25, +((s.price * factor).toFixed(2))),
    }));
    persist({
      ...state,
      dishes: updatedDishes,
      packs: updatedPacks,
      sauces: updatedSauces,
    });
  };

  const savePromoCard = (promo: PromoCardItem) => {
    const current = state.promoCards || DEFAULT_PROMO_CARDS;
    const exists = current.some((p) => p.id === promo.id);
    const next = exists ? current.map((p) => (p.id === promo.id ? promo : p)) : [...current, promo];
    persist({ ...state, promoCards: next });
  };

  const addPromoCard = (promoData: Omit<PromoCardItem, 'id'>) => {
    const current = state.promoCards || DEFAULT_PROMO_CARDS;
    const newPromo: PromoCardItem = {
      ...promoData,
      id: 'promo-' + Date.now(),
    };
    persist({ ...state, promoCards: [...current, newPromo] });
  };

  const deletePromoCard = (id: string) => {
    const current = state.promoCards || DEFAULT_PROMO_CARDS;
    persist({ ...state, promoCards: current.filter((p) => p.id !== id) });
  };

  const saveCoupon = (coupon: CouponRuleItem) => {
    const current = state.coupons || DEFAULT_COUPONS;
    const exists = current.some((c) => c.id === coupon.id);
    const next = exists ? current.map((c) => (c.id === coupon.id ? coupon : c)) : [...current, coupon];
    persist({ ...state, coupons: next });
  };

  const addCoupon = (couponData: Omit<CouponRuleItem, 'id'>) => {
    const current = state.coupons || DEFAULT_COUPONS;
    const newCoupon: CouponRuleItem = {
      ...couponData,
      id: 'coup-' + Date.now(),
    };
    persist({ ...state, coupons: [...current, newCoupon] });
  };

  const deleteCoupon = (id: string) => {
    const current = state.coupons || DEFAULT_COUPONS;
    persist({ ...state, coupons: current.filter((c) => c.id !== id) });
  };

  const updateSectionHeader = (sectionId: string, header: Partial<SectionHeaderCopy>) => {
    const currentHeaders = state.sectionHeaders || DEFAULT_SECTION_HEADERS;
    const existing = currentHeaders[sectionId] || {
      badge: 'SATUCO Ecuador',
      title: sectionId,
      subtitle: '',
      description: '',
    };
    persist({
      ...state,
      sectionHeaders: {
        ...currentHeaders,
        [sectionId]: { ...existing, ...header },
      },
    });
  };

  const updateHero = (hero: Partial<HeroConfig>) => {
    persist({
      ...state,
      hero: { ...state.hero, ...hero },
    });
  };

  const updateTheme = (theme: Partial<ThemeConfig>) => {
    persist({
      ...state,
      theme: { ...state.theme, ...theme },
    });
  };

  const applyThemePreset = (presetId: string) => {
    const preset = THEME_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    persist({
      ...state,
      theme: {
        ...preset.config,
        activePreset: preset.id,
      },
    });
  };

  const updateOven = (oven: Partial<OvenConfig>) => {
    persist({
      ...state,
      oven: { ...state.oven, ...oven },
    });
  };

  const updateDeunaConfig = (config: Partial<DeunaConfig>) => {
    persist({
      ...state,
      deunaConfig: { ...state.deunaConfig, ...config },
    });
  };

  const saveDish = (dish: Dish) => {
    const exists = state.dishes.some((d) => d.id === dish.id);
    let newDishes: Dish[];
    if (exists) {
      newDishes = state.dishes.map((d) => (d.id === dish.id ? dish : d));
    } else {
      newDishes = [dish, ...state.dishes];
    }
    persist({ ...state, dishes: newDishes });
  };

  const deleteDish = (id: string) => {
    persist({ ...state, dishes: state.dishes.filter((d) => d.id !== id) });
  };

  const savePack = (pack: EmpanadaPack) => {
    const exists = state.packs.some((p) => p.id === pack.id);
    let newPacks: EmpanadaPack[];
    if (exists) {
      newPacks = state.packs.map((p) => (p.id === pack.id ? pack : p));
    } else {
      newPacks = [...state.packs, pack];
    }
    persist({ ...state, packs: newPacks });
  };

  const addPack = (packData: Omit<EmpanadaPack, 'id'>) => {
    const newPack: EmpanadaPack = {
      ...packData,
      id: 'pack-' + Date.now(),
    };
    persist({ ...state, packs: [...state.packs, newPack] });
  };

  const deletePack = (id: string) => {
    persist({ ...state, packs: state.packs.filter((p) => p.id !== id) });
  };

  const saveSauce = (sauce: SauceItem) => {
    const exists = state.sauces.some((s) => s.id === sauce.id);
    let newSauces: SauceItem[];
    if (exists) {
      newSauces = state.sauces.map((s) => (s.id === sauce.id ? sauce : s));
    } else {
      newSauces = [...state.sauces, sauce];
    }
    persist({ ...state, sauces: newSauces });
  };

  const addSauce = (sauceData: Omit<SauceItem, 'id'>) => {
    const newSauce: SauceItem = {
      ...sauceData,
      id: 'sauce-' + Date.now(),
    };
    persist({ ...state, sauces: [...state.sauces, newSauce] });
  };

  const deleteSauce = (id: string) => {
    persist({ ...state, sauces: state.sauces.filter((s) => s.id !== id) });
  };

  const saveFaq = (index: number, faq: FaqItem) => {
    const newFaqs = [...state.faqs];
    newFaqs[index] = faq;
    persist({ ...state, faqs: newFaqs });
  };

  const addFaq = (faq: FaqItem) => {
    persist({ ...state, faqs: [...state.faqs, faq] });
  };

  const deleteFaq = (index: number) => {
    persist({ ...state, faqs: state.faqs.filter((_, i) => i !== index) });
  };

  const saveCraftSecret = (index: number, secret: CraftSecretItem) => {
    const newSecrets = [...state.craftSecrets];
    newSecrets[index] = secret;
    persist({ ...state, craftSecrets: newSecrets });
  };

  const addCraftSecret = (secret: CraftSecretItem) => {
    persist({ ...state, craftSecrets: [...state.craftSecrets, secret] });
  };

  const deleteCraftSecret = (index: number) => {
    persist({ ...state, craftSecrets: state.craftSecrets.filter((_, i) => i !== index) });
  };

  const saveTestimonial = (testimonial: Testimonial) => {
    const exists = state.testimonials.some((t) => t.id === testimonial.id);
    const next = exists
      ? state.testimonials.map((t) => (t.id === testimonial.id ? testimonial : t))
      : [testimonial, ...state.testimonials];
    persist({ ...state, testimonials: next });
  };

  const addTestimonial = (testimonialData: Omit<Testimonial, 'id'>) => {
    const newItem: Testimonial = {
      ...testimonialData,
      id: 'rev-' + Date.now(),
    };
    persist({ ...state, testimonials: [newItem, ...state.testimonials] });
  };

  const deleteTestimonial = (id: string) => {
    persist({ ...state, testimonials: state.testimonials.filter((t) => t.id !== id) });
  };

  // Branches Handlers
  const saveBranch = (branch: BranchLocation) => {
    const exists = state.branches.some((b) => b.id === branch.id);
    let newBranches: BranchLocation[];
    if (exists) {
      newBranches = state.branches.map((b) => (b.id === branch.id ? branch : b));
    } else {
      newBranches = [...state.branches, branch];
    }
    persist({ ...state, branches: newBranches });
  };

  const addBranch = (branchData: Omit<BranchLocation, 'id'>) => {
    const newId = 'branch-' + Date.now();
    const newBranch: BranchLocation = {
      ...branchData,
      id: newId,
    };
    persist({ ...state, branches: [...state.branches, newBranch] });
  };

  const deleteBranch = (id: string) => {
    persist({ ...state, branches: state.branches.filter((b) => b.id !== id) });
  };

  // Gallery Items Handlers
  const saveGalleryItem = (item: GalleryItem) => {
    const current = state.galleryItems || DEFAULT_GALLERY_ITEMS;
    const exists = current.some((g) => g.id === item.id);
    const next = exists ? current.map((g) => (g.id === item.id ? item : g)) : [item, ...current];
    persist({ ...state, galleryItems: next });
  };

  const addGalleryItem = (itemData: Omit<GalleryItem, 'id'>) => {
    const current = state.galleryItems || DEFAULT_GALLERY_ITEMS;
    const newItem: GalleryItem = {
      ...itemData,
      id: 'gal-' + Date.now(),
    };
    persist({ ...state, galleryItems: [newItem, ...current] });
  };

  const deleteGalleryItem = (id: string) => {
    const current = state.galleryItems || DEFAULT_GALLERY_ITEMS;
    persist({ ...state, galleryItems: current.filter((g) => g.id !== id) });
  };

  // Section Manager Handlers
  const toggleSectionVisibility = (sectionId: string, enabled?: boolean) => {
    const updated = state.sectionsOrder.map((sec) => {
      if (sec.id === sectionId) {
        return { ...sec, enabled: enabled !== undefined ? enabled : !sec.enabled };
      }
      return sec;
    });

    const updatedCustom = state.customSections.map((cs) => {
      if (cs.id === sectionId) {
        return { ...cs, enabled: enabled !== undefined ? enabled : !cs.enabled };
      }
      return cs;
    });

    persist({
      ...state,
      sectionsOrder: updated,
      customSections: updatedCustom,
    });
  };

  const moveSection = (index: number, direction: 'up' | 'down') => {
    if (
      (direction === 'up' && index === 0) ||
      (direction === 'down' && index === state.sectionsOrder.length - 1)
    ) {
      return;
    }
    const newOrder = [...state.sectionsOrder];
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    const temp = newOrder[index];
    newOrder[index] = newOrder[targetIndex];
    newOrder[targetIndex] = temp;
    persist({ ...state, sectionsOrder: newOrder });
  };

  const reorderSections = (newOrder: SectionOrderItem[]) => {
    persist({ ...state, sectionsOrder: newOrder });
  };

  const addCustomSection = (sectionData: Omit<CustomSection, 'id' | 'createdAt'>) => {
    const newId = 'custom-' + Date.now();
    const newCustomSection: CustomSection = {
      ...sectionData,
      id: newId,
      createdAt: new Date().toISOString(),
      enabled: true,
    };

    const newOrderItem: SectionOrderItem = {
      id: newId,
      name: newCustomSection.title,
      type: 'custom',
      enabled: true,
      description: `Sección personalizada (${newCustomSection.layout})`,
    };

    persist({
      ...state,
      customSections: [...state.customSections, newCustomSection],
      sectionsOrder: [...state.sectionsOrder, newOrderItem],
    });
  };

  const updateCustomSection = (id: string, updatedData: Partial<CustomSection>) => {
    const updatedCustom = state.customSections.map((cs) => {
      if (cs.id === id) {
        return { ...cs, ...updatedData };
      }
      return cs;
    });

    const updatedOrder = state.sectionsOrder.map((sec) => {
      if (sec.id === id && updatedData.title) {
        return { ...sec, name: updatedData.title };
      }
      return sec;
    });

    persist({
      ...state,
      customSections: updatedCustom,
      sectionsOrder: updatedOrder,
    });
  };

  const deleteCustomSection = (id: string) => {
    persist({
      ...state,
      customSections: state.customSections.filter((cs) => cs.id !== id),
      sectionsOrder: state.sectionsOrder.filter((sec) => sec.id !== id),
    });
  };

  const resetSectionsOrder = () => {
    persist({
      ...state,
      sectionsOrder: DEFAULT_SECTIONS_ORDER,
      customSections: [],
    });
  };

  const resetToDefaults = () => {
    persist(INITIAL_STATE);
  };

  const exportConfigJson = (): string => {
    return JSON.stringify(state, null, 2);
  };

  const importConfigJson = (jsonString: string): boolean => {
    try {
      const parsed = JSON.parse(jsonString);
      if (parsed && typeof parsed === 'object') {
        const merged: AppCustomizationState = {
          ...INITIAL_STATE,
          ...parsed,
          restaurantInfo: { ...INITIAL_STATE.restaurantInfo, ...(parsed.restaurantInfo || {}) },
          pricingRules: { ...DEFAULT_PRICING_RULES, ...(parsed.pricingRules || {}) },
          promoCards: Array.isArray(parsed.promoCards) ? parsed.promoCards : DEFAULT_PROMO_CARDS,
          coupons: Array.isArray(parsed.coupons) ? parsed.coupons : DEFAULT_COUPONS,
          sectionHeaders: { ...DEFAULT_SECTION_HEADERS, ...(parsed.sectionHeaders || {}) },
          hero: { ...INITIAL_STATE.hero, ...(parsed.hero || {}) },
          theme: migrateTheme(parsed.theme),
          oven: { ...INITIAL_STATE.oven, ...(parsed.oven || {}) },
          sectionsOrder: Array.isArray(parsed.sectionsOrder) && parsed.sectionsOrder.length > 0 ? parsed.sectionsOrder : DEFAULT_SECTIONS_ORDER,
          customSections: Array.isArray(parsed.customSections) ? parsed.customSections : [],
          branches: Array.isArray(parsed.branches) && parsed.branches.length > 0 ? parsed.branches : DEFAULT_BRANCHES,
        };
        persist(merged);
        return true;
      }
      return false;
    } catch (err) {
      console.error('Import error:', err);
      return false;
    }
  };

  return (
    <CustomizationContext.Provider
      value={{
        state,
        isAdmin,
        liveEditMode,
        setLiveEditMode,
        loginAdmin,
        logoutAdmin,
        updateAdminPin,
        updateRestaurantInfo,
        updatePricingRules,
        adjustAllPricesByPercent,
        savePromoCard,
        addPromoCard,
        deletePromoCard,
        saveCoupon,
        addCoupon,
        deleteCoupon,
        updateSectionHeader,
        updateHero,
        updateTheme,
        applyThemePreset,
        updateOven,
        updateDeunaConfig,
        saveDish,
        deleteDish,
        savePack,
        addPack,
        deletePack,
        saveSauce,
        addSauce,
        deleteSauce,
        saveFaq,
        addFaq,
        deleteFaq,
        saveCraftSecret,
        addCraftSecret,
        deleteCraftSecret,
        saveTestimonial,
        addTestimonial,
        deleteTestimonial,
        saveBranch,
        addBranch,
        deleteBranch,
        saveGalleryItem,
        addGalleryItem,
        deleteGalleryItem,
        toggleSectionVisibility,
        moveSection,
        reorderSections,
        addCustomSection,
        updateCustomSection,
        deleteCustomSection,
        resetSectionsOrder,
        resetToDefaults,
        exportConfigJson,
        importConfigJson,
      }}
    >
      {children}
    </CustomizationContext.Provider>
  );
};

export const useCustomization = () => {
  const context = useContext(CustomizationContext);
  if (!context) {
    throw new Error('useCustomization must be used within a CustomizationProvider');
  }
  return context;
};
