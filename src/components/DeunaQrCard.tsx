import { useState } from 'react';
import { useCustomization } from '../context/CustomizationContext';
import { photoAddress } from '../lib/photos';
import Photo from './Photo';

interface DeunaQrCardProps {
  amount: number;
  method: 'deuna' | 'transferencia';
}

/** Payment details of the store, each one ready to copy. */
export default function DeunaQrCard({ amount, method }: DeunaQrCardProps) {
  const { state } = useCustomization();
  const { deunaConfig: config, restaurantInfo } = state;
  const [copied, setCopied] = useState('');

  const copy = async (label: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(label);
    } catch {
      setCopied(''); // the value stays on screen to copy by hand
    }
  };

  const downloadQr = async () => {
    const link = document.createElement('a');
    link.href = await photoAddress(config.customQrImageUrl ?? '');
    link.download = `QR-Deuna-${restaurantInfo.name}`;
    link.click();
  };

  const rows = [
    { label: 'Monto exacto', value: `$${amount.toFixed(2)}`, note: '', copyValue: amount.toFixed(2) },
    ...(method === 'deuna'
      ? [{ label: 'Celular Deuna!', value: config.deunaPhone, note: config.deunaAlias, copyValue: config.deunaPhone.replace(/\s/g, '') }]
      : [
          {
            label: `${config.bankName}, ${config.accountType}`,
            value: config.accountNumber,
            note: `${config.merchantName} · RUC ${config.ruc}`,
            copyValue: config.accountNumber,
          },
          ...(config.secondaryBankName
            ? [
                {
                  label: config.secondaryBankName,
                  value: config.secondaryAccountNumber,
                  note: '',
                  copyValue: config.secondaryAccountNumber.replace(/\D/g, ''),
                },
              ]
            : []),
        ]),
  ];

  return (
    <div className="rounded-2xl bg-mist p-4 sm:p-5">
      {/* Only the QR uploaded by the store is shown: a generated one could not be paid */}
      {method === 'deuna' && config.customQrImageUrl && (
        <div className="mb-4 text-center">
          <Photo eager src={config.customQrImageUrl} alt="Código QR de Deuna!" className="mx-auto w-52 h-52 p-3 rounded-2xl bg-white object-contain" />
          <button type="button" onClick={downloadQr} className="mt-1 inline-block py-2 text-sm font-semibold underline underline-offset-4 cursor-pointer">
            Descargar QR
          </button>
        </div>
      )}
      <ul className="divide-y divide-line">
        {rows.map((row) => (
          <li key={row.label} className="py-2.5 first:pt-0 last:pb-0 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-sm text-muted">{row.label}</p>
              <p className="text-lg font-bold tabular-nums break-words">{row.value}</p>
              {row.note && <p className="text-sm text-muted">{row.note}</p>}
            </div>
            <button
              type="button"
              onClick={() => copy(row.label, row.copyValue)}
              aria-label={`Copiar ${row.label}`}
              className="h-11 px-4 shrink-0 rounded-full border border-ink bg-white hover:bg-line text-sm font-semibold cursor-pointer"
            >
              {copied === row.label ? 'Copiado' : 'Copiar'}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
