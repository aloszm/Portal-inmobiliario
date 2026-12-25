// Mapa propio: calles reales de OpenStreetMap en 80 KB, sin librerías ni llaves de API.
import { html } from './html.js';

let base;                                        // se descarga una sola vez
const cargar = () => (base ??= fetch('datos/mapa.json').then(r => {
  if (!r.ok) throw new Error('No se pudo cargar el mapa');
  return r.json();
}).catch(e => { base = undefined; throw e; }));

export async function crearMapa(el, { puntos = [], zonas = {}, alElegir, zoom, area }) {
  el.innerHTML = '<p class="mapa-espera">Cargando mapa…</p>';
  let m;
  try { m = await cargar(); } catch { el.innerHTML = '<p class="mapa-espera">El mapa no cargó. La lista sigue funcionando.</p>'; return; }
  if (!el.isConnected) return;

  const [S, N, W, E] = m.limites, cos = Math.cos((S + N) / 2 * Math.PI / 180), esc = m.ancho / ((E - W) * cos);
  const xy = ([lat, lon]) => [(lon - W) * cos * esc, (N - lat) * esc];

  el.innerHTML = String(html`<svg aria-hidden="true"><g class="m-fijo">
    <path class="m-parque" d="${m.parque}"/><path class="m-agua" d="${m.agua}"/><path class="m-rio" d="${m.rio}"/>
    <path class="m-calle" d="${m.calle}"/><path class="m-principal" d="${m.principal}"/><path class="m-autopista" d="${m.autopista}"/></g></svg>
    <div class="m-capa"></div>
    <div class="m-zoom"><button type="button" aria-label="Acercar el mapa">+</button><button type="button" aria-label="Alejar el mapa">−</button></div>
    <a class="m-credito" href="https://www.openstreetmap.org/copyright">© colaboradores de OpenStreetMap</a>`);
  const svg = el.querySelector('svg'), capa = el.querySelector('.m-capa');
  let cx, cy, k, lista = puntos;

  const limitar = () => {
    const w = el.clientWidth || 1, h = el.clientHeight || 1;
    k = Math.min(1.6, Math.max(k, Math.max(w / m.ancho, h / m.alto)));
    cx = Math.min(m.ancho - w / k / 2, Math.max(w / k / 2, cx));
    cy = Math.min(m.alto - h / k / 2, Math.max(h / k / 2, cy));
  };
  const encuadrar = () => {
    const w = el.clientWidth, h = el.clientHeight, p = lista.map(q => xy(q.punto));
    if (!p.length) { cx = m.ancho / 2; cy = m.alto / 2; k = 0; return; }
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
    cx = (x0 + x1) / 2; cy = (y0 + y1) / 2;
    k = zoom ?? Math.min((w - 90) / Math.max(x1 - x0, 90), (h - 90) / Math.max(y1 - y0, 90), 0.9);
  };

  function dibujar() {
    const w = el.clientWidth, h = el.clientHeight;
    if (!w || !h) return;
    limitar();
    svg.setAttribute('viewBox', `${cx - w / k / 2} ${cy - h / k / 2} ${w / k} ${h / k}`);
    const pantalla = p => { const [x, y] = xy(p); return [(x - cx) * k + w / 2, (y - cy) * k + h / 2]; };
    // Los precios que chocarían entre sí se juntan en una placa con el total.
    const grupos = [];
    for (const p of lista) {
      const [x, y] = pantalla(p.punto);
      const g = grupos.find(q => Math.abs(q.x - x) < 62 && Math.abs(q.y - y) < 34);
      if (g) { g.puntos.push(p); } else grupos.push({ x, y, puntos: [p] });
    }
    const ocupado = grupos.map(g => [g.x, g.y - 14]);
    const nombres = area ? [] : Object.entries(zonas).flatMap(([n, p]) => {
      const [x, y0] = pantalla(p), y = y0 + 15;     // el nombre va debajo de la placa del precio
      if (x < 40 || y < 16 || x > w - 40 || y > h - 30 || ocupado.some(o => Math.abs(o[0] - x) < 70 && Math.abs(o[1] - y) < 23)) return [];
      ocupado.push([x, y]);
      return [html`<span class="m-zona" style="left:${x}px;top:${y}px">${n}</span>`];
    });
    capa.innerHTML = String(html`${nombres}${area
      ? grupos.map(g => html`<span class="m-area" style="left:${g.x}px;top:${g.y}px"></span>`)
      : grupos.map(g => g.puntos.length > 1
        ? html`<button type="button" class="m-pin grupo" data-grupo="${g.puntos.map(p => p.id).join(' ')}" style="left:${g.x}px;top:${g.y}px" aria-label="${g.puntos.length} propiedades, acercar">${g.puntos.length}</button>`
        : html`<button type="button" class="m-pin" data-pin="${g.puntos[0].id}" style="left:${g.x}px;top:${g.y}px" aria-label="${g.puntos[0].nombre}">${g.puntos[0].texto}</button>`)}`);
  }
  const acercar = (f, px = el.clientWidth / 2, py = el.clientHeight / 2) => {
    const w = el.clientWidth, h = el.clientHeight, gx = cx + (px - w / 2) / k, gy = cy + (py - h / 2) / k;
    k *= f; limitar();
    cx = gx - (px - w / 2) / k; cy = gy - (py - h / 2) / k;
    dibujar();
  };

  const [mas, menos] = el.querySelectorAll('.m-zoom button');
  mas.onclick = () => acercar(1.5); menos.onclick = () => acercar(1 / 1.5);
  capa.addEventListener('click', ev => {
    const pin = ev.target.closest('[data-pin]'), grupo = ev.target.closest('[data-grupo]');
    if (pin) return alElegir?.(pin.dataset.pin);
    if (!grupo) return;
    const ids = grupo.dataset.grupo.split(' '), p = lista.filter(q => ids.includes(q.id)).map(q => xy(q.punto));
    if (k >= 1.55) return alElegir?.(ids[0]);
    cx = p.reduce((s, q) => s + q[0], 0) / p.length; cy = p.reduce((s, q) => s + q[1], 0) / p.length; k *= 2; dibujar();
  });

  const dedos = new Map(); let separacion = 0;
  el.addEventListener('pointerdown', ev => { if (!ev.target.closest('button,a')) { dedos.set(ev.pointerId, [ev.clientX, ev.clientY]); el.setPointerCapture(ev.pointerId); separacion = 0; } });
  el.addEventListener('pointermove', ev => {
    const antes = dedos.get(ev.pointerId);
    if (!antes) return;
    dedos.set(ev.pointerId, [ev.clientX, ev.clientY]);
    if (dedos.size === 1) { cx -= (ev.clientX - antes[0]) / k; cy -= (ev.clientY - antes[1]) / k; return dibujar(); }
    const [a, b] = [...dedos.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]), r = el.getBoundingClientRect();
    if (separacion) acercar(d / separacion, (a[0] + b[0]) / 2 - r.left, (a[1] + b[1]) / 2 - r.top);
    separacion = d;
  });
  for (const t of ['pointerup', 'pointercancel']) el.addEventListener(t, ev => { dedos.delete(ev.pointerId); separacion = 0; });
  el.addEventListener('wheel', ev => {           // solo con Ctrl, para no secuestrar el desplazamiento de la página
    if (!ev.ctrlKey) return;
    ev.preventDefault();
    const r = el.getBoundingClientRect();
    acercar(Math.exp(-ev.deltaY / 200), ev.clientX - r.left, ev.clientY - r.top);
  }, { passive: false });

  encuadrar();
  let visto = el.clientWidth > 0;
  const obs = new ResizeObserver(() => { if (!visto && el.clientWidth) { visto = true; encuadrar(); } dibujar(); });
  obs.observe(el);
  return { poner(nuevos) { lista = nuevos; encuadrar(); dibujar(); } };
}
