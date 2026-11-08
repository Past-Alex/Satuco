import { useState } from 'react';
import { Mail, MessageCircle, Instagram, MapPin, Phone, Clock, Truck, X } from 'lucide-react';
import { useCustomization } from '../context/CustomizationContext';

export default function LocationFooter() {
  const { state } = useCustomization();
  const [legalModal, setLegalModal] = useState<'privacy' | 'terms' | null>(null);

  return (
    <>
      <footer
        id="contacto"
        className="relative satuco-wood text-[#FFFBF0] pt-16 sm:pt-20 pb-12 transition-colors duration-300"
      >
        <div aria-hidden="true" className="absolute top-0 inset-x-0 h-2.5 satuco-stripe" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* 5-Column Organized Footer Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-10 pb-14 border-b border-[#FFFBF0]/12">
            {/* Col 1: Brand Logo, Description & Social Media (4 cols) */}
            <div className="lg:col-span-4 space-y-4">
              <div>
                <a href="#" className="inline-block" aria-label={state.restaurantInfo.name}>
                  <img
                    src="/brand/satuco-logo-dark.png"
                    alt={state.restaurantInfo.name || 'Satuco Las Empanadas'}
                    className="h-28 w-auto drop-shadow-[0_6px_10px_rgba(0,0,0,0.5)]"
                  />
                </a>
              </div>

              <p className="text-xs sm:text-sm text-[#FFF4D1]/75 leading-relaxed max-w-sm font-sans">
                Hojaldre artesanal de 72 capas, ingredientes seleccionados de los Andes y la Costa ecuatoriana y cocción lenta en paila de bronce. Horneadas al momento para llegar crujientes a tu mesa.
              </p>

              {/* Social Links */}
              <div className="pt-2">
                <span className="text-[10px] font-sans uppercase tracking-[0.2em] text-[#FFF4D1]/60 block mb-2.5">
                  Redes sociales
                </span>
                <div className="flex items-center gap-2.5">
                  <a
                    href={`https://wa.me/${state.restaurantInfo.whatsapp.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(
                      'Hola ' + state.restaurantInfo.name + ', deseo realizar una consulta sobre sus empanadas y cofres.'
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-9 h-9 rounded-full bg-[#FFFBF0]/10 hover:bg-[#FFCD00] text-[#FFFBF0] hover:text-[#16120E] flex items-center justify-center transition-colors"
                    aria-label="WhatsApp"
                  >
                    <MessageCircle className="w-4 h-4" />
                  </a>
                  <a
                    href="https://instagram.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-9 h-9 rounded-full bg-[#FFFBF0]/10 hover:bg-[#FFCD00] text-[#FFFBF0] hover:text-[#16120E] flex items-center justify-center transition-colors"
                    aria-label="Instagram"
                  >
                    <Instagram className="w-4 h-4" />
                  </a>
                  <a
                    href={`mailto:${state.restaurantInfo.email}`}
                    className="w-9 h-9 rounded-full bg-[#FFFBF0]/10 hover:bg-[#FFCD00] text-[#FFFBF0] hover:text-[#16120E] flex items-center justify-center transition-colors"
                    aria-label="Correo electrónico"
                  >
                    <Mail className="w-4 h-4" />
                  </a>
                </div>
              </div>
            </div>

            {/* Col 2: Navegación (2 cols) */}
            <div className="lg:col-span-2 space-y-3">
              <h4 className="text-[11px] font-sans font-extrabold uppercase tracking-[0.2em] text-[#FFCD00]">
                Navegación
              </h4>
              <ul className="space-y-2.5 text-xs sm:text-sm font-sans text-[#FFF4D1]/80">
                <li>
                  <a href="#favoritos" className="hover:text-[#FFFBF0] transition-colors">
                    Tienda
                  </a>
                </li>
                <li>
                  <a href="#sabores" className="hover:text-[#FFFBF0] transition-colors">
                    Nuestros sabores
                  </a>
                </li>
                <li>
                  <a href="#packs" className="hover:text-[#FFFBF0] transition-colors">
                    Cofres y packs
                  </a>
                </li>
                <li>
                  <a href="#armar-caja" className="hover:text-[#FFFBF0] transition-colors">
                    Armador de cajas 3D
                  </a>
                </li>
                <li>
                  <a href="#historia" className="hover:text-[#FFFBF0] transition-colors">
                    Nuestra historia
                  </a>
                </li>
                <li>
                  <a href="#contacto" className="hover:text-[#FFFBF0] transition-colors">
                    Contacto
                  </a>
                </li>
              </ul>
            </div>

            {/* Col 3: Catálogo (2 cols) */}
            <div className="lg:col-span-2 space-y-3">
              <h4 className="text-[11px] font-sans font-extrabold uppercase tracking-[0.2em] text-[#FFCD00]">
                Catálogo
              </h4>
              <ul className="space-y-2.5 text-xs sm:text-sm font-sans text-[#FFF4D1]/80">
                <li>
                  <a href="#categorias" className="hover:text-[#FFFBF0] transition-colors">
                    Empanadas de carne
                  </a>
                </li>
                <li>
                  <a href="#categorias" className="hover:text-[#FFFBF0] transition-colors">
                    Empanadas de pollo
                  </a>
                </li>
                <li>
                  <a href="#categorias" className="hover:text-[#FFFBF0] transition-colors">
                    Empanadas de queso
                  </a>
                </li>
                <li>
                  <a href="#categorias" className="hover:text-[#FFFBF0] transition-colors">
                    Especialidades de la casa
                  </a>
                </li>
                <li>
                  <a href="#categorias" className="hover:text-[#FFFBF0] transition-colors">
                    Empanadas tradicionales
                  </a>
                </li>
                <li>
                  <a href="#categorias" className="hover:text-[#FFFBF0] transition-colors">
                    Salsas artesanales
                  </a>
                </li>
              </ul>
            </div>

            {/* Col 4: Información de entregas (2 cols) */}
            <div className="lg:col-span-2 space-y-3">
              <h4 className="text-[11px] font-sans font-extrabold uppercase tracking-[0.2em] text-[#FFCD00]">
                Entregas
              </h4>
              <div className="space-y-3 text-xs font-sans text-[#FFF4D1]/80 leading-relaxed">
                <div className="flex items-start gap-2">
                  <Truck className="w-4 h-4 text-[#FFCD00] shrink-0 mt-0.5" />
                  <div>
                    <strong className="text-[#FFFBF0] block">Envío a domicilio</strong>
                    <span>
                      Entrega en {state.hero.deliveryTimeEstimate || '30-40 min'}. Envío gratis en pedidos desde $
                      {state.pricingRules?.freeShippingThreshold || 20}.
                    </span>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <Clock className="w-4 h-4 text-[#FFCD00] shrink-0 mt-0.5" />
                  <div>
                    <strong className="text-[#FFFBF0] block">Horarios de atención</strong>
                    <span>{state.restaurantInfo.scheduleContinuous}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Col 5: Contacto (2 cols) */}
            <div className="lg:col-span-2 space-y-3">
              <h4 className="text-[11px] font-sans font-extrabold uppercase tracking-[0.2em] text-[#FFCD00]">
                Contacto
              </h4>
              <div className="space-y-3 text-xs font-sans text-[#FFF4D1]/80 leading-relaxed">
                <div className="flex items-start gap-2">
                  <MapPin className="w-4 h-4 text-[#FFCD00] shrink-0 mt-0.5" />
                  <span>{state.restaurantInfo.address}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Phone className="w-4 h-4 text-[#FFCD00] shrink-0" />
                  <a
                    href={`tel:${state.restaurantInfo.phone}`}
                    className="hover:text-[#FFFBF0] transition-colors"
                  >
                    {state.restaurantInfo.phone}
                  </a>
                </div>
                <div className="flex items-center gap-2">
                  <Mail className="w-4 h-4 text-[#FFCD00] shrink-0" />
                  <a
                    href={`mailto:${state.restaurantInfo.email}`}
                    className="hover:text-[#FFFBF0] transition-colors truncate"
                  >
                    {state.restaurantInfo.email}
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Copyright & Legal Bar */}
          <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#FFF4D1]/65 font-sans">
            <div>
              © {new Date().getFullYear()} {state.restaurantInfo.name} · Alta Empanadería Ecuatoriana. Todos los derechos reservados.
            </div>

            <div className="flex items-center gap-5">
              <button
                type="button"
                onClick={() => setLegalModal('privacy')}
                className="hover:text-[#FFFBF0] transition-colors cursor-pointer"
              >
                Políticas de privacidad
              </button>
              <span className="text-[#FFFBF0]/20">·</span>
              <button
                type="button"
                onClick={() => setLegalModal('terms')}
                className="hover:text-[#FFFBF0] transition-colors cursor-pointer"
              >
                Términos y condiciones
              </button>
            </div>
          </div>
        </div>
      </footer>

      {/* Legal Information Modal (Privacy / Terms) */}
      {legalModal && (
        <div
          data-lenis-prevent="true"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#16120E]/70 backdrop-blur-xs"
          onClick={() => setLegalModal(null)}
        >
          <div
            className="bg-[#FFFBF0] text-[#16120E] border border-[#1C1712]/15 rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#1C1712]/12 pb-3">
              <h3 className="font-serif text-2xl text-[#1C1712]">
                {legalModal === 'privacy' ? 'Políticas de Privacidad' : 'Términos y Condiciones'}
              </h3>
              <button
                type="button"
                onClick={() => setLegalModal(null)}
                className="p-1.5 rounded-full hover:bg-[#FFF4D1] text-[#1C1712] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="text-xs sm:text-sm text-[#16120E]/80 font-sans space-y-3 leading-relaxed max-h-[60vh] overflow-y-auto pr-1">
              {legalModal === 'privacy' ? (
                <>
                  <p>
                    En <strong>{state.restaurantInfo.name}</strong> protegemos tus datos personales de acuerdo con la Ley Orgánica de Protección de Datos Personales del Ecuador.
                  </p>
                  <p>
                    La información de contacto, dirección de entrega y teléfono proporcionada durante tu compra se utiliza exclusivamente para coordinar la preparación, facturación y entrega de tu pedido.
                  </p>
                  <p>
                    Los pagos procesados mediante Deuna!, transferencia QR o tarjeta bancaria cuentan con cifrado seguro y nunca almacenamos datos sensibles de tarjetas en nuestros servidores.
                  </p>
                </>
              ) : (
                <>
                  <p>
                    Todas nuestras empanadas y cofres se hornean al momento de confirmar tu pedido para garantizar su frescura y textura crujiente.
                  </p>
                  <p>
                    Los tiempos de entrega estimados ({state.hero.deliveryTimeEstimate || '30-40 min'}) aplican dentro de nuestras zonas de cobertura en Quito, Cumbayá y Guayaquil. El envío es gratuito en compras iguales o superiores a ${state.pricingRules?.freeShippingThreshold || 20} USD.
                  </p>
                  <p>
                    Los cupones promocionales como <strong>{state.restaurantInfo.couponCode || 'SATUCO10'}</strong> se aplican directamente sobre el subtotal antes de finalizar la compra.
                  </p>
                </>
              )}
            </div>

            <div className="pt-2 flex justify-end">
              <button
                type="button"
                onClick={() => setLegalModal(null)}
                className="px-5 py-2.5 rounded-xl bg-[#1C1712] text-[#FFFBF0] text-xs font-sans font-semibold uppercase tracking-wider cursor-pointer"
              >
                Entendido
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
