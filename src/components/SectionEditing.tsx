import { ReactNode, useState } from 'react';
import { ArrowDown, ArrowUp, Plus } from 'lucide-react';
import { useCustomization } from '../context/CustomizationContext';
import { CustomSection, CustomSectionLayout, SectionOrderItem } from '../types/restaurant';
import { changeById } from '../utils/config';
import { dishShortName, favoriteDishes } from '../utils/dishes';
import { SECTION_MODELS, insertSectionInOrder, moveSectionInOrder, sectionTitle } from '../utils/sections';
import { CheckField, ConfirmDialog, LinkField, TextField, textButton } from './edit';
import ReviewsManager from './ReviewsManager';
import type { SettingsTab } from './SettingsPanel';
import { Dialog, primaryButton } from './ui';

/** Sections whose content is a list kept in "Ajustes" */
const SETTINGS_OF: Record<string, SettingsTab> = {
  menu: 'productos',
  boxBuilder: 'cofres',
  sauces: 'salsas',
  locationMap: 'locales',
  promos: 'cupones',
  paymentGatewaySection: 'pago',
};
const WITH_FORM = ['hero', 'favorites', 'reviews'];

const frameId = (sectionId: string) => `editar-${sectionId}`;
const showFrame = (sectionId: string) =>
  setTimeout(() => document.getElementById(frameId(sectionId))?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 80);

interface SectionFrameProps {
  section: SectionOrderItem;
  first: boolean;
  last: boolean;
  onOpenSettings: (tab: SettingsTab) => void;
  children: ReactNode;
}

const frameButton =
  'min-w-11 h-11 px-3 rounded-lg hover:bg-white/15 inline-flex items-center justify-center text-sm font-semibold cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed';

/** A section with its editing bar, and the button to add another one below it. */
export function SectionFrame({ section, first, last, onOpenSettings, children }: SectionFrameProps) {
  const { state, edit } = useCustomization();
  const [open, setOpen] = useState<'form' | 'add' | 'remove' | null>(null);
  const name = sectionTitle(section, state.customSections);
  const settings = SETTINGS_OF[section.id];
  const canEdit = settings || section.type === 'custom' || WITH_FORM.includes(section.id);
  const close = () => setOpen(null);

  const move = (direction: 'up' | 'down') => {
    edit((config) => ({ sectionsOrder: moveSectionInOrder(config.sectionsOrder, section.id, direction) }));
    showFrame(section.id);
  };
  const hide = () => edit((config) => ({ sectionsOrder: changeById(config.sectionsOrder, section.id, { enabled: false }) }));

  return (
    <div id={frameId(section.id)} className="scroll-mt-28">
      <div role="toolbar" aria-label={`Sección ${name}`} className="bg-ink text-white">
        <div className="max-w-7xl mx-auto px-2 sm:px-6 lg:px-8 py-1 flex items-center gap-0.5 sm:gap-1">
          <span className="flex-1 min-w-0 pl-2 sm:pl-0 text-sm font-bold truncate">{name}</span>
          <button type="button" disabled={first} onClick={() => move('up')} aria-label={`Subir ${name}`} className={frameButton}><ArrowUp className="w-5 h-5" /></button>
          <button type="button" disabled={last} onClick={() => move('down')} aria-label={`Bajar ${name}`} className={frameButton}><ArrowDown className="w-5 h-5" /></button>
          {canEdit && (
            <button type="button" onClick={() => (settings ? onOpenSettings(settings) : setOpen('form'))} aria-label={`Editar ${name}`} className={frameButton}>Editar</button>
          )}
          <button
            type="button"
            disabled={first && last}
            onClick={() => (section.id === 'menu' ? setOpen('remove') : hide())}
            aria-label={`Quitar ${name}`}
            className={frameButton}
          >
            Quitar
          </button>
        </div>
      </div>

      {children}

      <div className="py-3 flex justify-center bg-line">
        <button
          type="button"
          onClick={() => setOpen('add')}
          aria-label={`Agregar sección debajo de ${name}`}
          className="min-h-11 px-5 rounded-full bg-white border border-ink text-ink text-sm font-semibold inline-flex items-center gap-2 cursor-pointer hover:bg-mist"
        >
          <Plus className="w-4 h-4" />
          Agregar sección
        </button>
      </div>

      {open === 'form' && <SectionForm section={section} name={name} onClose={close} />}
      {open === 'add' && <AddSectionDialog afterId={section.id} onClose={close} />}
      {open === 'remove' && (
        <ConfirmDialog title="¿Quitar la carta?" action="Quitar la carta" onConfirm={hide} onClose={close}>
          Sin la carta, tus clientes no podrán comprar empanadas por unidad. Su contenido se guarda y puedes volver a agregarla
          cuando quieras.
        </ConfirmDialog>
      )}
    </div>
  );
}

const optionClass = 'w-full h-full p-4 rounded-2xl border border-[#8F867A] bg-white hover:bg-mist text-left cursor-pointer';

