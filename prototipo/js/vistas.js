// Cada función recibe el estado y devuelve el HTML de una pantalla. No cambian nada.
import { html, crudo, dinero, numero, corto, plural } from './html.js';
import { calle, icono, placa, retrato } from './dibujos.js';
import { ZONAS, TIPOS, EJEMPLOS_FOTO } from './datos.js';
import * as m from './modelo.js';

export const SITIO = 'casaconocida.mx';
export const foto = (f, chica) => (f.startsWith('data:') ? f : `fotos/${f}${chica ? '-s' : ''}.webp`);
export const precio = p => html`${dinero(p.precio)}${p.operacion === 'renta' ? ' al mes' : ''}`;
const pila = a => a.nombre.split(' ')[a.nombre.startsWith('Don') ? 1 : 0];

const opciones = (lista, elegido, todos) => html`${todos && html`<option value="">${todos}</option>`}${lista.map(o => {
  const [v, t] = Array.isArray(o) ? o : [o, o];
  return html`<option value="${v}" ${crudo(String(v) === String(elegido ?? '') ? 'selected' : '')}>${t}</option>`;
})}`;

const hace = d => (d <= 0 ? 'hoy' : d === 1 ? 'ayer' : `hace ${d} días`);
const frescura = d => `Confirmada ${hace(d)}`;
const selloFrescura = (e, p) => html`<span class="sello ok">${icono('check')}${frescura(m.diasSinConfirmar(e, p))}</span>`;
const selloAsesor = a => (a.verificado
  ? html`<span class="sello ok">${icono('escudo')}Asesor verificado</span>`
  : html`<span class="sello ojo">${icono('reloj')}Verificación pendiente</span>`);

const datos = p => html`<div class="datos">
  ${p.recamaras > 0 && html`<span>${icono('cama')}${plural(p.recamaras, 'recámara', 'recámaras')}</span>`}
  ${p.banos > 0 && html`<span>${icono('bano')}${plural(p.banos, 'baño', 'baños')}</span>`}
  <span>${icono('metros')}${numero(p.m2)} m²</span></div>`;

const ruta = (p, con) => `#casa-${p.id}${con && con !== p.asesor ? `-con-${con}` : ''}`;

export function tarjeta(e, p, { con, fija } = {}) {
  const a = m.asesorDe(e, con ?? p.asesor), guardada = e.guardadas.includes(p.id);
  return html`<article class="tarjeta">
    <div class="foto">${p.fotos[0] && html`<img src="${foto(p.fotos[0], true)}" alt="" width="480" height="320" loading="lazy">`}</div>
    ${selloFrescura(e, p)}
    ${!fija && html`<button type="button" class="corazon" data-hacer="guardar" data-id="${p.id}" aria-pressed="${guardada}" aria-label="Guardar ${p.titulo}">${icono('corazon')}</button>`}
    <div class="precio">${precio(p)}</div>
    <h3>${fija ? p.titulo : html`<a href="${ruta(p, con)}">${p.titulo}</a>`}</h3>
    <div class="tenue">${p.tipo} en ${p.zona}</div>${datos(p)}
    <div class="quien">${retrato(a)}<span>${a.nombre}</span></div></article>`;
}
const rejilla = (e, lista, o) => html`<div class="rejilla">${lista.map(p => tarjeta(e, p, o))}</div>`;

// ---------- Marco ----------

export const barraSimulacion = (e, quien) => html`<div class="grupo"><strong>Simulación</strong></div>
  <nav class="grupo" aria-label="Ver como">
    ${[['comprador', 'inicio', 'Comprador'], ['asesor', 'panel', 'Asesor'], ['admin', 'direccion', 'Administrador']].map(([k, h, t]) =>
      html`<a href="#${h}" ${crudo(quien === k ? 'aria-current="page"' : '')}>${t}</a>`)}</nav>
  <div class="grupo dia"><span>Día ${e.dia}</span>
    <button type="button" id="mas1" data-hacer="avanzar" data-dias="1">+1 día</button>
    <button type="button" id="mas7" data-hacer="avanzar" data-dias="7">+7 días</button>
    <button type="button" data-hacer="reiniciar">Reiniciar</button></div>`;

export const PASOS = [
  ['inicio', 'Llega una persona buscando casa', 'Esta es la portada. Quien busca no se registra ni deja su teléfono para ver anuncios. Usa el buscador o toca Siguiente.'],
  ['buscar', 'Busca en la lista o en el mapa', 'Las calles son reales; las propiedades, inventadas. Mueve los filtros: la lista y el mapa cambian juntos.'],
  ['casa-lago', 'Abre una casa y pregunta', 'Mira la fecha de confirmación y el recuadro de lo que hay que saber. Toca Preguntar por WhatsApp y manda el mensaje: vas a ver a dónde llega.'],
  ['panel', 'El mensaje le llega a Lupita', 'Ahora eres la asesora. Esta es su lista del día: contactos sin contestar y anuncios por confirmar. Confirmar es un solo toque.'],
  ['publicar', 'Lupita publica una propiedad', 'Sube una foto tuya: se comprime aquí mismo, antes de enviarse, y verás cuánto bajó de peso. Al publicar aparece de inmediato en el portal.'],
  ['panel-propiedades', 'El tiempo pasa', 'Toca +7 días dos veces, arriba. Lo que Lupita no confirme en 15 días desaparece del portal. Así se evitan los anuncios muertos.'],
  ['panel-bolsa', 'Comparte con colegas', 'Lupita puede promover la casa de otro asesor con la comisión acordada de antemano. El contacto que llegue por su enlace es de ella.'],
  ['direccion', 'Tú cuidas la confianza', 'Como dueño del portal apruebas asesores y atiendes reportes. Aprueba a Iván y su casa aparece en el buscador.'],
  ['direccion-cuentas', 'Haz cuentas', 'Mueve los controles para ver cuántos asesores de paga hacen falta para cubrir los servidores.'],
];
export const recorrido = i => (i === null
  ? html`<div class="centro"><p>El recorrido explica la idea en nueve pasos.</p><div class="fila"><button type="button" class="b" data-hacer="tour" data-a="0">Ver recorrido</button></div></div>`
  : html`<div class="centro"><p><strong>${i + 1} de ${PASOS.length}. ${PASOS[i][1]}.</strong> ${PASOS[i][2]}</p>
    <div class="fila">${i > 0 && html`<button type="button" class="b sec" data-hacer="tour" data-a="${i - 1}">Atrás</button>`}
    ${i < PASOS.length - 1 ? html`<button type="button" class="b" id="siguiente" data-hacer="tour" data-a="${i + 1}">Siguiente</button>` : ''}
    <button type="button" class="b liga" data-hacer="tour" data-a="">Cerrar</button></div></div>`);

