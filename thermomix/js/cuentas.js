// Reglas puras: no tocan la página, por eso se pueden probar solas (npm test).
const SEMANAS_POR_MES = 52 / 12;
export const GARANTIA_MESES = 24;

export const pesos = (n) => '$' + Math.round(n).toLocaleString('es-MX');

/** Cuánto te ahorras y en cuántos meses se paga. `meses` es null si nunca se paga. */
export function cuenta({ precio, veces, gasto, cocinas, casa }) {
  const cambia = Math.min(Math.max(cocinas, 0), Math.max(veces, 0));
  const ahorro = cambia * (gasto - casa) * SEMANAS_POR_MES;
  return { cambia, ahorro, meses: ahorro > 0 && precio > 0 ? Math.ceil(precio / ahorro) : null };
}

/** El tono es honesto a propósito: si no conviene, la página lo dice. */
export function veredicto({ meses, ahorro }) {
  if (meses === null) return { grande: 'No se paga sola', texto: 'Con estos números no hay ahorro. Cómprala solo si la quieres por tiempo o por gusto, no por dinero.', conviene: false };
  const grande = enPalabras(meses), al = `Te quedarían unos ${pesos(ahorro)} al mes.`;
  if (meses <= GARANTIA_MESES) return { grande, texto: `${al} Se paga antes de que termine la garantía de fábrica.`, conviene: true };
  if (meses <= 60) return { grande, texto: `${al} Se paga, pero ya sin garantía de fábrica. Piénsala con calma.`, conviene: true };
  return { grande, texto: `${al} Es demasiado tiempo: por ahorro no te conviene.`, conviene: false };
}
export function enPalabras(meses) {
  if (meses <= 24) return meses === 1 ? '1 mes' : `${meses} meses`;
  const a = Math.floor(meses / 12), m = meses % 12;
  return a > 20 ? 'Más de 20 años' : `${a} años` + (m ? ` y ${m} ${m === 1 ? 'mes' : 'meses'}` : '');
}

const lista = (x) => x.length < 2 ? x.join('') : `${x.slice(0, -1).join(', ')} y ${x.at(-1)}`;

export function mensajeDemostracion({ nombre = '', platillos = [], personas = 4, dia = '', hora = '', colonia = '' }) {
  const n = nombre.trim(), c = colonia.trim().replace(/\.+$/, ''), cuando = [dia, hora].filter(Boolean).join(' ');
  return [`Hola, Alonso.${n ? ` Soy ${n}.` : ''} Quiero ver la Thermomix TM7 en acción.`, platillos.length ? `Se me antoja: ${lista(platillos)}.` : '', `Somos ${personas}.`, cuando ? `Me queda bien ${cuando}.` : '', c ? `Estoy en ${c}.` : ''].filter(Boolean).join(' ');
}
export function mensajeCuenta(datos) {
  const r = cuenta(datos), v = veredicto(r);
  return `Hola, Alonso. Hice la cuenta en tu página: pido comida ${datos.veces} veces por semana, gasto ${pesos(datos.gasto)} cada vez y cocinaría ${r.cambia}. ${r.meses === null ? 'No me sale por ahorro.' : `Se pagaría en ${v.grande}.`} ¿Tú cómo la ves?`;
}
/** Formato oficial de WhatsApp. Sin número, WhatsApp deja elegir a quién mandarlo. */
export function ligaWhatsApp(numero, texto) {
  return `https://wa.me/${String(numero || '').replace(/\D/g, '')}?text=${encodeURIComponent(texto)}`;
}
