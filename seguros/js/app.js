import { agente } from './config.js';
import { deducible, enlace, errores, mensaje, pesos, USOS } from './cuentas.js';

const $ = (id) => document.getElementById(id);

// ---------- Datos del agente: solo se cambia lo que ya esté lleno ----------
for (const el of document.querySelectorAll('[data-agente]')) {
  const valor = agente[el.dataset.agente];
  if (valor) el.textContent = valor;
  else el.classList.add('falta');
}

// ---------- La lupa ----------
const hoja = document.querySelector('.hoja');
const lupa = hoja.querySelector('.lupa');
const clausulas = [...hoja.querySelectorAll('button')];
let actual = clausulas[0];

function acomoda() {
  // Centrada en su párrafo, sin salirse de la hoja más que un poco.
  const medio = actual.offsetTop + actual.offsetHeight / 2;
  const alto = lupa.offsetHeight;
  const y = Math.max(-alto * 0.12, Math.min(medio - alto / 2, hoja.offsetHeight - alto * 0.9));
  lupa.style.transform = `translate3d(0, ${Math.round(y)}px, 0)`;
}

function mira(boton) {
  if (boton === actual) return;
  actual.setAttribute('aria-pressed', 'false');
  actual = boton;
  actual.setAttribute('aria-pressed', 'true');
  const p = document.createElement('p');
  boton.dataset.grande.split('*').forEach((trozo, i) => {
    if (!trozo) return;
    const n = i % 2 ? document.createElement('mark') : document.createElement('span');
    n.textContent = trozo;
    p.append(n);
  });
  lupa.replaceChildren(p);
  acomoda();
}

for (const b of clausulas) {
  b.addEventListener('click', () => mira(b));
  b.addEventListener('focus', () => mira(b));
  b.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') mira(b); });
}
new ResizeObserver(acomoda).observe(hoja);
requestAnimationFrame(() => lupa.classList.add('viva')); // la primera posición no se anima

// La barra de abajo solo sale cuando ya no se ve el botón de la portada ni el formulario.
const barra = document.querySelector('.abajo');
const aLaVista = new Set();
const vigia = new IntersectionObserver((cambios) => {
  for (const c of cambios) aLaVista[c.isIntersecting ? 'add' : 'delete'](c.target);
  barra.classList.toggle('fuera', aLaVista.size > 0);
});
vigia.observe(document.querySelector('.portada .boton'));
vigia.observe($('forma'));

// ---------- Cotizar ----------
const forma = $('forma');
const CAMPOS = ['coche', 'anio', 'uso', 'cp', 'edad'];
const lee = () => Object.fromEntries(CAMPOS.map((c) => [c, forma.elements[c].value]));
let revisado = false;

function marca(malos) {
  for (const c of CAMPOS) {
    $('e-' + c).textContent = malos[c] ?? '';
    if (c !== 'uso') $(c).setAttribute('aria-invalid', String(c in malos));
  }
}

function pinta() {
  const datos = lee();
  $('globo').textContent = mensaje(datos);
  const aviso = USOS[datos.uso]?.aviso ?? '';
  if ($('aviso').textContent !== aviso) $('aviso').textContent = aviso;
  $('listo').textContent = '';
  if (revisado) marca(errores(datos));
}

forma.addEventListener('input', pinta);
forma.addEventListener('submit', (e) => {
  e.preventDefault();
  const datos = lee();
  const malos = errores(datos);
  revisado = true;
  marca(malos);
  const primero = CAMPOS.find((c) => c in malos);
  if (primero) {
    $('listo').textContent = '';
    (primero === 'uso' ? $('uso-personal') : $(primero)).focus();
    return;
  }
  // Un enlace de verdad, no window.open: así no lo bloquea el navegador y se puede volver a tocar.
  const a = document.createElement('a');
  a.href = enlace(agente.whatsapp, mensaje(datos));
  a.target = '_blank';
  a.rel = 'noopener';
  a.textContent = 'Si no se abrió, toca aquí.';
  $('listo').replaceChildren(
    agente.whatsapp ? 'Abriendo WhatsApp. ' : 'Este ejemplo no tiene número: WhatsApp te va a preguntar a quién mandarlo. ', a);
  a.click();
});

// ---------- Deducible ----------
function cuenta() {
  const valor = Number($('valor').value);
  const pct = Number(document.querySelector('[name=ded]:checked').value);
  const { tuyo, suyo } = deducible(valor, pct);
  $('v-valor').textContent = pesos(valor);
  $('valor').setAttribute('aria-valuetext', pesos(valor));
  $('tuyo').textContent = pesos(tuyo);
  $('suyo').textContent = pesos(suyo);
  $('parte').style.width = pct + '%';
}
$('deducible').addEventListener('input', cuenta);

// Al volver con "atrás" el navegador repone lo escrito: hay que volver a pintar.
addEventListener('pageshow', () => { pinta(); cuenta(); });

// Dentro de Claude, una versión nueva recarga la página: esto conserva lo que ya se había escrito.
const hot = window.claude?.hot;
hot?.snapshot?.(() => ({ datos: lee() }));
hot?.ready?.((d) => {
  for (const c of CAMPOS) if (d?.datos?.[c]) forma.elements[c].value = d.datos[c];
  pinta();
});