export const cabecera = (e, donde) => html`<a class="marca" href="#inicio">${placa()}Casa Conocida</a><nav aria-label="Secciones">
  ${[['comprar', 'Comprar'], ['rentar', 'Rentar'], ['asesores', 'Asesores'], ['guardadas', `Guardadas (${e.guardadas.length})`], ['acerca', 'Sobre este proyecto']].map(([h, t]) =>
    html`<a href="#${h}" ${crudo(donde === h ? 'aria-current="page"' : '')}>${t}</a>`)}</nav>`;

export const pie = () => html`<footer class="pie banda"><div class="centro">
  <div class="pila"><strong>Casa Conocida</strong><p>Prototipo con personas, propiedades, precios y teléfonos inventados. Ningún mensaje sale de esta página.</p></div>
  <div class="pila"><a href="#comprar">Comprar</a><a href="#rentar">Rentar</a><a href="#asesores">Asesores</a></div>
  <div class="pila"><a href="#panel">Entrar como asesor</a><a href="#direccion">Entrar como administrador</a><a href="#acerca">Qué es real y qué no</a></div></div></footer>`;

// ---------- Comprador ----------

const PRESUPUESTOS = { venta: [[3000000, 'Hasta 3 millones'], [5000000, 'Hasta 5 millones'], [8000000, 'Hasta 8 millones'], [13000000, 'Hasta 13 millones']], renta: [[13000, 'Hasta 13 mil'], [17000, 'Hasta 17 mil'], [35000, 'Hasta 35 mil']] };
const nombresZona = Object.keys(ZONAS).sort((a, b) => a.localeCompare(b, 'es'));

export function inicio(e, ui) {
  const op = ui.filtros.operacion || 'venta', lupita = m.asesorDe(e, 'lupita');
  return html`<section class="portada"><div class="texto"><div class="centro">
      <h1 tabindex="-1">Casas en Querétaro, confirmadas por su asesor</h1>
      <p>Cada anuncio tiene un asesor con nombre y cara. Si nadie lo confirma en 15 días, se quita.</p>
      <form class="buscador" data-enviar="buscar">
        <label>Quiero<select name="operacion" id="b-op">${opciones([['venta', 'Comprar'], ['renta', 'Rentar']], op)}</select></label>
        <label>Zona<select name="zona" id="b-zona">${opciones(nombresZona, ui.filtros.zona, 'Toda la ciudad')}</select></label>
        <label>Presupuesto<select name="max" id="b-max">${opciones(PRESUPUESTOS[op], ui.filtros.max, 'Sin límite')}</select></label>
        <button class="b">${icono('buscar')}Buscar</button></form></div></div>${calle()}</section>
    <section class="banda"><div class="centro pila"><div class="fila entre"><h2>Recién confirmadas</h2><a href="#buscar">Ver las ${m.buscar(e).length}</a></div>
      ${rejilla(e, m.buscar(e).slice(0, 6))}</div></section>
    <section class="banda campo"><div class="centro pila"><h2>Un anuncio vive 15 días, salvo que su asesor lo confirme</h2>
      <div class="vida"><div><b>Días 1 a 11</b>Publicado, con la fecha de confirmación a la vista.</div><div><b>Días 12 a 15</b>El asesor recibe un aviso.</div><div><b>Después</b>Sale del portal.</div></div>
      <p>Confirmar es un toque desde el celular y vuelve a contar desde cero. Por eso aquí no encuentras casas que se vendieron hace meses.</p></div></section>
    <section class="banda"><div class="centro pila"><div class="fila entre"><h2>Elige con quién tratar</h2><a href="#asesores">Conocer a todos</a></div>${gente(e)}</div></section>
    <section class="banda invita"><div class="centro"><div class="pila"><h2>¿Vendes por tu cuenta? Esta es tu página</h2>
      <ul><li>Un enlace propio para mandar por WhatsApp.</li><li>Los contactos son tuyos: nadie los revende ni los reparte.</li><li>Gratis hasta ${m.LIMITE_GRATIS} propiedades.</li><li>Si trabajas con un colega, la comisión queda clara desde el principio.</li></ul>
      <div class="fila"><a class="b claro" href="#panel">Ver el panel del asesor</a><a class="b" style="border-color:#8ea6f0" href="#asesor-lupita">Ver una página de ejemplo</a></div></div>
      <div class="cel" aria-hidden="true"><div class="arriba">${retrato(lupita)}<div><h3>${lupita.nombre}</h3><span class="chico">${SITIO}/lupita</span></div></div>
        <div class="abajo"><img src="${foto('lago-1', true)}" alt=""><strong>${dinero(m.propiedadDe(e, 'lago').precio)}</strong><img src="${foto('alamos-1', true)}" alt=""></div></div></div></section>`;
}

