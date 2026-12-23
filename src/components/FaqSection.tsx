import { ChevronDown } from 'lucide-react';
import { useCustomization } from '../context/CustomizationContext';
import { changeAt } from '../utils/config';
import { AddButton, EditableText, RemoveButton } from './edit';
import { Section } from './ui';

export default function FaqSection() {
  const { state, editing, edit } = useCustomization();
  const answered = state.faqs.filter((faq) => faq.q.trim() && faq.a.trim());
  if (answered.length === 0 && !editing) return null;

  if (editing) {
    return (
      <Section id="faq" copyKey="faq" narrow>
        <ul className="border-t border-line">
          {state.faqs.map((faq, index) => (
            <li key={index} className="py-4 border-b border-line">
              <p className="text-base font-bold">
                <EditableText label="Pregunta" maxLength={200} value={faq.q} onChange={(q) => edit((config) => ({ faqs: changeAt(config.faqs, index, { q }) }))} />
              </p>
              <p className="mt-2 text-base leading-relaxed text-muted">
                <EditableText multiline label="Respuesta" maxLength={900} value={faq.a} onChange={(a) => edit((config) => ({ faqs: changeAt(config.faqs, index, { a }) }))} />
              </p>
              <RemoveButton name={faq.q || 'esta pregunta'} onClick={() => edit((config) => ({ faqs: config.faqs.filter((_, i) => i !== index) }))} />
            </li>
          ))}
        </ul>
        <AddButton onClick={() => edit((config) => ({ faqs: [...config.faqs, { q: '', a: '' }] }))}>Agregar pregunta</AddButton>
      </Section>
    );
  }

  return (
    <Section id="faq" copyKey="faq" narrow>
      <div className="border-t border-line">
        {answered.map((faq, index) => (
          <details key={index} className="group border-b border-line">
            <summary className="py-4 flex items-center justify-between gap-4 text-base font-bold cursor-pointer list-none [&::-webkit-details-marker]:hidden">
              {faq.q}
              <ChevronDown aria-hidden="true" className="w-5 h-5 shrink-0 transition-transform group-open:rotate-180" />
            </summary>
            <p className="pb-5 pr-9 text-base leading-relaxed text-muted whitespace-pre-line">{faq.a}</p>
          </details>
        ))}
      </div>
    </Section>
  );
}
