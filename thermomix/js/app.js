import { CONFIG } from './config.js';
import { cuenta, veredicto, pesos, mensajeDemostracion, mensajeCuenta, ligaWhatsApp } from './cuentas.js';

const $ = (id) => document.getElementById(id), raiz = document.documentElement;
const COLORES = ['#ffc02e', '#b9cf3d', '#d42e18', '#8f1145', '#ff8b23', '#ff9fb4', '#ffc02e', '#d42e18'], CLAROS = [2, 3, 7]; // en estos fondos la letra va blanca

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
  $('r-titulo').hidden = r.meses === null; $('r-grande').textContent = v.grande; $('r-texto').textContent = v.texto; $('r-barra').style.width = `${r.meses === null ? 100 : Math.min(100, r.meses / 60 * 100)}%`;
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

// ---------- Al bajar: en qué etapa vamos y de qué color va el fondo ----------
const desarme = $('inicio'), lienzo = $('lienzo'), etapas = [...document.querySelectorAll('.etapa')], ancha = matchMedia('(min-width: 900px)');
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)), TONOS = COLORES.map(rgb), curva = (x) => { const t = Math.min(1, Math.max(0, x)); return t * t * (3 - 2 * t); };
let escena = null, pedido = false, centros = [], bandas = [], bajoLienzo = 0;

function mide() {
  const y = scrollY; bajoLienzo = document.querySelector('header').offsetHeight + lienzo.offsetHeight;
  centros = etapas.map((s) => { const r = s.getBoundingClientRect(); return ancha.matches ? r.top + y + r.height / 2 : r.top + y + Math.min(r.height, innerHeight * 0.53) / 2; }); bandas = [...document.querySelectorAll('.banda')].map((b) => ({ y: b.getBoundingClientRect().top + y, fondo: getComputedStyle(b).backgroundColor, letra: getComputedStyle(b).color })); avanza(); }
function avanza() {
  pedido = false;
  const mira = scrollY + (ancha.matches ? innerHeight / 2 : (bajoLienzo + innerHeight) / 2);
  let s = 0; if (mira >= centros.at(-1)) s = centros.length - 1; else for (let i = 0; i < centros.length - 1; i++) if (mira >= centros[i]) s = i + (mira - centros[i]) / (centros[i + 1] - centros[i]);
  if (scrollY < 4) s = 0;
  const i = Math.min(COLORES.length - 2, Math.floor(s)), k = curva((s - i - 0.36) / 0.28), c = TONOS[i].map((v, j) => Math.round(v + (TONOS[i + 1][j] - v) * k)), claro = CLAROS.includes(k > 0.5 ? i + 1 : i);
  const fondo = `rgb(${c})`, letra = claro ? '#fff' : '#17120c'; desarme.style.setProperty('--fondo', fondo); desarme.style.setProperty('--letra', letra); desarme.classList.toggle('claro', claro);
  const b = bandas.findLast((x) => x.y <= scrollY + 34); raiz.style.setProperty('--fondo', b ? b.fondo : fondo); raiz.style.setProperty('--letra', b ? b.letra : letra);
  escena?.ir(s);
}
addEventListener('scroll', () => { if (!pedido) { pedido = true; requestAnimationFrame(avanza); } }, { passive: true });
addEventListener('resize', mide); document.fonts?.ready.then(mide); mide();

// ---------- El 3D llega después de que la página ya se puede leer ----------
async function cargaEscena() {
  try {
    const { montar } = await import('./escena.js'), fotos = {};
    escena = montar({ canvas: $('escena'), marco: lienzo, etiquetas: $('etiquetas'), fotos, quieto: matchMedia('(prefers-reduced-motion: reduce)').matches });
    new IntersectionObserver(([x]) => escena.corre(x.isIntersecting && !document.hidden)).observe(lienzo);
    document.addEventListener('visibilitychange', () => escena.corre(!document.hidden && lienzo.getBoundingClientRect().bottom > 0));
    avanza(); desarme.classList.add('viva');
    Promise.all(['tacos', 'salmon', 'risotto', 'guisado'].map((n) => new Promise((ok) => { const i = new Image(); i.onload = i.onerror = ok; i.src = `fotos/${n}.webp`; fotos[n] = i; }))).then(() => document.fonts?.load('800 40px "Sofia Sans"')).then(() => escena.fotosListas());
    window.escena = escena;
  } catch (err) { console.warn('Sin 3D: se queda la imagen fija.', err); }
}
if (document.readyState === 'complete') cargaEscena(); else addEventListener('load', cargaEscena);
