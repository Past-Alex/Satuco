import { motion } from 'motion/react';
import { useCustomization } from '../context/CustomizationContext';

export default function MarqueeTicker() {
  const { state } = useCustomization();

  const items = [
    `✦ ${state.restaurantInfo.name.toUpperCase()} · ALTA EMPANADERÍA ECUATORIANA`,
    '✦ MANTEQUILLA PURA DE HACIENDA ANDINA (MACHACHI)',
    '✦ LOMO FINO DE LOS ANDES & SECO DE CHIVO LOJANO',
    '✦ QUESO DE HOJA DE CAYAMBE & MANABA DE CHONE',
    '✦ REPULGUE MANUAL DE ALTA PASTELERÍA QUITEÑA',
    '✦ CACAO FINO DE AROMA ARRIBA NACIONAL 75%',
    '✦ ENVÍOS EN QUITO, CUMBAYÁ Y SAMBORONDÓN',
    '✦ PAGOS CON DEUNA!, PEIGO Y TARJETAS VÍA DATAFAST',
  ];

  return (
    <div 
      style={{ backgroundColor: state.theme.primaryColor }}
      className="relative py-3.5 text-[#fbf9f5] overflow-hidden select-none border-y border-black/10 shadow-xs transition-colors duration-300"
    >
      {/* Side fades */}
      <div 
        style={{ background: `linear-gradient(to right, ${state.theme.primaryColor}, transparent)` }}
        className="absolute left-0 inset-y-0 w-24 z-10 pointer-events-none" 
      />
      <div 
        style={{ background: `linear-gradient(to left, ${state.theme.primaryColor}, transparent)` }}
        className="absolute right-0 inset-y-0 w-24 z-10 pointer-events-none" 
      />

      <motion.div
        className="flex gap-10 whitespace-nowrap text-[11px] font-serif tracking-[0.25em] uppercase text-[#fbf9f5]"
        animate={{ x: [0, -1000] }}
        transition={{
          repeat: Infinity,
          ease: 'linear',
          duration: 35,
        }}
      >
        {[...items, ...items, ...items].map((item, index) => (
          <div key={index} className="flex items-center gap-10">
            <span>{item}</span>
            <span className="text-white/40">·</span>
          </div>
        ))}
      </motion.div>
    </div>
  );
}
