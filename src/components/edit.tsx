import { KeyboardEvent, ReactNode, useEffect, useId, useRef, useState } from 'react';
import { Camera, Plus } from 'lucide-react';
import { useCustomization } from '../context/CustomizationContext';
import { sectionAnchor } from '../utils/links';
import { sectionTitle } from '../utils/sections';
import Photo from './Photo';
import { Dialog, fieldClass, labelClass, outlineButton, primaryButton } from './ui';

export const textButton = 'min-h-11 text-sm font-semibold underline underline-offset-4 cursor-pointer text-left';

interface EditableTextProps {
  value?: string;
  onChange: (value: string) => void;
  /** What this text is, for screen readers and for the hint of an empty one */
  label: string;
  maxLength: number;
  multiline?: boolean;
}

/** Text of the page. While editing, it is touched and typed over; otherwise it is plain text. */
export function EditableText({ value = '', onChange, label, maxLength, multiline = false }: EditableTextProps) {
  const { editing } = useCustomization();
  const ref = useRef<HTMLSpanElement>(null);
  const latest = useRef({ value, onChange });
  latest.current = { value, onChange };

  useEffect(() => {
    const element = ref.current;
    if (element && element.textContent !== value) element.textContent = value;
  }, [value, editing]);

  if (!editing) return <>{value}</>;

  const read = () => (ref.current?.innerText ?? '').replace(/\r/g, '').replace(multiline ? /\n{3,}/g : /\s*\n\s*/g, multiline ? '\n\n' : ' ').trim();

  const handleInput = () => {
    const element = ref.current;
    if (!element) return;
    if (!element.innerText.trim()) element.textContent = ''; // shows the hint again
    if (element.innerText.length <= maxLength) return;
    element.textContent = element.innerText.slice(0, maxLength);
    getSelection()?.selectAllChildren(element);
    getSelection()?.collapseToEnd();
  };

  const handleKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'Escape') {
      e.stopPropagation();
      if (ref.current) ref.current.textContent = value;
      ref.current?.blur();
    } else if (e.key === 'Enter' && !multiline && !e.nativeEvent.isComposing) {
      e.preventDefault();
      ref.current?.blur();
    }
  };

  return (
    <span
      ref={ref}
      role="textbox"
      tabIndex={0}
      aria-label={label}
      aria-multiline={multiline}
      contentEditable="plaintext-only"
      suppressContentEditableWarning
      spellCheck
      data-placeholder={label}
      onInput={handleInput}
      onKeyDown={handleKeyDown}
      onBlur={() => {
        const text = read();
        if (ref.current && ref.current.textContent !== text) ref.current.textContent = text;
        if (text !== latest.current.value) latest.current.onChange(text);
      }}
      className={`inline-block min-w-12 max-w-full rounded-md outline-2 outline-dashed outline-offset-4 outline-current/30 hover:outline-current/70 focus:outline-solid focus:outline-current cursor-text break-words empty:before:content-[attr(data-placeholder)] empty:before:opacity-80 ${
        multiline ? 'whitespace-pre-wrap' : ''
      }`}
    />
  );
}

/** Uploads the chosen photo and hands over its reference. */
function usePhotoUpload(onPhoto: (photo: string) => void, maxSide: number) {
  const { addPhoto } = useCustomization();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const latest = useRef(onPhoto);
  latest.current = onPhoto;

  const input = (
    <input
      type="file"
      accept="image/*"
      disabled={busy}
      className="sr-only"
      onChange={async (e) => {
        const field = e.currentTarget;
        const file = field.files?.[0];
        if (!file) return;
        setBusy(true);
        setError('');
        try {
          latest.current(await addPhoto(file, maxSide));
        } catch (err) {
          // Firestore errors carry a code; the rest come from reading the file
          const offline = (err as Error).message === 'timeout' || Boolean((err as { code?: string }).code?.includes('unavailable'));
          setError(offline ? 'No se pudo subir la foto. Revisa tu conexión.' : 'No se pudo usar esa foto. Prueba con JPG o PNG.');
        } finally {
          field.value = ''; // lets the same file be chosen again
          setBusy(false);
        }
      }}
    />
  );
  const message = error && <p role="alert" className="mt-2 px-3 py-2 rounded-xl bg-white text-ink text-sm shadow">{error}</p>;
  return { input, busy, message };
}

const pill =
  'min-h-10 px-4 rounded-full bg-white text-ink text-sm font-semibold inline-flex items-center gap-2 shadow border border-line cursor-pointer focus-within:outline-2 focus-within:outline-ink';

interface PhotoButtonProps {
  onPhoto: (photo: string) => void;
  label?: string;
  className?: string;
  maxSide?: number;
}

