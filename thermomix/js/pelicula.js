// La película: cuadros calculados en Blender que avanzan con el dedo, y una foto grande cuando te detienes.
export const PASOS = [12, 12, 12, 12, 12, 16, 12]; // cuadros entre cada pretexto y el siguiente
export const INICIOS = PASOS.reduce((x, p) => [...x, x.at(-1) + p], [0]);
// Donde el movimiento es brusco hay además un cuadro a la mitad: el 36.5 va entre el 36 y el 37. Van a la par con estudio/rueda.py.
export const RANGOS = [[7, 14], [24, 35], [36, 47], [48, 53], [69, 78]];
const ULTIMO = INICIOS.at(-1), CERCA = 4, LEJOS = 8, MEDIOS = new Set(RANGOS.flatMap(([a, b]) => Array.from({ length: b - a + 1 }, (_, i) => a + i + 0.5)));
export const CUADROS = [...Array.from({ length: ULTIMO + 1 }, (_, i) => i), ...MEDIOS].sort((a, b) => a - b);
export const POR_TIRA = 4, TIRAS = Math.ceil(CUADROS.length / POR_TIRA); // cada tira es una imagen con 4 cuadros seguidos, uno debajo del otro
const lugar = new Map(CUADROS.map((n, i) => [n, i]));

/** De la etapa (0 a 7, con decimales) al número de cuadro. */
export const cuadroDe = (s) => { const i = Math.min(PASOS.length - 1, Math.max(0, Math.floor(s))); return Math.min(ULTIMO, INICIOS[i] + Math.max(0, s - i) * PASOS[i]); };
/** Los dos cuadros que existen antes y después de una posición. */
export const vecinos = (p) => { const n = Math.min(ULTIMO, Math.floor(p)), m = n + 0.5, hay = MEDIOS.has(m); return p >= m && hay ? [m, n + 1] : [n, hay ? m : Math.min(ULTIMO, n + 1)]; };
const tiraDe = (n) => Math.floor(lugar.get(n) / POR_TIRA), descanso = (p) => { const [a, b] = vecinos(p); return p - a <= b - p ? a : b; };

