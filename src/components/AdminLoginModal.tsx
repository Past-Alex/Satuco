import { FormEvent, useState } from 'react';
import { useCustomization } from '../context/CustomizationContext';
import { Dialog, fieldClass, labelClass, primaryButton } from './ui';

interface AdminLoginModalProps {
  onClose: () => void;
  onSuccess: () => void;
}

export default function AdminLoginModal({ onClose, onSuccess }: AdminLoginModalProps) {
  const { loginAdmin } = useCustomization();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    setIsSubmitting(true);
    setError(null);
    const loginError = await loginAdmin(email, password);
    setIsSubmitting(false);
    setPassword('');
    if (loginError) setError(loginError);
    else onSuccess();
  };

  return (
    <Dialog title="Administrar la página" onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-5">
        <label className={labelClass}>
          Correo
          <input
            id="admin-email"
            type="email"
            data-autofocus
            required
            autoComplete="username"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={fieldClass}
          />
        </label>
        <label className={labelClass}>
          Contraseña
          <input
            id="admin-password"
            type="password"
            required
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className={fieldClass}
          />
        </label>
        {error && <p role="alert" className="text-sm font-semibold text-red-700">{error}</p>}
        <button type="submit" disabled={isSubmitting} className={`${primaryButton} w-full`}>
          {isSubmitting ? 'Comprobando…' : 'Entrar'}
        </button>
        <p className="text-sm text-muted">La sesión se cierra al cerrar la pestaña.</p>
      </form>
    </Dialog>
  );
}
