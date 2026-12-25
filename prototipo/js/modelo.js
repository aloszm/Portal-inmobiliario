// Reglas del negocio. Aquí no hay nada de pantalla: son funciones puras que
// reciben un estado y devuelven otro nuevo, por eso se pueden probar solas.

export const VIGENCIA = 15;      // días que dura una confirmación
export const AVISO = 4;          // días antes de vencer en que se avisa al asesor
export const LIMITE_GRATIS = 5;  // propiedades publicadas en el plan gratis
export const FOTOS_MINIMAS = 3;

export const ESTADOS_CONTACTO = ['nuevo', 'contestado', 'visita', 'cerrado', 'descartado'];

const cambiar = (lista, id, cambios) =>
  lista.map(x => (x.id === id ? { ...x, ...(typeof cambios === 'function' ? cambios(x) : cambios) } : x));

const normal = t => String(t).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

// ---------- Consultas ----------

export const asesorDe = (e, id) => e.asesores.find(a => a.id === id);
export const propiedadDe = (e, id) => e.propiedades.find(p => p.id === id);

export const diasSinConfirmar = (e, p) => e.dia - p.confirmada;
export const diasRestantes = (e, p) => VIGENCIA - diasSinConfirmar(e, p);

/** Situación real de un anuncio: la que decide si el público lo ve. */
export function situacion(e, p) {
  if (p.estado !== 'activa') return p.estado;                       // pausada, reportada, cerrada
  if (!asesorDe(e, p.asesor)?.verificado) return 'en-revision';
  const quedan = diasRestantes(e, p);
  if (quedan <= 0) return 'vencida';
  return quedan <= AVISO ? 'por-vencer' : 'publicada';
}

export const esPublica = (e, p) => ['publicada', 'por-vencer'].includes(situacion(e, p));

export const ORDENES = {
  confirmada: (a, b) => b.confirmada - a.confirmada || a.precio - b.precio,
  barata: (a, b) => a.precio - b.precio,
  cara: (a, b) => b.precio - a.precio,
  grande: (a, b) => b.m2 - a.m2,
};

export function buscar(e, f = {}) {
  const palabras = normal(f.texto ?? '').split(/\s+/).filter(Boolean);
  return e.propiedades
    .filter(p => {
      if (!esPublica(e, p)) return false;
      if (f.operacion && p.operacion !== f.operacion) return false;
      if (f.tipo && p.tipo !== f.tipo) return false;
      if (f.zona && p.zona !== f.zona) return false;
      if (f.max && p.precio > Number(f.max)) return false;
      if (f.recamaras && (p.recamaras ?? 0) < Number(f.recamaras)) return false;
      if (f.guardadas && !e.guardadas.includes(p.id)) return false;
      if (!palabras.length) return true;
      const donde = normal([p.titulo, p.zona, p.tipo, p.descripcion, asesorDe(e, p.asesor).nombre].join(' '));
      return palabras.every(w => donde.includes(w));
    })
    .sort(ORDENES[f.orden] ?? ORDENES.confirmada);
}

/** Propias + las de colegas que el asesor aceptó promover. */
export function catalogoDe(e, idAsesor) {
  const deColegas = e.colaboraciones.filter(c => c.asesor === idAsesor).map(c => c.propiedad);
  return e.propiedades.filter(p => esPublica(e, p) && (p.asesor === idAsesor || deColegas.includes(p.id)));
}

/** Mismo tipo, zona y operación, con precio y tamaño casi iguales: quizá es la misma casa. */
export function posibleDuplicada(e, n) {
  const cerca = (a, b) => Math.abs(a - b) <= Math.max(a, b) * 0.03;
  return e.propiedades.find(p =>
    p.id !== n.id && p.estado !== 'cerrada' &&
    p.tipo === n.tipo && p.zona === n.zona && p.operacion === n.operacion &&
    cerca(p.precio, n.precio) && cerca(p.m2, n.m2));
}

export function pendientesDe(e, idAsesor) {
  const mias = e.propiedades.filter(p => p.asesor === idAsesor && p.estado === 'activa');
  return {
    contactos: e.contactos.filter(c => c.asesor === idAsesor && c.estado === 'nuevo'),
    vencidas: mias.filter(p => situacion(e, p) === 'vencida'),
    porVencer: mias.filter(p => situacion(e, p) === 'por-vencer'),
    pocasFotos: mias.filter(p => p.fotos.length < FOTOS_MINIMAS && p.tipo !== 'Terreno'),
  };
}

export function validar(n) {
  const errores = {};
  if (!n.fotos?.length) errores.fotos = 'Agrega al menos una foto.';
  if (!(n.precio > 0)) errores.precio = 'Escribe el precio, solo números.';
  if (!(n.m2 > 0)) errores.m2 = 'Escribe los metros cuadrados.';
  if (!n.zona) errores.zona = 'Elige la zona.';
  if ((n.titulo ?? '').trim().length < 10) errores.titulo = 'Escribe un título de al menos 10 letras.';
  return errores;
}

// ---------- Acciones ----------

export function publicar(e, n) {
  const errores = validar(n);
  if (Object.keys(errores).length) throw new Error(Object.values(errores)[0]);
  const activas = e.propiedades.filter(p => p.asesor === n.asesor && p.estado === 'activa').length;
  if (asesorDe(e, n.asesor).plan === 'gratis' && activas >= LIMITE_GRATIS) {
    throw new Error(`El plan gratis permite ${LIMITE_GRATIS} propiedades. Pausa una o cambia de plan.`);
  }
  const nueva = { ...n, id: `nueva-${e.consecutivo}`, estado: 'activa', confirmada: e.dia, vistas: 0 };
  return { ...e, consecutivo: e.consecutivo + 1, propiedades: [nueva, ...e.propiedades] };
}

