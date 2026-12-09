import test from 'node:test';
import assert from 'node:assert/strict';
import {
  addCategory,
  applyLayoutPreset,
  deleteCategory,
  moveCardStep,
  moveCardToGroup,
  moveCategoryStep,
  moveInLayout,
  resolveCategories,
  restoreLayout,
  setItemWidth,
  toggleHiddenService,
  updateCategory,
} from './service-layout.mjs';

const categories = [{ id: 'a', label: 'A' }, { id: 'b', label: 'B' }];
const services = [{ id: 'one', category: 'A' }, { id: 'two', category: 'A' }, { id: 'three', category: 'B' }];

test('categories and cards move independently without losing cards', () => {
  const initial = restoreLayout(null, categories, services);
  const categoriesMoved = moveInLayout(initial, { kind: 'category', id: 'a' }, { kind: 'category', id: 'b' });
  assert.deepEqual(categoriesMoved.order, ['b', 'a']);
  const reordered = moveInLayout(categoriesMoved, { kind: 'card', group: 'a', id: 'one' }, { kind: 'card', group: 'a', id: 'two' });
  assert.deepEqual(reordered.groups.a, ['two', 'one']);
  const regrouped = moveInLayout(reordered, { kind: 'card', group: 'a', id: 'one' }, { kind: 'card', group: 'b', id: 'three' });
  assert.deepEqual(regrouped.groups, { a: ['two'], b: ['one', 'three'] });
  assert.deepEqual(restoreLayout(JSON.parse(JSON.stringify(regrouped)), categories, services), regrouped);
});

test('saved layouts retain moved cards and reconcile removed or new services', () => {
  const saved = { order: ['b', 'old', 'b'], groups: { a: ['gone'], b: ['one', 'three', 'one'] } };
  assert.deepEqual(restoreLayout(saved, categories, services), {
    order: ['b', 'a'], groups: { a: ['two'], b: ['one', 'three'] }, widths: { categories: {}, cards: {} },
  });
});

test('valid widths survive reload and moving a card between categories', () => {
  const initial = restoreLayout({ widths: { categories: { a: 'full', b: 'invalid' }, cards: { one: '2', gone: 'full' } } }, categories, services);
  const moved = moveInLayout(initial, { kind: 'card', group: 'a', id: 'one' }, { kind: 'card', group: 'b' });
  assert.deepEqual(moved.widths, { categories: { a: 'full' }, cards: { one: '2' } });
  assert.deepEqual(restoreLayout(JSON.parse(JSON.stringify(moved)), categories, services), moved);
});

test('custom categories can be created, renamed, hold cards, and migrate cards safely on delete', () => {
  let layout = restoreLayout(null, categories, services);
  layout = addCategory(layout, 'Surveillance', 'shield');
  const customId = layout.order.find(id => id.startsWith('custom-'));
  assert.ok(customId);
  layout = moveCardToGroup(layout, 'a', 'one', customId);
  assert.deepEqual(layout.groups[customId], ['one']);

  layout = updateCategory(layout, customId, { label: 'Monitoring', iconId: 'server' }, categories);
  layout = updateCategory(layout, 'a', { label: 'Alpha' }, categories);
  const resolved = resolveCategories(layout, categories);
  assert.equal(resolved.find(c => c.id === customId)?.label, 'Monitoring');
  assert.equal(resolved.find(c => c.id === 'a')?.label, 'Alpha');

  // Survives JSON roundtrip
  const restored = restoreLayout(JSON.parse(JSON.stringify(layout)), categories, services);
  assert.deepEqual(restored, layout);

  // Deleting custom category migrates its cards to first remaining category
  const afterDelete = deleteCategory(restored, customId);
  assert.ok(!afterDelete.order.includes(customId));
  assert.ok(afterDelete.groups[afterDelete.order[0]].includes('one'));
});

test('step moves, widths, hidden services, and presets work cleanly', () => {
  let layout = restoreLayout(null, categories, services);
  layout = moveCategoryStep(layout, 'a', 1);
  assert.deepEqual(layout.order, ['b', 'a']);
  layout = moveCardStep(layout, 'a', 'two', -1);
  assert.deepEqual(layout.groups.a, ['two', 'one']);
  layout = setItemWidth(layout, 'cards', 'two', 'full');
  assert.equal(layout.widths.cards.two, 'full');
  layout = setItemWidth(layout, 'cards', 'two', '1');
  assert.equal(layout.widths.cards.two, undefined);

  layout = toggleHiddenService(layout, 'three');
  assert.deepEqual(layout.hidden, ['three']);
  layout = toggleHiddenService(layout, 'three');
  assert.equal(layout.hidden, undefined);

  const wide = applyLayoutPreset(layout, 'wide', categories, services);
  assert.deepEqual(wide.widths.categories, { b: 'full', a: 'full' });

  // Fine-grained shrink sizes (1/4, 1/3 for categories; xs, sm for cards)
  let shrunk = setItemWidth(layout, 'categories', 'a', '1/4');
  shrunk = setItemWidth(shrunk, 'categories', 'b', '1/3');
  shrunk = setItemWidth(shrunk, 'cards', 'one', 'xs');
  shrunk = setItemWidth(shrunk, 'cards', 'two', 'sm');
  assert.equal(shrunk.widths.categories.a, '1/4');
  assert.equal(shrunk.widths.categories.b, '1/3');
  assert.equal(shrunk.widths.cards.one, 'xs');
  assert.equal(shrunk.widths.cards.two, 'sm');
  assert.deepEqual(restoreLayout(JSON.parse(JSON.stringify(shrunk)), categories, services), shrunk);

  const mini = applyLayoutPreset(layout, 'mini', categories, services);
  assert.deepEqual(mini.widths.categories, { b: '1/4', a: '1/4' });
  assert.equal(mini.widths.cards.one, 'xs');
});
