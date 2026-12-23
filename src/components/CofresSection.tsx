import { useCustomization } from '../context/CustomizationContext';
import { EmpanadaPack } from '../types/restaurant';
import { changeById } from '../utils/config';
import { EditablePhoto, EditableText } from './edit';
import { Section, cardClass, outlineButton, primaryButton } from './ui';

interface CofresSectionProps {
  onBuildBox: (packId?: string) => void;
  onAddAssorted: (pack: EmpanadaPack) => void;
}

export default function CofresSection({ onBuildBox, onAddAssorted }: CofresSectionProps) {
  const { state, editing, edit } = useCustomization();
  if (state.packs.length === 0 && !editing) return null;
  const editPack = (id: string, change: Partial<EmpanadaPack>) => edit((config) => ({ packs: changeById(config.packs, id, change) }));

  return (
    <Section
      id="packs"
      copyKey="boxBuilder"
      action={
        <button id="armar-caja" type="button" onClick={() => onBuildBox()} className={`${primaryButton} w-full sm:w-auto scroll-mt-40`}>
          Armar mi cofre
        </button>
      }
    >
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {state.packs.map((pack) => {
          // The built-in pictures show another brand on the box, so only uploaded photos are used
          const photo = pack.image && !pack.image.startsWith('/src/assets/') ? pack.image : undefined;
          const saving = pack.originalPrice ? pack.originalPrice - pack.price : 0;
          return (
            <article key={pack.id} className={`${cardClass} overflow-hidden flex flex-col`}>
              {(photo || editing) && (
                <EditablePhoto removable src={photo} className="w-full aspect-[4/3]" onChange={(image) => editPack(pack.id, { image })} />
              )}
              <div className="p-5 flex flex-col flex-1">
                <div className="flex items-end gap-3">
                  <span className="text-5xl font-extrabold tracking-tight leading-none tabular-nums">{pack.empanadasCount}</span>
                  <span className="text-sm leading-tight text-muted">
                    empanadas
                    {pack.saucesCount > 0 && (
                      <span className="block">y {pack.saucesCount} {pack.saucesCount === 1 ? 'salsa' : 'salsas'}</span>
                    )}
                  </span>
                </div>
                <h3 className="mt-4 font-sans text-base font-bold leading-snug">
                  <EditableText label="Nombre del cofre" maxLength={60} value={pack.name} onChange={(name) => editPack(pack.id, { name })} />
                </h3>
                <p className="mt-3 mb-5 flex flex-wrap items-baseline gap-x-2">
                  <span className="text-xl font-bold tabular-nums">${pack.price.toFixed(2)}</span>
                  {saving > 0 && <span className="text-sm text-muted">Ahorras ${saving.toFixed(2)}</span>}
                </p>
                <div className="mt-auto grid gap-2">
                  <button type="button" onClick={() => onBuildBox(pack.id)} aria-label={`Elegir sabores de ${pack.name}`} className={outlineButton}>
                    Elegir sabores
                  </button>
                  <button
                    type="button"
                    onClick={() => onAddAssorted(pack)}
                    aria-label={`Añadir ${pack.name} surtido`}
                    className="min-h-11 text-sm font-semibold underline underline-offset-4 cursor-pointer"
                  >
                    Añadir surtido
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </Section>
  );
}