export function proyecta({ canvas, carpeta, ancla, soloFotos, alListo }) {
  const c = canvas.getContext('2d', { alpha: false }), tiras = new Map(), abriendo = new Set(), listos = new Map(), fotos = new Map();
  let meta = 0, pos = 0, ultimoMovimiento = 0, antes = 0, velo = 0, corriendo = false, sucio = true, avisado = false;

  const baja = async (nombre) => { const r = await fetch(`${carpeta}/${nombre}.webp`); if (!r.ok) throw new Error(`${nombre}: ${r.status}`); return r.blob(); };
  // Siempre se baja primero la tira más cercana a donde va la persona.
  async function descargaTodo() {
    const faltan = new Set(Array.from({ length: TIRAS }, (_, i) => i)); let fallas = 0;
    const obrero = async () => { while (faltan.size && fallas < 6) { const aqui = tiraDe(descanso(meta)), k = [...faltan].reduce((a, b) => (Math.abs(b - aqui) < Math.abs(a - aqui) ? b : a)); faltan.delete(k); try { tiras.set(k, await baja(`tira-${String(k).padStart(2, '0')}`)); despierta(); } catch { fallas++; } } };
    await Promise.all(Array.from({ length: 4 }, obrero)); if (fallas) console.warn(`No bajaron ${fallas} tiras de la película.`);
  }
  async function foto(i) { if (fotos.has(i)) return; fotos.set(i, null); try { fotos.set(i, await createImageBitmap(await baja(`foto-${i}`))); despierta(); } catch { /* se queda el cuadro normal */ } }
  async function abre(k) {
    abriendo.add(k);
    try {
      const hoja = await createImageBitmap(tiras.get(k)), suyos = CUADROS.slice(k * POR_TIRA, (k + 1) * POR_TIRA), alto = hoja.height / suyos.length;
      await Promise.all(suyos.map(async (n, j) => { if (Math.abs(n - pos) <= LEJOS && !listos.has(n)) listos.set(n, await createImageBitmap(hoja, 0, j * alto, hoja.width, alto)); })); hoja.close(); despierta();
    } catch { tiras.delete(k); } finally { abriendo.delete(k); }
  }
  // Solo se quedan descomprimidos los cuadros cercanos: todos juntos se comerían la memoria del teléfono.
  function prepara() {
    for (const [n, b] of listos) if (Math.abs(n - pos) > LEJOS) { b.close(); listos.delete(n); }
    const p = Math.round(pos * 2) / 2; for (let d = 0; d <= CERCA; d += 0.5) for (const n of [p + d, p - d]) if (lugar.has(n) && !listos.has(n)) { const k = tiraDe(n); if (tiras.has(k) && !abriendo.has(k)) abre(k); }
  }
  const cercano = (n) => { for (let d = 0; d <= LEJOS; d += 0.5) { if (listos.has(n - d)) return listos.get(n - d); if (listos.has(n + d)) return listos.get(n + d); } return null; };
  function pinta(img, alfa = 1) {
    const [ax, ay] = ancla(pos), W = canvas.width, H = canvas.height, k = Math.max(W / img.width, H / img.height), w = img.width * k, h = img.height * k;
    c.globalAlpha = alfa; c.drawImage(img, (W - w) * ax, (H - h) * ay, w, h);
  }
  function dibuja() {
    const [n, m] = vecinos(pos), x = m > n ? (pos - n) / (m - n) : 0, f = Math.min(1, Math.max(0, (x - 0.25) * 2)), etapa = INICIOS.indexOf(Math.round(pos)), quieta = etapa >= 0 && Math.abs(pos - Math.round(pos)) < 0.02;
    if (quieta) foto(etapa); const g = quieta ? fotos.get(etapa) : null; velo = g ? Math.min(1, soloFotos ? 1 : velo + 0.09) : 0;
    const a = cercano(n); if (a && velo < 1) { pinta(a); const b = f > 0.02 && listos.get(m); if (b) pinta(b, f); } if (g) pinta(g, a ? velo : 1);
    if ((a || g) && !avisado) { avisado = true; alListo?.(); }
    return !!g && velo < 1;
  }
  function cuadro(t) {
    const dt = Math.min(0.1, (t - antes) / 1000 || 0.016); antes = t;
    // Al detener el dedo, la película se acomoda en un cuadro entero para que nada se vea doble.
    const destino = soloFotos || t - ultimoMovimiento > 140 ? descanso(meta) : meta; pos = soloFotos ? destino : pos + (destino - pos) * (1 - Math.exp(-dt * 9)); if (Math.abs(destino - pos) < 0.012) pos = destino;
    prepara(); const falta = dibuja();
    if (pos !== destino || falta || t - ultimoMovimiento < 200 || sucio) { sucio = false; requestAnimationFrame(cuadro); } else corriendo = false;
  }
  function despierta() { sucio = true; if (!corriendo) { corriendo = true; antes = performance.now(); requestAnimationFrame(cuadro); } }
  function mide() { const r = canvas.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2048 / Math.max(1, r.width)); const w = Math.round(r.width * d), h = Math.round(r.height * d); if (w && (w !== canvas.width || h !== canvas.height)) { canvas.width = w; canvas.height = h; c.imageSmoothingQuality = 'high'; despierta(); } }
  new ResizeObserver(mide).observe(canvas); mide(); foto(0); if (!soloFotos) descargaTodo();
  return { ir(s) { const n = soloFotos ? INICIOS[Math.round(s)] : cuadroDe(s); if (n === meta) return; meta = n; ultimoMovimiento = performance.now(); despierta(); }, get estado() { return { pos, meta, tiras: tiras.size, abiertos: listos.size, fotos: fotos.size, corriendo }; } };
}
