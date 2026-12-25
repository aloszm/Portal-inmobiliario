// La película: cuadros calculados en Blender que avanzan con el dedo, y una foto grande cuando te detienes.
export const PASOS = [12, 12, 12, 12, 12, 16, 12]; // cuadros entre cada pretexto y el siguiente
export const INICIOS = PASOS.reduce((x, p) => [...x, x.at(-1) + p], [0]);
const ULTIMO = INICIOS.at(-1), CERCA = 5, LEJOS = 11;

/** De la etapa (0 a 7, con decimales) al número de cuadro. */
export const cuadroDe = (s) => { const i = Math.min(PASOS.length - 1, Math.max(0, Math.floor(s))); return Math.min(ULTIMO, INICIOS[i] + Math.max(0, s - i) * PASOS[i]); };
/** Primero unos cuantos cuadros de todo el recorrido y luego los huecos: así se puede bajar de inmediato. */
export const orden = () => { const v = new Set(INICIOS); for (const r of [6, 3, 2, 1]) for (let i = 0; i <= ULTIMO; i += r) v.add(i); return [...v]; };

export function proyecta({ canvas, carpeta, ancla, soloFotos, alListo }) {
  const c = canvas.getContext('2d', { alpha: false }), datos = new Map(), listos = new Map(), enCamino = new Set(), fotos = new Map();
  let meta = 0, pos = 0, ultimoMovimiento = 0, antes = 0, velo = 0, corriendo = false, sucio = true, avisado = false;

  const baja = async (n) => { const r = await fetch(`${carpeta}/${n}.webp`); if (!r.ok) throw new Error(`${n}: ${r.status}`); return r.blob(); };
  async function descargaTodo() {
    const cola = orden(); let fallas = 0;
    const obrero = async () => { while (cola.length && fallas < 8) { let k = 0; if (cola.length < 60) for (let j = 1; j < cola.length; j++) if (Math.abs(cola[j] - pos) < Math.abs(cola[k] - pos)) k = j; const n = cola.splice(k, 1)[0]; try { datos.set(n, await baja(String(n).padStart(3, '0'))); despierta(); } catch { fallas++; } } };
    await Promise.all(Array.from({ length: 6 }, obrero));
  }
  async function foto(i) { if (fotos.has(i)) return; fotos.set(i, null); try { fotos.set(i, await createImageBitmap(await baja(`foto-${i}`))); despierta(); } catch { fotos.delete(i); } }
  // Solo se quedan descomprimidos los cuadros cercanos: los 89 juntos se comerían la memoria del teléfono.
  function prepara() {
    for (const [n, b] of listos) if (Math.abs(n - pos) > LEJOS) { b.close(); listos.delete(n); }
    const p = Math.round(pos); for (let d = 0; d <= CERCA; d++) for (const n of d ? [p + d, p - d] : [p]) if (datos.has(n) && !listos.has(n) && !enCamino.has(n)) { enCamino.add(n); createImageBitmap(datos.get(n)).then((b) => { listos.set(n, b); despierta(); }).catch(() => {}).finally(() => enCamino.delete(n)); }
  }
  const cercano = (n) => { for (let d = 0; d <= LEJOS; d++) { if (listos.has(n - d)) return listos.get(n - d); if (listos.has(n + d)) return listos.get(n + d); } return null; };
  function pinta(img, alfa = 1) {
    const [ax, ay] = ancla(), W = canvas.width, H = canvas.height, k = Math.max(W / img.width, H / img.height), w = img.width * k, h = img.height * k;
    c.globalAlpha = alfa; c.drawImage(img, (W - w) * ax, (H - h) * ay, w, h);
  }
  function dibuja() {
    const n = Math.floor(pos), f = pos - n, etapa = INICIOS.indexOf(Math.round(pos)), quieta = etapa >= 0 && Math.abs(pos - Math.round(pos)) < 0.02;
    if (quieta) foto(etapa); const g = quieta ? fotos.get(etapa) : null; velo = g ? Math.min(1, soloFotos ? 1 : velo + 0.09) : 0;
    const a = cercano(n); if (a && velo < 1) { pinta(a); const b = f > 0.02 && listos.get(n + 1); if (b) pinta(b, f); } if (g) pinta(g, a ? velo : 1);
    if ((a || g) && !avisado) { avisado = true; alListo?.(); }
    return !!g && velo < 1;
  }
  function cuadro(t) {
    const dt = Math.min(0.1, (t - antes) / 1000 || 0.016); antes = t;
    // Al detener el dedo, la película se acomoda en un cuadro entero para que nada se vea doble.
    const destino = soloFotos || t - ultimoMovimiento > 140 ? Math.round(meta) : meta; pos = soloFotos ? destino : pos + (destino - pos) * (1 - Math.exp(-dt * 9)); if (Math.abs(destino - pos) < 0.012) pos = destino;
    prepara(); const falta = dibuja();
    if (pos !== destino || falta || t - ultimoMovimiento < 200 || sucio) { sucio = false; requestAnimationFrame(cuadro); } else corriendo = false;
  }
  function despierta() { sucio = true; if (!corriendo) { corriendo = true; antes = performance.now(); requestAnimationFrame(cuadro); } }
  function mide() { const r = canvas.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2048 / Math.max(1, r.width)); const w = Math.round(r.width * d), h = Math.round(r.height * d); if (w && (w !== canvas.width || h !== canvas.height)) { canvas.width = w; canvas.height = h; c.imageSmoothingQuality = 'high'; despierta(); } }
  new ResizeObserver(mide).observe(canvas); mide(); if (!soloFotos) descargaTodo(); else foto(0);
  return { ir(s) { const n = soloFotos ? INICIOS[Math.round(s)] : cuadroDe(s); if (n === meta) return; meta = n; ultimoMovimiento = performance.now(); despierta(); }, get estado() { return { pos, meta, bajados: datos.size, abiertos: listos.size, fotos: fotos.size, corriendo }; } };
}
