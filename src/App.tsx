import React, { useState, useEffect, useRef } from 'react';
import Lenis from 'lenis';
import { motion, useScroll, useSpring } from 'motion/react';
import { LayoutGrid, ShoppingBag, ArrowRight, Percent, Tag, Edit3, SlidersHorizontal, X } from 'lucide-react';
import Navbar, { StoreNavView } from './components/Navbar';
import Hero from './components/Hero';
import MarqueeTicker from './components/MarqueeTicker';
import CrossSectionExplorer from './components/CrossSectionExplorer';
import PromosSection from './components/PromosSection';
import BoxBuilderSection from './components/BoxBuilderSection';
import MenuSection from './components/MenuSection';
import SaucesSection from './components/SaucesSection';
import RepulgueWorkshop from './components/RepulgueWorkshop';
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
import PaymentGatewayModal from './components/PaymentGatewayModal';
import AddressModal from './components/AddressModal';
import TasteQuizModal from './components/TasteQuizModal';
import AdminLoginModal from './components/AdminLoginModal';
import AdminEditorModal from './components/AdminEditorModal';
import WishlistModal from './components/WishlistModal';
import Toast from './components/Toast';
import ScrollReveal from './components/ScrollReveal';
import CustomSectionRenderer from './components/CustomSectionRenderer';
import { CustomizationProvider, useCustomization } from './context/CustomizationContext';
import { CartItem, Dish, BoxPackOrderItem, SauceItem } from './types/restaurant';
import { soundFx } from './utils/audioEffects';

