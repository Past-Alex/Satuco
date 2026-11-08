import { useState, useRef, useEffect } from 'react';
import {
  ShoppingBag,
  Search,
  MapPin,
  Menu as MenuIcon,
  X,
  Heart,
  Settings,
  LayoutGrid,
  Truck,
} from 'lucide-react';
import { useCustomization } from '../context/CustomizationContext';
import { Dish } from '../types/restaurant';
import ProductVisual from './ProductVisual';

export type StoreNavView = 'tienda' | 'packs' | 'box_builder' | 'salsas' | 'pasarela' | 'rastreo' | 'maison';

interface NavbarProps {
  cartCount: number;
  cartSubtotal?: number;
  wishlistCount?: number;
  activeView?: StoreNavView;
  onSelectView?: (view: StoreNavView) => void;
  onOpenCart: () => void;
  onOpenWishlist?: () => void;
  onOpenAddressModal: () => void;
  onOpenTasteQuiz: () => void;
  onOpenAdmin: () => void;
  onOpenSectionsManager?: () => void;
  onOpenCatalog: () => void;
  onOpenPaymentGateway: () => void;
  onOpenOrderTracking?: () => void;
  onQuickAddDish?: (dish: Dish) => void;
  onSelectDish?: (dish: Dish) => void;
  selectedAddress: string;
  searchQuery: string;
  onSearchChange: (q: string) => void;
}

