import { X } from 'lucide-react';

interface ToastProps {
  message: string | null;
  onClose: () => void;
}

export default function Toast({ message, onClose }: ToastProps) {
  return (
    <div role="status" className="fixed bottom-24 inset-x-4 z-50 flex justify-center sm:justify-end pointer-events-none">
      {message && (
        <div key={message} className="store-toast pointer-events-auto max-w-md pl-5 pr-2 py-2 rounded-2xl bg-ink text-white shadow-xl flex items-center gap-2">
          <span className="text-base">{message}</span>
          <button type="button" onClick={onClose} aria-label="Cerrar aviso" className="w-11 h-11 shrink-0 rounded-full hover:bg-white/15 flex items-center justify-center cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
}
