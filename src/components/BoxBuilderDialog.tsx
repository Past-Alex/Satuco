import { useState } from 'react';
import { useCustomization } from '../context/CustomizationContext';
import { BoxPackOrderItem, EmpanadaPack } from '../types/restaurant';
import { dishPhoto, dishShortName } from '../utils/dishes';
import { buildAssortedBox } from '../utils/pricing';
import DishPhoto from './DishPhoto';
import { BakingChoice, Dialog, QuantityControl, primaryButton } from './ui';

interface BoxBuilderDialogProps {
  initialPackId?: string;
  onClose: () => void;
  onAddBox: (box: BoxPackOrderItem) => void;
}

type Counts = Record<string, number>;

const sum = (counts: Counts) => Object.values(counts).reduce((total, n) => total + n, 0);

/** Keeps the first choices that still fit when a smaller box is picked. */
const fit = (counts: Counts, max: number): Counts => {
  let left = max;
  return Object.fromEntries(
    Object.entries(counts).map(([id, n]) => {
      const kept = Math.min(n, left);
      left -= kept;
      return [id, kept];
    })
  );
};

export default function BoxBuilderDialog({ initialPackId, onClose, onAddBox }: BoxBuilderDialogProps) {
  const { state } = useCustomization();
  const { packs, dishes, sauces } = state;
  const [packId, setPackId] = useState(initialPackId ?? '');
  const [dishCounts, setDishCounts] = useState<Counts>({});
  const [sauceCounts, setSauceCounts] = useState<Counts>({});
  const [bakingStyle, setBakingStyle] = useState<BoxPackOrderItem['bakingStyle']>('horneadas_calientes');

  const pack = packs.find((p) => p.id === packId) ?? packs.find((p) => p.isPopular) ?? packs[0];
  if (!pack) return null;

  // Products can be removed by the admin while the box is open
  const count = (counts: Counts, id: string) => counts[id] ?? 0;
  const chosen = sum(Object.fromEntries(dishes.map((d) => [d.id, count(dishCounts, d.id)])));
  const chosenSauces = sum(Object.fromEntries(sauces.map((s) => [s.id, count(sauceCounts, s.id)])));
  const missing = pack.empanadasCount - chosen;
  const missingSauces = sauces.length > 0 ? pack.saucesCount - chosenSauces : 0;

  const selectPack = (next: EmpanadaPack) => {
    setPackId(next.id);
    setDishCounts((prev) => fit(prev, next.empanadasCount));
    setSauceCounts((prev) => fit(prev, next.saucesCount));
  };

  const chooseForMe = () => {
    const box = buildAssortedBox(pack, dishes, sauces);
    setDishCounts(Object.fromEntries(box.empanadas.map((e) => [e.dish.id, e.quantity])));
    setSauceCounts(Object.fromEntries(box.sauces.map((s) => [s.sauce.id, s.quantity])));
  };

  const handleAdd = () => {
    if (missing !== 0) return;
    onAddBox({
      pack,
      empanadas: dishes.filter((d) => count(dishCounts, d.id) > 0).map((dish) => ({ dish, quantity: dishCounts[dish.id] })),
      sauces: sauces.filter((s) => count(sauceCounts, s.id) > 0).map((sauce) => ({ sauce, quantity: sauceCounts[sauce.id] })),
      bakingStyle,
      totalPrice: pack.price,
    });
    onClose();
  };

  return (
    <Dialog
      title="Arma tu cofre"
      onClose={onClose}
      wide
      keepOnOutsideClick
      footer={
        <div className="flex items-center justify-between gap-4">
          <div>
            <span className="block text-xl font-bold tabular-nums">${pack.price.toFixed(2)}</span>
            <span aria-live="polite" className="block text-sm text-muted">
              {chosen} de {pack.empanadasCount} empanadas
            </span>
          </div>
          <button type="button" disabled={missing !== 0} onClick={handleAdd} className={primaryButton}>
            {missing === 0 ? 'Añadir al carrito' : missing === 1 ? 'Falta 1 empanada' : `Faltan ${missing} empanadas`}
          </button>
        </div>
      }
    >
      <div role="group" aria-label="Tamaño del cofre" className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {packs.map((p) => (
          <button
            key={p.id}
            type="button"
            aria-pressed={p.id === pack.id}
            onClick={() => selectPack(p)}
            className={`p-3 rounded-xl border text-left cursor-pointer transition-colors ${
              p.id === pack.id ? 'bg-ink border-ink text-white' : 'border-[#8F867A] hover:bg-mist'
            }`}
          >
            <span className="block text-base font-bold">{p.empanadasCount} empanadas</span>
            <span className="block text-sm tabular-nums">${p.price.toFixed(2)}</span>
          </button>
        ))}
      </div>

      <div className="mt-6 flex items-center justify-between gap-3">
        <h3 className="font-sans text-lg font-bold">Sabores</h3>
        <button type="button" onClick={chooseForMe} className="min-h-11 text-sm font-semibold underline underline-offset-4 cursor-pointer">
          Elegir por mí
        </button>
      </div>
      <ul className="grid sm:grid-cols-2 sm:gap-x-8">
        {dishes.map((dish) => (
          <li key={dish.id} className="py-3 border-b border-line flex items-center gap-3">
            <DishPhoto src={dishPhoto(dish, dishes)} alt="" className="w-14 h-14 shrink-0 rounded-lg" />
            <span className="flex-1 min-w-0 text-base font-semibold leading-snug">{dishShortName(dish)}</span>
            <QuantityControl
              name={dishShortName(dish)}
              quantity={count(dishCounts, dish.id)}
              full={missing <= 0}
              onChange={(n) => setDishCounts((prev) => ({ ...prev, [dish.id]: n }))}
            />
          </li>
        ))}
      </ul>

      {sauces.length > 0 && pack.saucesCount > 0 && (
        <>
          <h3 className="mt-7 font-sans text-lg font-bold">Salsas incluidas</h3>
          <p className="text-sm text-muted">
            {missingSauces > 0 ? `Puedes elegir ${missingSauces} más sin costo.` : 'Ya elegiste todas las salsas incluidas.'}
          </p>
          <ul className="grid sm:grid-cols-2 sm:gap-x-8">
            {sauces.map((sauce) => (
              <li key={sauce.id} className="py-3 border-b border-line flex items-center gap-3">
                <span className="flex-1 min-w-0 text-base font-semibold leading-snug">{sauce.name}</span>
                <QuantityControl
                  name={sauce.name}
                  quantity={count(sauceCounts, sauce.id)}
                  full={missingSauces <= 0}
                  onChange={(n) => setSauceCounts((prev) => ({ ...prev, [sauce.id]: n }))}
                />
              </li>
            ))}
          </ul>
        </>
      )}

      <div className="mt-7">
        <BakingChoice value={bakingStyle} onChange={setBakingStyle} />
      </div>
    </Dialog>
  );
}
