import { Fragment, useState, useEffect, useRef } from 'react';
import Lenis from 'lenis';
import { motion } from 'motion/react';
import { ShoppingBag } from 'lucide-react';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import PromosSection from './components/PromosSection';
import BoxBuilderDialog from './components/BoxBuilderDialog';
import CofresSection from './components/CofresSection';
import CartaSection from './components/CartaSection';
import FavoritesSection from './components/FavoritesSection';
import SaucesSection from './components/SaucesSection';
import BakingGuideSection from './components/BakingGuideSection';
import CraftStorySection from './components/CraftStorySection';
import PhotoGallerySection from './components/PhotoGallerySection';
import LocationMapSection from './components/LocationMapSection';
import PaymentGatewaySection from './components/PaymentGatewaySection';
import OrderTrackingSection from './components/OrderTrackingSection';
import CateringSection from './components/CateringSection';
import ReviewsSection from './components/ReviewsSection';
import FaqSection from './components/FaqSection';
import LocationFooter from './components/LocationFooter';
import DishDetailModal from './components/DishDetailModal';
import CartDrawer from './components/CartDrawer';
import AddressModal from './components/AddressModal';
import AdminLoginModal from './components/AdminLoginModal';
import EditorBar from './components/EditorBar';
import { SectionFrame } from './components/SectionEditing';
import SettingsPanel, { SettingsTab } from './components/SettingsPanel';
import WishlistModal from './components/WishlistModal';
import Toast from './components/Toast';
import CustomSectionRenderer from './components/CustomSectionRenderer';
import { CustomizationProvider, IS_MOBILE_PREVIEW, useCustomization } from './context/CustomizationContext';
import { CartItem, Dish, BoxPackOrderItem, SauceItem } from './types/restaurant';
import { soundFx } from './utils/audioEffects';
import { buildOrderInquiryLink } from './utils/orderMessage';
import { buildAssortedBox, dishLineTotal } from './utils/pricing';
import { dishShortName } from './utils/dishes';

