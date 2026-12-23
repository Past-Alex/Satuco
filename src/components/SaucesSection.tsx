import { useCustomization } from '../context/CustomizationContext';
import { SauceItem } from '../types/restaurant';
import { changeById } from '../utils/config';
import { EditablePhoto, EditableText } from './edit';
import { QuantityControl, Section, cardClass } from './ui';

interface SaucesSectionProps {
  sauceItems: { sauce: SauceItem; quantity: number }[];
  onSetSauceQuantity: (sauce: SauceItem, quantity: number) => void;
}

export default function SaucesSection({ sauceItems, onSetSauceQuantity }: SaucesSectionProps) {
  const { state, editing, edit } = useCustomization();
  if (state.sauces.length === 0 && !editing) return null;
  const editSauce = (id: string, change: Partial<SauceItem>) => edit((config) => ({ sauces: changeById(config.sauces, id, change) }));

  return (
    <Section id="salsas" copyKey="sauces">
      <ul className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {state.sauces.map((sauce) => {
          const photo = sauce.image?.startsWith('/src/assets/') ? undefined : sauce.image;
          return (
          <li key={sauce.id} className={`${cardClass} overflow-hidden flex flex-col`}>
            {(photo || editing) && (
              <EditablePhoto removable src={photo} className="w-full aspect-[4/3]" onChange={(image) => editSauce(sauce.id, { image })} />
            )}
            <div className="p-5 flex flex-col flex-1">
              <h3 className="font-sans text-base font-bold leading-snug">
                <EditableText label="Nombre de la salsa" maxLength={80} value={sauce.name} onChange={(name) => editSauce(sauce.id, { name })} />
              </h3>
              <p className="mt-1 mb-4 text-sm leading-relaxed text-muted">
                <EditableText label="Descripción" maxLength={300} value={sauce.description} onChange={(description) => editSauce(sauce.id, { description })} />
              </p>
              <div className="mt-auto flex items-center justify-between gap-3">
                <span className="text-base font-bold tabular-nums">${sauce.price.toFixed(2)}</span>
                <QuantityControl
                  name={sauce.name}
                  quantity={sauceItems.find((s) => s.sauce.id === sauce.id)?.quantity ?? 0}
                  onChange={(q) => onSetSauceQuantity(sauce, q)}
                />
              </div>
            </div>
          </li>
          );
        })}
      </ul>
    </Section>
  );
}
