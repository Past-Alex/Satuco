import { useState } from 'react';
import { useCustomization } from '../context/CustomizationContext';
import { BranchLocation } from '../types/restaurant';
import { changeById } from '../utils/config';
import { EditablePhoto, EditableText } from './edit';
import { Section, cardClass, outlineButton } from './ui';

export default function LocationMapSection() {
  const { state, editing, edit } = useCustomization();
  const editBranch = (id: string, change: Partial<BranchLocation>) => edit((config) => ({ branches: changeById(config.branches, id, change) }));
  const { branches } = state;
  const [selectedId, setSelectedId] = useState('');
  const selected = branches.find((b) => b.id === selectedId) ?? branches[0];
  if (!selected) return editing ? <Section id="ubicacion" copyKey="locationMap" /> : null;

  return (
    <Section id="ubicacion" copyKey="locationMap">
      <div className="grid lg:grid-cols-2 gap-4 lg:gap-8">
        <ul className="grid gap-3 content-start">
          {branches.map((branch) => {
            const active = branch.id === selected.id;
            const destination = encodeURIComponent(branch.address);
            return (
              <li key={branch.id} className={`${cardClass} p-5 ${active ? 'border-ink' : ''}`}>
                <div className="flex gap-4">
                  {(branch.image || editing) && (
                    <EditablePhoto compact removable src={branch.image} className="w-20 h-20 shrink-0 rounded-xl" onChange={(image) => editBranch(branch.id, { image })} />
                  )}
                  <div className="min-w-0">
                    <h3 className="font-sans text-lg font-bold leading-snug">
                      <EditableText label="Nombre del local" maxLength={80} value={branch.name} onChange={(name) => editBranch(branch.id, { name })} />
                    </h3>
                    <p className="mt-1 text-sm leading-relaxed">
                      <EditableText label="Dirección" maxLength={200} value={branch.address} onChange={(address) => editBranch(branch.id, { address })} />
                    </p>
                    <p className="mt-1 text-sm leading-relaxed text-muted">
                      <EditableText label="Horario" maxLength={160} value={branch.schedule} onChange={(schedule) => editBranch(branch.id, { schedule })} />
                    </p>
                    {active && (branch.metro || branch.parking) && (
                      <p className="mt-1 text-sm leading-relaxed text-muted">{[branch.metro, branch.parking].filter(Boolean).join(' · ')}</p>
                    )}
                    <a href={`tel:${branch.phone.replace(/[^\d+]/g, '')}`} className="mt-1 inline-block py-1 text-sm font-semibold underline underline-offset-4">
                      {branch.phone}
                    </a>
                  </div>
                </div>
                <div className="mt-4 flex flex-wrap gap-2">
                  <a
                    href={`https://www.google.com/maps/dir/?api=1&destination=${destination}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Cómo llegar a ${branch.name}`}
                    className={outlineButton}
                  >
                    Cómo llegar
                  </a>
                  {!active && (
                    <button
                      type="button"
                      onClick={() => setSelectedId(branch.id)}
                      aria-label={`Ver ${branch.name} en el mapa`}
                      className="min-h-12 px-4 text-sm font-semibold underline underline-offset-4 cursor-pointer"
                    >
                      Ver en el mapa
                    </button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
        <iframe
          key={selected.id}
          title={`Mapa de ${selected.name}`}
          src={`https://maps.google.com/maps?q=${encodeURIComponent(selected.address)}&z=16&output=embed`}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          className="w-full h-72 lg:h-full lg:min-h-[420px] rounded-2xl border border-line bg-mist"
        />
      </div>
    </Section>
  );
}
