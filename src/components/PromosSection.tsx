import { FormEvent, useState } from 'react';
import { useCustomization } from '../context/CustomizationContext';
import { PromoCardItem } from '../types/restaurant';
import { changeById, safeLink } from '../utils/config';
import Photo from './Photo';
import { EditableText, LinkField, PhotoButton, RemoveButton } from './edit';
import { Dialog, Section, fieldClass, labelClass, outlineButton, primaryButton } from './ui';

interface PromosSectionProps {
  onApplyCoupon: (code: string) => void;
  onSelectPack: (packId: string) => void;
}

const CARD_STYLES: Record<PromoCardItem['styleVariant'], string> = {
  primary: 'bg-brand border-brand',
  white: 'bg-white border-line',
  cream: 'bg-mist border-line',
};

const NEW_PROMO: Omit<PromoCardItem, 'id'> = {
  badge: '',
  discountBadge: '',
  title: '',
  description: '',
  codeOrPrice: '',
  ctaText: 'Ver la carta',
  actionType: 'link',
  actionTarget: '#sabores',
  styleVariant: 'white',
  enabled: true,
};

export default function PromosSection({ onApplyCoupon, onSelectPack }: PromosSectionProps) {
  const { state, editing: pageEditing, edit } = useCustomization();
  const [editing, setEditing] = useState<Omit<PromoCardItem, 'id'> & { id?: string } | null>(null);

  const promos = state.promoCards.filter((p) => p.enabled !== false);
  const coupons = (state.coupons ?? []).filter((c) => c.active);
  const change = (data: Partial<PromoCardItem>) => setEditing((prev) => prev && { ...prev, ...data });

  const handleSave = (e: FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    const { id } = editing;
    edit((config) => ({
      promoCards: id ? changeById(config.promoCards, id, editing) : [...config.promoCards, { ...editing, id: 'promo-' + Date.now() }],
    }));
    setEditing(null);
  };

  const button = (promo: PromoCardItem) => {
    const className = promo.styleVariant === 'primary' ? outlineButton : primaryButton;
    if (promo.actionType === 'link') {
      return <a href={safeLink(promo.actionTarget)} className={className}>{promo.ctaText}</a>;
    }
    return (
      <button
        type="button"
        onClick={() =>
          promo.actionType === 'coupon' ? onApplyCoupon(promo.actionTarget || promo.codeOrPrice) : onSelectPack(promo.actionTarget)
        }
        className={className}
      >
        {promo.ctaText}
      </button>
    );
  };

  if (promos.length === 0 && coupons.length === 0 && !pageEditing) return null;

  return (
    <Section
      id="promos"
      copyKey="promos"
      action={
        pageEditing && (
          <button type="button" onClick={() => setEditing(NEW_PROMO)} className={outlineButton}>Agregar promoción</button>
        )
      }
    >
      {coupons.length > 0 && (
        <ul aria-label="Cupones" className="mb-5 flex flex-wrap gap-2">
          {coupons.map((coupon) => (
            <li key={coupon.id}>
              <button
                type="button"
                onClick={() => onApplyCoupon(coupon.code)}
                className="min-h-11 px-4 py-2 rounded-full border border-dashed border-ink bg-white hover:bg-mist text-sm cursor-pointer"
              >
                <strong>{coupon.code}</strong> · {coupon.discountPercent}% de descuento
                {coupon.minOrderAmount > 0 && ` desde $${coupon.minOrderAmount}`}
              </button>
            </li>
          ))}
        </ul>
      )}

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {promos.map((promo) => (
          <article key={promo.id} className={`rounded-2xl border overflow-hidden flex flex-col ${CARD_STYLES[promo.styleVariant] ?? CARD_STYLES.white}`}>
            {promo.image && <Photo src={promo.image} alt="" className="w-full aspect-[16/9] object-cover" />}
            <div className="p-5 sm:p-6 flex flex-col flex-1">
              {(promo.badge || promo.discountBadge) && (
                <p className="mb-2 text-sm font-semibold">{[promo.badge, promo.discountBadge].filter(Boolean).join(' · ')}</p>
              )}
              <h3 className="font-sans text-xl font-bold leading-snug">
                <EditableText label="Título" maxLength={80} value={promo.title} onChange={(title) => edit((config) => ({ promoCards: changeById(config.promoCards, promo.id, { title }) }))} />
              </h3>
              <p className="mt-2 mb-5 text-base leading-relaxed">
                <EditableText label="Texto" maxLength={300} value={promo.description} onChange={(description) => edit((config) => ({ promoCards: changeById(config.promoCards, promo.id, { description }) }))} />
              </p>
              <div className="mt-auto flex flex-wrap items-center justify-between gap-3">
                <p className="text-lg font-bold">
                  {promo.codeOrPrice}
                  {promo.originalPriceText && <s className="ml-2 text-sm font-normal">{promo.originalPriceText}</s>}
                </p>
                {button(promo)}
              </div>
              {pageEditing && (
                <div className="mt-4 pt-3 border-t border-ink/20 flex gap-5 text-sm font-semibold">
                  <button type="button" onClick={() => setEditing(promo)} className="py-2 underline underline-offset-4 cursor-pointer">Editar</button>
                  <RemoveButton
                    name={promo.title}
                    onClick={() => edit((config) => ({ promoCards: config.promoCards.filter((p) => p.id !== promo.id) }))}
                  />
                </div>
              )}
            </div>
          </article>
        ))}
      </div>

      {editing && (
        <Dialog title={editing.id ? 'Editar promoción' : 'Agregar promoción'} onClose={() => setEditing(null)} keepOnOutsideClick>
          <form onSubmit={handleSave} className="space-y-4">
            <label className={labelClass}>
              Título
              <input required maxLength={80} value={editing.title} onChange={(e) => change({ title: e.target.value })} className={fieldClass} />
            </label>
            <label className={labelClass}>
              Texto
              <textarea rows={3} maxLength={300} value={editing.description} onChange={(e) => change({ description: e.target.value })} className={`${fieldClass} h-auto py-3`} />
            </label>
            <div className="grid sm:grid-cols-2 gap-4">
              <label className={labelClass}>
                Etiqueta
                <input maxLength={40} placeholder="Ej: Solo esta semana" value={editing.badge} onChange={(e) => change({ badge: e.target.value })} className={fieldClass} />
              </label>
              <label className={labelClass}>
                Descuento
                <input maxLength={30} placeholder="Ej: -20%" value={editing.discountBadge} onChange={(e) => change({ discountBadge: e.target.value })} className={fieldClass} />
              </label>
              <label className={labelClass}>
                Precio o código
                <input maxLength={40} value={editing.codeOrPrice} onChange={(e) => change({ codeOrPrice: e.target.value })} className={fieldClass} />
              </label>
              <label className={labelClass}>
                Precio anterior
                <input maxLength={20} value={editing.originalPriceText ?? ''} onChange={(e) => change({ originalPriceText: e.target.value })} className={fieldClass} />
              </label>
              <label className={labelClass}>
                Texto del botón
                <input required maxLength={40} value={editing.ctaText} onChange={(e) => change({ ctaText: e.target.value })} className={fieldClass} />
              </label>
              <label className={labelClass}>
                Al tocar el botón
                <select
                  value={editing.actionType}
                  onChange={(e) => {
                    const actionType = e.target.value as PromoCardItem['actionType'];
                    const actionTarget =
                      actionType === 'coupon' ? coupons[0]?.code ?? '' : actionType === 'pack' ? state.packs[0]?.id ?? '' : '#sabores';
                    change({ actionType, actionTarget });
                  }}
                  className={fieldClass}
                >
                  <option value="link">Ir a una sección o página</option>
                  <option value="coupon">Usar un cupón</option>
                  <option value="pack">Armar un cofre</option>
                </select>
              </label>
              {editing.actionType === 'link' ? (
                <LinkField value={editing.actionTarget} onCommit={(actionTarget) => change({ actionTarget })} />
              ) : (
                <label className={labelClass}>
                  {editing.actionType === 'coupon' ? 'Cupón' : 'Cofre'}
                  <select value={editing.actionTarget} onChange={(e) => change({ actionTarget: e.target.value })} className={fieldClass}>
                    {editing.actionType === 'coupon'
                      ? coupons.map((c) => <option key={c.id} value={c.code}>{c.code}</option>)
                      : state.packs.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
                  </select>
                </label>
              )}
              <label className={labelClass}>
                Fondo
                <select value={editing.styleVariant} onChange={(e) => change({ styleVariant: e.target.value as PromoCardItem['styleVariant'] })} className={fieldClass}>
                  <option value="primary">Amarillo</option>
                  <option value="white">Blanco</option>
                  <option value="cream">Gris claro</option>
                </select>
              </label>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              {editing.image && <Photo eager src={editing.image} alt="" className="w-24 h-16 rounded-lg object-cover" />}
              <PhotoButton label={editing.image ? 'Cambiar foto' : 'Agregar foto'} onPhoto={(image) => change({ image })} />
              {editing.image && (
                <button type="button" onClick={() => change({ image: undefined })} className="py-2 text-sm font-semibold underline underline-offset-4 cursor-pointer">Quitar foto</button>
              )}
            </div>
            <button type="submit" className={`${primaryButton} w-full`}>Guardar</button>
          </form>
        </Dialog>
      )}
    </Section>
  );
}
