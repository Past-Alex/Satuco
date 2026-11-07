import React from 'react';
import { ArrowRight, Sparkles, Quote, Camera } from 'lucide-react';
import { CustomSection } from '../types/restaurant';
import { useCustomization } from '../context/CustomizationContext';
import { soundFx } from '../utils/audioEffects';

interface CustomSectionRendererProps {
  section: CustomSection;
  onCtaClick?: (link?: string) => void;
}

export default function CustomSectionRenderer({ section, onCtaClick }: CustomSectionRendererProps) {
  const { state, updateCustomSection } = useCustomization();

  if (!section.enabled) return null;

  const handleButtonClick = () => {
    if (section.buttonLink?.startsWith('#')) {
      const el = document.getElementById(section.buttonLink.substring(1));
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
        return;
      }
    }
    if (section.buttonLink) {
      window.location.href = section.buttonLink;
    } else if (onCtaClick) {
      onCtaClick(section.buttonLink);
    }
  };

  const handleUploadSectionImage = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        updateCustomSection(section.id, { image: reader.result });
        soundFx.playBell();
      }
    };
    reader.readAsDataURL(file);
  };

  // LAYOUT 5: Image Showcase / Full Banner & Photo Gallery Section
  if (section.layout === 'image_showcase') {
    const galleryList = section.galleryImages && section.galleryImages.length > 0 ? section.galleryImages : [];

    return (
      <section className="py-14 sm:py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="bg-white border border-[#ded2be] rounded-3xl overflow-hidden shadow-xl">
          <div className="relative h-72 sm:h-96 w-full bg-[#241a13] overflow-hidden">
            {section.image ? (
              <img
                src={section.image}
                alt={section.title}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-[#2b1f16] via-[#4a3525] to-[#1e150f] text-white p-6 text-center">
                <span className="text-6xl mb-3">{section.highlightEmoji || '📸'}</span>
                <span className="font-serif text-lg text-amber-200">{section.title}</span>
                <span className="text-xs text-[#f2e6d6]/80 mt-1">
                  Haz clic en &quot;Subir Foto&quot; arriba a la derecha para colocar tu imagen promocional
                </span>
              </div>
            )}

            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent pointer-events-none" />

            {/* Direct Upload Button */}
            <label className="absolute top-4 right-4 z-10 px-3.5 py-2 rounded-xl bg-black/75 hover:bg-black text-white border border-white/25 backdrop-blur-md text-xs font-serif font-bold flex items-center gap-1.5 cursor-pointer shadow-lg">
              <Camera className="w-4 h-4 text-amber-300" />
              <span>{section.image ? 'Cambiar Foto Principal' : 'Subir Foto Principal'}</span>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) handleUploadSectionImage(file);
                }}
                className="hidden"
              />
            </label>

            <div className="absolute bottom-0 inset-x-0 p-6 sm:p-10 text-white">
              {section.badge && (
                <span className="text-xs font-serif uppercase tracking-widest text-amber-300 block mb-2">
                  {section.badge}
                </span>
              )}
              <h2 className="text-2xl sm:text-4xl font-serif font-normal leading-tight mb-2">
                {section.title}
              </h2>
              <p className="text-xs sm:text-sm text-white/90 max-w-2xl leading-relaxed">
                {section.description}
              </p>
              {section.buttonText && (
                <div className="pt-4">
                  <button
                    type="button"
                    onClick={handleButtonClick}
                    style={{ backgroundColor: state.theme.primaryColor }}
                    className="px-6 py-2.5 rounded-full text-white text-xs font-serif uppercase tracking-wider font-bold shadow-md inline-flex items-center gap-2 cursor-pointer"
                  >
                    <span>{section.buttonText}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>
          </div>

          {galleryList.length > 0 && (
            <div className="p-6 grid grid-cols-1 sm:grid-cols-3 gap-4 bg-[#faf7f2]">
              {galleryList.map((imgUrl, i) => (
                <div key={i} className="h-48 rounded-2xl overflow-hidden border border-[#ded2be] bg-white">
                  <img
                    src={imgUrl}
                    alt={`${section.title} ${i + 1}`}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    );
  }

  // LAYOUT 1: Feature Split (Editorial 2-Column presentation with Photo Upload)
  if (section.layout === 'feature_split') {
    return (
      <section className="py-14 sm:py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-12 items-center bg-white border border-[#ded2be] rounded-3xl p-6 sm:p-10 lg:p-14 shadow-xl shadow-[#8c6f50]/5 relative overflow-hidden">
          <div className="md:col-span-7 space-y-4 sm:space-y-6">
            {section.badge && (
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#f2ebd9] border border-[#ded2be] text-[10px] sm:text-xs font-semibold uppercase tracking-widest text-[#543d2b]">
                <Sparkles
                  style={{ color: state.theme.primaryColor }}
                  className="w-3.5 h-3.5"
                />
                <span>{section.badge}</span>
              </div>
            )}

            <h2
              style={{ color: state.theme.textHeadingColor }}
              className="text-2xl sm:text-3xl lg:text-4xl font-serif tracking-tight leading-tight font-normal"
            >
              {section.title}
            </h2>

            {section.subtitle && (
              <p
                style={{ color: state.theme.primaryColor }}
                className="text-xs sm:text-sm font-serif italic"
              >
                {section.subtitle}
              </p>
            )}

            <p className="text-xs sm:text-sm lg:text-base text-[#6b5844] font-normal leading-relaxed font-sans">
              {section.description}
            </p>

            {section.cards && section.cards.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                {section.cards.map((c, idx) => (
                  <div key={idx} className="p-3 rounded-2xl bg-[#faf7f2] border border-[#ded2be] space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-lg">{c.icon || '✦'}</span>
                      <h4
                        style={{ color: state.theme.textHeadingColor }}
                        className="font-serif font-bold text-xs"
                      >
                        {c.title}
                      </h4>
                    </div>
                    <p className="text-[11px] text-[#6b5844]">{c.description}</p>
                  </div>
                ))}
              </div>
            )}

            {section.buttonText && (
              <div className="pt-2">
                <button
                  type="button"
                  onClick={handleButtonClick}
                  style={{ backgroundColor: state.theme.primaryColor }}
                  className="px-6 py-3 rounded-full text-white text-xs font-serif uppercase tracking-wider font-bold shadow-md transition-all flex items-center gap-2 cursor-pointer hover:scale-105"
                >
                  <span>{section.buttonText}</span>
                  <ArrowRight className="w-3.5 h-3.5 text-white" />
                </button>
              </div>
            )}
          </div>

          <div className="md:col-span-5 relative rounded-3xl bg-gradient-to-br from-[#fbf9f5] via-[#f7f2e8] to-[#f2ebd9] border border-[#ded2be] overflow-hidden min-h-[260px] flex flex-col items-center justify-center">
            {section.image ? (
              <img
                src={section.image}
                alt={section.title}
                referrerPolicy="no-referrer"
                className="w-full h-72 object-cover"
              />
            ) : (
              <div className="p-6 sm:p-8 text-center flex flex-col items-center justify-center">
                <span className="text-6xl sm:text-7xl mb-3 transform hover:scale-110 transition-transform select-none">
                  {section.highlightEmoji || '🥟'}
                </span>
                <span className="font-serif text-sm text-[#543d2b] font-bold">
                  {section.title}
                </span>
                {section.badge && (
                  <span
                    style={{ color: state.theme.primaryColor }}
                    className="text-[10px] uppercase font-serif tracking-widest mt-1"
                  >
                    {section.badge}
                  </span>
                )}
              </div>
            )}

            {/* Direct Upload Photo Button */}
            <label className="absolute top-3 right-3 px-3 py-1.5 rounded-xl bg-black/70 hover:bg-black/90 text-white border border-white/25 backdrop-blur-md text-[11px] font-serif font-bold flex items-center gap-1.5 cursor-pointer shadow-md">
              <Camera className="w-3.5 h-3.5 text-amber-300" />
              <span>{section.image ? 'Cambiar Foto' : 'Subir Foto'}</span>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) handleUploadSectionImage(file);
                }}
                className="hidden"
              />
            </label>
          </div>
        </div>
      </section>
    );
  }

  // LAYOUT 2: Banner CTA (High impact promo/call to action strip with optional background photo)
  if (section.layout === 'banner_cta') {
    return (
      <section className="py-12 sm:py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div
          style={{ backgroundColor: state.theme.primaryColor }}
          className="p-6 sm:p-10 lg:p-12 rounded-3xl text-white shadow-2xl flex flex-col md:flex-row items-center justify-between gap-6 sm:gap-8 border border-black/10 relative overflow-hidden transition-colors duration-300"
        >
          {section.image && (
            <>
              <img
                src={section.image}
                alt={section.title}
                referrerPolicy="no-referrer"
                className="absolute inset-0 w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-black/65" />
            </>
          )}

          <div className="space-y-3 max-w-2xl text-center md:text-left relative z-10">
            {section.badge && (
              <span className="inline-block bg-white/20 text-white px-3.5 py-1 rounded-full text-[10px] font-serif uppercase tracking-wider border border-white/25">
                {section.badge}
              </span>
            )}
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-serif text-white font-normal leading-tight">
              {section.title}
            </h2>
            <p className="text-xs sm:text-sm text-[#f2e6d6] leading-relaxed font-sans">
              {section.description}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 relative z-10 shrink-0">
            <label className="px-4 py-3 rounded-full bg-black/50 hover:bg-black/75 text-white border border-white/25 text-xs font-serif font-bold flex items-center gap-1.5 cursor-pointer">
              <Camera className="w-3.5 h-3.5 text-amber-300" />
              <span>{section.image ? 'Cambiar Fondo' : 'Subir Foto de Fondo'}</span>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) handleUploadSectionImage(file);
                }}
                className="hidden"
              />
            </label>

            {section.buttonText && (
              <button
                type="button"
                onClick={handleButtonClick}
                style={{ color: state.theme.textHeadingColor }}
                className="px-7 py-3.5 bg-white hover:bg-[#faf7f2] text-xs font-serif font-bold uppercase tracking-wider rounded-full shadow-lg transition-all flex items-center gap-2 cursor-pointer shrink-0 hover:scale-105 whitespace-nowrap"
              >
                <span>{section.buttonText}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      </section>
    );
  }

  // LAYOUT 3: Grid Cards (Benefit/Feature cards)
  if (section.layout === 'grid_cards') {
    return (
      <section className="py-14 sm:py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-12">
          {section.badge && (
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#f2ebd9] border border-[#ded2be] text-xs font-semibold uppercase tracking-widest text-[#543d2b] mb-3">
              <Sparkles
                style={{ color: state.theme.primaryColor }}
                className="w-3.5 h-3.5"
              />
              <span>{section.badge}</span>
            </div>
          )}
          <h2
            style={{ color: state.theme.textHeadingColor }}
            className="text-3xl sm:text-4xl font-serif mb-3 font-normal"
          >
            {section.title}
          </h2>
          <p className="text-xs sm:text-sm text-[#6b5844] font-normal font-sans">
            {section.description}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
          {(section.cards && section.cards.length > 0
            ? section.cards
            : [
                { id: '1', icon: '✦', title: 'Excelencia de Origen', description: 'Selección de materias primas ecuatorianas de la Sierra y la Costa.' },
                { id: '2', icon: '🏺', title: 'Elaboración de Obrador', description: 'Guisos tradicionales a fuego lento y repulgue artesanal manual.' },
                { id: '3', icon: '📦', title: 'Cofres Térmicos Satinados', description: 'Presentación exclusiva diseñada para preservar el hojaldre crujiente.' },
              ]
          ).map((card, idx) => (
            <div
              key={idx}
              className="p-6 sm:p-7 rounded-3xl bg-white border border-[#ded2be] hover:shadow-xl transition-all duration-300 flex flex-col justify-between"
            >
              <div>
                {card.image ? (
                  <img
                    src={card.image}
                    alt={card.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-40 object-cover rounded-2xl mb-4 border border-[#ded2be]"
                  />
                ) : (
                  <span className="text-3xl mb-3 block">{card.icon || '✦'}</span>
                )}
                <h3
                  style={{ color: state.theme.textHeadingColor }}
                  className="text-lg font-serif mb-2 font-normal"
                >
                  {card.title}
                </h3>
                <p className="text-xs text-[#6b5844] leading-relaxed font-sans">
                  {card.description}
                </p>
              </div>
            </div>
          ))}
        </div>

        {section.buttonText && (
          <div className="text-center pt-8">
            <button
              type="button"
              onClick={handleButtonClick}
              style={{ backgroundColor: state.theme.primaryColor }}
              className="px-6 py-3 rounded-full text-white text-xs font-serif uppercase tracking-wider font-bold shadow-md transition-all inline-flex items-center gap-2 cursor-pointer hover:scale-105"
            >
              <span>{section.buttonText}</span>
              <ArrowRight className="w-3.5 h-3.5 text-white" />
            </button>
          </div>
        )}
      </section>
    );
  }

  // LAYOUT 4: Text Quote (Editorial Manifesto / Chef Quote)
  return (
    <section className="py-14 sm:py-20 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto text-center">
      <div className="p-8 sm:p-12 rounded-3xl bg-gradient-to-b from-[#fbf9f5] via-[#f7f2e8] to-[#f2ebd9] border border-[#ded2be] shadow-lg relative">
        <Quote
          style={{ color: state.theme.primaryColor }}
          className="w-10 sm:w-12 h-10 sm:h-12 mx-auto mb-4 opacity-75"
        />
        {section.badge && (
          <span className="text-[10px] font-serif uppercase tracking-[0.25em] text-[#8c6f50] font-bold block mb-2">
            {section.badge}
          </span>
        )}
        <h2
          style={{ color: state.theme.textHeadingColor }}
          className="text-2xl sm:text-3xl font-serif font-normal italic leading-relaxed mb-4"
        >
          &ldquo;{section.description || section.title}&rdquo;
        </h2>

        {(section.quoteAuthor || section.subtitle) && (
          <div className="pt-3 border-t border-[#ded2be] max-w-xs mx-auto">
            <div
              style={{ color: state.theme.textHeadingColor }}
              className="font-serif font-bold text-sm"
            >
              {section.quoteAuthor || section.subtitle}
            </div>
            {section.quoteRole && (
              <div className="text-[10px] text-[#7a6a58] font-sans">
                {section.quoteRole}
              </div>
            )}
          </div>
        )}

        {section.buttonText && (
          <div className="pt-6">
            <button
              type="button"
              onClick={handleButtonClick}
              style={{ backgroundColor: state.theme.primaryColor }}
              className="px-6 py-2.5 rounded-full text-white text-xs font-serif uppercase tracking-wider font-bold shadow-md transition-all inline-flex items-center gap-2 cursor-pointer hover:scale-105"
            >
              <span>{section.buttonText}</span>
              <ArrowRight className="w-3.5 h-3.5 text-white" />
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