/** Button that uploads a photo already reduced to a size that loads fast. */
export function PhotoButton({ onPhoto, label = 'Cambiar foto', className = '', maxSide = 900 }: PhotoButtonProps) {
  const { input, busy, message } = usePhotoUpload(onPhoto, maxSide);
  return (
    <div className={className}>
      <label className={pill}>
        <Camera className="w-4 h-4" />
        {busy ? 'Subiendo…' : label}
        {input}
      </label>
      {message}
    </div>
  );
}

interface EditablePhotoProps {
  src?: string;
  alt?: string;
  /** Size and shape, for the photo and for its empty space */
  className: string;
  onChange: (photo: string | undefined) => void;
  maxSide?: number;
  /** The photo can be left empty */
  removable?: boolean;
  /** Small photo: only the camera fits */
  compact?: boolean;
  /** Shown when there is no photo */
  fallback?: ReactNode;
}

/** Photo of the page. While editing, it is touched to choose another one. */
export function EditablePhoto({ src, alt = '', className, onChange, maxSide = 900, removable = false, compact = false, fallback }: EditablePhotoProps) {
  const { editing } = useCustomization();
  const { input, busy, message } = usePhotoUpload(onChange, maxSide);
  const photo = <Photo src={src} alt={alt} className={`object-cover ${className}`} fallback={fallback} />;
  if (!editing) return photo;

  const action = src ? 'Cambiar foto' : 'Agregar foto';
  return (
    <div className={compact ? 'shrink-0' : ''}>
      <label title={action} className="relative block w-fit min-w-0 max-w-full cursor-pointer rounded-2xl focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-ink" style={compact ? undefined : { width: '100%' }}>
        {src || fallback ? photo : <span className={`block border border-dashed border-[#8F867A] bg-white ${className}`} />}
        <span className={`absolute ${compact ? 'bottom-1 right-1 w-9 h-9 rounded-full bg-white border border-line shadow flex items-center justify-center text-ink' : `top-3 left-3 ${pill}`}`}>
          <Camera className="w-4 h-4" />
          <span className={compact ? 'sr-only' : ''}>{busy ? 'Subiendo…' : action}</span>
        </span>
        {input}
      </label>
      {removable && src && (
        <button type="button" onClick={() => onChange(undefined)} className={textButton}>Quitar foto</button>
      )}
      {message}
    </div>
  );
}

/** "+ Agregar…" inside a section, only while editing. */
export function AddButton({ children, onClick }: { children: ReactNode; onClick: () => void }) {
  const { editing } = useCustomization();
  if (!editing) return null;
  return (
    <button type="button" onClick={onClick} className="mt-4 min-h-12 px-5 rounded-xl border border-dashed border-[#8F867A] bg-white hover:bg-mist text-ink text-sm font-semibold inline-flex items-center gap-2 cursor-pointer">
      <Plus className="w-4 h-4" />
      {children}
    </button>
  );
}

/** "Quitar" next to an item of a section, only while editing. */
export function RemoveButton({ name, onClick }: { name: string; onClick: () => void }) {
  const { editing } = useCustomization();
  if (!editing) return null;
  return <button type="button" onClick={onClick} aria-label={`Quitar ${name}`} className={textButton}>Quitar</button>;
}

interface TextFieldProps {
  label: string;
  value?: string;
  onCommit: (value: string) => void;
  maxLength?: number;
  multiline?: boolean;
  /** Goes back to the previous text instead of staying empty */
  required?: boolean;
  type?: 'text' | 'tel' | 'email' | 'url';
  help?: string;
}

/** Form field that saves once, when the owner leaves it, so "Deshacer" goes back a whole field. */
export function TextField({ label, value = '', onCommit, maxLength = 120, multiline = false, required = false, type = 'text', help }: TextFieldProps) {
  const [text, setText] = useState(value);
  const helpId = useId();
  const latest = useRef({ text, value, onCommit });
  latest.current = { text, value, onCommit };
  useEffect(() => setText(value), [value]);

  const commit = () => {
    const { text, value, onCommit } = latest.current;
    const clean = text.trim();
    if (clean === value) return setText(value);
    if (required && !clean) return setText(value);
    onCommit(clean);
  };
  // Closing the window with Escape does not send "blur"
  useEffect(
    () => () => {
      const { text, value, onCommit } = latest.current;
      const clean = text.trim();
      if (clean !== value && (clean || !required)) onCommit(clean);
    },
    [required]
  );

  const props = {
    value: text,
    maxLength,
    'aria-describedby': help ? helpId : undefined,
    onBlur: commit,
  };
  return (
    <label className={labelClass}>
      {label}
      {multiline ? (
        <textarea {...props} rows={3} onChange={(e) => setText(e.target.value)} className={`${fieldClass} h-auto py-3`} />
      ) : (
        <input
          {...props}
          type={type}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
          className={fieldClass}
        />
      )}
      {help && <span id={helpId} className="mt-1 block text-sm font-normal text-muted">{help}</span>}
    </label>
  );
}

