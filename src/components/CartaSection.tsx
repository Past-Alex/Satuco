import { useState } from 'react';
import { useCustomization } from '../context/CustomizationContext';
import { EMPANADA_CATEGORIES } from '../data/restaurantData';
import { SauceItem } from '../types/restaurant';
import { changeById } from '../utils/config';
import { dishShortName } from '../utils/dishes';
import { DishPagePhoto } from './DishPhoto';
import { DishDescription, DishListProps, DishName, HeartButton, LinePrice, quantityInCart } from './dishParts';
import { EditableText } from './edit';
import { QuantityControl, useEditHeader } from './ui';

interface CartaSectionProps extends DishListProps {
  sauceItems: { sauce: SauceItem; quantity: number }[];
  onSetSauceQuantity: (sauce: SauceItem, quantity: number) => void;
}

export default function CartaSection({
  cartItems,
  sauceItems,
  onSelectDish,
  onSetDishQuantity,
  onSetSauceQuantity,
  wishlistIds,
  onToggleWishlist,
}: CartaSectionProps) {
  const { state, editing, edit } = useCustomization();
  const editHeader = useEditHeader();
  const { dishes, sauces, pricingRules, sectionHeaders } = state;
  const [filter, setFilter] = useState<string>('todas');
  const defaultText = `Lleva 3 iguales y ahorra ${pricingRules.qty3DiscountPercent}%, o 6 y ahorra ${pricingRules.qty6DiscountPercent}%. Toca una empanada para pedirla lista para hornear en casa.`;

  const filters = [
    { id: 'todas', label: 'Todas' },
    ...EMPANADA_CATEGORIES.filter((c) => dishes.some((d) => d.category === c.id)).map((c) => ({ id: c.id as string, label: c.shortName as string })),
    ...(sauces.length > 0 ? [{ id: 'salsas', label: 'Salsas' }] : []),
  ];
  const activeFilter = filters.some((f) => f.id === filter) ? filter : 'todas';
  const editSauce = (id: string, change: Partial<SauceItem>) => edit((config) => ({ sauces: changeById(config.sauces, id, change) }));
  const visibleDishes = dishes.filter((d) => activeFilter === 'todas' || d.category === activeFilter);

  return (
    <div id="catalogo" className="text-ink scroll-mt-24">
      <section id="sabores" className="scroll-mt-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
          <h2 className="font-sans font-bold tracking-tight text-2xl sm:text-3xl">
            <EditableText label="Título de la sección" maxLength={90} value={sectionHeaders.menu?.title || 'Carta'} onChange={(title) => editHeader('menu', { title })} />
          </h2>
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

          <div role="group" aria-label="Filtrar la carta" className="mt-5 -mx-4 px-4 sm:mx-0 sm:px-0 flex gap-2 overflow-x-auto no-scrollbar">
            {filters.map((f) => (
              <button
                key={f.id}
                type="button"
                aria-pressed={activeFilter === f.id}
                onClick={() => setFilter(f.id)}
                className={`h-11 px-5 rounded-full text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  activeFilter === f.id ? 'bg-ink text-white' : 'bg-line/60 hover:bg-line'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          <ul className="mt-4 grid lg:grid-cols-2 lg:gap-x-12">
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
              : visibleDishes.map((dish) => (
                  <li key={dish.id} className="py-4 sm:py-5 border-b border-line flex gap-4">
                    <div className="shrink-0">
                      <DishPagePhoto dish={dish} compact className="w-24 h-24 sm:w-32 sm:h-32 rounded-xl" />
                    </div>
                    <div className="min-w-0 flex-1 flex flex-col">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="font-sans text-base sm:text-lg font-bold leading-snug min-w-0">
                          <DishName dish={dish} onSelect={onSelectDish} />
                        </h3>
                        <HeartButton dish={dish} saved={wishlistIds.includes(dish.id)} onToggle={onToggleWishlist} className="-mt-2 -mr-2.5 shrink-0 hover:bg-mist" />
                      </div>
                      <DishDescription dish={dish} className="-mt-1.5 text-sm text-muted line-clamp-1 sm:line-clamp-2" />
                      {(dish.isVegetarian || dish.isSpicy) && (
                        <p className="mt-1 text-sm font-semibold">
                          {[dish.isVegetarian && 'Vegetariana', dish.isSpicy && 'Picante'].filter(Boolean).join(' · ')}
                        </p>
                      )}
                      <div className="mt-auto pt-2 flex items-center justify-between gap-3">
                        <LinePrice dish={dish} quantity={quantityInCart(cartItems, dish)} />
                        <QuantityControl name={dishShortName(dish)} quantity={quantityInCart(cartItems, dish)} onChange={(q) => onSetDishQuantity(dish, q)} />
                      </div>
                    </div>
                  </li>
                ))}
          </ul>
        </div>
      </section>
    </div>
  );
}
