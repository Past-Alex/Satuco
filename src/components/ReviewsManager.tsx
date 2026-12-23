import { useEffect, useState } from 'react';
import { useCustomization } from '../context/CustomizationContext';
import { deleteReview, loadReviews } from '../lib/firebase';
import { Testimonial } from '../types/restaurant';
import { isExampleReview } from '../utils/reviews';
import { ConfirmDialog, textButton } from './edit';
import { Dialog, outlineButton } from './ui';

/** Reviews sent by customers: the owner decides which ones are shown. */
export default function ReviewsManager({ onClose }: { onClose: () => void }) {
  const { state, edit } = useCustomization();
  const [received, setReceived] = useState<Testimonial[] | null>(null);
  const [error, setError] = useState('');
  const [deleting, setDeleting] = useState<Testimonial | null>(null);

  useEffect(() => {
    let active = true;
    loadReviews().then(
      (reviews) => active && setReceived(reviews),
      () => active && setError('No se pudieron leer las opiniones recibidas. Revisa tu conexión.')
    );
    return () => {
      active = false;
    };
  }, []);

  const shown = state.testimonials.filter((review) => !isExampleReview(review));
  const waiting = received?.filter((review) => !shown.some((other) => other.id === review.id)) ?? [];

  const item = (review: Testimonial, actions: React.ReactNode) => (
    <li key={review.id} className="py-4 border-b border-line">
      <p className="text-base leading-relaxed break-words">{review.quote}</p>
      <p className="mt-1 text-sm text-muted">{review.author} · {review.rating} de 5</p>
      <div className="mt-1 flex flex-wrap items-center gap-x-5 gap-y-2">{actions}</div>
    </li>
  );

  return (
    <Dialog title="Opiniones" onClose={onClose}>
      <h3 className="font-sans text-base font-bold">Recibidas, sin mostrar</h3>
      {error && <p role="alert" className="mt-2 text-sm font-semibold text-red-700">{error}</p>}
      {!error && !received && <p className="mt-2 text-base text-muted">Buscando…</p>}
      {received && waiting.length === 0 && <p className="mt-2 text-base text-muted">No hay opiniones nuevas.</p>}
      <ul>
        {waiting.map((review) =>
          item(
            review,
            <>
              <button type="button" onClick={() => edit((config) => ({ testimonials: [review, ...config.testimonials] }))} className={outlineButton}>
                Mostrar en la página
              </button>
              <button type="button" onClick={() => setDeleting(review)} className={textButton}>Borrar</button>
            </>
          )
        )}
      </ul>

      <h3 className="mt-8 font-sans text-base font-bold">En la página</h3>
      {shown.length === 0 && <p className="mt-2 text-base text-muted">Todavía no muestras ninguna.</p>}
      <ul>
        {shown.map((review) =>
          item(
            review,
            <button
              type="button"
              onClick={() => edit((config) => ({ testimonials: config.testimonials.filter((other) => other.id !== review.id) }))}
              className={textButton}
            >
              Dejar de mostrar
            </button>
          )
        )}
      </ul>

      {deleting && (
        <ConfirmDialog
          title="¿Borrar esta opinión?"
          action="Borrar"
          onClose={() => setDeleting(null)}
          onConfirm={() =>
            deleteReview(deleting.id).then(
              () => setReceived((list) => list?.filter((review) => review.id !== deleting.id) ?? null),
              () => setError('No se pudo borrar la opinión. Inténtalo de nuevo.')
            )
          }
        >
          Se borrará la opinión de {deleting.author}. No se puede deshacer.
        </ConfirmDialog>
      )}
    </Dialog>
  );
}
