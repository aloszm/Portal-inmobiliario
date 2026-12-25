import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { INICIOS, CUADROS, TIRAS, POR_TIRA, RANGOS, cuadroDe, descanso, vecinos } from '../js/pelicula.js';

const ULTIMO = INICIOS.at(-1), lee = (a) => readFileSync(new URL(`../${a}`, import.meta.url));
/** Ancho y alto de un webp con pérdida, leídos de su encabezado. */
const medidas = (b) => { assert.equal(b.toString('latin1', 0, 4) + b.toString('latin1', 8, 16), 'RIFFWEBPVP8 '); return [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff]; };

test('cada pretexto cae exactamente en su cuadro', () => { INICIOS.forEach((n, i) => assert.equal(cuadroDe(i), n)); });
test('entre pretextos nunca se regresa ni se sale', () => {
  let antes = -1; for (let s = 0; s <= 7.0001; s += 0.01) { const c = cuadroDe(s); assert.ok(c >= antes && c <= ULTIMO, `en ${s}`); antes = c; }
  assert.equal(cuadroDe(-1), 0); assert.equal(cuadroDe(99), ULTIMO);
});
test('los vecinos de cualquier punto existen y lo encierran', () => { for (let p = 0; p <= ULTIMO; p += 0.05) { const [a, b] = vecinos(p); assert.ok(CUADROS.includes(a) && CUADROS.includes(b) && a <= p && p <= b + 1e-9, `en ${p}`); } });
test('al soltar el dedo siempre cae en un cuadro que existe y queda cerca', () => { for (let p = 0; p <= ULTIMO; p += 0.05) { const n = descanso(p); assert.ok(CUADROS.includes(n) && Math.abs(n - p) <= 1.6 + 1e-9, `en ${p}`); } });
for (const [c, ancho] of [['grande', 1280], ['chica', 624]]) test(`${c}: están las ocho fotos y todas las tiras, con sus cuadros completos`, () => {
  const debe = [...INICIOS.map((_, i) => `foto-${i}.webp`), ...Array.from({ length: TIRAS }, (_, k) => `tira-${String(k).padStart(2, '0')}.webp`)]; assert.deepEqual(readdirSync(new URL(`../pelicula/${c}`, import.meta.url)).sort(), debe.sort());
  for (let k = 0; k < TIRAS; k++) assert.deepEqual(medidas(lee(`pelicula/${c}/tira-${String(k).padStart(2, '0')}.webp`)), [ancho, 800 * CUADROS.slice(k * POR_TIRA, (k + 1) * POR_TIRA).length], `tira ${k}`);
});
test('la página y el estudio hablan de los mismos cuadros a la mitad', () => {
  const linea = lee('estudio/rueda.py').toString().match(/^MEDIOS = (.+)$/m)[1]; assert.deepEqual(JSON.parse(linea.replaceAll('(', '[').replaceAll(')', ']')).sort((a, b) => a[0] - b[0]), [...RANGOS].sort((a, b) => a[0] - b[0]));
});
