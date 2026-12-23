import { ReactNode, useRef, useState } from 'react';
import { ArrowLeft, ChevronRight, Plus } from 'lucide-react';
import { AppCustomizationState, useCustomization } from '../context/CustomizationContext';
import { EMPANADA_CATEGORIES } from '../data/restaurantData';
import { BranchLocation, CouponRuleItem, Dish, EmpanadaPack, PricingAndPercentagesConfig, SauceItem } from '../types/restaurant';
import { changeById, isReadableBrand } from '../utils/config';
import { dishPhoto, dishShortName } from '../utils/dishes';
import { enabledMethods } from '../utils/payments';
import DishPhoto from './DishPhoto';
import OrdersPanel from './OrdersPanel';
import Photo from './Photo';
import { CheckField, NumberField, PhotoButton, TextField, textButton } from './edit';
import { Dialog, fieldClass, labelClass, outlineButton, primaryButton } from './ui';

export type SettingsTab = 'pedidos' | 'productos' | 'cofres' | 'salsas' | 'precios' | 'cupones' | 'locales' | 'contacto' | 'pago' | 'color' | 'copia';

const TABS: { id: SettingsTab; label: string }[] = [
  { id: 'pedidos', label: 'Pedidos' },
  { id: 'productos', label: 'Empanadas' },
  { id: 'cofres', label: 'Cofres' },
  { id: 'salsas', label: 'Salsas' },
  { id: 'precios', label: 'Envío y descuentos' },
  { id: 'cupones', label: 'Cupones' },
  { id: 'locales', label: 'Locales' },
  { id: 'contacto', label: 'Contacto' },
  { id: 'pago', label: 'Formas de pago' },
  { id: 'color', label: 'Color' },
  { id: 'copia', label: 'Copia de seguridad' },
];

const DEFAULT_BRAND = '#FFCD00';
const SWATCHES = [DEFAULT_BRAND, '#FFB000', '#F59E5B', '#F4A7A0', '#A8D08D', '#8EC5D6'];
const grid = 'grid sm:grid-cols-2 gap-4 items-start';

interface SettingsPanelProps {
  initialTab: SettingsTab;
  onClose: () => void;
}

/** Everything that is not a text or a photo of the page. Changes go to the draft, like the rest. */
export default function SettingsPanel({ initialTab, onClose }: SettingsPanelProps) {
  const [tab, setTab] = useState(initialTab);
  const content: Record<SettingsTab, () => ReactNode> = {
    pedidos: () => <OrdersPanel />,
    productos: () => <Dishes />,
    cofres: () => <Packs />,
    salsas: () => <Sauces />,
    precios: () => <Pricing />,
    cupones: () => <Coupons />,
    locales: () => <Branches />,
    contacto: () => <Contact />,
    pago: () => <Payment />,
    color: () => <BrandColor />,
    copia: () => <Backup />,
  };

  return (
    <Dialog
      title={tab === 'pedidos' ? 'Pedidos' : 'Ajustes'}
      onClose={onClose}
      wide
      keepOnOutsideClick
      footer={
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-muted">{tab === 'pedidos' ? 'La lista se actualiza sola. Los cambios se guardan al momento.' : 'Se guarda solo, en el borrador. Tus clientes lo verán cuando publiques.'}</p>
          <button type="button" onClick={onClose} className={`${primaryButton} w-full sm:w-auto`}>Listo</button>
        </div>
      }
    >
      <div className="md:grid md:grid-cols-[190px_1fr] md:gap-8">
        <label className={`${labelClass} md:hidden mb-6`}>
          Qué quieres ver o cambiar
          <select value={tab} onChange={(e) => setTab(e.target.value as SettingsTab)} className={fieldClass}>
            {TABS.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}
          </select>
        </label>
        <nav aria-label="Ajustes" className="hidden md:block">
          {TABS.map((item) => (
            <button
              key={item.id}
              type="button"
              aria-current={tab === item.id ? 'page' : undefined}
              onClick={() => setTab(item.id)}
              className={`w-full min-h-11 px-4 rounded-xl text-left text-sm font-semibold cursor-pointer ${tab === item.id ? 'bg-ink text-white' : 'hover:bg-mist'}`}
            >
              {item.label}
            </button>
          ))}
        </nav>
        <div className="min-w-0 md:min-h-[60dvh]">{content[tab]()}</div>
      </div>
    </Dialog>
  );
}