function AddSectionDialog({ afterId, onClose }: { afterId: string; onClose: () => void }) {
  const { state, edit } = useCustomization();
  const hidden = state.sectionsOrder.filter((section) => !section.enabled);

  const add = (item: SectionOrderItem, custom?: CustomSection) => {
    edit((config) => ({
      sectionsOrder: insertSectionInOrder(config.sectionsOrder, item, afterId),
      customSections: custom
        ? [...config.customSections, custom]
        : config.customSections.map((section) => (section.id === item.id ? { ...section, enabled: true } : section)),
    }));
    onClose();
    showFrame(item.id);
  };

  const addNew = (layout: CustomSectionLayout, name: string) => {
    const id = 'custom-' + Date.now();
    const cards =
      layout === 'grid_cards' ? [1, 2, 3].map((n) => ({ id: `card-${Date.now()}-${n}`, icon: '', title: '', description: '' })) : undefined;
    add(
      { id, name, type: 'custom', enabled: true },
      { id, layout, title: '', description: '', ...(cards ? { cards } : {}), enabled: true, createdAt: new Date().toISOString() }
    );
  };

  return (
    <Dialog title="Agregar sección" onClose={onClose} wide>
      <h3 className="font-sans text-base font-bold">Crear una nueva</h3>
      <ul className="mt-3 grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {SECTION_MODELS.map((model) => (
          <li key={model.layout}>
            <button type="button" onClick={() => addNew(model.layout, model.name)} className={optionClass}>
              <span className="block text-base font-bold">{model.name}</span>
              <span className="mt-1 block text-sm text-muted">{model.description}</span>
            </button>
          </li>
        ))}
      </ul>
      {hidden.length > 0 && (
        <>
          <h3 className="mt-8 font-sans text-base font-bold">Volver a mostrar</h3>
          <ul className="mt-3 grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {hidden.map((section) => (
              <li key={section.id}>
                <button type="button" onClick={() => add(section)} className={optionClass}>
                  <span className="block text-base font-bold break-words">{sectionTitle(section, state.customSections)}</span>
                  <span className="mt-1 block text-sm text-muted">
                    {section.type === 'custom' ? 'Sección creada por ti' : section.description}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
    </Dialog>
  );
}

/** Short form for what cannot be touched on the page. */
function SectionForm({ section, name, onClose }: { section: SectionOrderItem; name: string; onClose: () => void }) {
  const { state, edit } = useCustomization();
  const [deleting, setDeleting] = useState(false);
  const custom = state.customSections.find((item) => item.id === section.id);
  const done = <button type="button" onClick={onClose} className={`${primaryButton} w-full`}>Listo</button>;

  if (section.id === 'reviews') return <ReviewsManager onClose={onClose} />;

  if (section.id === 'favorites') {
    const chosen = favoriteDishes(state.dishes, state.sectionHeaders.favorites?.dishIds).map((dish) => dish.id);
    const toggle = (id: string, checked: boolean) =>
      edit((config) => ({
        sectionHeaders: {
          ...config.sectionHeaders,
          favorites: { ...config.sectionHeaders.favorites, dishIds: checked ? [...chosen, id] : chosen.filter((other) => other !== id) },
        },
      }));
    return (
      <Dialog title="Elegir las favoritas" onClose={onClose} footer={done}>
        <p className="mb-3 text-base text-muted">
          {chosen.length === 3 ? 'Ya hay tres. Desmarca una para elegir otra.' : 'Elige hasta tres empanadas.'}
        </p>
        {state.dishes.map((dish) => {
          const checked = chosen.includes(dish.id);
          return (
            <CheckField
              key={dish.id}
              label={dishShortName(dish)}
              checked={checked}
              disabled={checked ? chosen.length === 1 : chosen.length >= 3}
              onChange={(value) => toggle(dish.id, value)}
            />
          );
        })}
      </Dialog>
    );
  }

  if (section.id === 'hero') {
    return (
      <Dialog title="Portada" onClose={onClose} footer={done}>
        <TextField
          label="Tiempo de entrega"
          maxLength={40}
          required
          value={state.hero.deliveryTimeEstimate}
          help="Se ve en la portada, al pagar y al pie de la página."
          onCommit={(deliveryTimeEstimate) => edit((config) => ({ hero: { ...config.hero, deliveryTimeEstimate } }))}
        />
        <p className="mt-5 text-sm text-muted">El título, el texto y la foto se cambian tocándolos en la página.</p>
      </Dialog>
    );
  }

  if (!custom) return null;
  const change = (data: Partial<CustomSection>) => edit((config) => ({ customSections: changeById(config.customSections, custom.id, data) }));
  return (
    <>
      <Dialog title={name} onClose={onClose} footer={done}>
        <div className="space-y-4">
          <TextField label="Texto del botón" maxLength={40} value={custom.buttonText} help="Déjalo vacío si no quieres botón." onCommit={(buttonText) => change({ buttonText })} />
          <LinkField value={custom.buttonLink} onCommit={(buttonLink) => change({ buttonLink })} />
          <TextField label="Etiqueta sobre el título (opcional)" maxLength={60} value={custom.badge} onCommit={(badge) => change({ badge })} />
          <p className="text-sm text-muted">Los textos y las fotos se cambian tocándolos en la página.</p>
          <button type="button" onClick={() => setDeleting(true)} className={`${textButton} text-red-700`}>Borrar esta sección del todo</button>
        </div>
      </Dialog>
      {deleting && (
        <ConfirmDialog
          title="¿Borrar esta sección?"
          action="Borrar"
          onClose={() => setDeleting(false)}
          onConfirm={() => {
            onClose();
            edit((config) => ({
              customSections: config.customSections.filter((item) => item.id !== custom.id),
              sectionsOrder: config.sectionsOrder.filter((item) => item.id !== custom.id),
            }));
          }}
        >
          Se borrarán sus textos y fotos. Si solo quieres que no se vea, usa «Quitar»: así la podrás volver a mostrar.
        </ConfirmDialog>
      )}
    </>
  );
}
