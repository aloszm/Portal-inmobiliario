// La escena 3D. Recibe un número `s` (0 = portada, 1 = primera duda, 1.5 = a medio camino...)
// y acomoda piezas, cámara, ingredientes y pantalla para ese momento.
import * as T from '../vendor/three.js';
import { armar, lienzo, jitomate, tomatillo, chile, limon, zanahoria, ajo, rabano, elote } from './maquina.js';

const RAD = Math.PI / 180, { clamp, lerp, smootherstep } = T.MathUtils;
const LEJOS = 7; // fuera de cuadro

// Cada etapa: piezas = [x, y, z, giroX, giroY, giroZ] sumados a su lugar de armado; camara = [giro, altura, distancia, x, y, z del punto que mira]
const nada = [0, 0, 0, 0, 0, 0], arriba = [0, LEJOS, 0, 0, 0, 0];
const sinVaroma = { hondo: arriba, charola: arriba, cupula: arriba };
const ETAPAS = [
  { camara: [-24, 15, 12.2, 0, 1.62, 0], piezas: { ...sinVaroma } },
  { camara: [-22, 21, 12.6, 0, 4.55, -0.6], piezas: { hondo: [0, 0.15, 0, 0, 0, 0], charola: [0, 0.42, 0, 0.16, 0, 0], cupula: [0.1, 1.75, -0.1, -0.12, 0, -0.16] } },
  { camara: [26, 34, 10.4, 0, 2.75, -0.7], piezas: { ...sinVaroma, vaso: [0, 0.25, 0, 0, 0, 0], tapa: [0.55, 1.55, -0.25, -0.2, 0, -0.42], cubilete: [1.0, 2.35, -0.3, -0.2, 0, -0.6] } },
  { camara: [18, 24, 6.7, 0, 4.05, -0.7], piezas: { ...sinVaroma, vaso: [0, -0.35, 0, 0, 0, 0], base: [0, -1.2, 0, 0, 0, 0], cuchillas: [0, 2.75, 0, 0.16, 0, -0.1], tapa: arriba, cubilete: arriba } },
  { camara: [-9, 47, 7.6, 0, 0.85, 0.65], piezas: { ...sinVaroma } },
  { camara: [-36, 37, 9.4, 0, 0.95, -0.1], piezas: { ...sinVaroma, vaso: [0, 1.75, -0.3, -0.1, 0, 0.1], cuchillas: [0, 1.8, -0.3, -0.1, 0, 0.1], mariposa: [0, 1.8, -0.3, -0.1, 0, 0.1], cestillo: [0, 1.8, -0.3, -0.1, 0, 0.1], tapa: [0, 1.85, -0.3, -0.1, 0, 0.1], cubilete: [0, 1.85, -0.3, -0.1, 0, 0.1] } },
  { camara: [-28, 17, 23.5, 0, 4.1, -0.5], piezas: {
    vaso: [-0.75, 0.65, 0, 0, 0, 0], cuchillas: [1.35, 2.15, 0.2, 0.25, 0, -0.15], mariposa: [-1.75, 2.75, 0.2, 0, 0.5, 0.1], cestillo: [1.45, 2.75, 0, 0.1, 0, -0.08],
    tapa: [-0.45, 2.2, 0, 0, 0, 0], cubilete: [-0.3, 2.65, 0, 0, 0, 0], hondo: [0, 2.85, 0, 0, 0, 0], charola: [0, 2.95, 0, 0, 0, 0], cupula: [0, 3.75, 0, 0, 0, 0] } },
  { camara: [22, 13, 14.6, 0, 2.35, -0.2], piezas: { cubilete: arriba } },
];
const PIEZAS = ['base', 'vaso', 'cuchillas', 'mariposa', 'cestillo', 'tapa', 'cubilete', 'hondo', 'charola', 'cupula'];
// Lo que va dentro del vaso primero sube y hasta el final se hace a un lado, para no atravesar la pared.
const ESCONDIDAS = { mariposa: [5.25, 6.75], cestillo: [5.25, 6.75], cuchillas: [1.3, 6.75] };

