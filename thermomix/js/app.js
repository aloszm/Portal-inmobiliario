import { CONFIG } from './config.js';
import { cuenta, veredicto, pesos, mensajeDemostracion, mensajeCuenta, ligaWhatsApp } from './cuentas.js';

const $ = (id) => document.getElementById(id), raiz = document.documentElement;

const CONTROLES = [
  { id: 'veces', texto: '¿Cuántas veces por semana piden o salen a comer?', min: 0, max: 14, paso: 1, ver: String },
  { id: 'gasto', texto: '¿Cuánto gastan cada vez?', min: 50, max: 1500, paso: 10, ver: pesos },
  { id: 'cocinas', texto: 'De esas, ¿cuántas harías en casa?', min: 0, max: 14, paso: 1, ver: String },
  { id: 'casa', texto: '¿Cuánto cuesta el mandado para esa comida?', min: 0, max: 800, paso: 10, ver: pesos },
];
const PLATILLOS = [['tacos', 'Tacos de deshebrada'], ['guisado', 'Guisado de res'], ['risotto', 'Risotto'], ['salmon', 'Salmón al vapor'], ['pan', 'Pan casero'], ['nieve', 'Nieve de fruta']];
const DIAS = [['entre semana', 'Entre semana'], ['el sábado', 'Sábado'], ['el domingo', 'Domingo']], HORAS = [['en la mañana', 'Mañana'], ['en la tarde', 'Tarde'], ['en la noche', 'Noche']];

const INICIAL = { veces: 4, gasto: 420, cocinas: 2, casa: 150, platillos: ['tacos'], personas: 4, dia: 'el sábado', hora: 'en la tarde', nombre: '', colonia: '' };
let e = { ...INICIAL };

// ---------- Formularios ----------
$('controles').innerHTML = CONTROLES.map((c) => `<div class="control"><label for="${c.id}">${c.texto}</label><output id="v-${c.id}" for="${c.id}"></output><input type="range" id="${c.id}" min="${c.min}" max="${c.max}" step="${c.paso}"></div>`).join('');
$('platillos').innerHTML = PLATILLOS.map(([id, t]) => `<label class="platillo"><input type="checkbox" id="p-${id}" value="${id}"><img src="fotos/${id}.webp" alt="" width="600" height="600" loading="lazy" decoding="async"><span>${t}</span></label>`).join('');
const fichas = (nombre, lista) => lista.map(([v, t], i) => `<label class="ficha"><input type="radio" name="${nombre}" id="${nombre}-${i}" value="${v}"><span>${t}</span></label>`).join('');
$('dias').innerHTML = fichas('dia', DIAS); $('horas').innerHTML = fichas('hora', HORAS);

function pinta() {
  for (const c of CONTROLES) { const i = $(c.id); if (c.id === 'cocinas') { i.max = Math.max(1, e.veces); i.disabled = !e.veces; } const v = c.id === 'cocinas' ? Math.min(e.cocinas, e.veces) : e[c.id]; i.value = v; $('v-' + c.id).textContent = c.ver(v); i.setAttribute('aria-valuetext', c.ver(v)); i.style.setProperty('--lleno', `${(v - c.min) / (i.max - c.min) * 100}%`); }
  const datos = { ...e, precio: CONFIG.precio }, r = cuenta(datos), v = veredicto(r);
  $('r-titulo').hidden = r.meses === null; $('r-grande').textContent = v.grande; $('r-texto').textContent = v.texto; $('r-barra').style.setProperty('--meses', `${r.meses === null ? 100 : Math.min(100, r.meses / 60 * 100)}%`);
  $('mandar-cuenta').href = ligaWhatsApp(CONFIG.whatsapp, mensajeCuenta(datos));

  for (const [id] of PLATILLOS) { const i = $('p-' + id); i.checked = e.platillos.includes(id); i.disabled = !i.checked && e.platillos.length >= 3; }
  for (const g of ['dia', 'hora']) for (const i of document.getElementsByName(g)) i.checked = i.value === e[g];
  $('personas').textContent = e.personas; for (const k of ['nombre', 'colonia']) if ($(k).value !== e[k]) $(k).value = e[k];
  const m = mensajeDemostracion({ ...e, platillos: PLATILLOS.filter(([id]) => e.platillos.includes(id)).map(([, t]) => t.toLowerCase()) });
  $('mensaje').textContent = m; $('mandar').href = ligaWhatsApp(CONFIG.whatsapp, m);
}
function cambia(x) { e = { ...e, ...x }; pinta(); window.claude?.hot?.snapshot?.(() => e); try { localStorage.setItem('alonso-tmx-1', JSON.stringify(e)); } catch { /* sin memoria, la página sigue funcionando */ } }