const gente = e => html`<div class="gente">${e.asesores.filter(a => a.verificado).map(a => html`<a href="#asesor-${a.id}">${retrato(a)}<b>${a.nombre}</b><span class="tenue chico">${a.especialidad}</span></a>`)}</div>`;

export const asesores = e => html`<section class="banda"><div class="centro pila"><h1 tabindex="-1">Asesores verificados</h1>
  <p>Todos trabajan por su cuenta. Antes de publicar, el equipo revisa su identificación, su licencia estatal y habla con ellos por videollamada.</p><br>${gente(e)}</div></section>`;

export const resultados = (e, f) => {
  const lista = m.buscar(e, f);
  return lista.length ? rejilla(e, lista) : html`<div class="vacio pila"><h3>Nada con esos filtros</h3><p>Prueba con otra zona o sube un poco el presupuesto.</p><div><button type="button" class="b" data-hacer="limpiar">Quitar filtros</button></div></div>`;
};
export const conteo = (e, f) => plural(m.buscar(e, f).length, 'propiedad', 'propiedades');
export const pines = (e, f) => m.buscar(e, f).map(p => ({ id: p.id, punto: p.punto, texto: corto(p.precio), nombre: `${p.titulo}, ${dinero(p.precio)}` }));

export function buscar(e, ui) {
  const f = ui.filtros;
  return html`<section class="banda"><div class="centro"><h1 tabindex="-1">${f.guardadas ? 'Tus guardadas' : f.operacion === 'renta' ? 'En renta' : f.operacion === 'venta' ? 'En venta' : 'Todas las propiedades'}</h1><br>
    <form class="filtros" data-filtros>
      <label>Buscar<input type="search" id="f-texto" name="texto" value="${f.texto ?? ''}" placeholder="Alberca, patio, una planta…"></label>
      <label>Operación<select id="f-op" name="operacion">${opciones([['venta', 'Comprar'], ['renta', 'Rentar']], f.operacion, 'Todas')}</select></label>
      <label>Tipo<select id="f-tipo" name="tipo">${opciones(TIPOS, f.tipo, 'Todos')}</select></label>
      <label>Zona<select id="f-zona" name="zona">${opciones(nombresZona, f.zona, 'Todas')}</select></label>
      <label>Presupuesto<select id="f-max" name="max">${opciones(PRESUPUESTOS[f.operacion] ?? [...PRESUPUESTOS.renta, ...PRESUPUESTOS.venta], f.max, 'Sin límite')}</select></label>
      <label>Recámaras<select id="f-rec" name="recamaras">${opciones([[1, '1 o más'], [2, '2 o más'], [3, '3 o más'], [4, '4 o más']], f.recamaras, 'Todas')}</select></label></form>
    <div class="fila entre" style="margin-top:16px"><strong id="conteo" role="status">${conteo(e, f)}</strong><div class="fila">
      <button type="button" class="b sec ver-mapa" id="ver-mapa" data-hacer="mapa" aria-pressed="${Boolean(ui.mapa)}">${ui.mapa ? 'Ver lista' : 'Ver mapa'}</button>
      <label class="solo-lector" for="f-orden">Ordenar</label><select id="f-orden" data-orden style="width:auto">${opciones([['confirmada', 'Recién confirmadas'], ['barata', 'Menor precio'], ['cara', 'Mayor precio'], ['grande', 'Más grandes']], f.orden)}</select></div></div>
    <div class="partido ${ui.mapa ? 'con-mapa' : ''}"><div id="resultados">${resultados(e, f)}</div><div class="mapa" id="mapa"></div></div></div></section>`;
}

export function ficha(e, id, con) {
  const p = m.propiedadDe(e, id);
  if (!p || !m.esPublica(e, p)) {
    return html`<section class="banda"><div class="centro vacio pila"><h1 tabindex="-1">Esta propiedad ya no está publicada</h1><p>Se vendió, se pausó o su asesor dejó de confirmarla.</p><div><a class="b" href="#buscar">Ver las disponibles</a></div></div></section>`;
  }
  const a = m.asesorDe(e, con ?? p.asesor), de = m.asesorDe(e, p.asesor);
  const similares = m.buscar(e, { operacion: p.operacion }).filter(q => q.id !== p.id && (q.tipo === p.tipo)).sort((x, y) => Math.abs(x.precio - p.precio) - Math.abs(y.precio - p.precio)).slice(0, 3);
  return html`<section class="banda"><div class="centro">
    <div class="galeria"><div class="carril ${p.fotos.length === 1 ? 'una' : ''}" tabindex="0" aria-label="Fotos">${p.fotos.map((f, i) => html`<img src="${foto(f)}" alt="Foto ${i + 1} de ${p.titulo}" width="1100" height="734">`)}</div>
      ${p.fotos.length > 1 && html`<button type="button" class="antes" data-hacer="galeria" data-a="-1" aria-label="Foto anterior">${icono('izq')}</button><button type="button" class="luego" data-hacer="galeria" data-a="1" aria-label="Foto siguiente">${icono('der')}</button>`}</div>
    <div class="ficha"><div class="pila">
      <div class="fila">${selloFrescura(e, p)}<span class="tenue">${p.tipo} en ${p.operacion}, ${p.zona}</span></div>
      <h1 tabindex="-1">${p.titulo}</h1><div class="monto">${precio(p)}</div>
      <div class="cifras">${[[p.m2, 'm² construidos', p.tipo !== 'Terreno'], [p.terreno, 'm² de terreno', p.terreno > 0], [p.recamaras, 'recámaras', p.recamaras > 0], [p.banos, 'baños', p.banos > 0], [p.autos, 'autos', p.autos > 0]].filter(c => c[2]).map(c => html`<div><b>${numero(c[0])}</b>${c[1]}</div>`)}
        ${p.operacion === 'venta' && html`<div><b>${dinero(p.precio / p.m2)}</b>por m²</div>`}${p.mantenimiento > 0 && html`<div><b>${dinero(p.mantenimiento)}</b>mantenimiento al mes</div>`}</div>
      <p>${p.descripcion}</p>
      ${p.ojo && html`<div class="saber"><h3>Lo que hay que saber</h3><p>${p.ojo}</p></div>`}
      <h2>Zona</h2><p class="tenue">El círculo marca la zona, no la dirección. El asesor la da al acordar la visita, por seguridad de quien vive ahí.</p>
      <div class="mapa" id="mapa" data-area="${p.id}"></div>
      <div class="fila"><button type="button" class="b sec" data-hacer="guardar" data-id="${p.id}" id="guardar-ficha" aria-pressed="${e.guardadas.includes(p.id)}">${icono('corazon')}${e.guardadas.includes(p.id) ? 'Guardada' : 'Guardar'}</button>
        <button type="button" class="b liga" data-hacer="reportar" data-id="${p.id}">Reportar este anuncio</button></div></div>
    <aside class="contacto"><div class="cabeza">${retrato(a)}<div class="pila" style="gap:5px"><h3><a href="#asesor-${a.id}" style="color:inherit">${a.nombre}</a></h3><span class="tenue chico">${a.especialidad}</span></div></div>
      <div>${selloAsesor(a)}</div>
      <button type="button" class="b wa" id="preguntar" data-hacer="contactar" data-id="${p.id}" data-con="${a.id}">${icono('chat')}Preguntar por WhatsApp</button>
      <button type="button" class="b sec" data-hacer="contactar" data-id="${p.id}" data-con="${a.id}" data-visita="1">Pedir una visita</button>
      <p class="chico tenue">Tu mensaje le llega solo a ${pila(a)}. No se comparte con nadie más.</p>
      ${a.id !== de.id && html`<p class="chico">${pila(a)} trabaja esta propiedad junto con ${de.nombre}, quien la tiene en exclusiva.</p>`}</aside></div>
    ${similares.length > 0 && html`<br><h2>Parecidas en precio</h2><br>${rejilla(e, similares)}`}</div></section>`;
}

