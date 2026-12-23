import { FormEvent, useState } from 'react';
import { Star } from 'lucide-react';
import { useCustomization } from '../context/CustomizationContext';
import { saveReviewToFirebase } from '../lib/firebase';
import { isExampleReview } from '../utils/reviews';
import { Dialog, Section, cardClass, fieldClass, labelClass, outlineButton, primaryButton } from './ui';

function Stars({ rating }: { rating: number }) {
  return (
    <div role="img" aria-label={`${rating} de 5 estrellas`} className="flex gap-0.5">
      {[1, 2, 3, 4, 5].map((n) => (
        <Star key={n} className={`w-5 h-5 text-ink ${n <= rating ? 'fill-brand' : ''}`} strokeWidth={1.5} />
      ))}
    </div>
  );
}

export default function ReviewsSection() {
  const { state } = useCustomization();
  const reviews = (state.testimonials ?? []).filter((r) => !isExampleReview(r));
  const [formOpen, setFormOpen] = useState(false);
  const [author, setAuthor] = useState('');
  const [rating, setRating] = useState(5);
  const [quote, setQuote] = useState('');
  const [status, setStatus] = useState<'form' | 'sending' | 'sent' | 'failed'>('form');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (status === 'sending' || !author.trim() || !quote.trim()) return;
    setStatus('sending');
    try {
      // Guest reviews wait in `reviews`; only an admin can publish them on the site
      await saveReviewToFirebase({
        id: 'rev-' + Date.now(),
        author: author.trim(),
        roleOrSource: 'Cliente',
        avatarInitials: author.trim().split(/\s+/).map((word) => word[0]).join('').slice(0, 2).toUpperCase(),
        rating,
        quote: quote.trim(),
        date: 'Reciente',
        isCritic: false,
      });
      setStatus('sent');
      setAuthor('');
      setQuote('');
      setRating(5);
    } catch {
      setStatus('failed');
    }
  };

  return (
    <Section
      id="opiniones"
      copyKey="reviews"
      action={
        <button
          type="button"
          onClick={() => {
            setStatus('form');
            setFormOpen(true);
          }}
          className={outlineButton}
        >
          Dejar mi opinión
        </button>
      }
    >
      {reviews.length === 0 ? (
        <p className="text-base text-muted">Aún no hay opiniones publicadas. ¡La tuya puede ser la primera!</p>
      ) : (
        <ul className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {reviews.map((review) => (
            <li key={review.id} className={`${cardClass} p-5 sm:p-6 flex flex-col`}>
              <Stars rating={review.rating} />
              <p className="mt-3 mb-4 text-base leading-relaxed">{review.quote}</p>
              <p className="mt-auto text-base font-bold">{review.author}</p>
              <p className="text-sm text-muted">{review.roleOrSource}</p>
            </li>
          ))}
        </ul>
      )}

      {formOpen && (
        <Dialog title="Tu opinión" onClose={() => setFormOpen(false)} keepOnOutsideClick>
          {status === 'sent' ? (
            <p role="status" className="py-6 text-base">¡Gracias por tu opinión! La revisaremos antes de publicarla.</p>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              <label className={labelClass}>
                Nombre
                <input required maxLength={80} autoComplete="name" value={author} onChange={(e) => setAuthor(e.target.value)} className={fieldClass} />
              </label>
              <div role="group" aria-label="Puntuación">
                <p className={labelClass}>Puntuación</p>
                <div className="mt-1 flex">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button
                      key={n}
                      type="button"
                      aria-label={n === 1 ? '1 estrella' : `${n} estrellas`}
                      aria-pressed={rating === n}
                      onClick={() => setRating(n)}
                      className="w-11 h-11 flex items-center justify-center cursor-pointer"
                    >
                      <Star className={`w-7 h-7 text-ink ${n <= rating ? 'fill-brand' : ''}`} strokeWidth={1.5} />
                    </button>
                  ))}
                </div>
              </div>
              <label className={labelClass}>
                Comentario
                <textarea required rows={4} maxLength={1000} value={quote} onChange={(e) => setQuote(e.target.value)} className={`${fieldClass} h-auto py-3`} />
              </label>
              {status === 'failed' && (
                <p role="alert" className="text-sm font-semibold text-red-700">No pudimos enviar tu opinión. Inténtalo de nuevo.</p>
              )}
              <button type="submit" disabled={status === 'sending'} className={`${primaryButton} w-full`}>
                {status === 'sending' ? 'Enviando…' : 'Enviar opinión'}
              </button>
            </form>
          )}
        </Dialog>
      )}
    </Section>
  );
}
