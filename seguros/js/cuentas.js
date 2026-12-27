// Cuentas y reglas, sin tocar la pantalla: por eso se pueden probar solas.

export const USOS = {
  personal: { texto: 'personal', aviso: '' },
  app: {
    texto: 'Uber, DiDi u otra app',
    aviso: 'Qué bueno que lo dices. Con un seguro de uso personal pueden no pagarte, aunque ese día traigas la app apagada. Te cotizo uno que sí lo permita.',
  },
  trabajo: {
    texto: 'reparto o trabajo',
    aviso: 'Este uso se declara al contratar. Si la póliza dice "personal" y lo usas para repartir, pueden no pagarte.',
  },
};

/** Lo que pone el cliente y lo que paga la aseguradora cuando el coche se pierde completo. */
export function deducible(valor, porcentaje) {
  const tuyo = Math.round((valor * porcentaje) / 100);
  return { tuyo, suyo: valor - tuyo };
}

export const pesos = (n) => '$' + Math.round(n).toLocaleString('es-MX');

/** Revisa los datos y dice, en palabras normales, qué falta. Vacío = todo bien. */
export function errores({ coche, anio, uso, cp, edad }, hoy = new Date()) {
  const e = {};
  if (String(coche ?? '').trim().length < 3) e.coche = 'Escribe la marca y el modelo, por ejemplo: Nissan Versa';
  const a = Number(anio), tope = hoy.getFullYear() + 1;
  if (!/^\d{4}$/.test(String(anio ?? '').trim()) || a < 1950 || a > tope) e.anio = `Escribe el año con cuatro números, hasta ${tope}`;
  if (!Object.hasOwn(USOS, uso ?? '')) e.uso = 'Elige para qué lo usas';
  if (!/^\d{5}$/.test(String(cp ?? '').trim())) e.cp = 'El código postal lleva cinco números';
  const n = Number(edad);
  if (!/^\d{2}$/.test(String(edad ?? '').trim()) || n < 18) e.edad = 'Escribe la edad, de 18 a 99';
  return e;
}

const hueco = (v) => String(v ?? '').trim().replace(/\s+/g, ' ') || '____';

/** El mensaje que el cliente manda. Lo que falta sale como ____ */
export function mensaje({ coche, anio, uso, cp, edad }) {
  return [
    'Hola, quiero cotizar el seguro de mi coche.',
    `Coche: ${hueco(coche)} ${hueco(anio)}`,
    `Uso: ${Object.hasOwn(USOS, uso ?? '') ? USOS[uso].texto : '____'}`,
    `Código postal: ${hueco(cp)}`,
    `Edad de quien más lo maneja: ${hueco(edad)}`,
  ].join('\n');
}

/** Sin número configurado, WhatsApp pregunta a quién mandarlo. */
export function enlace(numero, texto) {
  return `https://wa.me/${String(numero ?? '').replace(/\D/g, '')}?text=${encodeURIComponent(texto)}`;
}
