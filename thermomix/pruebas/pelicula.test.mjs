import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync } from 'node:fs';
import { PASOS, INICIOS, cuadroDe, orden } from '../js/pelicula.js';

test('cada pretexto cae exactamente en su cuadro', () => { INICIOS.forEach((n, i) => assert.equal(cuadroDe(i), n)); });
test('entre pretextos nunca se regresa ni se sale', () => {
  let antes = -1; for (let s = 0; s <= 7.0001; s += 0.01) { const c = cuadroDe(s); assert.ok(c >= antes && c <= INICIOS.at(-1), `en ${s}`); antes = c; }
  assert.equal(cuadroDe(-1), 0); assert.equal(cuadroDe(99), INICIOS.at(-1));
});
test('se piden todos los cuadros una sola vez, primero los de los pretextos', () => {
  const o = orden(), total = PASOS.reduce((a, b) => a + b) + 1; assert.equal(o.length, total); assert.equal(new Set(o).size, total); assert.deepEqual(o.slice(0, 8), INICIOS);
});
test('en el disco están todos los cuadros y las ocho fotos, en los dos tamaños', () => {
  const nombres = [...orden().map((n) => `${String(n).padStart(3, '0')}.webp`), ...INICIOS.map((_, i) => `foto-${i}.webp`)].sort();
  for (const c of ['grande', 'chica']) assert.deepEqual(readdirSync(new URL(`../pelicula/${c}`, import.meta.url)).sort(), nombres, c);
});
