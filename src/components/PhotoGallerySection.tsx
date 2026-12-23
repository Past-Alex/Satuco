import { useState } from 'react';
import { useCustomization } from '../context/CustomizationContext';
import { GalleryItem } from '../types/restaurant';
import { changeById } from '../utils/config';
import Photo from './Photo';
import { EditablePhoto, EditableText, PhotoButton, RemoveButton } from './edit';
import { Dialog, Section } from './ui';

const CATEGORIES: { id: GalleryItem['category']; label: string }[] = [
  { id: 'productos', label: 'Productos' },
  { id: 'obrador', label: 'Cocina' },
  { id: 'eventos', label: 'Eventos' },
  { id: 'sucursales', label: 'Locales' },
  { id: 'promo', label: 'Promociones' },
];

export default function PhotoGallerySection() {
  const { state, editing, edit } = useCustomization();
  const [category, setCategory] = useState('todas');
  const [openId, setOpenId] = useState<string | null>(null);

  const change = (id: string, data: Partial<GalleryItem>) => edit((config) => ({ galleryItems: changeById(config.galleryItems, id, data) }));

  // Items without photo come from the previous design and are not shown to anyone
  const items = state.galleryItems.filter((item) => item.image);
  if (items.length === 0 && !editing) return null;

  const categories = CATEGORIES.filter((c) => items.some((item) => item.category === c.id));
  const active = categories.some((c) => c.id === category) ? category : 'todas';
  const visible = items.filter((item) => active === 'todas' || item.category === active);
  const open = items.find((item) => item.id === openId);

  return (
    <Section
      id="galeria-visual"
      copyKey="photoGallery"
      action={
        editing && (
          <PhotoButton
            label="Agregar foto"
            onPhoto={(image) => {
              setCategory('todas');
              edit((config) => ({
                galleryItems: [
                  { id: 'gal-' + Date.now(), title: '', subtitle: '', description: '', category: 'productos', image },
                  ...config.galleryItems,
                ],
              }));
            }}
          />
        )
      }
    >
      {items.length === 0 && <p className="text-base text-muted">Todavía no hay fotos. Los clientes no ven esta sección hasta que agregues la primera.</p>}
      {categories.length > 1 && (
        <div role="group" aria-label="Filtrar fotos" className="mb-5 -mx-4 px-4 sm:mx-0 sm:px-0 flex gap-2 overflow-x-auto no-scrollbar">
          {[{ id: 'todas', label: 'Todas' }, ...categories].map((c) => (
            <button
              key={c.id}
              type="button"
              aria-pressed={active === c.id}
              onClick={() => setCategory(c.id)}
              className={`h-11 px-5 rounded-full border text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
                active === c.id ? 'bg-ink border-ink text-white' : 'bg-white border-line hover:border-ink'
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>
      )}
      <ul className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
        {visible.map((item) => (
          <li key={item.id} className="min-w-0">
            {editing ? (
              <EditablePhoto src={item.image} alt={item.title} className="w-full aspect-square sm:aspect-[4/3] rounded-2xl" onChange={(image) => change(item.id, { image })} />
            ) : (
              <button type="button" onClick={() => setOpenId(item.id)} aria-label={`Ampliar: ${item.title || 'foto'}`} className="block w-full cursor-pointer">
                <Photo src={item.image} alt={item.title} className="w-full aspect-square sm:aspect-[4/3] rounded-2xl object-cover" />
              </button>
            )}
            {(item.title || editing) && (
              <h3 className="mt-2 font-sans text-base font-semibold leading-snug">
                <EditableText label="Título de la foto" maxLength={80} value={item.title} onChange={(title) => change(item.id, { title })} />
              </h3>
            )}
            {editing && (
              <>
                <label className="mt-2 block text-sm text-muted">
                  Tipo{' '}
                  <select
                    value={item.category}
                    onChange={(e) => change(item.id, { category: e.target.value as GalleryItem['category'] })}
                    className="h-11 max-w-full px-2 rounded-lg border border-[#8F867A] bg-white text-ink"
                  >
                    {CATEGORIES.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
                  </select>
                </label>
                <RemoveButton
                  name={item.title || 'esta foto'}
                  onClick={() => edit((config) => ({ galleryItems: config.galleryItems.filter((g) => g.id !== item.id) }))}
                />
              </>
            )}
          </li>
        ))}
      </ul>

      {open?.image && (
        <Dialog title={open.title || 'Foto'} onClose={() => setOpenId(null)} wide>
          <Photo eager src={open.image} alt={open.title} className="w-full max-h-[65dvh] object-contain" />
          {open.description && <p className="mt-4 text-base leading-relaxed">{open.description}</p>}
        </Dialog>
      )}
    </Section>
  );
}