export const confirmar = (e, id) =>
  ({ ...e, propiedades: cambiar(e.propiedades, id, { confirmada: e.dia, estado: 'activa' }) });

export const cambiarEstado = (e, id, estado) =>
  ({ ...e, propiedades: cambiar(e.propiedades, id, { estado }) });

export const ver = (e, id) =>
  ({ ...e, propiedades: cambiar(e.propiedades, id, p => ({ vistas: p.vistas + 1 })) });

export const guardar = (e, id) =>
  ({ ...e, guardadas: e.guardadas.includes(id) ? e.guardadas.filter(x => x !== id) : [...e.guardadas, id] });

/** El contacto es de quien promueve el enlace: si llegó por la página de Lupita, es de Lupita. */
export function contactar(e, { propiedad, asesor, nombre, mensaje, origen = 'Portal' }) {
  const p = propiedadDe(e, propiedad);
  if (!p || !esPublica(e, p)) throw new Error('Esta propiedad ya no está disponible.');
  const c = {
    id: `c${e.consecutivo}`, dia: e.dia, estado: 'nuevo', propiedad, mensaje, origen,
    asesor: asesor ?? p.asesor, nombre: nombre?.trim() || 'Sin nombre',
  };
  return { ...e, consecutivo: e.consecutivo + 1, contactos: [c, ...e.contactos] };
}

export const moverContacto = (e, id, estado) => {
  if (!ESTADOS_CONTACTO.includes(estado)) throw new Error('Estado de contacto desconocido.');
  return { ...e, contactos: cambiar(e.contactos, id, { estado }) };
};

export function colaborar(e, propiedad, asesor) {
  const p = propiedadDe(e, propiedad);
  if (p.asesor === asesor || !p.comparte) return e;
  const ya = e.colaboraciones.some(c => c.propiedad === propiedad && c.asesor === asesor);
  return {
    ...e,
    colaboraciones: ya
      ? e.colaboraciones.filter(c => !(c.propiedad === propiedad && c.asesor === asesor))
      : [...e.colaboraciones, { propiedad, asesor }],
  };
}

export const verificar = (e, id) => ({ ...e, asesores: cambiar(e.asesores, id, { verificado: true }) });

export function reportar(e, propiedad, motivo) {
  const r = { id: `r${e.consecutivo}`, propiedad, motivo, dia: e.dia, abierto: true };
  return { ...e, consecutivo: e.consecutivo + 1, reportes: [r, ...e.reportes] };
}

export function resolverReporte(e, id, bajar) {
  const r = e.reportes.find(x => x.id === id);
  const sig = { ...e, reportes: cambiar(e.reportes, id, { abierto: false, bajada: bajar }) };
  return bajar ? cambiarEstado(sig, r.propiedad, 'reportada') : sig;
}

// ---------- El paso del tiempo ----------

// Azar con semilla: la simulación da lo mismo cada vez, y así se puede probar.
export function azar(semilla) {
  let s = semilla >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const NOMBRES = ['Karla M.', 'Óscar T.', 'Fernanda R.', 'Luis Á.', 'Daniela P.', 'Hugo S.', 'Renata C.', 'Memo V.', 'Alicia G.', 'Toño B.'];
const MENSAJES = ['¿Sigue disponible?', '¿Podría verla el sábado?', '¿Aceptan crédito bancario?', '¿Cuánto es el mantenimiento?', '¿Es negociable el precio?'];

/** Avanza días. Los demás asesores confirman y contestan solos; por el que tú manejas respondes tú. */
export function avanzar(e, dias, jugador) {
  let s = e;
  for (let i = 0; i < dias; i++) {
    s = { ...s, dia: s.dia + 1 };
    const r = azar(s.dia * 7919);
    const contactos = [];
    const propiedades = s.propiedades.map(p => {
      const suerte = r(), interes = r();
      const estabaPublica = esPublica(s, p);
      const vistas = estabaPublica ? p.vistas + Math.round(4 + interes * 14 + p.fotos.length * 2) : p.vistas;
      if (estabaPublica && suerte < 0.035) {
        contactos.push({
          id: `d${s.dia}-${p.id}`, dia: s.dia, estado: 'nuevo', propiedad: p.id, asesor: p.asesor,
          nombre: NOMBRES[Math.floor(r() * NOMBRES.length)], mensaje: MENSAJES[Math.floor(r() * MENSAJES.length)],
          origen: r() < 0.6 ? 'Su página' : 'Portal',
        });
      }
      const seOcupa = p.asesor !== jugador && p.estado === 'activa' && diasRestantes(s, p) <= 2 && suerte < 0.75;
      return { ...p, vistas, confirmada: seOcupa ? s.dia : p.confirmada };
    });
    const previos = s.contactos.map(c => (c.asesor !== jugador && c.estado === 'nuevo' ? { ...c, estado: 'contestado' } : c));
    s = { ...s, propiedades, contactos: [...contactos, ...previos] };
  }
  return s;
}

// ---------- Cuentas del negocio ----------

// Precios públicos consultados el 25 de diciembre de 2026 (dólares al mes).
export const COSTOS = { vercel: 20, supabase: 25, gbIncluidos: 250, gbExtra: 0.09 };

export function cuentas({ asesores, pagan, mensualidad, visitas, mb, dolar }) {
  const clientes = Math.round(asesores * pagan / 100);
  const gb = visitas * mb / 1000;
  const transferencia = Math.max(0, gb - COSTOS.gbIncluidos) * COSTOS.gbExtra;
  const costo = (COSTOS.vercel + COSTOS.supabase + transferencia) * dolar;
  const ingreso = clientes * mensualidad;
  return { clientes, gb, ingreso, costo, queda: ingreso - costo, equilibrio: Math.ceil(costo / mensualidad) };
}
