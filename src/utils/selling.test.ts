import assert from 'node:assert/strict';
import test from 'node:test';
import { DISHES, EMPANADA_PACKS as PACKS, SAUCES } from '../data/restaurantData';
import { buildAssortedBox } from './pricing';
import { parseSavedOrder, restoreOrder, summarizeOrder } from './repeatOrder';
import { suggestForCart } from './suggestions';

const catalog = { dishes: DISHES, packs: PACKS, sauces: SAUCES };
const order = {
  items: [{ dish: DISHES[0], quantity: 3, bakingStyle: 'para_hornear_en_casa' as const, notes: 'sin ají' }],
  packItems: [buildAssortedBox(PACKS[0], DISHES, SAUCES)],
  sauceItems: [{ sauce: SAUCES[0], quantity: 2 }],
};
const stored = () => parseSavedOrder(JSON.stringify(summarizeOrder(order)))!;

test('repeating an order brings back everything at the current price', () => {
  const dishes = DISHES.map((d, i) => (i === 0 ? { ...d, price: 9 } : d));
  const packs = PACKS.map((p, i) => (i === 0 ? { ...p, price: 50 } : p));
  const cart = restoreOrder(stored(), { ...catalog, dishes, packs });
  assert.equal(cart.incomplete, false);
  assert.deepEqual([cart.items[0].quantity, cart.items[0].bakingStyle, cart.items[0].notes, cart.items[0].dish.price], [3, 'para_hornear_en_casa', 'sin ají', 9]);
  assert.equal(cart.packItems[0].totalPrice, 50);
  assert.equal(cart.sauceItems[0].quantity, 2);
});

test('repeating leaves out what is no longer sold, and boxes that would be short', () => {
  const cart = restoreOrder(stored(), { ...catalog, dishes: DISHES.slice(1) });
  assert.equal(cart.incomplete, true);
  assert.equal(cart.items.length, 0);
  assert.equal(cart.packItems.length, 0);
  assert.equal(cart.sauceItems.length, 1);
});

test('a damaged saved order is ignored', () => {
  for (const text of [null, '', '{', '[]', '{"dishes":[{"id":"a","quantity":-1}],"packs":[],"sauces":[]}', '{"dishes":[null],"packs":[],"sauces":[]}']) {
    assert.equal(parseSavedOrder(text), null, String(text));
  }
});

test('the saved order holds no prices or customer data', () => {
  assert.doesNotMatch(JSON.stringify(summarizeOrder(order)), /price|customer|phone|address/i);
});

test('suggestions never repeat the cart and start with the matching sauce', () => {
  const dish = { ...DISHES[0], pairingSauce: 'Salsa Criolla con Limón Sutil' };
  const base = { items: [{ dish, quantity: 1 }], sauces: SAUCES, dishes: DISHES, missingForFreeDelivery: 0 };
  const offers = suggestForCart({ ...base, sauceItems: [] });
  assert.equal(offers.length, 3);
  assert.equal(offers[0].item.id, SAUCES[2].id);
  assert.ok(!offers.some((o) => o.item.id === dish.id));
  const next = suggestForCart({ ...base, sauceItems: [{ sauce: SAUCES[2], quantity: 1 }] });
  assert.ok(!next.some((o) => o.item.id === SAUCES[2].id));
});

test('what completes the free delivery goes first', () => {
  const offers = suggestForCart({ items: [], sauceItems: [], sauces: SAUCES, dishes: DISHES, missingForFreeDelivery: DISHES[0].price });
  assert.equal(offers[0].item.id, DISHES[0].id);
});

test('every built-in pairing leads to a sauce', () => {
  for (const dish of DISHES.filter((d) => d.pairingSauce)) {
    const [first] = suggestForCart({ items: [{ dish, quantity: 1 }], sauceItems: [], sauces: SAUCES, dishes: [], missingForFreeDelivery: 0 });
    assert.equal(first.item.name.split(' ')[0], dish.pairingSauce!.split(' ')[0], dish.name);
  }
});
