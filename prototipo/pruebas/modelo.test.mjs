import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import * as m from '../js/modelo.js';
import { estadoInicial, ZONAS } from '../js/datos.js';

const inicio = () => estadoInicial();
const nueva = (cambios = {}) => ({
  asesor: 'lupita', tipo: 'Casa', operacion: 'venta', zona: 'Carretas', titulo: 'Casa con patio grande',
  precio: 3210000, m2: 141, recamaras: 3, banos: 2, fotos: ['nueva-1'], descripcion: '', ...cambios,
});

test('datos: ids únicos, fotos existentes y ninguna foto repetida entre propiedades', () => {
  const e = inicio();
  const ids = e.propiedades.map(p => p.id);
  assert.equal(new Set(ids).size, ids.length);
  const fotos = e.propiedades.flatMap(p => p.fotos);
  assert.equal(new Set(fotos).size, fotos.length, 'hay fotos repetidas');
  for (const f of fotos) for (const t of ['', '-s']) {
    assert.ok(existsSync(new URL(`../fotos/${f}${t}.webp`, import.meta.url)), `falta ${f}${t}`);
  }
  for (const p of e.propiedades) {
    assert.ok(m.asesorDe(e, p.asesor), p.id);
    assert.ok(ZONAS[p.zona], `zona ${p.zona}`);
  }
});

test('datos: ninguna propiedad de ejemplo parece duplicada de otra', () => {
  const e = inicio();
  for (const p of e.propiedades) assert.equal(m.posibleDuplicada(e, p), undefined, p.id);
});

test('una propiedad vence a los 15 días y vuelve al confirmarla', () => {
  let e = m.publicar(inicio(), nueva());
  const id = e.propiedades[0].id;
  const en = d => ({ ...e, dia: e.propiedades[0].confirmada + d });
  assert.equal(m.situacion(en(10), e.propiedades[0]), 'publicada');
  assert.equal(m.situacion(en(11), e.propiedades[0]), 'por-vencer');
  assert.equal(m.situacion(en(14), e.propiedades[0]), 'por-vencer');
  assert.equal(m.situacion(en(15), e.propiedades[0]), 'vencida');
  const vuelta = m.confirmar(en(20), id);
  assert.equal(m.situacion(vuelta, m.propiedadDe(vuelta, id)), 'publicada');
});

test('lo de un asesor sin verificar no se ve hasta que se aprueba', () => {
  const e = inicio();
  const suyas = x => m.buscar(x).filter(p => p.asesor === 'ivan').length;
  assert.equal(suyas(e), 0);
  assert.ok(suyas(m.verificar(e, 'ivan')) > 0);
});

test('buscar ignora acentos y mayúsculas, y combina filtros', () => {
  const e = inicio();
  assert.ok(m.buscar(e, { texto: 'ALAMOS' }).length > 0);
  const r = m.buscar(e, { operacion: 'renta', max: 15000 });
  assert.ok(r.length > 0 && r.every(p => p.operacion === 'renta' && p.precio <= 15000));
  const barata = m.buscar(e, { orden: 'barata' }).map(p => p.precio);
  assert.deepEqual(barata, [...barata].sort((a, b) => a - b));
});

test('publicar valida, respeta el plan gratis y no toca el estado anterior', () => {
  const e = inicio();
  const antes = JSON.stringify(e);
  assert.throws(() => m.publicar(e, nueva({ precio: 0 })), /precio/);
  assert.throws(() => m.publicar(e, nueva({ fotos: [] })), /foto/);
  const gratis = e.asesores.find(a => a.plan === 'gratis' && a.verificado).id;
  let s = e;
  while (s.propiedades.filter(p => p.asesor === gratis && p.estado === 'activa').length < m.LIMITE_GRATIS) {
    s = m.publicar(s, nueva({ asesor: gratis }));
  }
  assert.throws(() => m.publicar(s, nueva({ asesor: gratis })), /plan gratis/);
  assert.equal(JSON.stringify(e), antes);
});

test('detecta la misma casa subida dos veces', () => {
  const e = m.publicar(inicio(), nueva());
  assert.ok(m.posibleDuplicada(e, nueva({ precio: 3250000, m2: 140, titulo: 'Otro título' })));
  assert.equal(m.posibleDuplicada(e, nueva({ precio: 4500000 })), undefined);
});

test('el contacto es de quien promovió el enlace', () => {
  const e = inicio();
  const ajena = m.buscar(e).find(p => p.asesor !== 'lupita' && p.comparte);
  const col = m.colaborar(e, ajena.id, 'lupita');
  assert.ok(m.catalogoDe(col, 'lupita').some(p => p.id === ajena.id));
  assert.equal(m.contactar(col, { propiedad: ajena.id, asesor: 'lupita' }).contactos[0].asesor, 'lupita');
  assert.equal(m.contactar(col, { propiedad: ajena.id }).contactos[0].asesor, ajena.asesor);
  assert.equal(m.colaborar(col, ajena.id, 'lupita').colaboraciones.length, e.colaboraciones.length);
});

test('un reporte aceptado baja el anuncio', () => {
  const e = inicio(), p = m.buscar(e)[0];
  const r = m.reportar(e, p.id, 'Ya se vendió');
  const fin = m.resolverReporte(r, r.reportes[0].id, true);
  assert.equal(m.esPublica(fin, m.propiedadDe(fin, p.id)), false);
  assert.throws(() => m.contactar(fin, { propiedad: p.id }), /no está disponible/);
});

test('avanzar es repetible, y solo descuida las propiedades de quien juega', () => {
  const a = m.avanzar(inicio(), 20, 'lupita'), b = m.avanzar(inicio(), 20, 'lupita');
  assert.deepEqual(a, b);
  const deLupita = a.propiedades.filter(p => p.asesor === 'lupita' && p.estado === 'activa');
  assert.ok(deLupita.every(p => m.situacion(a, p) === 'vencida'));
  const otras = a.propiedades.filter(p => p.asesor !== 'lupita' && m.asesorDe(a, p.asesor).verificado);
  assert.ok(otras.filter(p => m.esPublica(a, p)).length / otras.length > 0.8);
  assert.ok(a.contactos.length > inicio().contactos.length);
  const abandonados = a.contactos.filter(c => c.estado === 'nuevo' && a.dia - c.dia > 1);
  assert.ok(abandonados.length > 0 && abandonados.every(c => c.asesor === 'lupita'));
});

test('cuentas: transferencia incluida, excedente y punto de equilibrio', () => {
  const base = { asesores: 100, pagan: 20, mensualidad: 249, visitas: 10000, mb: 2, dolar: 18 };
  const c = m.cuentas(base);
  assert.equal(c.clientes, 20);
  assert.equal(c.ingreso, 4980);
  assert.equal(c.costo, 45 * 18);
  assert.equal(c.equilibrio, 4);
  const pesada = m.cuentas({ ...base, visitas: 100000, mb: 10 });
  assert.equal(Math.round(pesada.costo), Math.round((45 + 750 * 0.09) * 18));
});