function AppContent() {
  const { state, isAdmin, editing } = useCustomization();
  const [selectedAddress, setSelectedAddress] = useState('');
  const [isAddressModalOpen, setIsAddressModalOpen] = useState(false);
  // Box builder: the pack to start with, or '' for the most popular one
  const [builderPackId, setBuilderPackId] = useState<string | null>(null);
  const [isAdminLoginOpen, setIsAdminLoginOpen] = useState(false);
  const [settingsTab, setSettingsTab] = useState<SettingsTab | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [packItems, setPackItems] = useState<BoxPackOrderItem[]>([]);
  const [sauceItems, setSauceItems] = useState<{ sauce: SauceItem; quantity: number }[]>([]);
  
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [selectedDish, setSelectedDish] = useState<Dish | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // E-Commerce Store features: Wishlist & Order Tracking & Active Store View
  const [wishlistIds, setWishlistIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('satuco_wishlist');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [isWishlistOpen, setIsWishlistOpen] = useState(false);
  const [lastConfirmedOrderId, setLastConfirmedOrderId] = useState<string>(() => {
    try {
      return localStorage.getItem('satuco_last_order') || '';
    } catch {
      return '';
    }
  });
  const [requestedCoupon, setRequestedCoupon] = useState<{ code: string } | null>(null);

  const lenisRef = useRef<Lenis | null>(null);

  // Initialize Lenis for buttery-smooth momentum scrolling
  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      prevent: (node) => {
        return (
          node.hasAttribute('data-lenis-prevent') ||
          Boolean(node.closest('[data-lenis-prevent]'))
        );
      },
    });

    lenisRef.current = lenis;

    function raf(time: number) {
      lenis.raf(time);
      requestAnimationFrame(raf);
    }

    const rafId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  const isAnyModalOpen =
    isAddressModalOpen ||
    builderPackId !== null ||
    isAdminLoginOpen ||
    settingsTab !== null ||
    isCartOpen ||
    isWishlistOpen ||
    selectedDish !== null;

  // Pause Lenis and unlock natural modal scrolling when any modal or drawer is open
  useEffect(() => {
    if (lenisRef.current) {
      if (isAnyModalOpen) {
        lenisRef.current.stop();
        document.body.style.overflow = 'hidden';
      } else {
        lenisRef.current.start();
        document.body.style.overflow = '';
      }
    }
  }, [isAnyModalOpen]);

  // Top scroll reading progress bar
  const totalCartCount = cartItems.reduce((acc, item) => acc + item.quantity, 0) +
    packItems.reduce((acc, p) => acc + p.pack.empanadasCount, 0) +
    sauceItems.reduce((acc, s) => acc + s.quantity, 0);

  const subtotalDishes = cartItems.reduce((acc, item) => acc + dishLineTotal(item.dish, item.quantity, state.pricingRules), 0);
  const subtotalPacks = packItems.reduce((acc, p) => acc + p.totalPrice, 0);
  const subtotalSauces = sauceItems.reduce((acc, s) => acc + s.sauce.price * s.quantity, 0);
  const cartSubtotal = subtotalDishes + subtotalPacks + subtotalSauces;

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 4000);
  };

  const handleToggleWishlist = (dishId: string) => {
    setWishlistIds((prev) => {
      const next = prev.includes(dishId) ? prev.filter((id) => id !== dishId) : [...prev, dishId];
      try {
        localStorage.setItem('satuco_wishlist', JSON.stringify(next));
      } catch {}
      return next;
    });
    soundFx.playBell();
    const dish = state.dishes.find((d) => d.id === dishId);
    if (dish) {
      const isAdding = !wishlistIds.includes(dishId);
      showToast(isAdding ? `${dishShortName(dish)}: guardada en favoritos` : `${dishShortName(dish)}: quitada de favoritos`);
    }
  };

  const handleTrackOrder = () => {
    const el = document.getElementById('seguimiento');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
    else window.open(buildOrderInquiryLink(state.restaurantInfo.whatsapp, lastConfirmedOrderId), '_blank', 'noopener');
  };

  const handleScrollToCatalog = () => {
    // The owner may have removed the menu
    const target = ['sabores', 'packs', 'favoritos', 'promos'].map((id) => document.getElementById(id)).find(Boolean);
    target?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleOpenAdminTrigger = () => {
    if (isAdmin) setSettingsTab('productos');
    else setIsAdminLoginOpen(true);
  };

  // What the admin put in the cart may have prices that were never published
  const wasAdmin = useRef(isAdmin);
  useEffect(() => {
    if (wasAdmin.current && !isAdmin) {
      handleClearCart();
      setSettingsTab(null);
    }
    wasAdmin.current = isAdmin;
  }, [isAdmin]);

  // Add individual empanada
  const handleAddToCart = (dish: Dish, quantity: number = 1, bakingStyle: 'horneadas_calientes' | 'para_hornear_en_casa' = 'horneadas_calientes', notes?: string) => {
    setCartItems((prev) => {
      const existingIndex = prev.findIndex(
        (item) => item.dish.id === dish.id && item.bakingStyle === bakingStyle && item.notes === (notes || undefined)
      );
      if (existingIndex > -1) {
        return prev.map((item, i) =>
          i === existingIndex ? { ...item, quantity: item.quantity + quantity } : item
        );
      } else {
        return [...prev, { dish, quantity, bakingStyle, notes }];
      }
    });

    soundFx.playCrunch();
    showToast(`Añadido: ${quantity} ${dishShortName(dish)}`);
  };

  // Add custom configured box
  const handleAddBoxToCart = (boxOrder: BoxPackOrderItem) => {
    setPackItems((prev) => [...prev, boxOrder]);
    soundFx.playBell();
    setIsCartOpen(true);
  };

  // Add extra sauce
  const handleAddSauce = (sauce: SauceItem) => {
    setSauceItems((prev) => {
      const existing = prev.find((s) => s.sauce.id === sauce.id);
      if (existing) {
        return prev.map((s) => (s.sauce.id === sauce.id ? { ...s, quantity: s.quantity + 1 } : s));
      }
      return [...prev, { sauce, quantity: 1 }];
    });
    soundFx.playBoxDrop();
    showToast(`Añadido: ${sauce.name}`);
  };

  const handleUpdateQuantity = (index: number, quantity: number) => {
    setCartItems((prev) =>
      quantity <= 0
        ? prev.filter((_, i) => i !== index)
        : prev.map((item, i) => (i === index ? { ...item, quantity } : item))
    );
  };

  // Quantity controls of the menu: plain, freshly baked units
  const handleSetDishQuantity = (dish: Dish, quantity: number) => {
    const index = cartItems.findIndex(
      (item) => item.dish.id === dish.id && item.bakingStyle === 'horneadas_calientes' && !item.notes
    );
    if (index > -1) handleUpdateQuantity(index, quantity);
    else if (quantity > 0) handleAddToCart(dish, quantity);
  };

  const handleSetSauceQuantity = (sauce: SauceItem, quantity: number) => {
    if (quantity <= 0) handleRemoveSauceItem(sauce.id);
    else if (sauceItems.some((s) => s.sauce.id === sauce.id)) {
      setSauceItems((prev) => prev.map((s) => (s.sauce.id === sauce.id ? { ...s, quantity } : s)));
    } else handleAddSauce(sauce);
  };

  const handleRemovePackItem = (index: number) => {
    setPackItems((prev) => prev.filter((_, i) => i !== index));
  };

  const handleRemoveSauceItem = (sauceId: string) => {
    setSauceItems((prev) => prev.filter((s) => s.sauce.id !== sauceId));
  };

  const handleClearCart = () => {
    setCartItems([]);
    setPackItems([]);
    setSauceItems([]);
  };

  const handleApplyCoupon = (code: string) => {
    soundFx.playBell();
    setRequestedCoupon({ code });
    showToast(`Cupón ${code} añadido a tu carrito`);
    setIsCartOpen(true);
  };

  const dishList = {
    cartItems,
    onSelectDish: setSelectedDish,
    onSetDishQuantity: handleSetDishQuantity,
    wishlistIds,
    onToggleWishlist: handleToggleWishlist,
  };

  const renderSection = (sectionId: string) => {
    switch (sectionId) {
      case 'hero':
        return <Hero onExploreMenu={handleScrollToCatalog} />;
      case 'favorites':
        return <FavoritesSection {...dishList} />;
      case 'menu':
        return <CartaSection {...dishList} sauceItems={sauceItems} onSetSauceQuantity={handleSetSauceQuantity} />;
      case 'boxBuilder':
        return (
          <CofresSection
            onBuildBox={(packId) => setBuilderPackId(packId ?? '')}
            onAddAssorted={(pack) => handleAddBoxToCart(buildAssortedBox(pack, state.dishes, state.sauces))}
          />
        );
      case 'promos':
        return <PromosSection onApplyCoupon={handleApplyCoupon} onSelectPack={setBuilderPackId} />;
      case 'sauces':
        return <SaucesSection sauceItems={sauceItems} onSetSauceQuantity={handleSetSauceQuantity} />;
      case 'tracking':
        return <OrderTrackingSection currentOrderId={lastConfirmedOrderId} />;
      case 'paymentGatewaySection':
        return <PaymentGatewaySection />;
      case 'bakingGuide':
        return <BakingGuideSection />;
      case 'photoGallery':
        return <PhotoGallerySection />;
      case 'craftStory':
        return <CraftStorySection />;
      case 'locationMap':
        return <LocationMapSection />;
      case 'catering':
        return <CateringSection />;
      case 'reviews':
        return <ReviewsSection />;
      case 'faq':
        return <FaqSection />;
      default: {
        const custom = state.customSections?.find((cs) => cs.id === sectionId);
        return custom ? <CustomSectionRenderer section={custom} /> : null;
      }
    }
  };

  const visibleSections = state.sectionsOrder.filter((section) => section.enabled);

  return (
    <div 
      className={`min-h-screen text-ink selection:bg-ink/20 ${isAdmin && !IS_MOBILE_PREVIEW ? 'pb-24 bg-ink' : 'bg-white'}`}
    >
      {/* Header with Address Picker, E-Commerce Search, Free Shipping Tracker & Sound FX */}
      <Navbar
        cartCount={totalCartCount}
        wishlistCount={wishlistIds.length}
        onOpenCart={() => setIsCartOpen(true)}
        onOpenWishlist={() => setIsWishlistOpen(true)}
        onOpenAddressModal={() => setIsAddressModalOpen(true)}
        onOpenOrderTracking={handleTrackOrder}
        onSelectDish={(dish) => setSelectedDish(dish)}
        selectedAddress={selectedAddress}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
      />

      <main>
        {visibleSections.map((section, index) => {
          // Grey and white take turns, starting with grey after the cover
          const position = visibleSections.slice(0, index).filter((s) => s.id !== 'hero').length;
          const content = <div className={position % 2 === 0 ? 'bg-mist' : 'bg-white'}>{renderSection(section.id)}</div>;
          if (!editing) return <Fragment key={section.id}>{content}</Fragment>;
          return (
            <SectionFrame
              key={section.id}
              section={section}
              first={index === 0}
              last={index === visibleSections.length - 1}
              onOpenSettings={setSettingsTab}
            >
              {content}
            </SectionFrame>
          );
        })}
      </main>

      {/* Footer */}
      <LocationFooter onOpenAdmin={handleOpenAdminTrigger} />

      {isAdmin && !IS_MOBILE_PREVIEW && <EditorBar onOpenSettings={() => setSettingsTab('productos')} onMessage={showToast} />}

      {totalCartCount > 0 && !isCartOpen && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className={`fixed right-4 sm:right-6 z-40 ${isAdmin && !IS_MOBILE_PREVIEW ? 'bottom-28' : 'bottom-5'}`}>
          <button
            type="button"
            onClick={() => setIsCartOpen(true)}
            className="h-14 px-6 rounded-full bg-ink hover:bg-black text-white text-base font-bold shadow-xl flex items-center gap-3 cursor-pointer transition-colors"
          >
            <ShoppingBag className="w-5 h-5" />
            Ver carrito
            <span className="tabular-nums">${cartSubtotal.toFixed(2)}</span>
          </button>
        </motion.div>
      )}

      {builderPackId !== null && (
        <BoxBuilderDialog initialPackId={builderPackId} onClose={() => setBuilderPackId(null)} onAddBox={handleAddBoxToCart} />
      )}

      {isAddressModalOpen && (
        <AddressModal onClose={() => setIsAddressModalOpen(false)} currentAddress={selectedAddress} onSelectAddress={setSelectedAddress} />
      )}

      {selectedDish && (
        <DishDetailModal key={selectedDish.id} dish={selectedDish} onClose={() => setSelectedDish(null)} onAddToCart={handleAddToCart} />
      )}

      {isWishlistOpen && (
        <WishlistModal
          onClose={() => setIsWishlistOpen(false)}
          wishlistIds={wishlistIds}
          onToggleWishlist={handleToggleWishlist}
          onAddAllToCart={(dishes) => {
            dishes.forEach((dish) => handleAddToCart(dish));
            if (dishes.length > 1) showToast(`Añadidas ${dishes.length} empanadas`);
          }}
          onSelectDish={(dish) => {
            setIsWishlistOpen(false);
            setSelectedDish(dish);
          }}
        />
      )}

      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        items={cartItems}
        packItems={packItems}
        sauceItems={sauceItems}
        deliveryAddress={selectedAddress}
        onUpdateQuantity={handleUpdateQuantity}
        onRemovePackItem={handleRemovePackItem}
        onSetSauceQuantity={handleSetSauceQuantity}
        onClearCart={handleClearCart}
        requestedCoupon={requestedCoupon}
        onOrderPlaced={(order) => {
          setLastConfirmedOrderId(order.orderId);
          try {
            localStorage.setItem('satuco_last_order', order.orderId);
          } catch {}
        }}
      />

      {/* Admin Modals */}
      {isAdminLoginOpen && (
        <AdminLoginModal
          onClose={() => setIsAdminLoginOpen(false)}
          onSuccess={() => {
            setIsAdminLoginOpen(false);
            showToast('Ya puedes editar: toca un texto o una foto.');
          }}
        />
      )}

      {isAdmin && settingsTab && <SettingsPanel initialTab={settingsTab} onClose={() => setSettingsTab(null)} />}

      <Toast message={toastMessage} onClose={() => setToastMessage(null)} />
    </div>
  );
}

export default function App() {
  return (
    <CustomizationProvider>
      <AppContent />
    </CustomizationProvider>
  );
}
