import { Fragment, lazy, memo, Suspense, useState, useEffect, useRef } from 'react';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import PromosSection from './components/PromosSection';
import CofresSection from './components/CofresSection';
import CartaSection from './components/CartaSection';
import FavoritesSection from './components/FavoritesSection';
import SaucesSection from './components/SaucesSection';
import BakingGuideSectionView from './components/BakingGuideSection';
import CraftStorySectionView from './components/CraftStorySection';
import PhotoGallerySectionView from './components/PhotoGallerySection';
import LocationMapSectionView from './components/LocationMapSection';
import PaymentGatewaySectionView from './components/PaymentGatewaySection';
import OrderTrackingSection from './components/OrderTrackingSection';
import CateringSectionView from './components/CateringSection';
import ReviewsSectionView from './components/ReviewsSection';
import FaqSectionView from './components/FaqSection';
import LocationFooter from './components/LocationFooter';
import BuyBar from './components/BuyBar';
import RepeatOrder from './components/RepeatOrder';
import { SectionFrame } from './components/SectionEditing';
import type { SettingsTab } from './components/SettingsPanel';
import Toast from './components/Toast';
import CustomSectionRenderer from './components/CustomSectionRenderer';
import { CustomizationProvider, IS_MOBILE_PREVIEW, useCustomization } from './context/CustomizationContext';
import { CartItem, Dish, BoxPackOrderItem, SauceItem } from './types/restaurant';
import { soundFx } from './utils/audioEffects';
import { buildOrderInquiryLink } from './utils/orderMessage';
import { buildAssortedBox, dishLineTotal } from './utils/pricing';
import { dishShortName } from './utils/dishes';
import { CheckoutSession, loadCheckout, paymentToCheck } from './utils/checkoutSession';
import { SavedOrder, loadSavedOrder, restoreOrder, storeSavedOrder, summarizeOrder } from './utils/repeatOrder';

const CartDrawer = lazy(() => import('./components/CartDrawer'));
const EditorBar = lazy(() => import('./components/EditorBar'));
const AdminLoginModal = lazy(() => import('./components/AdminLoginModal'));
const SettingsPanel = lazy(() => import('./components/SettingsPanel'));
const BoxBuilderDialog = lazy(() => import('./components/BoxBuilderDialog'));
const AddressModal = lazy(() => import('./components/AddressModal'));
const WishlistModal = lazy(() => import('./components/WishlistModal'));
const PaymentReturn = lazy(() => import('./components/PaymentReturn'));
const DishDetailModal = lazy(() => import('./components/DishDetailModal'));
const BakingGuideSection = memo(BakingGuideSectionView);
const PhotoGallerySection = memo(PhotoGallerySectionView);
const CraftStorySection = memo(CraftStorySectionView);
const LocationMapSection = memo(LocationMapSectionView);
const PaymentGatewaySection = memo(PaymentGatewaySectionView);
const CateringSection = memo(CateringSectionView);
const ReviewsSection = memo(ReviewsSectionView);
const FaqSection = memo(FaqSectionView);