export function asesor(e, id) {
  const a = m.asesorDe(e, id);
  if (!a?.verificado) return html`<section class="banda"><div class="centro vacio pila"><h1 tabindex="-1">Esta página todavía no está abierta</h1><p>El asesor sigue en verificación.</p></div></section>`;
  const lista = m.catalogoDe(e, id);
  return html`<section class="perfil ${a.color} banda"><div class="centro">${retrato(a)}<div class="pila">
      <h1 tabindex="-1">${a.nombre}</h1><p><strong>${a.especialidad}</strong></p><p>${a.bio}</p>
      <div class="fila">${selloAsesor(a)}<span class="sello">Asesora bienes raíces desde ${a.desde}</span><span class="sello">${SITIO}/${a.id}</span></div></div></div></section>
    <section class="banda"><div class="centro pila"><h2>${lista.length ? `${plural(lista.length, 'propiedad', 'propiedades')} con ${pila(a)}` : 'Sin propiedades por ahora'}</h2>${rejilla(e, lista, { con: a.id })}</div></section>`;
}

// ---------- Asesor ----------

const TITULO_SITUACION = { publicada: ['ok', 'Publicada'], 'por-vencer': ['ojo', 'Por vencer'], vencida: ['ojo', 'Fuera del portal'], pausada: ['', 'Pausada'], reportada: ['ojo', 'Bajada por reporte'], cerrada: ['', 'Vendida o rentada'], 'en-revision': ['ojo', 'Espera tu verificación'] };
const TITULO_CONTACTO = { nuevo: 'Sin contestar', contestado: 'Contestado', visita: 'Con visita', cerrado: 'Cerrado', descartado: 'No avanzó' };

function panel(e, ui, cual, cuerpo) {
  const a = m.asesorDe(e, ui.asesor);
  return html`<section class="banda"><div class="centro"><div class="panel-cab">${retrato(a)}<div><h1 tabindex="-1" style="font-size:clamp(28px,4vw,40px)">Hola, ${pila(a)}</h1>
      <label class="fila chico" style="font-weight:400;gap:8px">Entrar como<select id="p-asesor" data-asesor style="width:auto;min-height:44px">${opciones(e.asesores.map(x => [x.id, x.nombre]), a.id)}</select></label></div>
      <a class="b" href="#publicar">${icono('mas')}Publicar propiedad</a></div>
    <nav class="lengua" aria-label="Panel">${[['panel', 'Hoy'], ['panel-propiedades', 'Propiedades'], ['panel-contactos', 'Contactos'], ['panel-bolsa', 'Colegas'], ['panel-pagina', 'Mi página']].map(([h, t]) => html`<a href="#${h}" ${crudo(cual === h ? 'aria-current="page"' : '')}>${t}</a>`)}</nav>
    ${!a.verificado && html`<p class="saber">${selloAsesor(a)} Puedes preparar tus propiedades; se publican en cuanto el administrador apruebe tus documentos.</p><br>`}${cuerpo}</div></section>`;
}

const renglonContacto = (e, c) => {
  const p = m.propiedadDe(e, c.propiedad);
  return html`<div class="renglon"><img src="${foto(p.fotos[0], true)}" alt=""><div><strong>${c.nombre}</strong> <span class="tenue chico">${hace(e.dia - c.dia)}, por ${c.origen === 'Portal' ? 'el portal' : 'tu página'}</span><br><span class="burbuja">${c.mensaje}</span><div class="tenue chico" style="margin-top:4px">${p.titulo}</div></div>
    <div class="fila">${c.estado === 'nuevo' ? html`<button type="button" class="b" data-hacer="mover" data-id="${c.id}" data-a="contestado">Ya le contesté</button>`
      : html`<label class="solo-lector" for="ct-${c.id}">Estado de ${c.nombre}</label><select id="ct-${c.id}" data-contacto="${c.id}" style="width:auto">${opciones(m.ESTADOS_CONTACTO.map(x => [x, TITULO_CONTACTO[x]]), c.estado)}</select>`}</div></div>`;
};