const COLORES = ['#ffc02e', '#b9cf3d', '#d42e18', '#8f1145', '#ff8b23', '#ff9fb4', '#ffc02e', '#d42e18'];

const INGREDIENTES = [
  [elote, 0, [-1.95, 2.3, -1.1], 1.05, [0.3, 0, 0.5]], [elote, 0, [1.95, 0.75, -1.4], 0.8, [0.2, 0, -0.7]], [limon, 0, [1.8, 2.1, -0.4], 0.85, [0.9, 0, -0.3]], [chile, 0, [1.35, 3.2, -1.2], 0.9, [0, 0.4, 0.7]],
  [tomatillo, 1, [-2.5, 5.5, -0.6], 1.15, [0.2, 0, 0.4]], [tomatillo, 1, [2.45, 4.9, 0], 1, [0.4, 0, -0.5]], [tomatillo, 1, [1.9, 2.9, 0.2], 0.85, [0, 0, 0.9]], [limon, 1, [-2.05, 3.5, 0.3], 0.95, [0.9, 0, 0.3]],
  [jitomate, 2, [-0.35, 3.75, -0.55], 0.95, [0.5, 0, 0.5]], [jitomate, 2, [-1.55, 3.25, -0.4], 1.15, [0.2, 0, -0.4]], [jitomate, 2, [0.22, 4.55, -0.9], 0.8, [1.1, 0, 0.2]], [ajo, 2, [-1.05, 4.35, -0.9], 0.8, [0.3, 0, 0.5]], [jitomate, 2, [1.65, 2.2, 0.2], 0.9, [0.3, 0, 0.7]],
  [zanahoria, 4, [-1.62, 1.75, 0.1], 1.35, [1.1, 0, 0.5]], [zanahoria, 4, [1.62, 1.35, 0.6], 1.2, [0.8, 0, -0.6]], [zanahoria, 4, [1.4, 2.25, -0.4], 1, [1.3, 0, 0.2]],
  [rabano, 5, [-1.5, 1.75, -0.2], 0.9, [0.2, 0, 0.5]], [rabano, 5, [1.95, 0.85, 0.4], 1.1, [0.2, 0, -0.6]], [rabano, 5, [1.75, 2.5, -0.6], 0.85, [0, 0, 0.3]],
  [elote, 7, [-2.25, 1.0, -0.8], 0.85, [0.2, 0, 0.6]], [chile, 7, [1.75, 3.1, 0], 1, [0, 0.3, 0.9]], [limon, 7, [2.1, 1.3, 0.2], 0.95, [0.9, 0, -0.3]],
];
// Los de la licuada giran alrededor de las cuchillas: [hacer, radio, altura, fase, tamaño]
const REMOLINO = [[jitomate, 1.05, 0.1, 0, 0.62], [chile, 1.15, 0.42, 1.3, 0.62], [ajo, 1.0, -0.22, 2.4, 0.62], [jitomate, 1.2, -0.1, 3.4, 0.5], [limon, 1.05, 0.38, 4.3, 0.62], [chile, 1.2, -0.3, 5.3, 0.55]];

const ETIQUETAS = [['cupula', 'Tapa del Varoma', 1.5, 0.2], ['charola', 'Charola', -1.6, 0.05], ['hondo', 'Recipiente hondo', 1.4, 0.55], ['cubilete', 'Cubilete', -0.45, 0.1], ['cestillo', 'Cestillo', 0.75, 0.6], ['mariposa', 'Mariposa', -0.6, 0.35], ['cuchillas', 'Cuchillas', 0.6, 0.25], ['vaso', 'Vaso de acero', -0.95, 1.1], ['base', 'Base con pantalla', 1.25, 0.4]];

