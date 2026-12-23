export type EmpanadaCategoryId = 'clasicas' | 'gourmet' | 'quesos' | 'dulces' | 'salsas' | 'bebidas';

export interface Allergen {
  id: string;
  name: string;
}

export interface Dish {
  id: string;
  name: string;
  /** Name shown in the menu list; the full one appears in the detail. */
  shortName?: string;
  category: EmpanadaCategoryId;
  description: string;
  story?: string;
  price: number;
  originalPrice?: number;
  discountPercent?: number;
  currency: string;
  allergens?: string[];
  isChefSpecial?: boolean;
  isGlutenFree?: boolean;
  isVegetarian?: boolean;
  isSpicy?: boolean;
  isBestseller?: boolean;
  repulgue?: string;
  sealStamp?: string;
  cookingTime?: string;
  origin?: string;
  caloriesApprox?: number;
  highlightTag?: string;
  pairingSauce?: string;
  badgeColor?: string;
  image?: string;
}

export interface EmpanadaPack {
  id: string;
  name: string;
  empanadasCount: number;
  saucesCount: number;
  price: number;
  originalPrice?: number;
  discountPercent?: number;
  description: string;
  bestFor: string;
  isPopular?: boolean;
  tag?: string;
  image?: string;
}

export interface SauceItem {
  id: string;
  name: string;
  description: string;
  spiciness: 0 | 1 | 2 | 3;
  price: number;
  pairing: string;
  image?: string;
}

export interface CartItem {
  dish: Dish;
  quantity: number;
  /** Final line price with volume discount; set when the order is placed. */
  lineTotal?: number;
  notes?: string;
  bakingStyle?: 'horneadas_calientes' | 'para_hornear_en_casa';
}

export interface BoxPackOrderItem {
  pack: EmpanadaPack;
  empanadas: { dish: Dish; quantity: number }[];
  sauces: { sauce: SauceItem; quantity: number }[];
  bakingStyle: 'horneadas_calientes' | 'para_hornear_en_casa';
  totalPrice: number;
}

export interface DeliveryOrder {
  orderId: string;
  items: CartItem[];
  packItems?: BoxPackOrderItem[];
  sauceItems?: { sauce: SauceItem; quantity: number }[];
  orderType: 'delivery' | 'pickup';
  customerName: string;
  customerPhone: string;
  customerAddress?: string;
  preferredTime: string;
  bakingStylePreference: 'horneadas_calientes' | 'para_hornear_en_casa';
  subtotal: number;
  deliveryFee: number;
  tipAmount: number;
  total: number;
  paymentMethod: 'tarjeta' | 'paypal' | 'deuna' | 'transferencia' | 'efectivo';
  paymentStatus: 'por_verificar' | 'contra_entrega' | 'pagado' | 'rechazado';
  paymentReference?: string;
  couponCode?: string;
  notes?: string;
  status: 'recibido' | 'en_horno' | 'en_camino' | 'listo' | 'entregado';
  createdAt: string;
}

export interface Testimonial {
  id: string;
  author: string;
  roleOrSource: string;
  avatarInitials: string;
  rating: number;
  quote: string;
  dishRecommended?: string;
  date: string;
  isCritic?: boolean;
}

export interface BakingTip {
  method: string;
  icon: string;
  temperature: string;
  time: string;
  instructions: string;
  proTip: string;
}

export interface BranchLocation {
  id: string;
  name: string;
  badge: string;
  tagline: string;
  address: string;
  phone: string;
  schedule: string;
  metro: string;
  parking: string;
  isMain?: boolean;
  image?: string;
}

export interface GalleryItem {
  id: string;
  title: string;
  category: 'obrador' | 'productos' | 'eventos' | 'sucursales' | 'promo';
  subtitle: string;
  description: string;
  badge?: string;
  image?: string;
  ctaText?: string;
  ctaLink?: string;
  featuredWide?: boolean;
}

export type CustomSectionLayout = 'feature_split' | 'banner_cta' | 'grid_cards' | 'text_quote' | 'image_showcase';

export interface CustomCardItem {
  id: string;
  icon: string;
  title: string;
  description: string;
  image?: string;
}

export interface CustomSection {
  id: string;
  badge?: string;
  title: string;
  subtitle?: string;
  description: string;
  layout: CustomSectionLayout;
  buttonText?: string;
  buttonLink?: string;
  highlightEmoji?: string;
  image?: string;
  galleryImages?: string[];
  quoteAuthor?: string;
  quoteRole?: string;
  cards?: CustomCardItem[];
  enabled: boolean;
  createdAt: string;
}

export interface SectionOrderItem {
  id: string;
  name: string;
  type: 'standard' | 'custom';
  enabled: boolean;
  description?: string;
}

export interface PricingAndPercentagesConfig {
  taxPercent: number;
  taxIncludedInPrices: boolean;
  pickupDiscountPercent: number;
  deliveryFee: number;
  freeShippingThreshold: number;
  packagingFee: number;
  qty3DiscountPercent: number;
  qty6DiscountPercent: number;
  packDefaultSavingPercent: number;
  strikethroughMarkupPercent: number;
  tipPercentages: number[];
}

export interface PromoCardItem {
  id: string;
  badge: string;
  discountBadge: string;
  title: string;
  description: string;
  codeOrPrice: string;
  originalPriceText?: string;
  ctaText: string;
  actionType: 'coupon' | 'pack' | 'link';
  actionTarget: string;
  styleVariant: 'primary' | 'white' | 'cream';
  image?: string;
  enabled: boolean;
}

export interface CouponRuleItem {
  id: string;
  code: string;
  discountPercent: number;
  minOrderAmount: number;
  description: string;
  active: boolean;
}

export interface SectionHeaderCopy {
  badge: string;
  title: string;
  subtitle?: string;
  description: string;
  ctaText?: string;
  /** Photo of the section, if it has one */
  image?: string;
  /** Dishes chosen for "Las favoritas" */
  dishIds?: string[];
}


