// Une todo: guarda el estado, escucha los clics y vuelve a dibujar la pantalla.
import { crearMapa } from './mapa.js';
import { estadoInicial, puntoAproximado, ZONAS } from './datos.js';
import * as m from './modelo.js';
import * as v from './vistas.js';

const $ = s => document.querySelector(s);
const LLAVE = 'casa-conocida-1';
const borradorVacio = () => ({ tipo: 'Casa', operacion: 'venta', zona: '', precio: '', m2: '', recamaras: '', banos: '', comparte: 50, titulo: '', descripcion: '', ojo: '', fotos: [], asesor: 'lupita' });
const uiInicial = () => ({ filtros: {}, asesor: 'lupita', tour: 0, mapa: false, borrador: borradorVacio(), pesos: {}, cuentas: { asesores: 100, pagan: 20, mensualidad: 249, visitas: 20000, mb: 2, dolar: 18 } });

let e = estadoInicial(), ui = uiInicial(), mapa = null, anterior = null, reloj = 0;

const leer = () => { try { return JSON.parse(localStorage.getItem(LLAVE)); } catch { return null; } };
const guardarTodo = () => { try { localStorage.setItem(LLAVE, JSON.stringify({ e, ui })); } catch { /* sin espacio o sin permiso: la simulación sigue en memoria */ } };

// ---------- Rutas ----------

const SOLO_COMPRADOR = { comprar: { operacion: 'venta' }, rentar: { operacion: 'renta' }, guardadas: { guardadas: true } };
const actual = () => location.hash.slice(1) || 'inicio';
const papel = r => (/^(panel|publicar)/.test(r) ? 'asesor' : r.startsWith('direccion') ? 'admin' : 'comprador');

function vista(r) {
  const casa = r.match(/^casa-(.+?)(?:-con-([a-z]+))?$/), pag = r.match(/^asesor-([a-z]+)$/);
  if (casa) return v.ficha(e, casa[1], casa[2]);
  if (pag) return v.asesor(e, pag[1]);
  const mapaVistas = {
    inicio: v.inicio, buscar: v.buscar, comprar: v.buscar, rentar: v.buscar, guardadas: v.buscar, asesores: v.asesores, acerca: v.acerca,
    panel: v.hoy, 'panel-propiedades': v.propiedades, 'panel-contactos': v.contactos, 'panel-bolsa': v.bolsa, 'panel-pagina': v.pagina,
    publicar: v.publicar, direccion: v.direccion, 'direccion-cuentas': v.cuentas,
  };
  return (mapaVistas[r] ?? v.inicio)(e, ui);
}

function pintar() {
  const r = actual(), foco = document.activeElement?.id;
  $('#sim').innerHTML = String(v.barraSimulacion(e, papel(r)));
  $('#tour').innerHTML = String(v.recorrido(ui.tour));
  $('#cab').innerHTML = String(v.cabecera(e, r));
  $('#vista').innerHTML = String(vista(r));
  $('#pie').innerHTML = String(v.pie());
  if (foco) document.getElementById(foco)?.focus({ preventScroll: true });
  ponerMapa();
  guardarTodo();
}

async function ponerMapa() {
  mapa = null;
  const el = $('#mapa');
  if (!el) return;
  const p = el.dataset.area && m.propiedadDe(e, el.dataset.area);
  mapa = await crearMapa(el, p
    ? { puntos: [{ id: p.id, punto: p.punto }], area: true, zoom: 0.55 }
    : { puntos: v.pines(e, ui.filtros), zonas: ZONAS, alElegir: id => { location.hash = `casa-${id}`; } });
}

function navegar() {
  const r = actual();
  if (SOLO_COMPRADOR[r]) ui.filtros = { ...SOLO_COMPRADOR[r] };
  const casa = r.match(/^casa-(.+?)(?:-con-[a-z]+)?$/);
  if (casa && m.propiedadDe(e, casa[1])) e = m.ver(e, casa[1]);
  if (ui.tour !== null) {                          // el recorrido sigue a la pantalla, aunque se llegue por otro lado
    const paso = v.PASOS.findIndex(([h]) => (h.startsWith('casa-') ? r.startsWith('casa-') : h === r));
    if (paso >= 0) ui.tour = paso;
  }
  if (r === 'publicar') { ui.borrador.asesor = ui.asesor; ui.errores = {}; ui.falla = ''; }
  cerrar();
  pintar();
  scrollTo(0, 0);
  $('#vista h1')?.focus({ preventScroll: true });
}
const ir = r => (actual() === r ? navegar() : (location.hash = r));

