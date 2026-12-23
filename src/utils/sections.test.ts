import assert from 'node:assert/strict';
import { test } from 'node:test';
import { DEFAULT_SECTIONS_ORDER, DEFAULT_SECTION_HEADERS, insertSectionInOrder, moveSectionInOrder, normalizeHeaders, normalizeSections } from './sections';

test('keeps the saved order, visibility and custom sections, and drops retired ones', () => {
  const result = normalizeSections([
    { id: 'faq', name: 'Preguntas Frecuentes (FAQ)', type: 'standard', enabled: true },
    { id: 'workshop', name: 'Taller', type: 'standard', enabled: true },
    { id: 'custom-1', name: 'Mi sección', type: 'custom', enabled: true },
    { id: 'menu', name: 'Viejo', type: 'standard', enabled: false },
  ]);
  assert.deepEqual(result.slice(0, 4).map((s) => [s.id, s.name, s.enabled]), [
    ['faq', 'Preguntas frecuentes', true],
    ['custom-1', 'Mi sección', true],
    ['favorites', 'Las favoritas', false],
    ['menu', 'Carta', false],
  ]);
  assert.ok(!result.some((s) => s.id === 'workshop'));
  assert.equal(result.length, DEFAULT_SECTIONS_ORDER.length + 1);
  assert.ok(result.slice(3).every((s) => !s.enabled));
});

test('never leaves an empty page', () => {
  assert.equal(normalizeSections([]), DEFAULT_SECTIONS_ORDER);
  assert.equal(normalizeSections(undefined), DEFAULT_SECTIONS_ORDER);
  assert.equal(normalizeSections([{ id: 'workshop', name: '', type: 'standard', enabled: true }]), DEFAULT_SECTIONS_ORDER);
});

test('replaces old built-in texts but respects what the owner wrote, even empty', () => {
  const result = normalizeHeaders({
    promos: { badge: '', title: 'Momentos para disfrutar y ahorrar', description: 'Texto del dueño' },
    craftStory: { badge: '', title: 'Mi título', description: '' },
  });
  assert.equal(result.promos.title, DEFAULT_SECTION_HEADERS.promos.title);
  assert.equal(result.promos.description, 'Texto del dueño');
  assert.equal(result.craftStory.title, 'Mi título');
  assert.equal(result.craftStory.description, '');
  assert.equal(result.faq.title, 'Preguntas frecuentes');
});

const order = (text: string) => text.split('').map((id) => ({ id: id.toLowerCase(), name: id, type: 'standard' as const, enabled: id === id.toUpperCase() }));
const ids = (items: { id: string }[]) => items.map((s) => s.id).join('');

test('moving skips hidden sections and stops at the ends', () => {
  assert.equal(ids(moveSectionInOrder(order('AxBC'), 'a', 'down')), 'xbac');
  assert.equal(ids(moveSectionInOrder(order('AxBC'), 'b', 'up')), 'baxc');
  assert.equal(ids(moveSectionInOrder(order('ABx'), 'b', 'down')), 'abx');
  assert.equal(ids(moveSectionInOrder(order('AB'), 'a', 'up')), 'ab');
});

test('adding shows the section exactly where it was asked', () => {
  const list = order('ABx');
  const result = insertSectionInOrder(list, list[2], 'a');
  assert.equal(ids(result), 'axb');
  assert.ok(result[1].enabled);
  assert.equal(ids(insertSectionInOrder(list, list[2], null)), 'xab');
});

test('the favourites, once part of the menu, appear right above it with its visibility', () => {
  const saved = [
    { id: 'hero', name: 'x', type: 'standard' as const, enabled: true },
    { id: 'craftStory', name: 'x', type: 'standard' as const, enabled: true },
    { id: 'menu', name: 'x', type: 'standard' as const, enabled: false },
  ];
  const result = normalizeSections(saved);
  assert.deepEqual(result.slice(0, 4).map((s) => [s.id, s.enabled]), [['hero', true], ['craftStory', true], ['favorites', false], ['menu', false]]);
  assert.equal(normalizeSections(result).filter((s) => s.id === 'favorites').length, 1);
});
