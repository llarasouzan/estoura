import assert from 'node:assert/strict';
import { test } from 'node:test';
import { DEFAULT_NOTE, MAX_NOTE, NAMES, TOASTS, cleanNote, clockText, decodeNote, encodeNote, focus, midnight } from '../js/brinde.js';

test('há um brinde diferente para cada uma das quatro', () => {
  assert.equal(TOASTS.length, 4);
  assert.equal(new Set(TOASTS.map((t) => t.text)).size, 4);
  assert.equal(NAMES, 'Luiza, Lara, Ana e Aline');
});
test('o zoom nunca mostra borda vazia', () => {
  for (const at of [...TOASTS, { x: 0, y: 0 }, { x: 1, y: 1 }]) {
    const { left, top } = focus(at, 2.3);
    for (const v of [left, top]) assert.ok(v <= 0 && v >= -130.0001);
  }
});
test('o recado sobrevive ao link', () => {
  assert.equal(decodeNote(`#${encodeNote('Amo vocês, 100% 💛')}`), 'Amo vocês, 100% 💛');
  assert.ok(DEFAULT_NOTE.length <= MAX_NOTE);
});
test('recados estranhos são limpos ou ignorados', () => {
  assert.equal(cleanNote(' <b>oi\n\n meninas '), 'b oi meninas');
  assert.equal(cleanNote('a'.repeat(300)).length, MAX_NOTE);
  for (const bad of ['', null, '#outra=1', '#recado=%E0%A4%A']) assert.equal(decodeNote(bad), '');
});
test('o relógio conta até a virada', () => {
  assert.equal(clockText(1000 * (86400 + 3 * 3600 + 4 * 60 + 5)), '1 dia e 03:04:05 para 2027');
  assert.equal(clockText(9500), '00:00:10 para 2027');
  assert.equal(clockText(0), 'Já é 2027!');
  assert.equal(new Date(midnight()).getFullYear(), 2027);
});