// Cuarto con paneles de luz: es lo que se refleja en el negro y en el acero.
function estudio(render) {
  const e = new T.Scene(); e.background = new T.Color(0x3a3836);
  const panel = (w, h, x, y, z, k, color = 0xffffff) => { const p = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(color).multiplyScalar(k), side: T.DoubleSide })); p.position.set(x, y, z); p.lookAt(0, 1, 0); e.add(p); };
  panel(3, 9, -8, 3, 3, 9); panel(1.6, 9, 8, 3, 1.5, 11); panel(9, 4, 0, 9, 0, 5); panel(5, 2.2, 2, 5, 9, 3.2, 0xfff1dc); panel(2, 8, -5, 3, -8, 6); panel(2, 8, 6, 3, -8, 6); panel(20, 20, 0, -7, 0, 0.5, 0xffe2c0);
  const g = new T.PMREMGenerator(render), t = g.fromScene(e, 0.03).texture; g.dispose(); return t;
}

function pantalla(fotos) {
  const W = 1100, H = 700; let c, ultimo = '';
  const tex = lienzo(W, H, (x) => { c = x; });
  const fuente = (px, peso = 700) => `${peso} ${px}px "Sofia Sans", system-ui, sans-serif`;
  const caja = (x, y, w, h, r, color) => { c.fillStyle = color; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); };
  const foto = (img, x, y, w, h, r = 20) => { c.save(); c.beginPath(); c.roundRect(x, y, w, h, r); c.clip(); if (img?.naturalWidth) { const k = Math.max(w / img.naturalWidth, h / img.naturalHeight), a = img.naturalWidth * k, b = img.naturalHeight * k; c.drawImage(img, x + (w - a) / 2, y + (h - b) / 2, a, b); } else { c.fillStyle = '#d9d4c8'; c.fillRect(x, y, w, h); } c.restore(); };
  const texto = (t, x, y, px, color = '#17120c', peso = 700, lado = 'left') => { c.font = fuente(px, peso); c.fillStyle = color; c.textAlign = lado; c.fillText(t, x, y); };
  const vistas = {
    inicio() {
      texto('¿Qué hacemos hoy?', 60, 112, 66, '#17120c', 800);
      [['tacos', 'Deshebrada'], ['salmon', 'Salmón al vapor'], ['risotto', 'Risotto']].forEach(([f, t], i) => { const x = 60 + i * 333; foto(fotos[f], x, 165, 313, 300); texto(t, x + 4, 522, 38); });
      caja(60, 575, 980, 72, 36, '#17120c'); texto('Buscar una receta', 550, 624, 36, '#fff', 700, 'center');
    },
    paso(v) {
      const pasos = [['Echa 400 g de jitomate', 'y 2 dientes de ajo'], ['Tapa y muele', '10 segundos'], ['Cocina 12 minutos', 'a 100 °C']], i = v % 3;
      foto(fotos.guisado, 60, 60, 380, 580, 28); texto(`Paso ${i + 1} de 3`, 490, 130, 40, '#8a6a4a'); texto(pasos[i][0], 490, 262, 50, '#17120c', 800); texto(pasos[i][1], 490, 328, 50, '#17120c', 800);
      for (let k = 0; k < 3; k++) caja(490 + k * 188, 410, 172, 14, 7, k <= i ? '#d42e18' : '#e4ddd0'); caja(490, 520, 550, 110, 55, '#17120c'); texto('Listo, siguiente', 765, 591, 46, '#fff', 800, 'center');
    },
    peso(v) { texto('Báscula', 550, 130, 48, '#8a6a4a', 700, 'center'); texto(`${v} g`, 550, 420, 270, '#17120c', 800, 'center'); caja(150, 540, 800, 20, 10, '#e4ddd0'); caja(150, 540, 800 * v / 3000 * 3, 20, 10, '#d42e18'); texto('Pesa mientras vas echando', 550, 630, 42, '#17120c', 600, 'center'); },
  };
  return { tex, pinta(modo, valor = 0) { const k = modo + valor; if (k === ultimo) return; ultimo = k; c.clearRect(0, 0, W, H); caja(0, 0, W, H, 34, '#fffdf8'); vistas[modo](valor); tex.needsUpdate = true; }, olvida() { ultimo = ''; } };
}

