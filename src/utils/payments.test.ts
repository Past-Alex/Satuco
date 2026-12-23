import assert from 'node:assert/strict';
import test from 'node:test';
import { INITIAL_STATE } from '../data/defaultConfig';
import { parseCheckout, paymentToCheck } from './checkoutSession';
import { orderTotals } from './orderTotals';
import { enabledMethods, parsePaymentRequest } from './payments';

const dish = INITIAL_STATE.dishes[0];
const config = {
  ...INITIAL_STATE,
  dishes: [{ ...dish, price: 10 }],
  pricingRules: { ...INITIAL_STATE.pricingRules, deliveryFee: 2.5, freeShippingThreshold: 20, pickupDiscountPercent: 5, packagingFee: 1, taxPercent: 15, taxIncludedInPrices: true },
};
const choices = { items: [{ dish: config.dishes[0], quantity: 1 }], packItems: [], sauceItems: [], orderType: 'delivery' as const, tipPercent: 0, couponCode: '' };

test('el total suma envío y empaque, y el IVA incluido no se cobra dos veces', () => {
  const totals = orderTotals(choices, config);
  assert.equal(totals.total, 13.5);
  assert.equal(totals.taxAmount, 1.3);
});

test('el IVA que no está incluido se suma', () => {
  assert.equal(orderTotals(choices, { ...config, pricingRules: { ...config.pricingRules, taxIncludedInPrices: false } }).total, 15);
});

test('retirar en el local descuenta y no cobra envío; la propina va sobre los productos', () => {
  assert.equal(orderTotals({ ...choices, orderType: 'pickup', tipPercent: 10 }, config).total, 11.5);
});

test('las formas de pago en línea empiezan apagadas y las demás encendidas', () => {
  assert.deepEqual(enabledMethods(INITIAL_STATE.deunaConfig), ['deuna', 'transferencia', 'efectivo']);
  assert.deepEqual(enabledMethods({ ...INITIAL_STATE.deunaConfig, cardEnabled: true, cashEnabled: false }), ['tarjeta', 'deuna', 'transferencia']);
});

const request = {
  method: 'tarjeta', cart: { dishes: [{ id: dish.id, quantity: 2 }], packs: [], sauces: [] }, orderType: 'pickup', tipPercent: 0,
  couponCode: '', customerName: ' Ana Ruiz ', customerPhone: '0991234567', customerAddress: '', seenTotal: 5, previousAttempt: '',
};

test('una solicitud de pago se revisa y descarta lo que no se espera', () => {
  assert.equal(parsePaymentRequest(request)?.customerName, 'Ana Ruiz');
  assert.ok(!('price' in (parsePaymentRequest({ ...request, price: 1 }) ?? {})));
  for (const change of [{ method: 'deuna' }, { orderType: 'delivery' }, { seenTotal: NaN }, { customerPhone: '<script>' }, { cart: { dishes: [] } }]) {
    assert.equal(parsePaymentRequest({ ...request, ...change }), null, JSON.stringify(change));
  }
});

test('al volver del pago se reconoce cuál comprobar', () => {
  const attempt = 'ABCDEFGH2345678';
  const session = parseCheckout(JSON.stringify({ ...request, attempt }));
  assert.equal(session?.attempt, attempt);
  assert.deepEqual(paymentToCheck({ pathname: '/pago/tarjeta', search: `?id=77&clientTransactionId=${attempt}` }, null), { attempt, transactionId: 77 });
  assert.deepEqual(paymentToCheck({ pathname: '/pago/paypal', search: `?pago=${attempt}&token=X` }, null), { attempt, transactionId: 0 });
  assert.deepEqual(paymentToCheck({ pathname: '/', search: '' }, session), { attempt, transactionId: 0 });
  assert.equal(paymentToCheck({ pathname: '/', search: `?pago=${attempt}` }, null), null);
  assert.equal(parseCheckout('{"attempt":"x"}'), null);
});