document.addEventListener('input', ({ target: t }) => {
  if (t.type === 'range') cambia({ [t.id]: +t.value }); else if (t.type === 'checkbox') cambia({ platillos: t.checked ? [...e.platillos, t.value].slice(0, 3) : e.platillos.filter((p) => p !== t.value) });
  else if (t.type === 'radio') cambia({ [t.name]: t.value }); else if (t.id === 'nombre' || t.id === 'colonia') cambia({ [t.id]: t.value });
});
$('menos').onclick = () => cambia({ personas: Math.max(1, e.personas - 1) }); $('mas').onclick = () => cambia({ personas: Math.min(20, e.personas + 1) });
for (const f of ['numeros', 'pedido']) $(f).addEventListener('submit', (ev) => ev.preventDefault());
$('copiar').onclick = async () => { let ok = true; try { await navigator.clipboard.writeText($('mensaje').textContent); } catch { ok = false; } $('copiar').textContent = ok ? 'Copiado' : 'Selecciónalo y cópialo'; setTimeout(() => { $('copiar').textContent = 'Copiar mensaje'; }, 2200); };

const SALUDOS = { hola: 'Hola, Alonso. Vi tu página de la Thermomix TM7 y quiero saber más.', duda: 'Hola, Alonso. Vi tu página de la Thermomix TM7 y todavía tengo una duda: ' };
for (const a of document.querySelectorAll('[data-wa]')) { a.href = ligaWhatsApp(CONFIG.whatsapp, SALUDOS[a.dataset.wa]); a.target = '_blank'; a.rel = 'noopener'; }
$('aviso-numero').hidden = !!CONFIG.whatsapp;
if (CONFIG.ciudad) document.querySelector('.marca span').textContent = `vendedor de Thermomix en ${CONFIG.ciudad}`;

function arranca(guardado) {
  let g = guardado; if (!g?.platillos) try { g = JSON.parse(localStorage.getItem('alonso-tmx-1')); } catch { g = null; }
  if (g && Array.isArray(g.platillos)) { e = { ...INICIAL }; for (const k in INICIAL) if (typeof g[k] === typeof INICIAL[k]) e[k] = g[k]; } pinta();
}
pinta(); if (window.claude?.hot?.ready) window.claude.hot.ready(arranca); else arranca(window.claude?.hot?.data);

// ---------- Al bajar: en qué pretexto vamos ----------
const cabeza = $('cabeza'), etapas = [...document.querySelectorAll('.etapa')], dichos = etapas.map((x) => x.firstElementChild), zonas = [...document.querySelectorAll('[data-fondo]')], ancha = matchMedia('(min-width: 900px)');
const curva = (x) => { const t = Math.min(1, Math.max(0, x)); return t * t * (3 - 2 * t); };
// La película casi siempre responde al dedo: descansa solo al llegar a cada pretexto. Si se queda quieta mucho tramo, la página se siente trabada.
const avance = (f) => { const t = Math.min(1, Math.max(0, (f - 0.08) / 0.9)); return 0.45 * t + 0.55 * curva(t); };
let cine = null, pedido = false, cimas = [], limites = [], anterior = 0, altoCabeza = 64, zona, ido = -1, claro = '';

function mide() {
  const y = scrollY, fijo = parseFloat(getComputedStyle(dichos[0]).top) || 0; cimas = etapas.map((x) => x.getBoundingClientRect().top + y - fijo);
  limites = zonas.map((z) => z.getBoundingClientRect().top + y); altoCabeza = cabeza.offsetHeight; avanza();
}
function avanza() {
  pedido = false; const y = scrollY, i = Math.max(0, cimas.findLastIndex((c) => c <= y + 1)), f = i < cimas.length - 1 ? Math.min(1, Math.max(0, (y - cimas[i]) / (cimas[i + 1] - cimas[i]))) : 0;
  cine?.ir(i + avance(f));
  // Solo se toca la página cuando algo cambió de verdad: aquí se pasa en cada movimiento del dedo.
  const o = (1 - curva((f - 0.5) / 0.17)).toFixed(2); if (i !== ido) { if (ido >= 0) dichos[ido].style.opacity = ''; claro = ''; ido = i; } if (o !== claro) dichos[i].style.opacity = claro = o;
  const z = zonas[limites.findLastIndex((l) => l <= y + altoCabeza / 2)]; if (z !== zona) { zona = z; cabeza.style.setProperty('--fondo', z?.dataset.fondo ?? 'transparent'); cabeza.style.setProperty('--letra', z?.dataset.letra ?? '#fff'); cabeza.classList.toggle('oscura', z?.dataset.letra === '#1b030e'); }
  if (Math.abs(y - anterior) > 6) { cabeza.classList.toggle('guardada', !!z && y > anterior); anterior = y; }
}
addEventListener('scroll', () => { if (!pedido) { pedido = true; requestAnimationFrame(avanza); } }, { passive: true });
addEventListener('resize', mide); document.fonts?.ready.then(mide); new ResizeObserver(mide).observe(document.body); mide();

// ---------- La película se baja después de que la página ya se puede leer ----------
async function arrancaCine() {
  try {
    const { proyecta } = await import('./pelicula.js'), poco = matchMedia('(prefers-reduced-motion: reduce)').matches || navigator.connection?.saveData === true;
    cine = proyecta({ canvas: $('cine'), carpeta: ancha.matches ? 'pelicula/grande' : 'pelicula/chica', ancha: ancha.matches, soloFotos: poco, alListo: () => $('inicio').classList.add('viva') });
    window.cine = cine; avanza();
  } catch (err) { console.warn('Sin película: se queda la foto fija.', err); }
}
if (document.readyState === 'complete') arrancaCine(); else addEventListener('load', arrancaCine);
