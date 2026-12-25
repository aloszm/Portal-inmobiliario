// La TM7 modelada con geometría propia (no usa fotos ni archivos 3D de la marca).
// Escala: 1 unidad = 10 cm. El frente es +z. Medidas reales: 25.3 cm de ancho, 40.5 de fondo, 33.6 de alto.
import * as T from '../vendor/three.js';

const { PI, cos, sin, abs, sign, min, max } = Math;
const EJE = -0.75; // z del eje del vaso

export function materiales() {
  const cepillado = lienzo(256, 256, (c) => {
    c.fillStyle = '#8a8a8a'; c.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 900; i++) { const v = 95 + Math.random() * 90; c.fillStyle = `rgba(${v},${v},${v},.35)`; c.fillRect(Math.random() * 256, 0, 0.6 + Math.random(), 256); }
  });
  cepillado.wrapS = cepillado.wrapT = T.RepeatWrapping;
  return {
    negro: new T.MeshPhysicalMaterial({ color: 0x17181a, roughness: 0.42, clearcoat: 0.35, clearcoatRoughness: 0.35 }),
    mate: new T.MeshStandardMaterial({ color: 0x141516, roughness: 0.62 }),
    matePiel: new T.MeshStandardMaterial({ color: 0x1b1c1e, roughness: 0.5, side: T.DoubleSide }),
    vidrio: new T.MeshPhysicalMaterial({ color: 0x050506, roughness: 0.08, clearcoat: 1, clearcoatRoughness: 0.04 }),
    acero: new T.MeshStandardMaterial({ color: 0xd9dbde, metalness: 1, roughness: 0.24, side: T.DoubleSide }),
    filo: new T.MeshStandardMaterial({ color: 0xeceef0, metalness: 1, roughness: 0.14, side: T.DoubleSide }),
    asa: new T.MeshStandardMaterial({ color: 0xd4d4d3, metalness: 1, roughness: 0.42, roughnessMap: cepillado }),
    luz: new T.MeshBasicMaterial({ color: 0x19e07f, toneMapped: false }),
  };
}

export function lienzo(w, h, pinta) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; pinta(c.getContext('2d'), c);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t;
}

const malla = (g, m, x = 0, y = 0, z = 0) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; return o; };
const grupo = (...hijos) => { const g = new T.Group(); g.add(...hijos); return g; };
const torno = (pts, n = 96) => new T.LatheGeometry(pts.map(([r, y]) => new T.Vector2(r, y)), n);
const suave = (g, grados = 35) => T.toCreasedNormals(g, grados * PI / 180);

// Une anillos con forma de "cuadrado redondeado" (e=2 es un óvalo; e=5, casi un rectángulo).
function anillos(lista, { n = 120, abajo = false, arriba = false, onda = null } = {}) {
  const p = [], idx = [];
  for (const { y, x, z = x, e = 2 } of lista) for (let i = 0; i < n; i++) {
    const a = i / n * PI * 2, c = cos(a), s = sin(a), k = 1 + (onda ? onda(a, y) : 0);
    p.push(sign(c) * abs(c) ** (2 / e) * x * k, y, sign(s) * abs(s) ** (2 / e) * z * k);
  }
  for (let j = 0; j < lista.length - 1; j++) for (let i = 0; i < n; i++) {
    const a = j * n + i, b = j * n + (i + 1) % n; idx.push(a, a + n, b, b, a + n, b + n);
  }
  const tapa = (j, sube) => { const c = p.length / 3; p.push(0, lista[j].y, 0); for (let i = 0; i < n; i++) { const a = j * n + i, b = j * n + (i + 1) % n; sube ? idx.push(c, b, a) : idx.push(c, a, b); } };
  if (abajo) tapa(0, false); if (arriba) tapa(lista.length - 1, true);
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(p), 3)); g.setIndex(idx);
  g.computeVertexNormals(); return g;
}