// ---------- Avisos y ventanas ----------

function avisar(texto, deshacer) {
  clearTimeout(reloj);
  anterior = deshacer ?? null;
  $('#aviso span').textContent = texto;
  $('#aviso button').textContent = deshacer ? 'Deshacer' : 'Cerrar';
  $('#aviso').hidden = false;
  reloj = setTimeout(() => { $('#aviso').hidden = true; }, 7000);
}
const abrir = h => { const d = $('#ventana'); d.innerHTML = String(h); if (!d.open) d.showModal(); };
const cerrar = () => { if ($('#ventana').open) $('#ventana').close(); };

/** Aplica un cambio, vuelve a dibujar y ofrece deshacerlo. */
function aplicar(nuevo, texto) {
  const antes = e;
  e = nuevo;
  pintar();
  if (texto) avisar(texto, antes);
}

// ---------- Fotos ----------

const kb = b => (b > 1e6 ? `${(b / 1e6).toFixed(1)} MB` : `${Math.max(1, Math.round(b / 1e3))} KB`);

/** Reduce la foto en el propio equipo. Al redibujarla también se pierden los datos ocultos, como la ubicación GPS. */
async function comprimir(archivo) {
  const mapaBits = await createImageBitmap(archivo, { imageOrientation: 'from-image' });
  const f = Math.min(1, 1400 / Math.max(mapaBits.width, mapaBits.height));
  const c = document.createElement('canvas');
  c.width = Math.round(mapaBits.width * f); c.height = Math.round(mapaBits.height * f);
  c.getContext('2d').drawImage(mapaBits, 0, 0, c.width, c.height);
  mapaBits.close();
  const blob = await new Promise(r => c.toBlob(r, 'image/webp', 0.75));
  const url = await new Promise((r, x) => { const l = new FileReader(); l.onload = () => r(l.result); l.onerror = x; l.readAsDataURL(blob); });
  return { url, peso: `${kb(archivo.size)} → ${kb(blob.size)}` };
}

async function agregarFotos(archivos) {
  let malas = 0;
  for (const a of [...archivos].slice(0, 8 - ui.borrador.fotos.length)) {
    try {
      const { url, peso } = await comprimir(a);
      ui.borrador.fotos.push(url);
      ui.pesos[url.slice(-40)] = peso;
    } catch { malas++; }
  }
  if (malas) avisar(malas === 1 ? 'Una foto no se pudo leer. Prueba con JPG o PNG.' : `${malas} fotos no se pudieron leer. Prueba con JPG o PNG.`);
  refrescarBorrador();
}
function refrescarBorrador() {
  if (!$('#previa')) return;
  if (ui.borrador.fotos.length && ui.errores?.fotos) { delete ui.errores.fotos; $('#e-fotos')?.remove(); }
  $('#minis').innerHTML = String(v.misFotos(ui));
  $('#previa').innerHTML = String(v.previa(e, ui));
  guardarTodo();
}

// ---------- Lo que hace cada botón ----------

