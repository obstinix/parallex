import assert from 'node:assert/strict';
import { test } from 'node:test';
import { byGroup, type Entry, search } from '../../src/library/search.ts';

const entries: Entry[] = [
  { id: 'polarity-switch', name: 'Polarity switch', group: 'Buttons and switches', sentence: 'A switch with a pole.', words: ['follows the pointer', 'drag', 'Knob'], inputs: [], dependencies: [] },
  { id: 'sheets', name: 'Stacking sheets', group: 'Scroll', sentence: 'Sheets that pile up.', words: ['stacks on scroll', 'scroll'], inputs: [], dependencies: [] },
  { id: 'dial', name: 'Dial', group: 'Forms and numbers', sentence: 'Turns to set a number.', words: ['turns', 'drag', 'Notch'], inputs: [], dependencies: [] },
];
const ids = (query: string) => search(entries, query).map((entry) => entry.id);

test('finds by name, by behaviour and by part', () => {
  assert.deepEqual(ids('pola'), ['polarity-switch']);
  assert.deepEqual(ids('follows the pointer'), ['polarity-switch']);
  assert.deepEqual(ids('stacks on scroll'), ['sheets']);
  assert.deepEqual(ids('notch'), ['dial']);
});

test('says why something was found', () => {
  assert.equal(search(entries, 'knob')[0]!.why, 'Knob');
});

test('every word has to match', () => {
  assert.deepEqual(ids('drag notch'), ['dial']);
  assert.deepEqual(ids('drag banana'), []);
});

test('an empty search lists everything, and groups keep their order', () => {
  assert.equal(ids('').length, 3);
  assert.deepEqual(byGroup(entries).map(([group]) => group), ['Buttons and switches', 'Scroll', 'Forms and numbers']);
});

test('the way down to the open sheet is safe, and sideways is not', async () => {
  const { inTriangle } = await import('../../src/ui/triangle.ts');
  const from = { x: 1100, y: 40 };
  const left = { x: 0, y: 76 };
  const right = { x: 1440, y: 76 };
  assert.ok(inTriangle({ x: 1000, y: 60 }, from, left, right));
  assert.ok(!inTriangle({ x: 1200, y: 38 }, from, left, right));
});
