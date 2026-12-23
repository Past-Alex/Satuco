import assert from 'node:assert/strict';
import test from 'node:test';
import { DISHES } from '../data/restaurantData';
import { dishPhoto, dishShortName } from './dishes';

test('every built-in dish has a short name', () => {
  for (const dish of DISHES) assert.ok(dishShortName(dish).length <= 28, dish.name);
});

test('dishes saved before short names existed still get one', () => {
  assert.equal(dishShortName({ ...DISHES[0], shortName: undefined }), 'Lomo fino');
});

test('a renamed dish shows its new name', () => {
  assert.equal(dishShortName({ ...DISHES[0], shortName: undefined, name: 'Carne picante' }), 'Carne picante');
});

test('a shared photo is only shown on the first dish', () => {
  const [a, b] = [{ ...DISHES[0], image: 'x.jpg' }, { ...DISHES[1], image: 'x.jpg' }];
  assert.equal(dishPhoto(a, [a, b]), 'x.jpg');
  assert.equal(dishPhoto(b, [a, b]), undefined);
  assert.equal(dishPhoto({ ...b, image: undefined }, [a, b]), undefined);
});