export function montar({ canvas, marco, etiquetas, fotos = {}, quieto = false, guardar = false }) {
  const render = new T.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance', preserveDrawingBuffer: guardar });
  render.toneMapping = T.NeutralToneMapping; render.toneMappingExposure = 1.05; render.shadowMap.enabled = true; render.shadowMap.type = T.PCFSoftShadowMap;
  const escena = new T.Scene(); escena.environment = estudio(render);
  const camara = new T.PerspectiveCamera(26, 1, 0.5, 80);
  const { raiz, piezas, sitio, vista, gira, materiales } = armar(); escena.add(raiz);

  const cielo = new T.HemisphereLight(0xffffff, 0xffc02e, 0.9), sol = new T.DirectionalLight(0xffffff, 2.1), verde = new T.PointLight(0x19e07f, 1.6, 2.4, 1.6);
  sol.castShadow = true; sol.shadow.mapSize.set(1024, 1024); sol.shadow.bias = -0.0006; sol.shadow.normalBias = 0.025; Object.assign(sol.shadow.camera, { left: -4.6, right: 4.6, top: 4.6, bottom: -4.6, near: 1, far: 22 });
  verde.position.set(0, 1.0, 0.25); raiz.add(verde); escena.add(cielo, sol, sol.target);
  const suelo = new T.Mesh(new T.PlaneGeometry(16, 16), new T.ShadowMaterial({ opacity: 0.2 })); suelo.rotation.x = -Math.PI / 2; suelo.position.y = -0.05; suelo.receiveShadow = true;
  const mancha = new T.Mesh(new T.PlaneGeometry(4.6, 6.2), new T.MeshBasicMaterial({ transparent: true, depthWrite: false, map: lienzo(256, 256, (c) => { const g = c.createRadialGradient(128, 128, 20, 128, 128, 126); g.addColorStop(0, 'rgba(20,8,0,.72)'); g.addColorStop(0.55, 'rgba(20,8,0,.42)'); g.addColorStop(1, 'rgba(20,8,0,0)'); c.fillStyle = g; c.fillRect(0, 0, 256, 256); }) }));
  mancha.rotation.x = -Math.PI / 2; mancha.position.y = -0.045; raiz.add(mancha); escena.add(suelo);

  const pan = pantalla(fotos); vista.material.map = pan.tex; pan.pinta('inicio');

  const sueltos = INGREDIENTES.map(([hacer, etapa, pos, tam, giro], i) => { const o = hacer(), g = new T.Group(); g.add(o); o.rotation.set(...giro); g.position.set(...pos); escena.add(g); return { g, etapa, pos, tam, fase: i * 1.9 }; });
  const rueda = new T.Group(); escena.add(rueda);
  const girando = REMOLINO.map(([hacer, r, y, fase, tam]) => { const o = hacer(); o.scale.multiplyScalar(tam); rueda.add(o); return { o, r, y, fase }; });

  const marcas = etiquetas ? ETIQUETAS.map(([pieza, texto, x, y]) => { const e = document.createElement('span'); e.textContent = texto; e.className = x < 0 ? 'izq' : 'der'; etiquetas.append(e); return { e, pieza, x, y }; }) : [];

  let ancho = 1, alto = 1, corre = 0, baja = 0, escala = 1, meta = 0, s = 0, giro = 0, vel = 0, tomado = false, vivo = false, reloj = 0, antes = 0, lentos = 0, cuadros = 0;
  const color = new T.Color(), v = new T.Vector3(), lista = COLORES.map((c) => new T.Color(c));

  function medir() {
    const r = marco.getBoundingClientRect(); ancho = Math.max(1, r.width); alto = Math.max(1, r.height); const ancha = matchMedia('(min-width: 900px)').matches;
    corre = ancha ? 0.2 : 0; baja = ancha ? 68 : 0; // en pantallas anchas el encabezado tapa los primeros 68 px
    render.setPixelRatio(Math.min(devicePixelRatio || 1, ancha ? 1.75 : 2) * escala); render.setSize(ancho, alto, false);
    camara.aspect = ancho / alto; if (corre) camara.setViewOffset(ancho, alto, -ancho * corre, -baja / 2, ancho, alto); else camara.clearViewOffset(); camara.updateProjectionMatrix(); dibuja(0);
  }

  function acomoda(t) {
    const i = Math.min(ETAPAS.length - 2, Math.max(0, Math.floor(s))), f = clamp(s - i, 0, 1), A = ETAPAS[i], B = ETAPAS[i + 1];
    const paso = (retraso = 0) => smootherstep(f, 0.14 + retraso, 0.74 + retraso);
    PIEZAS.forEach((n, k) => {
      const a = A.piezas[n] || nada, b = B.piezas[n] || nada, q = paso(k * 0.012), o = piezas[n], { y, z } = sitio[n], flota = quieto ? 0 : Math.sin(t * 0.9 + k * 0.8) * 0.022, m = (j) => lerp(a[j], b[j], q), ladoQ = ESCONDIDAS[n] ? (Math.abs(b[0]) > Math.abs(a[0]) ? q ** 5 : 1 - (1 - q) ** 5) : q, suelta = Math.min(1, Math.abs(m(1)) * 2);
      o.position.set(lerp(a[0], b[0], ladoQ), y + m(1) + flota * suelta, z + m(2)); o.rotation.set(m(3), m(4), m(5)); const e = ESCONDIDAS[n]; o.visible = Math.abs(m(1)) < LEJOS - 0.4 && (!e || (s > e[0] && s < e[1]));
    });
    const c = A.camara.map((x, j) => lerp(x, B.camara[j], paso())), util = corre ? 0.56 : 1, cabe = Math.max(1, 0.86 / (camara.aspect * util)) * alto / (alto - baja), d = c[2] * cabe;
    const az = c[0] * RAD, el = c[1] * RAD; v.set(c[3], c[4], c[5]);
    camara.position.set(v.x + Math.sin(az) * Math.cos(el) * d, v.y + Math.sin(el) * d, v.z + Math.cos(az) * Math.cos(el) * d); camara.lookAt(v);
    sol.target.position.copy(v); sol.position.set(v.x - 3.6, v.y + 7.5, v.z + 5.5);
    raiz.rotation.y = giro + (quieto ? 0 : Math.sin(t * 0.45) * 0.045);

    color.copy(lista[i]).lerp(lista[i + 1], smootherstep(f, 0.3, 0.7)); cielo.groundColor.copy(color);
    const peso = (e) => smootherstep(1 - Math.abs(s - e) * 1.75, 0.2, 0.85);
    for (const x of sueltos) { const w = peso(x.etapa); x.g.visible = w > 0.12; if (x.g.visible) { const k = quieto ? 0 : t; x.g.scale.setScalar(x.tam * w); x.g.position.set(x.pos[0] * lerp(1.5, 1, w), x.pos[1] + Math.sin(k * 0.8 + x.fase) * 0.06, x.pos[2]); x.g.rotation.set(Math.sin(k * 0.3 + x.fase) * 0.22, k * 0.22 + x.fase, 0); } }
    const w3 = peso(3); rueda.visible = w3 > 0.12; rueda.position.set(0, sitio.cuchillas.y + 2.95, sitio.cuchillas.z); rueda.scale.setScalar(Math.max(w3, 0.001)); gira.rotation.y = quieto ? 0.6 : -t * 5.5;
    if (rueda.visible) for (const x of girando) { const a = x.fase - (quieto ? 0 : t * 0.75); x.o.position.set(Math.cos(a) * x.r, x.y + Math.sin(a * 2 + x.fase) * 0.08, Math.sin(a) * x.r); x.o.rotation.y = -a * 1.6; x.o.rotation.x = a * 0.5; }
    materiales.luz.color.setRGB(0.06, 0.88, 0.5).multiplyScalar(quieto ? 1 : 0.85 + Math.sin(t * 2) * 0.15);

    if (s > 4.5 && s < 5.6) pan.pinta('peso', quieto ? 412 : Math.round(clamp((s - 4.55) * 2.4, 0, 1) * 41.2) * 10); else if (s > 3.4 && s <= 4.5) pan.pinta('paso', quieto ? 0 : Math.floor(t / 2.6) % 3); else pan.pinta('inicio');
  }

  function rotula() {
    const w = smootherstep(1 - Math.abs(s - 6) * 3, 0, 0.7); if (!etiquetas) return; etiquetas.style.opacity = w; etiquetas.style.visibility = w > 0.02 ? 'visible' : 'hidden'; if (w <= 0.02) return;
    raiz.updateMatrixWorld();
    for (const m of marcas) { v.set(m.x, m.y, 0).applyMatrix4(piezas[m.pieza].matrixWorld).project(camara); m.e.style.transform = `translate(${((v.x + 1) / 2 * ancho).toFixed(1)}px, ${((1 - v.y) / 2 * alto).toFixed(1)}px)`; }
  }

  function dibuja(dt) {
    reloj += dt; s = quieto ? meta : lerp(s, meta, 1 - Math.exp(-dt * 7.5)); if (Math.abs(s - meta) < 0.0004) s = meta;
    if (!tomado) { giro += vel * dt; vel *= Math.exp(-dt * 3); giro = Math.atan2(Math.sin(giro), Math.cos(giro)) * Math.exp(-dt * (Math.abs(s - meta) > 0.01 ? 4 : 0.25)); }
    acomoda(reloj); render.render(escena, camara); rotula();
  }
  function cuadro(ahora) {
    const dt = Math.min(0.1, (ahora - antes) / 1000 || 0.016); antes = ahora; dibuja(dt);
    // Si el teléfono va lento, bajamos resolución antes que fluidez.
    cuadros++; if (dt > 0.03) lentos++; if (cuadros === 50) { if (lentos > 25 && escala > 0.7) { escala *= 0.8; medir(); } cuadros = lentos = 0; }
  }
  const api = {
    ir(x) { meta = clamp(x, 0, ETAPAS.length - 1); if (quieto && vivo) dibuja(0); }, salta(x) { meta = s = clamp(x, 0, ETAPAS.length - 1); dibuja(0); },
    corre(si) { if (si === vivo) return; vivo = si; antes = performance.now(); render.setAnimationLoop(si && !quieto ? cuadro : null); if (si) dibuja(0); },
    fotosListas() { pan.olvida(); dibuja(0); }, medir, get datos() { return { triangulos: render.info.render.triangles, llamadas: render.info.render.calls, escala }; },
  };
  let x0 = 0, t0 = 0;
  marco.addEventListener('pointerdown', (e) => { if (e.target.closest('a,button')) return; tomado = true; x0 = e.clientX; t0 = e.timeStamp; vel = 0; });
  addEventListener('pointermove', (e) => { if (!tomado) return; const d = (e.clientX - x0) * 0.008; giro += d; vel = d / Math.max(0.008, (e.timeStamp - t0) / 1000); vel = clamp(vel, -5, 5); x0 = e.clientX; t0 = e.timeStamp; if (quieto) dibuja(0); });
  for (const f of ['pointerup', 'pointercancel']) addEventListener(f, () => { tomado = false; });
  new ResizeObserver(medir).observe(marco); medir(); return api;
}
export { COLORES };