export default function Navbar({
  cartCount,
  wishlistCount = 0,
  onSelectView,
  onOpenCart,
  onOpenWishlist,
  onOpenAddressModal,
  onOpenAdmin,
  onOpenSectionsManager,
  onOpenCatalog,
  onOpenOrderTracking,
  onQuickAddDish,
  onSelectDish,
  selectedAddress,
  searchQuery,
  onSearchChange,
}: NavbarProps) {
  const { state, isAdmin } = useCustomization();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const searchContainerRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const freeShippingThreshold =
    state.pricingRules?.freeShippingThreshold ?? state.restaurantInfo.freeShippingThreshold ?? 20;
  const couponCode = state.restaurantInfo.couponCode || 'SATUCO10';
  const couponDiscount = state.restaurantInfo.couponDiscountPercent ?? 10;

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (searchContainerRef.current && !searchContainerRef.current.contains(e.target as Node)) {
        setSearchOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (searchOpen && searchInputRef.current) {
      searchInputRef.current.focus();
    }
  }, [searchOpen]);

  const searchResults = searchQuery.trim()
    ? state.dishes
        .filter(
          (d) =>
            d.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            d.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
            d.sealStamp?.toLowerCase().includes(searchQuery.toLowerCase())
        )
        .slice(0, 5)
    : [];

  const scrollToAnchor = (id: string, fallbackView?: StoreNavView) => {
    setMobileMenuOpen(false);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
      return;
    }
    if (fallbackView && onSelectView) {
      onSelectView(fallbackView);
    } else {
      onOpenCatalog();
    }
  };

  return (
    <header className="sticky top-0 left-0 right-0 z-40 satuco-wood shadow-[0_8px_24px_-12px_rgba(0,0,0,0.6)] border-b-4 border-[#FFCD00] transition-colors">
      {/* Barra promocional superior única y discreta */}
      <div className="bg-[#FFCD00] text-[#16120E] text-[11px] sm:text-xs py-2 px-4 font-bold uppercase tracking-wider">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          <p className="mx-auto sm:mx-0 text-center sm:text-left font-sans tracking-wide truncate">
            Envío GRATIS desde ${freeShippingThreshold} <span className="mx-2 opacity-40">|</span> Utiliza{' '}
            <strong className="font-black bg-[#16120E] text-[#FFCD00] px-1.5 py-0.5 rounded">{couponCode}</strong> y ahorra {couponDiscount}%
          </p>

          <div className="hidden sm:flex items-center gap-5 text-[11px] text-[#16120E] shrink-0">
            <button
              type="button"
              onClick={onOpenAddressModal}
              className="flex items-center gap-1.5 hover:underline transition-colors cursor-pointer whitespace-nowrap"
              title="Seleccionar zona de entrega"
            >
              <MapPin className="w-3.5 h-3.5" />
              <span className="max-w-[190px] truncate">{selectedAddress || 'Quito · Cumbayá · Samborondón'}</span>
            </button>

            <span className="opacity-30">·</span>

            <button
              type="button"
              onClick={() => {
                if (onOpenOrderTracking) onOpenOrderTracking();
                else if (onSelectView) onSelectView('rastreo');
              }}
              className="flex items-center gap-1 hover:underline transition-colors cursor-pointer whitespace-nowrap"
            >
              <Truck className="w-3.5 h-3.5" />
              <span>Rastrear pedido</span>
            </button>
          </div>
        </div>
      </div>

      {/* Header principal */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 sm:h-24 flex items-center justify-between gap-3 sm:gap-6">
        {/* Zone 1: Logotipo SATUCO */}
        <a
          href="#catalogo"
          onClick={(e) => {
            e.preventDefault();
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="relative shrink-0 self-start mt-1 sm:mt-1.5"
          aria-label={state.restaurantInfo.name || 'Satuco Las Empanadas'}
        >
          <img
            src="/brand/satuco-logo-dark.png"
            alt={state.restaurantInfo.name || 'Satuco Las Empanadas'}
            className="h-[76px] sm:h-[112px] w-auto drop-shadow-[0_6px_10px_rgba(0,0,0,0.55)] hover:scale-[1.03] transition-transform"
          />
        </a>

        {/* Zone 2: Navegación Principal */}
        <nav className="hidden lg:flex items-center gap-7 text-[13px] font-extrabold uppercase tracking-wider text-white">
          <button
            type="button"
            onClick={() => scrollToAnchor('favoritos', 'tienda')}
            className="uppercase hover:text-[#FFCD00] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Tienda
          </button>
          <button
            type="button"
            onClick={() => scrollToAnchor('sabores', 'tienda')}
            className="uppercase hover:text-[#FFCD00] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Nuestros sabores
          </button>
          <button
            type="button"
            onClick={() => scrollToAnchor('packs', 'packs')}
            className="uppercase hover:text-[#FFCD00] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Cofres y packs
          </button>
          <button
            type="button"
            onClick={() => scrollToAnchor('historia', 'maison')}
            className="uppercase hover:text-[#FFCD00] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Nuestra historia
          </button>
          <button
            type="button"
            onClick={() => scrollToAnchor('contacto')}
            className="uppercase hover:text-[#FFCD00] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Contacto
          </button>
        </nav>

        {/* Zone 3: Controles de Buscador, Favoritos y Carrito */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0" ref={searchContainerRef}>
          {/* Buscador */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setSearchOpen((prev) => !prev)}
              className="w-10 h-10 rounded-full hover:bg-white/10 text-white flex items-center justify-center transition-colors cursor-pointer"
              aria-label="Buscar empanadas"
              title="Buscar en el catálogo"
            >
              <Search className="w-4 h-4" />
            </button>

            {searchOpen && (
              <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-2xl bg-white border border-[#1C1712]/15 shadow-xl p-3 z-50">
                <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-[#FFFBF0] border border-[#1C1712]/15">
                  <Search className="w-4 h-4 text-[#9A6B00] shrink-0" />
                  <input
                    ref={searchInputRef}
                    type="text"
                    value={searchQuery}
                    onChange={(e) => onSearchChange(e.target.value)}
                    placeholder="Buscar lomo, queso, seco lojano..."
                    className="w-full bg-transparent text-sm text-[#16120E] placeholder:text-[#16120E]/50 focus:outline-none"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => onSearchChange('')}
                      className="text-xs text-[#16120E]/50 hover:text-[#16120E] cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                {searchQuery.trim().length > 0 && (
                  <div className="mt-2 max-h-72 overflow-y-auto divide-y divide-[#FFF4D1]">
                    {searchResults.length === 0 ? (
                      <div className="py-6 text-center text-xs text-[#16120E]/60">
                        No encontramos empanadas con &ldquo;{searchQuery}&rdquo;
                      </div>
                    ) : (
                      searchResults.map((dish) => (
                        <div
                          key={dish.id}
                          className="py-2.5 px-2 hover:bg-[#FFFBF0] rounded-xl flex items-center justify-between gap-3 transition-colors"
                        >
                          <div
                            onClick={() => {
                              setSearchOpen(false);
                              if (onSelectDish) onSelectDish(dish);
                            }}
                            className="flex items-center gap-3 min-w-0 flex-1 cursor-pointer"
                          >
                            <ProductVisual
                              item={dish}
                              kind="dish"
                              compact
                              className="w-12 h-10 rounded-lg shrink-0"
                            />
                            <div className="min-w-0">
                              <div className="text-xs font-medium text-[#16120E] truncate">{dish.name}</div>
                              <div className="text-xs text-[#9A6B00] font-semibold tabular-nums">
                                ${dish.price.toFixed(2)} USD
                              </div>
                            </div>
                          </div>
                          {onQuickAddDish && (
                            <button
                              type="button"
                              onClick={() => onQuickAddDish(dish)}
                              className="px-2.5 py-1.5 rounded-lg bg-[#1C1712] hover:bg-[#9A6B00] text-white text-xs font-medium transition-colors cursor-pointer shrink-0"
                            >
                              Añadir
                            </button>
                          )}
                        </div>
                      ))
                    )}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Favoritos */}
          {onOpenWishlist && (
            <button
              type="button"
              onClick={onOpenWishlist}
              className="relative w-10 h-10 rounded-full hover:bg-white/10 text-white flex items-center justify-center transition-colors cursor-pointer"
              aria-label="Mis favoritos"
              title="Favoritos guardados"
            >
              <Heart className="w-4 h-4" />
              {wishlistCount > 0 && (
                <span className="absolute top-1.5 right-1.5 w-4 h-4 rounded-full bg-[#FFCD00] text-[#16120E] text-[10px] font-semibold flex items-center justify-center tabular-nums">
                  {wishlistCount}
                </span>
              )}
            </button>
          )}

          {/* Carrito */}
          <button
            type="button"
            onClick={onOpenCart}
            className="h-10 px-3 sm:px-4 rounded-full bg-[#FFCD00] hover:bg-white text-[#16120E] flex items-center gap-2 text-xs sm:text-sm font-extrabold uppercase transition-colors cursor-pointer whitespace-nowrap shrink-0"
            aria-label="Abrir carrito de compras"
          >
            <ShoppingBag className="w-4 h-4" />
            <span className="hidden sm:inline">Carrito</span>
            <span className="px-1.5 py-0.5 rounded-full bg-[#16120E] text-[#FFCD00] text-xs font-semibold tabular-nums">
              {cartCount}
            </span>
          </button>

          {/* Menú Hamburguesa Móvil */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="lg:hidden w-10 h-10 rounded-full hover:bg-white/10 text-white flex items-center justify-center transition-colors cursor-pointer"
            aria-label="Menú principal"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <MenuIcon className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Menú Desplegable Móvil */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-[#16120E] border-t border-white/10 px-4 py-5 space-y-4">
          <div className="flex flex-col space-y-1 text-base font-bold uppercase tracking-wide text-white">
            <button
              type="button"
              onClick={() => scrollToAnchor('favoritos', 'tienda')}
              className="uppercase py-2.5 px-3 rounded-xl hover:bg-[#FFCD00] hover:text-[#16120E] text-left transition-colors"
            >
              Tienda
            </button>
            <button
              type="button"
              onClick={() => scrollToAnchor('sabores', 'tienda')}
              className="uppercase py-2.5 px-3 rounded-xl hover:bg-[#FFCD00] hover:text-[#16120E] text-left transition-colors"
            >
              Nuestros sabores
            </button>
            <button
              type="button"
              onClick={() => scrollToAnchor('packs', 'packs')}
              className="uppercase py-2.5 px-3 rounded-xl hover:bg-[#FFCD00] hover:text-[#16120E] text-left transition-colors"
            >
              Cofres y packs
            </button>
            <button
              type="button"
              onClick={() => scrollToAnchor('armar-caja', 'box_builder')}
              className="uppercase py-2.5 px-3 rounded-xl hover:bg-[#FFCD00] hover:text-[#16120E] text-left transition-colors"
            >
              Armador de cajas 3D
            </button>
            <button
              type="button"
              onClick={() => scrollToAnchor('historia', 'maison')}
              className="uppercase py-2.5 px-3 rounded-xl hover:bg-[#FFCD00] hover:text-[#16120E] text-left transition-colors"
            >
              Nuestra historia
            </button>
            <button
              type="button"
              onClick={() => scrollToAnchor('contacto')}
              className="uppercase py-2.5 px-3 rounded-xl hover:bg-[#FFCD00] hover:text-[#16120E] text-left transition-colors"
            >
              Contacto
            </button>
          </div>

          <div className="pt-3 border-t border-white/10 flex flex-col gap-2 text-xs text-[#1C1712]">
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenAddressModal();
              }}
              className="py-2.5 px-3 rounded-xl bg-[#FFF4D1] flex items-center justify-between gap-2"
            >
              <span className="flex items-center gap-2 truncate">
                <MapPin className="w-4 h-4 text-[#9A6B00] shrink-0" />
                <span className="truncate">{selectedAddress}</span>
              </span>
              <span className="font-semibold text-[#9A6B00] shrink-0">Cambiar</span>
            </button>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  if (onOpenOrderTracking) onOpenOrderTracking();
                  else if (onSelectView) onSelectView('rastreo');
                }}
                className="py-2.5 px-3 rounded-xl bg-white border border-[#1C1712]/10 flex items-center justify-center gap-1.5 font-medium"
              >
                <Truck className="w-3.5 h-3.5 text-[#9A6B00]" />
                <span>Rastrear pedido</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  if (onOpenSectionsManager) onOpenSectionsManager();
                  else onOpenAdmin();
                }}
                className="py-2.5 px-3 rounded-xl bg-white border border-[#1C1712]/10 flex items-center justify-center gap-1.5 font-medium"
              >
                {isAdmin ? <LayoutGrid className="w-3.5 h-3.5 text-[#9A6B00]" /> : <Settings className="w-3.5 h-3.5 text-[#9A6B00]" />}
                <span>Personalizar web</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
