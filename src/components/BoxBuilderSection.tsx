import { useState, useMemo } from 'react';
import { motion } from 'motion/react';
import {
  Sparkles,
  Plus,
  Minus,
  CheckCircle2,
  ShoppingBag,
  ArrowRight,
  RotateCcw,
  Flame,
  Snowflake,
  Tag,
} from 'lucide-react';
import { useCustomization } from '../context/CustomizationContext';
import { EmpanadaPack, Dish, BoxPackOrderItem } from '../types/restaurant';
import { soundFx } from '../utils/audioEffects';
import ProductVisual from './ProductVisual';

interface BoxBuilderSectionProps {
  onAddBoxToCart: (packOrder: BoxPackOrderItem) => void;
}

export default function BoxBuilderSection({ onAddBoxToCart }: BoxBuilderSectionProps) {
  const { state } = useCustomization();
  const [selectedPackId, setSelectedPackId] = useState<string>(state.packs[1]?.id || 'pack-6');
  const [bakingStyle, setBakingStyle] = useState<'horneadas_calientes' | 'para_hornear_en_casa'>('horneadas_calientes');

  const [slotItems, setSlotItems] = useState<Dish[]>([]);
  const [sauceCounts, setSauceCounts] = useState<Record<string, number>>({});

  const activePack = state.packs.find((p) => p.id === selectedPackId) || state.packs[0];

  const handlePackChange = (pack: EmpanadaPack) => {
    setSelectedPackId(pack.id);
    if (slotItems.length > pack.empanadasCount) {
      setSlotItems(slotItems.slice(0, pack.empanadasCount));
    }
    soundFx.playBoxDrop();
  };

  const totalSaucesSelected = useMemo(() => {
    return Object.values(sauceCounts).reduce((sum, qty) => sum + qty, 0);
  }, [sauceCounts]);

  const remainingEmpanadas = activePack ? activePack.empanadasCount - slotItems.length : 0;
  const remainingSauces = activePack ? activePack.saucesCount - totalSaucesSelected : 0;

  const addDishToSlot = (dish: Dish) => {
    if (!activePack || slotItems.length >= activePack.empanadasCount) return;
    setSlotItems((prev) => [...prev, dish]);
    soundFx.playBoxDrop();
    if (slotItems.length + 1 === activePack.empanadasCount) {
      soundFx.playBell();
    }
  };

  const removeDishFromSlot = (index: number) => {
    setSlotItems((prev) => prev.filter((_, i) => i !== index));
    soundFx.playBoxDrop();
  };

  const handleResetSlots = () => {
    setSlotItems([]);
    setSauceCounts({});
    soundFx.playBoxDrop();
  };

  const handleAutoFill = () => {
    if (!activePack) return;
    const bestsellers = state.dishes.filter((d) => d.isBestseller || d.isChefSpecial);
    const pool = bestsellers.length > 0 ? bestsellers : state.dishes;
    const newItems: Dish[] = [];
    for (let i = 0; i < activePack.empanadasCount; i++) {
      newItems.push(pool[i % pool.length]);
    }
    setSlotItems(newItems);

    const newSauces: Record<string, number> = {};
    for (let s = 0; s < activePack.saucesCount; s++) {
      const sauce = state.sauces[s % state.sauces.length];
      if (sauce) {
        newSauces[sauce.id] = (newSauces[sauce.id] || 0) + 1;
      }
    }
    setSauceCounts(newSauces);
    soundFx.playBell();
  };

  const incrementSauce = (sauceId: string) => {
    if (!activePack || totalSaucesSelected >= activePack.saucesCount) return;
    setSauceCounts((prev) => ({
      ...prev,
      [sauceId]: (prev[sauceId] || 0) + 1,
    }));
    soundFx.playBoxDrop();
  };

  const decrementSauce = (sauceId: string) => {
    setSauceCounts((prev) => {
      const current = prev[sauceId] || 0;
      if (current <= 1) {
        const next = { ...prev };
        delete next[sauceId];
        return next;
      }
      return { ...prev, [sauceId]: current - 1 };
    });
  };

  const handleAddToCart = () => {
    if (!activePack || slotItems.length < activePack.empanadasCount) return;

    const countsMap: Record<string, { dish: Dish; quantity: number }> = {};
    slotItems.forEach((dish) => {
      if (!countsMap[dish.id]) {
        countsMap[dish.id] = { dish, quantity: 0 };
      }
      countsMap[dish.id].quantity++;
    });

    const saucesList = Object.entries(sauceCounts)
      .map(([sauceId, quantity]) => {
        const sauce = state.sauces.find((s) => s.id === sauceId)!;
        return { sauce, quantity };
      })
      .filter((s) => s.sauce !== undefined);

    const boxOrder: BoxPackOrderItem = {
      pack: activePack,
      empanadas: Object.values(countsMap),
      sauces: saucesList,
      bakingStyle,
      totalPrice: activePack.price,
    };

    onAddBoxToCart(boxOrder);
    setSlotItems([]);
    setSauceCounts({});
    soundFx.playCrunch();
  };

  const isComplete = activePack ? slotItems.length === activePack.empanadasCount : false;

  if (!activePack) return null;

  const packSavings = activePack.originalPrice
    ? +(activePack.originalPrice - activePack.price).toFixed(2)
    : 0;

  return (
    <section id="armar-caja" className="py-16 sm:py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto scroll-mt-20">
      {/* Editorial Section Header */}
      <div className="text-center max-w-3xl mx-auto mb-10 sm:mb-14">
        <span className="inline-block text-[11px] font-sans font-semibold uppercase tracking-[0.22em] text-[#9A6B00] mb-2">
          Experiencia Interactiva · Armador de Cofres 3D
        </span>

        <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl text-[#1C1712] tracking-tight leading-tight mb-3 font-normal">
          Arma tu caja de degustación a medida
        </h2>

        <p className="text-sm sm:text-base text-[#16120E]/80 font-sans max-w-2xl mx-auto leading-relaxed">
          Elige el tamaño de tu cofre, combina tus sabores favoritos recién salidos del horno y selecciona nuestras salsas artesanales incluidas.
        </p>
      </div>

      {/* Step 1: Select Box Size */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5 mb-10">
        {state.packs.map((pack) => {
          const isSelected = pack.id === selectedPackId;
          const saving = pack.originalPrice ? +(pack.originalPrice - pack.price).toFixed(2) : 0;
          return (
            <button
              key={pack.id}
              type="button"
              onClick={() => handlePackChange(pack)}
              className={`relative text-left p-5 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between ${
                isSelected
                  ? 'bg-white border-[#1C1712] ring-2 ring-[#1C1712]/15 shadow-md'
                  : 'bg-[#FFF4D1]/60 border-[#1C1712]/12 hover:bg-white hover:border-[#9A6B00]/45'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="text-[10px] font-sans font-semibold uppercase tracking-[0.16em] text-[#9A6B00]">
                    {pack.empanadasCount} Empanadas · {pack.saucesCount} Salsas
                  </span>
                  {pack.tag && (
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-sans font-semibold uppercase tracking-wider ${
                        isSelected
                          ? 'bg-[#1C1712] text-[#FFFBF0]'
                          : 'bg-[#FFFBF0] text-[#1C1712] border border-[#1C1712]/15'
                      }`}
                    >
                      {pack.tag}
                    </span>
                  )}
                </div>

                <h3 className="font-serif text-xl text-[#1C1712] font-normal mb-1">{pack.name}</h3>
                <p className="text-xs text-[#16120E]/70 font-sans leading-relaxed line-clamp-2 mb-4">
                  {pack.description}
                </p>
              </div>

              <div className="pt-3 border-t border-[#1C1712]/10 flex items-baseline justify-between gap-2 w-full">
                <div>
                  <div className="flex items-baseline gap-1.5">
                    <span className="font-serif text-2xl font-semibold text-[#1C1712] tabular-nums">
                      ${pack.price.toFixed(2)}
                    </span>
                    {pack.originalPrice && (
                      <span className="text-xs text-[#16120E]/45 line-through tabular-nums">
                        ${pack.originalPrice.toFixed(2)}
                      </span>
                    )}
                  </div>
                  {saving > 0 && (
                    <span className="text-[10px] font-sans font-semibold text-[#9A6B00] block">
                      Ahorras ${saving.toFixed(2)} USD
                    </span>
                  )}
                </div>

                <div
                  className={`w-6 h-6 rounded-full border flex items-center justify-center ${
                    isSelected
                      ? 'bg-[#1C1712] border-[#1C1712] text-[#FFFBF0]'
                      : 'border-[#1C1712]/25 text-transparent'
                  }`}
                >
                  <CheckCircle2 className="w-4 h-4" />
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Main Dual Stage: Interactive Box Tray + Flavor Selector */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-start mb-8">
        {/* LEFT: Interactive Box Visualization */}
        <div className="lg:col-span-7 p-6 sm:p-8 rounded-3xl bg-[#FFF4D1] border border-[#1C1712]/15 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-5 border-b border-[#1C1712]/12 mb-6">
            <div>
              <span className="text-[11px] font-sans font-semibold uppercase tracking-[0.18em] text-[#9A6B00] block">
                Tu Cofre Personalizado · {activePack.name}
              </span>
              <div className="font-serif text-xl sm:text-2xl text-[#1C1712] mt-0.5">
                {slotItems.length} de {activePack.empanadasCount} empanadas seleccionadas
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleAutoFill}
                className="px-4 py-2 rounded-xl bg-white hover:bg-[#FFFBF0] text-[#1C1712] font-sans font-semibold text-xs border border-[#1C1712]/15 transition-colors cursor-pointer flex items-center gap-1.5 shadow-2xs"
              >
                <Sparkles className="w-3.5 h-3.5 text-[#FFCD00]" />
                <span>Selección del Chef</span>
              </button>

              {slotItems.length > 0 && (
                <button
                  type="button"
                  onClick={handleResetSlots}
                  className="p-2 rounded-xl bg-white hover:bg-[#FFFBF0] text-[#1C1712] border border-[#1C1712]/15 transition-colors cursor-pointer"
                  title="Vaciar caja"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          {/* Box Compartments */}
          <div
            className={`grid gap-3 ${
              activePack.empanadasCount === 3
                ? 'grid-cols-3'
                : activePack.empanadasCount === 6
                ? 'grid-cols-2 sm:grid-cols-3'
                : activePack.empanadasCount === 12
                ? 'grid-cols-3 sm:grid-cols-4'
                : 'grid-cols-3 sm:grid-cols-6'
            }`}
          >
            {[...Array(activePack.empanadasCount)].map((_, slotIndex) => {
              const item = slotItems[slotIndex];
              return (
                <div
                  key={slotIndex}
                  onClick={() => item && removeDishFromSlot(slotIndex)}
                  className={`relative aspect-[4/3] rounded-2xl border transition-all duration-200 overflow-hidden flex flex-col items-center justify-center select-none ${
                    item
                      ? 'bg-white border-[#1C1712]/25 shadow-xs cursor-pointer group'
                      : 'bg-[#FFFBF0]/75 border-dashed border-[#1C1712]/25 text-[#1C1712]/50'
                  }`}
                >
                  {item ? (
                    <motion.div
                      initial={{ scale: 0.9, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ duration: 0.2 }}
                      className="w-full h-full relative"
                    >
                      {item.image ? (
                        <img
                          src={item.image}
                          alt={item.name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <ProductVisual item={item} kind="dish" compact className="w-full h-full" />
                      )}
                      <div className="absolute inset-0 bg-gradient-to-t from-[#16120E]/80 via-[#16120E]/10 to-transparent" />
                      <div className="absolute bottom-2 left-2 right-2 text-left">
                        <span className="text-[10px] font-mono uppercase tracking-wider text-[#FFCD00] font-bold block leading-none">
                          {item.sealStamp}
                        </span>
                        <span className="text-[11px] font-serif text-[#FFFBF0] truncate block">
                          {item.name}
                        </span>
                      </div>
                      <span className="absolute inset-0 bg-[#1C1712]/90 text-[#FFFBF0] text-xs font-sans font-semibold uppercase tracking-wider flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                        Quitar
                      </span>
                    </motion.div>
                  ) : (
                    <div className="flex flex-col items-center text-center p-2">
                      <span className="font-serif text-sm text-[#1C1712]/60">Espacio #{slotIndex + 1}</span>
                      <span className="text-[11px] font-sans text-[#16120E]/45">Elige un sabor</span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Baking Mode Selector */}
          <div className="mt-6 pt-5 border-t border-[#1C1712]/12 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
            <span className="text-xs font-sans font-semibold text-[#1C1712] uppercase tracking-wider">
              Preparación de tu caja:
            </span>
            <div className="grid grid-cols-2 gap-1.5 p-1 bg-[#FFFBF0] rounded-xl border border-[#1C1712]/15">
              <button
                type="button"
                onClick={() => setBakingStyle('horneadas_calientes')}
                className={`py-2 px-3.5 rounded-lg text-xs font-sans font-medium flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                  bakingStyle === 'horneadas_calientes'
                    ? 'bg-[#1C1712] text-[#FFFBF0] font-semibold shadow-2xs'
                    : 'text-[#1C1712] hover:bg-[#FFF4D1]'
                }`}
              >
                <Flame className="w-3.5 h-3.5 text-[#FFCD00]" />
                <span>Recién horneadas</span>
              </button>
              <button
                type="button"
                onClick={() => setBakingStyle('para_hornear_en_casa')}
                className={`py-2 px-3.5 rounded-lg text-xs font-sans font-medium flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                  bakingStyle === 'para_hornear_en_casa'
                    ? 'bg-[#1C1712] text-[#FFFBF0] font-semibold shadow-2xs'
                    : 'text-[#1C1712] hover:bg-[#FFF4D1]'
                }`}
              >
                <Snowflake className="w-3.5 h-3.5 text-[#FFCD00]" />
                <span>Para hornear en casa</span>
              </button>
            </div>
          </div>
        </div>

        {/* RIGHT: Flavor Picker List */}
        <div className="lg:col-span-5 bg-white border border-[#1C1712]/12 rounded-3xl p-5 sm:p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-[#FFF4D1]">
            <div>
              <h3 className="font-serif text-lg sm:text-xl text-[#1C1712] font-normal">
                Elige tus sabores
              </h3>
              <span className="text-xs text-[#16120E]/70 font-sans">
                {remainingEmpanadas > 0
                  ? `Selecciona ${remainingEmpanadas} ${remainingEmpanadas === 1 ? 'empanada más' : 'empanadas más'}`
                  : 'Caja completa y lista para añadir'}
              </span>
            </div>
            <span className="text-xs font-sans font-semibold text-[#1C1712] bg-[#FFF4D1] px-3 py-1 rounded-full">
              {slotItems.length} / {activePack.empanadasCount}
            </span>
          </div>

          <div
            data-lenis-prevent="true"
            className="space-y-2.5 max-h-[380px] overflow-y-auto pr-1"
          >
            {state.dishes.map((dish) => {
              const currentInBox = slotItems.filter((d) => d.id === dish.id).length;
              return (
                <div
                  key={dish.id}
                  onClick={() => addDishToSlot(dish)}
                  className={`p-3 rounded-2xl border transition-all flex items-center justify-between gap-3 cursor-pointer ${
                    currentInBox > 0
                      ? 'bg-[#FFFBF0] border-[#1C1712]'
                      : 'bg-white border-[#1C1712]/10 hover:bg-[#FFFBF0]/60'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <ProductVisual
                      item={dish}
                      kind="dish"
                      compact
                      className="w-14 h-11 rounded-xl shrink-0"
                    />
                    <div className="min-w-0">
                      <div className="font-serif text-sm sm:text-base text-[#1C1712] font-normal truncate">
                        {dish.name}
                      </div>
                      <span className="text-[11px] text-[#16120E]/65 block truncate font-sans">
                        Sello <strong className="text-[#9A6B00]">{dish.sealStamp}</strong> · Valor ref. ${dish.price.toFixed(2)}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {currentInBox > 0 && (
                      <span className="w-6 h-6 rounded-full bg-[#9A6B00] text-white text-xs font-sans font-semibold flex items-center justify-center">
                        {currentInBox}
                      </span>
                    )}
                    <button
                      type="button"
                      disabled={slotItems.length >= activePack.empanadasCount}
                      className="w-8 h-8 rounded-xl bg-[#1C1712] text-[#FFFBF0] flex items-center justify-center disabled:opacity-25 cursor-pointer hover:bg-[#0F0C09] transition-colors"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Step 3: Included Artisanal Sauces */}
      <div className="p-6 sm:p-8 rounded-3xl bg-white border border-[#1C1712]/12 shadow-xs mb-8 space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div>
            <h3 className="font-serif text-xl text-[#1C1712] font-normal">
              Salsas artesanales incluidas ({totalSaucesSelected} de {activePack.saucesCount})
            </h3>
            <span className="text-xs text-[#16120E]/70 font-sans">
              {remainingSauces > 0
                ? `Elige ${remainingSauces} ${remainingSauces === 1 ? 'salsa más' : 'salsas más'} sin costo adicional`
                : 'Selección de salsas completa'}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {state.sauces.map((sauce) => {
            const count = sauceCounts[sauce.id] || 0;
            return (
              <div
                key={sauce.id}
                className={`p-4 rounded-2xl border transition-all flex flex-col justify-between ${
                  count > 0
                    ? 'bg-[#FFFBF0] border-[#1C1712]'
                    : 'bg-[#FFFBF0]/50 border-[#1C1712]/10'
                }`}
              >
                <div>
                  <div className="font-serif text-base text-[#1C1712] font-normal mb-1">
                    {sauce.name}
                  </div>
                  <div className="text-xs text-[#16120E]/70 font-sans leading-relaxed mb-3 line-clamp-2">
                    {sauce.description}
                  </div>
                </div>

                <div className="pt-2.5 border-t border-[#1C1712]/10 flex items-center justify-between gap-2">
                  <span className="text-[11px] font-sans font-semibold text-[#9A6B00] uppercase tracking-wider">
                    {sauce.spiciness > 0 ? `Picor ${sauce.spiciness}/3` : 'Suave'}
                  </span>
                  <div className="flex items-center border border-[#1C1712]/15 rounded-lg bg-white p-0.5">
                    <button
                      type="button"
                      onClick={() => decrementSauce(sauce.id)}
                      disabled={count <= 0}
                      className="w-6 h-6 flex items-center justify-center text-[#1C1712] disabled:opacity-25 cursor-pointer"
                    >
                      <Minus className="w-3 h-3" />
                    </button>
                    <span className="w-6 text-center text-xs font-sans font-semibold text-[#16120E]">
                      {count}
                    </span>
                    <button
                      type="button"
                      onClick={() => incrementSauce(sauce.id)}
                      disabled={totalSaucesSelected >= activePack.saucesCount}
                      className="w-6 h-6 flex items-center justify-center text-[#1C1712] disabled:opacity-25 cursor-pointer"
                    >
                      <Plus className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Step 4: Summary & Add Custom Box to Cart Bar */}
      <div className="p-6 sm:p-8 rounded-3xl bg-[#1C1712] text-[#FFFBF0] shadow-md flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-5">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-[11px] font-sans font-semibold uppercase tracking-[0.18em] text-[#FFCD00]">
              Resumen de tu caja · {activePack.name}
            </span>
            {packSavings > 0 && (
              <span className="px-2 py-0.5 rounded bg-[#FFCD00]/20 text-[#FFCD00] text-[10px] font-sans font-semibold flex items-center gap-1">
                <Tag className="w-3 h-3" />
                Ahorro incluido: ${packSavings.toFixed(2)}
              </span>
            )}
          </div>
          <div className="font-serif text-xl sm:text-2xl text-[#FFFBF0]">
            {slotItems.length} de {activePack.empanadasCount} empanadas ·{' '}
            {bakingStyle === 'horneadas_calientes' ? 'Recién horneadas' : 'Para hornear en casa'}
          </div>
          <span className="text-xs text-[#FFF4D1]/80 font-sans block mt-0.5">
            {isComplete
              ? 'Tu selección está completa y lista para añadir al carrito.'
              : `Selecciona ${remainingEmpanadas} ${remainingEmpanadas === 1 ? 'sabor más' : 'sabores más'} para completar tu caja.`}
          </span>
        </div>

        <div className="flex flex-wrap items-center justify-between sm:justify-end gap-4 sm:gap-6 pt-3 sm:pt-0 border-t sm:border-t-0 border-[#FFFBF0]/15">
          <div className="text-left sm:text-right">
            <span className="text-[11px] text-[#FFF4D1]/75 block uppercase tracking-wider font-sans">
              Precio total del cofre
            </span>
            <span className="font-serif text-2xl sm:text-3xl text-[#FFFBF0] tabular-nums font-semibold">
              ${activePack.price.toFixed(2)} USD
            </span>
          </div>

          <button
            type="button"
            onClick={handleAddToCart}
            disabled={!isComplete}
            className="px-7 py-4 bg-[#FFCD00] hover:bg-[#c8963c] text-[#16120E] text-xs font-sans font-semibold uppercase tracking-[0.15em] rounded-xl shadow-sm transition-all flex items-center justify-center gap-2.5 cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed"
          >
            <ShoppingBag className="w-4 h-4" />
            <span>Añadir caja al carrito</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </section>
  );
}