const HACER = {
  avanzar: d => {
    const n = Number(d.dias), antes = e.contactos.length;
    const nuevo = m.avanzar(e, n, ui.asesor), llegaron = nuevo.contactos.length - antes;
    const fuera = nuevo.propiedades.filter(p => m.esPublica(e, m.propiedadDe(e, p.id)) && !m.esPublica(nuevo, p)).length;
    aplicar(nuevo, `Día ${nuevo.dia}: ${llegaron === 1 ? 'llegó 1 contacto' : `llegaron ${llegaron} contactos`} y ${fuera === 1 ? '1 anuncio salió' : `${fuera} anuncios salieron`} del portal.`);
  },
  reiniciar: () => { const antes = e; e = estadoInicial(); ui = uiInicial(); ir('inicio'); avisar('Todo volvió al día 1.', antes); },
  tour: d => { ui.tour = d.a === '' ? null : Number(d.a); if (ui.tour === null) return pintar(); if (v.PASOS[ui.tour][0].startsWith('panel') || ui.tour === 4) ui.asesor = 'lupita'; if (ui.tour === 1) ui.filtros = {}; ir(v.PASOS[ui.tour][0]); },
  guardar: d => { e = m.guardar(e, d.id); pintar(); },
  limpiar: () => { ui.filtros = {}; ir('buscar'); },
  mapa: () => { ui.mapa = !ui.mapa; pintar(); },
  galeria: d => { const c = $('.carril'); c.scrollBy({ left: Number(d.a) * (c.firstElementChild.clientWidth + 10), behavior: 'smooth' }); },
  contactar: d => abrir(v.pedirDatos(e, m.propiedadDe(e, d.id), m.asesorDe(e, d.con), d.visita)),
  reportar: d => abrir(v.ventanaReporte(m.propiedadDe(e, d.id))),
  cerrar: () => cerrar(),
  'ir-panel': d => { ui.asesor = d.id; if (ui.tour === 2) ui.tour = 3; ir('panel'); },
  mover: d => aplicar(m.moverContacto(e, d.id, d.a), 'Contacto marcado como contestado.'),
  confirmar: d => aplicar(m.confirmar(e, d.id), 'Confirmada: 15 días más en el portal.'),
  estado: d => aplicar(m.cambiarEstado(e, d.id, d.a), d.a === 'pausada' ? 'Anuncio pausado.' : 'Felicidades. El anuncio salió del portal.'),
  colaborar: d => aplicar(m.colaborar(e, d.id, ui.asesor), e.colaboraciones.some(c => c.propiedad === d.id && c.asesor === ui.asesor) ? 'La quitaste de tu página.' : 'Ya aparece en tu página, con tu contacto.'),
  verificar: d => aplicar(m.verificar(e, d.id), `${m.asesorDe(e, d.id).nombre} ya puede publicar.`),
  resolver: d => aplicar(m.resolverReporte(e, d.id, Boolean(d.bajar)), d.bajar ? 'Anuncio fuera del portal.' : 'Reporte cerrado; el anuncio sigue.'),
  'fotos-ejemplo': () => { ui.borrador.fotos = [...new Set([...ui.borrador.fotos, ...v.EJEMPLOS_FOTO])]; refrescarBorrador(); },
  'quitar-foto': d => { ui.borrador.fotos.splice(Number(d.i), 1); refrescarBorrador(); },
  copiar: d => navigator.clipboard.writeText(d.texto).then(() => avisar('Enlace copiado.'), () => avisar(`Cópialo a mano: ${d.texto}`)),
};

const ENVIAR = {
  buscar: f => { ui.filtros = f; ir('buscar'); },
  contactar: (f, d) => {
    const p = m.propiedadDe(e, d.id), a = m.asesorDe(e, d.con), suya = actual().includes('-con-');
    e = m.contactar(e, { propiedad: d.id, asesor: d.con, nombre: f.nombre, mensaje: f.mensaje, origen: suya ? 'Su página' : 'Portal' });
    // Formato oficial de WhatsApp: número internacional, solo dígitos, y el texto codificado.
    const texto = `Hola ${a.nombre}. ${f.mensaje}\n${p.titulo}, ${v.SITIO}/${a.id}/${p.id}`;
    pintar();
    abrir(v.chat(e, p, a, f.mensaje, `https://wa.me/52${a.tel.replace(/\D/g, '')}?text=${encodeURIComponent(texto)}`));
  },
  reportar: (f, d) => { cerrar(); aplicar(m.reportar(e, d.id, f.motivo), 'Gracias. El reporte ya está con el administrador.'); },
  publicar: () => {
    const b = ui.borrador;
    ui.errores = m.validar(b); ui.falla = '';
    if (!Object.keys(ui.errores).length) {
      try {
        const id = `nueva-${e.consecutivo}`;
        const datos = b.tipo === 'Terreno' ? { recamaras: 0, banos: 0, terreno: b.m2 } : { terreno: 0 };
        e = m.publicar(e, { ...b, ...datos, autos: 0, mantenimiento: 0, titulo: b.titulo.trim(), punto: puntoAproximado(b.zona, id) });
        ui.borrador = borradorVacio(); ui.pesos = {};
        ir(m.esPublica(e, m.propiedadDe(e, id)) ? `casa-${id}` : 'panel-propiedades');
        return avisar('Publicada. Ya aparece en el buscador y en tu página.');
      } catch (x) { ui.falla = x.message; }
    }
    pintar();
    $('[aria-invalid=true]')?.focus();
  },
};

