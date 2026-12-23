import { FormEvent, useState } from 'react';
import { Dialog, fieldClass, labelClass, primaryButton } from './ui';

interface AddressModalProps {
  onClose: () => void;
  currentAddress: string;
  onSelectAddress: (address: string) => void;
}

export default function AddressModal({ onClose, currentAddress, onSelectAddress }: AddressModalProps) {
  const [address, setAddress] = useState(currentAddress);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onSelectAddress(address.trim());
    onClose();
  };

  return (
    <Dialog title="¿Dónde entregamos?" onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-5">
        <label className={labelClass}>
          Dirección de entrega
          <input
            required
            minLength={5}
            maxLength={250}
            data-autofocus
            autoComplete="street-address"
            placeholder="Calle, número, edificio y sector"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            className={fieldClass}
          />
        </label>
        <button type="submit" className={`${primaryButton} w-full`}>Guardar dirección</button>
      </form>
    </Dialog>
  );
}
