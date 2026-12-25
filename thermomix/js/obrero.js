// El hilo aparte: aquí se abre y se dibuja la película, lejos del hilo que atiende el dedo.
import { motor } from './motor.js';

let m = null;
addEventListener('message', async ({ data }) => {
  if (data.base) { try { if (!self.requestAnimationFrame || !new OffscreenCanvas(1, 1).getContext('2d')) throw new Error('sin lienzo'); m = motor({ ...data, avisa: (x) => postMessage(x) }); await m.prepara(); postMessage({ listo: true }); } catch { postMessage({ no: true }); } }
  else if (data.canvas) m.empieza(data.canvas, data.caja); else if (data.caja) m.mide(data.caja); else m.ir(data.meta);
});