export function hoy(e, ui) {
  const h = m.pendientesDe(e, ui.asesor), mias = e.propiedades.filter(p => p.asesor === ui.asesor && p.estado === 'activa');
  const confirmar = (p, t) => html`<div class="renglon"><img src="${foto(p.fotos[0], true)}" alt=""><div><strong>${p.titulo}</strong><br><span class="tenue">${t}</span></div>
    <div class="fila"><button type="button" class="b" data-hacer="confirmar" data-id="${p.id}">Sigue disponible</button><button type="button" class="b sec" data-hacer="estado" data-a="cerrada" data-id="${p.id}">Ya se ${p.operacion === 'renta' ? 'rentó' : 'vendió'}</button></div></div>`;
  const nada = !h.contactos.length && !h.vencidas.length && !h.porVencer.length;
  const activas = m.asesorDe(e, ui.asesor).plan === 'gratis' ? `${mias.length} de ${m.LIMITE_GRATIS}` : mias.length;
  return panel(e, ui, 'panel', html`<div class="dos"><div class="pila">
      ${nada && html`<div class="vacio pila"><h2>Estás al día</h2><p>No hay mensajes sin contestar ni anuncios por confirmar. Avanza unos días arriba para ver qué pasa.</p></div>`}
      ${h.contactos.length > 0 && html`<div><h2>Por contestar</h2>${h.contactos.map(c => renglonContacto(e, c))}</div>`}
      ${h.vencidas.length > 0 && html`<div><h2>Ya no se ven en el portal</h2>${h.vencidas.map(p => confirmar(p, `Llevas ${m.diasSinConfirmar(e, p)} días sin confirmarla.`))}</div>`}
      ${h.porVencer.length > 0 && html`<div><h2>Confirma si siguen disponibles</h2>${h.porVencer.map(p => confirmar(p, `Sale del portal en ${plural(m.diasRestantes(e, p), 'día', 'días')}.`))}</div>`}
      ${h.pocasFotos.length > 0 && html`<div><h2>Les faltan fotos</h2><p class="tenue">Con menos de ${m.FOTOS_MINIMAS} fotos cuesta decidir una visita: ${h.pocasFotos.map(p => p.titulo.toLowerCase()).join('; ')}.</p></div>`}</div>
    <aside class="resumen"><div><span>Publicadas</span><b>${mias.filter(p => m.esPublica(e, p)).length}</b></div><div><span>Activas en tu plan</span><b>${activas}</b></div><div><span>Vistas en total</span><b>${numero(mias.reduce((s, p) => s + p.vistas, 0))}</b></div><div><span>Contactos</span><b>${e.contactos.filter(c => c.asesor === ui.asesor).length}</b></div></aside></div>`);
}

export function propiedades(e, ui) {
  const mias = e.propiedades.filter(p => p.asesor === ui.asesor);
  return panel(e, ui, 'panel-propiedades', html`${mias.map(p => {
    const s = m.situacion(e, p), [clase, texto] = TITULO_SITUACION[s], quedan = Math.max(0, m.diasRestantes(e, p)), viva = p.estado === 'activa';
    return html`<div class="renglon"><img src="${foto(p.fotos[0], true)}" alt=""><div><strong>${m.esPublica(e, p) ? html`<a href="${ruta(p)}">${p.titulo}</a>` : p.titulo}</strong><div class="fila" style="margin-block:4px"><span class="sello ${clase}">${texto}</span><span>${precio(p)}</span><span class="tenue">${plural(p.vistas, 'vista', 'vistas')}</span></div>
      ${viva && html`<span class="tenue chico">${quedan ? `Quedan ${plural(quedan, 'día', 'días')} antes de confirmar otra vez` : 'Confírmala para que vuelva al portal'}</span><div class="barra ${quedan <= m.AVISO ? 'mal' : ''}"><i style="width:${Math.min(100, quedan / m.VIGENCIA * 100)}%"></i></div>`}</div>
      <div class="fila">${viva ? html`<button type="button" class="b" data-hacer="confirmar" data-id="${p.id}">Sigue disponible</button><button type="button" class="b sec" data-hacer="estado" data-a="pausada" data-id="${p.id}">Pausar</button><button type="button" class="b sec" data-hacer="estado" data-a="cerrada" data-id="${p.id}">Ya se ${p.operacion === 'renta' ? 'rentó' : 'vendió'}</button>`
        : p.estado === 'reportada' ? '' : html`<button type="button" class="b sec" data-hacer="confirmar" data-id="${p.id}">Volver a publicar</button>`}</div></div>`;
  })}`);
}

export function contactos(e, ui) {
  const mios = e.contactos.filter(c => c.asesor === ui.asesor);
  return panel(e, ui, 'panel-contactos', html`<p>Estos contactos son tuyos. El portal no los revende ni se los pasa a otro asesor.</p><br>${mios.length ? mios.map(c => renglonContacto(e, c)) : html`<div class="vacio"><h3>Todavía no hay contactos</h3><p>Manda el enlace de tu página por WhatsApp para empezar.</p></div>`}`);
}

