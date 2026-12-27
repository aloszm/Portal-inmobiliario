import test from 'node:test';
import assert from 'node:assert/strict';
import { deducible, enlace, errores, mensaje, pesos, USOS } from '../js/cuentas.js';

const hoy = new Date(2026, 11, 27);
const bien = { coche: 'Nissan Versa', anio: '2021', uso: 'personal', cp: '72000', edad: '34' };

test('el ejemplo de la CONDUSEF: 5% de 200,000 son 10,000 y pagan 190,000', () => {
  assert.deepEqual(deducible(200000, 5), { tuyo: 10000, suyo: 190000 });
});

test('las dos partes siempre suman el valor del coche', () => {
  for (let v = 50000; v <= 800000; v += 10000) for (const p of [3, 5, 10, 20]) {
    const { tuyo, suyo } = deducible(v, p);
    assert.equal(tuyo + suyo, v);
  }
});

test('pesos con comas', () => assert.equal(pesos(1234567), '$1,234,567'));

test('datos completos no marcan nada', () => assert.deepEqual(errores(bien, hoy), {}));

test('vacío marca los cinco datos', () => {
  assert.deepEqual(Object.keys(errores({}, hoy)), ['coche', 'anio', 'uso', 'cp', 'edad']);
});

test('límites: año, código postal y edad', () => {
  assert.ok(!errores({ ...bien, anio: '2027' }, hoy).anio);
  assert.ok(errores({ ...bien, anio: '2028' }, hoy).anio);
  assert.ok(errores({ ...bien, anio: '21' }, hoy).anio);
  assert.ok(!errores({ ...bien, cp: '01000' }, hoy).cp, 'los que empiezan con cero valen');
  assert.ok(errores({ ...bien, cp: '7200' }, hoy).cp);
  assert.ok(errores({ ...bien, edad: '17' }, hoy).edad);
  assert.ok(!errores({ ...bien, edad: '18' }, hoy).edad);
  assert.ok(errores({ ...bien, uso: 'toString' }, hoy).uso, 'no acepta usos que no existen');
});

test('el mensaje deja huecos donde falta y nunca dice undefined', () => {
  assert.match(mensaje({}), /Coche: ____ ____/);
  assert.doesNotMatch(mensaje({}), /undefined|null/);
  assert.match(mensaje(bien), /Nissan Versa 2021/);
});

test('el enlace aguanta acentos, signos y saltos', () => {
  const texto = mensaje({ ...bien, coche: 'Citroën C3 & más #1' });
  assert.equal(new URL(enlace('+52 1 222', texto)).searchParams.get('text'), texto);
  assert.ok(enlace('+52 1 222', '').startsWith('https://wa.me/521222?'));
  assert.ok(enlace('', 'x').startsWith('https://wa.me/?text='));
});

test('los usos de trabajo avisan; el personal no', () => {
  assert.equal(USOS.personal.aviso, '');
  assert.ok(USOS.app.aviso && USOS.trabajo.aviso);
});
