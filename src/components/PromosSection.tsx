import React, { useState } from 'react';
import { ArrowRight, Edit2, Plus, Trash2, Tag, Upload, X, Check } from 'lucide-react';
import { useCustomization, DEFAULT_PROMO_CARDS, DEFAULT_SECTION_HEADERS } from '../context/CustomizationContext';
import { PromoCardItem } from '../types/restaurant';

interface PromosSectionProps {
  onApplyCoupon: (code: string) => void;
  onSelectPack: (packId: string) => void;
  onOpenAdminPromos?: () => void;
}

export default function PromosSection({ onApplyCoupon, onSelectPack, onOpenAdminPromos }: PromosSectionProps) {
  const {
    state,
    liveEditMode,
    savePromoCard,
    addPromoCard,
    deletePromoCard,
    updateSectionHeader,
  } = useCustomization();

  const [editingPromo, setEditingPromo] = useState<PromoCardItem | null>(null);
  const [isEditingHeader, setIsEditingHeader] = useState(false);

  const sectionHeader = state.sectionHeaders?.promos || DEFAULT_SECTION_HEADERS.promos;
  const promos = (state.promoCards && state.promoCards.length > 0 ? state.promoCards : DEFAULT_PROMO_CARDS).filter(
    (p) => p.enabled !== false
  );
  const activeCoupons = (state.coupons || []).filter((c) => c.active);

  const handleCreateNewPromo = () => {
    const newPromo: Omit<PromoCardItem, 'id'> = {
      badge: 'Nueva Promoción',
      discountBadge: '-20% DTO',
      title: 'Promoción Especial SATUCO',
      description: 'Describe aquí el beneficio, descuento o paquete promocional para tus clientes.',
      codeOrPrice: 'SATUCO20',
      originalPriceText: '',
      ctaText: 'Aprovechar Promo',
      actionType: 'coupon',
      actionTarget: state.restaurantInfo.couponCode || 'SATUCO10',
      styleVariant: 'white',
      enabled: true,
    };
    addPromoCard(newPromo);
  };

  return (
    <section id="promos" className="py-12 sm:py-16 lg:py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6 sm:mb-10">
        <div className="flex-1">
          <span
            style={{ color: state.theme.accentGoldColor }}
            className="text-[10px] font-bold uppercase tracking-[0.25em] block mb-1"
          >
            {sectionHeader.badge}
          </span>
          <h2
            style={{ color: state.theme.textHeadingColor }}
            className="text-2xl sm:text-3xl lg:text-4xl font-serif font-normal"
          >
            {sectionHeader.title}
          </h2>
          {sectionHeader.description && (
            <p className="text-xs text-[#6b5844] mt-1 max-w-2xl">{sectionHeader.description}</p>
          )}
        </div>

        {/* Direct Edit / Add Promo Controls */}
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {(liveEditMode || isEditingHeader) && (
            <button
              type="button"
              onClick={() => setIsEditingHeader(!isEditingHeader)}
              className="px-3 py-1.5 rounded-xl bg-amber-100 text-amber-950 border border-amber-300 text-xs font-serif font-bold flex items-center gap-1.5 cursor-pointer"
            >
              <Edit2 className="w-3.5 h-3.5" />
              <span>{isEditingHeader ? 'Cerrar Edición Título' : 'Editar Título'}</span>
            </button>
          )}

          <button
            type="button"
            onClick={handleCreateNewPromo}
            className="px-3.5 py-1.5 rounded-xl bg-white hover:bg-[#faf7f2] text-[#543d2b] border border-[#ded2be] text-xs font-serif font-bold flex items-center gap-1.5 cursor-pointer shadow-2xs"
          >
            <Plus className="w-3.5 h-3.5 text-[#8c6f50]" />
            <span>+ Añadir Promo</span>
          </button>

          {onOpenAdminPromos && (
            <button
              type="button"
              onClick={onOpenAdminPromos}
              style={{ backgroundColor: state.theme.primaryColor }}
              className="px-3.5 py-1.5 rounded-xl text-white text-xs font-serif font-bold flex items-center gap-1.5 cursor-pointer shadow-xs"
            >
              <Tag className="w-3.5 h-3.5 text-amber-200" />
              <span>Editar Promos, Cupones & %</span>
            </button>
          )}
        </div>
      </div>

      {/* Inline Header Editor */}
      {isEditingHeader && (
        <div className="mb-6 p-4 rounded-2xl bg-amber-50/90 border border-amber-300 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <div>
            <label className="block font-serif font-bold text-[#543d2b] mb-1">Insignia Superior:</label>
            <input
              type="text"
              value={sectionHeader.badge}
              onChange={(e) => updateSectionHeader('promos', { badge: e.target.value })}
              className="w-full px-3 py-1.5 rounded-lg bg-white border border-[#ded2be]"
            />
          </div>
          <div>
            <label className="block font-serif font-bold text-[#543d2b] mb-1">Título de la Sección:</label>
            <input
              type="text"
              value={sectionHeader.title}
              onChange={(e) => updateSectionHeader('promos', { title: e.target.value })}
              className="w-full px-3 py-1.5 rounded-lg bg-white border border-[#ded2be]"
            />
          </div>
          <div>
            <label className="block font-serif font-bold text-[#543d2b] mb-1">Descripción:</label>
            <input
              type="text"
              value={sectionHeader.description}
              onChange={(e) => updateSectionHeader('promos', { description: e.target.value })}
              className="w-full px-3 py-1.5 rounded-lg bg-white border border-[#ded2be]"
            />
          </div>
        </div>
      )}

      {/* Active Coupons Strip */}
      {activeCoupons.length > 0 && (
        <div className="mb-6 p-3.5 rounded-2xl bg-[#faf7f2] border border-[#ded2be] flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs font-serif text-[#543d2b]">
            <Tag className="w-4 h-4 text-[#8c6f50]" />
            <span className="font-bold">Cupones de Descuento Activos (Haz clic para aplicar en tu carrito):</span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {activeCoupons.map((coup) => (
              <button
                key={coup.id}
                type="button"
                onClick={() => onApplyCoupon(coup.code)}
                className="px-3 py-1.5 rounded-xl bg-white hover:bg-amber-50 border border-[#ded2be] text-xs font-mono font-bold text-[#543d2b] flex items-center gap-2 shadow-2xs cursor-pointer transition-transform hover:scale-102"
                title={coup.description}
              >
                <span className="text-[#8c6f50]">{coup.code}</span>
                <span className="px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-900 font-serif text-[10px]">
                  -{coup.discountPercent}%
                </span>
                {coup.minOrderAmount > 0 && (
                  <span className="text-[10px] font-sans text-[#7a6a58] font-normal">
                    (&gt;${coup.minOrderAmount})
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Promo Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 lg:gap-6">
        {promos.map((promo) => {
          const isPrimary = promo.styleVariant === 'primary';
          const isCream = promo.styleVariant === 'cream';

          return (
            <div
              key={promo.id}
              style={isPrimary ? { backgroundColor: state.theme.primaryColor } : undefined}
              className={`p-5 sm:p-7 rounded-3xl flex flex-col justify-between shadow-xl transition-all duration-300 min-h-[280px] relative group ${
                isPrimary
                  ? 'text-[#fbf9f5] border border-black/10'
                  : isCream
                  ? 'bg-gradient-to-br from-[#fbf9f5] to-[#f5efe6] border border-[#ded2be] text-[#543d2b]'
                  : 'bg-white text-[#543d2b] border border-[#ded2be]'
              }`}
            >
              {/* Quick Edit & Delete Overlay Buttons */}
              <div
                className={`absolute top-3 right-3 z-10 flex items-center gap-1 transition-opacity ${
                  liveEditMode ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
                }`}
              >
                <button
                  type="button"
                  onClick={() => setEditingPromo({ ...promo })}
                  className="px-2.5 py-1 rounded-lg bg-stone-900/85 text-white text-[10px] font-serif font-bold flex items-center gap-1 cursor-pointer shadow-md"
                  title="Editar esta promoción"
                >
                  <Edit2 className="w-3 h-3 text-amber-300" />
                  <span>Editar</span>
                </button>
                {promos.length > 1 && (
                  <button
                    type="button"
                    onClick={() => deletePromoCard(promo.id)}
                    className="p-1 rounded-lg bg-rose-600/90 text-white cursor-pointer shadow-md"
                    title="Eliminar promoción"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                )}
              </div>

              <div>
                {promo.image && (
                  <img
                    src={promo.image}
                    alt={promo.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-36 object-cover rounded-2xl mb-4 border border-black/10"
                  />
                )}

                <div className="flex items-center justify-between text-xs font-serif mb-3 sm:mb-4">
                  <span
                    className={`px-3 py-1 rounded-full uppercase tracking-wider text-[10px] ${
                      isPrimary
                        ? 'bg-white/20 text-[#fbf9f5] border border-white/25'
                        : isCream
                        ? 'bg-[#e2ebd8] text-[#3b694a]'
                        : 'bg-[#f2ebd9] text-[#543d2b] border border-[#ded2be]'
                    }`}
                  >
                    {promo.badge}
                  </span>
                  <span
                    style={!isPrimary ? { color: state.theme.primaryColor } : undefined}
                    className={`font-serif font-bold ${isPrimary ? 'text-[#fbf9f5]' : ''}`}
                  >
                    {promo.discountBadge}
                  </span>
                </div>

                <h3
                  style={!isPrimary ? { color: state.theme.textHeadingColor } : undefined}
                  className={`text-xl sm:text-2xl font-serif font-normal mb-2 ${isPrimary ? 'text-white' : ''}`}
                >
                  {promo.title}
                </h3>

                <p
                  className={`text-xs leading-relaxed mb-4 sm:mb-6 font-sans ${
                    isPrimary ? 'text-[#f2e6d6]' : 'text-[#6b5844]'
                  }`}
                >
                  {promo.description}
                </p>
              </div>

              <div
                className={`flex flex-wrap items-center justify-between gap-2.5 pt-4 border-t ${
                  isPrimary ? 'border-white/20' : 'border-[#f0e7d8]'
                }`}
              >
                <div className="flex items-baseline gap-1.5 shrink-0">
                  {promo.actionType === 'coupon' ? (
                    <span
                      className={`text-xs sm:text-sm font-mono tracking-widest px-3 py-1.5 rounded-lg border ${
                        isPrimary
                          ? 'bg-white/20 text-white border-white/30'
                          : 'bg-[#faf7f2] text-[#543d2b] border-[#ded2be]'
                      }`}
                    >
                      {promo.codeOrPrice}
                    </span>
                  ) : (
                    <>
                      <span
                        style={!isPrimary ? { color: state.theme.textHeadingColor } : undefined}
                        className={`text-lg sm:text-xl font-serif ${isPrimary ? 'text-white' : ''}`}
                      >
                        {promo.codeOrPrice}
                      </span>
                      {promo.originalPriceText && (
                        <span className={`text-xs line-through ${isPrimary ? 'text-white/60' : 'text-[#a89988]'}`}>
                          {promo.originalPriceText}
                        </span>
                      )}
                    </>
                  )}
                </div>

                {promo.actionType === 'coupon' ? (
                  <button
                    type="button"
                    onClick={() => onApplyCoupon(promo.actionTarget || promo.codeOrPrice)}
                    style={
                      isPrimary
                        ? { color: state.theme.textHeadingColor }
                        : { backgroundColor: state.theme.primaryColor }
                    }
                    className={`px-4 py-2 rounded-full text-xs font-serif font-bold uppercase tracking-wider transition-all cursor-pointer hover:scale-105 shrink-0 ${
                      isPrimary ? 'bg-[#fbf9f5] hover:bg-white' : 'text-white'
                    }`}
                  >
                    {promo.ctaText}
                  </button>
                ) : promo.actionType === 'pack' ? (
                  <button
                    type="button"
                    onClick={() => onSelectPack(promo.actionTarget || 'pack-12')}
                    style={
                      isPrimary
                        ? { color: state.theme.textHeadingColor }
                        : { backgroundColor: state.theme.primaryColor }
                    }
                    className={`px-3.5 sm:px-4 py-2 rounded-full text-[11px] sm:text-xs font-serif uppercase tracking-wider transition-all cursor-pointer flex items-center gap-1.5 hover:scale-105 shrink-0 whitespace-nowrap ml-auto ${
                      isPrimary ? 'bg-[#fbf9f5] hover:bg-white font-bold' : 'text-white'
                    }`}
                  >
                    <span>{promo.ctaText}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                ) : (
                  <a
                    href={promo.actionTarget || '#catalogo'}
                    style={
                      isPrimary
                        ? { color: state.theme.textHeadingColor }
                        : { backgroundColor: state.theme.primaryColor }
                    }
                    className={`px-4 py-2 rounded-full text-xs font-serif uppercase tracking-wider transition-all hover:scale-105 shrink-0 ${
                      isPrimary ? 'bg-[#fbf9f5] hover:bg-white font-bold' : 'text-white'
                    }`}
                  >
                    {promo.ctaText}
                  </a>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Inline Modal to Edit a Promo Card */}
      {editingPromo && (
        <div
          data-lenis-prevent="true"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/70 backdrop-blur-xs"
          onClick={() => setEditingPromo(null)}
        >
          <div
            data-lenis-prevent="true"
            className="w-full max-w-lg bg-white border border-[#ded2be] rounded-3xl p-6 shadow-2xl space-y-4 text-xs"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#f0e7d8] pb-3">
              <h4 className="font-serif font-bold text-lg text-[#543d2b]">
                Editar Tarjeta Promocional
              </h4>
              <button
                type="button"
                onClick={() => setEditingPromo(null)}
                className="p-1.5 rounded-full text-[#7a6a58] hover:text-[#543d2b] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-serif font-bold text-[#543d2b] mb-1">Insignia Izquierda:</label>
                <input
                  type="text"
                  value={editingPromo.badge}
                  onChange={(e) => setEditingPromo({ ...editingPromo, badge: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-[#faf7f2] border border-[#ded2be]"
                />
              </div>
              <div>
                <label className="block font-serif font-bold text-[#543d2b] mb-1">% o Etiqueta Derecha:</label>
                <input
                  type="text"
                  placeholder="Ej: -20% DTO"
                  value={editingPromo.discountBadge}
                  onChange={(e) => setEditingPromo({ ...editingPromo, discountBadge: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-[#faf7f2] border border-[#ded2be]"
                />
              </div>
            </div>

            <div>
              <label className="block font-serif font-bold text-[#543d2b] mb-1">Título de la Promoción:</label>
              <input
                type="text"
                value={editingPromo.title}
                onChange={(e) => setEditingPromo({ ...editingPromo, title: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-[#faf7f2] border border-[#ded2be]"
              />
            </div>

            <div>
              <label className="block font-serif font-bold text-[#543d2b] mb-1">Descripción:</label>
              <textarea
                rows={2}
                value={editingPromo.description}
                onChange={(e) => setEditingPromo({ ...editingPromo, description: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-[#faf7f2] border border-[#ded2be]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block font-serif font-bold text-[#543d2b] mb-1">Precio o Código:</label>
                <input
                  type="text"
                  value={editingPromo.codeOrPrice}
                  onChange={(e) => setEditingPromo({ ...editingPromo, codeOrPrice: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-[#faf7f2] border border-[#ded2be]"
                />
              </div>
              <div>
                <label className="block font-serif font-bold text-[#543d2b] mb-1">Precio Tachado (Opc.):</label>
                <input
                  type="text"
                  placeholder="Ej: $62.00"
                  value={editingPromo.originalPriceText || ''}
                  onChange={(e) => setEditingPromo({ ...editingPromo, originalPriceText: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-[#faf7f2] border border-[#ded2be]"
                />
              </div>
              <div>
                <label className="block font-serif font-bold text-[#543d2b] mb-1">Texto del Botón:</label>
                <input
                  type="text"
                  value={editingPromo.ctaText}
                  onChange={(e) => setEditingPromo({ ...editingPromo, ctaText: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-[#faf7f2] border border-[#ded2be]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block font-serif font-bold text-[#543d2b] mb-1">Tipo de Acción:</label>
                <select
                  value={editingPromo.actionType}
                  onChange={(e) => setEditingPromo({ ...editingPromo, actionType: e.target.value as any })}
                  className="w-full px-3 py-2 rounded-xl bg-[#faf7f2] border border-[#ded2be]"
                >
                  <option value="coupon">Activar Cupón</option>
                  <option value="pack">Abrir Cofre / Pack</option>
                  <option value="link">Ir a Sección / Link</option>
                </select>
              </div>
              <div>
                <label className="block font-serif font-bold text-[#543d2b] mb-1">Código / Destino:</label>
                <input
                  type="text"
                  value={editingPromo.actionTarget}
                  onChange={(e) => setEditingPromo({ ...editingPromo, actionTarget: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-[#faf7f2] border border-[#ded2be]"
                />
              </div>
              <div>
                <label className="block font-serif font-bold text-[#543d2b] mb-1">Estilo de Tarjeta:</label>
                <select
                  value={editingPromo.styleVariant}
                  onChange={(e) => setEditingPromo({ ...editingPromo, styleVariant: e.target.value as any })}
                  className="w-full px-3 py-2 rounded-xl bg-[#faf7f2] border border-[#ded2be]"
                >
                  <option value="primary">Color Principal</option>
                  <option value="white">Blanco Elegante</option>
                  <option value="cream">Crema Satinado</option>
                </select>
              </div>
            </div>

            <div className="flex items-center justify-between p-3 rounded-xl bg-[#faf7f2] border border-[#ded2be]">
              <span className="font-serif font-bold text-[#543d2b]">Fotografía Opcional en la Tarjeta:</span>
              <div className="flex items-center gap-2">
                <label
                  style={{ backgroundColor: state.theme.primaryColor }}
                  className="px-3 py-1.5 rounded-lg text-white font-serif font-bold cursor-pointer flex items-center gap-1.5"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>{editingPromo.image ? 'Cambiar Foto' : 'Subir Foto'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      const reader = new FileReader();
                      reader.onload = () => {
                        if (typeof reader.result === 'string') {
                          setEditingPromo({ ...editingPromo, image: reader.result });
                        }
                      };
                      reader.readAsDataURL(file);
                    }}
                    className="hidden"
                  />
                </label>
                {editingPromo.image && (
                  <button
                    type="button"
                    onClick={() => setEditingPromo({ ...editingPromo, image: undefined })}
                    className="px-2 py-1.5 rounded-lg bg-rose-100 text-rose-800 font-bold cursor-pointer"
                  >
                    Quitar
                  </button>
                )}
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-[#f0e7d8]">
              <button
                type="button"
                onClick={() => setEditingPromo(null)}
                className="px-4 py-2 rounded-xl text-[#7a6a58] font-serif cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={() => {
                  savePromoCard(editingPromo);
                  setEditingPromo(null);
                }}
                style={{ backgroundColor: state.theme.primaryColor }}
                className="px-5 py-2 rounded-xl text-white font-serif font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <Check className="w-4 h-4" />
                <span>Guardar Cambios</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