export function bolsa(e, ui) {
  const lista = m.buscar(e).filter(p => p.asesor !== ui.asesor && p.comparte > 0);
  return panel(e, ui, 'panel-bolsa', html`<p>Propiedades de colegas que aceptan compartir comisión. Si agregas una, aparece en tu página con tu contacto y queda registrado cuánto te toca.</p><br>${lista.map(p => {
    const a = m.asesorDe(e, p.asesor), ya = e.colaboraciones.some(c => c.propiedad === p.id && c.asesor === ui.asesor);
    return html`<div class="renglon"><img src="${foto(p.fotos[0], true)}" alt="" loading="lazy"><div><strong><a href="${ruta(p, ya ? ui.asesor : null)}">${p.titulo}</a></strong><div class="tenue">${precio(p)}, ${p.zona}. La lleva ${a.nombre}.</div><span class="sello">Te toca ${p.comparte}% de la comisión</span></div>
      <div class="fila"><button type="button" class="b sec" data-hacer="colaborar" data-id="${p.id}" id="col-${p.id}" aria-pressed="${ya}">${ya ? 'En mi página' : 'Agregar a mi página'}</button></div></div>`;
  })}`);
}

export function pagina(e, ui) {
  const a = m.asesorDe(e, ui.asesor), lista = m.catalogoDe(e, a.id), p = lista[0];
  return panel(e, ui, 'panel-pagina', html`<div class="dos"><div class="pila"><h2>${SITIO}/${a.id}</h2><p>Este es tu enlace. Sirve en WhatsApp, Facebook, tu tarjeta o una lona. Quien entra solo ve tus propiedades y tu contacto.</p>
    <div class="fila"><a class="b" href="#asesor-${a.id}">Ver mi página</a><button type="button" class="b sec" data-hacer="copiar" data-texto="https://${SITIO}/${a.id}">Copiar enlace</button></div></div>
    <div class="whats"><strong>Así se ve al mandar una propiedad</strong>${p ? html`<div class="globo"><div class="enlace"><img src="${foto(p.fotos[0], true)}" alt=""><strong>${p.titulo}</strong><div class="chico">${precio(p)}, ${p.zona}. Con ${a.nombre}.</div><div class="chico tenue">${SITIO}</div></div>Hola, esta es la casa que te comenté: ${SITIO}/${a.id}/${p.id}</div>` : html`<p>Publica una propiedad para ver el ejemplo.</p>`}</div></div>`);
}

export const previa = (e, ui) => {
  const b = ui.borrador, dup = b.precio > 0 && b.m2 > 0 && m.posibleDuplicada(e, b);
  return html`<h2>Así se va a ver</h2><br>${tarjeta(e, { ...b, id: 'previa', titulo: b.titulo || 'Tu título aquí', zona: b.zona || 'tu zona', confirmada: e.dia, precio: b.precio || 0, m2: b.m2 || 0 }, { fija: true })}
    ${dup && html`<br><p class="saber"><strong>Se parece mucho a otra.</strong> ${m.asesorDe(e, dup.asesor).nombre} ya publica “${dup.titulo}” en ${dup.zona}, con precio y tamaño casi iguales. Si es la misma, mejor trabájenla juntos desde Colegas.</p>`}`;
};
export const misFotos = ui => html`${ui.borrador.fotos.map((f, i) => {
  const peso = ui.pesos?.[f.slice(-40)];
  return html`<figure><img src="${foto(f, true)}" alt="Foto ${i + 1}"><button type="button" data-hacer="quitar-foto" data-i="${i}" aria-label="Quitar foto ${i + 1}"><span>${icono('cerrar')}</span></button>${peso && html`<figcaption>${peso}</figcaption>`}</figure>`;
})}`;

export function publicar(e, ui) {
  const b = ui.borrador, er = ui.errores ?? {}, a = m.asesorDe(e, ui.asesor);
  const campo = (n, t, extra = '') => html`<label>${t}<input id="n-${n}" name="${n}" inputmode="numeric" value="${b[n] || ''}" ${crudo(er[n] ? `aria-invalid="true" aria-describedby="e-${n}"` : '')}>${er[n] && html`<span class="error" id="e-${n}">${er[n]}</span>`}${extra}</label>`;
  return html`<section class="banda"><div class="centro"><h1 tabindex="-1">Publicar propiedad</h1><p class="tenue">Publicas como ${a.nombre}.</p><br><div class="dos">
    <form class="formulario" data-enviar="publicar" data-borrador novalidate>
      <div class="todo pila"><label class="subir"><input type="file" id="n-archivo" accept="image/*" multiple data-archivo><strong>${icono('camara')} Elegir fotos</strong><br><span class="tenue">Se comprimen en tu teléfono antes de subir y se les borra la ubicación.</span></label>
        <div class="fila"><button type="button" class="b liga" data-hacer="fotos-ejemplo">Usar fotos de ejemplo</button>${er.fotos && html`<span class="error" id="e-fotos">${er.fotos}</span>`}</div><div class="minis" id="minis">${misFotos(ui)}</div></div>
      <label>Tipo<select id="n-tipo" name="tipo">${opciones(TIPOS, b.tipo)}</select></label>
      <label>Operación<select id="n-operacion" name="operacion">${opciones([['venta', 'Venta'], ['renta', 'Renta']], b.operacion)}</select></label>
      <label>Zona<select id="n-zona" name="zona" ${crudo(er.zona ? 'aria-invalid="true"' : '')}>${opciones(nombresZona, b.zona, 'Elige una')}</select>${er.zona && html`<span class="error">${er.zona}</span>`}</label>
      ${campo('precio', b.operacion === 'renta' ? 'Renta al mes, en pesos' : 'Precio, en pesos')}
      ${campo('m2', 'Metros cuadrados')}${b.tipo === 'Terreno' ? '' : campo('recamaras', 'Recámaras')}${b.tipo === 'Terreno' ? '' : campo('banos', 'Baños')}
      <label>Compartir comisión<select id="n-comparte" name="comparte">${opciones([[0, 'No comparto'], [30, '30% al colega'], [40, '40% al colega'], [50, '50% al colega']], b.comparte)}</select></label>
      <label class="todo">Título<input id="n-titulo" name="titulo" maxlength="70" value="${b.titulo}" ${crudo(er.titulo ? 'aria-invalid="true"' : '')}>${er.titulo && html`<span class="error">${er.titulo}</span>`}</label>
      <label class="todo">Descripción<textarea id="n-descripcion" name="descripcion" maxlength="600">${b.descripcion}</textarea></label>
      <label class="todo">Lo que hay que saber<textarea id="n-ojo" name="ojo" maxlength="300" placeholder="Un detalle honesto: ruido, escaleras, algo por reparar. Ahorra visitas en balde.">${b.ojo}</textarea></label>
      <div class="todo fila"><button class="b">Publicar</button><a class="b sec" href="#panel">Cancelar</a>${ui.falla && html`<span class="error" role="alert">${ui.falla}</span>`}</div></form>
    <div class="previa" id="previa">${previa(e, ui)}</div></div></div></section>`;
}