const NUMEROS = ['precio', 'm2', 'recamaras', 'banos', 'comparte'];

document.addEventListener('click', ev => {
  const b = ev.target.closest('[data-hacer]');
  if (b) { ev.preventDefault(); HACER[b.dataset.hacer](b.dataset); } else if (ev.target.id === 'ventana') cerrar();
});
document.addEventListener('submit', ev => {
  ev.preventDefault();
  ENVIAR[ev.target.dataset.enviar]?.(Object.fromEntries(new FormData(ev.target)), ev.target.dataset);
});
document.addEventListener('input', ev => {
  const t = ev.target, { name: n, value: x } = t;
  if (t.closest('[data-filtros]') || 'orden' in t.dataset) {
    ui.filtros = { ...ui.filtros, [n || 'orden']: x };
    if (n === 'operacion') { ui.filtros.max = ''; return pintar(); }
    $('#resultados').innerHTML = String(v.resultados(e, ui.filtros));
    $('#conteo').textContent = v.conteo(e, ui.filtros);
    mapa?.poner(v.pines(e, ui.filtros));
    guardarTodo();
  } else if (t.closest('[data-borrador]') && n) {
    ui.borrador[n] = NUMEROS.includes(n) ? Number(x.replace(/[^\d.]/g, '')) || 0 : x;
    if (ui.errores?.[n]) { delete ui.errores[n]; t.removeAttribute('aria-invalid'); t.parentElement.querySelector('.error')?.remove(); }
    if (n === 'tipo' || n === 'operacion') return pintar();
    refrescarBorrador();
  } else if (t.closest('[data-cuentas]')) {
    ui.cuentas[n] = Number(x);
    $(`#o-${n}`).textContent = v.valorMando(n, x);
    $('#saldo').innerHTML = String(v.saldo(ui.cuentas));
    guardarTodo();
  }
});
document.addEventListener('change', ev => {
  const t = ev.target;
  if ('asesor' in t.dataset) { ui.asesor = t.value; pintar(); }
  if ('contacto' in t.dataset) aplicar(m.moverContacto(e, t.dataset.contacto, t.value), 'Contacto actualizado.');
  if ('archivo' in t.dataset) { agregarFotos(t.files); t.value = ''; }
  if (t.id === 'b-op') { ui.filtros = { operacion: t.value, zona: $('#b-zona').value }; pintar(); }
});
document.addEventListener('keydown', ev => {
  if (ev.target.classList?.contains('carril') && ['ArrowLeft', 'ArrowRight'].includes(ev.key)) { ev.preventDefault(); HACER.galeria({ a: ev.key === 'ArrowLeft' ? -1 : 1 }); }
});
$('#aviso button').addEventListener('click', () => {
  $('#aviso').hidden = true;
  if (anterior) { e = anterior; anterior = null; pintar(); }
});
addEventListener('hashchange', navegar);

function iniciar(previo) {
  const g = previo?.e ? previo : leer();
  if (g?.e?.propiedades) { e = g.e; ui = { ...uiInicial(), ...g.ui }; }
  self.claude?.hot?.snapshot(() => ({ e, ui }));
  pintar();
}
if (self.claude?.hot?.ready) self.claude.hot.ready(iniciar); else iniciar(self.claude?.hot?.data);
