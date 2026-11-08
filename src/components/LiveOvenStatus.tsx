import { useState, useEffect } from 'react';
import { Clock } from 'lucide-react';
import { useCustomization } from '../context/CustomizationContext';

export default function LiveOvenStatus() {
  const { state } = useCustomization();
  const [secondsLeft, setSecondsLeft] = useState(482);
  const [currentBatch, setCurrentBatch] = useState(state.oven.initialBatch || 24);

  useEffect(() => {
    setCurrentBatch(state.oven.initialBatch || 24);
  }, [state.oven.initialBatch]);

  useEffect(() => {
    const timer = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setCurrentBatch((b) => b + 1);
          return (state.oven.intervalMinutes || 30) * 60;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [state.oven.intervalMinutes]);

  if (!state.oven.enabled) return null;

  const mins = Math.floor(secondsLeft / 60);
  const secs = secondsLeft % 60;
  const timeFormatted = `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;

  return (
    <div 
      style={{ backgroundColor: state.theme.primaryHoverColor }}
      className="text-[#FFFBF0] border-b border-black/15 py-3.5 px-4 sm:px-6 lg:px-8 shadow-inner transition-colors duration-300"
    >
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4 text-xs font-sans">
        {/* Left: Oven Status */}
        <div className="flex items-center gap-3">
          <div className="relative flex h-2.5 w-2.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#FFF4D1] opacity-75" />
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[#FFFBF0]" />
          </div>
          <div>
            <span className="font-serif tracking-widest text-[#FFFBF0] uppercase text-[11px] block">
              Atelier Gastronomique · Hornos de Piedra Volcánica a {state.oven.temperature}°C
            </span>
            <span className="text-[#EADFC2] text-[10px]">
              Tanda de horneado #{currentBatch} en curso · Hojaldrado al punto
            </span>
          </div>
        </div>

        {/* Center: Live Countdown */}
        <div className="flex items-center gap-2.5 bg-white/15 px-4 py-1.5 rounded-full border border-white/20">
          <Clock className="w-3.5 h-3.5 text-[#FFFBF0] shrink-0" />
          <span className="text-[#FFF4D1] text-[11px]">Próxima hornada dorada en:</span>
          <span className="font-mono text-white font-bold text-xs tracking-wider tabular-nums">
            {timeFormatted} min
          </span>
        </div>

        {/* Right: Accolades */}
        <div className="flex items-center gap-4 text-[#EADFC2] text-[11px]">
          <span className="hidden lg:inline">✦ Quito · Cumbayá · Samborondón</span>
          <span className="hidden sm:inline text-white/30">·</span>
          <span>✦ Hornos Volcánicos Andinos & Takeaway de Autor</span>
        </div>
      </div>
    </div>
  );
}