// ---------- Administrador ----------

const pestanas = cual => html`<nav class="lengua" aria-label="Administración">${[['direccion', 'Confianza'], ['direccion-cuentas', 'Cuentas']].map(([h, t]) => html`<a href="#${h}" ${crudo(cual === h ? 'aria-current="page"' : '')}>${t}</a>`)}</nav>`;

export function direccion(e) {
  const espera = e.asesores.filter(a => !a.verificado), abiertos = e.reportes.filter(r => r.abierto);
  const activas = e.propiedades.filter(p => p.estado === 'activa' && m.asesorDe(e, p.asesor).verificado), vivas = activas.filter(p => m.esPublica(e, p));
  const nuevos = e.contactos.filter(c => c.estado === 'nuevo' && e.dia - c.dia > 2).length;
  return html`<section class="banda"><div class="centro"><h1 tabindex="-1">Administración del portal</h1><br>${pestanas('direccion')}<div class="dos"><div class="pila" style="gap:30px">
    <div><h2>Asesores por aprobar</h2>${espera.length ? espera.map(a => html`<div class="renglon">${retrato(a)}<div><strong>${a.nombre}</strong><div class="tenue">${a.especialidad}. ${plural(e.propiedades.filter(p => p.asesor === a.id).length, 'propiedad', 'propiedades')} en espera.</div><div class="fila" style="margin-top:6px">${['Identificación recibida', 'Licencia estatal recibida', 'Videollamada hecha'].map(t => html`<span class="sello ok">${icono('check')}${t}</span>`)}</div></div>
      <div class="fila"><button type="button" class="b" data-hacer="verificar" data-id="${a.id}">Aprobar</button></div></div>`) : html`<div class="vacio">No hay solicitudes pendientes.</div>`}</div>
    <div><h2>Reportes de compradores</h2>${abiertos.length ? abiertos.map(r => {
      const p = m.propiedadDe(e, r.propiedad);
      return html`<div class="renglon"><img src="${foto(p.fotos[0], true)}" alt=""><div><strong>${p.titulo}</strong><div>“${r.motivo}”</div><div class="tenue">La lleva ${m.asesorDe(e, p.asesor).nombre}, ${frescura(m.diasSinConfirmar(e, p)).toLowerCase()}.</div></div><div class="fila"><button type="button" class="b" data-hacer="resolver" data-id="${r.id}" data-bajar="1">Bajar anuncio</button><button type="button" class="b sec" data-hacer="resolver" data-id="${r.id}">Está bien</button></div></div>`;
    }) : html`<div class="vacio">No hay reportes abiertos.</div>`}</div></div>
    <aside class="resumen"><h3>Salud del portal</h3><div><span>Anuncios al día</span><b>${Math.round(vivas.length / Math.max(1, activas.length) * 100)}%</b></div><div><span>A la vista del público</span><b>${vivas.length}</b></div><div><span>Fuera por no confirmar</span><b>${activas.length - vivas.length}</b></div><div><span>Contactos con más de 2 días sin respuesta</span><b>${nuevos}</b></div></aside></div></div></section>`;
}

const MANDOS = [['asesores', 'Asesores registrados', 5, 500, 5, v => numero(v)], ['pagan', 'De ellos, los que pagan', 0, 60, 1, v => `${v}%`], ['mensualidad', 'Mensualidad', 99, 799, 10, v => dinero(v)], ['visitas', 'Visitas al mes', 1000, 300000, 1000, v => numero(v)], ['mb', 'Peso de cada visita', 1, 15, .5, v => `${numero(v)} MB`], ['dolar', 'Pesos por dólar', 15, 25, .5, v => dinero(v) === dinero(v + .5) ? dinero(v) : `$${numero(v)}`]];
export const saldo = c => {
  const r = m.cuentas(c), falta = r.queda < 0;
  return html`<div class="saldo ${falta ? 'falta' : ''}"><div>${falta ? 'Faltan cada mes' : 'Quedan cada mes, antes de impuestos y de tu trabajo'}</div><div class="grande">${dinero(Math.abs(r.queda))}</div>
    <dl><dt>${plural(r.clientes, 'asesor paga', 'asesores pagan')}</dt><dd>${dinero(r.ingreso)}</dd><dt>Servidores y base de datos</dt><dd>${dinero(r.costo)}</dd><dt>Datos transferidos</dt><dd>${numero(r.gb)} GB</dd></dl>
    <p><strong>Con ${plural(r.equilibrio, 'asesor', 'asesores')} de paga se cubren los servidores.</strong></p></div>`;
};
export const valorMando = (n, v) => MANDOS.find(x => x[0] === n)[5](Number(v));
export const cuentas = (e, ui) => html`<section class="banda"><div class="centro"><h1 tabindex="-1">Administración del portal</h1><br>${pestanas('direccion-cuentas')}<div class="columnas">
  <form class="mandos" data-cuentas>${MANDOS.map(([n, t, min, max, paso, f]) => html`<label>${t}<output id="o-${n}">${f(ui.cuentas[n])}</output><input type="range" id="c-${n}" name="${n}" min="${min}" max="${max}" step="${paso}" value="${ui.cuentas[n]}"></label>`)}</form>
  <div class="pila"><div id="saldo">${saldo(ui.cuentas)}</div>
    <p>Los servidores no son lo caro. Falta sumar tu tiempo, impuestos, comisión por cobrar con tarjeta, publicidad, dominio y la persona que verifica asesores.</p>
    <p class="chico tenue">Costo base: Vercel Pro, 20 dólares por usuario, y Supabase Pro, desde 25 dólares con 250 GB de transferencia incluidos y 0.09 por GB extra. Precios públicos vistos el 25 de diciembre de 2026. La mensualidad es una propuesta, no un dato.</p></div></div></div></section>`;

