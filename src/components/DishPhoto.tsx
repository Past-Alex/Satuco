import { useCustomization } from '../context/CustomizationContext';
import { Dish } from '../types/restaurant';
import { changeById } from '../utils/config';
import { dishPhoto, dishShortName } from '../utils/dishes';
import Photo from './Photo';
import { EditablePhoto } from './edit';

interface DishPhotoProps {
  src?: string;
  alt: string;
  className?: string;
}

function Mascot({ className }: { className: string }) {
  return (
    <div className={`bg-mist flex items-center justify-center overflow-hidden ${className}`}>
      <img src="/brand/satuco-mascota.png" alt="" loading="lazy" className="h-3/5 w-auto object-contain" />
    </div>
  );
}

/** Product photo; the mascot stands in while there is no photo of its own. */
export default function DishPhoto({ src, alt, className = '' }: DishPhotoProps) {
  return <Photo src={src} alt={alt} className={`object-cover ${className}`} fallback={<Mascot className={className} />} />;
}

/** The same photo on the page, where the owner can touch it to change it. */
export function DishPagePhoto({ dish, className, compact }: { dish: Dish; className: string; compact?: boolean }) {
  const { state, edit } = useCustomization();
  return (
    <EditablePhoto
      src={dishPhoto(dish, state.dishes)}
      alt={dishShortName(dish)}
      className={className}
      compact={compact}
      fallback={<Mascot className={className} />}
      onChange={(image) => edit((config) => ({ dishes: changeById(config.dishes, dish.id, { image }) }))}
    />
  );
}
