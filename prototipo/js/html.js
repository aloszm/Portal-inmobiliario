// Plantillas seguras: todo lo que se inserta se escapa, salvo lo que ya salió de html`` o crudo().
// Así un título como <script> se muestra como texto y nunca se ejecuta.
class Seguro {
  constructor(t) { this.t = t; }
  toString() { return this.t; }
}
const MAPA = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
const pasar = v => {
  if (v instanceof Seguro) return v.t;
  if (Array.isArray(v)) return v.map(pasar).join('');
  if (v === null || v === undefined || v === false) return '';
  return String(v).replace(/[&<>"']/g, c => MAPA[c]);
};
export const crudo = t => new Seguro(t);
export const html = (partes, ...v) => new Seguro(partes.reduce((s, p, i) => s + pasar(v[i - 1]) + p));

const pesos = new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN', maximumFractionDigits: 0 });
export const dinero = n => pesos.format(n);
export const numero = n => new Intl.NumberFormat('es-MX', { maximumFractionDigits: 1 }).format(n);
export const corto = n => (n >= 1e6 ? `${numero(Math.round(n / 1e4) / 100)} M` : `${numero(Math.round(n / 100) / 10)} mil`);
export const plural = (n, uno, varios) => `${numero(n)} ${n === 1 ? uno : varios}`;
