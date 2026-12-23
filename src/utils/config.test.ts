import assert from 'node:assert/strict';
import { test } from 'node:test';
import { INITIAL_STATE, mergeConfig } from '../data/defaultConfig';
import { collectStrings, findProblems, isReadableBrand, mapStrings, safeLink, sameConfig } from './config';

test('an old configuration keeps its content and gains what is new', () => {
  const old = {
    dishes: [{ ...INITIAL_STATE.dishes[0], name: 'La mía', price: 9 }],
    coupons: [],
    restaurantInfo: { couponCode: 'VERANO', couponDiscountPercent: 15 },
    hero: { headlineHighlight: 'Mi título' },
    adminPin: '1234',
  };
  const config = mergeConfig(INITIAL_STATE, old);
  assert.equal(config.dishes.length, 1);
  assert.equal(config.dishes[0].name, 'La mía');
  assert.equal(config.hero.headlineHighlight, 'Mi título');
  assert.equal(config.restaurantInfo.whatsapp, INITIAL_STATE.restaurantInfo.whatsapp);
  assert.deepEqual(config.coupons.map((c) => [c.code, c.discountPercent, c.active]), [['VERANO', 15, true]]);
  assert.ok(!('adminPin' in config));
  assert.ok(sameConfig(mergeConfig(INITIAL_STATE, config), config));
});

test('sameConfig ignores the order of the fields but not of the lists', () => {
  assert.ok(sameConfig({ a: 1, b: [1, { c: 2, d: undefined }] }, { b: [1, { c: 2 }], a: 1 }));
  assert.ok(!sameConfig({ a: [1, 2] }, { a: [2, 1] }));
  assert.ok(!sameConfig({ a: 1 }, { a: 1, b: 2 }));
});

test('texts are found and changed at any depth', () => {
  const value = { a: 'photo:1', b: [{ c: 'photo:2' }, 3, null] };
  assert.deepEqual([...collectStrings(value, (t) => t.startsWith('photo:'))], ['photo:1', 'photo:2']);
  assert.deepEqual(mapStrings(value, (t) => t.toUpperCase()), { a: 'PHOTO:1', b: [{ c: 'PHOTO:2' }, 3, null] });
});

test('only safe links and readable colours are accepted', () => {
  assert.equal(safeLink('javascript:alert(1)'), '#sabores');
  assert.equal(safeLink(' https://satuco.test '), 'https://satuco.test');
  assert.ok(isReadableBrand('#FFCD00'));
  assert.ok(!isReadableBrand('#1C1712'));
  assert.ok(!isReadableBrand('red'));
});

test('unfinished work is not published', () => {
  assert.deepEqual(findProblems(INITIAL_STATE), []);
  const dish = { ...INITIAL_STATE.dishes[0], id: 'x', name: '', price: 0 };
  assert.equal(findProblems({ ...INITIAL_STATE, dishes: [dish] }).length, 1);
  assert.match(findProblems({ ...INITIAL_STATE, dishes: [{ ...dish, name: 'Nueva' }] })[0], /Nueva.*precio/);
  const [coupon] = INITIAL_STATE.coupons;
  assert.match(findProblems({ ...INITIAL_STATE, coupons: [coupon, { ...coupon, id: 'y' }] })[0], /repetido/);
  const section = { id: 'custom-1', title: '', description: '', layout: 'banner_cta' as const, enabled: true, createdAt: '' };
  const sectionsOrder = [...INITIAL_STATE.sectionsOrder, { id: 'custom-1', name: 'Banner', type: 'custom' as const, enabled: true }];
  assert.match(findProblems({ ...INITIAL_STATE, customSections: [section], sectionsOrder })[0], /vacía/);
});

test('delivery zones: older configs get the default, an emptied one stays empty', () => {
  const { deliveryZones: _, ...older } = INITIAL_STATE.restaurantInfo;
  assert.equal(mergeConfig(INITIAL_STATE, { restaurantInfo: older }).restaurantInfo.deliveryZones, INITIAL_STATE.restaurantInfo.deliveryZones);
  assert.equal(mergeConfig(INITIAL_STATE, { restaurantInfo: { ...older, deliveryZones: '' } }).restaurantInfo.deliveryZones, '');
});
