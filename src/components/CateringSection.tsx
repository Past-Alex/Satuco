import { FormEvent, useState } from 'react';
import { saveCateringRequestToFirebase } from '../lib/firebase';
import { Section, cardClass, fieldClass, labelClass, outlineButton, primaryButton } from './ui';

const PIECES_PER_GUEST = 3;
const PRICE_PER_PIECE = 4.2;

export default function CateringSection() {
  const [guests, setGuests] = useState(20);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [date, setDate] = useState('');
  const [status, setStatus] = useState<'form' | 'sending' | 'sent' | 'failed'>('form');

  const recommendedEmpanadas = guests * PIECES_PER_GUEST;
  const estimatedPrice = +(recommendedEmpanadas * PRICE_PER_PIECE).toFixed(2);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (status === 'sending' || !name.trim() || !phone.trim()) return;
    setStatus('sending');
    try {
      await saveCateringRequestToFirebase({
        name: name.trim(),
        phone: phone.trim(),
        date,
        guests,
        needSommelier: false,
        recommendedEmpanadas,
        estimatedPrice,
      });
      setStatus('sent');
    } catch (err) {
      console.warn('Error guardando solicitud de evento:', err);
      setStatus('failed');
    }
  };

  return (
    <Section id="eventos" copyKey="catering" narrow>
      <div className={`${cardClass} p-5 sm:p-8`}>
        {status === 'sent' ? (
          <div role="status">
            <p className="text-lg font-bold">Recibimos tu solicitud</p>
            <p className="mt-1 text-base text-muted">Te llamaremos para coordinar el menú y la entrega.</p>
            <button type="button" onClick={() => setStatus('form')} className={`${outlineButton} mt-5`}>Hacer otra consulta</button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5">
            <label className={labelClass}>
              ¿Cuántos son? <span className="text-lg font-bold tabular-nums">{guests} personas</span>
              <input type="range" min={6} max={120} step={2} value={guests} onChange={(e) => setGuests(Number(e.target.value))} className="mt-3 w-full h-6 accent-ink cursor-pointer" />
            </label>
            <p className="text-base">
              Te recomendamos <strong>{recommendedEmpanadas} empanadas</strong>, unos <strong>${estimatedPrice.toFixed(0)}</strong>. Es una
              estimación; te confirmamos el precio final.
            </p>
            <div className="grid sm:grid-cols-2 gap-4">
              <label className={labelClass}>
                Nombre o empresa
                <input required minLength={2} maxLength={100} autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} className={fieldClass} />
              </label>
              <label className={labelClass}>
                Teléfono
                <input type="tel" required minLength={7} maxLength={25} autoComplete="tel" value={phone} onChange={(e) => setPhone(e.target.value)} className={fieldClass} />
              </label>
              <label className={labelClass}>
                Fecha (opcional)
                <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className={fieldClass} />
              </label>
            </div>
            {status === 'failed' && (
              <p role="alert" className="text-sm font-semibold text-red-700">
                No pudimos registrar tu solicitud. Inténtalo de nuevo o escríbenos por WhatsApp.
              </p>
            )}
            <button type="submit" disabled={status === 'sending'} className={`${primaryButton} w-full sm:w-auto`}>
              {status === 'sending' ? 'Enviando…' : 'Pedir propuesta'}
            </button>
          </form>
        )}
      </div>
    </Section>
  );
}