interface CatalogProps<T extends { id: string }> {
  items: T[];
  name: (item: T) => string;
  detail: (item: T) => string;
  thumbnail?: (item: T) => ReactNode;
  /** Adds an empty item and returns its id */
  onAdd: () => string;
  addLabel: string;
  onRemove: (item: T) => void;
  form: (item: T) => ReactNode;
}

/** List of things to sell or show; each one opens its own form. */
function Catalog<T extends { id: string }>({ items, name, detail, thumbnail, onAdd, addLabel, onRemove, form }: CatalogProps<T>) {
  const [openId, setOpenId] = useState<string | null>(null);
  const open = items.find((item) => item.id === openId);

  if (open) {
    return (
      <div key={open.id}>
        <button type="button" onClick={() => setOpenId(null)} className="mb-4 min-h-11 inline-flex items-center gap-2 text-sm font-semibold cursor-pointer hover:underline">
          <ArrowLeft className="w-4 h-4" />
          Volver a la lista
        </button>
        <div className="space-y-4">{form(open)}</div>
        <button
          type="button"
          onClick={() => {
            setOpenId(null);
            onRemove(open);
          }}
          className={`${textButton} mt-6 text-red-700`}
        >
          Eliminar
        </button>
        <p className="text-sm text-muted">Si te equivocas, usa «Deshacer» en la barra de abajo.</p>
      </div>
    );
  }

  return (
    <>
      <button type="button" onClick={() => setOpenId(onAdd())} className={`${outlineButton} w-full sm:w-auto`}>
        <Plus className="w-4 h-4" />
        {addLabel}
      </button>
      <ul className="mt-4 border-t border-line">
        {items.map((item) => (
          <li key={item.id} className="border-b border-line">
            <button type="button" onClick={() => setOpenId(item.id)} className="w-full py-3 px-2 flex items-center gap-4 text-left hover:bg-mist cursor-pointer">
              {thumbnail?.(item)}
              <span className="min-w-0 flex-1">
                <span className="block text-base font-semibold break-words">{name(item) || 'Sin nombre'}</span>
                <span className="block text-sm text-muted break-words">{detail(item)}</span>
              </span>
              <ChevronRight className="w-5 h-5 shrink-0" />
            </button>
          </li>
        ))}
      </ul>
    </>
  );
}

function PhotoField({ photo, preview, onChange }: { photo?: string; preview?: ReactNode; onChange: (photo: string | undefined) => void }) {
  return (
    <div className="flex flex-wrap items-center gap-4">
      {preview ?? (photo && <Photo eager src={photo} alt="Foto actual" className="w-28 h-20 rounded-xl object-cover" />)}
      <PhotoButton label={photo ? 'Cambiar foto' : 'Agregar foto'} onPhoto={onChange} />
      {photo && <button type="button" onClick={() => onChange(undefined)} className={textButton}>Quitar foto</button>}
    </div>
  );
}

const money = (amount: number) => (amount > 0 ? `$${amount.toFixed(2)}` : 'Falta el precio');
const ownPhoto = (image?: string) => (image?.startsWith('/src/assets/') ? undefined : image);

