import React, { useState } from 'react';
import {
  Camera,
  Upload,
  Maximize2,
  ArrowRight,
  Plus,
  X,
  Trash2,
  Image as ImageIcon,
} from 'lucide-react';
import { useCustomization } from '../context/CustomizationContext';
import { GalleryItem } from '../types/restaurant';
import { soundFx } from '../utils/audioEffects';

interface PhotoGallerySectionProps {
  onOpenAdminGallery?: () => void;
}

function GalleryFallbackArtwork({ item }: { item: GalleryItem }) {
  const id = item.id;

  if (id === 'gal-1' || item.category === 'obrador') {
    return (
      <svg
        viewBox="0 0 600 380"
        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <radialGradient id={`oven-glow-${id}`} cx="50%" cy="48%" r="60%">
            <stop offset="0%" stopColor="#ff9d2e" />
            <stop offset="45%" stopColor="#9e3814" />
            <stop offset="100%" stopColor="#1b110c" />
          </radialGradient>
          <linearGradient id={`stone-arch-${id}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#4a382b" />
            <stop offset="100%" stopColor="#261c15" />
          </linearGradient>
        </defs>
        <rect width="600" height="380" fill="#1b120c" />
        {/* Volcanic Stone Oven Arch */}
        <path
          d="M 80 340 L 80 170 C 80 65, 520 65, 520 170 L 520 340 Z"
          fill={`url(#stone-arch-${id})`}
          stroke="#c5a880"
          strokeWidth="2"
        />
        {/* Glowing Oven Chamber */}
        <path
          d="M 125 320 L 125 185 C 125 105, 475 105, 475 185 L 475 320 Z"
          fill={`url(#oven-glow-${id})`}
        />
        {/* Volcanic Stone Hearth Floor */}
        <rect x="70" y="310" width="460" height="36" rx="8" fill="#3b2c22" stroke="#8c6f50" strokeWidth="1.5" />
        {/* Wooden Peel with Golden Empanadas */}
        <g transform="translate(300, 275)">
          <ellipse cx="0" cy="0" rx="145" ry="38" fill="#c98a4b" stroke="#6e3f19" strokeWidth="2" />
          {/* 3 Golden Empanadas */}
          {[-78, 0, 78].map((cx, i) => (
            <g key={i} transform={`translate(${cx}, -6)`}>
              <path
                d="M -32 8 C -32 -18, 32 -18, 32 8 C 30 16, -30 16, -32 8 Z"
                fill="#f3b34c"
                stroke="#783f12"
                strokeWidth="1.5"
              />
              <circle cx="0" cy="-1" r="6" fill="#7a1f1d" />
            </g>
          ))}
        </g>
        {/* Warm Ember Sparks */}
        <circle cx="210" cy="160" r="3" fill="#ffdd75" opacity="0.8" />
        <circle cx="380" cy="145" r="2.5" fill="#ffdd75" opacity="0.7" />
        <circle cx="290" cy="130" r="3.5" fill="#ffae42" opacity="0.85" />
      </svg>
    );
  }

  if (id === 'gal-2' || item.category === 'productos') {
    return (
      <svg
        viewBox="0 0 600 380"
        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <radialGradient id={`box-bg-${id}`} cx="50%" cy="45%" r="65%">
            <stop offset="0%" stopColor="#4f3827" />
            <stop offset="100%" stopColor="#1e150f" />
          </radialGradient>
        </defs>
        <rect width="600" height="380" fill={`url(#box-bg-${id})`} />
        {/* Luxury Satin Coffret */}
        <rect
          x="110"
          y="65"
          width="380"
          height="245"
          rx="20"
          fill="#2b1d14"
          stroke="#d4af37"
          strokeWidth="2.5"
        />
        <rect
          x="128"
          y="83"
          width="344"
          height="209"
          rx="12"
          fill="#f5ecdc"
          stroke="#c5a880"
          strokeWidth="1.5"
        />
        {/* 6 Golden Empanadas Inside Box */}
        {[0, 1, 2, 3, 4, 5].map((idx) => {
          const col = idx % 3;
          const row = Math.floor(idx / 3);
          const x = 185 + col * 92;
          const y = 140 + row * 92;
          return (
            <g key={idx} transform={`translate(${x}, ${y})`}>
              <rect x="-38" y="-34" width="76" height="68" rx="10" fill="#ebe0cc" stroke="#d5c4a8" />
              <ellipse
                cx="0"
                cy="0"
                rx="30"
                ry="18"
                transform="rotate(-12)"
                fill="#df983e"
                stroke="#784212"
                strokeWidth="1.5"
              />
              <circle cx="0" cy="0" r="6.5" fill="#7a2020" />
            </g>
          );
        })}
        {/* Sauce Jars on Right */}
        <g transform="translate(432, 132)">
          <circle cx="0" cy="0" r="18" fill="#4d6b3c" stroke="#ffffff" strokeWidth="2.5" />
          <circle cx="0" cy="52" r="18" fill="#c94a30" stroke="#ffffff" strokeWidth="2.5" />
          <circle cx="0" cy="104" r="18" fill="#d9933d" stroke="#ffffff" strokeWidth="2.5" />
        </g>
      </svg>
    );
  }

  if (item.category === 'eventos') {
    return (
      <svg
        viewBox="0 0 600 380"
        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
        xmlns="http://www.w3.org/2000/svg"
      >
        <rect width="600" height="380" fill="#231913" />
        <ellipse cx="300" cy="230" rx="240" ry="95" fill="#dfd3be" stroke="#c5a880" strokeWidth="3" />
        <ellipse cx="300" cy="222" rx="215" ry="80" fill="#f7f1e5" />
        {/* Tiered Brass Platter */}
        <ellipse cx="300" cy="165" rx="135" ry="46" fill="#d4af37" stroke="#8c6918" strokeWidth="2" />
        <rect x="294" y="110" width="12" height="110" fill="#b8860b" />
        <ellipse cx="300" cy="110" rx="95" ry="32" fill="#e6c365" stroke="#8c6918" strokeWidth="2" />
        {/* Empanadas on Platter */}
        {[-70, -25, 25, 70].map((dx, i) => (
          <ellipse
            key={i}
            cx={300 + dx}
            cy={162}
            rx="22"
            ry="13"
            fill="#d9923b"
            stroke="#6e3b0e"
            strokeWidth="1.5"
          />
        ))}
        {[-40, 0, 40].map((dx, i) => (
          <ellipse
            key={i}
            cx={300 + dx}
            cy={106}
            rx="20"
            ry="12"
            fill="#e09f43"
            stroke="#6e3b0e"
            strokeWidth="1.5"
          />
        ))}
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 600 380"
      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <linearGradient id={`boutique-${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#3d2c20" />
          <stop offset="100%" stopColor="#1c140e" />
        </linearGradient>
      </defs>
      <rect width="600" height="380" fill={`url(#boutique-${id})`} />
      {/* Boutique Architectural Frame */}
      <rect x="75" y="45" width="450" height="290" rx="18" fill="#2c2017" stroke="#c5a880" strokeWidth="2" />
      <rect x="105" y="75" width="390" height="65" rx="10" fill="#1e150f" stroke="#d4af37" strokeWidth="1.5" />
      <text
        x="300"
        y="115"
        textAnchor="middle"
        fill="#f5e3b8"
        fontSize="24"
        fontFamily="serif"
        letterSpacing="5"
      >
        SATUCO · ECUADOR
      </text>
      {/* Warm Illuminated Pastry Display Windows */}
      <rect x="105" y="160" width="185" height="145" rx="12" fill="#f6efe2" stroke="#c5a880" strokeWidth="2" />
      <rect x="310" y="160" width="185" height="145" rx="12" fill="#f6efe2" stroke="#c5a880" strokeWidth="2" />
      {/* Display Trays */}
      <ellipse cx="197" cy="245" rx="68" ry="26" fill="#d9933d" stroke="#784212" strokeWidth="1.5" />
      <ellipse cx="402" cy="245" rx="68" ry="26" fill="#d9933d" stroke="#784212" strokeWidth="1.5" />
    </svg>
  );
}

export default function PhotoGallerySection({ onOpenAdminGallery }: PhotoGallerySectionProps) {
  const { state, saveGalleryItem, addGalleryItem, deleteGalleryItem } = useCustomization();
  const [selectedCategory, setSelectedCategory] = useState<string>('todos');
  const [lightboxItem, setLightboxItem] = useState<GalleryItem | null>(null);
  const [isAddingModalOpen, setIsAddingModalOpen] = useState(false);

  // New Gallery Card state
  const [newTitle, setNewTitle] = useState('');
  const [newSubtitle, setNewSubtitle] = useState('');
  const [newDescription, setNewDescription] = useState('');
  const [newCategory, setNewCategory] = useState<GalleryItem['category']>('productos');
  const [newBadge, setNewBadge] = useState('Destacado');
  const [newImage, setNewImage] = useState<string>('');
  const [newFeaturedWide, setNewFeaturedWide] = useState(false);

  const galleryItems = state.galleryItems || [];

  const filteredItems =
    selectedCategory === 'todos'
      ? galleryItems
      : galleryItems.filter((item) => item.category === selectedCategory);

  const handleUploadImageForItem = (item: GalleryItem, file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        const updated = { ...item, image: reader.result };
        saveGalleryItem(updated);
        if (lightboxItem?.id === item.id) {
          setLightboxItem(updated);
        }
        soundFx.playBell();
      }
    };
    reader.readAsDataURL(file);
  };

  const handleCreateNewCard = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    addGalleryItem({
      title: newTitle.trim(),
      subtitle: newSubtitle.trim() || 'Galería Oficial SATUCO Ecuador',
      description:
        newDescription.trim() ||
        'Fotografía oficial de nuestras creaciones artesanales ecuatorianas horneadas al momento.',
      category: newCategory,
      badge: newBadge.trim() || 'SATUCO Ecuador',
      image: newImage || undefined,
      ctaText: 'Ver Catálogo',
      ctaLink: '#catalogo',
      featuredWide: newFeaturedWide,
    });
    soundFx.playBell();
    setNewTitle('');
    setNewSubtitle('');
    setNewDescription('');
    setNewImage('');
    setNewFeaturedWide(false);
    setIsAddingModalOpen(false);
  };

  return (
    <section id="galeria-visual" className="py-16 sm:py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10 sm:mb-12">
        <div className="max-w-2xl">
          <div className="flex items-center gap-2 text-xs font-serif uppercase tracking-widest text-[#8c6f50] mb-2">
            <span>Lookbook & Galería Fotográfica</span>
            <span>·</span>
            <span>100% Personalizable con tus Fotos</span>
          </div>
          <h2
            style={{ color: state.theme.textHeadingColor }}
            className="text-3xl sm:text-4xl lg:text-5xl font-serif tracking-tight leading-tight font-normal"
          >
            Galería Visual del Obrador & Banners
          </h2>
          <p className="text-xs sm:text-sm text-[#6b5844] font-sans mt-2 leading-relaxed">
            Explora nuestras fotografías de producto, horno de piedra volcánica, cofres de regalo y sucursales en Ecuador. Puedes <strong>subir tus propias fotos en cualquier recuadro</strong> haciendo clic en <em>"Subir Foto"</em> o agregar nuevos bloques visuales.
          </p>
        </div>

        {/* Category Filter + Add New Image Block CTA */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setIsAddingModalOpen(true)}
            style={{ backgroundColor: state.theme.primaryColor }}
            className="px-4 py-2.5 rounded-xl text-white text-xs font-serif font-bold uppercase tracking-wider shadow-sm hover:opacity-95 transition-all flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>+ Subir Nuevo Banner / Foto</span>
          </button>

          {onOpenAdminGallery && (
            <button
              type="button"
              onClick={onOpenAdminGallery}
              className="px-3.5 py-2.5 rounded-xl bg-white hover:bg-[#f2ebd9] text-[#543d2b] border border-[#ded2be] text-xs font-serif font-bold transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
            >
              <Camera className="w-3.5 h-3.5 text-[#8c6f50]" />
              <span>Gestor de Fotos</span>
            </button>
          )}
        </div>
      </div>

      {/* Interactive Filter Tabs */}
      <div className="flex items-center gap-1.5 p-1.5 bg-[#f5efe6] border border-[#ded2be] rounded-2xl w-fit max-w-full overflow-x-auto no-scrollbar mb-8">
        {[
          { id: 'todos', label: `Todas las Fotos (${galleryItems.length})` },
          { id: 'productos', label: 'Empanadas & Cofres' },
          { id: 'obrador', label: 'Horno & Ingredientes' },
          { id: 'eventos', label: 'Eventos & Catering' },
          { id: 'sucursales', label: 'Locales en Ecuador' },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => {
              setSelectedCategory(tab.id);
              soundFx.playBoxDrop();
            }}
            className={`px-3.5 py-2 rounded-xl text-xs font-serif transition-all cursor-pointer whitespace-nowrap shrink-0 ${
              selectedCategory === tab.id
                ? 'bg-white text-[#543d2b] font-bold shadow-xs'
                : 'text-[#7a6a58] hover:text-[#543d2b]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Bento / Masonry Visual Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-6">
        {filteredItems.map((item, idx) => {
          const isWide = item.featuredWide || idx % 5 === 0;
          const colSpanClass = isWide ? 'lg:col-span-7' : 'lg:col-span-5';

          return (
            <div
              key={item.id}
              className={`${colSpanClass} group bg-white border border-[#ded2be] rounded-3xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col justify-between`}
            >
              {/* Visual Frame */}
              <div className="relative h-64 sm:h-72 lg:h-80 w-full overflow-hidden bg-[#211711]">
                {item.image ? (
                  <img
                    src={item.image}
                    alt={item.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                  />
                ) : (
                  <GalleryFallbackArtwork item={item} />
                )}

                {/* Measured Gradient Scrim for Legibility */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent pointer-events-none" />

                {/* Top Action Bar on Image: Direct Upload Photo + Lightbox Expand */}
                <div className="absolute top-3.5 left-3.5 right-3.5 flex items-center justify-between gap-2 z-10">
                  <span className="text-[11px] font-serif text-amber-200 tracking-wider uppercase drop-shadow-xs">
                    {item.badge || 'SATUCO Ecuador'}
                  </span>

                  <div className="flex items-center gap-1.5">
                    {/* Direct 1-Click Photo Upload Button */}
                    <label
                      onClick={(e) => e.stopPropagation()}
                      className="px-3 py-1.5 rounded-xl bg-black/70 hover:bg-black/90 text-white border border-white/25 backdrop-blur-md text-[11px] font-serif font-bold flex items-center gap-1.5 cursor-pointer transition-all shadow-md"
                      title="Subir o cambiar la foto de este recuadro desde tu computadora o celular"
                    >
                      <Camera className="w-3.5 h-3.5 text-amber-300" />
                      <span>{item.image ? 'Cambiar Foto' : 'Subir Foto'}</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) handleUploadImageForItem(item, file);
                        }}
                        className="hidden"
                      />
                    </label>

                    <button
                      type="button"
                      onClick={() => setLightboxItem(item)}
                      className="p-2 rounded-xl bg-black/65 hover:bg-black/85 text-white border border-white/20 backdrop-blur-md cursor-pointer transition-colors"
                      title="Ver imagen en pantalla completa"
                    >
                      <Maximize2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Bottom Overlay Title inside Image */}
                <div
                  onClick={() => setLightboxItem(item)}
                  className="absolute bottom-0 inset-x-0 p-5 sm:p-6 cursor-pointer"
                >
                  <p className="text-xs text-amber-200/95 font-sans mb-1">{item.subtitle}</p>
                  <h3 className="text-xl sm:text-2xl font-serif text-white font-normal leading-snug">
                    {item.title}
                  </h3>
                </div>
              </div>

              {/* Card Description & Footer CTA */}
              <div className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white">
                <p className="text-xs sm:text-sm text-[#6b5844] font-sans leading-relaxed line-clamp-2 flex-1">
                  {item.description}
                </p>

                <div className="flex items-center gap-2 shrink-0">
                  {item.image && (
                    <button
                      type="button"
                      onClick={() => saveGalleryItem({ ...item, image: undefined })}
                      className="px-2.5 py-1.5 rounded-lg bg-[#faf7f2] hover:bg-rose-50 text-[#7a6a58] hover:text-rose-700 border border-[#ded2be] text-[11px] font-serif cursor-pointer"
                      title="Restaurar ilustración original"
                    >
                      Restaurar
                    </button>
                  )}

                  <a
                    href={item.ctaLink || '#catalogo'}
                    style={{ color: state.theme.primaryColor }}
                    className="text-xs font-serif font-bold uppercase tracking-wider flex items-center gap-1 hover:underline whitespace-nowrap"
                  >
                    <span>{item.ctaText || 'Explorar'}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Lightbox Fullscreen Preview Modal */}
      {lightboxItem && (
        <div
          data-lenis-prevent="true"
          onClick={() => setLightboxItem(null)}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/80 backdrop-blur-md animate-in fade-in duration-200"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-3xl bg-white border border-[#ded2be] rounded-3xl overflow-hidden shadow-2xl"
          >
            <div className="relative h-72 sm:h-96 bg-[#1b120c]">
              {lightboxItem.image ? (
                <img
                  src={lightboxItem.image}
                  alt={lightboxItem.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-contain bg-black"
                />
              ) : (
                <GalleryFallbackArtwork item={lightboxItem} />
              )}
              <button
                type="button"
                onClick={() => setLightboxItem(null)}
                className="absolute top-4 right-4 p-2 rounded-full bg-black/70 text-white hover:bg-black cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <span className="text-xs font-serif uppercase tracking-wider text-[#8c6f50] block">
                    {lightboxItem.subtitle}
                  </span>
                  <h3 className="text-2xl font-serif text-[#543d2b]">{lightboxItem.title}</h3>
                </div>

                <label
                  style={{ backgroundColor: state.theme.primaryColor }}
                  className="px-4 py-2 rounded-xl text-white text-xs font-serif font-bold flex items-center gap-1.5 cursor-pointer shadow-sm"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>Subir Mi Propia Foto Aquí</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) handleUploadImageForItem(lightboxItem, file);
                    }}
                    className="hidden"
                  />
                </label>
              </div>

              <p className="text-sm text-[#6b5844] leading-relaxed">{lightboxItem.description}</p>

              <div className="flex items-center justify-between pt-3 border-t border-[#f0e7d8]">
                <button
                  type="button"
                  onClick={() => {
                    if (confirm(`¿Eliminar "${lightboxItem.title}" de la galería?`)) {
                      deleteGalleryItem(lightboxItem.id);
                      setLightboxItem(null);
                    }
                  }}
                  className="text-xs text-rose-700 hover:underline flex items-center gap-1 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Eliminar este recuadro</span>
                </button>

                <button
                  type="button"
                  onClick={() => setLightboxItem(null)}
                  className="px-5 py-2 rounded-xl bg-[#faf7f2] hover:bg-[#ede4d5] text-[#543d2b] border border-[#ded2be] text-xs font-serif font-bold cursor-pointer"
                >
                  Cerrar Vista
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add New Photo / Banner Modal */}
      {isAddingModalOpen && (
        <div
          data-lenis-prevent="true"
          onClick={() => setIsAddingModalOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/75 backdrop-blur-sm animate-in fade-in duration-200"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg bg-white border border-[#ded2be] rounded-3xl p-6 sm:p-8 shadow-2xl space-y-4 text-[#543d2b] max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between pb-3 border-b border-[#f0e7d8]">
              <div>
                <span className="text-[10px] font-serif uppercase tracking-widest text-[#8c6f50] font-bold block">
                  Galería & Banners SATUCO
                </span>
                <h3 className="text-xl font-serif font-bold text-[#543d2b]">
                  Agregar Nueva Foto o Banner Visual
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsAddingModalOpen(false)}
                className="p-1.5 rounded-full text-[#7a6a58] hover:text-[#543d2b]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateNewCard} className="space-y-4 text-xs">
              {/* Upload Photo Dropzone */}
              <div className="p-4 rounded-2xl bg-[#faf7f2] border-2 border-dashed border-[#c5a880] text-center space-y-2">
                {newImage ? (
                  <div className="space-y-2">
                    <img
                      src={newImage}
                      alt="Vista previa"
                      className="w-full h-44 object-cover rounded-xl border border-[#ded2be]"
                    />
                    <button
                      type="button"
                      onClick={() => setNewImage('')}
                      className="text-xs text-rose-700 font-bold hover:underline"
                    >
                      Quitar foto seleccionada
                    </button>
                  </div>
                ) : (
                  <label className="cursor-pointer block py-4 space-y-2">
                    <ImageIcon className="w-8 h-8 text-[#8c6f50] mx-auto" />
                    <span className="font-serif font-bold text-sm text-[#543d2b] block">
                      Haz clic aquí para subir una foto desde tu celular o computadora
                    </span>
                    <span className="text-[11px] text-[#7a6a58] block">
                      Formatos JPG, PNG o WebP · Se guarda automáticamente en tu navegador
                    </span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        const reader = new FileReader();
                        reader.onload = () => {
                          if (typeof reader.result === 'string') {
                            setNewImage(reader.result);
                          }
                        };
                        reader.readAsDataURL(file);
                      }}
                      className="hidden"
                    />
                  </label>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-serif font-bold mb-1">Título de la Foto / Banner *</label>
                  <input
                    type="text"
                    required
                    placeholder="Ej: Empanadas recién salidas del horno"
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl bg-[#faf7f2] border border-[#ded2be]"
                  />
                </div>
                <div>
                  <label className="block font-serif font-bold mb-1">Categoría:</label>
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value as GalleryItem['category'])}
                    className="w-full px-3.5 py-2 rounded-xl bg-[#faf7f2] border border-[#ded2be]"
                  >
                    <option value="productos">Empanadas & Cofres</option>
                    <option value="obrador">Horno & Ingredientes</option>
                    <option value="eventos">Eventos & Catering</option>
                    <option value="sucursales">Locales en Ecuador</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-serif font-bold mb-1">Subtítulo corto:</label>
                  <input
                    type="text"
                    placeholder="Ej: Promoción especial de fin de semana"
                    value={newSubtitle}
                    onChange={(e) => setNewSubtitle(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl bg-[#faf7f2] border border-[#ded2be]"
                  />
                </div>
                <div>
                  <label className="block font-serif font-bold mb-1">Etiqueta superior:</label>
                  <input
                    type="text"
                    placeholder="Ej: Nuevo en Quito"
                    value={newBadge}
                    onChange={(e) => setNewBadge(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl bg-[#faf7f2] border border-[#ded2be]"
                  />
                </div>
              </div>

              <div>
                <label className="block font-serif font-bold mb-1">Descripción:</label>
                <textarea
                  rows={2}
                  placeholder="Describe la fotografía o promoción..."
                  value={newDescription}
                  onChange={(e) => setNewDescription(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl bg-[#faf7f2] border border-[#ded2be]"
                />
              </div>

              <label className="flex items-center gap-2 cursor-pointer pt-1">
                <input
                  type="checkbox"
                  checked={newFeaturedWide}
                  onChange={(e) => setNewFeaturedWide(e.target.checked)}
                  className="w-4 h-4 accent-[#8c6f50]"
                />
                <span className="font-serif font-bold">Mostrar como Banner Ancho Destacado (7 columnas)</span>
              </label>

              <div className="flex justify-end gap-2 pt-3 border-t border-[#f0e7d8]">
                <button
                  type="button"
                  onClick={() => setIsAddingModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-[#7a6a58] font-serif"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  style={{ backgroundColor: state.theme.primaryColor }}
                  className="px-5 py-2.5 rounded-xl text-white font-serif font-bold uppercase tracking-wider cursor-pointer"
                >
                  Publicar Foto en la Web
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}
