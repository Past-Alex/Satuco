import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Heart, ShoppingBag, Trash2, ArrowRight } from 'lucide-react';
import { Dish } from '../types/restaurant';
import { useCustomization } from '../context/CustomizationContext';
import ProductVisual from './ProductVisual';

interface WishlistModalProps {
  isOpen: boolean;
  onClose: () => void;
  wishlistIds: string[];
  onToggleWishlist: (dishId: string) => void;
  onAddToCart: (dish: Dish) => void;
  onAddAllToCart: (dishes: Dish[]) => void;
  onSelectDish: (dish: Dish) => void;
}

export default function WishlistModal({
  isOpen,
  onClose,
  wishlistIds,
  onToggleWishlist,
  onAddToCart,
  onAddAllToCart,
  onSelectDish,
}: WishlistModalProps) {
  const { state } = useCustomization();

  if (!isOpen) return null;

  const wishlistDishes = state.dishes.filter((dish) => wishlistIds.includes(dish.id));

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/60 backdrop-blur-xs">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 15 }}
          className="relative w-full max-w-2xl bg-[#faf7f2] rounded-3xl shadow-2xl border border-[#ded2be] overflow-hidden flex flex-col max-h-[88vh]"
        >
          {/* Header */}
          <div className="p-5 sm:p-6 border-b border-[#ded2be] flex items-center justify-between bg-white/70">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-rose-50 text-rose-500 border border-rose-200 flex items-center justify-center shadow-xs">
                <Heart className="w-5 h-5 fill-rose-500" />
              </div>
              <div>
                <h3 className="font-serif text-xl sm:text-2xl font-bold text-[#543d2b] flex items-center gap-2">
                  <span>Mis Favoritos Guardados</span>
                  <span className="text-xs bg-[#f2ebd9] text-[#8c6f50] font-sans px-2.5 py-0.5 rounded-full font-bold">
                    {wishlistDishes.length} {wishlistDishes.length === 1 ? 'producto' : 'productos'}
                  </span>
                </h3>
                <p className="text-xs text-[#8c6f50]">
                  Tus creaciones gastronómicas preferidas listas para añadir a la comanda.
                </p>
              </div>
            </div>

            <button
              onClick={onClose}
              className="p-2 rounded-full hover:bg-[#ede4d5] text-[#8c6f50] transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Body */}
          <div className="p-4 sm:p-6 overflow-y-auto space-y-3 flex-1">
            {wishlistDishes.length === 0 ? (
              <div className="py-12 text-center space-y-4">
                <div className="w-16 h-16 mx-auto rounded-full bg-[#f2ebd9] flex items-center justify-center text-[#8c6f50]">
                  <Heart className="w-8 h-8 text-[#8c6f50]/40" />
                </div>
                <div>
                  <h4 className="font-serif text-lg font-bold text-[#543d2b]">Aún no tienes favoritos</h4>
                  <p className="text-xs text-[#8c6f50] max-w-sm mx-auto mt-1">
                    Explora nuestra tienda y haz clic en el corazón de cualquier empanada para guardarla aquí.
                  </p>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {wishlistDishes.map((dish) => (
                  <div
                    key={dish.id}
                    className="p-3.5 bg-white rounded-2xl border border-[#ded2be] hover:border-[#8c6f50]/50 transition-all flex flex-col justify-between group shadow-2xs"
                  >
                    <div className="flex items-start gap-3">
                      <ProductVisual
                        item={dish}
                        kind="dish"
                        compact
                        className="w-16 h-14 rounded-xl border border-[#ded2be] shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <span className="text-[10px] uppercase font-bold text-[#8c6f50] tracking-wider block truncate">
                          {dish.highlightTag || dish.category}
                        </span>
                        <h4
                          onClick={() => onSelectDish(dish)}
                          className="font-serif text-sm font-bold text-[#543d2b] truncate group-hover:text-[#8c6f50] cursor-pointer transition-colors"
                        >
                          {dish.name}
                        </h4>
                        <div className="text-xs font-serif font-bold text-[#543d2b] mt-1">
                          ${dish.price.toFixed(2)} USD
                        </div>
                      </div>
                      <button
                        onClick={() => onToggleWishlist(dish.id)}
                        title="Quitar de favoritos"
                        className="text-rose-400 hover:text-rose-600 p-1 rounded-full transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="mt-3 pt-2.5 border-t border-[#f2ebd9] flex items-center gap-2">
                      <button
                        onClick={() => onSelectDish(dish)}
                        className="text-[11px] text-[#8c6f50] hover:underline font-serif"
                      >
                        Ver Ficha
                      </button>
                      <button
                        onClick={() => onAddToCart(dish)}
                        style={{ backgroundColor: state.theme.primaryColor }}
                        className="ml-auto px-3 py-1.5 rounded-full text-white text-xs font-serif font-bold flex items-center gap-1.5 hover:opacity-90 transition-opacity cursor-pointer shadow-xs"
                      >
                        <ShoppingBag className="w-3.5 h-3.5" />
                        <span>Añadir</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Footer */}
          {wishlistDishes.length > 0 && (
            <div className="p-4 sm:p-5 border-t border-[#ded2be] bg-white/70 flex flex-wrap items-center justify-between gap-3">
              <button
                onClick={onClose}
                className="text-xs text-[#8c6f50] hover:text-[#543d2b] font-serif font-bold"
              >
                Seguir comprando
              </button>
              <button
                onClick={() => {
                  onAddAllToCart(wishlistDishes);
                  onClose();
                }}
                style={{ backgroundColor: state.theme.primaryColor }}
                className="px-5 py-2.5 rounded-full text-white text-xs font-serif font-bold flex items-center gap-2 shadow-sm hover:scale-102 transition-all cursor-pointer"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>Añadir Todos a la Cesta ({wishlistDishes.length})</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