// ---------- Sobre el proyecto ----------

export const acerca = () => html`<section class="banda campo"><div class="centro pila"><h1 tabindex="-1">Por qué se llama Casa Conocida</h1>
  <p>En los pueblos de México, cuando una casa no tiene número, en la carta se escribe “domicilio conocido”: todos saben quién vive ahí. Eso es lo que falta en los portales, saber con quién tratas. El logotipo es la placa esmaltada azul de los números de casa.</p>
  <p>El 25 de diciembre de 2026 casaconocida.com y casaconocida.mx aparecían libres. Antes de usarlo hay que buscar la marca en el IMPI, el instituto mexicano que registra marcas.</p></div></section>
  <section class="banda"><div class="centro columnas"><div class="pila"><h2>Lo que sí funciona</h2><ul><li>Buscar, filtrar, guardar y ver en el mapa.</li><li>Publicar con tus fotos, comprimidas en tu equipo.</li><li>El vencimiento a los 15 días y las confirmaciones.</li><li>El aviso de propiedad repetida.</li><li>Contactos, colegas, reportes y aprobación de asesores.</li></ul></div>
  <div class="pila"><h2>Lo que está simulado</h2><ul><li>Los ocho asesores, sus propiedades, precios, vistas y contactos.</li><li>WhatsApp: se muestra el enlace, pero no se manda nada.</li><li>Las cuentas de usuario: aquí cambias de papel con un botón.</li><li>El guardado: todo vive en este navegador, no en un servidor.</li></ul></div>
  <div class="pila"><h2>Lo que falta confirmar</h2><ul><li>El texto vigente de la ley de agentes inmobiliarios de Querétaro. Hay licencia y padrón estatal según la prensa de 2017, pero no pude leer la ley.</li><li>Que los asesores de verdad quieran esto y cuánto pagarían.</li><li>El aviso de privacidad y los contratos.</li></ul></div>
  <div class="pila"><h2>Créditos</h2><ul><li>Fotos de <a href="https://unsplash.com/license">Unsplash</a>, de uso libre. No son casas de Querétaro.</li><li>Calles y zonas: <a href="https://www.openstreetmap.org/copyright">colaboradores de OpenStreetMap</a>, licencia ODbL.</li><li>Retratos y fachadas: ilustraciones propias.</li></ul></div></div></section>`;

// ---------- Ventanas ----------

export const encabezadoVentana = t => html`<div class="fila entre" style="flex-wrap:nowrap"><h2 id="ventana-titulo">${t}</h2><button type="button" class="cerrar" data-hacer="cerrar" aria-label="Cerrar">${icono('cerrar')}</button></div>`;

export const pedirDatos = (e, p, a, visita) => html`<form data-enviar="contactar" data-id="${p.id}" data-con="${a.id}">${encabezadoVentana(visita ? 'Pedir una visita' : `Preguntar a ${pila(a)}`)}
  <label>Tu nombre<input id="v-nombre" name="nombre" maxlength="60" autocomplete="off" placeholder="Opcional"></label>
  <label>Mensaje<textarea id="v-mensaje" name="mensaje" maxlength="400" required>${visita ? '¿Podría visitarla esta semana? Me acomoda por la tarde.' : 'Me interesa esta propiedad. ¿Sigue disponible?'}</textarea></label>
  <button class="b wa">${icono('chat')}Abrir WhatsApp simulado</button></form>`;

export const chat = (e, p, a, mensaje, enlace) => html`<div class="cuerpo">${encabezadoVentana(`Chat con ${a.nombre}`)}
  <div class="whats"><div class="globo"><div class="enlace"><img src="${foto(p.fotos[0], true)}" alt=""><strong>${p.titulo}</strong><div class="chico">${precio(p)}, ${p.zona}</div></div>${mensaje}</div>
    <div class="globo ella">Hola, soy ${pila(a)}. Sí, la confirmé ${hace(m.diasSinConfirmar(e, p))}. ¿Te queda bien mañana a las cinco?</div></div>
  <p><strong>Ya está en la lista de ${pila(a)}.</strong> En el portal real, el botón abre WhatsApp con el mensaje escrito y tú decides si lo mandas. El enlace es este, con un número inventado:</p>
  <div class="enlace-wa">${enlace}</div>
  <div class="fila"><button type="button" class="b" data-hacer="ir-panel" data-id="${a.id}">Ver lo que recibe ${pila(a)}</button><button type="button" class="b sec" data-hacer="cerrar">Seguir viendo</button></div></div>`;

export const ventanaReporte = p => html`<form data-enviar="reportar" data-id="${p.id}">${encabezadoVentana('Reportar este anuncio')}
  <label>¿Qué pasa?<select id="v-motivo" name="motivo">${opciones(['Ya se vendió o rentó', 'El precio no es el real', 'Las fotos no son de esa casa', 'Me pidieron dinero por adelantado'])}</select></label><button class="b">Enviar reporte</button></form>`;

export { EJEMPLOS_FOTO };