function Dishes() {
  const { state, edit } = useCustomization();
  const change = (id: string, data: Partial<Dish>) => edit((config) => ({ dishes: changeById(config.dishes, id, data) }));
  return (
    <Catalog
      items={state.dishes}
      name={dishShortName}
      detail={(dish) => `${money(dish.price)} · ${EMPANADA_CATEGORIES.find((c) => c.id === dish.category)?.shortName ?? ''}`}
      thumbnail={(dish) => <DishPhoto src={dishPhoto(dish, state.dishes)} alt="" className="w-14 h-14 shrink-0 rounded-xl" />}
      addLabel="Agregar empanada"
      onAdd={() => {
        const id = 'dish-' + Date.now();
        edit((config) => ({ dishes: [{ id, name: '', category: 'clasicas', description: '', price: 0, currency: '$' }, ...config.dishes] }));
        return id;
      }}
      onRemove={(dish) => edit((config) => ({ dishes: config.dishes.filter((item) => item.id !== dish.id) }))}
      form={(dish) => {
        const photo = dishPhoto(dish, state.dishes);
        return (
          <>
            <PhotoField
              photo={photo}
              preview={<DishPhoto src={photo} alt="" className="w-28 h-20 rounded-xl" />}
              onChange={(image) => change(dish.id, { image })}
            />
            <div className={grid}>
              <TextField label="Nombre completo" required value={dish.name} onCommit={(name) => change(dish.id, { name })} />
              <TextField label="Nombre corto" maxLength={60} value={dish.name ? dishShortName(dish) : ''} help="Es el que se ve en la carta." onCommit={(shortName) => change(dish.id, { shortName })} />
              <NumberField label="Precio en dólares" min={0.01} max={1000} value={dish.price || undefined} onCommit={(price) => change(dish.id, { price })} />
              <label className={labelClass}>
                Categoría
                <select value={dish.category} onChange={(e) => change(dish.id, { category: e.target.value as Dish['category'] })} className={fieldClass}>
                  {EMPANADA_CATEGORIES.map((category) => <option key={category.id} value={category.id}>{category.shortName}</option>)}
                </select>
              </label>
            </div>
            <TextField multiline label="Descripción" maxLength={400} value={dish.description} onCommit={(description) => change(dish.id, { description })} />
            <TextField label="Va bien con (opcional)" value={dish.pairingSauce} onCommit={(pairingSauce) => change(dish.id, { pairingSauce })} />
            <div>
              <CheckField label="Vegetariana" checked={Boolean(dish.isVegetarian)} onChange={(isVegetarian) => change(dish.id, { isVegetarian })} />
              <CheckField label="Picante" checked={Boolean(dish.isSpicy)} onChange={(isSpicy) => change(dish.id, { isSpicy })} />
            </div>
          </>
        );
      }}
    />
  );
}

function Packs() {
  const { state, edit } = useCustomization();
  const change = (id: string, data: Partial<EmpanadaPack>) => edit((config) => ({ packs: changeById(config.packs, id, data) }));
  return (
    <Catalog
      items={state.packs}
      name={(pack) => pack.name}
      detail={(pack) => `${pack.empanadasCount} empanadas · ${money(pack.price)}`}
      addLabel="Agregar cofre"
      onAdd={() => {
        const id = 'pack-' + Date.now();
        edit((config) => ({ packs: [...config.packs, { id, name: '', empanadasCount: 6, saucesCount: 1, price: 0, description: '', bestFor: '' }] }));
        return id;
      }}
      onRemove={(pack) => edit((config) => ({ packs: config.packs.filter((item) => item.id !== pack.id) }))}
      form={(pack) => (
        <>
          <PhotoField photo={ownPhoto(pack.image)} onChange={(image) => change(pack.id, { image })} />
          <TextField label="Nombre" maxLength={60} required value={pack.name} onCommit={(name) => change(pack.id, { name })} />
          <div className={grid}>
            <NumberField label="Empanadas que trae" integer min={1} max={200} value={pack.empanadasCount} onCommit={(empanadasCount) => change(pack.id, { empanadasCount })} />
            <NumberField label="Salsas incluidas" integer min={0} max={50} value={pack.saucesCount} onCommit={(saucesCount) => change(pack.id, { saucesCount })} />
            <NumberField label="Precio en dólares" min={0.01} max={5000} value={pack.price || undefined} onCommit={(price) => change(pack.id, { price })} />
            <NumberField
              label="Precio sin descuento (opcional)"
              optional
              max={5000}
              value={pack.originalPrice}
              help="Si es mayor que el precio, se muestra cuánto se ahorra."
              onCommit={(originalPrice) => change(pack.id, { originalPrice })}
            />
          </div>
          <CheckField
            label="Es el que se abre primero al armar un cofre"
            checked={Boolean(pack.isPopular)}
            onChange={(isPopular) => edit((config) => ({ packs: config.packs.map((item) => ({ ...item, isPopular: isPopular && item.id === pack.id })) }))}
          />
        </>
      )}
    />
  );
}

