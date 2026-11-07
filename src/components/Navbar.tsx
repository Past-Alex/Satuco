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
    <header className="sticky top-0 left-0 right-0 z-40 bg-[#F7F1E7]/95 backdrop-blur-md border-b border-[#543724]/10 transition-colors">
      {/* Barra promocional superior única y discreta */}
      <div className="bg-[#543724] text-[#F7F1E7] text-[11px] sm:text-xs py-2 px-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          <p className="mx-auto sm:mx-0 text-center sm:text-left font-sans tracking-wide truncate">
            Envío GRATIS desde ${freeShippingThreshold} <span className="mx-2 opacity-40">|</span> Utiliza{' '}
            <strong className="font-semibold text-[#D7A64B]">{couponCode}</strong> y ahorra {couponDiscount}%
          </p>

          <div className="hidden sm:flex items-center gap-5 text-[11px] text-[#EFE5D6]/90 shrink-0">
            <button
              type="button"
              onClick={onOpenAddressModal}
              className="flex items-center gap-1.5 hover:text-white transition-colors cursor-pointer whitespace-nowrap"
              title="Seleccionar zona de entrega"
            >
              <MapPin className="w-3.5 h-3.5 text-[#D7A64B]" />
              <span className="max-w-[190px] truncate">{selectedAddress || 'Quito · Cumbayá · Samborondón'}</span>
            </button>

            <span className="opacity-30">·</span>

            <button
              type="button"
              onClick={() => {
                if (onOpenOrderTracking) onOpenOrderTracking();
                else if (onSelectView) onSelectView('rastreo');
              }}
              className="flex items-center gap-1 hover:text-white transition-colors cursor-pointer whitespace-nowrap"
            >
              <Truck className="w-3.5 h-3.5 text-[#D7A64B]" />
              <span>Rastrear pedido</span>
            </button>
          </div>
        </div>
      </div>

      {/* Header principal */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-20 flex items-center justify-between gap-6">
        {/* Zone 1: Logotipo SATUCO */}
        <a
          href="#catalogo"
          onClick={(e) => {
            e.preventDefault();
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="text-2xl sm:text-3xl font-serif font-semibold tracking-[0.18em] text-[#543724] whitespace-nowrap shrink-0"
        >
          {state.restaurantInfo.name || 'SATUCO'}
        </a>

        {/* Zone 2: Navegación Principal */}
        <nav className="hidden lg:flex items-center gap-8 text-sm font-medium text-[#29251F]">
          <button
            type="button"
            onClick={() => scrollToAnchor('favoritos', 'tienda')}
            className="hover:text-[#A66B3F] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Tienda
          </button>
          <button
            type="button"
            onClick={() => scrollToAnchor('sabores', 'tienda')}
            className="hover:text-[#A66B3F] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Nuestros sabores
          </button>
          <button
            type="button"
            onClick={() => scrollToAnchor('packs', 'packs')}
            className="hover:text-[#A66B3F] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Cofres y packs
          </button>
          <button
            type="button"
            onClick={() => scrollToAnchor('historia', 'maison')}
            className="hover:text-[#A66B3F] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Nuestra historia
          </button>
          <button
            type="button"
            onClick={() => scrollToAnchor('contacto')}
            className="hover:text-[#A66B3F] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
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
              className="w-10 h-10 rounded-full hover:bg-[#EFE5D6] text-[#543724] flex items-center justify-center transition-colors cursor-pointer"
              aria-label="Buscar empanadas"
              title="Buscar en el catálogo"
            >
              <Search className="w-4 h-4" />
            </button>

            {searchOpen && (
              <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-2xl bg-white border border-[#543724]/15 shadow-xl p-3 z-50">
                <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-[#F7F1E7] border border-[#543724]/15">
                  <Search className="w-4 h-4 text-[#A66B3F] shrink-0" />
                  <input
                    ref={searchInputRef}
                    type="text"
                    value={searchQuery}
                    onChange={(e) => onSearchChange(e.target.value)}
                    placeholder="Buscar lomo, queso, seco lojano..."
                    className="w-full bg-transparent text-sm text-[#29251F] placeholder:text-[#29251F]/50 focus:outline-none"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => onSearchChange('')}
                      className="text-xs text-[#29251F]/50 hover:text-[#29251F] cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                {searchQuery.trim().length > 0 && (
                  <div className="mt-2 max-h-72 overflow-y-auto divide-y divide-[#EFE5D6]">
                    {searchResults.length === 0 ? (
                      <div className="py-6 text-center text-xs text-[#29251F]/60">
                        No encontramos empanadas con &ldquo;{searchQuery}&rdquo;
                      </div>
                    ) : (
                      searchResults.map((dish) => (
                        <div
                          key={dish.id}
                          className="py-2.5 px-2 hover:bg-[#F7F1E7] rounded-xl flex items-center justify-between gap-3 transition-colors"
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
                              <div className="text-xs font-medium text-[#29251F] truncate">{dish.name}</div>
                              <div className="text-xs text-[#A66B3F] font-semibold tabular-nums">
                                ${dish.price.toFixed(2)} USD
                              </div>
                            </div>
                          </div>
                          {onQuickAddDish && (
                            <button
                              type="button"
                              onClick={() => onQuickAddDish(dish)}
                              className="px-2.5 py-1.5 rounded-lg bg-[#543724] hover:bg-[#A66B3F] text-white text-xs font-medium transition-colors cursor-pointer shrink-0"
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
              className="relative w-10 h-10 rounded-full hover:bg-[#EFE5D6] text-[#543724] flex items-center justify-center transition-colors cursor-pointer"
              aria-label="Mis favoritos"
              title="Favoritos guardados"
            >
              <Heart className="w-4 h-4" />
              {wishlistCount > 0 && (
                <span className="absolute top-1.5 right-1.5 w-4 h-4 rounded-full bg-[#A66B3F] text-white text-[10px] font-semibold flex items-center justify-center tabular-nums">
                  {wishlistCount}
                </span>
              )}
            </button>
          )}

          {/* Carrito */}
          <button
            type="button"
            onClick={onOpenCart}
            className="h-10 px-4 rounded-full bg-[#543724] hover:bg-[#A66B3F] text-white flex items-center gap-2 text-xs sm:text-sm font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0"
            aria-label="Abrir carrito de compras"
          >
            <ShoppingBag className="w-4 h-4 text-[#D7A64B]" />
            <span>Carrito</span>
            <span className="px-1.5 py-0.5 rounded-full bg-white/15 text-white text-xs font-semibold tabular-nums">
              {cartCount}
            </span>
          </button>

          {/* Menú Hamburguesa Móvil */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="lg:hidden w-10 h-10 rounded-full hover:bg-[#EFE5D6] text-[#543724] flex items-center justify-center transition-colors cursor-pointer"
            aria-label="Menú principal"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <MenuIcon className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Menú Desplegable Móvil */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-[#F7F1E7] border-t border-[#543724]/10 px-4 py-5 space-y-4">
          <div className="flex flex-col space-y-1 text-base font-medium text-[#29251F]">
            <button
              type="button"
              onClick={() => scrollToAnchor('favoritos', 'tienda')}
              className="py-2.5 px-3 rounded-xl hover:bg-[#EFE5D6] text-left transition-colors"
            >
              Tienda
            </button>
            <button
              type="button"
              onClick={() => scrollToAnchor('sabores', 'tienda')}
              className="py-2.5 px-3 rounded-xl hover:bg-[#EFE5D6] text-left transition-colors"
            >
              Nuestros sabores
            </button>
            <button
              type="button"
              onClick={() => scrollToAnchor('packs', 'packs')}
              className="py-2.5 px-3 rounded-xl hover:bg-[#EFE5D6] text-left transition-colors"
            >
              Cofres y packs
            </button>
            <button
              type="button"
              onClick={() => scrollToAnchor('armar-caja', 'box_builder')}
              className="py-2.5 px-3 rounded-xl hover:bg-[#EFE5D6] text-left transition-colors"
            >
              Armador de cajas 3D
            </button>
            <button
              type="button"
              onClick={() => scrollToAnchor('historia', 'maison')}
              className="py-2.5 px-3 rounded-xl hover:bg-[#EFE5D6] text-left transition-colors"
            >
              Nuestra historia
            </button>
            <button
              type="button"
              onClick={() => scrollToAnchor('contacto')}
              className="py-2.5 px-3 rounded-xl hover:bg-[#EFE5D6] text-left transition-colors"
            >
              Contacto
            </button>
          </div>

          <div className="pt-3 border-t border-[#543724]/10 flex flex-col gap-2 text-xs text-[#543724]">
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenAddressModal();
              }}
              className="py-2.5 px-3 rounded-xl bg-[#EFE5D6] flex items-center justify-between gap-2"
            >
              <span className="flex items-center gap-2 truncate">
                <MapPin className="w-4 h-4 text-[#A66B3F] shrink-0" />
                <span className="truncate">{selectedAddress}</span>
              </span>
              <span className="font-semibold text-[#A66B3F] shrink-0">Cambiar</span>
            </button>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  if (onOpenOrderTracking) onOpenOrderTracking();
                  else if (onSelectView) onSelectView('rastreo');
                }}
                className="py-2.5 px-3 rounded-xl bg-white border border-[#543724]/10 flex items-center justify-center gap-1.5 font-medium"
              >
                <Truck className="w-3.5 h-3.5 text-[#A66B3F]" />
                <span>Rastrear pedido</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  if (onOpenSectionsManager) onOpenSectionsManager();
                  else onOpenAdmin();
                }}
                className="py-2.5 px-3 rounded-xl bg-white border border-[#543724]/10 flex items-center justify-center gap-1.5 font-medium"
              >
                {isAdmin ? <LayoutGrid className="w-3.5 h-3.5 text-[#A66B3F]" /> : <Settings className="w-3.5 h-3.5 text-[#A66B3F]" />}
                <span>Personalizar web</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
