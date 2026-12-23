import { ReactNode, useEffect, useId, useRef } from 'react';
import { Minus, Plus, X } from 'lucide-react';
import { useCustomization } from '../context/CustomizationContext';
import { SectionHeaderCopy } from '../types/restaurant';
import { EditableText } from './edit';

export const primaryButton =
  'min-h-12 px-6 py-2 rounded-full bg-brand hover:bg-brand-hover text-ink text-base font-bold inline-flex items-center justify-center gap-2 text-center wrap-normal transition-colors cursor-pointer disabled:bg-line disabled:text-muted disabled:cursor-not-allowed';
export const outlineButton =
  'min-h-12 px-6 py-2 rounded-full border border-ink bg-white hover:bg-mist text-ink text-base font-semibold inline-flex items-center justify-center gap-2 text-center wrap-normal transition-colors cursor-pointer';
export const fieldClass =
  'mt-1 min-w-0 max-w-full w-full h-12 px-4 rounded-xl border border-[#8F867A] bg-white text-base text-ink placeholder:text-muted focus:outline-2 focus:outline-ink';
export const labelClass = 'block text-sm font-semibold text-ink';
export const cardClass = 'bg-white border border-line rounded-2xl';

/** Changes the title, text or photo of a built-in section. */
export function useEditHeader() {
  const { edit } = useCustomization();
  return (key: string, change: Partial<SectionHeaderCopy>) =>
    edit((config) => ({
      sectionHeaders: { ...config.sectionHeaders, [key]: { ...(config.sectionHeaders[key] ?? { badge: '', title: '', description: '' }), ...change } },
    }));
}

interface SectionProps {
  id: string;
  /** Key of the title and text the store owner can edit */
  copyKey: string;
  action?: ReactNode;
  narrow?: boolean;
  children?: ReactNode;
}

/** Page section with the owner's title and text, editable in place. */
export function Section({ id, copyKey, action, narrow = false, children }: SectionProps) {
  const { state, editing } = useCustomization();
  const editHeader = useEditHeader();
  const copy = state.sectionHeaders[copyKey];

  return (
    <section id={id} className="scroll-mt-24">
      <div className={`${narrow ? 'max-w-3xl' : 'max-w-7xl'} mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16`}>
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="min-w-0">
            {(copy?.title || editing) && (
              <h2 className="font-sans font-bold tracking-tight text-2xl sm:text-3xl">
                <EditableText label="Título de la sección" maxLength={90} value={copy?.title} onChange={(title) => editHeader(copyKey, { title })} />
              </h2>
            )}
            {(copy?.description || editing) && (
              <p className="mt-2 text-base leading-relaxed text-muted max-w-2xl whitespace-pre-line">
                <EditableText multiline label="Texto de la sección" maxLength={900} value={copy?.description} onChange={(description) => editHeader(copyKey, { description })} />
              </p>
            )}
          </div>
          {action && <div className="shrink-0">{action}</div>}
        </div>
        {children && <div className="mt-6 sm:mt-8">{children}</div>}
      </div>
    </section>
  );
}

interface DialogProps {
  title: string;
  onClose: () => void;
  children: ReactNode;
  footer?: ReactNode;
  side?: boolean;
  wide?: boolean;
  /** For forms: a stray click outside must not lose what was typed */
  keepOnOutsideClick?: boolean;
}

