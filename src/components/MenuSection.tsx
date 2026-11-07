import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Search,
  Sparkles,
  Plus,
  Minus,
  Leaf,
  Flame,
  Check,
  ShoppingBag,
  Package,
  ArrowRight,
  Heart,
  Tag,
  Snowflake,
  Eye,
  X,
} from 'lucide-react';
import { useCustomization } from '../context/CustomizationContext';
import { EmpanadaCategoryId, Dish, EmpanadaPack, SauceItem } from '../types/restaurant';
import { soundFx } from '../utils/audioEffects';
import ProductVisual from './ProductVisual';

interface MenuSectionProps {
  onSelectDish: (dish: Dish) => void;
  onQuickAdd: (
    dish: Dish,
    quantity?: number,
    bakingStyle?: 'horneadas_calientes' | 'para_hornear_en_casa'
  ) => void;
  onInstantBuy?: (
    dish: Dish,
    quantity?: number,
    bakingStyle?: 'horneadas_calientes' | 'para_hornear_en_casa'
  ) => void;
  onAddPackToCart?: (pack: EmpanadaPack) => void;
  onAddSauceToCart?: (sauce: SauceItem) => void;
  onOpenPaymentGateway?: () => void;
  onOpenBoxBuilder?: () => void;
  onApplyCoupon?: (code: string) => void;
  cartCount?: number;
  cartSubtotal?: number;
  wishlistIds?: string[];
  onToggleWishlist?: (dishId: string) => void;
}

type VisualDiscoveryFilter =
  | 'all'
  | 'carne'
  | 'pollo'
  | 'queso'
  | 'especialidades'
  | 'tradicionales'
  | 'salsas';

const VISUAL_CATEGORIES: {
  id: VisualDiscoveryFilter;
  title: string;
  subtitle: string;
  image: string;
}[] = [
  {
    id: 'carne',
    title: 'Empanadas de carne',
    subtitle: 'Lomo fino, seco braseado y costilla',
    image: '/src/assets/images/satuco_hero_empanadas_1794015850822.jpg',
  },
  {
    id: 'pollo',
    title: 'Empanadas de pollo',
    subtitle: 'Pollo de campo y hierbas andinas',
    image: '/src/assets/images/satuco_empanada_carne_1794015852464.jpg',
  },
  {
    id: 'queso',
    title: 'Empanadas de queso',
    subtitle: 'Queso de hoja y choclo tierno',
    image: '/src/assets/images/satuco_empanada_queso_1794015854622.jpg',
  },
  {
    id: 'especialidades',
    title: 'Especialidades de la casa',
    subtitle: 'Hornado, encocado y cacao fino',
    image: '/src/assets/images/satuco_cofre_degustacion_1794015855771.jpg',
  },
  {
    id: 'tradicionales',
    title: 'Empanadas tradicionales',
    subtitle: 'Recetas clásicas de nuestra tierra',
    image: '/src/assets/images/satuco_empanada_carne_1794015852464.jpg',
  },
  {
    id: 'salsas',
    title: 'Salsas artesanales',
    subtitle: 'Ajíes en piedra y emulsiones de autor',
    image: '/src/assets/images/satuco_obrador_artesanal_1794015856486.jpg',
  },
];