function rectangulo(w, h, r) {
  const s = new T.Shape(), x = w / 2, y = h / 2;
  s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.absarc(x - r, -y + r, r, -PI / 2, 0); s.lineTo(x, y - r); s.absarc(x - r, y - r, r, 0, PI / 2);
  s.lineTo(-x + r, y); s.absarc(-x + r, y - r, r, PI / 2, PI); s.lineTo(-x, -y + r); s.absarc(-x + r, -y + r, r, PI, PI * 1.5); return s;
}
// Extruye una silueta vista desde arriba (x, z) y la deja parada en y=0. `techo(z)` inclina la cara de arriba.
function losa(forma, alto, bisel, techo) {
  const g = new T.ExtrudeGeometry(forma, { depth: alto - bisel * 2, bevelSize: bisel, bevelThickness: bisel, bevelOffset: -bisel, bevelSegments: 5, curveSegments: 40 });
  g.rotateX(PI / 2); g.translate(0, alto - bisel, 0);
  if (techo) { const p = g.attributes.position; for (let i = 0; i < p.count; i++) if (p.getY(i) > alto / 2) p.setY(i, p.getY(i) - alto + techo(p.getZ(i))); }
  return suave(g);
}

// ---------- Base: motor, báscula y pantalla ----------
function base(m) {
  const g = new T.Group(), R = 1.24, ALTO = 0.84;
  const atras = new T.Shape(); atras.moveTo(-R, 0.46); atras.lineTo(-R, EJE); atras.absarc(0, EJE, R, PI, PI * 2); atras.lineTo(R, 0.46); atras.lineTo(-R, 0.46);
  g.add(malla(losa(atras, ALTO, 0.13), m.negro));
  const a = 0.3, b = 2.02, r = 0.3, frente = new T.Shape();
  frente.moveTo(-R, a); frente.lineTo(R, a); frente.lineTo(R, b - r); frente.absarc(R - r, b - r, r, 0, PI / 2); frente.lineTo(-R + r, b); frente.absarc(-R + r, b - r, r, PI / 2, PI); frente.lineTo(-R, a);
  g.add(malla(losa(frente, 0.8, 0.07, (z) => 0.8 - (z - a) / (b - a) * 0.5), m.negro));

  // Pantalla inclinada
  const inclina = Math.atan(0.5 / (b - a)), tableta = new T.Group();
  const marco = new T.ExtrudeGeometry(rectangulo(2.53, 1.72, 0.17), { depth: 0.05, bevelSize: 0.03, bevelThickness: 0.025, bevelOffset: -0.03, bevelSegments: 4, curveSegments: 16 });
  tableta.add(malla(suave(marco, 25), m.vidrio));
  const vista = malla(new T.PlaneGeometry(2.2, 1.4), new T.MeshBasicMaterial({ toneMapped: false }), 0, 0.01, 0.0785); vista.castShadow = false;
  tableta.add(vista); tableta.position.set(0, 0.58, 1.17); tableta.rotation.x = -PI / 2 + inclina; g.add(tableta);

  // Botón metálico del frente
  const t = new T.Shape(); t.moveTo(-0.17, 0.055); t.lineTo(0.17, 0.055); t.lineTo(0.13, -0.045); t.lineTo(-0.13, -0.045);
  g.add(malla(new T.ExtrudeGeometry(t, { depth: 0.03, bevelSize: 0.008, bevelThickness: 0.008 }), m.asa, 0, 0.17, b - 0.01));

  // Asiento del vaso con su aro de luz y el conector
  g.add(malla(torno([[0.78, ALTO - 0.02], [0.75, ALTO + 0.045], [0.66, ALTO + 0.06], [0.64, ALTO + 0.13], [0.6, ALTO + 0.15], [0.4, ALTO + 0.13], [0.36, ALTO + 0.05], [0, ALTO + 0.05]]), m.mate, 0, 0, EJE));
  const aro = malla(new T.TorusGeometry(0.655, 0.014, 10, 120), m.luz, 0, ALTO + 0.085, EJE); aro.rotation.x = PI / 2; aro.castShadow = false; g.add(aro);
  g.add(malla(torno([[0.22, ALTO], [0.21, ALTO + 0.2], [0.17, ALTO + 0.235], [0.08, ALTO + 0.235], [0.07, ALTO + 0.19], [0, ALTO + 0.19]], 40), m.negro, 0, 0, EJE));
  for (let i = 0; i < 6; i++) { const q = i / 6 * PI * 2; g.add(malla(new T.CylinderGeometry(0.014, 0.014, 0.07, 10), m.acero, cos(q) * 0.29, ALTO + 0.08, EJE + sin(q) * 0.29)); }

  // Costillas de ventilación alrededor
  const n = 46, ribs = new T.InstancedMesh(new T.BoxGeometry(0.26, 0.022, 0.018), m.mate, n), o = new T.Object3D();
  for (let i = 0; i < n; i++) { const q = PI * 0.93 + i / (n - 1) * PI * 1.14; o.position.set(cos(q) * 0.96, ALTO + 0.002, EJE + sin(q) * 0.96); o.rotation.set(0, -q, 0); o.updateMatrix(); ribs.setMatrixAt(i, o.matrix); }
  g.add(ribs);
  for (const [x, z] of [[-0.95, 1.6], [0.95, 1.6], [-0.7, -1.4], [0.7, -1.4]]) g.add(malla(new T.CylinderGeometry(0.13, 0.13, 0.06, 24), m.mate, x, -0.02, z));
  g.userData.vista = vista; return g;
}

