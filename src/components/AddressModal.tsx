import { useState } from 'react';
import { X, MapPin, Search, Check, Bike } from 'lucide-react';

interface AddressModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentAddress: string;
  onSelectAddress: (address: string) => void;
}

export default function AddressModal({
  isOpen,
  onClose,
  currentAddress,
  onSelectAddress,
}: AddressModalProps) {
  const [searchInput, setSearchInput] = useState('');

  if (!isOpen) return null;

  const popularZones = [
    'Av. República del Salvador y Naciones Unidas, La Carolina, Quito',
    'Av. González Suárez y Orellana, Bellavista, Quito',
    'Av. Pampite, Parque Central de Cumbayá, Quito',
    'Vía Interoceánica Km 14, Tumbaco / Puembo, Quito',
    'Av. General Enríquez, Valle de Los Chillos (San Rafael), Quito',
    'Av. Samborondón Km 2.5, La Puntilla, Samborondón (Guayaquil)',
  ];

  const handleSave = (addr: string) => {
    onSelectAddress(addr);
    onClose();
  };

  return (
    <div data-lenis-prevent="true" className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-900/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div 
        data-lenis-prevent="true"
        className="w-full max-w-lg bg-white border border-[#EADFC2] rounded-3xl p-7 sm:p-9 shadow-2xl relative text-[#0F0C09] animate-in zoom-in-95 duration-200 max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-full text-[#8a7966] hover:text-[#0F0C09] hover:bg-[#FFFBF0] transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 rounded-full bg-[#FFF4D1] text-[#B98200] flex items-center justify-center border border-[#EADFC2]">
            <MapPin className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-2xl font-serif text-[#0F0C09] font-normal">
              Zona de Entrega en Ecuador
            </h3>
            <p className="text-xs text-[#7a6a58] font-sans">
              Servicio de transporte térmico protegido en Quito, Valles (Cumbayá / Los Chillos) y Samborondón
            </p>
          </div>
        </div>

        <div className="my-6">
          <label className="block text-xs font-serif text-[#5c4a35] mb-2">
            Indique avenida, calle, edificio o sector en Ecuador:
          </label>
          <div className="relative">
            <Search className="w-4 h-4 text-[#B98200] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Ej: Av. República del Salvador N36-84, Quito..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              className="w-full pl-10 pr-4 py-3 text-xs rounded-2xl bg-[#FFFBF0] border border-[#EADFC2] text-[#0F0C09] focus:outline-none focus:border-[#B98200]"
            />
          </div>
          {searchInput.trim().length > 3 && (
            <button
              onClick={() => handleSave(searchInput.trim())}
              className="mt-2 w-full py-2.5 px-4 bg-[#211c18] text-[#FFCD00] text-xs font-serif uppercase tracking-wider rounded-xl hover:bg-[#38312b] transition-colors flex items-center justify-center gap-2"
            >
              <Check className="w-4 h-4" />
              <span>Confirmar "{searchInput}"</span>
            </button>
          )}
        </div>

        <div>
          <div className="text-[10px] font-serif uppercase tracking-[0.2em] text-[#B98200] mb-2 font-bold">
            Zonas de entrega preferente (30-40 min):
          </div>
          <div className="space-y-2 max-h-48 overflow-y-auto font-sans">
            {popularZones.map((zone, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => handleSave(zone)}
                className={`w-full p-3 rounded-xl border text-left text-xs flex items-center justify-between transition-colors cursor-pointer ${
                  currentAddress === zone
                    ? 'bg-[#FFFBF0] border-[#B98200] text-[#0F0C09] font-semibold'
                    : 'bg-[#FFFBF0] border-[#EADFC2] text-[#5c4a35] hover:bg-white'
                }`}
              >
                <div className="flex items-center gap-2 truncate">
                  <MapPin className="w-3.5 h-3.5 text-[#B98200] shrink-0" />
                  <span className="truncate">{zone}</span>
                </div>
                {currentAddress === zone && <Check className="w-4 h-4 text-[#B98200]" />}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-6 pt-4 border-t border-[#FFF4D1] flex items-center justify-between text-xs text-[#7a6a58] font-serif italic">
          <span className="flex items-center gap-1.5">
            <Bike className="w-3.5 h-3.5 text-[#B98200]" /> Envíos protegidos a temperatura de horno
          </span>
          <span>Quito · Cumbayá · Samborondón</span>
        </div>
      </div>
    </div>
  );
}
