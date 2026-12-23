import { FormEvent, useState } from 'react';
import { useCustomization } from '../context/CustomizationContext';
import { Dialog, fieldClass, labelClass, primaryButton } from './ui';

interface AddressModalProps {
  onClose: () => void;
  currentAddress: string;
  onSelectAddress: (address: string) => void;
}

export default function AddressModal({ onClose, currentAddress, onSelectAddress }: AddressModalProps) {
  const { deliveryZones } = useCustomization().state.restaurantInfo;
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
          {deliveryZones && <span className="mt-2 block text-sm font-normal text-muted">Entregamos en {deliveryZones}.</span>}
        </label>
        <button type="submit" className={`${primaryButton} w-full`}>Guardar dirección</button>
      </form>
    </Dialog>
  );
}