function Sauces() {
  const { state, edit } = useCustomization();
  const change = (id: string, data: Partial<SauceItem>) => edit((config) => ({ sauces: changeById(config.sauces, id, data) }));
  return (
    <Catalog
      items={state.sauces}
      name={(sauce) => sauce.name}
      detail={(sauce) => money(sauce.price)}
      addLabel="Agregar salsa"
      onAdd={() => {
        const id = 'sauce-' + Date.now();
        edit((config) => ({ sauces: [...config.sauces, { id, name: '', description: '', spiciness: 0, price: 0, pairing: '' }] }));
        return id;
      }}
      onRemove={(sauce) => edit((config) => ({ sauces: config.sauces.filter((item) => item.id !== sauce.id) }))}
      form={(sauce) => (
        <>
          <PhotoField photo={ownPhoto(sauce.image)} onChange={(image) => change(sauce.id, { image })} />
          <div className={grid}>
            <TextField label="Nombre" maxLength={80} required value={sauce.name} onCommit={(name) => change(sauce.id, { name })} />
            <NumberField label="Precio en dólares" min={0.01} max={1000} value={sauce.price || undefined} onCommit={(price) => change(sauce.id, { price })} />
          </div>
          <TextField multiline label="Descripción" maxLength={300} value={sauce.description} onCommit={(description) => change(sauce.id, { description })} />
        </>
      )}
    />
  );
}

