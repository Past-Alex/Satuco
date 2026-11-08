import { useState, useEffect } from 'react';
import {
  X,
  Store,
  UtensilsCrossed,
  Package,
  Sparkles,
  HelpCircle,
  Shield,
  RotateCcw,
  Download,
  Upload,
  Plus,
  Trash2,
  Edit2,
  Check,
  Flame,
  Layers,
  Palette,
  Eye,
  EyeOff,
  LayoutGrid,
  ArrowUp,
  ArrowDown,
  Quote,
  MapPin,
  Clock,
  Phone,
  FileText,
  Bookmark,
  Camera,
  Image as ImageIcon,
  Percent,
  Tag,
  DollarSign,
  Ticket,
  Edit3,
} from 'lucide-react';
import { useCustomization, THEME_PRESETS } from '../context/CustomizationContext';
import {
  Dish,
  EmpanadaPack,
  SauceItem,
  EmpanadaCategoryId,
  CustomSection,
  CustomSectionLayout,
  CustomCardItem,
  BranchLocation,
} from '../types/restaurant';
import { soundFx } from '../utils/audioEffects';
import ProductVisual from './ProductVisual';

interface AdminEditorModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialTab?:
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
    | 'security';
}

export default function AdminEditorModal({ isOpen, onClose, initialTab = 'sections' }: AdminEditorModalProps) {
  const {
    state,
    liveEditMode,
    setLiveEditMode,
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
    updateDeunaConfig,
    updateHero,
    updateTheme,
    applyThemePreset,
    updateOven,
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
    saveBranch,
    addBranch,
    deleteBranch,
    saveGalleryItem,
    addGalleryItem,
    deleteGalleryItem,
    toggleSectionVisibility,
    moveSection,
    addCustomSection,
    updateCustomSection,
    deleteCustomSection,
    resetSectionsOrder,
    updateAdminPin,
    resetToDefaults,
    exportConfigJson,
    importConfigJson,
    logoutAdmin,
  } = useCustomization();

  const [activeTab, setActiveTab] = useState<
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
  >(initialTab);
  const [customMassPercent, setCustomMassPercent] = useState<number>(5);

  useEffect(() => {
    if (isOpen && initialTab) {
      setActiveTab(initialTab);
    }
  }, [isOpen, initialTab]);

  // Dish editor sub-state
  const [editingDish, setEditingDish] = useState<Dish | null>(null);
  const [isDishModalOpen, setIsDishModalOpen] = useState(false);

  // Custom Section modal state
  const [isCustomSectionModalOpen, setIsCustomSectionModalOpen] = useState(false);
  const [editingCustomSection, setEditingCustomSection] = useState<Partial<CustomSection> | null>(null);
  const [cardIconInput, setCardIconInput] = useState('✦');
  const [cardTitleInput, setCardTitleInput] = useState('');
  const [cardDescInput, setCardDescInput] = useState('');

  // Faq editor sub-state
  const [newFaqQ, setNewFaqQ] = useState('');
  const [newFaqA, setNewFaqA] = useState('');

  // Pin state
  const [newPinInput, setNewPinInput] = useState('');
  const [pinNotice, setPinNotice] = useState(false);
  const [saveToast, setSaveToast] = useState(false);

  if (!isOpen) return null;

  const triggerSaveNotification = (msg?: string) => {
    soundFx.playBell();
    setSaveToast(true);
    setTimeout(() => setSaveToast(false), 2500);
  };

  const handleOpenNewDish = () => {
    setEditingDish({
      id: 'emp-' + Date.now(),
      name: '',
      category: 'clasicas',
      description: '',
      price: 4.5,
      currency: '$',
      sealStamp: 'NUEVO SABOR',
      repulgue: 'Trenza tradicional de autor',
      isBestseller: false,
      isChefSpecial: false,
      isVegetarian: false,
      isSpicy: false,
    });
    setIsDishModalOpen(true);
  };

  const handleSaveDishForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingDish || !editingDish.name.trim()) return;
    saveDish(editingDish);
    setIsDishModalOpen(false);
    setEditingDish(null);
    triggerSaveNotification();
  };

  // Custom Section Templates
  const handleApplyTemplate = (type: CustomSectionLayout) => {
    soundFx.playBoxDrop();
    if (type === 'banner_cta') {
      setEditingCustomSection({
        title: 'Degustación Ecuatoriana & Envío Gratis',
        badge: 'Privilegio Exclusivo',
        description: 'Disfrute de nuestra selección de Lomo Fino Andino, Seco de Chivo Lojano y Encocado Esmeraldeño con envío sin costo en pedidos superiores a $20 USD.',
        layout: 'banner_cta',
        buttonText: 'Hacer Pedido Ahora',
        buttonLink: '#sabores',
        enabled: true,
      });
    } else if (type === 'feature_split') {
      setEditingCustomSection({
        title: 'La Alta Empanadería Ecuatoriana Llevada al Extremo',
        badge: 'Maestría Gastronómica',
        subtitle: 'Elaboradas cada mañana con mantequilla pura de hacienda andina (Machachi)',
        description: 'Cada creación equilibra 72 capas crujientes, melosidad y guisos cocinados lentamente durante 8 horas en pailas de bronce y hornos de piedra volcánica.',
        layout: 'feature_split',
        buttonText: 'Explorar Nuestra Carta',
        buttonLink: '#sabores',
        highlightEmoji: '🥟',
        cards: [
          { id: '1', icon: '✦', title: '72 Capas Crujientes', description: 'Hojaldre ligero y aireado.' },
          { id: '2', icon: '🧈', title: 'Mantequilla de Machachi', description: 'Grasa noble de hacienda andina sin aditivos.' },
        ],
        enabled: true,
      });
    } else if (type === 'grid_cards') {
      setEditingCustomSection({
        title: '¿Por Qué Elegir SATUCO Ecuador?',
        badge: 'Excelencia de Origen',
        description: 'Cuidamos cada detalle para ofrecerle una experiencia de degustación ecuatoriana inigualable.',
        layout: 'grid_cards',
        buttonText: 'Conocer Nuestros Sabores',
        buttonLink: '#sabores',
        cards: [
          { id: '1', icon: '🌿', title: 'Origen 100% Ecuatoriano', description: 'Cortes de la Sierra, camarón de Esmeraldas y quesos de Cayambe y Chone.' },
          { id: '2', icon: '📦', title: 'Cofres Térmicos Satinados', description: 'Llegan a su mesa calientes y con el crujido intacto en Quito, Cumbayá y Samborondón.' },
          { id: '3', icon: '⏱️', title: 'Horneadas al Momento', description: 'Tandas continuas cada 30 minutos en piedra volcánica.' },
        ],
        enabled: true,
      });
    } else if (type === 'image_showcase') {
      setEditingCustomSection({
        title: 'Galería Especial del Obrador & Eventos en Ecuador',
        badge: 'Banner Fotográfico Oficial',
        description: 'Sube aquí tu fotografía promocional de gran formato para destacar eventos, nuevos sabores ecuatorianos o promociones especiales.',
        layout: 'image_showcase',
        buttonText: 'Pedir del Catálogo',
        buttonLink: '#catalogo',
        highlightEmoji: '📸',
        enabled: true,
      });
    } else {
      setEditingCustomSection({
        title: 'El Secreto de Nuestro Crujido Andino',
        badge: 'Manifiesto de la Maison',
        description: 'El tiempo no se puede apresurar: el secreto reside en el reposo en frío de la masa y el fuego lento del refrito ecuatoriano durante toda la noche.',
        layout: 'text_quote',
        quoteAuthor: 'Maestras Hojaldreras de Quito',
        quoteRole: 'Jefatura de Obrador SATUCO Ecuador',
        buttonText: 'Descubrir la Colección',
        buttonLink: '#sabores',
        enabled: true,
      });
    }
  };

  const handleOpenNewCustomSection = () => {
    handleApplyTemplate('image_showcase');
    setIsCustomSectionModalOpen(true);
  };

  const handleSaveCustomSection = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCustomSection || !editingCustomSection.title?.trim()) return;

    if (editingCustomSection.id) {
      updateCustomSection(editingCustomSection.id, editingCustomSection);
    } else {
      addCustomSection({
        title: editingCustomSection.title.trim(),
        badge: editingCustomSection.badge?.trim() || undefined,
        subtitle: editingCustomSection.subtitle?.trim() || undefined,
        description: editingCustomSection.description?.trim() || '',
        layout: editingCustomSection.layout || 'image_showcase',
        buttonText: editingCustomSection.buttonText?.trim() || undefined,
        buttonLink: editingCustomSection.buttonLink?.trim() || undefined,
        highlightEmoji: editingCustomSection.highlightEmoji?.trim() || '📸',
        image: editingCustomSection.image || undefined,
        galleryImages: editingCustomSection.galleryImages || [],
        quoteAuthor: editingCustomSection.quoteAuthor?.trim() || undefined,
        quoteRole: editingCustomSection.quoteRole?.trim() || undefined,
        cards: editingCustomSection.cards || [],
        enabled: true,
      });
    }

    setIsCustomSectionModalOpen(false);
    setEditingCustomSection(null);
    triggerSaveNotification();
  };

  const handleAddCardToCustomSection = () => {
    if (!cardTitleInput.trim() || !editingCustomSection) return;
    const newCard: CustomCardItem = {
      id: 'card-' + Date.now(),
      icon: cardIconInput.trim() || '✦',
      title: cardTitleInput.trim(),
      description: cardDescInput.trim(),
    };
    const currentCards = editingCustomSection.cards || [];
    setEditingCustomSection({
      ...editingCustomSection,
      cards: [...currentCards, newCard],
    });
    setCardTitleInput('');
    setCardDescInput('');
  };

  const handleRemoveCardFromCustomSection = (cardId: string) => {
    if (!editingCustomSection) return;
    setEditingCustomSection({
      ...editingCustomSection,
      cards: (editingCustomSection.cards || []).filter((c) => c.id !== cardId),
    });
  };

  const handleAddNewBranch = () => {
    addBranch({
      name: 'Nueva Sucursal SATUCO Ecuador',
      badge: 'Atelier Gastronómico',
      tagline: 'Horno de piedra volcánica y retiro en tienda',
      address: 'Av. Amazonas y Naciones Unidas, Quito, Ecuador',
      phone: '+593 2 245 0000',
      schedule: '12:00 - 22:30 (Lunes a Domingo)',
      metro: 'Estación Iñaquito / Metro de Quito',
      parking: 'Parqueadero privado en el edificio',
      isMain: false,
    });
    triggerSaveNotification();
  };

  const handleAddFaqSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFaqQ.trim() || !newFaqA.trim()) return;
    addFaq({ q: newFaqQ.trim(), a: newFaqA.trim() });
    setNewFaqQ('');
    setNewFaqA('');
    triggerSaveNotification();
  };

  const handleExport = () => {
    const jsonStr = exportConfigJson();
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `satuco-config-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    triggerSaveNotification();
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      if (content) {
        if (importConfigJson(content)) {
          triggerSaveNotification();
        } else {
          alert('Error: Archivo JSON no válido');
        }
      }
    };
    reader.readAsText(file);
  };

  const handleSaveNewPin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPinInput.trim()) return;
    updateAdminPin(newPinInput.trim());
    setNewPinInput('');
    setPinNotice(true);
    triggerSaveNotification();
    setTimeout(() => setPinNotice(false), 3000);
  };

  const activeSections = state.sectionsOrder.filter((s) => s.enabled);
  const inactiveSections = state.sectionsOrder.filter((s) => !s.enabled);

  return (
    <div data-lenis-prevent="true" className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-stone-950/75 backdrop-blur-md animate-in fade-in duration-200">
      <div
        data-lenis-prevent="true"
        className="w-full max-w-5xl bg-white border border-[#EADFC2] rounded-3xl shadow-2xl flex flex-col h-[90vh] overflow-hidden text-[#2A2118] relative"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Header */}
        <div 
          style={{ backgroundColor: state.theme.primaryColor }}
          className="p-5 sm:p-6 text-[#FFFBF0] border-b border-black/10 flex items-center justify-between shrink-0 transition-colors duration-300"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-white/15 border border-white/25 flex items-center justify-center">
              <LayoutGrid className="w-5 h-5 text-white" />
            </div>
            <div>
              <span className="text-[9px] uppercase tracking-[0.3em] text-[#FFF4D1] block font-serif">
                Panel Maestro de la Web
              </span>
              <h2 className="text-xl sm:text-2xl font-serif font-normal text-white">
                Quitar & Agregar Secciones / {state.restaurantInfo.name}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            {saveToast && (
              <span className="hidden md:inline-flex items-center gap-1.5 bg-white/20 text-white text-xs px-3 py-1 rounded-full font-serif animate-pulse">
                <Check className="w-3.5 h-3.5 text-white" />
                <span>Página actualizada en tiempo real</span>
              </span>
            )}

            <button
              type="button"
              onClick={() => {
                setLiveEditMode(!liveEditMode);
                soundFx.playBell();
              }}
              className={`px-3 py-1.5 rounded-full text-xs font-serif font-bold flex items-center gap-1.5 transition-all cursor-pointer border ${
                liveEditMode
                  ? 'bg-amber-400 text-[#0F0C09] border-amber-300 shadow-md'
                  : 'bg-white/15 hover:bg-white/25 text-white border-white/25'
              }`}
              title="Activa la edición rápida directamente sobre el catálogo, banners y promociones"
            >
              <Edit3 className="w-3.5 h-3.5" />
              <span>Edición en Vivo: {liveEditMode ? 'ON' : 'OFF'}</span>
            </button>

            <button
              onClick={() => {
                logoutAdmin();
                onClose();
              }}
              className="px-3.5 py-1.5 rounded-full bg-white/10 hover:bg-white/20 text-xs font-serif text-[#FFF4D1] hover:text-white transition-colors"
            >
              Cerrar Sesión
            </button>

            <button
              onClick={onClose}
              className="p-2 rounded-full text-white/80 hover:text-white hover:bg-white/10 transition-colors"
              aria-label="Cerrar"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="bg-[#FFFBF0] border-b border-[#EADFC2] px-4 py-2 flex items-center justify-start gap-1.5 overflow-x-auto no-scrollbar shrink-0 text-xs font-serif">
          {[
            { id: 'pricing', label: '💰 Porcentajes, Precios & IVA', icon: Percent },
            { id: 'promos', label: `🏷️ Promociones, Cupones & Textos (${(state.promoCards?.length || 0) + (state.coupons?.length || 0)})`, icon: Tag },
            { id: 'sections', label: `🧩 Gestor de Secciones (${activeSections.length}/${state.sectionsOrder.length})`, icon: LayoutGrid },
            { id: 'dishes', label: `🥟 Carta & Fotos Empanadas (${state.dishes.length})`, icon: UtensilsCrossed },
            { id: 'packs', label: `📦 Cofres & Packs (${state.packs.length})`, icon: Package },
            { id: 'sauces', label: `🌶️ Ajíes & Salsas (${state.sauces.length})`, icon: Layers },
            { id: 'gallery', label: `📸 Galería & Banners (${state.galleryItems?.length || 6})`, icon: Camera },
            { id: 'craft', label: '🏛️ Pilares Artesanos', icon: Sparkles },
            { id: 'branches', label: `📍 Sucursales (${state.branches?.length || 3})`, icon: MapPin },
            { id: 'hero', label: 'Hero & Portada', icon: Sparkles },
            { id: 'colors', label: '🎨 Colores & Tema', icon: Palette },
            { id: 'general', label: 'Restaurante & Deuna!', icon: Store },
            { id: 'faqs', label: `Preguntas FAQ (${state.faqs.length})`, icon: HelpCircle },
            { id: 'oven', label: 'Horno en Vivo', icon: Flame },
            { id: 'security', label: 'Seguridad & Backup', icon: Shield },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => {
                  setActiveTab(tab.id as any);
                  soundFx.playBoxDrop();
                }}
                style={isActive ? { backgroundColor: state.theme.primaryColor, color: '#ffffff' } : undefined}
                className={`px-3.5 py-2 rounded-xl flex items-center gap-1.5 whitespace-nowrap transition-all cursor-pointer ${
                  isActive
                    ? 'font-bold shadow-xs'
                    : 'text-[#6b5844] hover:text-[#2A2118] hover:bg-white'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Tab Contents */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6 text-xs font-sans">
          {/* TAB: PRICING, PERCENTAGES, TAXES & MASS ADJUSTMENT */}
          {activeTab === 'pricing' && (
            <div className="space-y-6 max-w-4xl mx-auto">
              <div className="p-5 sm:p-6 rounded-3xl bg-gradient-to-r from-[#0F0C09] via-[#38271c] to-[#2A2118] text-white flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-lg">
                <div className="space-y-1">
                  <span className="text-[10px] font-serif uppercase tracking-[0.25em] text-amber-300 font-bold block">
                    100% Editable en Tiempo Real · Moneda Oficial $ USD
                  </span>
                  <h3 className="text-xl sm:text-2xl font-serif font-bold text-white">
                    Control Maestro de Porcentajes, Impuestos (IVA), Descuentos & Precios
                  </h3>
                  <p className="text-xs text-stone-300">
                    Cualquier porcentaje o tarifa que cambie aquí actualiza automáticamente el catálogo, los packs, la cesta de compra y la pasarela Deuna! / Tarjetas.
                  </p>
                </div>
              </div>

              {/* 1. Todos los Porcentajes de Descuento y Ahorro */}
              <div className="p-5 rounded-3xl bg-[#FFFBF0] border border-[#EADFC2] space-y-4">
                <div className="flex items-center justify-between border-b border-[#EADFC2] pb-3">
                  <div className="flex items-center gap-2">
                    <Percent className="w-4 h-4 text-[#7A6A55]" />
                    <h4 className="text-base font-serif font-bold text-[#2A2118]">
                      1. Porcentajes de Descuento, Volumen & Ahorro en Catálogo
                    </h4>
                  </div>
                  <span className="text-[11px] font-mono text-emerald-700 font-bold">
                    Impacto directo en tienda
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  <div className="p-3.5 rounded-2xl bg-white border border-[#EADFC2]">
                    <label className="block font-serif font-bold text-[#2A2118] mb-1">
                      % Descuento Retiro en Local (Click & Collect)
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        min="0"
                        max="80"
                        step="1"
                        value={state.pricingRules.pickupDiscountPercent}
                        onChange={(e) => {
                          updatePricingRules({ pickupDiscountPercent: Number(e.target.value) });
                          triggerSaveNotification();
                        }}
                        className="w-full px-3 py-2 rounded-xl bg-[#FFFBF0] border border-[#EADFC2] font-mono font-bold text-sm text-[#2A2118]"
                      />
                      <span className="font-mono font-bold text-sm text-[#7A6A55]">%</span>
                    </div>
                    <p className="text-[10px] text-[#7a6a58] mt-1">
                      Se descuenta en la cesta cuando el cliente elige retirar en tienda.
                    </p>
                  </div>

                  <div className="p-3.5 rounded-2xl bg-white border border-[#EADFC2]">
                    <label className="block font-serif font-bold text-[#2A2118] mb-1">
                      % Descuento por Volumen (Llevando 3 unidades)
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        min="0"
                        max="80"
                        step="1"
                        value={state.pricingRules.qty3DiscountPercent}
                        onChange={(e) => {
                          updatePricingRules({ qty3DiscountPercent: Number(e.target.value) });
                          triggerSaveNotification();
                        }}
                        className="w-full px-3 py-2 rounded-xl bg-[#FFFBF0] border border-[#EADFC2] font-mono font-bold text-sm text-[#2A2118]"
                      />
                      <span className="font-mono font-bold text-sm text-[#7A6A55]">%</span>
                    </div>
                    <p className="text-[10px] text-[#7a6a58] mt-1">
                      Etiqueta en botón rápido &ldquo;x3 (-{state.pricingRules.qty3DiscountPercent}%)&rdquo; de cada empanada.
                    </p>
                  </div>

                  <div className="p-3.5 rounded-2xl bg-white border border-[#EADFC2]">
                    <label className="block font-serif font-bold text-[#2A2118] mb-1">
                      % Descuento por Volumen (Llevando 6 unidades)
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        min="0"
                        max="80"
                        step="1"
                        value={state.pricingRules.qty6DiscountPercent}
                        onChange={(e) => {
                          updatePricingRules({ qty6DiscountPercent: Number(e.target.value) });
                          triggerSaveNotification();
                        }}
                        className="w-full px-3 py-2 rounded-xl bg-[#FFFBF0] border border-[#EADFC2] font-mono font-bold text-sm text-[#2A2118]"
                      />
                      <span className="font-mono font-bold text-sm text-[#7A6A55]">%</span>
                    </div>
                    <p className="text-[10px] text-[#7a6a58] mt-1">
                      Etiqueta en botón rápido &ldquo;x6 (-{state.pricingRules.qty6DiscountPercent}%)&rdquo; de cada empanada.
                    </p>
                  </div>

                  <div className="p-3.5 rounded-2xl bg-white border border-[#EADFC2]">
                    <label className="block font-serif font-bold text-[#2A2118] mb-1">
                      % Ahorro Promocional en Cofres / Packs
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        min="0"
                        max="80"
                        step="1"
                        value={state.pricingRules.packDefaultSavingPercent}
                        onChange={(e) => {
                          updatePricingRules({ packDefaultSavingPercent: Number(e.target.value) });
                          triggerSaveNotification();
                        }}
                        className="w-full px-3 py-2 rounded-xl bg-[#FFFBF0] border border-[#EADFC2] font-mono font-bold text-sm text-[#2A2118]"
                      />
                      <span className="font-mono font-bold text-sm text-[#7A6A55]">%</span>
                    </div>
                    <p className="text-[10px] text-[#7a6a58] mt-1">
                      Muestra &ldquo;Ahorra {state.pricingRules.packDefaultSavingPercent}% en Packs&rdquo; y calcula el precio anterior tachado.
                    </p>
                  </div>

                  <div className="p-3.5 rounded-2xl bg-white border border-[#EADFC2]">
                    <label className="block font-serif font-bold text-[#2A2118] mb-1">
                      % Sobreprecio Tachado en Empanadas Destacadas
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        min="0"
                        max="100"
                        step="1"
                        value={state.pricingRules.strikethroughMarkupPercent}
                        onChange={(e) => {
                          updatePricingRules({ strikethroughMarkupPercent: Number(e.target.value) });
                          triggerSaveNotification();
                        }}
                        className="w-full px-3 py-2 rounded-xl bg-[#FFFBF0] border border-[#EADFC2] font-mono font-bold text-sm text-[#2A2118]"
                      />
                      <span className="font-mono font-bold text-sm text-[#7A6A55]">%</span>
                    </div>
                    <p className="text-[10px] text-[#7a6a58] mt-1">
                      Calcula automáticamente el precio tachado si el producto no tiene uno manual.
                    </p>
                  </div>
                </div>
              </div>

              {/* 2. Impuestos Ecuador (IVA), Tarifas de Envío, Empaque & Propinas */}
              <div className="p-5 rounded-3xl bg-[#FFFBF0] border border-[#EADFC2] space-y-4">
                <div className="flex items-center justify-between border-b border-[#EADFC2] pb-3">
                  <div className="flex items-center gap-2">
                    <DollarSign className="w-4 h-4 text-[#7A6A55]" />
                    <h4 className="text-base font-serif font-bold text-[#2A2118]">
                      2. Impuestos SRI (IVA %), Tarifas de Envío, Empaque Térmico & Propinas
                    </h4>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="p-3.5 rounded-2xl bg-white border border-[#EADFC2]">
                    <label className="block font-serif font-bold text-[#2A2118] mb-1">
                      % IVA Ecuador (SRI)
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        min="0"
                        max="35"
                        step="0.5"
                        value={state.pricingRules.taxPercent}
                        onChange={(e) => {
                          updatePricingRules({ taxPercent: Number(e.target.value) });
                          triggerSaveNotification();
                        }}
                        className="w-full px-3 py-2 rounded-xl bg-[#FFFBF0] border border-[#EADFC2] font-mono font-bold text-sm text-[#2A2118]"
                      />
                      <span className="font-mono font-bold text-sm text-[#7A6A55]">%</span>
                    </div>
                    <label className="flex items-center gap-2 mt-2.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={state.pricingRules.taxIncludedInPrices}
                        onChange={(e) => {
                          updatePricingRules({ taxIncludedInPrices: e.target.checked });
                          triggerSaveNotification();
                        }}
                        className="w-4 h-4 accent-[#7A6A55]"
                      />
                      <span className="text-[11px] font-serif text-[#2A2118]">
                        IVA ya incluido en precios de carta
                      </span>
                    </label>
                  </div>

                  <div className="p-3.5 rounded-2xl bg-white border border-[#EADFC2]">
                    <label className="block font-serif font-bold text-[#2A2118] mb-1">
                      Costo de Envío a Domicilio ($ USD)
                    </label>
                    <input
                      type="number"
                      min="0"
                      step="0.25"
                      value={state.pricingRules.deliveryFee}
                      onChange={(e) => {
                        updatePricingRules({ deliveryFee: Number(e.target.value) });
                        triggerSaveNotification();
                      }}
                      className="w-full px-3 py-2 rounded-xl bg-[#FFFBF0] border border-[#EADFC2] font-mono font-bold text-sm text-[#2A2118]"
                    />
                    <p className="text-[10px] text-[#7a6a58] mt-1">
                      Se cobra cuando el pedido no supera el monto de envío gratis.
                    </p>
                  </div>

                  <div className="p-3.5 rounded-2xl bg-white border border-[#EADFC2]">
                    <label className="block font-serif font-bold text-[#2A2118] mb-1">
                      Envío Gratis Desde ($ USD)
                    </label>
                    <input
                      type="number"
                      min="0"
                      step="1"
                      value={state.pricingRules.freeShippingThreshold}
                      onChange={(e) => {
                        updatePricingRules({ freeShippingThreshold: Number(e.target.value) });
                        triggerSaveNotification();
                      }}
                      className="w-full px-3 py-2 rounded-xl bg-[#FFFBF0] border border-[#EADFC2] font-mono font-bold text-sm text-[#2A2118]"
                    />
                    <p className="text-[10px] text-[#7a6a58] mt-1">
                      Meta de la barra de envío gratis en el carrito y cabecera.
                    </p>
                  </div>

                  <div className="p-3.5 rounded-2xl bg-white border border-[#EADFC2]">
                    <label className="block font-serif font-bold text-[#2A2118] mb-1">
                      Cargo por Cofre / Empaque Térmico ($ USD)
                    </label>
                    <input
                      type="number"
                      min="0"
                      step="0.25"
                      value={state.pricingRules.packagingFee}
                      onChange={(e) => {
                        updatePricingRules({ packagingFee: Number(e.target.value) });
                        triggerSaveNotification();
                      }}
                      className="w-full px-3 py-2 rounded-xl bg-[#FFFBF0] border border-[#EADFC2] font-mono font-bold text-sm text-[#2A2118]"
                    />
                    <p className="text-[10px] text-[#7a6a58] mt-1">
                      Deja en $0.00 para empaque sin costo adicional.
                    </p>
                  </div>
                </div>

                {/* Opciones de Propina % */}
                <div className="p-4 rounded-2xl bg-white border border-[#EADFC2] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                  <div>
                    <span className="font-serif font-bold text-xs text-[#2A2118] block">
                      Botones de Porcentaje de Propina Voluntaria en el Checkout (%)
                    </span>
                    <span className="text-[11px] text-[#7a6a58]">
                      Edita los 4 botones de porcentaje que aparecen en la cesta de compra:
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    {(state.pricingRules.tipPercentages || [0, 5, 10, 15]).map((tipVal, idx) => (
                      <div key={idx} className="flex items-center gap-1 bg-[#FFFBF0] px-2.5 py-1.5 rounded-xl border border-[#EADFC2]">
                        <input
                          type="number"
                          min="0"
                          max="50"
                          value={tipVal}
                          onChange={(e) => {
                            const nextTips = [...(state.pricingRules.tipPercentages || [0, 5, 10, 15])];
                            nextTips[idx] = Number(e.target.value);
                            updatePricingRules({ tipPercentages: nextTips });
                            triggerSaveNotification();
                          }}
                          className="w-12 text-center font-mono font-bold text-xs text-[#2A2118] bg-transparent focus:outline-none"
                        />
                        <span className="text-xs font-mono text-[#7A6A55]">%</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* 3. Ajuste Masivo de Precios en 1 Clic */}
              <div className="p-5 rounded-3xl bg-[#FFFBF0] border border-[#EADFC2] space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#EADFC2] pb-3">
                  <div>
                    <h4 className="text-base font-serif font-bold text-[#2A2118]">
                      3. Ajuste Masivo de Todos los Precios por Porcentaje (1 Clic)
                    </h4>
                    <p className="text-xs text-[#7a6a58]">
                      Aumenta o reduce simultáneamente el precio de todas las empanadas, packs y salsas del catálogo.
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  {[-15, -10, -5, 5, 10, 15].map((pct) => (
                    <button
                      key={pct}
                      type="button"
                      onClick={() => {
                        adjustAllPricesByPercent(pct);
                        triggerSaveNotification();
                      }}
                      className={`px-4 py-2 rounded-xl font-mono font-bold text-xs cursor-pointer transition-all border ${
                        pct < 0
                          ? 'bg-rose-50 hover:bg-rose-100 text-rose-800 border-rose-200'
                          : 'bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border-emerald-200'
                      }`}
                    >
                      {pct > 0 ? `+${pct}% a Todo` : `${pct}% a Todo`}
                    </button>
                  ))}

                  <div className="flex items-center gap-2 ml-auto bg-white p-1.5 rounded-xl border border-[#EADFC2]">
                    <span className="text-xs font-serif text-[#6b5844] pl-2">Personalizado %:</span>
                    <input
                      type="number"
                      step="1"
                      value={customMassPercent}
                      onChange={(e) => setCustomMassPercent(Number(e.target.value))}
                      className="w-16 px-2 py-1 rounded-lg bg-[#FFFBF0] border border-[#EADFC2] font-mono font-bold text-xs text-center"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (customMassPercent !== 0) {
                          adjustAllPricesByPercent(customMassPercent);
                          triggerSaveNotification();
                        }
                      }}
                      style={{ backgroundColor: state.theme.primaryColor }}
                      className="px-3 py-1.5 rounded-lg text-white font-serif font-bold text-xs cursor-pointer"
                    >
                      Aplicar {customMassPercent > 0 ? `+${customMassPercent}%` : `${customMassPercent}%`}
                    </button>
                  </div>
                </div>

                {/* Tabla Rápida de Precios y % Descuento Individual por Producto */}
                <div className="pt-2 space-y-2">
                  <div className="font-serif font-bold text-xs text-[#2A2118]">
                    Edición Rápida de Precios, Precios Tachados y % Descuento Individual ({state.dishes.length} Empanadas):
                  </div>
                  <div className="max-h-72 overflow-y-auto rounded-2xl border border-[#EADFC2] bg-white divide-y divide-[#FFF4D1]">
                    {state.dishes.map((dish) => (
                      <div key={dish.id} className="p-2.5 px-3.5 flex flex-wrap items-center justify-between gap-3 hover:bg-[#FFFBF0]">
                        <div className="min-w-[180px] flex-1">
                          <span className="font-serif font-bold text-xs text-[#2A2118] block">{dish.name}</span>
                          <span className="text-[10px] text-[#7A6A55] uppercase">{dish.category}</span>
                        </div>
                        <div className="flex items-center gap-3">
                          <label className="flex items-center gap-1 text-[11px] text-[#6b5844]">
                            <span>Precio $:</span>
                            <input
                              type="number"
                              step="0.1"
                              value={dish.price}
                              onChange={(e) => {
                                saveDish({ ...dish, price: Number(e.target.value) });
                                triggerSaveNotification();
                              }}
                              className="w-18 px-2 py-1 rounded-lg bg-[#FFFBF0] border border-[#EADFC2] font-mono font-bold text-xs text-[#2A2118]"
                            />
                          </label>
                          <label className="flex items-center gap-1 text-[11px] text-[#6b5844]">
                            <span>Antes $:</span>
                            <input
                              type="number"
                              step="0.1"
                              placeholder="Auto"
                              value={dish.originalPrice ?? ''}
                              onChange={(e) => {
                                const val = e.target.value === '' ? undefined : Number(e.target.value);
                                saveDish({ ...dish, originalPrice: val });
                                triggerSaveNotification();
                              }}
                              className="w-18 px-2 py-1 rounded-lg bg-[#FFFBF0] border border-[#EADFC2] font-mono text-xs text-[#2A2118]"
                            />
                          </label>
                          <label className="flex items-center gap-1 text-[11px] text-[#6b5844]">
                            <span>Desc %:</span>
                            <input
                              type="number"
                              min="0"
                              max="90"
                              placeholder="0"
                              value={dish.discountPercent ?? ''}
                              onChange={(e) => {
                                const val = e.target.value === '' ? undefined : Number(e.target.value);
                                saveDish({ ...dish, discountPercent: val });
                                triggerSaveNotification();
                              }}
                              className="w-14 px-2 py-1 rounded-lg bg-[#FFFBF0] border border-[#EADFC2] font-mono font-bold text-xs text-rose-700"
                            />
                          </label>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB: PROMOTIONS, COUPONS & SECTION HEADERS */}
          {activeTab === 'promos' && (
            <div className="space-y-6 max-w-4xl mx-auto">
              {/* 1. Cupones de Descuento en Porcentaje (%) */}
              <div className="p-5 rounded-3xl bg-[#FFFBF0] border border-[#EADFC2] space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#EADFC2] pb-3">
                  <div className="flex items-center gap-2">
                    <Ticket className="w-5 h-5 text-[#7A6A55]" />
                    <div>
                      <h4 className="text-base font-serif font-bold text-[#2A2118]">
                        1. Códigos de Cupón & Descuentos por Porcentaje (%)
                      </h4>
                      <p className="text-xs text-[#7a6a58]">
                        Estos cupones funcionan en vivo dentro del Carrito de Compras y se muestran en el área promocional.
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      addCoupon({
                        code: 'PROMO' + Math.floor(10 + Math.random() * 89),
                        discountPercent: 15,
                        minOrderAmount: 10,
                        description: '15% de descuento especial en toda la carta',
                        active: true,
                      });
                      triggerSaveNotification();
                    }}
                    style={{ backgroundColor: state.theme.primaryColor }}
                    className="px-4 py-2 rounded-xl text-white font-serif font-bold text-xs flex items-center gap-1.5 cursor-pointer shrink-0"
                  >
                    <Plus className="w-4 h-4" />
                    <span>+ Crear Nuevo Cupón %</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {(state.coupons || []).map((coupon) => (
                    <div
                      key={coupon.id}
                      className={`p-4 rounded-2xl border space-y-3 transition-all ${
                        coupon.active
                          ? 'bg-white border-[#EADFC2] shadow-xs'
                          : 'bg-stone-100/70 border-stone-300 opacity-75'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 border-b border-[#FFF4D1] pb-2">
                        <div className="flex items-center gap-2">
                          <input
                            type="text"
                            value={coupon.code}
                            onChange={(e) => {
                              saveCoupon({ ...coupon, code: e.target.value.toUpperCase() });
                              triggerSaveNotification();
                            }}
                            className="px-2.5 py-1 rounded-lg bg-[#0F0C09] text-amber-300 font-mono font-bold text-xs uppercase w-36"
                          />
                          <span className="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 font-mono font-bold text-xs">
                            -{coupon.discountPercent}% OFF
                          </span>
                        </div>

                        <div className="flex items-center gap-2">
                          <label className="flex items-center gap-1 text-[11px] font-serif cursor-pointer">
                            <input
                              type="checkbox"
                              checked={coupon.active}
                              onChange={(e) => {
                                saveCoupon({ ...coupon, active: e.target.checked });
                                triggerSaveNotification();
                              }}
                              className="w-3.5 h-3.5 accent-emerald-600"
                            />
                            <span>Activo</span>
                          </label>
                          <button
                            type="button"
                            onClick={() => {
                              deleteCoupon(coupon.id);
                              triggerSaveNotification();
                            }}
                            className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 cursor-pointer"
                            title="Eliminar cupón"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-[11px] font-bold text-[#6b5844] mb-1">
                            % de Descuento:
                          </label>
                          <div className="flex items-center gap-1.5">
                            <input
                              type="number"
                              min="1"
                              max="95"
                              value={coupon.discountPercent}
                              onChange={(e) => {
                                saveCoupon({ ...coupon, discountPercent: Number(e.target.value) });
                                triggerSaveNotification();
                              }}
                              className="w-full px-2.5 py-1.5 rounded-lg bg-[#FFFBF0] border border-[#EADFC2] font-mono font-bold text-xs text-[#2A2118]"
                            />
                            <span className="font-mono font-bold text-xs text-[#7A6A55]">%</span>
                          </div>
                        </div>

                        <div>
                          <label className="block text-[11px] font-bold text-[#6b5844] mb-1">
                            Compra Mínima ($ USD):
                          </label>
                          <input
                            type="number"
                            min="0"
                            step="1"
                            value={coupon.minOrderAmount}
                            onChange={(e) => {
                              saveCoupon({ ...coupon, minOrderAmount: Number(e.target.value) });
                              triggerSaveNotification();
                            }}
                            className="w-full px-2.5 py-1.5 rounded-lg bg-[#FFFBF0] border border-[#EADFC2] font-mono text-xs text-[#2A2118]"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-[11px] font-bold text-[#6b5844] mb-1">
                          Descripción / Condición del Cupón:
                        </label>
                        <input
                          type="text"
                          value={coupon.description}
                          onChange={(e) => {
                            saveCoupon({ ...coupon, description: e.target.value });
                            triggerSaveNotification();
                          }}
                          className="w-full px-2.5 py-1.5 rounded-lg bg-[#FFFBF0] border border-[#EADFC2] text-xs text-[#2A2118]"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* 2. Tarjetas y Banners de Promociones */}
              <div className="p-5 rounded-3xl bg-[#FFFBF0] border border-[#EADFC2] space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#EADFC2] pb-3">
                  <div>
                    <h4 className="text-base font-serif font-bold text-[#2A2118]">
                      2. Tarjetas de Promociones & Ofertas Especiales ({state.promoCards?.length || 0})
                    </h4>
                    <p className="text-xs text-[#7a6a58]">
                      Edita títulos, porcentajes de ahorro, precios, códigos, colores y fotos de cada tarjeta promocional.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      addPromoCard({
                        badge: 'Nueva Promo Ecuador',
                        discountBadge: '-20% OFF',
                        title: 'Combo Degustación Ecuatoriana',
                        description: 'Incluye empanadas recién horneadas + ají de piedra volcánica.',
                        codeOrPrice: '$19.90 USD',
                        originalPriceText: '$24.90',
                        ctaText: 'Aprovechar Promo',
                        actionType: 'pack',
                        actionTarget: '#armar-caja',
                        styleVariant: 'primary',
                        enabled: true,
                      });
                      triggerSaveNotification();
                    }}
                    style={{ backgroundColor: state.theme.primaryColor }}
                    className="px-4 py-2 rounded-xl text-white font-serif font-bold text-xs flex items-center gap-1.5 cursor-pointer shrink-0"
                  >
                    <Plus className="w-4 h-4" />
                    <span>+ Añadir Tarjeta Promo</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {(state.promoCards || []).map((promo) => (
                    <div key={promo.id} className="p-4 rounded-2xl bg-white border border-[#EADFC2] space-y-3">
                      <div className="flex items-center justify-between gap-2 border-b border-[#FFF4D1] pb-2">
                        <span className="font-serif font-bold text-sm text-[#2A2118] truncate">{promo.title}</span>
                        <div className="flex items-center gap-1.5">
                          <label
                            style={{ backgroundColor: state.theme.primaryColor }}
                            className="px-2.5 py-1 rounded-lg text-white font-serif font-bold text-[10px] flex items-center gap-1 cursor-pointer"
                          >
                            <Camera className="w-3 h-3" />
                            <span>{promo.image ? 'Cambiar Foto' : 'Subir Foto'}</span>
                            <input
                              type="file"
                              accept="image/*"
                              onChange={(e) => {
                                const file = e.target.files?.[0];
                                if (!file) return;
                                const reader = new FileReader();
                                reader.onload = () => {
                                  if (typeof reader.result === 'string') {
                                    savePromoCard({ ...promo, image: reader.result });
                                    triggerSaveNotification();
                                  }
                                };
                                reader.readAsDataURL(file);
                              }}
                              className="hidden"
                            />
                          </label>
                          <button
                            type="button"
                            onClick={() => {
                              deletePromoCard(promo.id);
                              triggerSaveNotification();
                            }}
                            className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-2.5">
                        <div>
                          <label className="block text-[10px] font-bold text-[#6b5844] mb-0.5">Insignia Superior:</label>
                          <input
                            type="text"
                            value={promo.badge}
                            onChange={(e) => {
                              savePromoCard({ ...promo, badge: e.target.value });
                              triggerSaveNotification();
                            }}
                            className="w-full px-2.5 py-1.5 rounded-lg bg-[#FFFBF0] border border-[#EADFC2] text-xs"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] font-bold text-[#6b5844] mb-0.5">Etiqueta % / Ahorro:</label>
                          <input
                            type="text"
                            value={promo.discountBadge}
                            onChange={(e) => {
                              savePromoCard({ ...promo, discountBadge: e.target.value });
                              triggerSaveNotification();
                            }}
                            className="w-full px-2.5 py-1.5 rounded-lg bg-[#FFFBF0] border border-[#EADFC2] font-mono font-bold text-xs text-emerald-700"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-[10px] font-bold text-[#6b5844] mb-0.5">Título Principal:</label>
                        <input
                          type="text"
                          value={promo.title}
                          onChange={(e) => {
                            savePromoCard({ ...promo, title: e.target.value });
                            triggerSaveNotification();
                          }}
                          className="w-full px-2.5 py-1.5 rounded-lg bg-[#FFFBF0] border border-[#EADFC2] font-serif font-bold text-xs"
                        />
                      </div>

                      <div>
                        <label className="block text-[10px] font-bold text-[#6b5844] mb-0.5">Descripción:</label>
                        <textarea
                          rows={2}
                          value={promo.description}
                          onChange={(e) => {
                            savePromoCard({ ...promo, description: e.target.value });
                            triggerSaveNotification();
                          }}
                          className="w-full px-2.5 py-1.5 rounded-lg bg-[#FFFBF0] border border-[#EADFC2] text-xs"
                        />
                      </div>

                      <div className="grid grid-cols-3 gap-2">
                        <div>
                          <label className="block text-[10px] font-bold text-[#6b5844] mb-0.5">Precio / Código:</label>
                          <input
                            type="text"
                            value={promo.codeOrPrice}
                            onChange={(e) => {
                              savePromoCard({ ...promo, codeOrPrice: e.target.value });
                              triggerSaveNotification();
                            }}
                            className="w-full px-2 py-1.5 rounded-lg bg-[#FFFBF0] border border-[#EADFC2] font-mono font-bold text-xs"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] font-bold text-[#6b5844] mb-0.5">Precio Tachado:</label>
                          <input
                            type="text"
                            value={promo.originalPriceText || ''}
                            onChange={(e) => {
                              savePromoCard({ ...promo, originalPriceText: e.target.value || undefined });
                              triggerSaveNotification();
                            }}
                            className="w-full px-2 py-1.5 rounded-lg bg-[#FFFBF0] border border-[#EADFC2] font-mono text-xs"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] font-bold text-[#6b5844] mb-0.5">Texto Botón:</label>
                          <input
                            type="text"
                            value={promo.ctaText}
                            onChange={(e) => {
                              savePromoCard({ ...promo, ctaText: e.target.value });
                              triggerSaveNotification();
                            }}
                            className="w-full px-2 py-1.5 rounded-lg bg-[#FFFBF0] border border-[#EADFC2] text-xs"
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* 3. Encabezados y Textos de Todas las Secciones de la Tienda */}
              <div className="p-5 rounded-3xl bg-[#FFFBF0] border border-[#EADFC2] space-y-4">
                <div className="border-b border-[#EADFC2] pb-3">
                  <h4 className="text-base font-serif font-bold text-[#2A2118]">
                    3. Títulos, Subtítulos & Textos de las Secciones de la Web
                  </h4>
                  <p className="text-xs text-[#7a6a58]">
                    Personaliza los textos de cabecera de cada bloque de la tienda sin tocar código.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {Object.entries(state.sectionHeaders || {}).map(([secKey, header]) => (
                    <div key={secKey} className="p-4 rounded-2xl bg-white border border-[#EADFC2] space-y-2.5">
                      <div className="flex items-center justify-between border-b border-[#FFF4D1] pb-1.5">
                        <span className="text-[10px] font-mono uppercase tracking-widest px-2 py-0.5 rounded bg-[#FFFBF0] text-[#7A6A55] font-bold">
                          Sección: {secKey}
                        </span>
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="block text-[10px] font-bold text-[#6b5844] mb-0.5">Insignia Superior:</label>
                          <input
                            type="text"
                            value={header.badge}
                            onChange={(e) => {
                              updateSectionHeader(secKey, { badge: e.target.value });
                              triggerSaveNotification();
                            }}
                            className="w-full px-2.5 py-1.5 rounded-lg bg-[#FFFBF0] border border-[#EADFC2] text-xs"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] font-bold text-[#6b5844] mb-0.5">Subtítulo Destacado:</label>
                          <input
                            type="text"
                            value={header.subtitle}
                            onChange={(e) => {
                              updateSectionHeader(secKey, { subtitle: e.target.value });
                              triggerSaveNotification();
                            }}
                            className="w-full px-2.5 py-1.5 rounded-lg bg-[#FFFBF0] border border-[#EADFC2] text-xs"
                          />
                        </div>
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-[#6b5844] mb-0.5">Título Principal:</label>
                        <input
                          type="text"
                          value={header.title}
                          onChange={(e) => {
                            updateSectionHeader(secKey, { title: e.target.value });
                            triggerSaveNotification();
                          }}
                          className="w-full px-2.5 py-1.5 rounded-lg bg-[#FFFBF0] border border-[#EADFC2] font-serif font-bold text-xs"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-[#6b5844] mb-0.5">Descripción:</label>
                        <textarea
                          rows={2}
                          value={header.description}
                          onChange={(e) => {
                            updateSectionHeader(secKey, { description: e.target.value });
                            triggerSaveNotification();
                          }}
                          className="w-full px-2.5 py-1.5 rounded-lg bg-[#FFFBF0] border border-[#EADFC2] text-xs"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB: SECTIONS MANAGER (QUITAR Y AGREGAR SECCIONES) */}
          {activeTab === 'sections' && (
            <div className="space-y-6 max-w-4xl mx-auto">
              {/* Header with Explanatory Box & Primary Action */}
              <div className="p-5 sm:p-6 rounded-3xl bg-gradient-to-r from-[#FFFBF0] via-[#FFFBF0] to-[#FFF4D1] border border-[#EADFC2] flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                <div className="space-y-1 max-w-xl">
                  <span 
                    style={{ color: state.theme.primaryColor }}
                    className="text-[10px] font-serif uppercase tracking-[0.25em] font-bold block"
                  >
                    Control Total de la Página Web
                  </span>
                  <h3 
                    style={{ color: state.theme.textHeadingColor }}
                    className="text-xl sm:text-2xl font-serif font-normal"
                  >
                    Quitar Secciones y Agregar Nuevas Secciones
                  </h3>
                  <p className="text-xs text-[#7a6a58] leading-relaxed">
                    Puede <strong>quitar cualquier sección</strong> haciendo clic en el botón rojo <em>"Quitar de la Web"</em>, <strong>volver a agregarla</strong> cuando lo desee con el botón verde, o crear <strong>nuevas secciones personalizadas</strong> (banners, texto, imágenes y ventajas).
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={handleOpenNewCustomSection}
                    style={{ backgroundColor: state.theme.primaryColor }}
                    className="px-5 py-2.5 text-white text-xs font-serif uppercase tracking-wider font-bold rounded-full shadow-md transition-all flex items-center gap-2 cursor-pointer hover:scale-105"
                  >
                    <Plus className="w-4 h-4 text-white" />
                    <span>+ Agregar Nueva Sección</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      if (confirm('¿Restablecer todas las secciones originales de la web?')) {
                        resetSectionsOrder();
                        triggerSaveNotification();
                      }
                    }}
                    className="p-2.5 rounded-full bg-white border border-[#EADFC2] text-[#7a6a58] hover:text-[#2A2118] transition-colors"
                    title="Restablecer valores originales de fábrica"
                  >
                    <RotateCcw className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* LIST 1: SECCIONES ACTIVAS (VISIBLES EN LA PÁGINA) */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                    <h4 className="font-serif font-bold text-sm text-[#2A2118]">
                      Secciones Visibles en la Página ({activeSections.length})
                    </h4>
                  </div>
                  <span className="text-[11px] text-[#7a6a58]">
                    Haga clic en <strong>Quitar</strong> para ocultar cualquier sección
                  </span>
                </div>

                <div className="space-y-2">
                  {state.sectionsOrder.map((sec, index) => {
                    if (!sec.enabled) return null;
                    const isCustom = sec.type === 'custom';
                    const customItem = isCustom ? state.customSections?.find((cs) => cs.id === sec.id) : null;

                    return (
                      <div
                        key={sec.id}
                        className="p-3.5 sm:p-4 rounded-2xl bg-white border border-[#EADFC2] shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 hover:border-[#7A6A55] transition-colors"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          {/* Reorder Up/Down */}
                          <div className="flex flex-col gap-0.5 shrink-0">
                            <button
                              type="button"
                              onClick={() => {
                                moveSection(index, 'up');
                                soundFx.playBoxDrop();
                              }}
                              disabled={index === 0}
                              className="p-1 rounded bg-[#FFFBF0] hover:bg-[#FFF4D1] text-[#2A2118] disabled:opacity-20 cursor-pointer disabled:cursor-not-allowed"
                              title="Subir de posición"
                            >
                              <ArrowUp className="w-3 h-3" />
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                moveSection(index, 'down');
                                soundFx.playBoxDrop();
                              }}
                              disabled={index === state.sectionsOrder.length - 1}
                              className="p-1 rounded bg-[#FFFBF0] hover:bg-[#FFF4D1] text-[#2A2118] disabled:opacity-20 cursor-pointer disabled:cursor-not-allowed"
                              title="Bajar de posición"
                            >
                              <ArrowDown className="w-3 h-3" />
                            </button>
                          </div>

                          <div className="min-w-0">
                            <div className="flex items-center gap-2 mb-0.5">
                              <span 
                                style={{ color: state.theme.textHeadingColor }}
                                className="font-serif font-bold text-sm truncate"
                              >
                                {index + 1}. {sec.name}
                              </span>
                              <span className={`px-2 py-0.5 rounded text-[9px] font-mono uppercase tracking-wider ${
                                isCustom
                                  ? 'bg-amber-100 text-amber-900 border border-amber-300 font-bold'
                                  : 'bg-[#FFFBF0] text-[#6b5844] border border-[#EADFC2]'
                              }`}>
                                {isCustom ? '★ Creada por ti' : 'Sección Base'}
                              </span>
                            </div>
                            <p className="text-[11px] text-[#7a6a58] truncate max-w-lg">
                              {sec.description || (isCustom ? `Diseño: ${customItem?.layout}` : '')}
                            </p>
                          </div>
                        </div>

                        {/* Actions: Edit (if custom) + DIRECT QUITAR BOTÓN */}
                        <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
                          {isCustom && customItem && (
                            <>
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingCustomSection({ ...customItem });
                                  setIsCustomSectionModalOpen(true);
                                }}
                                className="px-3 py-1.5 rounded-full bg-[#FFFBF0] hover:bg-[#FFF4D1] text-[#2A2118] border border-[#EADFC2] text-xs font-serif flex items-center gap-1"
                                title="Editar contenido de la sección"
                              >
                                <Edit2 className="w-3 h-3" />
                                <span>Editar</span>
                              </button>

                              <button
                                type="button"
                                onClick={() => {
                                  if (confirm(`¿Eliminar definitivamente la sección "${sec.name}"?`)) {
                                    deleteCustomSection(sec.id);
                                    triggerSaveNotification();
                                  }
                                }}
                                className="p-2 rounded-full bg-white hover:bg-red-50 text-red-600 border border-red-200"
                                title="Eliminar para siempre"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </>
                          )}

                          {/* Red Button: Quitar de la web */}
                          <button
                            type="button"
                            onClick={() => {
                              toggleSectionVisibility(sec.id, false);
                              triggerSaveNotification();
                            }}
                            className="px-4 py-1.5 rounded-full bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 text-xs font-serif font-bold uppercase tracking-wider transition-all cursor-pointer flex items-center gap-1.5"
                            title="Quitar esta sección de la página web"
                          >
                            <Trash2 className="w-3.5 h-3.5 text-red-600" />
                            <span>Quitar de la Web</span>
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* LIST 2: SECCIONES QUITADAS / OCULTADAS (DISPONIBLES PARA VOLVER A AGREGAR) */}
              <div className="p-5 rounded-3xl bg-[#FFFBF0] border border-[#EADFC2] space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-stone-400" />
                    <h4 className="font-serif font-bold text-sm text-[#2A2118]">
                      Secciones Quitadas de la Web ({inactiveSections.length})
                    </h4>
                  </div>
                  <span className="text-[11px] text-[#7a6a58]">
                    Haga clic en <strong>+ Volver a Agregar</strong> para reactivarla
                  </span>
                </div>

                {inactiveSections.length === 0 ? (
                  <div className="p-4 rounded-2xl bg-white border border-[#EADFC2]/70 text-center text-xs text-[#7a6a58]">
                    Todas las secciones están visibles en este momento. Si desea quitar alguna, use el botón <strong>"Quitar de la Web"</strong> arriba.
                  </div>
                ) : (
                  <div className="space-y-2">
                    {inactiveSections.map((sec) => (
                      <div
                        key={sec.id}
                        className="p-3.5 rounded-2xl bg-white border border-stone-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 opacity-90 hover:opacity-100 transition-opacity"
                      >
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-serif font-bold text-sm text-stone-600">
                              {sec.name}
                            </span>
                            <span className="px-2 py-0.5 rounded text-[9px] font-mono bg-stone-100 text-stone-600 border border-stone-300">
                              Quitada / Inactiva
                            </span>
                          </div>
                          <p className="text-[11px] text-stone-500">{sec.description}</p>
                        </div>

                        <button
                          type="button"
                          onClick={() => {
                            toggleSectionVisibility(sec.id, true);
                            triggerSaveNotification();
                          }}
                          className="px-4 py-1.5 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-serif font-bold uppercase tracking-wider transition-all cursor-pointer flex items-center gap-1.5 shadow-sm"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>+ Volver a Agregar a la Web</span>
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB: GALLERY & PHOTO BANNERS */}
          {activeTab === 'gallery' && (
            <div className="space-y-6 max-w-4xl mx-auto">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-[#FFF4D1] pb-4">
                <div>
                  <span
                    style={{ color: state.theme.primaryColor }}
                    className="text-[10px] font-serif uppercase tracking-[0.25em] font-bold block mb-1"
                  >
                    Centro de Imágenes & Banners Promocionales
                  </span>
                  <h3 className="text-2xl font-serif text-[#2A2118]">
                    Galería Fotográfica & Banners de la Web ({(state.galleryItems || []).length} bloques)
                  </h3>
                  <p className="text-xs text-[#7a6a58]">
                    Sube fotografías desde tu celular o computadora para la Galería Visual, crea nuevos banners fotográficos o personaliza las fotos de cada sección.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    addGalleryItem({
                      title: 'Nuevo Banner Fotográfico SATUCO',
                      subtitle: 'Fotografía Oficial en Ecuador',
                      description: 'Suba su imagen promocional desde su computadora o celular.',
                      category: 'productos',
                      badge: 'Destacado',
                      ctaText: 'Ver Catálogo',
                      ctaLink: '#catalogo',
                      featuredWide: false,
                    });
                    triggerSaveNotification();
                  }}
                  style={{ backgroundColor: state.theme.primaryColor }}
                  className="px-4 py-2.5 rounded-full text-white text-xs font-serif font-bold uppercase tracking-wider shadow-md flex items-center gap-1.5 cursor-pointer shrink-0"
                >
                  <Plus className="w-4 h-4" />
                  <span>+ Añadir Nuevo Recuadro de Imagen</span>
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {(state.galleryItems || []).map((item) => (
                  <div
                    key={item.id}
                    className="p-4 rounded-2xl bg-[#FFFBF0] border border-[#EADFC2] space-y-3 flex flex-col justify-between"
                  >
                    <div className="space-y-3">
                      {/* Image Preview & Upload Bar */}
                      <div className="relative h-40 rounded-xl overflow-hidden bg-[#211711] border border-[#EADFC2] flex items-center justify-center">
                        {item.image ? (
                          <img
                            src={item.image}
                            alt={item.title}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="text-center p-4 text-[#FFF4D1]">
                            <Camera className="w-7 h-7 mx-auto mb-1 text-amber-300" />
                            <span className="text-xs font-serif block">{item.title}</span>
                            <span className="text-[10px] text-[#FFCD00]">Ilustración activa · Sube tu foto real aquí</span>
                          </div>
                        )}

                        <div className="absolute bottom-2.5 right-2.5 flex items-center gap-1.5">
                          <label className="px-3 py-1.5 rounded-xl bg-black/80 hover:bg-black text-white border border-white/25 text-[11px] font-serif font-bold flex items-center gap-1.5 cursor-pointer shadow-md">
                            <Upload className="w-3.5 h-3.5 text-amber-300" />
                            <span>{item.image ? 'Cambiar Foto' : 'Subir Foto'}</span>
                            <input
                              type="file"
                              accept="image/*"
                              onChange={(e) => {
                                const file = e.target.files?.[0];
                                if (!file) return;
                                const reader = new FileReader();
                                reader.onload = () => {
                                  if (typeof reader.result === 'string') {
                                    saveGalleryItem({ ...item, image: reader.result });
                                    triggerSaveNotification();
                                  }
                                };
                                reader.readAsDataURL(file);
                              }}
                              className="hidden"
                            />
                          </label>
                          {item.image && (
                            <button
                              type="button"
                              onClick={() => {
                                saveGalleryItem({ ...item, image: undefined });
                                triggerSaveNotification();
                              }}
                              className="px-2.5 py-1.5 rounded-xl bg-rose-600 text-white text-[10px] font-serif font-bold cursor-pointer"
                            >
                              Quitar Foto
                            </button>
                          )}
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        <div>
                          <label className="block text-[11px] text-[#6b5844] font-bold mb-1">Título:</label>
                          <input
                            type="text"
                            value={item.title}
                            onChange={(e) => {
                              saveGalleryItem({ ...item, title: e.target.value });
                              triggerSaveNotification();
                            }}
                            className="w-full px-3 py-1.5 rounded-lg bg-white border border-[#EADFC2] text-[#2A2118]"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] text-[#6b5844] font-bold mb-1">Categoría:</label>
                          <select
                            value={item.category}
                            onChange={(e) => {
                              saveGalleryItem({ ...item, category: e.target.value as any });
                              triggerSaveNotification();
                            }}
                            className="w-full px-3 py-1.5 rounded-lg bg-white border border-[#EADFC2] text-[#2A2118]"
                          >
                            <option value="productos">Empanadas & Cofres</option>
                            <option value="obrador">Horno & Ingredientes</option>
                            <option value="eventos">Eventos & Catering</option>
                            <option value="sucursales">Locales en Ecuador</option>
                          </select>
                        </div>
                      </div>

                      <div>
                        <label className="block text-[11px] text-[#6b5844] font-bold mb-1">Subtítulo:</label>
                        <input
                          type="text"
                          value={item.subtitle}
                          onChange={(e) => {
                            saveGalleryItem({ ...item, subtitle: e.target.value });
                            triggerSaveNotification();
                          }}
                          className="w-full px-3 py-1.5 rounded-lg bg-white border border-[#EADFC2] text-[#2A2118]"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] text-[#6b5844] font-bold mb-1">Descripción:</label>
                        <textarea
                          rows={2}
                          value={item.description}
                          onChange={(e) => {
                            saveGalleryItem({ ...item, description: e.target.value });
                            triggerSaveNotification();
                          }}
                          className="w-full px-3 py-1.5 rounded-lg bg-white border border-[#EADFC2] text-[#2A2118]"
                        />
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-2 border-t border-[#EADFC2]">
                      <label className="flex items-center gap-1.5 cursor-pointer text-[11px] font-serif">
                        <input
                          type="checkbox"
                          checked={!!item.featuredWide}
                          onChange={(e) => {
                            saveGalleryItem({ ...item, featuredWide: e.target.checked });
                            triggerSaveNotification();
                          }}
                          className="w-3.5 h-3.5 accent-[#7A6A55]"
                        />
                        <span>Banner Ancho Destacado</span>
                      </label>

                      <button
                        type="button"
                        onClick={() => {
                          if (confirm(`¿Eliminar "${item.title}" de la galería?`)) {
                            deleteGalleryItem(item.id);
                            triggerSaveNotification();
                          }
                        }}
                        className="text-rose-600 hover:text-rose-800 text-[11px] font-serif font-bold flex items-center gap-1 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Eliminar</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB: BRANCHES & GOOGLE MAPS LOCATIONS */}
          {activeTab === 'branches' && (
            <div className="space-y-6 max-w-4xl mx-auto">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-[#FFF4D1] pb-4">
                <div>
                  <span 
                    style={{ color: state.theme.primaryColor }}
                    className="text-[10px] font-serif uppercase tracking-[0.25em] font-bold block mb-1"
                  >
                    Red de Sucursales & Mapas en Vivo
                  </span>
                  <h3 
                    style={{ color: state.theme.textHeadingColor }}
                    className="text-2xl font-serif font-normal"
                  >
                    Gestión de Sucursales & Google Maps
                  </h3>
                  <p className="text-xs text-[#7a6a58]">
                    Edite las direcciones, teléfonos, horarios y transportes de las 3 sucursales. Los mapas de Google Maps se actualizan automáticamente en la web.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleAddNewBranch}
                  style={{ backgroundColor: state.theme.primaryColor }}
                  className="px-4 py-2 text-white text-xs font-serif uppercase tracking-wider font-bold rounded-full shadow-sm transition-all flex items-center gap-1.5 cursor-pointer hover:opacity-90 shrink-0"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>+ Añadir Otra Sucursal</span>
                </button>
              </div>

              {/* Branches Editor Cards */}
              <div className="space-y-5">
                {(state.branches || []).map((branch, index) => (
                  <div
                    key={branch.id}
                    className="p-5 sm:p-6 rounded-3xl bg-[#FFFBF0] border border-[#EADFC2] space-y-4 relative"
                  >
                    <div className="flex items-center justify-between pb-3 border-b border-[#EADFC2]">
                      <div className="flex items-center gap-2">
                        <span 
                          style={{ backgroundColor: state.theme.primaryColor }}
                          className="w-6 h-6 rounded-full text-white text-xs font-serif font-bold flex items-center justify-center"
                        >
                          {index + 1}
                        </span>
                        <span className="font-serif font-bold text-base text-[#2A2118]">{branch.name}</span>
                        {branch.isMain && (
                          <span className="text-[10px] bg-amber-100 text-amber-900 border border-amber-300 px-2 py-0.5 rounded-full font-bold">
                            ★ Casa Matriz
                          </span>
                        )}
                      </div>

                      {state.branches && state.branches.length > 1 && (
                        <button
                          type="button"
                          onClick={() => {
                            if (confirm(`¿Eliminar la sucursal "${branch.name}"?`)) {
                              deleteBranch(branch.id);
                              triggerSaveNotification();
                            }
                          }}
                          className="text-red-500 hover:text-red-700 p-1.5 rounded-xl bg-white border border-red-200"
                          title="Eliminar sucursal"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      <div>
                        <label className="block font-serif font-bold text-[#2A2118] mb-1">Nombre de la Sucursal:</label>
                        <input
                          type="text"
                          value={branch.name}
                          onChange={(e) => {
                            saveBranch({ ...branch, name: e.target.value });
                            triggerSaveNotification();
                          }}
                          className="w-full px-3.5 py-2 rounded-xl bg-white border border-[#EADFC2] text-[#2A2118]"
                        />
                      </div>

                      <div>
                        <label className="block font-serif font-bold text-[#2A2118] mb-1">Insignia / Etiqueta:</label>
                        <input
                          type="text"
                          value={branch.badge}
                          onChange={(e) => {
                            saveBranch({ ...branch, badge: e.target.value });
                            triggerSaveNotification();
                          }}
                          className="w-full px-3.5 py-2 rounded-xl bg-white border border-[#EADFC2] text-[#2A2118]"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block font-serif font-bold text-[#2A2118] mb-1">
                        📍 Dirección Exacta para Google Maps (¡Se actualiza el mapa al instante!):
                      </label>
                      <input
                        type="text"
                        value={branch.address}
                        onChange={(e) => {
                          saveBranch({ ...branch, address: e.target.value });
                          triggerSaveNotification();
                        }}
                        className="w-full px-3.5 py-2 rounded-xl bg-white border border-[#EADFC2] text-[#2A2118] font-medium"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      <div>
                        <label className="block font-serif font-bold text-[#2A2118] mb-1">Teléfono de la Sucursal:</label>
                        <input
                          type="text"
                          value={branch.phone}
                          onChange={(e) => {
                            saveBranch({ ...branch, phone: e.target.value });
                            triggerSaveNotification();
                          }}
                          className="w-full px-3.5 py-2 rounded-xl bg-white border border-[#EADFC2] text-[#2A2118]"
                        />
                      </div>

                      <div>
                        <label className="block font-serif font-bold text-[#2A2118] mb-1">Horario de Apertura:</label>
                        <input
                          type="text"
                          value={branch.schedule}
                          onChange={(e) => {
                            saveBranch({ ...branch, schedule: e.target.value });
                            triggerSaveNotification();
                          }}
                          className="w-full px-3.5 py-2 rounded-xl bg-white border border-[#EADFC2] text-[#2A2118]"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      <div>
                        <label className="block font-serif font-bold text-[#2A2118] mb-1">Metro / Transporte Cercano:</label>
                        <input
                          type="text"
                          value={branch.metro}
                          onChange={(e) => {
                            saveBranch({ ...branch, metro: e.target.value });
                            triggerSaveNotification();
                          }}
                          className="w-full px-3.5 py-2 rounded-xl bg-white border border-[#EADFC2] text-[#2A2118]"
                        />
                      </div>

                      <div>
                        <label className="block font-serif font-bold text-[#2A2118] mb-1">Parking & Acceso en Coche:</label>
                        <input
                          type="text"
                          value={branch.parking}
                          onChange={(e) => {
                            saveBranch({ ...branch, parking: e.target.value });
                            triggerSaveNotification();
                          }}
                          className="w-full px-3.5 py-2 rounded-xl bg-white border border-[#EADFC2] text-[#2A2118]"
                        />
                      </div>
                    </div>

                    {/* Branch Photo Upload */}
                    <div className="p-3.5 rounded-2xl bg-white border border-[#EADFC2] flex flex-col sm:flex-row items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        {branch.image ? (
                          <img
                            src={branch.image}
                            alt={branch.name}
                            referrerPolicy="no-referrer"
                            className="w-20 h-14 rounded-xl object-cover border border-[#EADFC2]"
                          />
                        ) : (
                          <div className="w-20 h-14 rounded-xl bg-[#0F0C09] text-amber-300 flex items-center justify-center">
                            <Camera className="w-5 h-5" />
                          </div>
                        )}
                        <div>
                          <span className="font-serif font-bold text-xs text-[#2A2118] block">
                            Fotografía de la Sucursal ({branch.name})
                          </span>
                          <span className="text-[11px] text-[#7a6a58]">
                            Sube una foto del local desde tu dispositivo o pega una URL
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <label
                          style={{ backgroundColor: state.theme.primaryColor }}
                          className="px-3.5 py-2 rounded-xl text-white font-serif font-bold text-xs flex items-center gap-1.5 cursor-pointer"
                        >
                          <Upload className="w-3.5 h-3.5" />
                          <span>{branch.image ? 'Cambiar Foto' : 'Subir Foto'}</span>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (!file) return;
                              const reader = new FileReader();
                              reader.onload = () => {
                                if (typeof reader.result === 'string') {
                                  saveBranch({ ...branch, image: reader.result });
                                  triggerSaveNotification();
                                }
                              };
                              reader.readAsDataURL(file);
                            }}
                            className="hidden"
                          />
                        </label>
                        {branch.image && (
                          <button
                            type="button"
                            onClick={() => {
                              saveBranch({ ...branch, image: undefined });
                              triggerSaveNotification();
                            }}
                            className="px-2.5 py-2 rounded-xl bg-rose-100 text-rose-800 text-xs font-serif font-bold cursor-pointer"
                          >
                            Quitar
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB: COLORES & TEMA VISUAL */}
          {activeTab === 'colors' && (
            <div className="space-y-8 max-w-4xl mx-auto">
              <div className="border-b border-[#FFF4D1] pb-3">
                <span className="text-[10px] font-serif uppercase tracking-[0.25em] text-[#7A6A55] font-bold block mb-1">
                  Personalización Cromática Completa
                </span>
                <h3 className="text-2xl font-serif text-[#2A2118]">
                  Paletas de Color & Diseño Visual
                </h3>
                <p className="text-xs text-[#7a6a58]">
                  Elija una paleta predefinida con 1 clic o personalice libremente los códigos hexadecimales para ver cómo cambia toda la web en tiempo real.
                </p>
              </div>

              {/* 1. Presets */}
              <div className="space-y-3">
                <div className="font-serif font-bold text-sm text-[#2A2118] flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-[#7A6A55]" />
                  <span>Paletas Armónicas de Alta Gastronomía (1 Clic):</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                  {THEME_PRESETS.map((preset) => {
                    const isSelected = state.theme.activePreset === preset.id;
                    return (
                      <div
                        key={preset.id}
                        onClick={() => {
                          applyThemePreset(preset.id);
                          triggerSaveNotification();
                        }}
                        className={`p-4 rounded-2xl border-2 transition-all cursor-pointer flex flex-col justify-between ${
                          isSelected
                            ? 'bg-white border-[#7A6A55] shadow-md ring-2 ring-[#7A6A55]/20 scale-[1.02]'
                            : 'bg-[#FFFBF0] border-[#EADFC2] hover:bg-white hover:border-[#b89b72]'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-3">
                          <span className="font-serif font-bold text-sm text-[#2A2118]">
                            {preset.name}
                          </span>
                          {isSelected && (
                            <span className="w-4 h-4 rounded-full bg-[#7A6A55] text-white flex items-center justify-center text-[10px]">
                              ✓
                            </span>
                          )}
                        </div>

                        {/* Color swatches strip */}
                        <div className="flex items-center gap-2">
                          <span
                            className="w-7 h-7 rounded-full shadow-inner border border-black/10"
                            style={{ backgroundColor: preset.config.primaryColor }}
                            title="Color Primario"
                          />
                          <span
                            className="w-7 h-7 rounded-full shadow-inner border border-black/10"
                            style={{ backgroundColor: preset.config.textHeadingColor }}
                            title="Texto / Titulares"
                          />
                          <span
                            className="w-7 h-7 rounded-full shadow-inner border border-black/10"
                            style={{ backgroundColor: preset.config.bodyBgColor }}
                            title="Fondo de Página"
                          />
                          <span
                            className="w-7 h-7 rounded-full shadow-inner border border-black/10"
                            style={{ backgroundColor: preset.config.accentGoldColor }}
                            title="Acento Dorado / Secundario"
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* 2. Manual Custom Color Pickers */}
              <div className="p-5 rounded-3xl bg-[#FFFBF0] border border-[#EADFC2] space-y-4">
                <div className="font-serif font-bold text-sm text-[#2A2118] flex items-center justify-between">
                  <span>Ajuste Fino de Colores Hexadecimales:</span>
                  <span className="text-[10px] text-[#7a6a58] font-mono">Modo Experto</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {/* Primary Color */}
                  <div className="p-3 bg-white rounded-2xl border border-[#EADFC2] flex items-center justify-between gap-3">
                    <div>
                      <label className="block font-serif font-bold text-xs text-[#2A2118]">Color Primario (Botones/Insignias)</label>
                      <span className="text-[10px] font-mono text-[#7a6a58]">{state.theme.primaryColor}</span>
                    </div>
                    <input
                      type="color"
                      value={state.theme.primaryColor}
                      onChange={(e) => {
                        updateTheme({ primaryColor: e.target.value, activePreset: 'custom' });
                        triggerSaveNotification();
                      }}
                      className="w-10 h-10 rounded-xl cursor-pointer border-0 bg-transparent"
                    />
                  </div>

                  {/* Heading Text Color */}
                  <div className="p-3 bg-white rounded-2xl border border-[#EADFC2] flex items-center justify-between gap-3">
                    <div>
                      <label className="block font-serif font-bold text-xs text-[#2A2118]">Color de Titulares</label>
                      <span className="text-[10px] font-mono text-[#7a6a58]">{state.theme.textHeadingColor}</span>
                    </div>
                    <input
                      type="color"
                      value={state.theme.textHeadingColor}
                      onChange={(e) => {
                        updateTheme({ textHeadingColor: e.target.value, activePreset: 'custom' });
                        triggerSaveNotification();
                      }}
                      className="w-10 h-10 rounded-xl cursor-pointer border-0 bg-transparent"
                    />
                  </div>

                  {/* Body BG Color */}
                  <div className="p-3 bg-white rounded-2xl border border-[#EADFC2] flex items-center justify-between gap-3">
                    <div>
                      <label className="block font-serif font-bold text-xs text-[#2A2118]">Fondo Principal de Página</label>
                      <span className="text-[10px] font-mono text-[#7a6a58]">{state.theme.bodyBgColor}</span>
                    </div>
                    <input
                      type="color"
                      value={state.theme.bodyBgColor}
                      onChange={(e) => {
                        updateTheme({ bodyBgColor: e.target.value, activePreset: 'custom' });
                        triggerSaveNotification();
                      }}
                      className="w-10 h-10 rounded-xl cursor-pointer border-0 bg-transparent"
                    />
                  </div>

                  {/* Accent Gold Color */}
                  <div className="p-3 bg-white rounded-2xl border border-[#EADFC2] flex items-center justify-between gap-3">
                    <div>
                      <label className="block font-serif font-bold text-xs text-[#2A2118]">Acento Dorado / Detalles</label>
                      <span className="text-[10px] font-mono text-[#7a6a58]">{state.theme.accentGoldColor}</span>
                    </div>
                    <input
                      type="color"
                      value={state.theme.accentGoldColor}
                      onChange={(e) => {
                        updateTheme({ accentGoldColor: e.target.value, activePreset: 'custom' });
                        triggerSaveNotification();
                      }}
                      className="w-10 h-10 rounded-xl cursor-pointer border-0 bg-transparent"
                    />
                  </div>

                  {/* Footer BG Color */}
                  <div className="p-3 bg-white rounded-2xl border border-[#EADFC2] flex items-center justify-between gap-3">
                    <div>
                      <label className="block font-serif font-bold text-xs text-[#2A2118]">Fondo del Pie de Página</label>
                      <span className="text-[10px] font-mono text-[#7a6a58]">{state.theme.footerBgColor}</span>
                    </div>
                    <input
                      type="color"
                      value={state.theme.footerBgColor}
                      onChange={(e) => {
                        updateTheme({ footerBgColor: e.target.value, activePreset: 'custom' });
                        triggerSaveNotification();
                      }}
                      className="w-10 h-10 rounded-xl cursor-pointer border-0 bg-transparent"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB: GENERAL RESTAURANT INFO */}
          {activeTab === 'general' && (
            <div className="space-y-6 max-w-4xl mx-auto">
              <div className="border-b border-[#FFF4D1] pb-3">
                <h3 className="text-xl font-serif text-[#2A2118]">
                  Información Institucional & Contacto
                </h3>
                <p className="text-xs text-[#7a6a58]">
                  Estos datos se actualizan de inmediato en la cabecera, barra de anuncios, pie de página y botones de WhatsApp.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-serif text-[#2A2118] mb-1 font-bold">Nombre Corto:</label>
                  <input
                    type="text"
                    value={state.restaurantInfo.name}
                    onChange={(e) => updateRestaurantInfo({ name: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFFBF0] border border-[#EADFC2] text-[#2A2118] focus:outline-none focus:border-[#7A6A55]"
                  />
                </div>

                <div>
                  <label className="block font-serif text-[#2A2118] mb-1 font-bold">Nombre Completo de la Maison:</label>
                  <input
                    type="text"
                    value={state.restaurantInfo.fullName}
                    onChange={(e) => updateRestaurantInfo({ fullName: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFFBF0] border border-[#EADFC2] text-[#2A2118] focus:outline-none focus:border-[#7A6A55]"
                  />
                </div>

                <div>
                  <label className="block font-serif text-[#2A2118] mb-1 font-bold">Subtítulo Heráldico:</label>
                  <input
                    type="text"
                    value={state.restaurantInfo.subtitle}
                    onChange={(e) => updateRestaurantInfo({ subtitle: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFFBF0] border border-[#EADFC2] text-[#2A2118] focus:outline-none focus:border-[#7A6A55]"
                  />
                </div>

                <div>
                  <label className="block font-serif text-[#2A2118] mb-1 font-bold">Dirección Física (Casa Matriz):</label>
                  <input
                    type="text"
                    value={state.restaurantInfo.address}
                    onChange={(e) => updateRestaurantInfo({ address: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFFBF0] border border-[#EADFC2] text-[#2A2118] focus:outline-none focus:border-[#7A6A55]"
                  />
                </div>

                <div>
                  <label className="block font-serif text-[#2A2118] mb-1 font-bold">Teléfono de Reservas:</label>
                  <input
                    type="text"
                    value={state.restaurantInfo.phone}
                    onChange={(e) => updateRestaurantInfo({ phone: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFFBF0] border border-[#EADFC2] text-[#2A2118]"
                  />
                </div>

                <div>
                  <label className="block font-serif text-[#2A2118] mb-1 font-bold">WhatsApp de Comandas:</label>
                  <input
                    type="text"
                    value={state.restaurantInfo.whatsapp}
                    onChange={(e) => updateRestaurantInfo({ whatsapp: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFFBF0] border border-[#EADFC2] text-[#2A2118]"
                  />
                </div>

                <div>
                  <label className="block font-serif text-[#2A2118] mb-1 font-bold">Correo Electrónico:</label>
                  <input
                    type="email"
                    value={state.restaurantInfo.email}
                    onChange={(e) => updateRestaurantInfo({ email: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFFBF0] border border-[#EADFC2] text-[#2A2118]"
                  />
                </div>

                <div>
                  <label className="block font-serif text-[#2A2118] mb-1 font-bold">Horario Continuo:</label>
                  <input
                    type="text"
                    value={state.restaurantInfo.scheduleContinuous}
                    onChange={(e) => updateRestaurantInfo({ scheduleContinuous: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFFBF0] border border-[#EADFC2] text-[#2A2118]"
                  />
                </div>
              </div>

              {/* Announcements & Promos */}
              <div className="p-4 rounded-2xl bg-[#FFFBF0] border border-[#EADFC2] space-y-3">
                <div className="font-serif text-[#2A2118] font-bold text-sm">
                  Barra Superior de Anuncios & Cupones
                </div>

                <div>
                  <label className="block text-[#6b5844] mb-1">Texto de la barra de anuncios:</label>
                  <input
                    type="text"
                    value={state.restaurantInfo.announcementText}
                    onChange={(e) => updateRestaurantInfo({ announcementText: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl bg-white border border-[#EADFC2] text-[#2A2118]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[#6b5844] mb-1">Código de Cupón:</label>
                    <input
                      type="text"
                      value={state.restaurantInfo.couponCode}
                      onChange={(e) => updateRestaurantInfo({ couponCode: e.target.value })}
                      className="w-full px-3.5 py-2 rounded-xl bg-white border border-[#EADFC2] text-[#2A2118] font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-[#6b5844] mb-1">% Descuento del Cupón:</label>
                    <input
                      type="number"
                      value={state.restaurantInfo.couponDiscountPercent}
                      onChange={(e) => updateRestaurantInfo({ couponDiscountPercent: Number(e.target.value) })}
                      className="w-full px-3.5 py-2 rounded-xl bg-white border border-[#EADFC2] text-[#2A2118]"
                    />
                  </div>
                  <div>
                    <label className="block text-[#6b5844] mb-1">Mínimo Envío Gratis ($ USD):</label>
                    <input
                      type="number"
                      value={state.restaurantInfo.freeShippingThreshold}
                      onChange={(e) => updateRestaurantInfo({ freeShippingThreshold: Number(e.target.value) })}
                      className="w-full px-3.5 py-2 rounded-xl bg-white border border-[#EADFC2] text-[#2A2118]"
                    />
                  </div>
                </div>
              </div>

              {/* Deuna! & Bank Account Configuration */}
              <div className="p-4 sm:p-5 rounded-2xl bg-[#FFFBF0] border-2 border-[#0f265c]/20 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EADFC2] pb-2.5">
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-1 rounded-lg bg-[#FFCD00] text-[#0f265c] font-serif font-extrabold text-xs">
                      Deuna!
                    </span>
                    <span className="font-serif text-[#2A2118] font-bold text-sm">
                      Configuración de Cobros Deuna! (Banco Pichincha), QR Oficial & Cuentas
                    </span>
                  </div>
                  <span className="text-[11px] font-mono text-emerald-700 font-bold">
                    Cobro directo 0% comisión ($ USD)
                  </span>
                </div>

                {/* Custom QR Image Upload */}
                <div className="p-3.5 rounded-xl bg-white border border-[#EADFC2] flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div className="space-y-1 text-xs">
                    <span className="font-serif font-bold text-[#2A2118] block">
                      Imagen de tu Código QR Real de Deuna! (Opcional)
                    </span>
                    <p className="text-[#7a6a58] text-[11px]">
                      Sube la captura o descarga oficial de tu QR desde la app Deuna! de Banco Pichincha. Si no subes una imagen, el sistema genera automáticamente un QR escaneable con tus datos.
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <label className="px-3.5 py-2 rounded-xl bg-[#0f265c] hover:bg-[#19387a] text-white font-serif font-bold text-xs cursor-pointer transition-all flex items-center gap-1.5">
                      <Upload className="w-3.5 h-3.5 text-[#FFCD00]" />
                      <span>Subir QR Deuna!</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (!file) return;
                          const reader = new FileReader();
                          reader.onload = () => {
                            if (typeof reader.result === 'string') {
                              updateDeunaConfig({ customQrImageUrl: reader.result });
                              triggerSaveNotification();
                            }
                          };
                          reader.readAsDataURL(file);
                        }}
                        className="hidden"
                      />
                    </label>
                    {state.deunaConfig.customQrImageUrl && (
                      <button
                        type="button"
                        onClick={() => {
                          updateDeunaConfig({ customQrImageUrl: '' });
                          triggerSaveNotification();
                        }}
                        className="px-3 py-2 rounded-xl bg-rose-100 hover:bg-rose-200 text-rose-800 text-xs font-serif font-bold cursor-pointer"
                      >
                        Usar QR Automático
                      </button>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div>
                    <label className="block text-[#6b5844] mb-1 font-bold">Celular afiliado a Deuna!:</label>
                    <input
                      type="text"
                      value={state.deunaConfig.deunaPhone}
                      onChange={(e) => updateDeunaConfig({ deunaPhone: e.target.value })}
                      className="w-full px-3.5 py-2 rounded-xl bg-white border border-[#EADFC2] text-[#2A2118] font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-[#6b5844] mb-1 font-bold">Alias o Usuario Deuna!:</label>
                    <input
                      type="text"
                      value={state.deunaConfig.deunaAlias}
                      onChange={(e) => updateDeunaConfig({ deunaAlias: e.target.value })}
                      className="w-full px-3.5 py-2 rounded-xl bg-white border border-[#EADFC2] text-[#2A2118] font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-[#6b5844] mb-1 font-bold">Titular / Razón Social:</label>
                    <input
                      type="text"
                      value={state.deunaConfig.merchantName}
                      onChange={(e) => updateDeunaConfig({ merchantName: e.target.value })}
                      className="w-full px-3.5 py-2 rounded-xl bg-white border border-[#EADFC2] text-[#2A2118]"
                    />
                  </div>
                  <div>
                    <label className="block text-[#6b5844] mb-1 font-bold">RUC / Cédula del Titular:</label>
                    <input
                      type="text"
                      value={state.deunaConfig.ruc}
                      onChange={(e) => updateDeunaConfig({ ruc: e.target.value })}
                      className="w-full px-3.5 py-2 rounded-xl bg-white border border-[#EADFC2] text-[#2A2118] font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-[#6b5844] mb-1 font-bold">Banco Principal y Tipo de Cuenta:</label>
                    <input
                      type="text"
                      value={`${state.deunaConfig.bankName} - ${state.deunaConfig.accountType}`}
                      onChange={(e) => {
                        const parts = e.target.value.split('-');
                        updateDeunaConfig({
                          bankName: (parts[0] || 'Banco Pichincha').trim(),
                          accountType: (parts[1] || 'Cuenta Corriente').trim(),
                        });
                      }}
                      className="w-full px-3.5 py-2 rounded-xl bg-white border border-[#EADFC2] text-[#2A2118]"
                    />
                  </div>
                  <div>
                    <label className="block text-[#6b5844] mb-1 font-bold">Nº Cuenta Banco Pichincha:</label>
                    <input
                      type="text"
                      value={state.deunaConfig.accountNumber}
                      onChange={(e) => updateDeunaConfig({ accountNumber: e.target.value })}
                      className="w-full px-3.5 py-2 rounded-xl bg-white border border-[#EADFC2] text-[#2A2118] font-mono"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-[#6b5844] mb-1 font-bold">Cuenta Secundaria (Banco Guayaquil / Otro):</label>
                    <input
                      type="text"
                      value={state.deunaConfig.secondaryAccountNumber}
                      onChange={(e) => updateDeunaConfig({ secondaryAccountNumber: e.target.value })}
                      className="w-full px-3.5 py-2 rounded-xl bg-white border border-[#EADFC2] text-[#2A2118] font-mono"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB: HERO CONFIG */}
          {activeTab === 'hero' && (
            <div className="space-y-6 max-w-4xl mx-auto">
              <div className="border-b border-[#FFF4D1] pb-3">
                <h3 className="text-xl font-serif text-[#2A2118]">
                  Textos de la Portada Principal (Hero)
                </h3>
                <p className="text-xs text-[#7a6a58]">
                  Personalice el gran titular, la descripción y los sellos de reputación.
                </p>
              </div>

              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block font-serif text-[#2A2118] mb-1 font-bold">Insignia Superior:</label>
                    <input
                      type="text"
                      value={state.hero.badgeText}
                      onChange={(e) => updateHero({ badgeText: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFFBF0] border border-[#EADFC2] text-[#2A2118]"
                    />
                  </div>
                  <div>
                    <label className="block font-serif text-[#2A2118] mb-1 font-bold">Texto de Valoración / Guía:</label>
                    <input
                      type="text"
                      value={state.hero.ratingText}
                      onChange={(e) => updateHero({ ratingText: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFFBF0] border border-[#EADFC2] text-[#2A2118]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block font-serif text-[#2A2118] mb-1 font-bold">Prefijo del Titular:</label>
                    <input
                      type="text"
                      value={state.hero.headlinePre}
                      onChange={(e) => updateHero({ headlinePre: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFFBF0] border border-[#EADFC2] text-[#2A2118]"
                    />
                  </div>
                  <div>
                    <label className="block font-serif text-[#2A2118] mb-1 font-bold">Titular Destacado (en Cursiva):</label>
                    <input
                      type="text"
                      value={state.hero.headlineHighlight}
                      onChange={(e) => updateHero({ headlineHighlight: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFFBF0] border border-[#EADFC2] text-[#2A2118]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-serif text-[#2A2118] mb-1 font-bold">Párrafo Descriptivo:</label>
                  <textarea
                    rows={3}
                    value={state.hero.description}
                    onChange={(e) => updateHero({ description: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFFBF0] border border-[#EADFC2] text-[#2A2118]"
                  />
                </div>

                <div>
                  <label className="block font-serif text-[#2A2118] mb-1 font-bold">Tiempo Estimado de Entrega:</label>
                  <input
                    type="text"
                    value={state.hero.deliveryTimeEstimate}
                    onChange={(e) => updateHero({ deliveryTimeEstimate: e.target.value })}
                    className="w-full max-w-xs px-3.5 py-2.5 rounded-xl bg-[#FFFBF0] border border-[#EADFC2] text-[#2A2118]"
                  />
                </div>

                {/* Hero Banner Custom Image Upload */}
                <div className="p-4 rounded-2xl bg-[#FFFBF0] border border-[#EADFC2] flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    {state.hero.bannerImage ? (
                      <img
                        src={state.hero.bannerImage}
                        alt="Hero Banner"
                        className="w-24 h-16 rounded-xl object-cover border border-[#EADFC2]"
                      />
                    ) : (
                      <div className="w-24 h-16 rounded-xl bg-[#0F0C09] text-amber-300 flex items-center justify-center">
                        <Camera className="w-6 h-6" />
                      </div>
                    )}
                    <div>
                      <span className="font-serif font-bold text-sm text-[#2A2118] block">
                        Imagen Destacada de la Portada (Hero)
                      </span>
                      <span className="text-[11px] text-[#7a6a58]">
                        Sube una foto promocional para mostrar en la cabecera de la tienda.
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <label
                      style={{ backgroundColor: state.theme.primaryColor }}
                      className="px-4 py-2 rounded-xl text-white font-serif font-bold text-xs flex items-center gap-1.5 cursor-pointer"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      <span>{state.hero.bannerImage ? 'Cambiar Foto' : 'Subir Foto'}</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (!file) return;
                          const reader = new FileReader();
                          reader.onload = () => {
                            if (typeof reader.result === 'string') {
                              updateHero({ bannerImage: reader.result });
                              triggerSaveNotification();
                            }
                          };
                          reader.readAsDataURL(file);
                        }}
                        className="hidden"
                      />
                    </label>
                    {state.hero.bannerImage && (
                      <button
                        type="button"
                        onClick={() => {
                          updateHero({ bannerImage: undefined });
                          triggerSaveNotification();
                        }}
                        className="px-3 py-2 rounded-xl bg-rose-100 text-rose-800 text-xs font-serif font-bold cursor-pointer"
                      >
                        Restaurar
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB: DISHES CRUD */}
          {activeTab === 'dishes' && (
            <div className="space-y-6 max-w-4xl mx-auto">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-[#FFF4D1] pb-4">
                <div>
                  <h3 className="text-xl font-serif text-[#2A2118]">
                    Carta de Creaciones ({state.dishes.length} sabores activos)
                  </h3>
                  <p className="text-xs text-[#7a6a58]">
                    Añada, modifique precios, ingredientes, sellos o elimine sabores en tiempo real.
                  </p>
                </div>

                <button
                  onClick={handleOpenNewDish}
                  style={{ backgroundColor: state.theme.primaryColor }}
                  className="px-4 py-2 text-white text-xs font-serif uppercase tracking-wider font-bold rounded-full shadow-sm transition-all flex items-center gap-1.5 cursor-pointer hover:opacity-90"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Crear Nueva Empanada</span>
                </button>
              </div>

              {/* Grid of existing dishes */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {state.dishes.map((dish) => (
                  <div
                    key={dish.id}
                    className="p-4 rounded-2xl bg-[#FFFBF0] border border-[#EADFC2] flex items-start justify-between gap-3"
                  >
                    <ProductVisual
                      item={dish}
                      kind="dish"
                      compact
                      className="w-16 h-12 rounded-xl border border-[#EADFC2] shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-serif font-bold text-sm text-[#2A2118] truncate">
                          {dish.name}
                        </span>
                        <span className="text-[10px] font-mono bg-white px-2 py-0.5 rounded border border-[#EADFC2] text-[#7A6A55]">
                          {dish.sealStamp}
                        </span>
                      </div>
                      <p className="text-[11px] text-[#6b5844] line-clamp-2 mb-2">
                        {dish.description}
                      </p>
                      <div className="flex items-center gap-3 text-xs">
                        <span className="font-serif font-bold text-[#7A6A55] text-sm tabular-nums">
                          ${dish.price.toFixed(2)} USD
                        </span>
                        <span className="text-[10px] text-[#7a6a58] uppercase font-serif">
                          Cat: {dish.category}
                        </span>
                        {dish.isBestseller && (
                          <span className="text-[10px] text-amber-700 bg-amber-100 px-1.5 py-0.5 rounded">
                            ★ Insignia
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <label
                        className="p-2 rounded-xl bg-white border border-[#EADFC2] text-[#7A6A55] hover:bg-[#FFF4D1] transition-colors cursor-pointer"
                        title="Subir foto de esta empanada desde tu dispositivo"
                      >
                        <Camera className="w-3.5 h-3.5" />
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (!file) return;
                            const reader = new FileReader();
                            reader.onload = () => {
                              if (typeof reader.result === 'string') {
                                saveDish({ ...dish, image: reader.result });
                                triggerSaveNotification();
                              }
                            };
                            reader.readAsDataURL(file);
                          }}
                          className="hidden"
                        />
                      </label>

                      <button
                        onClick={() => {
                          setEditingDish({ ...dish });
                          setIsDishModalOpen(true);
                        }}
                        className="p-2 rounded-xl bg-white border border-[#EADFC2] text-[#2A2118] hover:bg-[#FFF4D1] transition-colors"
                        title="Editar"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>

                      <button
                        onClick={() => {
                          if (confirm(`¿Eliminar la empanada "${dish.name}" de la carta?`)) {
                            deleteDish(dish.id);
                            triggerSaveNotification();
                          }
                        }}
                        className="p-2 rounded-xl bg-white border border-[#EADFC2] text-red-600 hover:bg-red-50 transition-colors"
                        title="Eliminar"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB: PACKS & COFFRETS */}
          {activeTab === 'packs' && (
            <div className="space-y-6 max-w-4xl mx-auto">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#FFF4D1] pb-3">
                <div>
                  <h3 className="text-xl font-serif text-[#2A2118]">
                    Cofres & Packs de Degustación (100% Editables)
                  </h3>
                  <p className="text-xs text-[#7a6a58]">
                    Cree nuevos packs, edite nombres, descripciones, precios, precios tachados, % de descuento y fotografías reales.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    addPack({
                      name: 'Nuevo Cofre Degustación Ecuador',
                      bestFor: 'Ideal para compartir (3 a 4 personas)',
                      empanadasCount: 8,
                      saucesCount: 2,
                      price: 29.0,
                      originalPrice: 34.5,
                      discountPercent: 16,
                      description: '8 empanadas artesanales a elección + 2 ajíes de piedra en cofre térmico.',
                      tag: 'NUEVO PACK',
                    });
                    triggerSaveNotification();
                  }}
                  style={{ backgroundColor: state.theme.primaryColor }}
                  className="px-4 py-2.5 rounded-xl text-white font-serif font-bold text-xs flex items-center gap-1.5 cursor-pointer shrink-0 shadow-sm"
                >
                  <Plus className="w-4 h-4" />
                  <span>+ Crear Nuevo Cofre / Pack</span>
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {state.packs.map((pack) => (
                  <div
                    key={pack.id}
                    className="p-5 rounded-2xl bg-[#FFFBF0] border border-[#EADFC2] space-y-3"
                  >
                    <div className="flex items-center gap-3 pb-2 border-b border-[#EADFC2]">
                      <ProductVisual
                        item={pack}
                        kind="pack"
                        compact
                        className="w-20 h-14 rounded-xl border border-[#EADFC2] shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <span className="font-serif font-bold text-base text-[#2A2118] block truncate">{pack.name}</span>
                        <span className="text-xs text-[#7A6A55] font-bold font-mono">
                          {pack.empanadasCount} Piezas · ${pack.price.toFixed(2)} USD
                        </span>
                      </div>
                      <label
                        style={{ backgroundColor: state.theme.primaryColor }}
                        className="px-3 py-1.5 rounded-xl text-white font-serif font-bold text-[11px] flex items-center gap-1 cursor-pointer shrink-0"
                      >
                        <Camera className="w-3.5 h-3.5" />
                        <span>{pack.image ? 'Foto' : 'Subir Foto'}</span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (!file) return;
                            const reader = new FileReader();
                            reader.onload = () => {
                              if (typeof reader.result === 'string') {
                                savePack({ ...pack, image: reader.result });
                                triggerSaveNotification();
                              }
                            };
                            reader.readAsDataURL(file);
                          }}
                          className="hidden"
                        />
                      </label>
                      <button
                        type="button"
                        onClick={() => {
                          deletePack(pack.id);
                          triggerSaveNotification();
                        }}
                        className="p-2 rounded-xl bg-white border border-[#EADFC2] text-rose-600 hover:bg-rose-50 cursor-pointer"
                        title="Eliminar Pack"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[11px] text-[#6b5844] mb-1 font-bold">Nombre del Cofre:</label>
                        <input
                          type="text"
                          value={pack.name}
                          onChange={(e) => {
                            savePack({ ...pack, name: e.target.value });
                            triggerSaveNotification();
                          }}
                          className="w-full px-3 py-1.5 rounded-lg bg-white border border-[#EADFC2] text-[#2A2118]"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] text-[#6b5844] mb-1 font-bold">Ideal para (Subtítulo):</label>
                        <input
                          type="text"
                          value={pack.bestFor}
                          onChange={(e) => {
                            savePack({ ...pack, bestFor: e.target.value });
                            triggerSaveNotification();
                          }}
                          className="w-full px-3 py-1.5 rounded-lg bg-white border border-[#EADFC2] text-[#2A2118]"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[11px] text-[#6b5844] mb-1 font-bold">Descripción:</label>
                      <textarea
                        rows={2}
                        value={pack.description}
                        onChange={(e) => {
                          savePack({ ...pack, description: e.target.value });
                          triggerSaveNotification();
                        }}
                        className="w-full px-3 py-1.5 rounded-lg bg-white border border-[#EADFC2] text-[#2A2118]"
                      />
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                      <div>
                        <label className="block text-[10px] text-[#6b5844] mb-1 font-bold">Precio ($ USD):</label>
                        <input
                          type="number"
                          step="0.5"
                          value={pack.price}
                          onChange={(e) => {
                            savePack({ ...pack, price: Number(e.target.value) });
                            triggerSaveNotification();
                          }}
                          className="w-full px-2.5 py-1.5 rounded-lg bg-white border border-[#EADFC2] font-mono font-bold text-[#2A2118]"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] text-[#6b5844] mb-1 font-bold">Precio Antes ($):</label>
                        <input
                          type="number"
                          step="0.5"
                          placeholder="Auto"
                          value={pack.originalPrice ?? ''}
                          onChange={(e) => {
                            savePack({
                              ...pack,
                              originalPrice: e.target.value === '' ? undefined : Number(e.target.value),
                            });
                            triggerSaveNotification();
                          }}
                          className="w-full px-2.5 py-1.5 rounded-lg bg-white border border-[#EADFC2] font-mono text-[#2A2118]"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] text-[#6b5844] mb-1 font-bold">% Ahorro:</label>
                        <input
                          type="number"
                          min="0"
                          max="80"
                          placeholder={`${state.pricingRules.packDefaultSavingPercent}%`}
                          value={pack.discountPercent ?? ''}
                          onChange={(e) => {
                            savePack({
                              ...pack,
                              discountPercent: e.target.value === '' ? undefined : Number(e.target.value),
                            });
                            triggerSaveNotification();
                          }}
                          className="w-full px-2.5 py-1.5 rounded-lg bg-white border border-[#EADFC2] font-mono font-bold text-emerald-700"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] text-[#6b5844] mb-1 font-bold">Nº Empanadas:</label>
                        <input
                          type="number"
                          min="1"
                          value={pack.empanadasCount}
                          onChange={(e) => {
                            savePack({ ...pack, empanadasCount: Number(e.target.value) });
                            triggerSaveNotification();
                          }}
                          className="w-full px-2.5 py-1.5 rounded-lg bg-white border border-[#EADFC2] font-mono text-[#2A2118]"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[11px] text-[#6b5844] mb-1 font-bold">Salsas Incluidas:</label>
                        <input
                          type="number"
                          value={pack.saucesCount}
                          onChange={(e) => {
                            savePack({ ...pack, saucesCount: Number(e.target.value) });
                            triggerSaveNotification();
                          }}
                          className="w-full px-3 py-1.5 rounded-lg bg-white border border-[#EADFC2] text-[#2A2118]"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] text-[#6b5844] mb-1">Etiqueta Destacada (Tag):</label>
                        <input
                          type="text"
                          value={pack.tag || ''}
                          onChange={(e) => {
                            savePack({ ...pack, tag: e.target.value || undefined });
                            triggerSaveNotification();
                          }}
                          className="w-full px-3 py-1.5 rounded-lg bg-white border border-[#EADFC2] text-[#2A2118]"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB: SAUCES */}
          {activeTab === 'sauces' && (
            <div className="space-y-6 max-w-4xl mx-auto">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#FFF4D1] pb-3">
                <div>
                  <h3 className="text-xl font-serif text-[#2A2118]">
                    Ajíes de Piedra & Salsas de Autor (100% Editables)
                  </h3>
                  <p className="text-xs text-[#7a6a58]">
                    Añada nuevos ajíes o bebidas, modifique precios, niveles de picor y suba fotografías reales.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    addSauce({
                      name: 'Nuevo Ají Artesanal Ecuatoriano',
                      description: 'Elaborado en piedra volcánica con ingredientes frescos de la chakra.',
                      spiciness: 2,
                      price: 2.0,
                      pairing: 'Ideal para carnes y quesos andinos',
                    });
                    triggerSaveNotification();
                  }}
                  style={{ backgroundColor: state.theme.primaryColor }}
                  className="px-4 py-2.5 rounded-xl text-white font-serif font-bold text-xs flex items-center gap-1.5 cursor-pointer shrink-0 shadow-sm"
                >
                  <Plus className="w-4 h-4" />
                  <span>+ Crear Nuevo Ají / Salsa</span>
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {state.sauces.map((sauce) => (
                  <div
                    key={sauce.id}
                    className="p-4 rounded-2xl bg-[#FFFBF0] border border-[#EADFC2] space-y-3"
                  >
                    <div className="flex items-center justify-between gap-3 pb-2 border-b border-[#EADFC2]">
                      <ProductVisual
                        item={sauce}
                        kind="sauce"
                        compact
                        className="w-16 h-12 rounded-xl border border-[#EADFC2] shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <span className="font-serif font-bold text-sm text-[#2A2118] block truncate">{sauce.name}</span>
                        <span className="text-[11px] text-[#7A6A55] font-mono">${sauce.price.toFixed(2)} USD</span>
                      </div>
                      <label
                        style={{ backgroundColor: state.theme.primaryColor }}
                        className="px-3 py-1.5 rounded-xl text-white font-serif font-bold text-[11px] flex items-center gap-1 cursor-pointer shrink-0"
                      >
                        <Camera className="w-3.5 h-3.5" />
                        <span>{sauce.image ? 'Foto' : 'Subir Foto'}</span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (!file) return;
                            const reader = new FileReader();
                            reader.onload = () => {
                              if (typeof reader.result === 'string') {
                                saveSauce({ ...sauce, image: reader.result });
                                triggerSaveNotification();
                              }
                            };
                            reader.readAsDataURL(file);
                          }}
                          className="hidden"
                        />
                      </label>
                      <button
                        type="button"
                        onClick={() => {
                          deleteSauce(sauce.id);
                          triggerSaveNotification();
                        }}
                        className="p-2 rounded-xl bg-white border border-[#EADFC2] text-rose-600 hover:bg-rose-50 cursor-pointer"
                        title="Eliminar Ají / Salsa"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div>
                      <label className="block text-[11px] text-[#6b5844] mb-1 font-bold">Nombre:</label>
                      <input
                        type="text"
                        value={sauce.name}
                        onChange={(e) => {
                          saveSauce({ ...sauce, name: e.target.value });
                          triggerSaveNotification();
                        }}
                        className="w-full px-3 py-1.5 rounded-lg bg-white border border-[#EADFC2] text-[#2A2118]"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] text-[#6b5844] mb-1 font-bold">Descripción:</label>
                      <textarea
                        rows={2}
                        value={sauce.description}
                        onChange={(e) => {
                          saveSauce({ ...sauce, description: e.target.value });
                          triggerSaveNotification();
                        }}
                        className="w-full px-3 py-1.5 rounded-lg bg-white border border-[#EADFC2] text-[#2A2118]"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[11px] text-[#6b5844] mb-1">Precio ($ USD):</label>
                        <input
                          type="number"
                          step="0.1"
                          value={sauce.price}
                          onChange={(e) => {
                            saveSauce({ ...sauce, price: Number(e.target.value) });
                            triggerSaveNotification();
                          }}
                          className="w-full px-3 py-1.5 rounded-lg bg-white border border-[#EADFC2] text-[#2A2118]"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] text-[#6b5844] mb-1">Picor (0 a 3):</label>
                        <input
                          type="number"
                          min="0"
                          max="3"
                          value={sauce.spiciness}
                          onChange={(e) => {
                            saveSauce({ ...sauce, spiciness: Number(e.target.value) as any });
                            triggerSaveNotification();
                          }}
                          className="w-full px-3 py-1.5 rounded-lg bg-white border border-[#EADFC2] text-[#2A2118]"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB: FAQS */}
          {activeTab === 'faqs' && (
            <div className="space-y-6 max-w-4xl mx-auto">
              <div className="border-b border-[#FFF4D1] pb-3">
                <h3 className="text-xl font-serif text-[#2A2118]">
                  Preguntas Frecuentes (FAQ)
                </h3>
                <p className="text-xs text-[#7a6a58]">
                  Edite o añada nuevas preguntas y respuestas para resolver dudas de sus comensales.
                </p>
              </div>

              {/* Add FAQ Form */}
              <form onSubmit={handleAddFaqSubmit} className="p-4 rounded-2xl bg-[#FFFBF0] border border-[#EADFC2] space-y-3">
                <div className="font-serif font-bold text-sm text-[#2A2118]">
                  + Añadir Nueva Pregunta Frecuente
                </div>
                <div>
                  <input
                    type="text"
                    required
                    placeholder="Pregunta (ej: ¿Cómo calentar las empanadas?)"
                    value={newFaqQ}
                    onChange={(e) => setNewFaqQ(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-white border border-[#EADFC2] text-[#2A2118]"
                  />
                </div>
                <div>
                  <textarea
                    rows={2}
                    required
                    placeholder="Respuesta explicativa..."
                    value={newFaqA}
                    onChange={(e) => setNewFaqA(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-white border border-[#EADFC2] text-[#2A2118]"
                  />
                </div>
                <button
                  type="submit"
                  style={{ backgroundColor: state.theme.primaryColor }}
                  className="px-4 py-2 text-white text-xs font-serif uppercase tracking-wider rounded-xl font-bold transition-all cursor-pointer hover:opacity-90"
                >
                  Agregar a la lista
                </button>
              </form>

              {/* List of FAQs */}
              <div className="space-y-3">
                {state.faqs.map((faq, index) => (
                  <div
                    key={index}
                    className="p-4 rounded-2xl bg-white border border-[#EADFC2] space-y-2 relative"
                  >
                    <button
                      onClick={() => {
                        if (confirm('¿Eliminar esta pregunta frecuente?')) {
                          deleteFaq(index);
                          triggerSaveNotification();
                        }
                      }}
                      className="absolute top-3 right-3 text-red-500 hover:text-red-700 p-1"
                      title="Eliminar"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>

                    <div>
                      <label className="block text-[10px] uppercase font-serif text-[#7A6A55] font-bold">
                        Pregunta #{index + 1}:
                      </label>
                      <input
                        type="text"
                        value={faq.q}
                        onChange={(e) => {
                          saveFaq(index, { ...faq, q: e.target.value });
                          triggerSaveNotification();
                        }}
                        className="w-full px-3 py-1.5 rounded-lg bg-[#FFFBF0] border border-[#EADFC2] text-[#2A2118] font-serif font-bold text-sm"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] uppercase font-serif text-[#7A6A55] font-bold">
                        Respuesta:
                      </label>
                      <textarea
                        rows={2}
                        value={faq.a}
                        onChange={(e) => {
                          saveFaq(index, { ...faq, a: e.target.value });
                          triggerSaveNotification();
                        }}
                        className="w-full px-3 py-1.5 rounded-lg bg-[#FFFBF0] border border-[#EADFC2] text-[#2A2118]"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB: CRAFT STORY */}
          {activeTab === 'craft' && (
            <div className="space-y-6 max-w-4xl mx-auto">
              <div className="border-b border-[#FFF4D1] pb-3">
                <h3 className="text-xl font-serif text-[#2A2118]">
                  Los 4 Pilares Artesanales de la Maison
                </h3>
                <p className="text-xs text-[#7a6a58]">
                  Edite la filosofía y secretos de elaboración del obrador.
                </p>
              </div>

              <div className="space-y-4">
                {state.craftSecrets.map((secret, idx) => (
                  <div
                    key={idx}
                    className="p-4 rounded-2xl bg-[#FFFBF0] border border-[#EADFC2] space-y-3"
                  >
                    <div className="flex items-center justify-between gap-3 pb-2 border-b border-[#EADFC2]">
                      <div className="flex items-center gap-3">
                        {secret.image ? (
                          <img
                            src={secret.image}
                            alt={secret.title}
                            className="w-16 h-12 rounded-xl object-cover border border-[#EADFC2]"
                          />
                        ) : (
                          <div className="w-16 h-12 rounded-xl bg-[#0F0C09] text-amber-300 flex items-center justify-center font-serif font-bold">
                            0{idx + 1}
                          </div>
                        )}
                        <span className="font-serif font-bold text-sm text-[#2A2118]">
                          Pilar #{idx + 1}: {secret.title}
                        </span>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <label
                          style={{ backgroundColor: state.theme.primaryColor }}
                          className="px-3 py-1.5 rounded-xl text-white font-serif font-bold text-[11px] flex items-center gap-1 cursor-pointer"
                        >
                          <Camera className="w-3.5 h-3.5" />
                          <span>{secret.image ? 'Cambiar Foto' : 'Subir Foto'}</span>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (!file) return;
                              const reader = new FileReader();
                              reader.onload = () => {
                                if (typeof reader.result === 'string') {
                                  saveCraftSecret(idx, { ...secret, image: reader.result });
                                  triggerSaveNotification();
                                }
                              };
                              reader.readAsDataURL(file);
                            }}
                            className="hidden"
                          />
                        </label>
                        {secret.image && (
                          <button
                            type="button"
                            onClick={() => {
                              saveCraftSecret(idx, { ...secret, image: undefined });
                              triggerSaveNotification();
                            }}
                            className="px-2.5 py-1.5 rounded-xl bg-rose-100 text-rose-800 text-[11px] font-serif font-bold cursor-pointer"
                          >
                            Quitar
                          </button>
                        )}
                      </div>
                    </div>

                    <div>
                      <label className="block text-[11px] text-[#6b5844] mb-1 font-bold">Título:</label>
                      <input
                        type="text"
                        value={secret.title}
                        onChange={(e) => {
                          saveCraftSecret(idx, { ...secret, title: e.target.value });
                          triggerSaveNotification();
                        }}
                        className="w-full px-3 py-1.5 rounded-lg bg-white border border-[#EADFC2] text-[#2A2118]"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] text-[#6b5844] mb-1">Descripción detallada:</label>
                      <textarea
                        rows={2}
                        value={secret.desc}
                        onChange={(e) => {
                          saveCraftSecret(idx, { ...secret, desc: e.target.value });
                          triggerSaveNotification();
                        }}
                        className="w-full px-3 py-1.5 rounded-lg bg-white border border-[#EADFC2] text-[#2A2118]"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB: LIVE OVEN */}
          {activeTab === 'oven' && (
            <div className="space-y-6 max-w-4xl mx-auto">
              <div className="border-b border-[#FFF4D1] pb-3">
                <h3 className="text-xl font-serif text-[#2A2118]">
                  Control del Obrador en Directo
                </h3>
                <p className="text-xs text-[#7a6a58]">
                  Active o configure el indicador de tandas de horneado en vivo.
                </p>
              </div>

              <div className="p-5 rounded-2xl bg-[#FFFBF0] border border-[#EADFC2] space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="font-serif font-bold text-sm text-[#2A2118] block">Mostrar Tira en Directo</span>
                    <span className="text-xs text-[#7a6a58]">Activa el contador en vivo en la parte superior</span>
                  </div>
                  <input
                    type="checkbox"
                    checked={state.oven.enabled}
                    onChange={(e) => {
                      updateOven({ enabled: e.target.checked });
                      triggerSaveNotification();
                    }}
                    className="w-5 h-5 accent-[#7A6A55] cursor-pointer"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-[#EADFC2]">
                  <div>
                    <label className="block font-serif text-[#2A2118] mb-1">Temperatura del Horno (°C):</label>
                    <input
                      type="number"
                      value={state.oven.temperature}
                      onChange={(e) => {
                        updateOven({ temperature: Number(e.target.value) });
                        triggerSaveNotification();
                      }}
                      className="w-full px-3.5 py-2 rounded-xl bg-white border border-[#EADFC2] text-[#2A2118]"
                    />
                  </div>

                  <div>
                    <label className="block font-serif text-[#2A2118] mb-1">Tanda Inicial del Día:</label>
                    <input
                      type="number"
                      value={state.oven.initialBatch}
                      onChange={(e) => {
                        updateOven({ initialBatch: Number(e.target.value) });
                        triggerSaveNotification();
                      }}
                      className="w-full px-3.5 py-2 rounded-xl bg-white border border-[#EADFC2] text-[#2A2118]"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB: SECURITY & BACKUP */}
          {activeTab === 'security' && (
            <div className="space-y-6 max-w-4xl mx-auto">
              <div className="border-b border-[#FFF4D1] pb-3">
                <h3 className="text-xl font-serif text-[#2A2118]">
                  Seguridad, Códigos PIN y Copias de Seguridad
                </h3>
                <p className="text-xs text-[#7a6a58]">
                  Cambie su contraseña de acceso o exporte una copia de seguridad en formato JSON.
                </p>
              </div>

              {/* Change PIN Form */}
              <form onSubmit={handleSaveNewPin} className="p-5 rounded-2xl bg-[#FFFBF0] border border-[#EADFC2] space-y-3">
                <div className="font-serif font-bold text-sm text-[#2A2118]">
                  Cambiar Código PIN de Administrador
                </div>
                <div>
                  <label className="block text-xs text-[#6b5844] mb-1">Nuevo Código PIN:</label>
                  <input
                    type="password"
                    required
                    placeholder="Escriba el nuevo PIN..."
                    value={newPinInput}
                    onChange={(e) => setNewPinInput(e.target.value)}
                    className="w-full max-w-xs px-3.5 py-2 rounded-xl bg-white border border-[#EADFC2] text-[#2A2118]"
                  />
                </div>
                <button
                  type="submit"
                  style={{ backgroundColor: state.theme.primaryColor }}
                  className="px-5 py-2 text-white text-xs font-serif uppercase tracking-wider rounded-full font-bold transition-all cursor-pointer hover:opacity-90"
                >
                  Actualizar PIN
                </button>
                {pinNotice && (
                  <span className="text-xs text-emerald-700 font-bold block pt-1">
                    ✓ ¡Código PIN actualizado con éxito!
                  </span>
                )}
              </form>

              {/* Backup & Restore */}
              <div className="p-5 rounded-2xl bg-white border border-[#EADFC2] space-y-4">
                <div className="font-serif font-bold text-sm text-[#2A2118]">
                  Copias de Seguridad (Backup)
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    onClick={handleExport}
                    className="px-4 py-2.5 bg-[#FFFBF0] hover:bg-[#FFF4D1] border border-[#EADFC2] rounded-xl text-xs font-serif font-bold text-[#2A2118] flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <Download className="w-4 h-4 text-[#7A6A55]" />
                    <span>Exportar Configuración (JSON)</span>
                  </button>

                  <label className="px-4 py-2.5 bg-[#FFFBF0] hover:bg-[#FFF4D1] border border-[#EADFC2] rounded-xl text-xs font-serif font-bold text-[#2A2118] flex items-center gap-1.5 transition-colors cursor-pointer">
                    <Upload className="w-4 h-4 text-[#7A6A55]" />
                    <span>Importar Configuración (JSON)</span>
                    <input
                      type="file"
                      accept=".json"
                      onChange={handleImportFile}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>

              {/* Factory Reset */}
              <div className="p-5 rounded-2xl bg-red-50/50 border border-red-200 space-y-3">
                <div className="font-serif font-bold text-sm text-red-900 flex items-center gap-2">
                  <RotateCcw className="w-4 h-4 text-red-600" />
                  <span>Restablecer Valores de Fábrica</span>
                </div>
                <p className="text-xs text-red-700 font-sans">
                  Esto borrará todas las personalizaciones y devolverá la carta, precios, colores y textos al estado original de SATUCO.
                </p>
                <button
                  onClick={() => {
                    if (confirm('¿Está seguro de que desea restablecer todos los datos originales? Esta acción no se puede deshacer.')) {
                      resetToDefaults();
                      triggerSaveNotification();
                    }
                  }}
                  className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-xs font-serif uppercase tracking-wider rounded-xl font-bold transition-colors cursor-pointer"
                >
                  Restablecer a Fábrica
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Modal: Create / Edit Custom Section with Templates */}
        {isCustomSectionModalOpen && editingCustomSection && (
          <div data-lenis-prevent="true" className="absolute inset-0 z-50 flex items-center justify-center p-4 bg-stone-900/60 backdrop-blur-sm animate-in fade-in duration-200">
            <div
              data-lenis-prevent="true"
              className="w-full max-w-2xl bg-white border border-[#EADFC2] rounded-3xl p-6 sm:p-8 shadow-2xl text-[#2A2118] max-h-[88vh] overflow-y-auto space-y-5"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between pb-3 border-b border-[#FFF4D1]">
                <div>
                  <span className="text-[10px] font-serif uppercase tracking-widest text-[#7A6A55] font-bold block">
                    Page Builder SATUCO
                  </span>
                  <h4 className="text-xl font-serif font-bold text-[#2A2118]">
                    {editingCustomSection.id ? `Editar: ${editingCustomSection.title}` : 'Crear Nueva Sección para la Web'}
                  </h4>
                </div>
                <button
                  onClick={() => {
                    setIsCustomSectionModalOpen(false);
                    setEditingCustomSection(null);
                  }}
                  className="p-1.5 rounded-full text-[#8a7966] hover:text-[#2A2118]"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Instant Templates Selector */}
              <div className="p-3.5 rounded-2xl bg-[#FFFBF0] border border-[#EADFC2] space-y-2">
                <span className="font-serif font-bold text-xs text-[#2A2118] block">
                  ✦ Elegir Plantilla Rápida (Se autorellena con un clic):
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                  {[
                    { id: 'image_showcase', label: '📸 Banner Fotográfico', desc: 'Foto grande + Galería' },
                    { id: 'feature_split', label: '🌟 Destacado 2 Col', desc: 'Texto + Foto' },
                    { id: 'banner_cta', label: '📢 Banner Promo', desc: 'Franja con foto/botón' },
                    { id: 'grid_cards', label: '💎 Cuadrícula 3 Card', desc: 'Ventajas con fotos' },
                    { id: 'text_quote', label: '📜 Cita del Chef', desc: 'Frase y firma' },
                  ].map((tpl) => (
                    <button
                      type="button"
                      key={tpl.id}
                      onClick={() => handleApplyTemplate(tpl.id as CustomSectionLayout)}
                      className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                        editingCustomSection.layout === tpl.id
                          ? 'bg-white border-[#7A6A55] shadow-xs ring-1 ring-[#7A6A55]/20'
                          : 'bg-white/60 border-[#EADFC2] hover:bg-white'
                      }`}
                    >
                      <div className="font-serif font-bold text-xs text-[#2A2118]">{tpl.label}</div>
                      <div className="text-[10px] text-[#7a6a58]">{tpl.desc}</div>
                    </button>
                  ))}
                </div>
              </div>

              <form onSubmit={handleSaveCustomSection} className="space-y-4 text-xs font-sans">
                {/* Direct Photo Upload Dropzone for Custom Section */}
                <div className="p-3.5 rounded-2xl bg-[#FFFBF0] border border-[#EADFC2] flex flex-col sm:flex-row items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    {editingCustomSection.image ? (
                      <img
                        src={editingCustomSection.image}
                        alt="Vista previa"
                        className="w-20 h-14 rounded-xl object-cover border border-[#EADFC2]"
                      />
                    ) : (
                      <div className="w-20 h-14 rounded-xl bg-[#0F0C09] text-amber-300 flex items-center justify-center">
                        <ImageIcon className="w-5 h-5" />
                      </div>
                    )}
                    <div>
                      <span className="font-serif font-bold text-xs text-[#2A2118] block">
                        Fotografía Principal de esta Sección (Opcional)
                      </span>
                      <span className="text-[11px] text-[#7a6a58]">
                        Sube una imagen desde tu celular o computadora para acompañar esta sección.
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <label
                      style={{ backgroundColor: state.theme.primaryColor }}
                      className="px-3.5 py-2 rounded-xl text-white font-serif font-bold text-xs flex items-center gap-1.5 cursor-pointer"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      <span>{editingCustomSection.image ? 'Cambiar Foto' : 'Subir Foto'}</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (!file) return;
                          const reader = new FileReader();
                          reader.onload = () => {
                            if (typeof reader.result === 'string') {
                              setEditingCustomSection({ ...editingCustomSection, image: reader.result });
                            }
                          };
                          reader.readAsDataURL(file);
                        }}
                        className="hidden"
                      />
                    </label>
                    {editingCustomSection.image && (
                      <button
                        type="button"
                        onClick={() => setEditingCustomSection({ ...editingCustomSection, image: undefined })}
                        className="px-2.5 py-2 rounded-xl bg-rose-100 text-rose-800 text-xs font-serif font-bold cursor-pointer"
                      >
                        Quitar
                      </button>
                    )}
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block font-serif text-[#2A2118] mb-1 font-bold">Título de la Sección *</label>
                    <input
                      type="text"
                      required
                      placeholder="Ej: Nuevas Catas de Trufa de Invierno"
                      value={editingCustomSection.title || ''}
                      onChange={(e) => setEditingCustomSection({ ...editingCustomSection, title: e.target.value })}
                      className="w-full px-3.5 py-2 rounded-xl bg-[#FFFBF0] border border-[#EADFC2] text-[#2A2118]"
                    />
                  </div>

                  <div>
                    <label className="block font-serif text-[#2A2118] mb-1 font-bold">Insignia / Eyebrow (Opcional):</label>
                    <input
                      type="text"
                      placeholder="Ej: Colección Especial 2026"
                      value={editingCustomSection.badge || ''}
                      onChange={(e) => setEditingCustomSection({ ...editingCustomSection, badge: e.target.value })}
                      className="w-full px-3.5 py-2 rounded-xl bg-[#FFFBF0] border border-[#EADFC2] text-[#2A2118]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-serif text-[#2A2118] mb-1 font-bold">Descripción o Mensaje Principal *</label>
                  <textarea
                    rows={3}
                    required
                    placeholder="Describa el contenido o propuesta para sus clientes..."
                    value={editingCustomSection.description || ''}
                    onChange={(e) => setEditingCustomSection({ ...editingCustomSection, description: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl bg-[#FFFBF0] border border-[#EADFC2] text-[#2A2118]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block font-serif text-[#2A2118] mb-1 font-bold">Texto del Botón:</label>
                    <input
                      type="text"
                      placeholder="Ej: Ver Carta / Reservar"
                      value={editingCustomSection.buttonText || ''}
                      onChange={(e) => setEditingCustomSection({ ...editingCustomSection, buttonText: e.target.value })}
                      className="w-full px-3.5 py-2 rounded-xl bg-[#FFFBF0] border border-[#EADFC2] text-[#2A2118]"
                    />
                  </div>
                  <div>
                    <label className="block font-serif text-[#2A2118] mb-1 font-bold">Enlace o Ancla:</label>
                    <input
                      type="text"
                      placeholder="Ej: #sabores o https://..."
                      value={editingCustomSection.buttonLink || ''}
                      onChange={(e) => setEditingCustomSection({ ...editingCustomSection, buttonLink: e.target.value })}
                      className="w-full px-3.5 py-2 rounded-xl bg-[#FFFBF0] border border-[#EADFC2] text-[#2A2118]"
                    />
                  </div>
                  <div>
                    <label className="block font-serif text-[#2A2118] mb-1 font-bold">Emoji / Ilustración:</label>
                    <input
                      type="text"
                      placeholder="Ej: 🥟, 🍷, ✨"
                      value={editingCustomSection.highlightEmoji || ''}
                      onChange={(e) => setEditingCustomSection({ ...editingCustomSection, highlightEmoji: e.target.value })}
                      className="w-full px-3.5 py-2 rounded-xl bg-[#FFFBF0] border border-[#EADFC2] text-[#2A2118]"
                    />
                  </div>
                </div>

                {editingCustomSection.layout === 'text_quote' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                    <div>
                      <label className="block font-serif text-[#2A2118] mb-1 font-bold">Autor de la Cita:</label>
                      <input
                        type="text"
                        placeholder="Ej: Chef Jean-Luc"
                        value={editingCustomSection.quoteAuthor || ''}
                        onChange={(e) => setEditingCustomSection({ ...editingCustomSection, quoteAuthor: e.target.value })}
                        className="w-full px-3.5 py-2 rounded-xl bg-[#FFFBF0] border border-[#EADFC2] text-[#2A2118]"
                      />
                    </div>
                    <div>
                      <label className="block font-serif text-[#2A2118] mb-1 font-bold">Cargo / Distinción:</label>
                      <input
                        type="text"
                        placeholder="Ej: Dirección Culinaria"
                        value={editingCustomSection.quoteRole || ''}
                        onChange={(e) => setEditingCustomSection({ ...editingCustomSection, quoteRole: e.target.value })}
                        className="w-full px-3.5 py-2 rounded-xl bg-[#FFFBF0] border border-[#EADFC2] text-[#2A2118]"
                      />
                    </div>
                  </div>
                )}

                {editingCustomSection.layout === 'grid_cards' && (
                  <div className="p-4 rounded-2xl bg-[#FFFBF0] border border-[#EADFC2] space-y-3">
                    <div className="font-serif font-bold text-xs text-[#2A2118]">
                      Tarjetas de Ventajas / Beneficios
                    </div>

                    <div className="flex gap-2">
                      <input
                        type="text"
                        placeholder="Icono (✦, 📦)"
                        value={cardIconInput}
                        onChange={(e) => setCardIconInput(e.target.value)}
                        className="w-20 px-2 py-1.5 rounded-lg bg-white border border-[#EADFC2] text-[#2A2118]"
                      />
                      <input
                        type="text"
                        placeholder="Título de la ventaja"
                        value={cardTitleInput}
                        onChange={(e) => setCardTitleInput(e.target.value)}
                        className="flex-1 px-3 py-1.5 rounded-lg bg-white border border-[#EADFC2] text-[#2A2118]"
                      />
                    </div>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        placeholder="Descripción breve..."
                        value={cardDescInput}
                        onChange={(e) => setCardDescInput(e.target.value)}
                        className="flex-1 px-3 py-1.5 rounded-lg bg-white border border-[#EADFC2] text-[#2A2118]"
                      />
                      <button
                        type="button"
                        onClick={handleAddCardToCustomSection}
                        className="px-3 py-1.5 bg-[#7A6A55] text-white rounded-lg text-xs font-serif font-bold cursor-pointer"
                      >
                        + Añadir
                      </button>
                    </div>

                    {editingCustomSection.cards && editingCustomSection.cards.length > 0 && (
                      <div className="space-y-1.5 pt-2">
                        {editingCustomSection.cards.map((c) => (
                          <div key={c.id} className="p-2 rounded-xl bg-white border border-[#EADFC2] flex items-center justify-between text-xs">
                            <span className="font-bold">{c.icon} {c.title}: <span className="font-normal text-[#7a6a58]">{c.description}</span></span>
                            <button
                              type="button"
                              onClick={() => handleRemoveCardFromCustomSection(c.id)}
                              className="text-red-500 hover:text-red-700 p-1"
                            >
                              ✕
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                <div className="pt-4 border-t border-[#FFF4D1] flex justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setIsCustomSectionModalOpen(false);
                      setEditingCustomSection(null);
                    }}
                    className="px-4 py-2 font-serif text-[#7a6a58] hover:text-[#2A2118]"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    style={{ backgroundColor: state.theme.primaryColor }}
                    className="px-6 py-2.5 text-white text-xs font-serif uppercase tracking-wider font-bold rounded-full shadow-md cursor-pointer hover:opacity-90"
                  >
                    Guardar y Publicar Sección en la Web
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Edit Dish Submodal */}
        {isDishModalOpen && editingDish && (
          <div data-lenis-prevent="true" className="absolute inset-0 z-50 flex items-center justify-center p-4 bg-stone-900/60 backdrop-blur-sm animate-in fade-in duration-200">
            <div
              data-lenis-prevent="true"
              className="w-full max-w-lg bg-white border border-[#EADFC2] rounded-3xl p-6 sm:p-8 shadow-2xl text-[#2A2118] max-h-[85vh] overflow-y-auto space-y-4"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between pb-3 border-b border-[#FFF4D1]">
                <h4 className="text-xl font-serif font-bold text-[#2A2118]">
                  {editingDish.name ? `Editar: ${editingDish.name}` : 'Nueva Empanada de Autor'}
                </h4>
                <button
                  onClick={() => {
                    setIsDishModalOpen(false);
                    setEditingDish(null);
                  }}
                  className="p-1.5 rounded-full text-[#8a7966] hover:text-[#2A2118]"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleSaveDishForm} className="space-y-4 text-xs font-sans">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-serif text-[#2A2118] mb-1 font-bold">Nombre del Sabor *</label>
                    <input
                      type="text"
                      required
                      placeholder="Ej: Lomo Fino Andino / Hornado Pastuso"
                      value={editingDish.name}
                      onChange={(e) => setEditingDish({ ...editingDish, name: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl bg-[#FFFBF0] border border-[#EADFC2] text-[#2A2118]"
                    />
                  </div>

                  <div>
                    <label className="block font-serif text-[#2A2118] mb-1 font-bold">Precio Unitario ($ USD) *</label>
                    <input
                      type="number"
                      step="0.1"
                      required
                      value={editingDish.price}
                      onChange={(e) => setEditingDish({ ...editingDish, price: Number(e.target.value) })}
                      className="w-full px-3 py-2 rounded-xl bg-[#FFFBF0] border border-[#EADFC2] text-[#2A2118]"
                    />
                  </div>
                </div>

                {/* Dish Image Upload + URL Input */}
                <div className="p-3.5 rounded-2xl bg-[#FFFBF0] border border-[#EADFC2] space-y-2.5">
                  <div className="flex items-center justify-between gap-3">
                    <span className="font-serif text-[#2A2118] font-bold">
                      Fotografía de la Empanada (Subir Archivo o pegar URL):
                    </span>
                    <label
                      style={{ backgroundColor: state.theme.primaryColor }}
                      className="px-3 py-1.5 rounded-xl text-white font-serif font-bold text-xs flex items-center gap-1.5 cursor-pointer shrink-0"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      <span>Subir Foto desde Dispositivo</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (!file) return;
                          const reader = new FileReader();
                          reader.onload = () => {
                            if (typeof reader.result === 'string') {
                              setEditingDish({ ...editingDish, image: reader.result });
                            }
                          };
                          reader.readAsDataURL(file);
                        }}
                        className="hidden"
                      />
                    </label>
                  </div>
                  <input
                    type="text"
                    placeholder="O pega un enlace https://..."
                    value={editingDish.image || ''}
                    onChange={(e) => setEditingDish({ ...editingDish, image: e.target.value || undefined })}
                    className="w-full px-3 py-2 rounded-xl bg-white border border-[#EADFC2] text-[#2A2118]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-serif text-[#2A2118] mb-1 font-bold">Categoría:</label>
                    <select
                      value={editingDish.category}
                      onChange={(e) => setEditingDish({ ...editingDish, category: e.target.value as EmpanadaCategoryId })}
                      className="w-full px-3 py-2 rounded-xl bg-[#FFFBF0] border border-[#EADFC2] text-[#2A2118]"
                    >
                      <option value="clasicas">Tradición de la Sierra & Costa</option>
                      <option value="gourmet">Especialidades del Ecuador</option>
                      <option value="quesos">Quesos Andinos & Chakra</option>
                      <option value="dulces">Dulces Patrimoniales & Cacao</option>
                    </select>
                  </div>

                  <div>
                    <label className="block font-serif text-[#2A2118] mb-1 font-bold">Sello Grabado en Masa (Lacre):</label>
                    <input
                      type="text"
                      placeholder="Ej: LOMO ANDINO, HORNADO"
                      value={editingDish.sealStamp || ''}
                      onChange={(e) => setEditingDish({ ...editingDish, sealStamp: e.target.value.toUpperCase() })}
                      className="w-full px-3 py-2 rounded-xl bg-[#FFFBF0] border border-[#EADFC2] text-[#2A2118] font-mono uppercase"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-serif text-[#2A2118] mb-1 font-bold">Descripción del Relleno & Cocción:</label>
                  <textarea
                    rows={3}
                    required
                    placeholder="Describa los cortes nobles, tiempos de guiso y afinados..."
                    value={editingDish.description}
                    onChange={(e) => setEditingDish({ ...editingDish, description: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-[#FFFBF0] border border-[#EADFC2] text-[#2A2118]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-serif text-[#2A2118] mb-1 font-bold">Tipo de Repulgue / Cierre:</label>
                    <input
                      type="text"
                      placeholder="Ej: Trenzado de 13 pliegues"
                      value={editingDish.repulgue || ''}
                      onChange={(e) => setEditingDish({ ...editingDish, repulgue: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl bg-[#FFFBF0] border border-[#EADFC2] text-[#2A2118]"
                    />
                  </div>

                  <div>
                    <label className="block font-serif text-[#2A2118] mb-1 font-bold">Emulsión Recomendada:</label>
                    <input
                      type="text"
                      placeholder="Ej: Emulsión de Trufa Negra"
                      value={editingDish.pairingSauce || ''}
                      onChange={(e) => setEditingDish({ ...editingDish, pairingSauce: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl bg-[#FFFBF0] border border-[#EADFC2] text-[#2A2118]"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap gap-4 pt-2">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={!!editingDish.isBestseller}
                      onChange={(e) => setEditingDish({ ...editingDish, isBestseller: e.target.checked })}
                      className="w-4 h-4 accent-[#7A6A55]"
                    />
                    <span className="font-serif">★ Gran Reserva / Bestseller</span>
                  </label>

                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={!!editingDish.isVegetarian}
                      onChange={(e) => setEditingDish({ ...editingDish, isVegetarian: e.target.checked })}
                      className="w-4 h-4 accent-[#7A6A55]"
                    />
                    <span className="font-serif">🌱 Vegetariana</span>
                  </label>

                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={!!editingDish.isSpicy}
                      onChange={(e) => setEditingDish({ ...editingDish, isSpicy: e.target.checked })}
                      className="w-4 h-4 accent-[#7A6A55]"
                    />
                    <span className="font-serif">🌶️ Picante Noble</span>
                  </label>
                </div>

                <div className="pt-4 border-t border-[#FFF4D1] flex justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setIsDishModalOpen(false);
                      setEditingDish(null);
                    }}
                    className="px-4 py-2 font-serif text-[#7a6a58] hover:text-[#2A2118]"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    style={{ backgroundColor: state.theme.primaryColor }}
                    className="px-6 py-2.5 text-white text-xs font-serif uppercase tracking-wider font-bold rounded-full shadow-md cursor-pointer hover:opacity-90"
                  >
                    Guardar Sabor
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
