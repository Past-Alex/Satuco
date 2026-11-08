import { useState } from 'react';
import { X, Lock, KeyRound, ShieldCheck, ArrowRight, AlertCircle } from 'lucide-react';
import { useCustomization } from '../context/CustomizationContext';
import { soundFx } from '../utils/audioEffects';

interface AdminLoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export default function AdminLoginModal({ isOpen, onClose, onSuccess }: AdminLoginModalProps) {
  const { loginAdmin } = useCustomization();
  const [pin, setPin] = useState('');
  const [error, setError] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (loginAdmin(pin)) {
      soundFx.playBell();
      setError(false);
      setPin('');
      onSuccess();
    } else {
      soundFx.playCrunch();
      setError(true);
    }
  };

  return (
    <div data-lenis-prevent="true" className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-900/70 backdrop-blur-md animate-in fade-in duration-200">
      <div
        data-lenis-prevent="true"
        className="w-full max-w-md bg-white border border-[#EADFC2] rounded-3xl p-7 sm:p-9 shadow-2xl relative text-[#2A2118] animate-in zoom-in-95 duration-200 max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-full text-[#8a7966] hover:text-[#2A2118] hover:bg-[#FFFBF0] transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Icon & Heading */}
        <div className="w-12 h-12 rounded-2xl bg-[#FFF4D1] text-[#7A6A55] border border-[#EADFC2] flex items-center justify-center mb-4 shadow-sm">
          <KeyRound className="w-6 h-6" />
        </div>

        <div className="space-y-1 mb-6">
          <span className="text-[10px] font-serif uppercase tracking-[0.25em] text-[#7A6A55] font-bold block">
            Acceso Restringido
          </span>
          <h3 className="text-2xl font-serif text-[#2A2118] font-normal">
            Panel de Personalización
          </h3>
          <p className="text-xs text-[#7a6a58] font-sans">
            Introduzca el código PIN de administración para editar textos, carta, precios, colores y configuración en tiempo real.
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-serif text-[#2A2118] mb-1.5 font-bold">
              Código de Acceso / PIN:
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#7A6A55] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                autoFocus
                required
                placeholder="Ej: SATUCO2026 o 1234"
                value={pin}
                onChange={(e) => {
                  setPin(e.target.value);
                  setError(false);
                }}
                className="w-full pl-10 pr-4 py-3 text-xs rounded-2xl bg-[#FFFBF0] border border-[#EADFC2] text-[#2A2118] placeholder:text-[#a89988] focus:outline-none focus:border-[#7A6A55] focus:bg-white"
              />
            </div>
            {error && (
              <div className="flex items-center gap-1.5 text-xs text-red-600 mt-2 font-sans">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                <span>Código incorrecto. Pruebe con <strong>SATUCO2026</strong> o <strong>1234</strong>.</span>
              </div>
            )}
          </div>

          <button
            type="submit"
            className="w-full py-3.5 px-6 rounded-full bg-[#7A6A55] hover:bg-[#785c40] text-white text-xs font-serif uppercase tracking-widest font-bold shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer hover:scale-102"
          >
            <span>Desbloquear Editor</span>
            <ArrowRight className="w-4 h-4 text-white" />
          </button>

          <div className="pt-3 border-t border-[#FFF4D1] flex items-center justify-between text-[10px] text-[#8a7966] font-sans">
            <span className="flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-[#7A6A55]" /> Sesión segura y persistente
            </span>
            <span>PIN de fábrica: <strong>SATUCO2026</strong></span>
          </div>
        </form>
      </div>
    </div>
  );
}
