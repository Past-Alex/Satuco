// Checks the payment server from outside, with the emulators and the simulator running:
//   node functions/test/simulador.mjs
//   SIMULATED_PROVIDERS_URL=http://127.0.0.1:5055 npx firebase emulators:start --only auth,firestore,functions --project demo-satuco
//   npx tsx functions/test/pagos.mjs
import assert from 'node:assert/strict';
import { INITIAL_STATE } from '../../src/data/defaultConfig.ts';

const FUNCTIONS = 'http://127.0.0.1:5001/demo-satuco/us-central1';
const DATA = 'http://127.0.0.1:8080/v1/projects/demo-satuco/databases/(default)/documents';
const SIMULATOR = 'http://127.0.0.1:5055';
const SITE = 'http://localhost:3101';
const owner = { authorization: 'Bearer owner', 'content-type': 'application/json' };

const value = (v) =>
  v === null || v === undefined ? { nullValue: null }
  : Array.isArray(v) ? { arrayValue: { values: v.map(value) } }
  : typeof v === 'object' ? { mapValue: { fields: fields(v) } }
  : typeof v === 'number' ? { doubleValue: v }
  : typeof v === 'boolean' ? { booleanValue: v }
  : { stringValue: v };
const fields = (o) => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined).map(([k, v]) => [k, value(v)]));
const plain = (doc) => Object.fromEntries(Object.entries(doc.fields ?? {}).map(([k, v]) => [k, Object.values(v)[0]]));

const publish = async (change = {}) => {
  const config = { ...INITIAL_STATE, ...change, deunaConfig: { ...INITIAL_STATE.deunaConfig, cardEnabled: true, paypalEnabled: true, ...change.deunaConfig } };
  const reply = await fetch(`${DATA}/satuco_config/main`, { method: 'PATCH', headers: owner, body: JSON.stringify({ fields: fields(config) }) });
  assert.equal(reply.status, 200, await reply.text());
};
const orderOf = async (id) => {
  const reply = await fetch(`${DATA}/orders/${id}`, { headers: owner });
  return reply.status === 200 ? plain(await reply.json()) : null;
};
const countOrders = async () => ((await (await fetch(`${DATA}/orders?pageSize=300`, { headers: owner })).json()).documents ?? []).length;
const call = async (name, data, origin = SITE) => {
  const reply = await fetch(`${FUNCTIONS}/${name}`, { method: 'POST', headers: { 'content-type': 'application/json', origin }, body: JSON.stringify({ data }) });
  const body = await reply.json();
  return body.result ?? { error: body.error?.status, message: body.error?.message };
};
const control = async (failures = {}) => (await fetch(`${SIMULATOR}/control`, { method: 'POST', body: JSON.stringify(failures) })).json();
/** Follows the payment page and returns what the store receives. */
const pay = async (url, result) => {
  const reply = await fetch(`${url}&r=${result}`, { redirect: 'manual' });
  return new URL(reply.headers.get('location'));
};

// 3 units (-6%) and one sauce: 3 x 4.50 x 0.94 + 2.20 + 2.50 delivery
const dish = INITIAL_STATE.dishes[0];
const sauce = INITIAL_STATE.sauces[0];
const total = +(+(dish.price * 3 * 0.94).toFixed(2) + sauce.price + 2.5).toFixed(2);
const request = (change = {}) => ({
  method: 'tarjeta',
  cart: { dishes: [{ id: dish.id, quantity: 3 }], packs: [], sauces: [{ id: sauce.id, quantity: 1 }] },
  orderType: 'delivery',
  tipPercent: 0,
  couponCode: '',
  customerName: 'Cliente Prueba',
  customerPhone: '0991234567',
  customerAddress: 'Calle de prueba 123',
  seenTotal: total,
  previousAttempt: '',
  ...change,
});

const checks = [];
const check = (name, run) => checks.push([name, run]);

