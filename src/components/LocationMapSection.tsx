import { useState } from 'react';
import {
  MapPin,
  Navigation,
  Clock,
  Phone,
  ExternalLink,
  Copy,
  Check,
  Car,
  Train,
  Store,
  Camera,
} from 'lucide-react';
import { useCustomization } from '../context/CustomizationContext';
import { BranchLocation } from '../types/restaurant';
import { soundFx } from '../utils/audioEffects';

export default function LocationMapSection() {
  const { state, saveBranch } = useCustomization();
  const branches = state.branches && state.branches.length > 0 ? state.branches : [];

  const [selectedBranchId, setSelectedBranchId] = useState<string>(branches[0]?.id || 'branch-carolina');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'focused' | 'all'>('focused');

  const activeBranch = branches.find((b) => b.id === selectedBranchId) || branches[0];

  const handleCopyAddress = (branch: BranchLocation) => {
    navigator.clipboard.writeText(branch.address);
    setCopiedId(branch.id);
    soundFx.playBell();
    setTimeout(() => setCopiedId(null), 2500);
  };

  const handleSelectBranch = (branch: BranchLocation) => {
    setSelectedBranchId(branch.id);
    soundFx.playBoxDrop();
  };

  if (branches.length === 0) return null;

  return (
    <section id="ubicacion" className="py-16 sm:py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto scroll-mt-24">
      {/* Editorial Section Header */}
      <div className="text-center max-w-3xl mx-auto mb-10 sm:mb-12">
        <span className="inline-block text-[11px] font-sans font-semibold uppercase tracking-[0.22em] text-[#9A6B00] mb-2">
          Ubicaciones & Recogida en Local ({branches.length} Sucursales en Ecuador)
        </span>

        <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl text-[#1C1712] tracking-tight leading-tight mb-3 font-normal">
          Encuéntranos en Quito, Cumbayá y Samborondón
        </h2>

        <p className="text-sm sm:text-base text-[#16120E]/80 font-sans leading-relaxed">
          Visítanos para disfrutar nuestras empanadas recién salidas del horno o retirar tu pedido en local.
        </p>

        {/* View Mode Toggle: Focused Selector vs All 3 Maps Grid */}
        <div className="mt-6 inline-flex p-1 bg-[#FFF4D1] border border-[#1C1712]/12 rounded-xl">
          <button
            type="button"
            onClick={() => {
              setViewMode('focused');
              soundFx.playBoxDrop();
            }}
            className={`px-4 py-2 rounded-lg text-xs font-sans font-semibold transition-all cursor-pointer ${
              viewMode === 'focused'
                ? 'bg-[#1C1712] text-[#FFFBF0] shadow-2xs'
                : 'text-[#1C1712] hover:bg-white/60'
            }`}
          >
            Vista detallada por sucursal
          </button>
          <button
            type="button"
            onClick={() => {
              setViewMode('all');
              soundFx.playBoxDrop();
            }}
            className={`px-4 py-2 rounded-lg text-xs font-sans font-semibold transition-all cursor-pointer ${
              viewMode === 'all'
                ? 'bg-[#1C1712] text-[#FFFBF0] shadow-2xs'
                : 'text-[#1C1712] hover:bg-white/60'
            }`}
          >
            Ver las 3 ubicaciones a la vez
          </button>
        </div>
      </div>

      {/* MODE 1: FOCUSED INTERACTIVE VIEW WITH BRANCH TABS */}
      {viewMode === 'focused' && activeBranch && (
        <div>
          {/* Branch Selection Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
            {branches.map((branch) => {
              const isSelected = branch.id === activeBranch.id;
              return (
                <button
                  key={branch.id}
                  type="button"
                  onClick={() => handleSelectBranch(branch)}
                  className={`p-5 rounded-2xl border text-left transition-all cursor-pointer flex flex-col justify-between ${
                    isSelected
                      ? 'bg-white border-[#1C1712] ring-2 ring-[#1C1712]/15 shadow-md'
                      : 'bg-[#FFF4D1]/60 border-[#1C1712]/12 hover:bg-white hover:border-[#9A6B00]/45'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <span className="text-[10px] font-sans uppercase tracking-[0.16em] text-[#9A6B00] font-semibold flex items-center gap-1.5">
                        <Store className="w-3.5 h-3.5" />
                        <span>{branch.badge}</span>
                      </span>
                      {isSelected && (
                        <span className="w-2.5 h-2.5 rounded-full bg-[#1C1712]" />
                      )}
                    </div>
                    <h3 className="font-serif text-xl text-[#1C1712] font-normal leading-tight mb-1">
                      {branch.name}
                    </h3>
                    <p className="text-xs text-[#16120E]/70 font-sans line-clamp-1">
                      {branch.address.split(',')[0]}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Active Branch Map + Details Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-stretch">
            {/* Map Column */}
            <div className="lg:col-span-7 bg-white border border-[#1C1712]/12 rounded-3xl p-3.5 sm:p-5 shadow-xs flex flex-col justify-between overflow-hidden relative min-h-[380px] sm:min-h-[460px]">
              <div className="w-full h-full min-h-[320px] sm:min-h-[400px] rounded-2xl overflow-hidden border border-[#1C1712]/10 relative bg-[#FFF4D1]">
                <iframe
                  key={activeBranch.id}
                  title={`Ubicación Google Maps de ${activeBranch.name}`}
                  src={`https://maps.google.com/maps?q=${encodeURIComponent(activeBranch.address)}&t=&z=16&ie=UTF8&iwloc=&output=embed`}
                  className="w-full h-full min-h-[320px] sm:min-h-[400px] border-0"
                  allowFullScreen={false}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />

                {/* Floating Pin Card */}
                <div className="absolute top-3 left-3 bg-[#FFFBF0]/95 backdrop-blur-md px-3.5 py-2 rounded-xl border border-[#1C1712]/15 shadow-xs flex items-center gap-2.5 pointer-events-none">
                  <MapPin className="w-4 h-4 text-[#9A6B00] shrink-0" />
                  <div>
                    <div className="text-xs font-serif font-semibold text-[#1C1712]">{activeBranch.name}</div>
                    <span className="text-[10px] text-[#9A6B00] font-sans font-semibold">
                      {activeBranch.badge}
                    </span>
                  </div>
                </div>
              </div>

              {/* Actions below map */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-4 px-1">
                <span className="text-xs text-[#16120E]/70 font-sans flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-[#9A6B00]" />
                  <span>Mapa interactivo de Google Maps</span>
                </span>

                <div className="flex items-center gap-2">
                  <a
                    href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(activeBranch.address)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-4 py-2.5 rounded-xl bg-[#1C1712] hover:bg-[#0F0C09] text-[#FFFBF0] text-xs font-sans uppercase tracking-[0.14em] font-semibold shadow-2xs transition-colors flex items-center gap-1.5"
                  >
                    <Navigation className="w-3.5 h-3.5 text-[#FFCD00]" />
                    <span>Cómo llegar</span>
                  </a>

                  <a
                    href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(activeBranch.address)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3.5 py-2.5 rounded-xl bg-[#FFFBF0] hover:bg-[#FFF4D1] text-[#1C1712] border border-[#1C1712]/15 text-xs font-sans font-medium transition-colors flex items-center gap-1.5"
                    title="Abrir en Google Maps"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Abrir mapa</span>
                  </a>
                </div>
              </div>
            </div>

            {/* Info Column */}
            <div className="lg:col-span-5 flex flex-col justify-between gap-4 sm:gap-5">
              {/* Branch Storefront Photo + Direct Upload */}
              <div className="relative h-44 rounded-2xl overflow-hidden border border-[#1C1712]/12 bg-[#FFF4D1] shadow-2xs group">
                <img
                  src={activeBranch.image || '/src/assets/images/satuco_obrador_artesanal_1794015856486.jpg'}
                  alt={activeBranch.name}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#16120E]/65 via-transparent to-transparent pointer-events-none" />
                <div className="absolute bottom-3 left-4 right-4 text-[#FFFBF0]">
                  <span className="font-serif text-base block">{activeBranch.name}</span>
                </div>
                <label className="absolute top-3 right-3 px-3 py-1.5 rounded-lg bg-[#16120E]/80 hover:bg-[#16120E] text-[#FFFBF0] text-[10px] font-sans font-medium flex items-center gap-1.5 cursor-pointer opacity-0 group-hover:opacity-100 transition-opacity">
                  <Camera className="w-3.5 h-3.5 text-[#FFCD00]" />
                  <span>{activeBranch.image ? 'Cambiar foto' : 'Subir foto local'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      const reader = new FileReader();
                      reader.onload = () => {
                        if (typeof reader.result === 'string') {
                          saveBranch({ ...activeBranch, image: reader.result });
                          soundFx.playBell();
                        }
                      };
                      reader.readAsDataURL(file);
                    }}
                    className="hidden"
                  />
                </label>
              </div>

              {/* Address Box */}
              <div className="p-6 rounded-2xl bg-white border border-[#1C1712]/12 shadow-2xs space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="text-[10px] font-sans uppercase tracking-[0.18em] text-[#9A6B00] font-semibold block mb-1">
                      {activeBranch.badge}
                    </span>
                    <h3 className="font-serif text-xl text-[#1C1712] font-normal leading-snug">
                      {activeBranch.address}
                    </h3>
                    <p className="text-xs text-[#16120E]/75 mt-1 font-sans leading-relaxed">
                      {activeBranch.tagline}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleCopyAddress(activeBranch)}
                    className="p-2.5 rounded-xl bg-[#FFFBF0] hover:bg-[#FFF4D1] border border-[#1C1712]/15 text-[#1C1712] transition-all cursor-pointer shrink-0"
                    title="Copiar dirección"
                  >
                    {copiedId === activeBranch.id ? (
                      <Check className="w-4 h-4 text-[#9A6B00]" />
                    ) : (
                      <Copy className="w-4 h-4" />
                    )}
                  </button>
                </div>

                <div className="pt-3 border-t border-[#FFF4D1] flex items-center justify-between text-xs">
                  <span className="text-[#16120E]/75 font-sans">Teléfono de atención:</span>
                  <a
                    href={`tel:${activeBranch.phone}`}
                    className="font-sans font-semibold text-[#1C1712] hover:text-[#9A6B00] flex items-center gap-1"
                  >
                    <Phone className="w-3.5 h-3.5 text-[#9A6B00]" />
                    <span>{activeBranch.phone}</span>
                  </a>
                </div>
              </div>

              {/* Schedule Box */}
              <div className="p-5 rounded-2xl bg-[#FFF4D1]/70 border border-[#1C1712]/10 space-y-2">
                <div className="flex items-center gap-2 text-xs font-sans font-semibold text-[#1C1712]">
                  <Clock className="w-4 h-4 text-[#9A6B00]" />
                  <span>Horarios de atención:</span>
                </div>
                <div className="text-xs text-[#16120E]/80 font-sans leading-relaxed">
                  {activeBranch.schedule}
                </div>
              </div>

              {/* Transport Box */}
              <div className="p-5 rounded-2xl bg-white border border-[#1C1712]/12 space-y-3 shadow-2xs">
                <span className="text-[10px] font-sans uppercase tracking-[0.18em] text-[#9A6B00] font-semibold block">
                  Accesos & Parqueadero
                </span>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs font-sans">
                  <div className="p-3 rounded-xl bg-[#FFFBF0] border border-[#1C1712]/10 flex items-center gap-2.5">
                    <Train className="w-4 h-4 text-[#9A6B00] shrink-0" />
                    <div>
                      <div className="font-semibold text-[#1C1712]">Referencia</div>
                      <div className="text-[11px] text-[#16120E]/70">{activeBranch.metro}</div>
                    </div>
                  </div>

                  <div className="p-3 rounded-xl bg-[#FFFBF0] border border-[#1C1712]/10 flex items-center gap-2.5">
                    <Car className="w-4 h-4 text-[#9A6B00] shrink-0" />
                    <div>
                      <div className="font-semibold text-[#1C1712]">Parqueadero</div>
                      <div className="text-[11px] text-[#16120E]/70">{activeBranch.parking}</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODE 2: ALL 3 BRANCHES DISPLAYED IN INDIVIDUAL CARDS WITH FULL MAPS */}
      {viewMode === 'all' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-8">
          {branches.map((branch) => {
            const encodedAddress = encodeURIComponent(branch.address);
            return (
              <div
                key={branch.id}
                className="bg-white border border-[#1C1712]/12 rounded-2xl p-5 shadow-xs flex flex-col justify-between space-y-4"
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[10px] font-sans uppercase tracking-[0.14em] text-[#1C1712] font-semibold bg-[#FFF4D1] px-3 py-1 rounded-md">
                      {branch.badge}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleCopyAddress(branch)}
                      className="p-1.5 rounded-lg bg-[#FFFBF0] hover:bg-[#FFF4D1] text-[#1C1712] cursor-pointer"
                      title="Copiar dirección"
                    >
                      {copiedId === branch.id ? <Check className="w-3.5 h-3.5 text-[#9A6B00]" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>
                  </div>

                  <h3 className="font-serif text-xl text-[#1C1712] font-normal mb-1">
                    {branch.name}
                  </h3>
                  <p className="text-xs text-[#16120E]/75 font-sans mb-3 line-clamp-2">
                    {branch.address}
                  </p>

                  {/* Individual Map Embed */}
                  <div className="w-full h-48 sm:h-52 rounded-xl overflow-hidden border border-[#1C1712]/10 relative mb-3 bg-[#FFF4D1]">
                    <iframe
                      title={`Ubicación Google Maps de ${branch.name}`}
                      src={`https://maps.google.com/maps?q=${encodedAddress}&t=&z=15&ie=UTF8&iwloc=&output=embed`}
                      className="w-full h-full border-0"
                      allowFullScreen={false}
                      loading="lazy"
                    />
                  </div>

                  <div className="space-y-2 text-xs font-sans text-[#16120E]/80">
                    <div className="flex items-center gap-2">
                      <Clock className="w-3.5 h-3.5 text-[#9A6B00] shrink-0" />
                      <span className="truncate">{branch.schedule}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Train className="w-3.5 h-3.5 text-[#9A6B00] shrink-0" />
                      <span className="truncate">{branch.metro}</span>
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t border-[#FFF4D1] flex items-center justify-between gap-2">
                  <a
                    href={`tel:${branch.phone}`}
                    className="text-xs font-sans font-semibold text-[#1C1712] hover:text-[#9A6B00] flex items-center gap-1"
                  >
                    <Phone className="w-3.5 h-3.5 text-[#9A6B00]" />
                    <span>{branch.phone}</span>
                  </a>

                  <a
                    href={`https://www.google.com/maps/dir/?api=1&destination=${encodedAddress}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-4 py-2 rounded-xl bg-[#1C1712] hover:bg-[#0F0C09] text-[#FFFBF0] text-xs font-sans uppercase tracking-wider font-semibold flex items-center gap-1.5 transition-colors"
                  >
                    <Navigation className="w-3.5 h-3.5 text-[#FFCD00]" />
                    <span>Cómo llegar</span>
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