function Pricing() {
  const { state, edit } = useCustomization();
  const pricing = state.pricingRules;
  const [percent, setPercent] = useState<number | undefined>();
  const change = (data: Partial<PricingAndPercentagesConfig>) => edit((config) => ({ pricingRules: { ...config.pricingRules, ...data } }));

  const adjustAll = () => {
    if (!percent) return;
    const apply = (price: number) => Math.max(0.01, Math.round(price * (100 + percent)) / 100);
    edit((config) => ({
      dishes: config.dishes.map((dish) => ({ ...dish, price: apply(dish.price) })),
      sauces: config.sauces.map((sauce) => ({ ...sauce, price: apply(sauce.price) })),
      packs: config.packs.map((pack) => ({
        ...pack,
        price: apply(pack.price),
        ...(pack.originalPrice ? { originalPrice: apply(pack.originalPrice) } : {}),
      })),
    }));
    setPercent(undefined);
  };

  return (
    <div className="space-y-8">
      <section>
        <h3 className="mb-3 font-sans text-base font-bold">Envío</h3>
        <div className={grid}>
          <NumberField label="Costo de envío en dólares" max={100} value={pricing.deliveryFee} onCommit={(deliveryFee) => change({ deliveryFee })} />
          <NumberField
            label="Envío gratis desde (dólares)"
            value={pricing.freeShippingThreshold}
            onCommit={(freeShippingThreshold = 0) =>
              edit((config) => ({
                pricingRules: { ...config.pricingRules, freeShippingThreshold },
                restaurantInfo: { ...config.restaurantInfo, freeShippingThreshold },
              }))
            }
          />
          <NumberField label="Costo de empaque en dólares" max={100} value={pricing.packagingFee} onCommit={(packagingFee) => change({ packagingFee })} />
        </div>
        <div className="mt-4">
          <TextField
            label="Zonas de entrega"
            maxLength={200}
            value={state.restaurantInfo.deliveryZones}
            help="Por ejemplo: Quito, Cumbayá y Tumbaco. El cliente las ve al escribir su dirección, al pie de la página y en los Términos."
            onCommit={(deliveryZones) =>
              edit((config) => ({ restaurantInfo: { ...config.restaurantInfo, deliveryZones: deliveryZones.replace(/[\s.]+$/, '') } }))
            }
          />
        </div>
      </section>
      <section>
        <h3 className="mb-3 font-sans text-base font-bold">Descuentos</h3>
        <div className={grid}>
          <NumberField label="Por llevar 3 iguales (%)" max={90} value={pricing.qty3DiscountPercent} onCommit={(qty3DiscountPercent) => change({ qty3DiscountPercent })} />
          <NumberField label="Por llevar 6 iguales (%)" max={90} value={pricing.qty6DiscountPercent} onCommit={(qty6DiscountPercent) => change({ qty6DiscountPercent })} />
          <NumberField label="Por retirar en el local (%)" max={90} value={pricing.pickupDiscountPercent} onCommit={(pickupDiscountPercent) => change({ pickupDiscountPercent })} />
        </div>
      </section>
      <section>
        <h3 className="mb-3 font-sans text-base font-bold">IVA</h3>
        <div className={grid}>
          <NumberField label="Porcentaje de IVA (%)" max={50} value={pricing.taxPercent} onCommit={(taxPercent) => change({ taxPercent })} />
        </div>
        <CheckField label="Los precios ya incluyen el IVA" checked={pricing.taxIncludedInPrices} onChange={(taxIncludedInPrices) => change({ taxIncludedInPrices })} />
      </section>
      <section>
        <h3 className="mb-3 font-sans text-base font-bold">Subir o bajar todos los precios</h3>
        <div className={grid}>
          <NumberField label="Porcentaje (%)" min={-90} max={200} optional value={percent} help="Por ejemplo, 5 para subir o -5 para bajar." onCommit={setPercent} />
          <button type="button" disabled={!percent} onClick={adjustAll} className={`${primaryButton} sm:mt-6`}>Aplicar a todo</button>
        </div>
      </section>
    </div>
  );
}

function Coupons() {
  const { state, edit } = useCustomization();
  const announced = state.restaurantInfo.couponCode;

  // The coupon announced at the top of the page follows the changes of its coupon
  const change = (coupon: CouponRuleItem, data: Partial<CouponRuleItem>) =>
    edit((config) => {
      const next = { ...coupon, ...data };
      const { restaurantInfo } = config;
      return {
        coupons: changeById(config.coupons, coupon.id, data),
        restaurantInfo:
          coupon.code && restaurantInfo.couponCode === coupon.code
            ? { ...restaurantInfo, couponCode: next.active ? next.code : '', couponDiscountPercent: next.discountPercent }
            : restaurantInfo,
      };
    });

  return (
    <Catalog
      items={state.coupons}
      name={(coupon) => coupon.code}
      detail={(coupon) =>
        `${coupon.discountPercent}% de descuento${coupon.minOrderAmount > 0 ? ` desde $${coupon.minOrderAmount}` : ''}${coupon.active ? '' : ' · Desactivado'}`
      }
      addLabel="Agregar cupón"
      onAdd={() => {
        const id = 'coup-' + Date.now();
        edit((config) => ({ coupons: [...config.coupons, { id, code: '', discountPercent: 10, minOrderAmount: 0, description: '', active: true }] }));
        return id;
      }}
      onRemove={(coupon) =>
        edit((config) => ({
          coupons: config.coupons.filter((item) => item.id !== coupon.id),
          restaurantInfo: config.restaurantInfo.couponCode === coupon.code ? { ...config.restaurantInfo, couponCode: '' } : config.restaurantInfo,
        }))
      }
      form={(coupon) => (
        <>
          <TextField
            label="Código"
            maxLength={30}
            required
            value={coupon.code}
            help="Lo que escribe el cliente, sin espacios."
            onCommit={(code) => change(coupon, { code: code.replace(/\s+/g, '').toUpperCase() })}
          />
          <div className={grid}>
            <NumberField label="Descuento (%)" min={1} max={100} value={coupon.discountPercent} onCommit={(discountPercent) => change(coupon, { discountPercent })} />
            <NumberField label="Compra mínima en dólares" value={coupon.minOrderAmount} help="Escribe 0 si no hay mínimo." onCommit={(minOrderAmount) => change(coupon, { minOrderAmount })} />
          </div>
          <div>
            <CheckField label="Activo" checked={coupon.active} onChange={(active) => change(coupon, { active })} />
            <CheckField
              label="Anunciarlo arriba de la página"
              disabled={!coupon.active || !coupon.code}
              checked={Boolean(coupon.code) && announced === coupon.code}
              onChange={(show) =>
                edit((config) => ({
                  restaurantInfo: { ...config.restaurantInfo, couponCode: show ? coupon.code : '', couponDiscountPercent: coupon.discountPercent },
                }))
              }
            />
          </div>
        </>
      )}
    />
  );
}