export default function MenuSection({
  onSelectDish,
  onQuickAdd,
  onAddPackToCart,
  onAddSauceToCart,
  onOpenBoxBuilder,
  wishlistIds = [],
  onToggleWishlist,
}: MenuSectionProps) {
  const { state, liveEditMode, saveDish, savePack, saveSauce, updatePricingRules } = useCustomization();

  const [discoveryCategory, setDiscoveryCategory] = useState<VisualDiscoveryFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [dietaryFilter, setDietaryFilter] = useState<'all' | 'bestseller' | 'vegetarian' | 'spicy'>('all');
  const [sortBy, setSortBy] = useState<'popularity' | 'price_asc' | 'price_desc' | 'name'>('popularity');
  const [addedNoticeId, setAddedNoticeId] = useState<string | null>(null);
  const [addedPackNoticeId, setAddedPackNoticeId] = useState<string | null>(null);

  // Per-card quantity & baking style state
  const [cardQuantities, setCardQuantities] = useState<Record<string, number>>({});
  const [cardBakingStyles, setCardBakingStyles] = useState<
    Record<string, 'horneadas_calientes' | 'para_hornear_en_casa'>
  >({});

  // Smart pairing suggestion state
  const [activeUpsellDish, setActiveUpsellDish] = useState<Dish | null>(null);
  const [addedUpsellSauceIds, setAddedUpsellSauceIds] = useState<string[]>([]);

  const pricing = state.pricingRules || {
    taxPercent: 15,
    taxIncludedInPrices: true,
    pickupDiscountPercent: 5,
    deliveryFee: 2.5,
    freeShippingThreshold: state.restaurantInfo.freeShippingThreshold || 20,
    packagingFee: 0,
    qty3DiscountPercent: 6,
    qty6DiscountPercent: 12,
    packDefaultSavingPercent: 15,
    strikethroughMarkupPercent: 12,
    tipPercentages: [0, 5, 10, 15],
  };

  const getDishQty = (dishId: string) => cardQuantities[dishId] || 1;
  const setDishQty = (dishId: string, qty: number) => {
    const clamped = Math.max(1, Math.min(24, qty));
    setCardQuantities((prev) => ({ ...prev, [dishId]: clamped }));
  };

  const getDishBaking = (dishId: string) => cardBakingStyles[dishId] || 'horneadas_calientes';
  const setDishBaking = (dishId: string, style: 'horneadas_calientes' | 'para_hornear_en_casa') => {
    setCardBakingStyles((prev) => ({ ...prev, [dishId]: style }));
  };

  const getRecommendedSaucesForDish = (dish: Dish): SauceItem[] => {
    if (!state.sauces || state.sauces.length === 0) return [];
    const pairingLower = (dish.pairingSauce || '').toLowerCase();
    const matched = state.sauces.filter((s) => {
      const sName = s.name.toLowerCase();
      return (
        pairingLower.includes(sName) ||
        sName.includes(pairingLower) ||
        (pairingLower.includes('chimichurri') && sName.includes('chimichurri')) ||
        (pairingLower.includes('piedra') && sName.includes('piedra')) ||
        (pairingLower.includes('tomate') && sName.includes('tomate')) ||
        (pairingLower.includes('maní') && sName.includes('maní'))
      );
    });
    if (matched.length > 0) {
      return matched.slice(0, 2);
    }
    return state.sauces.slice(0, 2);
  };

  const handleAdd = (dish: Dish, customQty?: number) => {
    const qty = customQty ?? getDishQty(dish.id);
    const bakingStyle = getDishBaking(dish.id);
    onQuickAdd(dish, qty, bakingStyle);
    setAddedNoticeId(dish.id);
    setActiveUpsellDish(dish);
    soundFx.playCrunch();
    setTimeout(() => setAddedNoticeId(null), 1800);
  };

  const handleAddPack = (pack: EmpanadaPack) => {
    if (onAddPackToCart) {
      onAddPackToCart(pack);
      setAddedPackNoticeId(pack.id);
      setTimeout(() => setAddedPackNoticeId(null), 1800);
    } else if (onOpenBoxBuilder) {
      onOpenBoxBuilder();
    }
  };

  const handleAddSauce = (sauce: SauceItem) => {
    if (onAddSauceToCart) {
      onAddSauceToCart(sauce);
      setAddedUpsellSauceIds((prev) => (prev.includes(sauce.id) ? prev : [...prev, sauce.id]));
    }
  };

  // Top 6 featured favorites for Section 5 ("Nuestros favoritos")
  const favoriteDishes = useMemo(() => {
    const bestsellers = state.dishes.filter((d) => d.isBestseller || d.isChefSpecial);
    return (bestsellers.length >= 6 ? bestsellers : state.dishes).slice(0, 6);
  }, [state.dishes]);

  // Filtered dishes for the catalog grid
  const filteredDishes = useMemo(() => {
    if (discoveryCategory === 'salsas') return [];

    const list = state.dishes.filter((dish) => {
      const nameLower = dish.name.toLowerCase();
      const descLower = dish.description.toLowerCase();

      if (discoveryCategory === 'carne') {
        const isCarne =
          nameLower.includes('lomo') ||
          nameLower.includes('seco') ||
          nameLower.includes('carne') ||
          nameLower.includes('costilla') ||
          descLower.includes('res') ||
          descLower.includes('lomo');
        if (!isCarne) return false;
      } else if (discoveryCategory === 'pollo') {
        const isPollo = nameLower.includes('pollo') || descLower.includes('pollo');
        if (!isPollo) return false;
      } else if (discoveryCategory === 'queso') {
        const isQueso =
          dish.category === 'quesos' ||
          nameLower.includes('queso') ||
          nameLower.includes('humita') ||
          descLower.includes('queso');
        if (!isQueso) return false;
      } else if (discoveryCategory === 'especialidades') {
        const isEspecial =
          dish.category === 'gourmet' ||
          dish.category === 'dulces' ||
          Boolean(dish.isChefSpecial);
        if (!isEspecial) return false;
      } else if (discoveryCategory === 'tradicionales') {
        const isTradicional = dish.category === 'clasicas';
        if (!isTradicional) return false;
      }

      if (dietaryFilter === 'bestseller' && !dish.isBestseller) return false;
      if (dietaryFilter === 'vegetarian' && !dish.isVegetarian) return false;
      if (dietaryFilter === 'spicy' && !dish.isSpicy) return false;

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchName = nameLower.includes(q);
        const matchDesc = descLower.includes(q);
        const matchStamp = dish.sealStamp?.toLowerCase().includes(q);
        return matchName || matchDesc || matchStamp;
      }

      return true;
    });

    return list.sort((a, b) => {
      if (sortBy === 'price_asc') return a.price - b.price;
      if (sortBy === 'price_desc') return b.price - a.price;
      if (sortBy === 'name') return a.name.localeCompare(b.name);
      if (a.isBestseller && !b.isBestseller) return -1;
      if (!a.isBestseller && b.isBestseller) return 1;
      return 0;
    });
  }, [state.dishes, discoveryCategory, dietaryFilter, searchQuery, sortBy]);

  const handleSelectVisualCategory = (catId: VisualDiscoveryFilter) => {
    setDiscoveryCategory(catId);
    soundFx.playBoxDrop();
    const catalogEl = document.getElementById('sabores');
    if (catalogEl) {
      catalogEl.scrollIntoView({ behavior: 'smooth' });
    }
  };

  // Modern, clean artisanal product card (Sections 5 & 6)
  const renderProductCard = (dish: Dish, index: number) => {
    const qty = getDishQty(dish.id);
    const bakingStyle = getDishBaking(dish.id);
    const qty3Pct = pricing.qty3DiscountPercent ?? 6;
    const qty6Pct = pricing.qty6DiscountPercent ?? 12;
    const volumeFactor = qty >= 6 ? 1 - qty6Pct / 100 : qty >= 3 ? 1 - qty3Pct / 100 : 1;
    const lineTotal = +(dish.price * qty * volumeFactor).toFixed(2);
    const hasVolumeDiscount = qty >= 3;

    // Single badge rule: max 1 featured tag on the image
    const featuredLabel = dish.isBestseller
      ? 'Favorito de la Casa'
      : dish.isChefSpecial
      ? 'Especialidad del Chef'
      : dish.isVegetarian
      ? 'Receta de la Huerta'
      : null;

    return (
      <article
        key={dish.id}
        className="group bg-white border border-[#543724]/10 hover:border-[#A66B3F]/45 rounded-2xl overflow-hidden transition-all duration-300 shadow-[0_6px_24px_-12px_rgba(84,55,36,0.08)] hover:shadow-[0_14px_34px_-12px_rgba(84,55,36,0.16)] flex flex-col justify-between"
      >
        <div>
          {liveEditMode && (
            <div className="p-3 bg-[#EFE5D6] border-b border-[#543724]/15 grid grid-cols-2 gap-2 text-[11px]">
              <div>
                <label className="block font-medium text-[#543724]">Precio ($ USD):</label>
                <input
                  type="number"
                  step="0.1"
                  value={dish.price}
                  onChange={(e) => saveDish({ ...dish, price: Number(e.target.value) })}
                  className="w-full px-2 py-1 rounded bg-white border border-[#543724]/20 font-semibold text-[#29251F]"
                />
              </div>
              <div>
                <label className="block font-medium text-[#543724]">Sello:</label>
                <input
                  type="text"
                  value={dish.sealStamp || ''}
                  onChange={(e) => saveDish({ ...dish, sealStamp: e.target.value.toUpperCase() })}
                  className="w-full px-2 py-1 rounded bg-white border border-[#543724]/20 font-mono uppercase text-[#29251F]"
                />
              </div>
            </div>
          )}

          {/* Large 4:3 Product Photograph */}
          <div className="relative overflow-hidden bg-[#EFE5D6]">
            <ProductVisual
              item={dish}
              kind="dish"
              onClick={() => onSelectDish(dish)}
              className="w-full aspect-[4/3] cursor-pointer"
            />

            {/* Single Featured Tag + Wishlist Button */}
            <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2 pointer-events-none">
              <div>
                {featuredLabel && (
                  <span className="inline-block px-3 py-1 rounded-md bg-[#F7F1E7]/95 backdrop-blur-xs text-[#543724] text-[10px] font-sans font-semibold uppercase tracking-[0.14em] border border-[#543724]/15 shadow-2xs">
                    {featuredLabel}
                  </span>
                )}
              </div>

              {onToggleWishlist && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onToggleWishlist(dish.id);
                  }}
                  title={wishlistIds.includes(dish.id) ? 'Quitar de favoritos' : 'Guardar en favoritos'}
                  className={`pointer-events-auto w-8 h-8 rounded-full flex items-center justify-center transition-colors cursor-pointer shadow-xs ${
                    wishlistIds.includes(dish.id)
                      ? 'bg-white text-[#A66B3F]'
                      : 'bg-[#F7F1E7]/90 text-[#543724] hover:bg-white'
                  }`}
                >
                  <Heart
                    className={`w-4 h-4 ${
                      wishlistIds.includes(dish.id) ? 'fill-[#A66B3F] text-[#A66B3F]' : ''
                    }`}
                  />
                </button>
              )}
            </div>
          </div>

          {/* Card Content */}
          <div className="p-5 sm:p-6 pb-4">
            <div className="flex items-start justify-between gap-3 mb-2">
              <h3
                onClick={() => onSelectDish(dish)}
                className="font-serif text-xl sm:text-[22px] text-[#543724] font-normal leading-snug cursor-pointer hover:text-[#A66B3F] transition-colors"
              >
                {dish.name}
              </h3>
              <span className="font-serif text-xl sm:text-[22px] font-semibold text-[#543724] tabular-nums shrink-0">
                ${dish.price.toFixed(2)}
              </span>
            </div>

            <p className="text-xs sm:text-sm text-[#29251F]/75 font-sans leading-relaxed line-clamp-2 mb-3">
              {dish.description}
            </p>

            {/* Quick details link */}
            <div className="flex items-center justify-between text-[11px] text-[#543724]/75 pt-1">
              <span className="font-sans">
                Sello en masa: <strong className="text-[#543724]">{dish.sealStamp}</strong>
              </span>
              <button
                type="button"
                onClick={() => onSelectDish(dish)}
                className="inline-flex items-center gap-1 text-[#A66B3F] hover:text-[#543724] font-medium transition-colors cursor-pointer"
              >
                <Eye className="w-3.5 h-3.5" />
                <span>Ver detalles</span>
              </button>
            </div>
          </div>
        </div>

        {/* Purchase Controls: Baking Option, Quantity Selector & Add to Cart Button */}
        <div className="px-5 sm:px-6 pb-5 sm:pb-6 pt-3 border-t border-[#EFE5D6] space-y-3 bg-[#FFFFFF]">
          {/* Quantity Selector + Multi-unit presets */}
          <div className="flex items-center justify-between gap-2">
            {/* Stepper */}
            <div className="flex items-center bg-[#F7F1E7] border border-[#543724]/15 rounded-lg p-0.5">
              <button
                type="button"
                onClick={() => setDishQty(dish.id, qty - 1)}
                className="w-7 h-7 rounded-md hover:bg-white text-[#543724] flex items-center justify-center transition-colors cursor-pointer"
                aria-label="Disminuir cantidad"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <span className="w-8 text-center text-xs font-sans font-semibold text-[#29251F] tabular-nums">
                {qty}
              </span>
              <button
                type="button"
                onClick={() => setDishQty(dish.id, qty + 1)}
                className="w-7 h-7 rounded-md hover:bg-white text-[#543724] flex items-center justify-center transition-colors cursor-pointer"
                aria-label="Aumentar cantidad"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Volume Quick Presets (x1, x3, x6) */}
            <div className="flex items-center gap-1">
              {[1, 3, 6].map((presetQty) => (
                <button
                  key={presetQty}
                  type="button"
                  onClick={() => setDishQty(dish.id, presetQty)}
                  className={`px-2 py-1 rounded-md text-[11px] font-sans font-medium border transition-colors cursor-pointer ${
                    qty === presetQty
                      ? 'bg-[#543724] text-[#F7F1E7] border-[#543724]'
                      : 'bg-[#F7F1E7] text-[#543724] border-[#543724]/15 hover:bg-[#EFE5D6]'
                  }`}
                >
                  x{presetQty}
                  {presetQty === 3 ? ` (-${qty3Pct}%)` : presetQty === 6 ? ` (-${qty6Pct}%)` : ''}
                </button>
              ))}
            </div>
          </div>

          {/* Subtle Baking Toggle (Recién horneada vs En casa) */}
          <div className="grid grid-cols-2 gap-1 p-0.5 bg-[#F7F1E7] rounded-lg border border-[#543724]/10 text-[11px]">
            <button
              type="button"
              onClick={() => setDishBaking(dish.id, 'horneadas_calientes')}
              className={`py-1 px-2 rounded-md font-sans flex items-center justify-center gap-1 transition-colors cursor-pointer ${
                bakingStyle === 'horneadas_calientes'
                  ? 'bg-white text-[#543724] font-semibold shadow-2xs'
                  : 'text-[#29251F]/65 hover:text-[#543724]'
              }`}
            >
              <Flame className="w-3 h-3 text-[#A66B3F]" />
              <span>Recién horneada</span>
            </button>
            <button
              type="button"
              onClick={() => setDishBaking(dish.id, 'para_hornear_en_casa')}
              className={`py-1 px-2 rounded-md font-sans flex items-center justify-center gap-1 transition-colors cursor-pointer ${
                bakingStyle === 'para_hornear_en_casa'
                  ? 'bg-white text-[#543724] font-semibold shadow-2xs'
                  : 'text-[#29251F]/65 hover:text-[#543724]'
              }`}
            >
              <Snowflake className="w-3 h-3 text-[#543724]/70" />
              <span>Hornear en casa</span>
            </button>
          </div>

          {/* Primary Add to Cart Button */}
          <button
            type="button"
            onClick={() => handleAdd(dish)}
            className="w-full py-3 px-4 rounded-xl bg-[#543724] hover:bg-[#3f291b] text-[#F7F1E7] text-xs font-sans font-semibold uppercase tracking-[0.14em] transition-all flex items-center justify-center gap-2 cursor-pointer shadow-xs"
          >
            {addedNoticeId === dish.id ? (
              <>
                <Check className="w-4 h-4 text-[#D7A64B]" />
                <span>Añadido al carrito ({qty})</span>
              </>
            ) : (
              <>
                <ShoppingBag className="w-4 h-4 text-[#D7A64B]" />
                <span>
                  Añadir al carrito · ${lineTotal.toFixed(2)}
                  {hasVolumeDiscount ? ' (Dto. aplicado)' : ''}
                </span>
              </>
            )}
          </button>
        </div>
      </article>
    );
  };

  return (
    <div id="catalogo" className="space-y-20 sm:space-y-28 py-12 sm:py-16">
      {/* =====================================================================
          5. SECCIÓN DE PRODUCTOS DESTACADOS ("Nuestros favoritos")
         ===================================================================== */}
      <section id="favoritos" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 scroll-mt-24">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10 sm:mb-12">
          <div>
            <span className="inline-block text-[11px] font-sans font-semibold uppercase tracking-[0.22em] text-[#A66B3F] mb-2">
              Selección del Obrador
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl text-[#543724] font-normal tracking-tight">
              Nuestros favoritos
            </h2>
            <p className="font-sans text-sm sm:text-base text-[#29251F]/80 mt-2 max-w-xl">
              Pequeñas obras de arte, elaboradas para disfrutar.
            </p>
          </div>

          <a
            href="#sabores"
            className="inline-flex items-center gap-2 text-xs font-sans font-semibold uppercase tracking-[0.16em] text-[#543724] hover:text-[#A66B3F] transition-colors self-start md:self-auto"
          >
            <span>Ver toda la carta ({state.dishes.length})</span>
            <ArrowRight className="w-4 h-4" />
          </a>
        </div>

        {/* Featured Products Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
          {favoriteDishes.map((dish, idx) => renderProductCard(dish, idx))}
        </div>
      </section>

      {/* =====================================================================
          6. CATEGORÍAS DEL CATÁLOGO (Visual Discovery Grid)
         ===================================================================== */}
      <section id="categorias" className="bg-[#EFE5D6]/65 py-14 sm:py-20 border-y border-[#543724]/10 scroll-mt-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-12">
            <span className="inline-block text-[11px] font-sans font-semibold uppercase tracking-[0.22em] text-[#A66B3F] mb-2">
              Colecciones Gastronómicas
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl text-[#543724] font-normal tracking-tight">
              Explora nuestras especialidades
            </h2>
            <p className="font-sans text-sm text-[#29251F]/75 mt-2">
              Selecciona una categoría para descubrir cada receta recién horneada.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
            {VISUAL_CATEGORIES.map((cat) => {
              const isSelected = discoveryCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => handleSelectVisualCategory(cat.id)}
                  className={`group text-left rounded-2xl overflow-hidden bg-white border transition-all duration-300 cursor-pointer flex flex-col ${
                    isSelected
                      ? 'border-[#543724] ring-2 ring-[#543724]/20 shadow-md'
                      : 'border-[#543724]/10 hover:border-[#A66B3F]/50 shadow-xs hover:shadow-md'
                  }`}
                >
                  <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#EFE5D6]">
                    <img
                      src={cat.image}
                      alt={cat.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#29251F]/65 via-[#29251F]/15 to-transparent" />
                    <div className="absolute bottom-3.5 left-4 right-4 flex items-end justify-between gap-2">
                      <div>
                        <h3 className="font-serif text-xl sm:text-2xl text-[#F7F1E7] font-normal leading-tight">
                          {cat.title}
                        </h3>
                        <p className="font-sans text-xs text-[#EFE5D6]/90 mt-0.5">
                          {cat.subtitle}
                        </p>
                      </div>
                      <span className="w-8 h-8 rounded-full bg-[#F7F1E7]/95 text-[#543724] flex items-center justify-center shrink-0 group-hover:bg-[#D7A64B] group-hover:text-[#29251F] transition-colors">
                        <ArrowRight className="w-4 h-4" />
                      </span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* =====================================================================
          CATÁLOGO COMPLETO FILTRABLE (#sabores / #carta)
         ===================================================================== */}
      <section id="sabores" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 scroll-mt-24">
        <div id="carta" className="-mt-24 pt-24 pointer-events-none" />

        {/* Live Edit Pricing Rules Bar (only visible when liveEditMode is active) */}
        {liveEditMode && (
          <div className="mb-8 p-4 rounded-2xl bg-[#EFE5D6] border border-[#A66B3F] text-xs grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <label className="block font-serif font-bold text-[#543724] mb-1">% Dto x3 unidades:</label>
              <input
                type="number"
                value={pricing.qty3DiscountPercent}
                onChange={(e) => updatePricingRules({ qty3DiscountPercent: Number(e.target.value) })}
                className="w-full px-2.5 py-1.5 rounded-lg bg-white border border-[#543724]/20"
              />
            </div>
            <div>
              <label className="block font-serif font-bold text-[#543724] mb-1">% Dto x6 unidades:</label>
              <input
                type="number"
                value={pricing.qty6DiscountPercent}
                onChange={(e) => updatePricingRules({ qty6DiscountPercent: Number(e.target.value) })}
                className="w-full px-2.5 py-1.5 rounded-lg bg-white border border-[#543724]/20"
              />
            </div>
            <div>
              <label className="block font-serif font-bold text-[#543724] mb-1">% Ahorro Cofres:</label>
              <input
                type="number"
                value={pricing.packDefaultSavingPercent}
                onChange={(e) => updatePricingRules({ packDefaultSavingPercent: Number(e.target.value) })}
                className="w-full px-2.5 py-1.5 rounded-lg bg-white border border-[#543724]/20"
              />
            </div>
            <div>
              <label className="block font-serif font-bold text-[#543724] mb-1">Envío Gratis desde ($):</label>
              <input
                type="number"
                value={pricing.freeShippingThreshold}
                onChange={(e) => updatePricingRules({ freeShippingThreshold: Number(e.target.value) })}
                className="w-full px-2.5 py-1.5 rounded-lg bg-white border border-[#543724]/20"
              />
            </div>
          </div>
        )}

        {/* Pairing Notification Banner when a dish is added */}
        <AnimatePresence>
          {activeUpsellDish && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="mb-8 p-4 sm:p-5 rounded-2xl bg-white border border-[#D7A64B] shadow-md flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4"
            >
              <div className="flex items-center gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-[#EFE5D6] text-[#543724] flex items-center justify-center shrink-0">
                  <Sparkles className="w-5 h-5 text-[#A66B3F]" />
                </div>
                <div>
                  <span className="text-[11px] font-sans font-semibold uppercase tracking-[0.15em] text-[#A66B3F] block">
                    Añadido al carrito · {activeUpsellDish.name}
                  </span>
                  <p className="text-xs sm:text-sm text-[#29251F] mt-0.5">
                    Maridaje sugerido por nuestro chef:{' '}
                    <strong className="text-[#543724]">
                      {activeUpsellDish.pairingSauce || 'Ají de Piedra Quiteño con Tomate de Árbol'}
                    </strong>
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 w-full lg:w-auto justify-end">
                {getRecommendedSaucesForDish(activeUpsellDish).map((sauce) => {
                  const isAdded = addedUpsellSauceIds.includes(sauce.id);
                  return (
                    <button
                      key={sauce.id}
                      type="button"
                      onClick={() => handleAddSauce(sauce)}
                      className={`px-3.5 py-2 rounded-xl text-xs font-sans font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
                        isAdded
                          ? 'bg-[#543724] text-[#F7F1E7]'
                          : 'bg-[#F7F1E7] hover:bg-[#EFE5D6] text-[#543724] border border-[#543724]/15'
                      }`}
                    >
                      {isAdded ? <Check className="w-3.5 h-3.5 text-[#D7A64B]" /> : <Plus className="w-3.5 h-3.5" />}
                      <span>
                        {isAdded ? `${sauce.name} añadida` : `Sumar ${sauce.name} (+$${sauce.price.toFixed(2)})`}
                      </span>
                    </button>
                  );
                })}
                <button
                  type="button"
                  onClick={() => setActiveUpsellDish(null)}
                  className="p-2 text-[#29251F]/60 hover:text-[#543724] cursor-pointer"
                  aria-label="Cerrar sugerencia"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Catalog Header & Filter Bar */}
        <div className="space-y-5 mb-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <span className="inline-block text-[11px] font-sans font-semibold uppercase tracking-[0.22em] text-[#A66B3F] mb-2">
                Carta Gastronómica Completa
              </span>
              <h2 className="font-serif text-3xl sm:text-4xl text-[#543724] font-normal tracking-tight">
                Nuestros sabores
              </h2>
            </div>

            {/* Search & Sort Controls */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
              <div className="relative min-w-[240px] sm:min-w-[280px]">
                <Search className="w-4 h-4 text-[#543724]/60 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Buscar sabor o ingrediente..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-8 py-2 text-xs rounded-xl bg-white border border-[#543724]/15 text-[#29251F] placeholder:text-[#29251F]/45 focus:outline-none focus:border-[#543724]"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#543724]/60 hover:text-[#543724] cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="px-3.5 py-2 text-xs rounded-xl bg-white border border-[#543724]/15 text-[#543724] font-sans font-medium focus:outline-none cursor-pointer"
              >
                <option value="popularity">Ordenar: Destacados</option>
                <option value="price_asc">Precio: menor a mayor</option>
                <option value="price_desc">Precio: mayor a menor</option>
                <option value="name">Nombre (A-Z)</option>
              </select>
            </div>
          </div>

          {/* Category Filter Navigation Bar */}
          <div className="flex items-center justify-between flex-wrap gap-3 pt-2 border-t border-[#543724]/10">
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-1">
              {[
                { id: 'all', label: 'Todos los sabores' },
                { id: 'carne', label: 'Empanadas de carne' },
                { id: 'pollo', label: 'Empanadas de pollo' },
                { id: 'queso', label: 'Empanadas de queso' },
                { id: 'especialidades', label: 'Especialidades de la casa' },
                { id: 'tradicionales', label: 'Empanadas tradicionales' },
                { id: 'salsas', label: 'Salsas artesanales' },
              ].map((tab) => {
                const active = discoveryCategory === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setDiscoveryCategory(tab.id as VisualDiscoveryFilter)}
                    className={`px-3.5 py-2 rounded-xl text-xs font-sans font-medium whitespace-nowrap transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#543724] text-[#F7F1E7] shadow-2xs'
                        : 'bg-white text-[#543724] border border-[#543724]/12 hover:bg-[#EFE5D6]'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {/* Subtle Dietary Filters */}
            {discoveryCategory !== 'salsas' && (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setDietaryFilter(dietaryFilter === 'vegetarian' ? 'all' : 'vegetarian')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-sans flex items-center gap-1 border transition-colors cursor-pointer ${
                    dietaryFilter === 'vegetarian'
                      ? 'bg-[#543724] text-[#F7F1E7] border-[#543724]'
                      : 'bg-white text-[#29251F]/80 border-[#543724]/12 hover:bg-[#EFE5D6]'
                  }`}
                >
                  <Leaf className="w-3.5 h-3.5 text-[#A66B3F]" />
                  <span>Vegetariana</span>
                </button>
                <button
                  type="button"
                  onClick={() => setDietaryFilter(dietaryFilter === 'spicy' ? 'all' : 'spicy')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-sans flex items-center gap-1 border transition-colors cursor-pointer ${
                    dietaryFilter === 'spicy'
                      ? 'bg-[#543724] text-[#F7F1E7] border-[#543724]'
                      : 'bg-white text-[#29251F]/80 border-[#543724]/12 hover:bg-[#EFE5D6]'
                  }`}
                >
                  <Flame className="w-3.5 h-3.5 text-[#A66B3F]" />
                  <span>Toque Picante</span>
                </button>
              </div>
            )}
          </div>
        </div>

        {/* If "Salsas artesanales" is selected, display the Artisanal Sauces Grid */}
        {discoveryCategory === 'salsas' ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {state.sauces.map((sauce) => {
              const isAdded = addedUpsellSauceIds.includes(sauce.id);
              return (
                <div
                  key={sauce.id}
                  className="bg-white rounded-2xl border border-[#543724]/10 p-5 flex flex-col justify-between shadow-xs hover:shadow-md transition-all"
                >
                  <div>
                    {liveEditMode && (
                      <div className="mb-3 p-2 rounded-lg bg-[#EFE5D6] text-[11px]">
                        <label className="block font-bold text-[#543724]">Precio Salsa ($):</label>
                        <input
                          type="number"
                          step="0.1"
                          value={sauce.price}
                          onChange={(e) => saveSauce({ ...sauce, price: Number(e.target.value) })}
                          className="w-full px-2 py-1 rounded bg-white border border-[#543724]/20"
                        />
                      </div>
                    )}
                    <ProductVisual
                      item={sauce}
                      kind="sauce"
                      className="w-full aspect-[4/3] rounded-xl mb-4"
                    />
                    <div className="flex items-start justify-between gap-2 mb-1.5">
                      <h3 className="font-serif text-lg text-[#543724] font-normal">{sauce.name}</h3>
                      <span className="font-serif text-lg font-semibold text-[#543724] tabular-nums">
                        ${sauce.price.toFixed(2)}
                      </span>
                    </div>
                    <p className="text-xs text-[#29251F]/75 font-sans leading-relaxed mb-4">
                      {sauce.description}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleAddSauce(sauce)}
                    className="w-full py-2.5 px-4 rounded-xl bg-[#543724] hover:bg-[#3f291b] text-[#F7F1E7] text-xs font-sans font-semibold uppercase tracking-[0.14em] transition-colors flex items-center justify-center gap-2 cursor-pointer"
                  >
                    {isAdded ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-[#D7A64B]" />
                        <span>Salsa añadida</span>
                      </>
                    ) : (
                      <>
                        <Plus className="w-3.5 h-3.5 text-[#D7A64B]" />
                        <span>Añadir · ${sauce.price.toFixed(2)}</span>
                      </>
                    )}
                  </button>
                </div>
              );
            })}
          </div>
        ) : filteredDishes.length === 0 ? (
          <div className="text-center py-14 bg-white rounded-2xl border border-[#543724]/10 p-8">
            <p className="font-serif text-xl text-[#543724] mb-2">
              No encontramos empanadas con ese filtro
            </p>
            <p className="text-xs text-[#29251F]/70 mb-4">
              Prueba restableciendo los filtros para explorar toda nuestra carta artesanal.
            </p>
            <button
              type="button"
              onClick={() => {
                setDiscoveryCategory('all');
                setDietaryFilter('all');
                setSearchQuery('');
              }}
              className="px-5 py-2.5 rounded-xl bg-[#543724] text-[#F7F1E7] text-xs font-sans font-semibold uppercase tracking-wider cursor-pointer"
            >
              Mostrar todos los sabores
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {filteredDishes.map((dish, idx) => renderProductCard(dish, idx))}
          </div>
        )}
      </section>

      {/* =====================================================================
          7. SECCIÓN DE COFRES Y PACKS ("Momentos que saben mejor compartidos.")
         ===================================================================== */}
      <section id="packs" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 scroll-mt-24">
        <div className="rounded-3xl bg-[#EFE5D6] border border-[#543724]/12 overflow-hidden shadow-sm">
          {/* Top Editorial Banner of Cofres & Packs */}
          <div className="grid grid-cols-1 lg:grid-cols-12 items-center">
            <div className="lg:col-span-6 p-7 sm:p-10 lg:p-12 space-y-5">
              <span className="inline-block text-[11px] font-sans font-semibold uppercase tracking-[0.22em] text-[#A66B3F]">
                Cofres & Packs de Degustación
              </span>

              <h2 className="font-serif text-3xl sm:text-4xl lg:text-[42px] text-[#543724] font-normal leading-[1.12] tracking-tight">
                Momentos que saben mejor compartidos.
              </h2>

              <p className="font-sans text-sm sm:text-base text-[#29251F]/80 leading-relaxed">
                Presentamos nuestras empanadas en cofres térmicos artesanales junto a nuestras salsas en piedra, ideales para reuniones, regalos gastronómicos o disfrutar en familia.
              </p>

              {/* 4 Key Commercial Highlights required by brief */}
              <div className="grid grid-cols-2 gap-3 pt-2">
                <div className="p-3.5 rounded-xl bg-[#F7F1E7] border border-[#543724]/10">
                  <span className="font-serif text-base font-semibold text-[#543724] block">
                    Packs de 3 unidades
                  </span>
                  <span className="text-xs text-[#29251F]/75 font-sans">
                    -{pricing.qty3DiscountPercent}% de ahorro directo
                  </span>
                </div>
                <div className="p-3.5 rounded-xl bg-[#F7F1E7] border border-[#543724]/10">
                  <span className="font-serif text-base font-semibold text-[#543724] block">
                    Packs de 6 unidades
                  </span>
                  <span className="text-xs text-[#29251F]/75 font-sans">
                    -{pricing.qty6DiscountPercent}% de ahorro directo
                  </span>
                </div>
                <div className="p-3.5 rounded-xl bg-[#F7F1E7] border border-[#543724]/10">
                  <span className="font-serif text-base font-semibold text-[#543724] block">
                    Cofres de degustación
                  </span>
                  <span className="text-xs text-[#29251F]/75 font-sans">
                    De 3, 6, 12 y 24 empanadas + salsas
                  </span>
                </div>
                <div className="p-3.5 rounded-xl bg-[#F7F1E7] border border-[#543724]/10">
                  <span className="font-serif text-base font-semibold text-[#543724] block">
                    Descuentos por volumen
                  </span>
                  <span className="text-xs text-[#29251F]/75 font-sans">
                    Hasta -{pricing.packDefaultSavingPercent}% en cofres familiares
                  </span>
                </div>
              </div>

              <div className="pt-2">
                <a
                  href="#armar-caja"
                  onClick={(e) => {
                    if (onOpenBoxBuilder) {
                      e.preventDefault();
                      onOpenBoxBuilder();
                    }
                  }}
                  className="inline-flex items-center gap-2.5 px-7 py-4 rounded-xl bg-[#543724] hover:bg-[#3f291b] text-[#F7F1E7] text-xs font-sans font-semibold uppercase tracking-[0.16em] transition-all shadow-sm cursor-pointer"
                >
                  <Package className="w-4 h-4 text-[#D7A64B]" />
                  <span>DESCUBRIR NUESTROS PACKS</span>
                  <ArrowRight className="w-4 h-4" />
                </a>
              </div>
            </div>

            {/* Right: Studio Photography of Tasting Box */}
            <div className="lg:col-span-6 h-full">
              <div className="relative aspect-[4/3] lg:aspect-auto lg:h-[480px] w-full overflow-hidden bg-[#543724]">
                <img
                  src="/src/assets/images/satuco_cofre_degustacion_1794015855771.jpg"
                  alt="Cofres y packs gastronómicos SATUCO"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#29251F]/40 via-transparent to-transparent" />
              </div>
            </div>
          </div>

          {/* Tasting Box Cards Row */}
          <div className="p-6 sm:p-10 bg-[#F7F1E7]/75 border-t border-[#543724]/10">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {state.packs.map((pack) => {
                const isPackAdded = addedPackNoticeId === pack.id;
                const savingAmount = pack.originalPrice
                  ? +(pack.originalPrice - pack.price).toFixed(2)
                  : 0;

                return (
                  <div
                    key={pack.id}
                    className="bg-white rounded-2xl border border-[#543724]/12 p-5 flex flex-col justify-between shadow-xs hover:shadow-md transition-all"
                  >
                    <div>
                      {liveEditMode && (
                        <div className="mb-3 p-2 rounded-lg bg-[#EFE5D6] text-[11px]">
                          <label className="block font-bold text-[#543724]">Precio Pack ($):</label>
                          <input
                            type="number"
                            step="0.5"
                            value={pack.price}
                            onChange={(e) => savePack({ ...pack, price: Number(e.target.value) })}
                            className="w-full px-2 py-1 rounded bg-white border border-[#543724]/20"
                          />
                        </div>
                      )}

                      <div className="relative mb-3.5 overflow-hidden rounded-xl bg-[#EFE5D6]">
                        <ProductVisual
                          item={pack}
                          kind="pack"
                          compact
                          className="w-full aspect-[4/3]"
                        />
                        {pack.tag && (
                          <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-md bg-[#F7F1E7]/95 text-[#543724] text-[10px] font-sans font-semibold uppercase tracking-wider border border-[#543724]/15">
                            {pack.tag}
                          </span>
                        )}
                      </div>

                      <span className="text-[10px] font-sans font-semibold uppercase tracking-[0.16em] text-[#A66B3F] block mb-1">
                        {pack.empanadasCount} Empanadas · {pack.saucesCount} Salsas
                      </span>

                      <h3 className="font-serif text-xl text-[#543724] font-normal mb-1.5">
                        {pack.name}
                      </h3>

                      <p className="text-xs text-[#29251F]/75 font-sans leading-relaxed line-clamp-2 mb-4">
                        {pack.description}
                      </p>
                    </div>

                    <div className="pt-3 border-t border-[#EFE5D6] space-y-3">
                      <div className="flex items-baseline justify-between">
                        <div className="flex items-baseline gap-1.5">
                          <span className="font-serif text-2xl font-semibold text-[#543724] tabular-nums">
                            ${pack.price.toFixed(2)}
                          </span>
                          {pack.originalPrice && (
                            <span className="text-xs text-[#29251F]/45 line-through tabular-nums">
                              ${pack.originalPrice.toFixed(2)}
                            </span>
                          )}
                        </div>
                        {savingAmount > 0 && (
                          <span className="text-[11px] font-sans font-semibold text-[#A66B3F] flex items-center gap-0.5">
                            <Tag className="w-3 h-3" />
                            Ahorras ${savingAmount.toFixed(2)}
                          </span>
                        )}
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => handleAddPack(pack)}
                          className="py-2.5 px-3 rounded-xl bg-[#543724] hover:bg-[#3f291b] text-[#F7F1E7] text-[11px] font-sans font-semibold uppercase tracking-wider transition-colors flex items-center justify-center gap-1 cursor-pointer"
                        >
                          {isPackAdded ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-[#D7A64B]" />
                              <span>Añadido</span>
                            </>
                          ) : (
                            <>
                              <ShoppingBag className="w-3.5 h-3.5 text-[#D7A64B]" />
                              <span>Añadir</span>
                            </>
                          )}
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            if (onOpenBoxBuilder) onOpenBoxBuilder();
                          }}
                          className="py-2.5 px-3 rounded-xl bg-[#F7F1E7] hover:bg-[#EFE5D6] text-[#543724] border border-[#543724]/15 text-[11px] font-sans font-semibold uppercase tracking-wider transition-colors cursor-pointer"
                        >
                          Personalizar
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