check('tarjeta aprobada: crea un pedido pagado con el total correcto', async () => {
  const start = await call('iniciarPago', request());
  assert.equal(start.status, 'ir', JSON.stringify(start));
  const back = await pay(start.url, 3);
  assert.equal(back.pathname, '/pago/tarjeta');
  assert.equal(back.searchParams.get('clientTransactionId'), start.attempt);
  const before = await countOrders();
  const data = { attempt: start.attempt, transactionId: Number(back.searchParams.get('id')) };
  const done = await call('confirmarPago', data);
  assert.equal(done.status, 'pagado', JSON.stringify(done));
  const order = await orderOf(done.order.orderId);
  assert.deepEqual([order.paymentStatus, order.paymentMethod, order.total, order.status], ['pagado', 'tarjeta', total, 'recibido']);
  assert.ok(!JSON.stringify(done).includes('Cliente Prueba'), 'la respuesta no lleva datos personales');
  // Reloading the page, twice at once
  const again = await Promise.all([call('confirmarPago', data), call('confirmarPago', data)]);
  assert.ok(again.every((r) => r.order.orderId === done.order.orderId));
  assert.equal(await countOrders(), before + 1);
  // Going back and paying again
  const retry = await call('iniciarPago', request({ previousAttempt: start.attempt }));
  assert.equal(retry.status, 'pagado', 'no se puede pagar dos veces la misma compra');
});

check('tarjeta rechazada o cancelada: no crea pedido y se puede reintentar', async () => {
  const before = await countOrders();
  const start = await call('iniciarPago', request());
  const back = await pay(start.url, 2);
  assert.equal((await call('confirmarPago', { attempt: start.attempt, transactionId: Number(back.searchParams.get('id')) })).status, 'cancelado');
  assert.equal(await countOrders(), before);
  assert.equal((await call('iniciarPago', request({ previousAttempt: start.attempt }))).status, 'ir');
});

check('PayPhone no responde: avisa, y al reintentar queda pagado', async () => {
  const start = await call('iniciarPago', request());
  const back = await pay(start.url, 3);
  const data = { attempt: start.attempt, transactionId: Number(back.searchParams.get('id')) };
  await control({ confirm: true });
  assert.equal((await call('confirmarPago', data)).error, 'UNAVAILABLE');
  assert.equal((await call('confirmarPago', data)).status, 'pagado');
});

check('monto distinto al del pedido: no se da por pagado', async () => {
  const before = await countOrders();
  const start = await call('iniciarPago', request());
  const back = await pay(start.url, 3);
  await control({ amount: 100 });
  assert.equal((await call('confirmarPago', { attempt: start.attempt, transactionId: Number(back.searchParams.get('id')) })).status, 'pendiente');
  assert.equal(await countOrders(), before);
});

check('un pago no sirve para otro pedido', async () => {
  const [a, b] = [await call('iniciarPago', request()), await call('iniciarPago', request())];
  const back = await pay(a.url, 3);
  const stolen = await call('confirmarPago', { attempt: b.attempt, transactionId: Number(back.searchParams.get('id')) });
  assert.notEqual(stolen.status, 'pagado');
});

check('PayPal aprobado: cobra una sola vez', async () => {
  const start = await call('iniciarPago', request({ method: 'paypal' }));
  assert.equal(start.status, 'ir', JSON.stringify(start));
  const back = await pay(start.url, 'ok');
  assert.equal(back.pathname, '/pago/paypal');
  assert.equal(back.searchParams.get('pago'), start.attempt);
  const { captures } = await control();
  const results = await Promise.all([1, 2, 3].map(() => call('confirmarPago', { attempt: start.attempt })));
  assert.ok(results.every((r) => r.status === 'pagado'), JSON.stringify(results));
  assert.equal((await control()).captures, captures + 1);
  const order = await orderOf(results[0].order.orderId);
  assert.equal(order.paymentMethod, 'paypal');
  assert.match(order.notes, /PAGO DE PRUEBA/);
});

check('PayPal sin fondos o sin aprobar: no crea pedido', async () => {
  const before = await countOrders();
  const declined = await call('iniciarPago', request({ method: 'paypal' }));
  await pay(declined.url, 'no');
  assert.equal((await call('confirmarPago', { attempt: declined.attempt })).status, 'cancelado');
  const left = await call('iniciarPago', request({ method: 'paypal' }));
  assert.equal((await call('confirmarPago', { attempt: left.attempt })).status, 'cancelado');
  assert.equal(await countOrders(), before);
});

