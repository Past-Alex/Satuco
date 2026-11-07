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
        className="bg-[#29251F] text-[#F7F1E7] border-t border-[#543724]/30 pt-16 sm:pt-20 pb-12 transition-colors duration-300"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* 5-Column Organized Footer Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-10 pb-14 border-b border-[#F7F1E7]/12">
            {/* Col 1: Brand Logo, Description & Social Media (4 cols) */}
            <div className="lg:col-span-4 space-y-4">
              <div>
                <a
                  href="#"
                  className="font-serif text-3xl tracking-[0.18em] text-[#F7F1E7] font-normal block"
                >
                  {state.restaurantInfo.name}
                </a>
                <span className="text-[10px] font-sans uppercase tracking-[0.28em] text-[#D7A64B] font-semibold block mt-1">
                  Alta Empanadería Ecuatoriana
                </span>
              </div>

              <p className="text-xs sm:text-sm text-[#EFE5D6]/75 leading-relaxed max-w-sm font-sans">
                Hojaldre artesanal de 72 capas, ingredientes seleccionados de los Andes y la Costa ecuatoriana y cocción lenta en paila de bronce. Horneadas al momento para llegar crujientes a tu mesa.
              </p>

              {/* Social Links */}
              <div className="pt-2">
                <span className="text-[10px] font-sans uppercase tracking-[0.2em] text-[#EFE5D6]/60 block mb-2.5">
                  Redes sociales
                </span>
                <div className="flex items-center gap-2.5">
                  <a
                    href={`https://wa.me/${state.restaurantInfo.whatsapp.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(
                      'Hola ' + state.restaurantInfo.name + ', deseo realizar una consulta sobre sus empanadas y cofres.'
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-9 h-9 rounded-full bg-[#F7F1E7]/10 hover:bg-[#D7A64B] text-[#F7F1E7] hover:text-[#29251F] flex items-center justify-center transition-colors"
                    aria-label="WhatsApp"
                  >
                    <MessageCircle className="w-4 h-4" />
                  </a>
                  <a
                    href="https://instagram.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-9 h-9 rounded-full bg-[#F7F1E7]/10 hover:bg-[#D7A64B] text-[#F7F1E7] hover:text-[#29251F] flex items-center justify-center transition-colors"
                    aria-label="Instagram"
                  >
                    <Instagram className="w-4 h-4" />
                  </a>
                  <a
                    href={`mailto:${state.restaurantInfo.email}`}
                    className="w-9 h-9 rounded-full bg-[#F7F1E7]/10 hover:bg-[#D7A64B] text-[#F7F1E7] hover:text-[#29251F] flex items-center justify-center transition-colors"
                    aria-label="Correo electrónico"
                  >
                    <Mail className="w-4 h-4" />
                  </a>
                </div>
              </div>
            </div>

            {/* Col 2: Navegación (2 cols) */}
            <div className="lg:col-span-2 space-y-3">
              <h4 className="text-[11px] font-sans font-semibold uppercase tracking-[0.2em] text-[#D7A64B]">
                Navegación
              </h4>
              <ul className="space-y-2.5 text-xs sm:text-sm font-sans text-[#EFE5D6]/80">
                <li>
                  <a href="#favoritos" className="hover:text-[#F7F1E7] transition-colors">
                    Tienda
                  </a>
                </li>
                <li>
                  <a href="#sabores" className="hover:text-[#F7F1E7] transition-colors">
                    Nuestros sabores
                  </a>
                </li>
                <li>
                  <a href="#packs" className="hover:text-[#F7F1E7] transition-colors">
                    Cofres y packs
                  </a>
                </li>
                <li>
                  <a href="#armar-caja" className="hover:text-[#F7F1E7] transition-colors">
                    Armador de cajas 3D
                  </a>
                </li>
                <li>
                  <a href="#historia" className="hover:text-[#F7F1E7] transition-colors">
                    Nuestra historia
                  </a>
                </li>
                <li>
                  <a href="#contacto" className="hover:text-[#F7F1E7] transition-colors">
                    Contacto
                  </a>
                </li>
              </ul>
            </div>

            {/* Col 3: Catálogo (2 cols) */}
            <div className="lg:col-span-2 space-y-3">
              <h4 className="text-[11px] font-sans font-semibold uppercase tracking-[0.2em] text-[#D7A64B]">
                Catálogo
              </h4>
              <ul className="space-y-2.5 text-xs sm:text-sm font-sans text-[#EFE5D6]/80">
                <li>
                  <a href="#categorias" className="hover:text-[#F7F1E7] transition-colors">
                    Empanadas de carne
                  </a>
                </li>
                <li>
                  <a href="#categorias" className="hover:text-[#F7F1E7] transition-colors">
                    Empanadas de pollo
                  </a>
                </li>
                <li>
                  <a href="#categorias" className="hover:text-[#F7F1E7] transition-colors">
                    Empanadas de queso
                  </a>
                </li>
                <li>
                  <a href="#categorias" className="hover:text-[#F7F1E7] transition-colors">
                    Especialidades de la casa
                  </a>
                </li>
                <li>
                  <a href="#categorias" className="hover:text-[#F7F1E7] transition-colors">
                    Empanadas tradicionales
                  </a>
                </li>
                <li>
                  <a href="#categorias" className="hover:text-[#F7F1E7] transition-colors">
                    Salsas artesanales
                  </a>
                </li>
              </ul>
            </div>

            {/* Col 4: Información de entregas (2 cols) */}
            <div className="lg:col-span-2 space-y-3">
              <h4 className="text-[11px] font-sans font-semibold uppercase tracking-[0.2em] text-[#D7A64B]">
                Entregas
              </h4>
              <div className="space-y-3 text-xs font-sans text-[#EFE5D6]/80 leading-relaxed">
                <div className="flex items-start gap-2">
                  <Truck className="w-4 h-4 text-[#D7A64B] shrink-0 mt-0.5" />
                  <div>
                    <strong className="text-[#F7F1E7] block">Envío a domicilio</strong>
                    <span>
                      Entrega en {state.hero.deliveryTimeEstimate || '30-40 min'}. Envío gratis en pedidos desde $
                      {state.pricingRules?.freeShippingThreshold || 20}.
                    </span>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <Clock className="w-4 h-4 text-[#D7A64B] shrink-0 mt-0.5" />
                  <div>
                    <strong className="text-[#F7F1E7] block">Horarios de atención</strong>
                    <span>{state.restaurantInfo.scheduleContinuous}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Col 5: Contacto (2 cols) */}
            <div className="lg:col-span-2 space-y-3">
              <h4 className="text-[11px] font-sans font-semibold uppercase tracking-[0.2em] text-[#D7A64B]">
                Contacto
              </h4>
              <div className="space-y-3 text-xs font-sans text-[#EFE5D6]/80 leading-relaxed">
                <div className="flex items-start gap-2">
                  <MapPin className="w-4 h-4 text-[#D7A64B] shrink-0 mt-0.5" />
                  <span>{state.restaurantInfo.address}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Phone className="w-4 h-4 text-[#D7A64B] shrink-0" />
                  <a
                    href={`tel:${state.restaurantInfo.phone}`}
                    className="hover:text-[#F7F1E7] transition-colors"
                  >
                    {state.restaurantInfo.phone}
                  </a>
                </div>
                <div className="flex items-center gap-2">
                  <Mail className="w-4 h-4 text-[#D7A64B] shrink-0" />
                  <a
                    href={`mailto:${state.restaurantInfo.email}`}
                    className="hover:text-[#F7F1E7] transition-colors truncate"
                  >
                    {state.restaurantInfo.email}
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Copyright & Legal Bar */}
          <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#EFE5D6]/65 font-sans">
            <div>
              © {new Date().getFullYear()} {state.restaurantInfo.name} · Alta Empanadería Ecuatoriana. Todos los derechos reservados.
            </div>

            <div className="flex items-center gap-5">
              <button
                type="button"
                onClick={() => setLegalModal('privacy')}
                className="hover:text-[#F7F1E7] transition-colors cursor-pointer"
              >
                Políticas de privacidad
              </button>
              <span className="text-[#F7F1E7]/20">·</span>
              <button
                type="button"
                onClick={() => setLegalModal('terms')}
                className="hover:text-[#F7F1E7] transition-colors cursor-pointer"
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
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#29251F]/70 backdrop-blur-xs"
          onClick={() => setLegalModal(null)}
        >
          <div
            className="bg-[#F7F1E7] text-[#29251F] border border-[#543724]/15 rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#543724]/12 pb-3">
              <h3 className="font-serif text-2xl text-[#543724]">
                {legalModal === 'privacy' ? 'Políticas de Privacidad' : 'Términos y Condiciones'}
              </h3>
              <button
                type="button"
                onClick={() => setLegalModal(null)}
                className="p-1.5 rounded-full hover:bg-[#EFE5D6] text-[#543724] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="text-xs sm:text-sm text-[#29251F]/80 font-sans space-y-3 leading-relaxed max-h-[60vh] overflow-y-auto pr-1">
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
                className="px-5 py-2.5 rounded-xl bg-[#543724] text-[#F7F1E7] text-xs font-sans font-semibold uppercase tracking-wider cursor-pointer"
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
