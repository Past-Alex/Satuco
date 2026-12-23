import { ReactNode } from 'react';
import { useCustomization } from '../context/CustomizationContext';
import { CustomCardItem, CustomSection } from '../types/restaurant';
import { changeAt, changeById, safeLink } from '../utils/config';
import Photo from './Photo';
import { AddButton, EditablePhoto, EditableText, PhotoButton, RemoveButton } from './edit';
import { cardClass, outlineButton, primaryButton } from './ui';

interface CustomSectionRendererProps {
  section: CustomSection;
}

const titleClass = 'font-sans font-bold tracking-tight text-2xl sm:text-3xl break-words';
const textClass = 'mt-3 text-base leading-relaxed whitespace-pre-line break-words';

/** Section created by the store owner, always with one of the designed layouts. */
export default function CustomSectionRenderer({ section }: CustomSectionRendererProps) {
  const { editing, edit } = useCustomization();
  const change = (data: Partial<CustomSection>) => edit((config) => ({ customSections: changeById(config.customSections, section.id, data) }));

  const allCards = section.cards ?? [];
  const cards = allCards
    .map((card, index) => ({ card, index }))
    .filter(({ card }) => editing || card.title.trim() || card.description.trim() || card.image);
  const changeCard = (index: number, data: Partial<CustomCardItem>) => change({ cards: changeAt(allCards, index, data) });
  const gallery = section.galleryImages ?? [];

  const wrap = (children: ReactNode, narrow = false) => (
    <section id={section.id} className="scroll-mt-24">
      <div className={`${narrow ? 'max-w-3xl' : 'max-w-7xl'} mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16`}>{children}</div>
    </section>
  );
  const button = (className = primaryButton) =>
    section.buttonText && <a href={safeLink(section.buttonLink)} className={`${className} mt-6`}>{section.buttonText}</a>;
  const badge = section.badge && (
    <p className="mb-2 text-sm font-semibold">
      <EditableText label="Etiqueta" maxLength={60} value={section.badge} onChange={(badge) => change({ badge })} />
    </p>
  );
  const title = (section.title || editing) && (
    <h2 className={titleClass}>
      <EditableText label="Escribe el título" maxLength={90} value={section.title} onChange={(title) => change({ title })} />
    </h2>
  );
  const text = (className: string) =>
    (section.description || editing) && (
      <p className={`${textClass} ${className}`}>
        <EditableText multiline label="Escribe el texto" maxLength={900} value={section.description} onChange={(description) => change({ description })} />
      </p>
    );

  switch (section.layout) {
    case 'image_showcase':
      return wrap(
        <>
          {section.image && (
            <div className="mb-6">
              <EditablePhoto removable src={section.image} maxSide={1600} className="w-full aspect-[4/3] sm:aspect-[21/9] rounded-2xl" onChange={(image) => change({ image })} />
            </div>
          )}
          {badge}
          {title}
          {text('text-muted max-w-2xl')}
          {button()}
          {gallery.length > 0 && (
            <ul className="mt-6 grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
              {gallery.map((image, index) => (
                <li key={index}>
                  <EditablePhoto
                    src={image}
                    className="w-full aspect-[4/3] rounded-2xl"
                    onChange={(photo) => photo && change({ galleryImages: gallery.map((old, i) => (i === index ? photo : old)) })}
                  />
                  <RemoveButton name={`la foto ${index + 1}`} onClick={() => change({ galleryImages: gallery.filter((_, i) => i !== index) })} />
                </li>
              ))}
            </ul>
          )}
          {editing && <PhotoButton className="mt-6" label="Agregar foto" onPhoto={(photo) => change({ galleryImages: [...gallery, photo] })} />}
        </>
      );

    case 'feature_split':
      return wrap(
        <div className={section.image || editing ? 'grid md:grid-cols-2 gap-8 lg:gap-14 items-center' : ''}>
          {(section.image || editing) && (
            <EditablePhoto removable src={section.image} className="w-full aspect-[4/3] rounded-2xl" onChange={(image) => change({ image })} />
          )}
          <div className="min-w-0">
            {badge}
            {title}
            {section.subtitle && (
              <p className="mt-2 text-lg font-semibold">
                <EditableText label="Subtítulo" maxLength={120} value={section.subtitle} onChange={(subtitle) => change({ subtitle })} />
              </p>
            )}
            {text('text-muted max-w-2xl')}
            {cards.length > 0 && (
              <ul className="mt-5 space-y-3">
                {cards.map(({ card, index }) => (
                  <li key={index} className="text-base leading-relaxed">
                    <strong><EditableText label="Título" maxLength={80} value={card.title} onChange={(title) => changeCard(index, { title })} />{!editing && card.title && '.'}</strong>{' '}
                    <EditableText label="Texto" maxLength={300} value={card.description} onChange={(description) => changeCard(index, { description })} />
                  </li>
                ))}
              </ul>
            )}
            {button()}
          </div>
        </div>
      );

    case 'banner_cta':
      return wrap(
        <div className={`relative isolate overflow-hidden rounded-3xl px-6 py-10 sm:p-12 ${section.image ? 'text-white' : 'bg-brand'}`}>
          {section.image && (
            <>
              <Photo src={section.image} alt="" className="absolute inset-0 -z-20 w-full h-full object-cover" />
              <div className="absolute inset-0 -z-10 bg-[#140E08]/75" />
            </>
          )}
          {badge}
          {title}
          {text('max-w-2xl')}
          {button(section.image ? primaryButton : outlineButton)}
          {editing && (
            <div className="mt-6 flex flex-wrap items-center gap-4">
              <PhotoButton maxSide={1600} label={section.image ? 'Cambiar foto de fondo' : 'Agregar foto de fondo'} onPhoto={(image) => change({ image })} />
              {section.image && (
                <button type="button" onClick={() => change({ image: undefined })} className="min-h-11 text-sm font-semibold underline underline-offset-4 cursor-pointer">
                  Quitar foto
                </button>
              )}
            </div>
          )}
        </div>
      );

    case 'grid_cards':
      return wrap(
        <>
          {badge}
          {title}
          {text('text-muted max-w-2xl')}
          {cards.length > 0 && (
            <ul className="mt-6 grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {cards.map(({ card, index }) => (
                <li key={index} className={`${cardClass} overflow-hidden`}>
                  {(card.image || editing) && (
                    <EditablePhoto removable src={card.image} className="w-full aspect-[16/9]" onChange={(image) => changeCard(index, { image })} />
                  )}
                  <div className="p-5">
                    <h3 className="font-sans text-lg font-bold leading-snug">
                      <EditableText label="Título" maxLength={80} value={card.title} onChange={(title) => changeCard(index, { title })} />
                    </h3>
                    <p className="mt-1 text-base leading-relaxed text-muted">
                      <EditableText label="Texto" maxLength={300} value={card.description} onChange={(description) => changeCard(index, { description })} />
                    </p>
                    <RemoveButton name={card.title || 'este recuadro'} onClick={() => change({ cards: allCards.filter((_, i) => i !== index) })} />
                  </div>
                </li>
              ))}
            </ul>
          )}
          {allCards.length < 9 && (
            <AddButton onClick={() => change({ cards: [...allCards, { id: 'card-' + Date.now(), icon: '', title: '', description: '' }] })}>
              Agregar recuadro
            </AddButton>
          )}
          {button()}
        </>
      );

    default: {
      const author = section.quoteAuthor || section.subtitle;
      return wrap(
        <figure className="text-center">
          {badge}
          <blockquote className="font-sans font-bold tracking-tight text-xl sm:text-2xl leading-snug text-balance break-words">
            «<EditableText label="Escribe la frase" maxLength={300} value={section.description || section.title} onChange={(description) => change({ description })} />»
          </blockquote>
          {(author || editing) && (
            <figcaption className="mt-4 text-base">
              <strong><EditableText label="Quién lo dijo" maxLength={80} value={author} onChange={(quoteAuthor) => change({ quoteAuthor })} /></strong>
              {(section.quoteRole || editing) && (
                <span className="mt-1 block text-sm text-muted">
                  <EditableText label="Cargo o lugar (opcional)" maxLength={80} value={section.quoteRole} onChange={(quoteRole) => change({ quoteRole })} />
                </span>
              )}
            </figcaption>
          )}
          {button()}
        </figure>,
        true
      );
    }
  }
}
