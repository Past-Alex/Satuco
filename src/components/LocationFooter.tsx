import { useState } from 'react';
import { useCustomization } from '../context/CustomizationContext';
import { SECTION_LINKS } from '../utils/links';
import { Dialog } from './ui';

interface LocationFooterProps {
  onOpenAdmin: () => void;
}

const linkClass = 'inline-block py-1.5 text-base text-white/85 hover:text-white hover:underline underline-offset-4 cursor-pointer text-left break-words';

export default function LocationFooter({ onOpenAdmin }: LocationFooterProps) {
  const { state } = useCustomization();
  const { restaurantInfo, pricingRules, hero, sectionsOrder } = state;
  const [legal, setLegal] = useState<'privacy' | 'terms' | null>(null);
  const deliveryTime = hero.deliveryTimeEstimate || '30-40 min';
  const instagram = restaurantInfo.instagram?.trim().replace(/^@/, '');
  const links = SECTION_LINKS.filter((link) => sectionsOrder.some((s) => s.id === link.section && s.enabled));

  return (
    <footer id="contacto" className="bg-ink text-white scroll-mt-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-28">
        <div className="grid sm:grid-cols-2 lg:grid-cols-[1.2fr_1fr_1.4fr_1.4fr] gap-10">
          <img src="/brand/satuco-logo-dark.png" alt={restaurantInfo.name} loading="lazy" className="h-24 w-auto" />

          <nav aria-label="Pie de página">
            <ul>
              {links.map((link) => (
                <li key={link.anchor}>
                  <a href={`#${link.anchor}`} className={linkClass}>{link.label}</a>
                </li>
              ))}
            </ul>
          </nav>

          <div>
            <h2 className="font-sans text-base font-bold">Contacto</h2>
            <ul className="mt-2">
              <li>
                <a
                  href={`https://wa.me/${restaurantInfo.whatsapp.replace(/\D/g, '')}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={linkClass}
                >
                  WhatsApp {restaurantInfo.whatsapp}
                </a>
              </li>
              <li><a href={`tel:${restaurantInfo.phone.replace(/[^\d+]/g, '')}`} className={linkClass}>Teléfono {restaurantInfo.phone}</a></li>
              <li><a href={`mailto:${restaurantInfo.email}`} className={linkClass}>{restaurantInfo.email}</a></li>
              {instagram && (
                <li>
                  <a href={`https://instagram.com/${encodeURIComponent(instagram)}`} target="_blank" rel="noopener noreferrer" className={linkClass}>
                    Instagram @{instagram}
                  </a>
                </li>
              )}
            </ul>
          </div>

          <div>
            <h2 className="font-sans text-base font-bold">Entregas y horario</h2>
            <p className="mt-3 text-base leading-relaxed text-white/85">
              Entrega en {deliveryTime}. Envío gratis desde ${pricingRules.freeShippingThreshold}.
            </p>
            {restaurantInfo.deliveryZones && (
              <p className="mt-2 text-base leading-relaxed text-white/85 break-words">Entregamos en {restaurantInfo.deliveryZones}.</p>
            )}
            <p className="mt-2 text-base leading-relaxed text-white/85">{restaurantInfo.scheduleContinuous}</p>
          </div>
        </div>

        <div className="mt-10 pt-5 border-t border-white/20 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-sm text-white/75">
          <span>© {new Date().getFullYear()} {restaurantInfo.name}</span>
          <div className="flex flex-wrap gap-x-6">
            <button type="button" onClick={() => setLegal('privacy')} className="py-2 hover:text-white cursor-pointer">Privacidad</button>
            <button type="button" onClick={() => setLegal('terms')} className="py-2 hover:text-white cursor-pointer">Términos</button>
            <button type="button" onClick={onOpenAdmin} className="py-2 hover:text-white cursor-pointer">Administrar</button>
          </div>
        </div>
      </div>

      {legal && (
        <Dialog title={legal === 'privacy' ? 'Política de privacidad' : 'Términos y condiciones'} onClose={() => setLegal(null)}>
          <div className="space-y-4 text-base leading-relaxed">
            {legal === 'privacy' ? (
              <>
                <p>
                  En {restaurantInfo.name} protegemos tus datos personales de acuerdo con la Ley Orgánica de Protección de Datos
                  Personales del Ecuador.
                </p>
                <p>
                  Usamos tu nombre, teléfono y dirección solo para coordinar la preparación, facturación y entrega de tu pedido.
                </p>
                <p>
                  Los pagos con Deuna! o transferencia se hacen desde la app de tu banco; los pagos con tarjeta o PayPal, en la
                  página de PayPhone o PayPal. Esta web no recibe ni guarda los datos de tu tarjeta.
                </p>
              </>
            ) : (
              <>
                <p>Horneamos las empanadas y los cofres al confirmar tu pedido.</p>
                <p>
                  El tiempo de entrega estimado ({deliveryTime}) aplica dentro de nuestras zonas de cobertura
                  {restaurantInfo.deliveryZones && `: ${restaurantInfo.deliveryZones}`}. El envío es gratis en compras desde ${pricingRules.freeShippingThreshold}.
                </p>
                <p>Los cupones se aplican sobre el subtotal antes de finalizar la compra.</p>
              </>
            )}
          </div>
        </Dialog>
      )}
    </footer>
  );
}
