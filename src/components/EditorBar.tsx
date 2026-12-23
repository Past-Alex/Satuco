import { useState } from 'react';
import { ClipboardList, Eye, Monitor, Pencil, Settings, Smartphone, Undo2 } from 'lucide-react';
import { useCustomization } from '../context/CustomizationContext';
import { ConfirmDialog } from './edit';
import { Dialog, outlineButton, primaryButton } from './ui';

interface EditorBarProps {
  onOpenSettings: () => void;
  onOpenOrders: () => void;
  onMessage: (message: string) => void;
}

const barButton =
  'h-11 px-1 sm:px-2 lg:px-4 rounded-full hover:bg-white/15 inline-flex items-center justify-center gap-2 text-sm font-semibold whitespace-nowrap cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed';
const smallButton = 'min-h-9 px-1 text-sm underline underline-offset-4 whitespace-nowrap cursor-pointer';

/** Always at the bottom for the admin: state of the draft, undo, preview and publish. */
export default function EditorBar({ onOpenSettings, onOpenOrders, onMessage }: EditorBarProps) {
  const { draftStatus, hasChanges, canUndo, preview, setPreview, undo, publish, discardDraft, reloadDraft, saveDraftNow, logoutAdmin } =
    useCustomization();
  const [mobile, setMobile] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [problems, setProblems] = useState<string[]>([]);
  const [discarding, setDiscarding] = useState(false);
  const ready = draftStatus !== 'loading' && draftStatus !== 'unavailable';

  const status = {
    loading: 'Preparando el editor…',
    unavailable: 'No se pudo abrir el borrador',
    saving: 'Guardando…',
    failed: 'No se pudo guardar',
    saved: hasChanges ? 'Borrador guardado, sin publicar' : 'Todo está publicado',
  }[draftStatus];

  const handlePublish = async () => {
    setPublishing(true);
    const found = await publish();
    setPublishing(false);
    if (found.length > 0) setProblems(found);
    else onMessage('Publicado. Tus clientes ya ven los cambios.');
  };

  const showMobile = async () => {
    // The phone view reads the saved draft
    if (await saveDraftNow()) setMobile(true);
    else onMessage('Primero hay que guardar el borrador. Revisa tu conexión.');
  };

  const closePreview = () => {
    setMobile(false);
    setPreview(false);
  };

  return (
    <>
      {preview && mobile && (
        <div className="fixed inset-0 z-50 bg-line pt-4 pb-28 sm:pb-24 flex justify-center">
          <iframe
            title="La página en un celular"
            src={`${window.location.pathname}?vista-celular`}
            className="w-[390px] max-w-full h-full rounded-3xl border-8 border-ink bg-white"
          />
        </div>
      )}

      <div role="region" aria-label="Editor de la página" className="fixed bottom-0 inset-x-0 z-[60] bg-ink text-white border-t border-white/20 pb-[env(safe-area-inset-bottom)]">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-1.5 sm:py-2.5 flex flex-col sm:flex-row sm:items-center sm:justify-between sm:gap-4">
          <div className="flex items-center gap-x-3 min-w-0">
            <span role="status" className="text-sm truncate">{status}</span>
            {draftStatus === 'failed' && <button type="button" onClick={() => saveDraftNow()} className={smallButton}>Reintentar</button>}
            {draftStatus === 'unavailable' && <button type="button" onClick={reloadDraft} className={smallButton}>Reintentar</button>}
            {hasChanges && !preview && <button type="button" onClick={() => setDiscarding(true)} className={smallButton}>Descartar</button>}
            <button
              type="button"
              onClick={async () => {
                if (!(await logoutAdmin())) onMessage('Hay cambios sin guardar. Revisa tu conexión antes de salir.');
              }}
              className={`${smallButton} ml-auto sm:ml-0`}
            >
              Salir
            </button>
          </div>

          <div className="flex items-center overflow-x-auto sm:shrink-0 justify-between sm:justify-end gap-1 sm:gap-2">
            {preview ? (
              <>
                <button type="button" onClick={closePreview} className={barButton}><Pencil className="w-4 h-4" />Seguir editando</button>
                <button type="button" onClick={() => (mobile ? setMobile(false) : showMobile())} className={`${barButton} hidden md:inline-flex`}>
                  {mobile ? <Monitor className="w-4 h-4" /> : <Smartphone className="w-4 h-4" />}
                  {mobile ? 'Ver en computadora' : 'Ver en celular'}
                </button>
              </>
            ) : (
              <>
                <button type="button" disabled={!ready || !canUndo} onClick={undo} className={barButton}><Undo2 className="w-4 h-4 hidden sm:block" />Deshacer</button>
                <button type="button" onClick={onOpenOrders} className={`${barButton} hidden sm:inline-flex`}><ClipboardList className="w-4 h-4 hidden sm:block" />Pedidos</button>
                <button type="button" disabled={!ready} onClick={onOpenSettings} className={barButton}><Settings className="w-4 h-4 hidden sm:block" />Ajustes</button>
                <button type="button" disabled={!ready} onClick={() => setPreview(true)} className={barButton}><Eye className="w-4 h-4 hidden sm:block" />Vista previa</button>
              </>
            )}
            <button
              type="button"
              disabled={!ready || !hasChanges || publishing}
              onClick={handlePublish}
              className="h-11 px-2 sm:px-4 lg:px-6 rounded-full bg-brand hover:bg-brand-hover text-ink text-sm font-bold whitespace-nowrap cursor-pointer disabled:bg-white/20 disabled:text-white/70 disabled:cursor-not-allowed"
            >
              {publishing ? 'Publicando…' : 'Publicar'}
            </button>
          </div>
        </div>
      </div>

      {problems.length > 0 && (
        <Dialog
          title="Todavía no se publicó"
          onClose={() => setProblems([])}
          footer={
            <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-3">
              <button
                type="button"
                onClick={() => {
                  setProblems([]);
                  closePreview();
                  onOpenSettings();
                }}
                className={outlineButton}
              >
                Abrir Ajustes
              </button>
              <button type="button" data-autofocus onClick={() => setProblems([])} className={primaryButton}>Entendido</button>
            </div>
          }
        >
          <ul className="space-y-2 list-disc pl-5 text-base">
            {problems.map((problem) => <li key={problem}>{problem}</li>)}
          </ul>
          <p className="mt-4 text-base text-muted">Tu borrador sigue aquí. Los clientes ven la versión anterior.</p>
        </Dialog>
      )}

      {discarding && (
        <ConfirmDialog
          title="¿Descartar el borrador?"
          action="Descartar cambios"
          onClose={() => setDiscarding(false)}
          onConfirm={async () => {
            onMessage((await discardDraft()) ? 'Borrador descartado.' : 'No se pudo descartar. Revisa tu conexión.');
          }}
        >
          Perderás todos los cambios sin publicar y volverás a lo que ven tus clientes. No se puede deshacer.
        </ConfirmDialog>
      )}
    </>
  );
}