interface NumberFieldProps {
  label: string;
  value?: number;
  /** Receives undefined only when `optional` */
  onCommit: (value: number | undefined) => void;
  min?: number;
  max?: number;
  integer?: boolean;
  optional?: boolean;
  help?: string;
}

export function NumberField({ label, value, onCommit, min = 0, max = 10_000, integer = false, optional = false, help }: NumberFieldProps) {
  const shown = value === undefined ? '' : integer ? String(value) : String(+value.toFixed(2));
  const [text, setText] = useState(shown);
  const [error, setError] = useState('');
  const messageId = useId();
  const latest = useRef({ text, shown, onCommit });
  latest.current = { text, shown, onCommit };
  useEffect(() => {
    setText(shown);
    setError('');
  }, [shown]);

  const parse = (source: string): number | undefined | null => {
    const clean = source.trim().replace(',', '.');
    if (!clean) return optional ? undefined : null;
    const number = Number(clean);
    if (!Number.isFinite(number) || number < min || number > max || (integer && !Number.isInteger(number))) return null;
    return integer ? number : Math.round(number * 100) / 100;
  };

  const commit = () => {
    const { text, shown, onCommit } = latest.current;
    if (text === shown) return setError('');
    const number = parse(text);
    if (number === null) return setError(`Escribe un número ${integer ? 'entero ' : ''}entre ${min} y ${max}.`);
    setError('');
    onCommit(number);
  };
  useEffect(
    () => () => {
      const { text, shown, onCommit } = latest.current;
      const number = text === shown ? null : parse(text);
      if (number !== null) onCommit(number);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  return (
    <label className={labelClass}>
      {label}
      <input
        type="text"
        inputMode={integer ? 'numeric' : 'decimal'}
        value={text}
        aria-invalid={Boolean(error)}
        aria-describedby={error || help ? messageId : undefined}
        onChange={(e) => setText(e.target.value)}
        onBlur={commit}
        onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
        className={fieldClass}
      />
      {(error || help) && (
        <span id={messageId} role={error ? 'alert' : undefined} className={`mt-1 block text-sm font-normal ${error ? 'text-red-700' : 'text-muted'}`}>
          {error || help}
        </span>
      )}
    </label>
  );
}

export function CheckField({ label, checked, onChange, disabled = false }: { label: string; checked: boolean; onChange: (checked: boolean) => void; disabled?: boolean }) {
  return (
    <label className={`min-h-11 flex items-center gap-3 text-base ${disabled ? 'text-muted' : 'cursor-pointer'}`}>
      <input type="checkbox" checked={checked} disabled={disabled} onChange={(e) => onChange(e.target.checked)} className="w-5 h-5 shrink-0 accent-ink" />
      {label}
    </label>
  );
}

/** Chooses where a button leads: a visible section or another web page. */
export function LinkField({ value = '', onCommit }: { value?: string; onCommit: (link: string) => void }) {
  const { state } = useCustomization();
  const options = state.sectionsOrder
    .filter((section) => section.enabled)
    .map((section) => ({ link: sectionAnchor(section.id), name: sectionTitle(section, state.customSections) }));
  const link = value === '#catalogo' || !value ? '#sabores' : value;
  const external = !link.startsWith('#');

  return (
    <div className="space-y-4">
      <label className={labelClass}>
        Al tocar el botón, ir a
        <select value={external ? 'web' : link} onChange={(e) => onCommit(e.target.value === 'web' ? 'https://' : e.target.value)} className={fieldClass}>
          {!external && !options.some((option) => option.link === link) && <option value={link}>Una sección que ahora no se ve</option>}
          {options.map((option) => <option key={option.link} value={option.link}>{option.name}</option>)}
          <option value="web">Otra página web</option>
        </select>
      </label>
      {external && (
        <TextField label="Dirección web" type="url" maxLength={300} required value={link} help="Debe empezar con https://" onCommit={onCommit} />
      )}
    </div>
  );
}

interface ConfirmDialogProps {
  title: string;
  children: ReactNode;
  action: string;
  onConfirm: () => void;
  onClose: () => void;
}

export function ConfirmDialog({ title, children, action, onConfirm, onClose }: ConfirmDialogProps) {
  return (
    <Dialog
      title={title}
      onClose={onClose}
      footer={
        <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-3">
          <button type="button" data-autofocus onClick={onClose} className={outlineButton}>Cancelar</button>
          <button
            type="button"
            onClick={() => {
              onClose();
              onConfirm();
            }}
            className={primaryButton}
          >
            {action}
          </button>
        </div>
      }
    >
      <div className="text-base leading-relaxed">{children}</div>
    </Dialog>
  );
}