function Branches() {
  const { state, edit } = useCustomization();
  const change = (id: string, data: Partial<BranchLocation>) => edit((config) => ({ branches: changeById(config.branches, id, data) }));
  return (
    <Catalog
      items={state.branches}
      name={(branch) => branch.name}
      detail={(branch) => branch.address}
      addLabel="Agregar local"
      onAdd={() => {
        const id = 'branch-' + Date.now();
        edit((config) => ({
          branches: [...config.branches, { id, name: '', badge: '', tagline: '', address: '', phone: '', schedule: '', metro: '', parking: '' }],
        }));
        return id;
      }}
      onRemove={(branch) => edit((config) => ({ branches: config.branches.filter((item) => item.id !== branch.id) }))}
      form={(branch) => (
        <>
          <PhotoField photo={branch.image} onChange={(image) => change(branch.id, { image })} />
          <TextField label="Nombre" maxLength={80} required value={branch.name} onCommit={(name) => change(branch.id, { name })} />
          <TextField label="Dirección" maxLength={200} value={branch.address} help="Con ella se ubica el local en el mapa." onCommit={(address) => change(branch.id, { address })} />
          <div className={grid}>
            <TextField label="Teléfono" type="tel" maxLength={30} value={branch.phone} onCommit={(phone) => change(branch.id, { phone })} />
            <TextField label="Horario" maxLength={160} value={branch.schedule} onCommit={(schedule) => change(branch.id, { schedule })} />
            <TextField label="Transporte cercano (opcional)" maxLength={160} value={branch.metro} onCommit={(metro) => change(branch.id, { metro })} />
            <TextField label="Estacionamiento (opcional)" maxLength={160} value={branch.parking} onCommit={(parking) => change(branch.id, { parking })} />
          </div>
        </>
      )}
    />
  );
}

function Contact() {
  const { state, edit } = useCustomization();
  const info = state.restaurantInfo;
  const change = (data: Partial<AppCustomizationState['restaurantInfo']>) => edit((config) => ({ restaurantInfo: { ...config.restaurantInfo, ...data } }));
  return (
    <div className={grid}>
      <TextField label="Nombre del negocio" maxLength={60} required value={info.name} onCommit={(name) => change({ name })} />
      <TextField label="WhatsApp" type="tel" maxLength={30} required value={info.whatsapp} help="Aquí llegan los pedidos. Con código de país: +593…" onCommit={(whatsapp) => change({ whatsapp })} />
      <TextField label="Teléfono" type="tel" maxLength={30} value={info.phone} onCommit={(phone) => change({ phone })} />
      <TextField label="Correo" type="email" value={info.email} onCommit={(email) => change({ email })} />
      <TextField label="Usuario de Instagram" maxLength={60} value={info.instagram} onCommit={(instagram) => change({ instagram })} />
      <TextField label="Horario general" maxLength={160} value={info.scheduleContinuous} onCommit={(scheduleContinuous) => change({ scheduleContinuous })} />
    </div>
  );
}

