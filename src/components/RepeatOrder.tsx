import { RestoredCart } from '../utils/repeatOrder';
import { dishShortName } from '../utils/dishes';
import { primaryButton } from './ui';

interface RepeatOrderProps {
  cart: RestoredCart;
  onRepeat: () => void;
  onForget: () => void;
}

/** Shortcut for returning customers: last purchase, ready to add again. */
export default function RepeatOrder({ cart, onRepeat, onForget }: RepeatOrderProps) {
  const products = [
    ...cart.packItems.map((box) => box.pack.name),
    ...cart.items.map((item) => `${item.quantity} ${dishShortName(item.dish)}`),
    ...cart.sauceItems.map((s) => `${s.quantity} ${s.sauce.name}`),
  ];
  return (
    <section aria-label="Tu último pedido" className="bg-white border-b border-line">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="min-w-0">
          <h2 className="font-sans text-base font-bold">Tu último pedido</h2>
          <p className="text-sm text-muted line-clamp-2">{products.join(', ')}</p>
          {cart.incomplete && <p className="text-sm text-muted">Algunos productos ya no están disponibles.</p>}
        </div>
        <div className="flex items-center gap-4 shrink-0">
          <button type="button" onClick={onRepeat} className={`${primaryButton} flex-1 sm:flex-none`}>Repetir pedido</button>
          <button type="button" onClick={onForget} className="min-h-11 text-sm font-semibold underline underline-offset-4 cursor-pointer">
            No mostrar
          </button>
        </div>
      </div>
    </section>
  );
}