// ---------- Vaso ----------
function vaso(m) {
  const g = new T.Group();
  const perfil = [[0, 0.68], [0.03, 0.73], [0.1, 0.765], [0.5, 0.84], [0.95, 0.905], [1.4, 0.955], [1.75, 0.98], [1.96, 0.985]];
  const costilla = (a) => { const d = abs(Math.atan2(sin(a - PI / 2), cos(a - PI / 2))); const lisa = min(max((d - 0.2) / 0.06, 0), 1); return lisa * 0.0085 * cos(a * 112); };
  g.add(malla(anillos(perfil.map(([y, x]) => ({ y, x })), { n: 112 * 5, abajo: true, onda: (a, y) => y > 0.05 ? costilla(a) : 0 }), m.negro));
  g.add(malla(torno([[0.985, 1.95], [1.0, 1.98], [0.99, 2.02], [0.95, 2.035], [0.9, 2.02]]), m.negro));
  g.add(malla(torno([[0.9, 2.02], [0.885, 1.9], [0.86, 1.2], [0.8, 0.55], [0.72, 0.3], [0.56, 0.2], [0.17, 0.17]]), m.acero));
  for (const y of [0.75, 1.1, 1.45]) { const l = malla(new T.TorusGeometry(0.815 + (y - 0.75) * 0.07, 0.006, 6, 90), m.acero, 0, y, 0); l.rotation.x = PI / 2; g.add(l); }

  // Asa: una cinta de metal que sale de arriba, se abre y regresa abajo
  const curva = new T.CatmullRomCurve3([[2.04, 0.96], [2.0, 1.16], [1.82, 1.36], [1.45, 1.43], [1.05, 1.36], [0.7, 1.2], [0.46, 1.0], [0.36, 0.84]].map(([y, z]) => new T.Vector3(0, y, z)));
  g.add(malla(cinta(curva, 0.34, 0.095), m.asa));
  g.add(malla(cinta(new T.CatmullRomCurve3([[0.62, 1.13], [0.47, 0.99], [0.34, 0.8]].map(([y, z]) => new T.Vector3(0, y, z))), 0.37, 0.13), m.negro));
  // Perilla que libera las cuchillas
  const perilla = malla(torno([[0, 0], [0.09, 0], [0.1, 0.02], [0.1, 0.05], [0.06, 0.07], [0.05, 0.16]], 32), m.asa, -0.98, 0.42, 0.06); perilla.rotation.z = -PI / 2; g.add(perilla);
  return g;
}
function cinta(curva, ancho, grueso, n = 60) {
  const p = [], uv = [], idx = [], corte = rectangulo(ancho, grueso, grueso * 0.42).getPoints(8), k = corte.length;
  for (let j = 0; j <= n; j++) {
    const c = curva.getPointAt(j / n), t = curva.getTangentAt(j / n), ny = t.z, nz = -t.y; // normal en el plano y-z
    corte.forEach((q, i) => { p.push(q.x, c.y + ny * q.y, c.z + nz * q.y); uv.push(q.x * 2, j / n * 2); });
  }
  for (let j = 0; j < n; j++) for (let i = 0; i < k; i++) { const a = j * k + i, b = j * k + (i + 1) % k; idx.push(a, b, a + k, b, b + k, a + k); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(p), 3)); g.setAttribute('uv', new T.BufferAttribute(new Float32Array(uv), 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
}

// ---------- Tapa y cubilete ----------
function tapa(m) {
  const g = new T.Group();
  g.add(malla(torno([[0.86, -0.12], [0.89, 0], [1.03, 0], [1.045, 0.03], [1.03, 0.2], [0.99, 0.235], [0.62, 0.33], [0.5, 0.335], [0.47, 0.3], [0.3, 0.29], [0.29, 0.05]]), m.negro));
  const seguro = malla(new T.SphereGeometry(0.2, 40, 24), m.negro, 0, 0.12, 1.02); seguro.scale.set(1.08, 0.95, 0.62); g.add(seguro);
  return g;
}
function cubilete(m) {
  return grupo(malla(torno([[0, 0.12], [0.44, 0.12], [0.48, 0.1], [0.485, 0.05], [0.46, 0.02], [0.27, 0], [0.25, -0.3], [0, -0.31]], 72), m.negro));
}

// ---------- Cuchillas ----------
function cuchillas(m) {
  const g = new T.Group(), gira = new T.Group();
  g.add(malla(torno([[0, -0.2], [0.2, -0.2], [0.23, -0.16], [0.23, -0.05], [0.3, -0.03], [0.34, 0], [0.34, 0.03], [0.16, 0.06], [0.12, 0.1], [0.12, 0.16], [0, 0.16]], 56), m.acero));
  g.add(malla(torno([[0.232, -0.17], [0.245, -0.17], [0.245, -0.06], [0.232, -0.06]], 48), m.mate));
  gira.add(malla(torno([[0.12, 0.16], [0.13, 0.18], [0.13, 0.3], [0.1, 0.35], [0, 0.36]], 40), m.filo));
  const h = new T.Shape(); h.moveTo(0.06, -0.085); h.bezierCurveTo(0.3, -0.13, 0.5, -0.1, 0.66, 0.05); h.bezierCurveTo(0.6, 0.1, 0.52, 0.1, 0.42, 0.075); h.bezierCurveTo(0.28, 0.05, 0.18, 0.09, 0.06, 0.085);
  const hoja = suave(new T.ExtrudeGeometry(h, { depth: 0.008, bevelSize: 0.012, bevelThickness: 0.007, bevelSegments: 2, curveSegments: 24 }).rotateX(-PI / 2), 25);
  [[0, 0.42, 0.27], [PI, 0.42, 0.27], [PI / 2, -0.13, 0.21], [PI * 1.5, -0.13, 0.21]].forEach(([giro, sube, y]) => {
    const brazo = new T.Group(), o = malla(hoja, m.filo); o.rotation.set(0.14, 0, sube); brazo.add(o); brazo.position.y = y; brazo.rotation.y = giro; gira.add(brazo);
  });
  g.add(gira); g.userData.gira = gira; return g;
}

// ---------- Cestillo y mariposa ----------
function cestillo(m) {
  const hoyos = lienzo(1024, 256, (c) => { c.fillStyle = '#fff'; c.fillRect(0, 0, 1024, 256); c.fillStyle = '#000'; for (let y = 34; y < 240; y += 26) for (let x = 0; x < 1024; x += 26) { c.beginPath(); c.roundRect(x + (y / 26 % 2 | 0) * 13 + 6, y, 12, 14, 6); c.fill(); } });
  const pared = new T.MeshStandardMaterial({ color: 0x202224, roughness: 0.5, side: T.DoubleSide, alphaMap: hoyos, alphaTest: 0.5 });
  const g = grupo(malla(torno([[0.62, 0], [0.76, 1.0]], 120), pared), malla(torno([[0.76, 0.98], [0.79, 0.99], [0.8, 1.04], [0.77, 1.05], [0.74, 1.0]]), m.negro), malla(torno([[0, 0], [0.58, 0], [0.63, 0.03], [0.62, 0.06], [0, 0.05]]), m.matePiel));
  return g;
}
function mariposa(m) {
  const g = new T.Group(); g.add(malla(torno([[0.13, 0], [0.12, 0.62], [0.09, 0.66], [0, 0.67]], 32), m.mate));
  const s = new T.Shape(); s.moveTo(0.08, 0.05); s.bezierCurveTo(0.5, -0.02, 0.74, 0.1, 0.66, 0.34); s.bezierCurveTo(0.6, 0.56, 0.36, 0.64, 0.08, 0.6);
  const v = new T.Path(); v.moveTo(0.14, 0.14); v.bezierCurveTo(0.44, 0.08, 0.6, 0.16, 0.55, 0.32); v.bezierCurveTo(0.5, 0.46, 0.34, 0.52, 0.14, 0.5); s.holes.push(v);
  const ala = suave(new T.ExtrudeGeometry(s, { depth: 0.03, bevelSize: 0.014, bevelThickness: 0.014, bevelSegments: 3, curveSegments: 24 }).translate(0, 0, -0.015), 30);
  for (const a of [0, PI]) { const o = malla(ala, m.mate); o.rotation.y = a; g.add(o); }
  return g;
}

// ---------- Varoma: recipiente, charola con comida y tapa ----------
const BORDE = (y, w, d) => [{ y, x: w, z: d, e: 4.4 }, { y: y + 0.005, x: w + 0.1, z: d + 0.1, e: 4.4 }, { y: y + 0.02, x: w + 0.125, z: d + 0.125, e: 4.4 }, { y: y + 0.055, x: w + 0.125, z: d + 0.125, e: 4.4 }, { y: y + 0.075, x: w + 0.1, z: d + 0.1, e: 4.4 }, { y: y + 0.08, x: w - 0.03, z: d - 0.03, e: 4.4 }];
function varoma(m) {
  const W = 1.56, D = 1.08;
  const hondo = grupo(
    malla(anillos([{ y: 0, x: 0.5, e: 2 }, { y: 0.02, x: 0.6, e: 2 }, { y: 0.1, x: 0.82, z: 0.74, e: 2.2 }, { y: 0.28, x: 1.14, z: 0.9, e: 2.7 }, { y: 0.55, x: 1.38, z: 0.99, e: 3.4 }, { y: 0.85, x: 1.5, z: 1.05, e: 4 }, { y: 1.02, x: W, z: D, e: 4.4 }, ...BORDE(1.02, W, D)]), m.matePiel),
    malla(torno([[0.5, -0.06], [0.54, -0.05], [0.54, 0.03], [0.4, 0.04], [0.4, -0.05]]), m.mate));
  const ranuras = lienzo(1024, 720, (c) => { c.fillStyle = '#fff'; c.fillRect(0, 0, 1024, 720); c.fillStyle = '#000'; for (let y = 60; y < 660; y += 46) for (let x = 70; x < 940; x += 76) { c.beginPath(); c.roundRect(x + (Math.round((y - 60) / 46) % 2) * 38, y, 46, 13, 6); c.fill(); } });
  const piso = malla(new T.PlaneGeometry(2 * W * 0.95, 2 * D * 0.95), new T.MeshStandardMaterial({ color: 0x232527, roughness: 0.5, side: T.DoubleSide, alphaMap: ranuras, alphaTest: 0.5 }), 0, -0.13, 0); piso.rotation.x = -PI / 2;
  const charola = grupo(malla(anillos([{ y: -0.15, x: W * 0.93, z: D * 0.92, e: 4.6 }, { y: -0.12, x: W * 0.955, z: D * 0.94, e: 4.5 }, { y: 0, x: W, z: D, e: 4.4 }, ...BORDE(0, W, D)]), m.matePiel), piso);
  const comida = cena(); comida.position.y = -0.11; charola.add(comida);
  const cupula = grupo(malla(anillos([...BORDE(0, W, D), { y: 0.1, x: W * 0.97, z: D * 0.95, e: 4.2 }, { y: 0.2, x: W * 0.9, z: D * 0.86, e: 3.8 }, { y: 0.29, x: W * 0.72, z: D * 0.68, e: 3.2 }, { y: 0.34, x: W * 0.45, z: D * 0.42, e: 2.6 }, { y: 0.355, x: 0.12, z: 0.1, e: 2 }], { arriba: true }), m.negro));
  return { hondo, charola, cupula };
}
function cena() {
  const g = new T.Group();
  const salmon = new T.MeshPhysicalMaterial({ color: 0xff7a4d, roughness: 0.45, clearcoat: 0.5, clearcoatRoughness: 0.3, map: lienzo(256, 128, (c) => { c.fillStyle = '#ff9c78'; c.fillRect(0, 0, 256, 128); c.strokeStyle = '#ffd9c8'; c.lineWidth = 4; for (let x = -60; x < 300; x += 26) { c.beginPath(); c.moveTo(x, 0); c.quadraticCurveTo(x + 40, 64, x, 128); c.stroke(); } }) });
  for (const [x, z, r] of [[-0.62, 0.34, 0.12], [-0.55, -0.4, -0.1]]) {
    const o = malla(anillos([{ y: 0, x: 0.52, z: 0.23, e: 3 }, { y: 0.1, x: 0.56, z: 0.26, e: 3 }, { y: 0.2, x: 0.5, z: 0.2, e: 2.8 }, { y: 0.24, x: 0.3, z: 0.09, e: 2.4 }], { n: 60, arriba: true }), salmon, x, 0, z); o.rotation.y = r;
    const p = o.geometry.attributes.position, uv = new Float32Array(p.count * 2); for (let i = 0; i < p.count; i++) { uv[i * 2] = p.getX(i) + 0.5; uv[i * 2 + 1] = p.getZ(i) * 2 + 0.5; } o.geometry.setAttribute('uv', new T.BufferAttribute(uv, 2)); g.add(o);
  }
  for (const [x, z, s] of [[0.42, -0.5, 1], [0.95, -0.42, 1.15], [0.68, -0.05, 0.9]]) { const b = brocoli(); b.position.set(x, 0.02, z); b.scale.setScalar(s); g.add(b); }
  const z = zanahoria(); for (const [x, y, w, a] of [[0.42, 0.04, 0.45, 0.2], [0.72, 0.05, 0.55, -0.3], [1.02, 0.04, 0.34, 0.1], [0.62, 0.13, 0.44, 0.5], [0.92, 0.14, 0.6, -0.4], [1.2, 0.05, 0.62, 0.3], [0.3, 0.05, 0.72, 0.1]]) { const o = z.clone(); o.position.set(x, y, w); o.rotation.set(a, 0, a * 0.8); g.add(o); }
  for (let i = 0; i < 3; i++) { const l = limon(); l.scale.setScalar(0.62); l.position.set(-0.92 + i * 0.34, 0.27, i % 2 ? -0.4 : 0.34); l.rotation.x = -0.1; g.add(l); }
  return g;
}

// ---------- Ingredientes ----------
const pinta = (color, roughness = 0.35, extra = {}) => new T.MeshPhysicalMaterial({ color, roughness, clearcoat: 0.6, clearcoatRoughness: 0.2, ...extra });
const bola = (r, m, aplasta = 1, n = 48) => { const o = malla(new T.SphereGeometry(r, n, n / 2 | 0), m); o.scale.y = aplasta; return o; };
function rabito(color, puntas = 5, largo = 0.17) {
  const g = new T.Group(), m = new T.MeshStandardMaterial({ color, roughness: 0.7, side: T.DoubleSide });
  for (let i = 0; i < puntas; i++) { const h = malla(new T.ConeGeometry(0.035, largo, 6), m); h.scale.z = 0.35; h.position.set(0, 0.01, largo / 2.2); h.rotation.x = PI / 2 + 0.25; const b = grupo(h); b.rotation.y = i / puntas * PI * 2; g.add(b); }
  g.add(malla(new T.CylinderGeometry(0.018, 0.026, 0.1, 8), m, 0, 0.05, 0)); return g;
}
export function jitomate() {
  const g0 = new T.SphereGeometry(0.34, 64, 40), p = g0.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(z, x), r = Math.hypot(x, z), k = 1 + 0.035 * cos(a * 5) * (r / 0.34); p.setXYZ(i, x * k, y * 0.86 - (y > 0 ? 0.09 * (1 - r / 0.34) ** 2 : 0), z * k); }
  g0.computeVertexNormals(); const g = grupo(malla(g0, pinta(0xd7230f, 0.22))), c = rabito(0x3f7a24); c.position.y = 0.215; g.add(c); return g;
}
export function tomatillo() {
  const g = grupo(bola(0.27, pinta(0x8fbf2f, 0.25), 0.9)), cascara = new T.MeshStandardMaterial({ color: 0xc3b96a, roughness: 0.9, side: T.DoubleSide });
  for (let i = 0; i < 6; i++) { const s = new T.SphereGeometry(0.295, 10, 14, i / 6 * PI * 2, 0.98, 0.02, 1.2 + (i % 2) * 0.32), o = malla(s, cascara); o.scale.set(1.04, 1.02, 1.04); g.add(o); }
  g.add(malla(new T.CylinderGeometry(0.015, 0.03, 0.14, 8), cascara, 0, 0.34, 0)); return g;
}
export function chile() {
  const pts = [[0, 0, 0], [0.16, -0.04, 0.02], [0.36, -0.05, 0.05], [0.58, 0.01, 0.07], [0.74, 0.12, 0.05]].map((q) => new T.Vector3(...q)), curva = new T.CatmullRomCurve3(pts), n = 48, k = 20;
  const t = new T.TubeGeometry(curva, n, 1, k), p = t.attributes.position, c = new T.Vector3(), v = new T.Vector3();
  for (let j = 0; j <= n; j++) { const u = j / n, r = 0.095 * (1 - u ** 3.2) ** 0.7 * (0.75 + 0.25 * sin(min(u * 5, 1) * PI / 2)) + 0.002; curva.getPointAt(u, c); for (let i = 0; i <= k; i++) { const q = j * (k + 1) + i; v.fromBufferAttribute(p, q).sub(c).multiplyScalar(r).add(c); p.setXYZ(q, v.x, v.y, v.z); } }
  t.computeVertexNormals(); const g = grupo(malla(t, pinta(0x2f7d1f, 0.2))), v2 = new T.MeshStandardMaterial({ color: 0x6d8f3a, roughness: 0.6 });
  const cola = malla(new T.CylinderGeometry(0.02, 0.05, 0.2, 10), v2, -0.09, 0.02, 0); cola.rotation.z = PI / 2.2; g.add(cola); return g;
}
export function limon() {
  const cara = lienzo(256, 256, (c) => { c.fillStyle = '#6fa21e'; c.fillRect(0, 0, 256, 256); c.fillStyle = '#f2f6d8'; c.beginPath(); c.arc(128, 128, 118, 0, 7); c.fill(); for (let i = 0; i < 9; i++) { c.save(); c.translate(128, 128); c.rotate(i / 9 * PI * 2); c.fillStyle = i % 2 ? '#c3dc5a' : '#b7d44b'; c.beginPath(); c.moveTo(0, -10); c.quadraticCurveTo(-34, -66, -30, -100); c.quadraticCurveTo(0, -112, 30, -100); c.quadraticCurveTo(34, -66, 0, -10); c.fill(); c.restore(); } });
  const g = grupo(malla(new T.SphereGeometry(0.27, 40, 20, 0, PI * 2, PI / 2, PI / 2), pinta(0x5f9a1c, 0.35))); const d = malla(new T.CircleGeometry(0.27, 48), pinta(0xffffff, 0.3, { map: cara })); d.rotation.x = -PI / 2; g.add(d);
  g.scale.set(1, 0.55, 1); return g;
}
export function zanahoria() {
  const cara = lienzo(128, 128, (c) => { c.fillStyle = '#f06a00'; c.fillRect(0, 0, 128, 128); c.fillStyle = '#ff9522'; c.beginPath(); c.arc(64, 64, 26, 0, 7); c.fill(); c.strokeStyle = '#ff8a14'; for (let i = 0; i < 16; i++) { c.beginPath(); c.moveTo(64 + cos(i / 8 * PI) * 28, 64 + sin(i / 8 * PI) * 28); c.lineTo(64 + cos(i / 8 * PI) * 56, 64 + sin(i / 8 * PI) * 56); c.stroke(); } });
  const lado = pinta(0xe85c00, 0.45), plano = pinta(0xffffff, 0.35, { map: cara }); return malla(new T.CylinderGeometry(0.17, 0.165, 0.07, 40), [lado, plano, plano]);
}
export function ajo() {
  const m = pinta(0xf5efe2, 0.5), g = new T.Group(); for (let i = 0; i < 7; i++) { const o = bola(0.13, m, 1.35, 28), a = i / 7 * PI * 2; o.position.set(cos(a) * 0.1, 0, sin(a) * 0.1); g.add(o); }
  g.add(malla(torno([[0.1, 0.1], [0.05, 0.2], [0.035, 0.34], [0, 0.35]], 20), m)); return g;
}
export function rabano() {
  const p = torno([[0, -0.56], [0.012, -0.45], [0.03, -0.34], [0.12, -0.27], [0.23, -0.16], [0.27, 0], [0.24, 0.14], [0.13, 0.23], [0, 0.25]], 48), n = p.attributes.position.count, col = new Float32Array(n * 3), a = new T.Color(0xffffff), b = new T.Color(0xd2124f), c = new T.Color();
  for (let i = 0; i < n; i++) { c.copy(a).lerp(b, T.MathUtils.smoothstep(p.attributes.position.getY(i), -0.34, -0.12)); c.toArray(col, i * 3); } p.setAttribute('color', new T.BufferAttribute(col, 3)); p.computeVertexNormals();
  const g = grupo(malla(p, pinta(0xffffff, 0.28, { vertexColors: true }))), h = new T.MeshStandardMaterial({ color: 0x4d9a2c, roughness: 0.6, side: T.DoubleSide });
  for (let i = 0; i < 4; i++) { const o = bola(0.12, h, 1, 20); o.scale.set(0.8, 2.1, 0.18); o.position.set(cos(i * 1.7) * 0.09, 0.48, sin(i * 1.7) * 0.09); o.rotation.set(sin(i * 1.7) * 0.4, i * 1.7, -cos(i * 1.7) * 0.4); g.add(o); } return g;
}
export function elote() {
  const filas = 16, cols = 30, g = new T.Group(), grano = new T.InstancedMesh(new T.SphereGeometry(0.06, 14, 10), pinta(0xf5a800, 0.3), filas * cols), o = new T.Object3D();
  const radio = (u) => 0.215 * (1 - 0.72 * max(0, (u - 0.45) / 0.55) ** 2.2);
  let i = 0; for (let f = 0; f < filas; f++) for (let c = 0; c < cols; c++) { const a = f / filas * PI * 2, u = c / (cols - 1), r = radio(u), k = r / 0.215; o.position.set(cos(a) * r, -0.75 + u * 1.55, sin(a) * r); o.rotation.set(0, -a, 0); o.scale.set(0.95, 0.56, 0.86 * k); o.updateMatrix(); grano.setMatrixAt(i++, o.matrix); }
  grano.castShadow = grano.receiveShadow = true; g.add(grano, malla(torno([[0, -0.8], [0.2, -0.78], [0.212, -0.05], [0.19, 0.25], [0.12, 0.6], [0.05, 0.79], [0, 0.82]], 32), pinta(0xc97c00, 0.5)));
  const hoja = new T.MeshStandardMaterial({ color: 0x6fa32c, roughness: 0.6, side: T.DoubleSide });
  for (let k = 0; k < 5; k++) { const h = malla(new T.SphereGeometry(0.3, 14, 20, 0, 1.15, 0.75, 2.35), hoja), b = grupo(h); h.scale.set(1.03, 1.75, 1.03); h.position.set(0.035, -0.42, 0); h.rotation.z = -0.07; b.rotation.y = k * 1.26; g.add(b); } return g;
}
function brocoli() {
  const g = new T.Group(), copa = new T.MeshStandardMaterial({ color: 0x2f8a2a, roughness: 0.85 }), tallo = new T.MeshStandardMaterial({ color: 0x9cc65a, roughness: 0.6 });
  g.add(malla(new T.CylinderGeometry(0.06, 0.08, 0.2, 14), tallo, 0, 0.08, 0)); const n = 46, b = new T.InstancedMesh(new T.SphereGeometry(0.062, 10, 8), copa, n), o = new T.Object3D();
  for (let i = 0; i < n; i++) { const y = 1 - i / n * 1.05, r = Math.sqrt(max(0, 1 - y * y)), a = i * 2.4; o.position.set(cos(a) * r * 0.17, 0.2 + y * 0.12, sin(a) * r * 0.17); o.scale.setScalar(0.85 + (i * 7 % 5) * 0.08); o.updateMatrix(); b.setMatrixAt(i, o.matrix); } b.castShadow = b.receiveShadow = true; g.add(b); return g;
}

// ---------- Armado ----------
// Cada pieza vive en su propio grupo, con y=0 en su lugar de armado. La escena solo las mueve.
export function armar() {
  const m = materiales(), raiz = new T.Group(), piezas = {}, sitio = {};
  const pon = (nombre, objeto, y, z = EJE) => { objeto.position.set(0, y, z); raiz.add(objeto); piezas[nombre] = objeto; sitio[nombre] = { y, z }; };
  const v = varoma(m), VASO = 0.93, TAPA = VASO + 2.03;
  pon('base', base(m), 0, 0); pon('vaso', vaso(m), VASO); pon('cuchillas', cuchillas(m), VASO + 0.24); pon('mariposa', mariposa(m), VASO + 0.62); pon('cestillo', cestillo(m), VASO + 0.72);
  pon('tapa', tapa(m), TAPA); pon('cubilete', cubilete(m), TAPA + 0.3);
  pon('hondo', v.hondo, TAPA + 0.42); pon('charola', v.charola, TAPA + 1.52); pon('cupula', v.cupula, TAPA + 1.61);
  return { raiz, piezas, sitio, materiales: m, vista: piezas.base.userData.vista, gira: piezas.cuchillas.userData.gira };
}