function Payment() {
  const { state, edit } = useCustomization();
  const deuna = state.deunaConfig;
  const change = (data: Partial<AppCustomizationState['deunaConfig']>) => edit((config) => ({ deunaConfig: { ...config.deunaConfig, ...data } }));
  const enabled = enabledMethods(deuna);
  // At least one way to pay has to stay on
  const option = (label: string, method: (typeof enabled)[number], field: 'cardEnabled' | 'paypalEnabled' | 'deunaEnabled' | 'transferEnabled' | 'cashEnabled') => (
    <CheckField
      label={label}
      checked={enabled.includes(method)}
      disabled={enabled.length === 1 && enabled[0] === method}
      onChange={(checked) => change({ [field]: checked })}
    />
  );
  return (
    <div className="space-y-8">
      <section>
        <h3 className="mb-2 font-sans text-base font-bold">Qué formas de pago aceptas</h3>
        {option('Tarjeta de crédito o débito (PayPhone)', 'tarjeta', 'cardEnabled')}
        {option('PayPal', 'paypal', 'paypalEnabled')}
        {option('Deuna!', 'deuna', 'deunaEnabled')}
        {option('Transferencia', 'transferencia', 'transferEnabled')}
        {option('Al recibir el pedido', 'efectivo', 'cashEnabled')}
        <p className="mt-2 text-sm text-muted">
          Activa Tarjeta y PayPal solo cuando esas cuentas estén conectadas a la web. Los pedidos pagados así ya llegan como «Pagado».
        </p>
      </section>
      <p className="p-4 rounded-2xl bg-mist text-base">Revisa estos datos con cuidado: tus clientes enviarán su dinero aquí.</p>
      <section>
        <h3 className="mb-3 font-sans text-base font-bold">Deuna!</h3>
        <div className="space-y-4">
          <PhotoField
            photo={deuna.customQrImageUrl}
            preview={deuna.customQrImageUrl ? <Photo eager src={deuna.customQrImageUrl} alt="Código QR actual" className="w-28 h-28 rounded-xl border border-line object-contain" /> : <p className="text-base">Aún no hay código QR.</p>}
            onChange={(photo) => change({ customQrImageUrl: photo ?? '' })}
          />
          <div className={grid}>
            <TextField label="Celular de Deuna!" type="tel" maxLength={30} required value={deuna.deunaPhone} onCommit={(deunaPhone) => change({ deunaPhone })} />
            <TextField label="Usuario de Deuna! (opcional)" maxLength={60} value={deuna.deunaAlias} onCommit={(deunaAlias) => change({ deunaAlias })} />
          </div>
        </div>
      </section>
      <section>
        <h3 className="mb-3 font-sans text-base font-bold">Transferencia</h3>
        <div className={grid}>
          <TextField label="Titular de la cuenta" required value={deuna.merchantName} onCommit={(merchantName) => change({ merchantName })} />
          <TextField label="RUC o cédula" maxLength={20} required value={deuna.ruc} onCommit={(ruc) => change({ ruc })} />
          <TextField label="Banco" maxLength={60} required value={deuna.bankName} onCommit={(bankName) => change({ bankName })} />
          <TextField label="Tipo de cuenta" maxLength={40} required value={deuna.accountType} onCommit={(accountType) => change({ accountType })} />
          <TextField label="Número de cuenta" maxLength={40} required value={deuna.accountNumber} onCommit={(accountNumber) => change({ accountNumber })} />
          <span className="hidden sm:block" />
          <TextField label="Segundo banco (opcional)" maxLength={60} value={deuna.secondaryBankName} help="Déjalo vacío si solo usas uno." onCommit={(secondaryBankName) => change({ secondaryBankName })} />
          <TextField label="Número de cuenta del segundo banco" maxLength={60} value={deuna.secondaryAccountNumber} onCommit={(secondaryAccountNumber) => change({ secondaryAccountNumber })} />
        </div>
      </section>
    </div>
  );
}

