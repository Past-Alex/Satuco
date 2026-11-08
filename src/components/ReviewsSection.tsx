import { useState } from 'react';
import { Star, Plus, CheckCircle2, Sparkles, X } from 'lucide-react';
import { TESTIMONIALS } from '../data/restaurantData';
import { Testimonial } from '../types/restaurant';
import { useCustomization } from '../context/CustomizationContext';
import { saveReviewToFirebase } from '../lib/firebase';

export default function ReviewsSection() {
  const { state, saveTestimonial } = useCustomization();
  const [reviews, setReviews] = useState<Testimonial[]>(state.testimonials || TESTIMONIALS);
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  const [author, setAuthor] = useState('');
  const [role, setRole] = useState('Comensal de la Maison');
  const [rating, setRating] = useState(5);
  const [quote, setQuote] = useState('');
  const [dishRecommended, setDishRecommended] = useState('');
  const [successNotice, setSuccessNotice] = useState(false);

  const handleSubmitReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!author.trim() || !quote.trim()) return;

    const initials = author
      .split(' ')
      .map((w) => w[0])
      .join('')
      .substring(0, 2)
      .toUpperCase();

    const newReview: Testimonial = {
      id: 'rev-' + Date.now(),
      author: author.trim(),
      roleOrSource: role.trim() || 'Comensal de la Maison',
      avatarInitials: initials || 'CM',
      rating,
      quote: quote.trim(),
      dishRecommended: dishRecommended.trim() || undefined,
      date: 'Reciente',
      isCritic: false,
    };

    setReviews([newReview, ...reviews]);
    saveTestimonial(newReview);
    saveReviewToFirebase(newReview);
    setSuccessNotice(true);
    setTimeout(() => {
      setSuccessNotice(false);
      setIsModalOpen(false);
      setAuthor('');
      setQuote('');
      setDishRecommended('');
    }, 1000);
  };

  return (
    <section className="py-16 sm:py-24 px-4 sm:px-6 lg:px-8 bg-black/25 border-t-4 border-[#FFCD00]">
      <div className="max-w-7xl mx-auto">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10 sm:mb-14">
          <div>
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#FFF4D1] border border-[#EADFC2] text-[10px] tracking-widest uppercase text-[#2A2118] font-bold mb-3">
              <Star 
                style={{ fill: state.theme.primaryColor, color: state.theme.primaryColor }}
                className="w-3.5 h-3.5" 
              />
              <span>Crítica Gastronómica & Comensales</span>
              <span style={{ color: state.theme.primaryColor }}>·</span>
              <span>4.9 / 5.0 Media</span>
            </div>

            <h2 
              style={{ color: state.theme.textHeadingColor }}
              className="text-3xl sm:text-4xl lg:text-5xl font-serif tracking-tight leading-tight font-normal"
            >
              La Voz de la Crítica y Nuestros Huéspedes
            </h2>
          </div>

          <button
            onClick={() => setIsModalOpen(true)}
            style={{ backgroundColor: state.theme.primaryColor }}
            className="inline-flex items-center gap-2 px-6 py-3 text-xs font-serif uppercase tracking-widest text-white rounded-full transition-all shadow-md cursor-pointer shrink-0 hover:scale-105"
          >
            <Plus className="w-3.5 h-3.5 text-white" />
            <span>Compartir Experiencia</span>
          </button>
        </div>

        {/* Reviews Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-7">
          {reviews.map((rev) => (
            <div
              key={rev.id}
              className={`p-6 sm:p-8 rounded-3xl border flex flex-col justify-between transition-all duration-300 ${
                rev.isCritic
                  ? 'bg-white shadow-md ring-1'
                  : 'bg-white/90 border-[#EADFC2] shadow-xs hover:shadow-md'
              }`}
              style={rev.isCritic ? { borderColor: state.theme.primaryColor } : undefined}
            >
              <div>
                <div className="flex items-center justify-between mb-4 sm:mb-5">
                  <div className="flex items-center gap-1">
                    {[...Array(rev.rating)].map((_, i) => (
                      <Star 
                        key={i} 
                        style={{ fill: state.theme.primaryColor, color: state.theme.primaryColor }}
                        className="w-3.5 h-3.5" 
                      />
                    ))}
                  </div>
                  {rev.isCritic ? (
                    <span 
                      style={{ color: state.theme.primaryColor }}
                      className="text-[10px] font-serif uppercase tracking-wider font-bold flex items-center gap-1 bg-[#FFF4D1] px-2.5 py-0.5 rounded-full border border-[#EADFC2]"
                    >
                      <Sparkles className="w-3 h-3" />
                      Crítica Oficial
                    </span>
                  ) : (
                    <span className="text-[11px] text-[#a89988] font-serif italic">{rev.date}</span>
                  )}
                </div>

                <p className="text-xs sm:text-sm text-[#4a3f35] font-serif italic leading-relaxed mb-5 sm:mb-6">
                  "{rev.quote}"
                </p>

                {rev.dishRecommended && (
                  <div className="text-[11px] text-[#6b5844] mb-4 sm:mb-5 pb-3 border-b border-[#FFF4D1] font-sans">
                    <span 
                      style={{ color: state.theme.primaryColor }}
                      className="font-serif font-bold"
                    >
                      Recomendación:
                    </span> {rev.dishRecommended}
                  </div>
                )}
              </div>

              <div className="flex items-center gap-3.5 pt-2">
                <div 
                  style={{ backgroundColor: state.theme.primaryColor }}
                  className="w-10 h-10 rounded-full text-white font-serif text-xs flex items-center justify-center shrink-0"
                >
                  {rev.avatarInitials}
                </div>
                <div>
                  <div 
                    style={{ color: state.theme.textHeadingColor }}
                    className="text-sm font-serif font-bold"
                  >
                    {rev.author}
                  </div>
                  <div className="text-[10px] text-[#7a6a58] font-sans">{rev.roleOrSource}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Review Modal */}
      {isModalOpen && (
        <div data-lenis-prevent="true" className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-900/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div 
            data-lenis-prevent="true"
            className="w-full max-w-lg bg-white border border-[#EADFC2] rounded-3xl p-6 sm:p-8 text-[#2A2118] shadow-2xl relative max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setIsModalOpen(false)}
              className="absolute top-5 right-5 p-2 rounded-full text-[#8a7966] hover:text-[#2A2118]"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 
              style={{ color: state.theme.textHeadingColor }}
              className="text-2xl font-serif font-normal mb-1"
            >
              Su Opinión sobre {state.restaurantInfo.name}
            </h3>
            <p className="text-xs text-[#7a6a58] mb-5 sm:mb-6 font-sans">
              Su valoración permite a futuros comensales descubrir el esmero de nuestra cocina.
            </p>

            {successNotice ? (
              <div 
                style={{ color: state.theme.primaryColor }}
                className="py-8 text-center space-y-2"
              >
                <CheckCircle2 className="w-8 h-8 mx-auto" />
                <p className="text-sm font-serif">¡Gracias por su testimonio de alta cocina!</p>
              </div>
            ) : (
              <form onSubmit={handleSubmitReview} className="space-y-4 text-xs font-sans">
                <div>
                  <label className="block text-[#2A2118] mb-1 font-serif">Nombre y Apellidos *</label>
                  <input
                    type="text"
                    required
                    placeholder="Su nombre"
                    value={author}
                    onChange={(e) => setAuthor(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-full bg-[#FFFBF0] border border-[#EADFC2] text-[#2A2118] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[#2A2118] mb-1 font-serif">Puntuación:</label>
                  <div className="flex items-center gap-1.5">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => setRating(s)}
                        className="p-1 cursor-pointer transition-transform hover:scale-110"
                      >
                        <Star
                          style={s <= rating ? { fill: state.theme.primaryColor, color: state.theme.primaryColor } : undefined}
                          className={`w-5 h-5 ${
                            s <= rating ? '' : 'text-stone-300'
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-[#2A2118] mb-1 font-serif">Creación preferida (Opcional):</label>
                  <input
                    type="text"
                    placeholder="Ej: Lomo Fino Andino / Seco de Chivo Lojano"
                    value={dishRecommended}
                    onChange={(e) => setDishRecommended(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-full bg-[#FFFBF0] border border-[#EADFC2] text-[#2A2118] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[#2A2118] mb-1 font-serif">Comentario:</label>
                  <textarea
                    rows={3}
                    required
                    placeholder="Describa la textura del hojaldre, la melosidad del relleno o el servicio..."
                    value={quote}
                    onChange={(e) => setQuote(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-2xl bg-[#FFFBF0] border border-[#EADFC2] text-[#2A2118] focus:outline-none"
                  />
                </div>

                <div className="pt-2 flex justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="px-5 py-2 font-serif text-[#7a6a58] hover:text-[#2A2118]"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    style={{ backgroundColor: state.theme.primaryColor }}
                    className="px-6 py-2.5 font-serif uppercase tracking-wider text-white rounded-full shadow-md cursor-pointer hover:opacity-90"
                  >
                    Publicar Reseña
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
