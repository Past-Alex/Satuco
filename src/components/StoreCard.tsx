import { Plus } from 'lucide-react';
import { useCustomization } from '../context/CustomizationContext';
import { Dish, EmpanadaPack } from '../types/restaurant';
import { dishShortName } from '../utils/dishes';
import { DishPagePhoto } from './DishPhoto';
import { DishDescription, DishListProps, DishName, HeartButton, LinePrice, quantityInCart } from './dishParts';
import Photo from './Photo';
import { QuantityControl } from './ui';

const card = 'store-card flex flex-col min-w-0 h-full rounded-2xl overflow-hidden border border-line bg-white hover:shadow-md';
const body = 'flex-1 flex flex-col p-3 sm:p-4';
const bottom = 'mt-auto pt-3 flex flex-wrap items-center justify-between gap-2';
const add = 'store-add w-11 h-11 inline-flex items-center justify-center bg-brand hover:bg-brand-hover rounded-full cursor-pointer';

export function StoreCard({ dish, cartItems, onSelectDish, onSetDishQuantity, wishlistIds, onToggleWishlist }: DishListProps & { dish: Dish }) {
  const { editing } = useCustomization();
  const quantity = quantityInCart(cartItems, dish);
  const name = dishShortName(dish);
  return (
    <article className={card}>
      <div className="relative">
        <DishPagePhoto dish={dish} className="w-full aspect-[4/3]" />
        {!editing && (
          <button type="button" aria-label={`Ver ${name}`} onClick={() => onSelectDish(dish)}
            className="absolute inset-0 cursor-pointer focus-visible:outline-offset-[-3px]" />
        )}
        <HeartButton dish={dish} saved={wishlistIds.includes(dish.id)} onToggle={onToggleWishlist} className="absolute top-2 right-2 bg-white shadow-sm" />
      </div>
      <div className={body}>
        <h3 className="font-sans text-base sm:text-lg font-bold leading-snug">
          <DishName dish={dish} onSelect={onSelectDish} />
        </h3>
        <DishDescription dish={dish} className="mt-1 text-sm leading-relaxed text-muted line-clamp-2" />
        {(dish.isVegetarian || dish.isSpicy) && (
          <p className="mt-1 text-sm font-semibold">
            {[dish.isVegetarian && 'Vegetariana', dish.isSpicy && 'Picante'].filter(Boolean).join(' · ')}
          </p>
        )}
        <div className={bottom}>
          <LinePrice dish={dish} quantity={quantity} />
          {quantity ? (
            <QuantityControl name={name} quantity={quantity} onChange={(q) => onSetDishQuantity(dish, q)} />
          ) : (
            <button type="button" aria-label={`Añadir ${name}`} onClick={() => onSetDishQuantity(dish, 1)} className={add}>
              <Plus className="w-5 h-5" />
            </button>
          )}
        </div>
      </div>
    </article>
  );
}

export function PackCard({ pack, onBuild }: { pack: EmpanadaPack; onBuild: (id: string) => void }) {
  // The original sample boxes carry another brand. Prefer the owner's upload.
  const photo = pack.image?.startsWith('/src/assets/') ? undefined : pack.image;
  return (
    <article className={card}>
      <button type="button" onClick={() => onBuild(pack.id)} className="text-left cursor-pointer" aria-label={`Armar ${pack.name}`}>
        <Photo src={photo} alt="" className="w-full aspect-[4/3] object-cover" fallback={
          <span className="relative flex items-center justify-center gap-1 bg-brand aspect-[4/3]">
            <img src="/brand/satuco-mascota.png" alt="" className="w-[45%] object-contain" loading="lazy" />
            <span className="font-extrabold tracking-tight text-3xl sm:text-5xl">×{pack.empanadasCount}</span>
          </span>
        } />
      </button>
      <div className={body}>
        <h3 className="font-sans font-bold text-base sm:text-lg leading-snug">{pack.name}</h3>
        <p className="mt-1 text-sm text-muted">{pack.empanadasCount} empanadas{pack.saucesCount > 0 && ` y ${pack.saucesCount} ${pack.saucesCount === 1 ? 'salsa' : 'salsas'}`}</p>
        <div className={bottom}>
          <span className="text-base font-bold tabular-nums">${pack.price.toFixed(2)}</span>
          <button type="button" aria-label={`Personalizar ${pack.name}`} className={add} onClick={() => onBuild(pack.id)}><Plus className="w-5 h-5" /></button>
        </div>
      </div>
    </article>
  );
}