function BrandColor() {
  const { state, edit } = useCustomization();
  const current = (state.theme.brandColor || DEFAULT_BRAND).toUpperCase();
  const [rejected, setRejected] = useState(false);
  const timer = useRef<number | undefined>(undefined);

  const choose = (color: string) => {
    window.clearTimeout(timer.current);
    if (!isReadableBrand(color)) return setRejected(true);
    setRejected(false);
    edit((config) => ({ theme: { ...config.theme, brandColor: color.toUpperCase() } }));
  };

  return (
    <div className="space-y-5">
      <p className="text-base text-muted">Es el color de los botones principales y de los detalles.</p>
      <div className="flex flex-wrap gap-3">
        {SWATCHES.map((color) => (
          <button
            key={color}
            type="button"
            aria-label={color === DEFAULT_BRAND ? 'Amarillo Satuco' : `Color ${color}`}
            aria-pressed={current === color}
            onClick={() => choose(color)}
            style={{ backgroundColor: color }}
            className={`w-12 h-12 rounded-full cursor-pointer border ${current === color ? 'border-ink outline-2 outline-offset-2 outline-ink' : 'border-[#8F867A]'}`}
          />
        ))}
      </div>
      <label className={labelClass}>
        Otro color
        <input
          type="color"
          defaultValue={current}
          key={current}
          // The picker sends every colour it passes over; only the one where it stops counts
          onChange={(e) => {
            const color = e.target.value;
            window.clearTimeout(timer.current);
            timer.current = window.setTimeout(() => choose(color), 500);
          }}
          className="mt-1 block w-24 h-12 p-1 rounded-xl border border-[#8F867A] bg-white cursor-pointer"
        />
      </label>
      {rejected && <p role="alert" className="text-sm font-semibold text-red-700">Ese color es muy oscuro: el texto de los botones no se leería. Elige uno más claro.</p>}
      <p><span className={primaryButton}>Así se ve un botón</span></p>
    </div>
  );
}

function Backup() {
  const { exportBackup, importBackup } = useCustomization();
  const [message, setMessage] = useState('');

  const download = async () => {
    try {
      const url = URL.createObjectURL(new Blob([await exportBackup()], { type: 'application/json' }));
      const link = document.createElement('a');
      link.href = url;
      link.download = `satuco-copia-${new Date().toISOString().slice(0, 10)}.json`;
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 10_000);
      setMessage('Copia descargada.');
    } catch {
      setMessage('No se pudo preparar la copia. Revisa tu conexión.');
    }
  };

  return (
    <div className="space-y-8">
      <section>
        <h3 className="font-sans text-base font-bold">Guardar una copia</h3>
        <p className="mt-1 mb-3 text-base text-muted">Descarga un archivo con todos los textos, precios y fotos.</p>
        <button type="button" onClick={download} className={outlineButton}>Descargar copia</button>
      </section>
      <section>
        <h3 className="font-sans text-base font-bold">Recuperar una copia</h3>
        <p className="mt-1 mb-3 text-base text-muted">Se carga en el borrador. Podrás revisarla antes de publicar, o deshacerla.</p>
        <label className={`${outlineButton} focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-ink`}>
          Elegir archivo
          <input
            type="file"
            accept="application/json,.json"
            className="sr-only"
            onChange={async (e) => {
              const field = e.currentTarget;
              const file = field.files?.[0];
              if (!file) return;
              setMessage(importBackup(await file.text()) ? 'Copia cargada en el borrador.' : 'Ese archivo no es una copia de esta página.');
              field.value = '';
            }}
          />
        </label>
      </section>
      {message && <p role="status" className="text-base font-semibold">{message}</p>}
    </div>
  );
}
