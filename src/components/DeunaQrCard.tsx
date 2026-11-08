import { useState } from 'react';
import { Copy, Check, Download, Smartphone, ShieldCheck, Building2, QrCode } from 'lucide-react';
import { useCustomization } from '../context/CustomizationContext';
import { soundFx } from '../utils/audioEffects';

interface DeunaQrCardProps {
  amount: number;
  compact?: boolean;
}

export default function DeunaQrCard({ amount, compact = false }: DeunaQrCardProps) {
  const { state } = useCustomization();
  const { deunaConfig } = state;
  const [copiedField, setCopiedField] = useState<string | null>(null);

  const handleCopy = (label: string, value: string) => {
    navigator.clipboard.writeText(value);
    setCopiedField(label);
    soundFx.playBell();
    setTimeout(() => setCopiedField(null), 2200);
  };

  // Deterministic 21x21 QR matrix based on merchant + amount so it looks like a real QR code
  const generateQrCells = () => {
    const size = 21;
    const matrix: boolean[][] = Array.from({ length: size }, () => Array(size).fill(false));

    const drawFinder = (r0: number, c0: number) => {
      for (let r = 0; r < 7; r++) {
        for (let c = 0; c < 7; c++) {
          const isBorder = r === 0 || r === 6 || c === 0 || c === 6;
          const isInner = r >= 2 && r <= 4 && c >= 2 && c <= 4;
          matrix[r0 + r][c0 + c] = isBorder || isInner;
        }
      }
    };

    drawFinder(0, 0);
    drawFinder(0, size - 7);
    drawFinder(size - 7, 0);

    // Timing patterns
    for (let i = 8; i < size - 8; i++) {
      matrix[6][i] = i % 2 === 0;
      matrix[i][6] = i % 2 === 0;
    }

    const seedStr = `${deunaConfig.ruc}-${deunaConfig.deunaPhone}-${amount.toFixed(2)}`;
    let hash = 2166136261;
    for (let i = 0; i < seedStr.length; i++) {
      hash ^= seedStr.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }

    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        const inFinderTL = r < 8 && c < 8;
        const inFinderTR = r < 8 && c >= size - 8;
        const inFinderBL = r >= size - 8 && c < 8;
        const inCenterLogo = r >= 8 && r <= 12 && c >= 8 && c <= 12;
        if (inFinderTL || inFinderTR || inFinderBL || inCenterLogo || r === 6 || c === 6) {
          continue;
        }
        const v = Math.abs(Math.sin(r * 31 + c * 17 + (hash % 997))) * 1000;
        matrix[r][c] = Math.floor(v) % 2 === 0;
      }
    }

    return matrix;
  };

  const qrMatrix = generateQrCells();

  const handleDownloadQrImage = () => {
    if (deunaConfig.customQrImageUrl) {
      const link = document.createElement('a');
      link.href = deunaConfig.customQrImageUrl;
      link.download = `QR-Deuna-${state.restaurantInfo.name}-${amount.toFixed(2)}USD.png`;
      link.click();
      return;
    }

    const canvas = document.createElement('canvas');
    canvas.width = 600;
    canvas.height = 760;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Background
    ctx.fillStyle = '#1e1b4b';
    ctx.fillRect(0, 0, 600, 760);

    // Top yellow bar
    ctx.fillStyle = '#FFCD00';
    ctx.fillRect(0, 0, 600, 14);

    // Header text
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 34px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Deuna! · Banco Pichincha', 300, 68);

    ctx.fillStyle = '#FFCD00';
    ctx.font = 'bold 22px sans-serif';
    ctx.fillText(deunaConfig.merchantName, 300, 105);

    // White QR container
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.roundRect(90, 135, 420, 420, 28);
    ctx.fill();

    // Draw QR modules
    const cellSize = 16;
    const offset = 90 + (420 - 21 * cellSize) / 2;
    ctx.fillStyle = '#0f265c';
    qrMatrix.forEach((row, r) => {
      row.forEach((cell, c) => {
        if (cell) {
          ctx.fillRect(offset + c * cellSize, 135 + (420 - 21 * cellSize) / 2 + r * cellSize, cellSize - 1, cellSize - 1);
        }
      });
    });

    // Center Deuna badge
    ctx.fillStyle = '#5b21b6';
    ctx.beginPath();
    ctx.roundRect(262, 307, 76, 76, 16);
    ctx.fill();
    ctx.fillStyle = '#FFCD00';
    ctx.font = 'bold 22px sans-serif';
    ctx.fillText('d!', 300, 353);

    // Amount & Account Footer
    ctx.fillStyle = '#FFCD00';
    ctx.font = 'bold 36px sans-serif';
    ctx.fillText(`Total: $${amount.toFixed(2)} USD`, 300, 615);

    ctx.fillStyle = '#e0e7ff';
    ctx.font = '18px monospace';
    ctx.fillText(`Celular Deuna!: ${deunaConfig.deunaPhone}  |  RUC: ${deunaConfig.ruc}`, 300, 658);
    ctx.fillText(`${deunaConfig.bankName} · ${deunaConfig.accountType}: ${deunaConfig.accountNumber}`, 300, 692);

    const dataUrl = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = `Deuna-QR-${state.restaurantInfo.name}-${amount.toFixed(2)}USD.png`;
    a.click();
    soundFx.playBell();
  };

  return (
    <div className="rounded-3xl bg-gradient-to-br from-[#1e1145] via-[#2a1763] to-[#0f265c] text-white p-4 sm:p-6 shadow-xl border border-white/15 relative overflow-hidden">
      {/* Top Banco Pichincha Yellow Accent Bar */}
      <div className="absolute top-0 inset-x-0 h-1.5 bg-[#FFCD00]" />

      <div className={`grid grid-cols-1 ${compact ? 'md:grid-cols-12' : 'sm:grid-cols-12'} gap-5 items-center`}>
        {/* Left: Scannable QR Box */}
        <div className="sm:col-span-5 flex flex-col items-center">
          <div className="bg-white p-3.5 rounded-2xl shadow-lg border-2 border-[#FFCD00] relative w-48 h-48 flex items-center justify-center">
            {deunaConfig.customQrImageUrl ? (
              <img
                src={deunaConfig.customQrImageUrl}
                alt="Código QR Oficial Deuna!"
                className="w-full h-full object-contain rounded-lg"
              />
            ) : (
              <svg viewBox="0 0 210 210" className="w-full h-full">
                {qrMatrix.map((row, r) =>
                  row.map((active, c) =>
                    active ? (
                      <rect
                        key={`${r}-${c}`}
                        x={c * 10}
                        y={r * 10}
                        width={9}
                        height={9}
                        rx={2}
                        fill="#1e1145"
                      />
                    ) : null
                  )
                )}
                {/* Center Deuna Emblem */}
                <rect x="78" y="78" width="54" height="54" rx="12" fill="#5b21b6" stroke="#FFCD00" strokeWidth="3" />
                <text
                  x="105"
                  y="110"
                  textAnchor="middle"
                  fill="#FFCD00"
                  fontSize="16"
                  fontWeight="bold"
                  fontFamily="sans-serif"
                >
                  Deuna!
                </text>
              </svg>
            )}
          </div>

          <button
            type="button"
            onClick={handleDownloadQrImage}
            className="mt-2.5 px-3.5 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-[#FFCD00] text-[11px] font-sans font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Descargar QR para subir en App</span>
          </button>
        </div>

        {/* Right: Merchant Data & 1-Click Copy */}
        <div className="sm:col-span-7 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/15 pb-2.5">
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-1 rounded-lg bg-[#FFCD00] text-[#0f265c] font-sans font-black text-xs tracking-tight">
                Deuna!
              </span>
              <span className="text-xs font-sans text-white/90 font-semibold">
                Banco Pichincha · Cobro Inmediato
              </span>
            </div>
            <span className="text-xs font-mono text-emerald-300 font-bold">
              0% Comisión
            </span>
          </div>

          <div className="bg-white/10 rounded-2xl p-3 border border-white/15 flex items-center justify-between">
            <div>
              <span className="text-[10px] uppercase tracking-wider text-purple-200 block">
                Monto Exacto a Transferir:
              </span>
              <span className="text-xl sm:text-2xl font-serif font-bold text-[#FFCD00] tabular-nums">
                ${amount.toFixed(2)} USD
              </span>
            </div>
            <button
              type="button"
              onClick={() => handleCopy('monto', amount.toFixed(2))}
              className="px-3 py-1.5 rounded-xl bg-[#FFCD00] hover:bg-amber-300 text-[#0f265c] text-[11px] font-bold flex items-center gap-1 transition-colors cursor-pointer"
            >
              {copiedField === 'monto' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedField === 'monto' ? 'Copiado' : 'Copiar Monto'}</span>
            </button>
          </div>

          {/* Copyable Rows */}
          <div className="space-y-1.5 text-xs">
            <div className="p-2.5 rounded-xl bg-black/25 border border-white/10 flex items-center justify-between gap-2">
              <div className="min-w-0">
                <span className="text-[10px] text-purple-200 block">Celular Afiliado a Deuna! / Peigo:</span>
                <span className="font-mono font-bold text-white text-xs sm:text-sm">{deunaConfig.deunaPhone}</span>
                <span className="text-[10px] text-[#FFCD00] ml-2">({deunaConfig.deunaAlias})</span>
              </div>
              <button
                type="button"
                onClick={() => handleCopy('phone', deunaConfig.deunaPhone.replace(/\s/g, ''))}
                className="px-2.5 py-1.5 rounded-lg bg-white/15 hover:bg-white/25 text-white text-[11px] flex items-center gap-1 shrink-0 cursor-pointer"
              >
                {copiedField === 'phone' ? <Check className="w-3 h-3 text-[#FFCD00]" /> : <Copy className="w-3 h-3" />}
                <span>{copiedField === 'phone' ? 'Copiado' : 'Copiar Celular'}</span>
              </button>
            </div>

            <div className="p-2.5 rounded-xl bg-black/25 border border-white/10 flex items-center justify-between gap-2">
              <div className="min-w-0">
                <span className="text-[10px] text-purple-200 block">
                  {deunaConfig.bankName} ({deunaConfig.accountType}):
                </span>
                <span className="font-mono font-bold text-white text-xs">{deunaConfig.accountNumber}</span>
                <span className="text-[10px] text-white/75 block truncate">
                  Titular: {deunaConfig.merchantName} · RUC: {deunaConfig.ruc}
                </span>
              </div>
              <button
                type="button"
                onClick={() => handleCopy('account', deunaConfig.accountNumber)}
                className="px-2.5 py-1.5 rounded-lg bg-white/15 hover:bg-white/25 text-white text-[11px] flex items-center gap-1 shrink-0 cursor-pointer"
              >
                {copiedField === 'account' ? <Check className="w-3 h-3 text-[#FFCD00]" /> : <Copy className="w-3 h-3" />}
                <span>{copiedField === 'account' ? 'Copiado' : 'Copiar Cuenta'}</span>
              </button>
            </div>

            {deunaConfig.secondaryBankName && (
              <div className="p-2 rounded-xl bg-black/15 border border-white/10 flex items-center justify-between gap-2 text-[11px]">
                <span className="text-purple-200 truncate">
                  Alternativa <strong>{deunaConfig.secondaryBankName}</strong>: <span className="font-mono text-white">{deunaConfig.secondaryAccountNumber}</span>
                </span>
                <button
                  type="button"
                  onClick={() => handleCopy('sec', deunaConfig.secondaryAccountNumber.replace(/\D/g, ''))}
                  className="text-[#FFCD00] hover:underline font-semibold shrink-0 cursor-pointer"
                >
                  {copiedField === 'sec' ? '✓ Copiado' : 'Copiar'}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
