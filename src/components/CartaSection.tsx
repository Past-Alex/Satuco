import { useState } from 'react';
import { useCustomization } from '../context/CustomizationContext';
import { EMPANADA_CATEGORIES } from '../data/restaurantData';
import { SauceItem } from '../types/restaurant';
import { changeById } from '../utils/config';
import { PackCard, StoreCard } from './StoreCard';
import { DishListProps } from './dishParts';
import { EditableText } from './edit';
import { QuantityControl, useEditHeader } from './ui';

interface CartaSectionProps extends DishListProps {
  onBuildBox: (id: string) => void;
  sauceItems: { sauce: SauceItem; quantity: number }[];
  onSetSauceQuantity: (sauce: SauceItem, quantity: number) => void;
}

export default function CartaSection({
  onBuildBox,
  sauceItems,
  onSetSauceQuantity,
  ...dishList
}: CartaSectionProps) {
  const { state, editing, edit } = useCustomization();
  const editHeader = useEditHeader();
  const { dishes, sauces, pricingRules, sectionHeaders } = state;
  const [filter, setFilter] = useState<string>('todas');
  const defaultText = `Lleva 3 iguales y ahorra ${pricingRules.qty3DiscountPercent}%, o 6 y ahorra ${pricingRules.qty6DiscountPercent}%. Toca una empanada para pedirla lista para hornear en casa.`;

  const packs = state.sectionsOrder.some((s) => s.id === 'boxBuilder' && s.enabled) ? state.packs : [];
  const filters = [
    { id: 'todas', label: 'Todo' },
    ...(packs.length ? [{ id: 'cajas', label: 'Cajas' }] : []),
    ...EMPANADA_CATEGORIES.filter((c) => dishes.some((d) => d.category === c.id)).map((c) => ({ id: c.id as string, label: c.shortName as string })),
    ...(sauces.length > 0 ? [{ id: 'salsas', label: 'Salsas' }] : []),
  ];
  const activeFilter = filters.some((f) => f.id === filter) ? filter : 'todas';
  const editSauce = (id: string, change: Partial<SauceItem>) => edit((config) => ({ sauces: changeById(config.sauces, id, change) }));
  const visibleDishes = dishes.filter((d) => activeFilter === 'todas' || d.category === activeFilter);

  const cards = visibleDishes.map((dish) => <li key={dish.id}><StoreCard dish={dish} {...dishList} /></li>);
  if (activeFilter === 'todas' || activeFilter === 'cajas') {
    const featured = activeFilter === 'todas' ? packs.slice(0, 2) : packs;
    cards.splice(2, 0, ...featured.map((pack) => (
      <li key={`pack-${pack.id}`}><PackCard pack={pack} onBuild={onBuildBox} /></li>
    )));
  }

  return (
    <div id="catalogo" className="text-ink scroll-mt-24">
      <section id="sabores" className="scroll-mt-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-7 sm:py-9">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-sans font-bold tracking-tight text-2xl sm:text-3xl">
              <EditableText label="Título de la sección" maxLength={90} value={sectionHeaders.menu?.title || 'Carta'} onChange={(title) => editHeader('menu', { title })} />
            </h2>
            <div role="group" aria-label="Filtrar la carta" className="flex flex-wrap gap-2">
              {filters.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  aria-pressed={activeFilter === f.id}
                  onClick={() => setFilter(f.id)}
                  className={`h-11 px-3 sm:px-4 rounded-full text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    activeFilter === f.id ? 'bg-ink text-white' : 'bg-white border border-line hover:bg-line'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>
          <p className="mt-2 text-sm sm:text-base text-muted max-w-2xl">
            {/* The built-in text follows the discounts; it stops when the owner writes another one */}
            <EditableText
              multiline
              label="Texto de la sección"
              maxLength={400}
              value={sectionHeaders.menu?.description || defaultText}
              onChange={(description) => editHeader('menu', { description })}
            />
          </p>

          <ul className={`mt-5 grid gap-3 sm:gap-5 ${activeFilter === 'salsas' ? 'md:grid-cols-2' : 'min-[310px]:grid-cols-2 md:grid-cols-3 lg:grid-cols-4'}`}>
            {activeFilter === 'salsas'
              ? sauces.map((sauce) => (
                  <li key={sauce.id} className="py-5 border-b border-line flex items-center justify-between gap-4">
                    <div className="min-w-0">
                      <h3 className="font-sans text-base font-bold leading-snug">
                        <EditableText label="Nombre de la salsa" maxLength={80} value={sauce.name} onChange={(name) => editSauce(sauce.id, { name })} />
                      </h3>
                      <p className={`mt-1 text-sm text-muted ${editing ? '' : 'line-clamp-2'}`}>
                        <EditableText label="Descripción" maxLength={300} value={sauce.description} onChange={(description) => editSauce(sauce.id, { description })} />
                      </p>
                      <span className="mt-2 block text-base font-bold tabular-nums">${sauce.price.toFixed(2)}</span>
                    </div>
                    <div className="shrink-0">
                      <QuantityControl
                        name={sauce.name}
                        quantity={sauceItems.find((s) => s.sauce.id === sauce.id)?.quantity ?? 0}
                        onChange={(q) => onSetSauceQuantity(sauce, q)}
                      />
                    </div>
                  </li>
                ))
              : cards}
          </ul>
        </div>
      </section>
    </div>
  );
}