function AppContent() {
  const { state, isAdmin, liveEditMode, setLiveEditMode } = useCustomization();
  const [selectedAddress, setSelectedAddress] = useState('Av. República del Salvador, La Carolina, Quito');
  const [isAddressModalOpen, setIsAddressModalOpen] = useState(false);
  const [isTasteQuizOpen, setIsTasteQuizOpen] = useState(false);
  const [isAdminLoginOpen, setIsAdminLoginOpen] = useState(false);
  const [isAdminEditorOpen, setIsAdminEditorOpen] = useState(false);
  const [adminEditorInitialTab, setAdminEditorInitialTab] = useState<
    | 'pricing'
    | 'promos'
    | 'general'
    | 'colors'
    | 'branches'
    | 'sections'
    | 'gallery'
    | 'hero'
    | 'dishes'
    | 'packs'
    | 'sauces'
    | 'faqs'
    | 'craft'
    | 'oven'
    | 'security'
  >('pricing');
  const [searchQuery, setSearchQuery] = useState('');

  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [packItems, setPackItems] = useState<BoxPackOrderItem[]>([]);
  const [sauceItems, setSauceItems] = useState<{ sauce: SauceItem; quantity: number }[]>([]);
  
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isPaymentGatewayOpen, setIsPaymentGatewayOpen] = useState(false);
  const [selectedDish, setSelectedDish] = useState<Dish | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [isToolsExpanded, setIsToolsExpanded] = useState(false);

  // E-Commerce Store features: Wishlist & Order Tracking & Active Store View
  const [wishlistIds, setWishlistIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('satuco_wishlist');
      return saved ? JSON.parse(saved) : ['emp-1', 'emp-5'];
    } catch {
      return ['emp-1', 'emp-5'];
    }
  });
  const [isWishlistOpen, setIsWishlistOpen] = useState(false);
  const [activeStoreView, setActiveStoreView] = useState<StoreNavView>('tienda');
  const [lastConfirmedOrderId, setLastConfirmedOrderId] = useState<string>('SAT-88492');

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
    isTasteQuizOpen ||
    isAdminLoginOpen ||
    isAdminEditorOpen ||
    isCartOpen ||
    isWishlistOpen ||
    isPaymentGatewayOpen ||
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
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 100,
    damping: 30,
    restDelta: 0.001,
  });

  const totalCartCount = cartItems.reduce((acc, item) => acc + item.quantity, 0) +
    packItems.reduce((acc, p) => acc + p.pack.empanadasCount, 0) +
    sauceItems.reduce((acc, s) => acc + s.quantity, 0);

  const subtotalDishes = cartItems.reduce((acc, item) => acc + item.dish.price * item.quantity, 0);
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
      showToast(isAdding ? `❤️ ${dish.name} guardada en favoritos` : `💔 ${dish.name} retirada de favoritos`);
    }
  };

  const handleSelectStoreView = (view: StoreNavView) => {
    setActiveStoreView(view);
    if (view === 'rastreo') {
      const el = document.getElementById('seguimiento');
      if (el) el.scrollIntoView({ behavior: 'smooth' });
      return;
    }
    if (view === 'pasarela') {
      setIsPaymentGatewayOpen(true);
      return;
    }
    if (view === 'tienda') {
      handleScrollToCatalog();
      return;
    }
    if (view === 'packs') {
      const el = document.getElementById('promos') || document.getElementById('catalogo');
      if (el) el.scrollIntoView({ behavior: 'smooth' });
      return;
    }
    if (view === 'box_builder') {
      handleOpenBoxBuilder();
      return;
    }
    if (view === 'salsas') {
      const el = document.getElementById('salsas') || document.getElementById('catalogo');
      if (el) el.scrollIntoView({ behavior: 'smooth' });
      return;
    }
    if (view === 'maison') {
      const el = document.getElementById('historia') || document.getElementById('workshop') || document.getElementById('taller');
      if (el) el.scrollIntoView({ behavior: 'smooth' });
      return;
    }
  };

  const handleScrollToCatalog = () => {
    const el = document.getElementById('catalogo') || document.getElementById('carta') || document.getElementById('sabores');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleOpenAdminTrigger = () => {
    setAdminEditorInitialTab('sections');
    if (isAdmin) {
      setIsAdminEditorOpen(true);
    } else {
      setIsAdminLoginOpen(true);
    }
  };

  const handleOpenSectionsManager = () => {
    setAdminEditorInitialTab('sections');
    if (isAdmin) {
      setIsAdminEditorOpen(true);
    } else {
      setIsAdminLoginOpen(true);
    }
  };

  // Add individual empanada
  const handleAddToCart = (dish: Dish, quantity: number = 1, bakingStyle: 'horneadas_calientes' | 'para_hornear_en_casa' = 'horneadas_calientes', notes?: string) => {
    setCartItems((prev) => {
      const existingIndex = prev.findIndex(
        (item) => item.dish.id === dish.id && item.bakingStyle === bakingStyle && item.notes === (notes || undefined)
      );
      if (existingIndex > -1) {
        const updated = [...prev];
        updated[existingIndex].quantity += quantity;
        return updated;
      } else {
        return [...prev, { dish, quantity, bakingStyle, notes }];
      }
    });

    soundFx.playCrunch();
    showToast(`Añadido: ${quantity}x ${dish.name}`);
  };

  // Add custom configured box
  const handleAddBoxToCart = (boxOrder: BoxPackOrderItem) => {
    setPackItems((prev) => [...prev, boxOrder]);
    soundFx.playBell();
    showToast(`¡${boxOrder.pack.name} añadida a tu pedido! (${boxOrder.pack.empanadasCount} piezas)`);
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
    showToast(`Añadida salsa: ${sauce.name}`);
  };

  const handleUpdateQuantity = (dishId: string, quantity: number) => {
    if (quantity <= 0) {
      handleRemoveItem(dishId);
      return;
    }
    setCartItems((prev) =>
      prev.map((item) =>
        item.dish.id === dishId ? { ...item, quantity } : item
      )
    );
  };

  const handleRemoveItem = (dishId: string) => {
    setCartItems((prev) => prev.filter((item) => item.dish.id !== dishId));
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

  const handleOpenBoxBuilder = () => {
    const el = document.getElementById('armar-caja');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleExploreMenu = () => {
    const el = document.getElementById('sabores');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleApplyCoupon = (code: string) => {
    soundFx.playBell();
    showToast(`¡Cupón ${code} activado! Descuento aplicado en su comanda.`);
    setIsCartOpen(true);
  };

  // Render individual sections dynamically based on Section Manager order and visibility
  const renderSectionItem = (sectionId: string, index: number) => {
    switch (sectionId) {
      case 'hero':
        return (
          <ScrollReveal key="hero" duration={0.7} distance={15}>
            <Hero
              onQuickOrder={(dish) => handleAddToCart(dish, 2)}
              onExploreMenu={handleScrollToCatalog}
              onOpenAddressModal={() => setIsAddressModalOpen(true)}
              onOpenCatalog={handleScrollToCatalog}
              onOpenPaymentGateway={() => setIsPaymentGatewayOpen(true)}
              onApplyCoupon={handleApplyCoupon}
              onOpenBoxBuilder={handleOpenBoxBuilder}
              selectedAddress={selectedAddress}
            />
          </ScrollReveal>
        );

      case 'marqueeTicker':
        return <MarqueeTicker key="marqueeTicker" />;

      case 'crossSection':
        return (
          <ScrollReveal key="crossSection" duration={0.9} delay={0.05} distance={30}>
            <CrossSectionExplorer />
          </ScrollReveal>
        );

      case 'promos':
        return (
          <ScrollReveal key="promos" duration={0.85} delay={0.05} distance={30}>
            <PromosSection
              onApplyCoupon={handleApplyCoupon}
              onSelectPack={() => handleOpenBoxBuilder()}
              onOpenAdminPromos={() => {
                setAdminEditorInitialTab('promos');
                setIsAdminEditorOpen(true);
              }}
            />
          </ScrollReveal>
        );

      case 'boxBuilder':
        return (
          <ScrollReveal key="boxBuilder" duration={0.9} delay={0.05} distance={30}>
            <BoxBuilderSection
              onAddBoxToCart={handleAddBoxToCart}
            />
          </ScrollReveal>
        );

      case 'menu':
      case 'catalogo':
        return (
          <ScrollReveal key="menu" duration={0.7} delay={0.02} distance={15}>
            <MenuSection
              onSelectDish={(dish) => setSelectedDish(dish)}
              onQuickAdd={(dish, qty = 1, bakingStyle = 'horneadas_calientes') =>
                handleAddToCart(dish, qty, bakingStyle)
              }
              onInstantBuy={(dish, qty = 1, bakingStyle = 'horneadas_calientes') => {
                handleAddToCart(dish, qty, bakingStyle);
                setIsPaymentGatewayOpen(true);
              }}
              onAddPackToCart={(pack) => {
                const defaultDishes = state.dishes.slice(0, pack.empanadasCount);
                const newBoxOrder: BoxPackOrderItem = {
                  pack,
                  empanadas: defaultDishes.map((d) => ({ dish: d, quantity: 1 })),
                  sauces: state.sauces.slice(0, pack.saucesCount).map((s) => ({ sauce: s, quantity: 1 })),
                  bakingStyle: 'horneadas_calientes',
                  totalPrice: pack.price,
                };
                handleAddBoxToCart(newBoxOrder);
              }}
              onAddSauceToCart={handleAddSauce}
              onOpenPaymentGateway={() => setIsPaymentGatewayOpen(true)}
              onOpenBoxBuilder={handleOpenBoxBuilder}
              onApplyCoupon={handleApplyCoupon}
              cartCount={totalCartCount}
              cartSubtotal={cartSubtotal}
              wishlistIds={wishlistIds}
              onToggleWishlist={handleToggleWishlist}
            />
          </ScrollReveal>
        );

      case 'paymentGatewaySection':
        return (
          <ScrollReveal key="paymentGatewaySection" duration={0.9} distance={25}>
            <PaymentGatewaySection
              cartCount={totalCartCount}
              cartSubtotal={cartSubtotal}
              onOpenPaymentGateway={() => setIsPaymentGatewayOpen(true)}
              onOpenCatalog={handleScrollToCatalog}
            />
          </ScrollReveal>
        );

      case 'tracking':
      case 'seguimiento':
        return (
          <ScrollReveal key="tracking" duration={0.9} distance={25}>
            <OrderTrackingSection
              currentOrderId={lastConfirmedOrderId}
              onGoToShop={handleScrollToCatalog}
            />
          </ScrollReveal>
        );

      case 'sauces':
        return (
          <ScrollReveal key="sauces" duration={0.85} distance={25}>
            <SaucesSection
              onAddSauce={handleAddSauce}
            />
          </ScrollReveal>
        );

      case 'workshop':
        return (
          <ScrollReveal key="workshop" duration={0.9} distance={30}>
            <RepulgueWorkshop />
          </ScrollReveal>
        );

      case 'bakingGuide':
        return (
          <ScrollReveal key="bakingGuide" duration={0.85} distance={25}>
            <BakingGuideSection />
          </ScrollReveal>
        );

      case 'photoGallery':
        return (
          <ScrollReveal key="photoGallery" duration={0.85} distance={25}>
            <PhotoGallerySection
              onOpenAdminGallery={() => {
                setAdminEditorInitialTab('gallery');
                if (isAdmin) {
                  setIsAdminEditorOpen(true);
                } else {
                  setIsAdminLoginOpen(true);
                }
              }}
            />
          </ScrollReveal>
        );

      case 'craftStory':
        return (
          <ScrollReveal key="craftStory" duration={0.85} distance={25}>
            <CraftStorySection />
          </ScrollReveal>
        );

      case 'locationMap':
        return (
          <ScrollReveal key="locationMap" duration={0.9} distance={25}>
            <LocationMapSection />
          </ScrollReveal>
        );

      case 'catering':
        return (
          <ScrollReveal key="catering" duration={0.9} distance={30}>
            <CateringSection />
          </ScrollReveal>
        );

      case 'reviews':
        return (
          <ScrollReveal key="reviews" duration={0.85} distance={25}>
            <ReviewsSection />
          </ScrollReveal>
        );

      case 'faq':
        return (
          <ScrollReveal key="faq" duration={0.85} distance={25}>
            <FaqSection />
          </ScrollReveal>
        );

      default: {
        // Check if it is a user-created custom section
        const customSec = state.customSections?.find((cs) => cs.id === sectionId);
        if (customSec && customSec.enabled) {
          return (
            <ScrollReveal key={customSec.id} duration={0.85} distance={25}>
              <CustomSectionRenderer
                section={customSec}
                onCtaClick={() => handleExploreMenu()}
              />
            </ScrollReveal>
          );
        }
        return null;
      }
    }
  };

  return (
    <div 
      style={{ backgroundColor: state.theme.bodyBgColor, color: state.theme.textHeadingColor }}
      className="min-h-screen selection:bg-[#7A6A55]/25 selection:text-[#2A2118] transition-colors duration-500"
    >
      {/* Top Reading Progress Indicator */}
      <motion.div
        style={{
          scaleX,
          backgroundColor: state.theme.primaryColor,
          transformOrigin: '0%',
        }}
        className="fixed top-0 left-0 right-0 h-[3px] z-50 pointer-events-none shadow-sm"
      />

      {/* Header with Address Picker, E-Commerce Search, Free Shipping Tracker & Sound FX */}
      <Navbar
        cartCount={totalCartCount}
        cartSubtotal={cartSubtotal}
        wishlistCount={wishlistIds.length}
        activeView={activeStoreView}
        onSelectView={handleSelectStoreView}
        onOpenCart={() => setIsCartOpen(true)}
        onOpenWishlist={() => setIsWishlistOpen(true)}
        onOpenAddressModal={() => setIsAddressModalOpen(true)}
        onOpenTasteQuiz={() => setIsTasteQuizOpen(true)}
        onOpenAdmin={handleOpenAdminTrigger}
        onOpenSectionsManager={handleOpenSectionsManager}
        onOpenCatalog={handleScrollToCatalog}
        onOpenPaymentGateway={() => setIsPaymentGatewayOpen(true)}
        onOpenOrderTracking={() => handleSelectStoreView('rastreo')}
        onQuickAddDish={(dish) => handleAddToCart(dish, 1, 'horneadas_calientes')}
        onSelectDish={(dish) => setSelectedDish(dish)}
        selectedAddress={selectedAddress}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
      />

      {/* Dynamic Section Ordering & Visibility Engine */}
      <main className="satuco-wood satuco-dark">
        {state.sectionsOrder
          .filter((sec) => sec.enabled)
          .map((sec, index) => renderSectionItem(sec.id, index))}
      </main>

      {/* Footer */}
      <LocationFooter />

      {/* Discreet Collapsible Live-Edit & Admin Tools Trigger (Bottom Left) */}
      <div className="fixed bottom-5 left-4 sm:left-6 z-40 flex items-center gap-2">
        <button
          type="button"
          onClick={() => setIsToolsExpanded((prev) => !prev)}
          title="Herramientas de personalización y administración"
          className={`w-10 h-10 rounded-full border shadow-md flex items-center justify-center transition-all cursor-pointer ${
            isToolsExpanded || liveEditMode
              ? 'bg-[#1C1712] text-[#FFFBF0] border-[#FFCD00]'
              : 'bg-[#FFFBF0]/90 hover:bg-white text-[#1C1712] border-[#1C1712]/20 opacity-75 hover:opacity-100'
          }`}
        >
          {isToolsExpanded ? <X className="w-4 h-4" /> : <SlidersHorizontal className="w-4 h-4" />}
        </button>

        {isToolsExpanded && (
          <div className="flex flex-wrap items-center gap-1.5 bg-[#FFFBF0]/95 backdrop-blur-md p-1.5 rounded-2xl border border-[#1C1712]/15 shadow-xl">
            <button
              type="button"
              onClick={() => {
                setLiveEditMode(!liveEditMode);
                soundFx.playBell();
                showToast(
                  !liveEditMode
                    ? 'Modo Edición en Vivo activado'
                    : 'Modo Edición en Vivo desactivado'
                );
              }}
              className={`px-3 py-2 rounded-xl text-xs font-sans font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
                liveEditMode
                  ? 'bg-[#FFCD00] text-[#16120E]'
                  : 'bg-white hover:bg-[#FFF4D1] text-[#1C1712] border border-[#1C1712]/12'
              }`}
            >
              <Edit3 className="w-3.5 h-3.5" />
              <span>{liveEditMode ? 'Edición en Vivo: Activa' : 'Editar en Vivo'}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setAdminEditorInitialTab('pricing');
                setIsAdminEditorOpen(true);
              }}
              className="px-3 py-2 rounded-xl bg-white hover:bg-[#FFF4D1] text-[#1C1712] border border-[#1C1712]/12 flex items-center gap-1.5 text-xs font-sans font-semibold transition-colors cursor-pointer"
            >
              <Percent className="w-3.5 h-3.5 text-[#9A6B00]" />
              <span>Precios & %</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setAdminEditorInitialTab('promos');
                setIsAdminEditorOpen(true);
              }}
              className="px-3 py-2 rounded-xl bg-white hover:bg-[#FFF4D1] text-[#1C1712] border border-[#1C1712]/12 flex items-center gap-1.5 text-xs font-sans font-semibold transition-colors cursor-pointer"
            >
              <Tag className="w-3.5 h-3.5 text-[#9A6B00]" />
              <span>Promociones</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setAdminEditorInitialTab('sections');
                setIsAdminEditorOpen(true);
              }}
              className="px-3 py-2 rounded-xl bg-white hover:bg-[#FFF4D1] text-[#1C1712] border border-[#1C1712]/12 flex items-center gap-1.5 text-xs font-sans font-semibold transition-colors cursor-pointer"
            >
              <LayoutGrid className="w-3.5 h-3.5 text-[#9A6B00]" />
              <span>Gestor de Secciones</span>
            </button>
          </div>
        )}
      </div>

      {/* Single Clean Floating Cart Bar when cart has items */}
      {totalCartCount > 0 && !isCartOpen && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="fixed bottom-5 right-4 sm:right-6 z-40"
        >
          <button
            type="button"
            onClick={() => setIsCartOpen(true)}
            className="px-5 py-3.5 rounded-2xl bg-[#1C1712] hover:bg-[#0F0C09] text-[#FFFBF0] shadow-xl border border-[#FFFBF0]/15 flex items-center gap-3 cursor-pointer transition-all"
          >
            <ShoppingBag className="w-4 h-4 text-[#FFCD00]" />
            <div className="text-xs font-sans text-left">
              <span className="font-semibold">{totalCartCount} {totalCartCount === 1 ? 'producto' : 'productos'}</span>
              <span className="text-[#FFCD00] font-semibold ml-1.5">· ${cartSubtotal.toFixed(2)} USD</span>
            </div>
            <span className="pl-2 border-l border-[#FFFBF0]/20 text-[11px] font-sans font-semibold uppercase tracking-wider flex items-center gap-1">
              <span>Ver carrito</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </span>
          </button>
        </motion.div>
      )}

      {/* Modals & Drawers */}
      <TasteQuizModal
        isOpen={isTasteQuizOpen}
        onClose={() => setIsTasteQuizOpen(false)}
        onAddRecommendedPack={handleAddBoxToCart}
      />

      <AddressModal
        isOpen={isAddressModalOpen}
        onClose={() => setIsAddressModalOpen(false)}
        currentAddress={selectedAddress}
        onSelectAddress={(addr) => setSelectedAddress(addr)}
      />

      <DishDetailModal
        dish={selectedDish}
        onClose={() => setSelectedDish(null)}
        onAddToCart={(dish, qty, style, notes) => handleAddToCart(dish, qty, style, notes)}
      />

      <WishlistModal
        isOpen={isWishlistOpen}
        onClose={() => setIsWishlistOpen(false)}
        wishlistIds={wishlistIds}
        onToggleWishlist={handleToggleWishlist}
        onAddToCart={(dish) => handleAddToCart(dish, 1, 'horneadas_calientes')}
        onAddAllToCart={(dishes) => {
          dishes.forEach((d) => handleAddToCart(d, 1, 'horneadas_calientes'));
          showToast(`¡${dishes.length} creaciones añadidas a tu comanda!`);
        }}
        onSelectDish={(dish) => {
          setIsWishlistOpen(false);
          setSelectedDish(dish);
        }}
      />

      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        items={cartItems}
        packItems={packItems}
        sauceItems={sauceItems}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveItem}
        onRemovePackItem={handleRemovePackItem}
        onRemoveSauceItem={handleRemoveSauceItem}
        onClearCart={handleClearCart}
      />

      {/* Standalone / Direct Global Payment Gateway Modal */}
      <PaymentGatewayModal
        isOpen={isPaymentGatewayOpen}
        onClose={() => setIsPaymentGatewayOpen(false)}
        items={cartItems}
        packItems={packItems}
        sauceItems={sauceItems}
        subtotal={cartSubtotal}
        grandTotal={cartSubtotal > 0 ? cartSubtotal : 26.0}
        onPaymentSuccess={(order) => {
          setLastConfirmedOrderId(order.orderId);
          handleClearCart();
          showToast(`¡Comanda #${order.orderId} autorizada y cobrada con éxito!`);
        }}
        onOpenCatalog={() => {
          setIsPaymentGatewayOpen(false);
          handleScrollToCatalog();
        }}
      />

      {/* Admin Modals */}
      <AdminLoginModal
        isOpen={isAdminLoginOpen}
        onClose={() => setIsAdminLoginOpen(false)}
        onSuccess={() => {
          setIsAdminLoginOpen(false);
          setIsAdminEditorOpen(true);
        }}
      />

      <AdminEditorModal
        isOpen={isAdminEditorOpen}
        onClose={() => setIsAdminEditorOpen(false)}
        initialTab={adminEditorInitialTab}
      />

      <Toast
        message={toastMessage}
        onClose={() => setToastMessage(null)}
        onViewCart={() => {
          setToastMessage(null);
          setIsCartOpen(true);
        }}
      />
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
