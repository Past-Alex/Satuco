import { CheckCircle2, ShoppingBag, X } from 'lucide-react';

interface ToastProps {
  message: string | null;
  onClose: () => void;
  onViewCart?: () => void;
}

export default function Toast({ message, onClose, onViewCart }: ToastProps) {
  if (!message) return null;

  return (
    <div className="fixed bottom-6 right-6 z-50 animate-in slide-in-from-bottom-5 duration-300">
      <div className="flex items-center gap-3 px-5 py-3.5 bg-[#7A6A55] border border-[#785c40] text-white rounded-2xl shadow-2xl shadow-[#2A2118]/30">
        <div className="p-1 rounded-full bg-white/20 text-white">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
        </div>
        <span className="text-xs font-serif text-[#FFFBF0] tracking-wide">{message}</span>

        {onViewCart && (
          <button
            onClick={onViewCart}
            className="ml-2 px-3 py-1 text-[11px] font-serif uppercase tracking-wider bg-white hover:bg-[#FFFBF0] text-[#2A2118] font-bold rounded-lg transition-all cursor-pointer whitespace-nowrap flex items-center gap-1 shadow-xs hover:scale-105"
          >
            <ShoppingBag className="w-3 h-3 text-[#2A2118]" />
            <span>Ver Cofre</span>
          </button>
        )}

        <button
          onClick={onClose}
          className="p-1 text-[#FFF4D1] hover:text-white ml-1 transition-colors"
          aria-label="Cerrar notificación"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
