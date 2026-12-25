// La película: cuadros calculados en Blender que avanzan con el dedo, y una foto grande cuando te detienes.
export const PASOS = [12, 12, 12, 12, 12, 16, 12]; // cuadros entre cada pretexto y el siguiente
export const INICIOS = PASOS.reduce((x, p) => [...x, x.at(-1) + p], [0]);
// Donde el movimiento es brusco hay además un cuadro a la mitad: el 36.5 va entre el 36 y el 37. Van a la par con estudio/rueda.py.
export const RANGOS = [[7, 14], [24, 35], [36, 47], [48, 53], [69, 78]];
const ULTIMO = INICIOS.at(-1), MEDIOS = new Set(RANGOS.flatMap(([a, b]) => Array.from({ length: b - a + 1 }, (_, i) => a + i + 0.5)));
export const CUADROS = [...Array.from({ length: ULTIMO + 1 }, (_, i) => i), ...MEDIOS].sort((a, b) => a - b);
export const POR_TIRA = 4, TIRAS = Math.ceil(CUADROS.length / POR_TIRA); // cada tira es una imagen con 4 cuadros seguidos, uno debajo del otro
const lugar = new Map(CUADROS.map((n, i) => [n, i]));

/** De la etapa (0 a 7, con decimales) al número de cuadro. */
export const cuadroDe = (s) => { const i = Math.min(PASOS.length - 1, Math.max(0, Math.floor(s))); return Math.min(ULTIMO, INICIOS[i] + Math.max(0, s - i) * PASOS[i]); };
/** Los dos cuadros que existen antes y después de una posición. */
export const vecinos = (p) => { const n = Math.min(ULTIMO, Math.floor(p)), m = n + 0.5, hay = MEDIOS.has(m); return p >= m && hay ? [m, n + 1] : [n, hay ? m : Math.min(ULTIMO, n + 1)]; };
export const tiraDe = (n) => Math.floor(lugar.get(n) / POR_TIRA), renglonDe = (n) => lugar.get(n) % POR_TIRA;
/** El cuadro entero donde se acomoda la película cuando el dedo se detiene. Si está cerca de un pretexto, se va al suyo, que tiene foto nítida. */
export const descanso = (p) => { const cerca = INICIOS.find((n) => Math.abs(n - p) <= 1.6); if (cerca !== undefined) return cerca; const [a, b] = vecinos(p); return p - a <= b - p ? a : b; };
/** Qué parte del cuadro se queda a la vista cuando la pantalla lo recorta: 0 es izquierda o arriba, 1 es derecha o abajo. */
export const ancla = (n, ancha) => (ancha ? [0.66, 0.45 * Math.min(1, Math.abs(n - 60) / 12)] : [0.5, 0.45]);

/** Pone a trabajar la película en un hilo aparte, para que el dedo nunca espere a un dibujo. Si el navegador no puede, la dibuja aquí mismo. */
export function proyecta({ canvas, carpeta, ancha, soloFotos, alListo }) {
  const base = new URL(`${carpeta}/`, document.baseURI).href, estado = { pos: 0, meta: 0, tiras: 0, abiertos: 0, fotos: 0, corriendo: false, hilo: '' }, vistas = new Set();
  let manda = null, meta = 0, encima = null, quiere = -1, avisado = false;
  const medida = () => { const r = canvas.getBoundingClientRect(); return [r.width || 1, r.height || 1]; }, listo = () => { if (!avisado) { avisado = true; alListo?.(); } };

  // La foto nítida es una imagen normal encima de la película: aparece al detenerte y se quita en cuanto te mueves.
  async function muestra(i) {
    if (quiere === i) return; quiere = i; const img = new Image(); img.className = 'nitida'; img.alt = ''; img.src = `${base}foto-${i}.webp`; img.style.objectPosition = ancla(INICIOS[i], ancha).map((x) => `${x * 100}%`).join(' ');
    try { await img.decode(); } catch { if (quiere === i) quiere = -1; return; }
    vistas.add(i); estado.fotos = vistas.size; if (quiere !== i) return; const vieja = encima; encima = img; canvas.after(img); if (vieja) setTimeout(() => vieja.remove(), 500); listo();
  }
  const esconde = () => { quiere = -1; encima?.remove(); encima = null; };
  const oye = (m) => { Object.assign(estado, m.estado); if (m.pinto) listo(); if (m.quieta !== undefined && INICIOS[m.quieta] === descanso(meta)) muestra(m.quieta); };

  async function aqui() { const { motor } = await import('./motor.js'), m = motor({ base, ancha, avisa: oye }); await m.prepara(); m.empieza(canvas, medida()); estado.hilo = 'página'; manda = (x) => (x.caja ? m.mide(x.caja) : m.ir(x.meta)); manda({ meta }); }
  function aparte() {
    const w = new Worker(new URL('./obrero.js', import.meta.url), { type: 'module' }); let decidido = false;
    const no = () => { if (decidido) return; decidido = true; w.terminate(); aqui().catch((e) => console.warn('Sin película: se queda la foto fija.', e)); }, plazo = setTimeout(no, 12000);
    w.onerror = no; w.onmessage = ({ data }) => {
      if (data.no) return no(); if (!data.listo) return oye(data); if (decidido) return; decidido = true; clearTimeout(plazo);
      const suyo = canvas.transferControlToOffscreen(); w.postMessage({ canvas: suyo, caja: medida() }, [suyo]); estado.hilo = 'aparte'; manda = (x) => w.postMessage(x); manda({ meta });
    };
    w.postMessage({ base, ancha });
  }
  if (soloFotos) muestra(0); else { new ResizeObserver(() => manda?.({ caja: medida() })).observe(canvas); if (canvas.transferControlToOffscreen && window.Worker) try { aparte(); } catch { aqui(); } else aqui(); }
  return { ir(s) { if (soloFotos) return void muestra(Math.round(s)); const n = cuadroDe(s); if (n === meta) return; meta = n; estado.meta = n; if (!INICIOS.includes(n)) esconde(); manda?.({ meta: n }); }, estado };
}
