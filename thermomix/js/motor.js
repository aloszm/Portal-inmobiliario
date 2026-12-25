// El motor de la película: baja las tiras, abre las cercanas y dibuja. Corre igual en un hilo aparte (obrero.js) que en la página.
import { CUADROS, INICIOS, POR_TIRA, TIRAS, ancla, descanso, renglonDe, tiraDe, vecinos } from './pelicula.js';

const VENTANA = 3; // tiras abiertas de cada lado; abiertas todas juntas se comerían la memoria del teléfono

export function motor({ base, ancha, avisa }) {
  const guardadas = new Map(), abiertas = new Map(), abriendo = new Set(); let canvas = null, c = null, caja = [1, 1], W = 0, H = 0;
  let meta = 0, pos = 0, movio = 0, antes = 0, corriendo = false, sucio = true, dibujado = '', quieta = -1, pinto = false; const cuenta = { vueltas: 0, faltas: 0, peor: 0, abrir: 0 };
  const estado = () => ({ pos, meta, tiras: guardadas.size, abiertos: abiertas.size, corriendo, ...cuenta });

  async function baja(k) { const r = await fetch(`${base}tira-${String(k).padStart(2, '0')}.webp`); if (!r.ok) throw new Error(`tira ${k}: ${r.status}`); guardadas.set(k, await r.blob()); }
  async function abre(k) { abriendo.add(k); const t = performance.now(); try { abiertas.set(k, await createImageBitmap(guardadas.get(k))); cuenta.abrir = Math.max(cuenta.abrir, performance.now() - t); despierta(); } catch { guardadas.delete(k); } finally { abriendo.delete(k); } }
  // Se baja primero lo más cercano a donde va la persona.
  async function bajaTodo() {
    const faltan = new Set(Array.from({ length: TIRAS }, (_, i) => i).filter((k) => !guardadas.has(k))); let fallas = 0;
    const cargador = async () => { while (faltan.size && fallas < 6) { const aqui = tiraDe(descanso(meta)), k = [...faltan].reduce((a, b) => (Math.abs(b - aqui) < Math.abs(a - aqui) ? b : a)); faltan.delete(k); try { await baja(k); despierta(); avisa({ estado: estado() }); } catch { fallas++; } } };
    await Promise.all(Array.from({ length: 4 }, cargador));
  }
  // Se abren de una en una: la que toca, luego las que vienen en el sentido en que va, y al final las que quedan atrás.
  function acomoda() {
    const k = tiraDe(descanso(pos)), va = meta >= pos ? 1 : -1; for (const [n, b] of abiertas) if (Math.abs(n - k) > VENTANA) { b.close(); abiertas.delete(n); }
    if (abriendo.size > 1) return; for (const d of [0, va, 2 * va, -va, 3 * va, -2 * va]) if (guardadas.has(k + d) && !abiertas.has(k + d) && !abriendo.has(k + d)) return void abre(k + d);
  }
  // Si el cuadro que toca aún no se abre, se usa el más cercano que sí esté.
  const cercano = (n) => { let mejor = null; for (const m of CUADROS) if (abiertas.has(tiraDe(m)) && (mejor === null || Math.abs(m - n) < Math.abs(mejor - n))) mejor = m; return mejor; };
  /** El lienzo mide lo mismo que el pedazo visible del cuadro, así no hay que agrandar nada al dibujar: de eso se encarga la pantalla. */
  function talla(b) { const alto = b.height / Math.round(b.height / 800), k = Math.min(b.width / caja[0], alto / caja[1]), w = Math.round(caja[0] * k), h = Math.round(caja[1] * k); if (w !== W || h !== H) { W = canvas.width = w; H = canvas.height = h; dibujado = ''; } return alto; }
  function estampa(n, alfa) { const b = abiertas.get(tiraDe(n)), alto = talla(b), [ax, ay] = ancla(pos, ancha); c.globalAlpha = alfa; c.drawImage(b, Math.round((b.width - W) * ax), renglonDe(n) * alto + Math.round((alto - H) * ay), W, H, 0, 0, W, H); }
  function dibuja() {
    let [n, m] = vecinos(pos); const x = m > n ? (pos - n) / (m - n) : 0, f = Math.round(Math.min(1, Math.max(0, (x - 0.25) * 2)) * 24) / 24; if (!abiertas.has(tiraDe(n))) { cuenta.faltas++; n = cercano(n); if (n === null) return; }
    const b = f > 0 && abiertas.has(tiraDe(m)) ? f : 0; talla(abiertas.get(tiraDe(n))); const firma = `${n} ${m} ${b} ${ancha ? pos.toFixed(2) : ''}`; if (firma === dibujado) return;
    if (b < 1) estampa(n, 1); if (b) estampa(m, b); dibujado = firma; if (!pinto) { pinto = true; avisa({ pinto, estado: estado() }); }
  }
  function vuelta(t) {
    if (antes) cuenta.peor = Math.max(cuenta.peor, t - antes); cuenta.vueltas++; const dt = Math.min(0.05, antes ? (t - antes) / 1000 : 0.016); antes = t;
    // Al detener el dedo, la película se acomoda en un cuadro entero para que nada se vea doble.
    const suelta = performance.now() - movio > 160, destino = suelta ? descanso(meta) : meta; pos += (destino - pos) * (1 - Math.exp(-dt * (suelta ? 8 : 12))); if (Math.abs(destino - pos) < 0.04) pos = destino;
    acomoda(); dibuja(); const etapa = pos === destino && destino === descanso(meta) ? INICIOS.indexOf(pos) : -1; if (etapa !== quieta) { quieta = etapa; if (etapa >= 0) avisa({ quieta: etapa, estado: estado() }); }
    if (pos !== destino || performance.now() - movio < 200 || sucio) { sucio = false; requestAnimationFrame(vuelta); } else { corriendo = false; avisa({ estado: estado() }); }
  }
  function despierta() { sucio = true; if (!corriendo && c) { corriendo = true; antes = 0; requestAnimationFrame(vuelta); } }
  return {
    prepara: () => baja(0),
    empieza(lienzo, medida) { canvas = lienzo; caja = medida; c = canvas.getContext('2d', { alpha: false }); despierta(); bajaTodo(); },
    mide(medida) { caja = medida; dibujado = ''; despierta(); },
    ir(n) { if (n === meta) return; meta = n; movio = performance.now(); despierta(); },
  };
}
