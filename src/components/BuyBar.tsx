import { ShoppingBag } from 'lucide-react';

interface BuyBarProps {
  count: number;
  subtotal: number;
  /** What is left for free delivery; 0 once reached */
  missingForFreeDelivery: number;
  /** The editor bar already takes the bottom of the screen */
  aboveEditor: boolean;
  onOpenCart: () => void;
}

/** Way to the cart from anywhere: a full bar on phones, a button on larger screens. */
export default function BuyBar({ count, subtotal, missingForFreeDelivery, aboveEditor, onOpenCart }: BuyBarProps) {
  const amount = `$${subtotal.toFixed(2)}`;
  return (
    <>
      {!aboveEditor && (
        <div
          className="cart-shortcut mobile-cart sm:hidden fixed inset-x-0 bottom-0 z-40 bg-white border-t border-line px-3 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] flex items-center justify-between gap-2"
        >
          <p role="status" className="min-w-0">
            <span className="block text-sm min-[360px]:text-base font-bold tabular-nums">
              {count} {count === 1 ? 'producto' : 'productos'} · {amount}
            </span>
            <span className="block text-xs min-[360px]:text-sm text-muted">
              {missingForFreeDelivery > 0 ? `Faltan $${missingForFreeDelivery.toFixed(2)} para envío gratis` : 'Tienes envío gratis'}
            </span>
          </p>
          <button
            type="button"
            onClick={onOpenCart}
            className="shrink-0 h-12 px-3 min-[360px]:px-5 rounded-full bg-brand hover:bg-brand-hover text-ink text-base font-bold cursor-pointer transition-colors"
          >
            Ver carrito
          </button>
        </div>
      )}
      <div
        className={`cart-shortcut fixed right-4 sm:right-6 z-40 ${aboveEditor ? 'bottom-28' : 'hidden sm:block bottom-5'}`}
      >
        <button
          type="button"
          onClick={onOpenCart}
          className="h-14 px-6 rounded-full bg-ink hover:bg-black text-white text-base font-bold shadow-xl flex items-center gap-3 cursor-pointer transition-colors"
        >
          <ShoppingBag className="w-5 h-5" />
          Ver carrito
          <span className="tabular-nums">{amount}</span>
        </button>
      </div>
    </>
  );
}