check('un intento reemplazado ya no se puede cobrar', async () => {
  for (const [method, approve] of [['paypal', 'ok'], ['tarjeta', 3]]) {
    const old = await call('iniciarPago', request({ method }));
    const back = await pay(old.url, approve);
    const { captures } = await control();
    assert.equal((await call('iniciarPago', request({ method, previousAttempt: old.attempt }))).status, 'ir');
    const late = await call('confirmarPago', { attempt: old.attempt, transactionId: Number(back.searchParams.get('id') ?? 0) });
    assert.equal(late.status, 'cancelado', method);
    assert.equal((await control()).captures, captures);
  }
});

check('tarjeta cobrada con respuesta perdida: empezar de nuevo no cobra otra vez', async () => {
  const start = await call('iniciarPago', request());
  const back = await pay(start.url, 3);
  await control({ confirm: true });
  await call('confirmarPago', { attempt: start.attempt, transactionId: Number(back.searchParams.get('id')) });
  assert.equal((await call('iniciarPago', request({ previousAttempt: start.attempt }))).status, 'pagado');
});

const notice = (attempt, signature) =>
  fetch(`${FUNCTIONS}/avisoPaypal`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'paypal-transmission-sig': signature },
    body: JSON.stringify({ event_type: 'PAYMENT.CAPTURE.COMPLETED', resource: { custom_id: attempt } }),
  });

check('PayPal cobró y se perdió la respuesta: el aviso firmado crea el pedido; uno falso, no', async () => {
  const start = await call('iniciarPago', request({ method: 'paypal' }));
  await pay(start.url, 'ok');
  await control({ lost: true });
  assert.equal((await call('confirmarPago', { attempt: start.attempt })).error, 'UNAVAILABLE');
  const before = await countOrders();
  assert.equal((await notice(start.attempt, 'firma-falsa')).status, 400);
  assert.equal(await countOrders(), before);
  assert.equal((await notice(start.attempt, 'firma-buena')).status, 200);
  assert.equal(await countOrders(), before + 1);
  assert.equal((await call('confirmarPago', { attempt: start.attempt })).status, 'pagado');
  assert.equal(await countOrders(), before + 1);
});

check('PayPal en revisión: queda pendiente y no deja pagar otra vez', async () => {
  const start = await call('iniciarPago', request({ method: 'paypal' }));
  const back = await pay(start.url, 'ok');
  await control({ pending: true });
  assert.equal((await call('confirmarPago', { attempt: start.attempt })).status, 'pendiente');
  assert.equal((await call('iniciarPago', request({ previousAttempt: start.attempt }))).status, 'pendiente');
  await fetch(`${SIMULATOR}/paypal/v2/checkout/orders/${back.searchParams.get('token')}?liberar=1`);
  assert.equal((await notice(start.attempt, 'firma-buena')).status, 200);
  assert.equal((await call('confirmarPago', { attempt: start.attempt })).status, 'pagado');
});

check('el servidor pone el precio: total alterado, cupón, retiro, propina y caja', async () => {
  assert.deepEqual(await call('iniciarPago', request({ seenTotal: 1 })), { status: 'cambio', total });
  const goods = +(dish.price * 3 * 0.94).toFixed(2) + sauce.price;
  const coupon = +(goods - +(goods * 0.1).toFixed(2) + 2.5).toFixed(2);
  assert.equal((await call('iniciarPago', request({ couponCode: 'satuco10', seenTotal: coupon }))).status, 'ir');
  assert.deepEqual(await call('iniciarPago', request({ couponCode: 'INVENTADO', seenTotal: coupon })), { status: 'cambio', total });
  const pickup = +(goods - +(goods * 0.05).toFixed(2) + +(goods * 0.1).toFixed(2)).toFixed(2);
  assert.equal((await call('iniciarPago', request({ orderType: 'pickup', customerAddress: '', tipPercent: 10, seenTotal: pickup }))).status, 'ir');
  const pack = INITIAL_STATE.packs[0];
  const box = { id: pack.id, empanadas: [{ id: dish.id, quantity: pack.empanadasCount }], sauces: [], bakingStyle: 'horneadas_calientes' };
  assert.equal((await call('iniciarPago', request({ cart: { dishes: [], packs: [box], sauces: [] }, seenTotal: +(pack.price + 2.5).toFixed(2) }))).status, 'ir');
});

