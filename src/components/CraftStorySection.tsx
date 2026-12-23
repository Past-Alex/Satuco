import { useCustomization } from '../context/CustomizationContext';
import { changeAt } from '../utils/config';
import { AddButton, EditablePhoto, EditableText, RemoveButton } from './edit';
import { Section, useEditHeader } from './ui';

const DEFAULT_PHOTO = '/src/assets/images/satuco_obrador_artesanal_1794015856486.jpg';

export default function CraftStorySection() {
  const { state, editing, edit } = useCustomization();
  const editHeader = useEditHeader();
  const change = (index: number, data: Partial<(typeof state.craftSecrets)[number]>) =>
    edit((config) => ({ craftSecrets: changeAt(config.craftSecrets, index, data) }));

  return (
    <Section id="historia" copyKey="craftStory">
      <div className="grid lg:grid-cols-2 gap-8 lg:gap-14 items-start">
        <EditablePhoto
          src={state.sectionHeaders.craftStory?.image || DEFAULT_PHOTO}
          alt="Preparación a mano de las empanadas"
          className="w-full aspect-[4/3] rounded-2xl"
          maxSide={1600}
          onChange={(image) => editHeader('craftStory', { image })}
        />
        <div>
          <ul className="divide-y divide-line">
            {state.craftSecrets.map((secret, index) => {
              // Built-in pictures repeat the product photos, so only uploaded ones are shown
              const photo = secret.image && !secret.image.startsWith('/src/assets/') ? secret.image : undefined;
              return (
                <li key={index} className="py-4 first:pt-0 last:pb-0 flex gap-4">
                  {(photo || editing) && (
                    <EditablePhoto compact removable src={photo} className="w-20 h-20 shrink-0 rounded-xl" onChange={(image) => change(index, { image })} />
                  )}
                  <div className="min-w-0">
                    <h3 className="font-sans text-base font-bold leading-snug">
                      <EditableText label="Título" maxLength={80} value={secret.title} onChange={(title) => change(index, { title })} />
                    </h3>
                    <p className="mt-1 text-sm leading-relaxed text-muted">
                      <EditableText label="Texto" maxLength={400} value={secret.desc} onChange={(desc) => change(index, { desc })} />
                    </p>
                    <RemoveButton
                      name={secret.title || 'este punto'}
                      onClick={() => edit((config) => ({ craftSecrets: config.craftSecrets.filter((_, i) => i !== index) }))}
                    />
                  </div>
                </li>
              );
            })}
          </ul>
          <AddButton onClick={() => edit((config) => ({ craftSecrets: [...config.craftSecrets, { title: '', desc: '' }] }))}>
            Agregar un punto
          </AddButton>
        </div>
      </div>
    </Section>
  );
}
