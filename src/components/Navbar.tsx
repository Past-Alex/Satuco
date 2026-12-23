import { useEffect, useRef, useState } from 'react';
import { Clock3, Heart, MapPin, Menu as MenuIcon, Search, ShoppingBag, Truck, X } from 'lucide-react';
import { useCustomization } from '../context/CustomizationContext';
import { Dish } from '../types/restaurant';
import { dishPhoto, dishShortName } from '../utils/dishes';
import { SECTION_LINKS } from '../utils/links';
import DishPhoto from './DishPhoto';

interface NavbarProps {
  cartCount: number;
  wishlistCount: number;
  onOpenCart: () => void;
  onOpenWishlist: () => void;
  onOpenAddressModal: () => void;
  onOpenOrderTracking: () => void;
  onSelectDish: (dish: Dish) => void;
  selectedAddress: string;
}

const iconButton =
  'relative w-11 h-11 rounded-full hover:bg-mist flex items-center justify-center transition-colors cursor-pointer';

export default function Navbar({
  cartCount,
  wishlistCount,
  onOpenCart,
  onOpenWishlist,
  onOpenAddressModal,
  onOpenOrderTracking,
  onSelectDish,
  selectedAddress,
}: NavbarProps) {
  const { state } = useCustomization();
  const { restaurantInfo, pricingRules, dishes, sectionsOrder } = state;
  const announced = state.coupons.find((c) => c.active && c.code.toUpperCase() === restaurantInfo.couponCode.toUpperCase());
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const headerRef = useRef<HTMLElement>(null);
  const searchRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!searchOpen && !menuOpen) return;
    const closeOutside = (e: MouseEvent) => {
      if (!headerRef.current?.contains(e.target as Node)) setMenuOpen(false);
      if (!searchRef.current?.contains(e.target as Node)) setSearchOpen(false);
    };
    const closeOnEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSearchOpen(false);
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', closeOutside);
    document.addEventListener('keydown', closeOnEscape);
    return () => {
      document.removeEventListener('mousedown', closeOutside);
      document.removeEventListener('keydown', closeOnEscape);
    };
  }, [searchOpen, menuOpen]);

  const links = SECTION_LINKS.filter((link) => sectionsOrder.some((sec) => sec.id === link.section && sec.enabled));

  const query = searchQuery.trim().toLowerCase();
  const results = query
    ? dishes.filter((d) => `${d.name} ${d.shortName || ''} ${d.description}`.toLowerCase().includes(query)).slice(0, 5)
    : [];

  const goTo = (anchor: string) => {
    setMenuOpen(false);
    document.getElementById(anchor)?.scrollIntoView({ behavior: 'auto' });
  };

  return (
    <header ref={headerRef} className="store-header sticky top-0 z-50 bg-white text-ink border-b border-line">
      <div className="bg-ink text-white text-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-9 flex items-center justify-between gap-6">
          <span className="hidden lg:flex items-center gap-2"><Clock3 className="size-4" /> Entrega en {state.hero.deliveryTimeEstimate || '30-40 min'}</span>
          <p className="mx-auto md:mx-0 truncate">
            Envío gratis desde ${pricingRules.freeShippingThreshold}
            {announced && ` · ${announced.discountPercent}% con ${announced.code}`}
          </p>
          <div className="hidden md:flex items-center gap-6 min-w-0">
            <button type="button" onClick={onOpenAddressModal} className="flex items-center gap-1.5 min-w-0 hover:underline cursor-pointer">
              <MapPin className="w-4 h-4 shrink-0" />
              <span className="truncate max-w-56">{selectedAddress || 'Elegir zona de entrega'}</span>
            </button>
            <button type="button" onClick={onOpenOrderTracking} className="flex items-center gap-1.5 whitespace-nowrap hover:underline cursor-pointer">
              <Truck className="w-4 h-4" />
              Consultar pedido
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 store-nav h-[72px] sm:h-20 flex items-center justify-between gap-1 sm:gap-4">
        <button
          type="button"
          onClick={() => { setMenuOpen(false); window.scrollTo({ top: 0, behavior: 'auto' }); }}
          aria-label={`${restaurantInfo.name}, ir al inicio`}
          className="min-w-0 cursor-pointer"
        >
          <img src="/brand/satuco-logo.png" alt="" className="h-16 sm:h-[72px] w-auto object-contain" />
        </button>

        <nav aria-label="Principal" className="hidden lg:flex items-center gap-5 xl:gap-10 text-base font-semibold">
          {links.map((link) => (
            <button
              key={link.anchor}
              type="button"
              onClick={() => goTo(link.anchor)}
              className="py-2 border-b-2 border-transparent hover:border-brand transition-colors cursor-pointer"
            >
              {link.label}
            </button>
          ))}
        </nav>

        <div className="flex items-center sm:gap-1 shrink-0">
          <div ref={searchRef} className="sm:relative">
            <button type="button" onClick={() => { setMenuOpen(false); setSearchOpen((open) => !open); }} aria-label="Buscar empanadas" aria-expanded={searchOpen} className={iconButton}>
              <Search className="w-5 h-5" />
            </button>
            {searchOpen && (
              <div className="store-popover absolute top-full right-4 left-4 sm:left-auto sm:right-0 sm:w-96 mt-2 p-3 rounded-xl bg-white border border-line shadow-lg">
                <input
                  type="search"
                  autoFocus
                  aria-label="Buscar en la carta"
                  placeholder="Lomo, queso, cacao…"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full h-11 px-4 rounded-lg bg-mist text-base focus:outline-2 focus:outline-ink"
                />
                {query && results.length === 0 && <p className="p-4 text-sm text-muted">No hay empanadas con “{searchQuery}”.</p>}
                {results.map((dish) => (
                  <button
                    key={dish.id}
                    type="button"
                    onClick={() => {
                      setSearchOpen(false);
                      onSelectDish(dish);
                    }}
                    className="mt-1 w-full p-2 rounded-lg hover:bg-mist flex items-center gap-3 text-left text-sm cursor-pointer"
                  >
                    <DishPhoto src={dishPhoto(dish, dishes)} alt="" className="w-12 h-12 rounded-lg shrink-0" />
                    <span className="flex-1 font-semibold">{dishShortName(dish)}</span>
                    <span className="tabular-nums">${dish.price.toFixed(2)}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          <button type="button" onClick={() => { setMenuOpen(false); onOpenWishlist(); }} aria-label={`Mis favoritos: ${wishlistCount}`} className={`${iconButton} hidden sm:flex`}>
            <Heart className={`w-5 h-5 ${wishlistCount > 0 ? 'fill-brand' : ''}`} />
          </button>

          <button
            type="button"
            onClick={() => { setMenuOpen(false); onOpenCart(); }}
            aria-label={`Abrir carrito de compras: ${cartCount}`}
            className="ml-1 h-11 px-3 sm:px-5 rounded-full bg-brand hover:bg-brand-hover flex items-center gap-2 text-base font-bold transition-colors cursor-pointer"
          >
            <ShoppingBag className="w-5 h-5" />
            <span className="hidden sm:inline">Carrito ·</span>
            <span key={cartCount} className="cart-count tabular-nums">{cartCount}</span>
          </button>

          <button type="button" onClick={() => { setSearchOpen(false); setMenuOpen((open) => !open); }} aria-label="Menú principal" aria-expanded={menuOpen} className={`${iconButton} lg:hidden`}>
            {menuOpen ? <X className="w-6 h-6" /> : <MenuIcon className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <nav aria-label="Menú móvil" className="store-popover absolute inset-x-0 top-full bg-white shadow-lg lg:hidden border-t border-line px-4 py-3">
          {links.map((link) => (
            <button key={link.anchor} type="button" onClick={() => goTo(link.anchor)} className="block w-full py-3 text-left text-lg font-semibold">
              {link.label}
            </button>
          ))}
          <div className="mt-2 pt-3 border-t border-line text-base">
            {[
              { label: 'Mis favoritos', icon: Heart, action: onOpenWishlist },
              { label: 'Consultar pedido', icon: Truck, action: onOpenOrderTracking },
              { label: selectedAddress || 'Elegir zona de entrega', icon: MapPin, action: onOpenAddressModal },
            ].map(({ label, icon: Icon, action }) => (
              <button
                key={label}
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  action();
                }}
                className="w-full py-3 flex items-center gap-3 text-left"
              >
                <Icon className="w-5 h-5 shrink-0" />
                <span className="truncate">{label}</span>
              </button>
            ))}
          </div>
        </nav>
      )}
    </header>
  );
}