check('rechaza datos inválidos, productos retirados y páginas ajenas', async () => {
  for (const change of [{ customerName: '' }, { customerPhone: 'abc' }, { customerAddress: '' }, { method: 'efectivo' }, { cart: null }, { cart: { dishes: [], packs: [], sauces: [] } }, { previousAttempt: '../x' }, { cart: { dishes: [{ id: dish.id, quantity: 9999 }], packs: [], sauces: [] } }]) {
    assert.equal((await call('iniciarPago', request(change))).error, 'INVALID_ARGUMENT', JSON.stringify(change));
  }
  assert.equal((await call('iniciarPago', request({ tipPercent: -50 }))).error, 'INVALID_ARGUMENT');
  assert.equal((await call('iniciarPago', request({ cart: { dishes: [{ id: 'no-existe', quantity: 1 }], packs: [], sauces: [] } }))).error, 'FAILED_PRECONDITION');
  assert.equal((await call('iniciarPago', request(), 'https://otra-pagina.com')).error, 'PERMISSION_DENIED');
  assert.equal((await call('confirmarPago', { attempt: 'AAAAAAAAAAAAAAA' })).error, 'NOT_FOUND');
});

check('forma de pago apagada o precio cambiado por el dueño', async () => {
  await publish({ deunaConfig: { cardEnabled: false } });
  assert.equal((await call('iniciarPago', request())).error, 'FAILED_PRECONDITION');
  await publish({ dishes: INITIAL_STATE.dishes.map((d) => (d.id === dish.id ? { ...d, price: 9 } : d)) });
  assert.equal((await call('iniciarPago', request())).status, 'cambio');
  await publish();
});

check('las reglas: nadie crea desde la web un pedido con tarjeta ni ve los pagos', async () => {
  const start = await call('iniciarPago', request());
  const guest = { 'content-type': 'application/json' };
  assert.equal((await fetch(`${DATA}/payments/${start.attempt}`)).status, 403);
  const attempt = async (paymentMethod, paymentStatus) => {
    const id = `SAT-${Array.from({ length: 8 }, () => 'ABCDEFGH'[Math.floor(Math.random() * 8)]).join('')}`;
    const order = { orderId: id, detail: 'x', orderType: 'pickup', customerName: 'Ana', customerPhone: '0991234567', preferredTime: '30', subtotal: 5, deliveryFee: 0, tipAmount: 0, total: 5, paymentMethod, paymentStatus, status: 'recibido' };
    const write = { update: { name: `projects/demo-satuco/databases/(default)/documents/orders/${id}`, fields: fields(order) }, updateTransforms: [{ fieldPath: 'createdAt', setToServerValue: 'REQUEST_TIME' }] };
    return (await fetch(`${DATA}:commit`, { method: 'POST', headers: guest, body: JSON.stringify({ writes: [write] }) })).status;
  };
  assert.equal(await attempt('deuna', 'por_verificar'), 200);
  assert.equal(await attempt('efectivo', 'contra_entrega'), 200);
  for (const [method, status] of [['tarjeta', 'pagado'], ['tarjeta', 'por_verificar'], ['paypal', 'pagado'], ['paypal', 'por_verificar'], ['deuna', 'pagado']]) {
    assert.equal(await attempt(method, status), 403, `${method} ${status}`);
  }
});

await publish();
let failed = 0;
for (const [name, run] of checks) {
  try {
    await run();
    console.log(`OK    ${name}`);
  } catch (error) {
    failed++;
    console.log(`FALLA ${name}\n      ${error.message.split('\n').slice(0, 6).join('\n      ')}`);
  }
}
console.log(`${checks.length - failed} de ${checks.length}`);
process.exit(failed ? 1 : 0);