function AppContent() {
  const { state, isAdmin, editing } = useCustomization();
  const [selectedAddress, setSelectedAddress] = useState('');
  const [isAddressModalOpen, setIsAddressModalOpen] = useState(false);
  // Box builder: the pack to start with, or '' for the most popular one
  const [builderPackId, setBuilderPackId] = useState<string | null>(null);
  const [isAdminLoginOpen, setIsAdminLoginOpen] = useState(false);
  const [settingsTab, setSettingsTab] = useState<SettingsTab | null>(null);

  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [packItems, setPackItems] = useState<BoxPackOrderItem[]>([]);
  const [sauceItems, setSauceItems] = useState<{ sauce: SauceItem; quantity: number }[]>([]);
  
  // Once opened, keep checkout mounted while an order awaits confirmation.
  const [isCartOpen, setIsCartOpen] = useState<boolean | null>(null);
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
  const [savedOrder, setSavedOrder] = useState(loadSavedOrder);

  // Back from the payment page, or it was left halfway
  const [checkout] = useState(loadCheckout);
  const [returned, setReturned] = useState(() => (IS_MOBILE_PREVIEW ? null : paymentToCheck(window.location, checkout)));
  const [resume, setResume] = useState<CheckoutSession | null>(null);
  const [requestedCoupon, setRequestedCoupon] = useState<{ code: string } | null>(null);

  const totalCartCount = cartItems.reduce((acc, item) => acc + item.quantity, 0) +
    packItems.reduce((acc, p) => acc + p.pack.empanadasCount, 0) +
    sauceItems.reduce((acc, s) => acc + s.quantity, 0);

  const subtotalDishes = cartItems.reduce((acc, item) => acc + dishLineTotal(item.dish, item.quantity, state.pricingRules), 0);
  const subtotalPacks = packItems.reduce((acc, p) => acc + p.totalPrice, 0);
  const subtotalSauces = sauceItems.reduce((acc, s) => acc + s.sauce.price * s.quantity, 0);
  const cartSubtotal = subtotalDishes + subtotalPacks + subtotalSauces;

  const freeShippingThreshold = state.pricingRules.freeShippingThreshold ?? state.restaurantInfo.freeShippingThreshold ?? 20;
  const showBuyBar = totalCartCount > 0 && !isCartOpen;

  // Last purchase of this device, offered while the cart is empty
  const lastCart = savedOrder && !isAdmin && totalCartCount === 0 ? restoreOrder(savedOrder, state) : null;
  const canRepeat = lastCart !== null && lastCart.items.length + lastCart.packItems.length + lastCart.sauceItems.length > 0;

  const handleRepeatOrder = () => {
    if (!lastCart) return;
    setCartItems(lastCart.items);
    setPackItems(lastCart.packItems);
    setSauceItems(lastCart.sauceItems);
    setIsCartOpen(true);
  };

  const rememberOrder = (summary: SavedOrder | null, orderId: string) => {
    if (summary) {
      setSavedOrder(summary);
      storeSavedOrder(summary);
    }
    setLastConfirmedOrderId(orderId);
    try {
      localStorage.setItem('satuco_last_order', orderId);
    } catch {}
  };

  const closePaymentReturn = () => {
    window.history.replaceState(null, '', '/');
    setReturned(null);
  };

  const handleResumePurchase = () => {
    closePaymentReturn();
    if (!checkout || isAdmin) return;
    const cart = restoreOrder(checkout.cart, state);
    setCartItems(cart.items);
    setPackItems(cart.packItems);
    setSauceItems(cart.sauceItems);
    setResume(checkout);
    setIsCartOpen(true);
  };

  const handleForgetOrder = () => {
    storeSavedOrder(null);
    setSavedOrder(null);
  };

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 4000);
  };

  // On phones the buy bar already tells it, and the notice would cover the products
  const showAdded = (msg: string) => {
    if (isCartOpen || (!isAdmin && window.matchMedia('(max-width: 639px)').matches)) return;
    showToast(msg);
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
    if (el) el.scrollIntoView({ behavior: 'auto' });
    else window.open(buildOrderInquiryLink(state.restaurantInfo.whatsapp, lastConfirmedOrderId), '_blank', 'noopener');
  };

  const handleScrollToCatalog = () => {
    // The owner may have removed the menu
    const target = ['sabores', 'packs', 'favoritos', 'promos'].map((id) => document.getElementById(id)).find(Boolean);
    target?.scrollIntoView({ behavior: 'auto' });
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
    showAdded(`Añadido: ${quantity} ${dishShortName(dish)}`);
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
    showAdded(`Añadido: ${sauce.name}`);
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
        return <CartaSection {...dishList} onBuildBox={setBuilderPackId} sauceItems={sauceItems} onSetSauceQuantity={handleSetSauceQuantity} />;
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
      className={`min-h-screen text-ink selection:bg-ink/20 ${isAdmin && !IS_MOBILE_PREVIEW ? 'pb-24 bg-ink' : 'bg-white'} ${showBuyBar && !isAdmin ? 'max-sm:pb-24' : ''}`}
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
      />

      <main>
        {visibleSections.map((section, index) => {
          // Grey and white take turns, starting with grey after the cover
          const position = visibleSections.slice(0, index).filter((s) => s.id !== 'hero').length;
          const content = <div className={position % 2 === 0 ? 'bg-mist' : 'bg-white'}>{renderSection(section.id)}</div>;
          if (!editing) {
            // Right after the cover, or at the top when there is none
            const repeatHere = index === Math.max(0, visibleSections.findIndex((s) => s.id === 'hero'));
            const repeat = repeatHere && canRepeat && <RepeatOrder cart={lastCart} onRepeat={handleRepeatOrder} onForget={handleForgetOrder} />;
            return (
              <Fragment key={section.id}>
                {section.id !== 'hero' && repeat}
                {content}
                {section.id === 'hero' && repeat}
              </Fragment>
            );
          }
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

      <Suspense fallback={null}>
        {isAdmin && !IS_MOBILE_PREVIEW && <EditorBar onOpenSettings={() => setSettingsTab('productos')} onOpenOrders={() => setSettingsTab('pedidos')} onMessage={showToast} />}
      </Suspense>

      {showBuyBar && (
        <BuyBar
          count={totalCartCount}
          subtotal={cartSubtotal}
          missingForFreeDelivery={Math.max(0, freeShippingThreshold - cartSubtotal)}
          aboveEditor={isAdmin && !IS_MOBILE_PREVIEW}
          onOpenCart={() => setIsCartOpen(true)}
        />
      )}

      <Suspense fallback={null}>
        {builderPackId !== null && (
          <BoxBuilderDialog initialPackId={builderPackId} onClose={() => setBuilderPackId(null)} onAddBox={handleAddBoxToCart} />
        )}
      </Suspense>

      <Suspense fallback={null}>
        {isAddressModalOpen && (
          <AddressModal onClose={() => setIsAddressModalOpen(false)} currentAddress={selectedAddress} onSelectAddress={setSelectedAddress} />
        )}
      </Suspense>

      <Suspense fallback={null}>
        {selectedDish && (
          <DishDetailModal key={selectedDish.id} dish={selectedDish} onClose={() => setSelectedDish(null)} onAddToCart={handleAddToCart} />
        )}
      </Suspense>

      <Suspense fallback={null}>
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
      </Suspense>

      <Suspense fallback={null}>
        {isCartOpen !== null && (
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
            onAddDish={(dish) => handleAddToCart(dish)}
            onRepeatOrder={canRepeat ? handleRepeatOrder : undefined}
            repeatIncomplete={lastCart?.incomplete}
            requestedCoupon={requestedCoupon}
            resume={resume}
            onOrderPlaced={(order) => {
              setResume(null);
              rememberOrder(summarizeOrder(order), order.orderId);
            }}
          />
        )}
      </Suspense>

      <Suspense fallback={null}>
        {returned && (
          <PaymentReturn
            payment={returned}
            session={checkout}
            onPaid={(orderId) => rememberOrder(checkout?.cart ?? null, orderId)}
            onResume={handleResumePurchase}
            onClose={closePaymentReturn}
          />
        )}
      </Suspense>

      {/* Admin Modals */}
      <Suspense fallback={null}>
        {isAdminLoginOpen && (
          <AdminLoginModal
            onClose={() => setIsAdminLoginOpen(false)}
            onSuccess={() => {
              setIsAdminLoginOpen(false);
              showToast('Ya puedes editar: toca un texto o una foto.');
            }}
          />
        )}
      </Suspense>

      <Suspense fallback={null}>
        {isAdmin && settingsTab && <SettingsPanel initialTab={settingsTab} onClose={() => setSettingsTab(null)} />}
      </Suspense>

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
