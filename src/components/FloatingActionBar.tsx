import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, ShoppingBag, ArrowRight, BookOpen, CreditCard } from 'lucide-react';
import { useCustomization } from '../context/CustomizationContext';

interface FloatingActionBarProps {
  cartCount: number;
  onOpenCart: () => void;
  onOpenBoxBuilder: () => void;
  onOpenCatalog?: () => void;
  onOpenPaymentGateway?: () => void;
}

export default function FloatingActionBar({
  cartCount,
  onOpenCart,
  onOpenBoxBuilder,
  onOpenCatalog,
  onOpenPaymentGateway,
}: FloatingActionBarProps) {
  const { state } = useCustomization();
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsVisible(window.scrollY > 400);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ opacity: 0, y: 50, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 50, scale: 0.95 }}
          transition={{ duration: 0.3, ease: 'easeOut' }}
          className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40 px-3 pointer-events-none max-w-full"
        >
          <div 
            style={{ backgroundColor: state.theme.primaryColor }}
            className="pointer-events-auto backdrop-blur-xl border border-black/15 text-white rounded-full p-2 pl-3 sm:pl-4 flex items-center gap-2 sm:gap-3 shadow-2xl transition-colors duration-300"
          >
            {/* Quick Catalog Button */}
            {onOpenCatalog && (
              <button
                onClick={onOpenCatalog}
                className="px-3 py-1.5 rounded-full bg-white/20 hover:bg-white/30 text-white text-xs font-serif transition-all cursor-pointer flex items-center gap-1.5"
                title="Abrir Catálogo"
              >
                <BookOpen className="w-3.5 h-3.5 text-white" />
                <span className="hidden sm:inline font-bold">Catálogo</span>
              </button>
            )}

            {/* Quick Payment Gateway Button */}
            {onOpenPaymentGateway && (
              <button
                onClick={onOpenPaymentGateway}
                className="px-3 py-1.5 rounded-full bg-emerald-500/90 hover:bg-emerald-600 text-white text-xs font-serif font-bold transition-all cursor-pointer flex items-center gap-1.5 shadow-xs"
                title="Pasarela de Pagos Segura"
              >
                <CreditCard className="w-3.5 h-3.5 text-white" />
                <span className="hidden sm:inline">Pasarela</span>
              </button>
            )}

            {/* Box Builder CTA */}
            <button
              onClick={onOpenBoxBuilder}
              style={{ color: state.theme.textHeadingColor }}
              className="px-3.5 sm:px-4 py-1.5 sm:py-2 rounded-full bg-white hover:bg-[#faf7f2] text-xs font-serif font-bold uppercase tracking-wider shadow-sm transition-all cursor-pointer flex items-center gap-1.5 hover:scale-105"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#8c6f50]" />
              <span className="hidden xs:inline">Diseñar Cofre</span>
              <span className="xs:hidden">Cofres</span>
              <ArrowRight className="w-3 h-3" />
            </button>

            {/* Cart Button */}
            <button
              onClick={onOpenCart}
              className="px-3 py-1.5 rounded-full bg-white/20 hover:bg-white/30 text-white text-xs font-serif transition-colors cursor-pointer flex items-center gap-1.5 shrink-0"
              title="Ver Cofre de Degustación"
            >
              <ShoppingBag className="w-3.5 h-3.5 text-white" />
              <span 
                style={{ color: state.theme.textHeadingColor }}
                className="bg-white text-[10px] font-bold px-1.5 py-0.5 rounded-full"
              >
                {cartCount}
              </span>
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