/** Native dialog: keeps the focus inside, closes with Escape and gives it back on close. */
export function Dialog({ title, onClose, children, footer, side = false, wide = false, keepOnOutsideClick = false }: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = ref.current;
    const previousOverflow = document.body.style.overflow;
    dialog?.showModal();
    dialog?.querySelector<HTMLElement>('[data-autofocus]')?.focus();
    document.body.style.overflow = 'hidden';
    return () => {
      dialog?.close();
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  const shape = side
    ? 'ml-auto mr-0 my-0 h-dvh max-h-dvh w-full max-w-lg'
    : `mx-auto mb-0 sm:mb-auto mt-auto w-full max-h-[94dvh] sm:max-h-[90dvh] rounded-t-3xl sm:rounded-3xl ${wide ? 'max-w-4xl' : 'max-w-xl'}`;

  return (
    <dialog
      ref={ref}
      data-side={side || undefined}
      aria-labelledby={titleId}
      onCancel={(e) => {
        if (e.target !== ref.current) return; // file pickers also send "cancel"
        e.preventDefault();
        onClose();
      }}
      onClose={(e) => {
        if (e.target === ref.current && !ref.current?.open) onClose();
      }}
      onMouseDown={(e) => {
        if (e.target === ref.current && !keepOnOutsideClick) onClose();
      }}
      className={`${shape} p-0 overflow-hidden bg-white text-ink backdrop:bg-ink/60`}
    >
      <div className={`dialog-layout flex flex-col ${side ? 'h-full' : 'max-h-[94dvh] sm:max-h-[90dvh]'}`}>
        <div className="shrink-0 pl-5 sm:pl-6 pr-3 py-3 flex items-center justify-between gap-3 border-b border-line">
          <h2 id={titleId} className="font-sans text-lg sm:text-xl font-bold">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar"
            className="w-11 h-11 shrink-0 rounded-full hover:bg-mist flex items-center justify-center cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-3 min-[360px]:p-5 sm:p-6">{children}</div>
        {footer && <div className="dialog-footer shrink-0 px-3 min-[360px]:px-5 sm:px-6 py-4 border-t border-line bg-white">{footer}</div>}
      </div>
    </dialog>
  );
}

interface QuantityControlProps {
  name: string;
  quantity: number;
  onChange: (quantity: number) => void;
  /** No more units can be added */
  full?: boolean;
}

export function QuantityControl({ name, quantity, onChange, full = false }: QuantityControlProps) {
  if (quantity === 0) {
    return (
      <button
        type="button"
        disabled={full}
        onClick={() => onChange(1)}
        aria-label={`Añadir ${name}`}
        className="h-11 px-5 shrink-0 wrap-normal rounded-full bg-brand hover:bg-brand-hover text-ink text-sm font-bold transition-colors cursor-pointer disabled:bg-line disabled:text-muted disabled:cursor-not-allowed"
      >
        Añadir
      </button>
    );
  }
  const buttonClass =
    'w-11 h-11 rounded-full flex items-center justify-center hover:bg-mist transition-colors cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed';
  return (
    <div className="inline-flex items-center rounded-full border border-ink bg-white">
      <button type="button" onClick={() => onChange(quantity - 1)} aria-label={`Quitar una de ${name}`} className={buttonClass}>
        <Minus className="w-4 h-4" />
      </button>
      <span aria-live="polite" className="w-6 text-center text-sm font-bold tabular-nums">{quantity}</span>
      <button type="button" disabled={full} onClick={() => onChange(quantity + 1)} aria-label={`Añadir una de ${name}`} className={buttonClass}>
        <Plus className="w-4 h-4" />
      </button>
    </div>
  );
}

type BakingStyle = 'horneadas_calientes' | 'para_hornear_en_casa';

export function BakingChoice({ value, onChange }: { value: BakingStyle; onChange: (value: BakingStyle) => void }) {
  return (
    <Choices
      label="¿Cómo las quieres?"
      value={value}
      onChange={onChange}
      options={[
        { id: 'horneadas_calientes', label: 'Recién horneadas' },
        { id: 'para_hornear_en_casa', label: 'Para hornear en casa' },
      ]}
    />
  );
}

interface ChoicesProps<T extends string> {
  label: string;
  value: T;
  options: { id: T; label: string }[];
  onChange: (value: T) => void;
  /** Many options: use as many rows as needed */
  wrap?: boolean;
}

export function Choices<T extends string>({ label, value, options, onChange, wrap = false }: ChoicesProps<T>) {
  return (
    <div role="group" aria-label={label}>
      <p className={labelClass}>{label}</p>
      <div className="mt-2 grid gap-2" style={{ gridTemplateColumns: wrap ? 'repeat(auto-fit, minmax(8.5rem, 1fr))' : `repeat(${options.length}, minmax(min-content, 1fr))` }}>
        {options.map((option) => (
          <button
            key={option.id}
            type="button"
            aria-pressed={value === option.id}
            onClick={() => onChange(option.id)}
            className={`min-h-12 px-2 py-2 rounded-xl border text-sm font-semibold wrap-normal cursor-pointer transition-colors ${
              value === option.id ? 'bg-ink border-ink text-white' : 'bg-white border-[#8F867A] hover:bg-mist'
            }`}
          >
            {option.label}
          </button>
        ))}
      </div>
    </div>
  );
}
