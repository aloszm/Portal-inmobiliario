// Ilustraciones propias en SVG. Luz desde la izquierda: la sombra siempre cae a la derecha.
import { crudo } from './html.js';

export const placa = (texto = 'CC') => crudo(`<svg class="placa" viewBox="0 0 64 44" aria-hidden="true">
<rect width="64" height="44" rx="9" fill="#fff"/><rect x="3.5" y="3.5" width="57" height="37" rx="6.5" fill="#1b3a9e"/>
<path d="M10 3.5h44a6.5 6.5 0 0 1 6.5 6.500v3H3.500v-3a6.5 6.5 0 0 1 6.5-6.500z" fill="#3357c9"/>
<circle cx="9" cy="22" r="1.9" fill="#fff"/><circle cx="55" cy="22" r="1.9" fill="#fff"/>
<text x="32" y="31" text-anchor="middle" font-family="'Barlow Condensed',sans-serif" font-weight="700" font-size="25" fill="#fff">${texto}</text></svg>`);

const PELO = {
  melena: { atras: '<path d="M46 92c0-44 24-66 54-66s54 22 54 66c0 26 4 40 8 52-20 10-104 10-124 0 4-12 8-26 8-52z"/>', frente: '<path d="M55 90c-1-36 16-54 45-54 30 0 46 20 45 54-12-8-21-18-25-30-14 16-41 26-65 30z"/>' },
  largo: { atras: '<path d="M44 96c0-46 24-70 56-70s56 24 56 70v72H44z"/>', frente: '<path d="M54 94c-2-40 16-58 46-58s48 18 46 58c-6-22-22-36-46-36S60 72 54 94z"/>' },
  rizado: { atras: [[56, 66], [48, 90], [50, 114], [62, 44], [82, 30], [104, 26], [126, 34], [142, 50], [152, 72], [152, 96], [150, 118]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="21"/>`).join(''), frente: [[70, 58], [88, 48], [108, 47], [128, 56]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="14"/>`).join('') },
  chongo: { atras: '<circle cx="100" cy="24" r="20"/><path d="M50 92c0-42 22-62 50-62s50 20 50 62z"/>', frente: '<path d="M55 86c0-36 18-50 45-50s45 14 45 50c-16-20-74-20-90 0z"/>' },
  corto: { atras: '<path d="M54 92c-4-42 18-62 46-62s50 20 46 62z"/>', frente: '<path d="M58 80c-2-30 18-44 44-44 24 0 42 14 40 44-8-6-12-14-14-22-20 6-46 4-60-2-4 8-6 16-10 24z"/>' },
  fleco: { atras: '<path d="M54 94c-4-42 18-64 46-64s50 22 46 64z"/>', frente: '<path d="M57 84c-4-34 18-50 46-50 26 0 42 18 40 48-14-4-24-12-32-22-4 10-10 16-18 18 0-4 0-8-2-10-8 8-20 14-34 16z"/>' },
  sombrero: { atras: '<path d="M56 100c0-20 4-34 10-40h68c6 6 10 20 10 40z"/>', frente: '' },
};

let n = 0;
export function retrato(a) {
  const c = a.cara, k = `r${n++}`, p = PELO[c.estilo];
  return crudo(`<svg class="retrato" viewBox="0 0 200 200" role="img" aria-label="Ilustración de ${a.nombre}">
<defs><clipPath id="${k}"><path d="M58 88c0-32 18-48 42-48s42 16 42 48c0 34-20 60-42 60S58 122 58 88z"/></clipPath>
<clipPath id="${k}s"><path d="M22 214c2-42 34-56 78-56s76 14 78 56z"/></clipPath></defs>
<rect width="200" height="200" fill="${c.fondo}"/><path d="M132 0h68v200h-110z" fill="#fff" opacity=".22"/>
<g fill="${c.pelo}">${p.atras}</g>
<path d="M82 130h36v36c0 12-36 12-36 0z" fill="${c.piel}"/><path d="M82 140c12 12 26 12 36 2v14c-10 8-26 6-36-4z" fill="#3b1220" opacity=".2"/>
<path d="M22 214c2-42 34-56 60-56 6 12 30 12 36 0 26 0 58 14 60 56z" fill="${c.ropa}"/>
<g clip-path="url(#${k}s)"><path d="M128 150h60v64h-40c4-24-2-46-20-64z" fill="#1a0f2b" opacity=".16"/></g>
<path d="M80 158l20 24 20-24-4-3c-6 9-26 9-32 0z" fill="#fff" opacity=".5"/>
<ellipse cx="57" cy="94" rx="8" ry="11" fill="${c.piel}"/><ellipse cx="143" cy="94" rx="8" ry="11" fill="${c.piel}"/>
<path d="M58 88c0-32 18-48 42-48s42 16 42 48c0 34-20 60-42 60S58 122 58 88z" fill="${c.piel}"/>
<g clip-path="url(#${k})"><path d="M118 36c20 30 18 78-8 114h40V36z" fill="#3b1220" opacity=".13"/>
<circle cx="73" cy="110" r="9" fill="#d8473f" opacity=".22"/><circle cx="127" cy="110" r="9" fill="#d8473f" opacity=".22"/>
${c.barba ? `<path d="M56 98c4 16 14 22 26 18 10-5 26-5 36 0 12 4 22-2 26-18v60H56z" fill="${c.pelo}"/>` : ''}</g>
<g fill="none" stroke="${c.pelo}" stroke-width="4" stroke-linecap="round"><path d="M73 81c5-4 11-4 16-1M111 80c5-3 11-3 16 1"/></g>
<g fill="#22130f"><ellipse cx="82" cy="94" rx="4.2" ry="5"/><ellipse cx="118" cy="94" rx="4.2" ry="5"/></g>
<circle cx="83.5" cy="92.3" r="1.4" fill="#fff"/><circle cx="119.5" cy="92.3" r="1.4" fill="#fff"/>
<path d="M100 96c3 6 5 10 3 13-2 2-5 2-7 1" fill="none" stroke="#3b1220" stroke-opacity=".45" stroke-width="3" stroke-linecap="round"/>
<path d="M86 123c8 8 20 8 28 0-6 14-22 14-28 0z" fill="#fff" stroke="#8c2f33" stroke-width="2.5" stroke-linejoin="round"/>
${c.bigote ? `<path d="M100 114c-8-5-20-2-27 8 9 2 19 1 27-3 8 4 18 5 27 3-7-10-19-13-27-8z" fill="${c.pelo}"/>` : ''}
<g fill="${c.pelo}">${p.frente}</g>
${c.estilo === 'sombrero' ? '<path d="M62 62c2-34 14-46 24-42 6 3 22 3 28 0 10-4 22 8 24 42z" fill="#e9dcc0"/><path d="M118 21c12-6 18 12 20 41h-14c2-18 0-32-6-41z" fill="#8d7750" opacity=".4"/><path d="M61 54h78v9H61z" fill="#7a3b22"/><path d="M26 62c18 8 130 8 148 0 2 14-32 22-74 22S24 76 26 62z" fill="#f3e8cf"/><path d="M60 80c24 6 56 6 80 0-6 8-74 8-80 0z" fill="#3b1220" opacity=".22"/>' : ''}
${c.lentes ? '<g fill="#fff" fill-opacity=".25" stroke="#22130f" stroke-width="3"><circle cx="82" cy="94" r="12.5"/><circle cx="118" cy="94" r="12.5"/><path d="M94.5 93c3-3 8-3 11 0" fill="none"/></g>' : ''}
${c.aretes ? `<circle cx="56" cy="110" r="5" fill="${c.aretes}"/><circle cx="144" cy="110" r="5" fill="${c.aretes}"/>` : ''}
</svg>`);
}

// ---------- La calle de la portada ----------

const PISO = 470;
const rect = (x, y, w, h, f, extra = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" ${extra}/>`;

function ventana(x, y, w, h, marco) {
  const rejas = [1, 2, 3].map(i => `<path d="M${x + w * i / 4} ${y - 4}v${h + 10}" />`).join('');
  return rect(x - 9, y - 9, w + 18, h + 18, marco) + rect(x, y, w, h, '#16245e') +
    `<path d="M${x} ${y}h${w}L${x} ${y + h * .8}z" fill="#7fb2ff" opacity=".45"/>` + rect(x, y, w, 8, '#0b1337', 'opacity=".5"') +
    `<g stroke="#0c1230" stroke-width="3.5">${rejas}<path d="M${x - 5} ${y + h * .3}h${w + 10}M${x - 5} ${y + h * .72}h${w + 10}"/></g>` +
    rect(x - 14, y + h + 9, w + 28, 9, marco) + rect(x - 14, y + h + 18, w + 28, 6, '#1a0f2b', 'opacity=".22"');
}
function puerta(x, w, h, color, marco, arco) {
  const y = PISO - h, r = w / 2;
  const f = arco ? `M${x} ${PISO}V${y + r}a${r} ${r} 0 0 1 ${w} 0V${PISO}z` : `M${x} ${PISO}V${y}h${w}V${PISO}z`;
  const m = 12, R = r + m;
  const F = arco ? `M${x - m} ${PISO}V${y + r}a${R} ${R} 0 0 1 ${w + 2 * m} 0V${PISO}z` : `M${x - m} ${PISO}V${y - m}h${w + 2 * m}V${PISO}z`;
  const panel = (px, py, ph) => `<rect x="${px}" y="${py}" width="${w / 2 - 14}" height="${ph}" rx="2" fill="#000" opacity=".16"/><rect x="${px}" y="${py}" width="${w / 2 - 14}" height="4" fill="#000" opacity=".2"/>`;
  const t = arco ? y + r + 8 : y + 14, alto = (PISO - t - 26) / 2;
  return `<path d="${F}" fill="${marco}"/><path d="${f}" fill="${color}"/>` +
    [0, 1].map(i => panel(x + 8 + i * (w / 2 - 2), t, alto) + panel(x + 8 + i * (w / 2 - 2), t + alto + 12, alto)).join('') +
    `<path d="M${x + r} ${arco ? y : y}V${PISO}" stroke="#000" stroke-opacity=".35" stroke-width="3"/><circle cx="${x + r + 9}" cy="${PISO - h * .42}" r="5" fill="#ffd76a"/>`;
}
const numeroCasa = (x, y, t) => `<g transform="translate(${x} ${y})"><rect width="50" height="33" rx="6" fill="#fff"/><rect x="3" y="3" width="44" height="27" rx="4" fill="#1b3a9e"/><text x="25" y="24" text-anchor="middle" font-family="'Barlow Condensed',sans-serif" font-weight="700" font-size="22" fill="#fff">${t}</text></g>`;
function fachada(x, w, h, color, dentro, { remate = '#fff', zoclo = '#000' } = {}) {
  const y = PISO - h;
  return rect(x, y, w, h, color) + rect(x + w - 26, y, 26, h, '#1a0f2b', 'opacity=".14"') +
    rect(x, PISO - 46, w, 46, zoclo, 'opacity=".2"') + rect(x - 5, y - 20, w + 10, 22, remate) +
    rect(x - 5, y + 2, w + 10, 9, '#1a0f2b', 'opacity=".25"') + dentro;
}
function bugambilia(x, y, ancho, caida, semilla) {
  let s = semilla, r = '', hojas = '';
  const az = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 46; i++) {
    const t = az(), px = x + t * ancho, py = y + az() * caida * (0.35 + 0.65 * Math.sin(t * Math.PI));
    const tono = ['#d81b72', '#f0438f', '#b5125d', '#ff6fab'][i % 4];
    if (i % 3 === 0) hojas += `<circle cx="${px + 6}" cy="${py + 8}" r="${12 + az() * 8}" fill="${i % 2 ? '#1f7a4c' : '#2f9a5f'}"/>`;
    r += `<circle cx="${px}" cy="${py}" r="${7 + az() * 9}" fill="${tono}"/>`;
  }
  return hojas + r;
}
const maceta = (x, h = 34) => `<path d="M${x} ${PISO + 6 - h}h40l-6 ${h}h-28z" fill="#c4552d"/><path d="M${x + 24} ${PISO + 6 - h}h16l-6 ${h}h-14z" fill="#000" opacity=".15"/><path d="M${x + 20} ${PISO + 6 - h}c-4-40-30-44-34-70 22 6 32 30 34 44 0-30 6-52 24-66 4 30-10 50-16 66 8-18 22-26 38-26-6 26-32 28-46 52z" fill="#2f9a5f"/>`;

export function calle() {
  let arcos = '';
  for (let i = 0; i < 12; i++) { const x = i * 140 - 20; arcos += `M${x + 28} 600V190a42 42 0 0 1 84 0V600z`; }
  return crudo(`<svg class="calle" viewBox="0 0 1600 540" preserveAspectRatio="xMidYMax slice" role="img" aria-label="Ilustración de una calle de Querétaro con fachadas de colores y el acueducto al fondo">
<defs><linearGradient id="cielo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1b3a9e"/><stop offset="1" stop-color="#5b7fe6"/></linearGradient></defs>
<rect width="1600" height="540" fill="url(#cielo)"/>
<circle cx="1180" cy="190" r="120" fill="#ffd9c9"/><circle cx="1180" cy="190" r="120" fill="#fff" opacity=".25"/>
<path d="M0 330c180-70 330-60 520-20s380-60 560-40 360 60 520 10v260H0z" fill="#3a5cc9"/>
<path fill-rule="evenodd" d="M-20 96H1640V600H-20z${arcos}" fill="#7d9bee"/><path d="M-20 96h1660v12H-20z" fill="#a9bff8"/>
${fachada(-30, 250, 250, '#f4b9a4', ventana(26, 280, 58, 100, '#fff') + puerta(128, 66, 160, '#1d7a78', '#fff') + numeroCasa(136, 262, '12'))}
${fachada(220, 270, 330, '#ffd15c', ventana(262, 196, 52, 78, '#fff') + ventana(388, 196, 52, 78, '#fff') + puerta(262, 84, 170, '#8c2f1f', '#fff', true) + ventana(400, 318, 48, 84, '#fff') + numeroCasa(326, 218, '19'))}
${fachada(490, 250, 240, '#fdf6ee', puerta(520, 72, 156, '#1b3a9e', '#d81b72') + ventana(642, 296, 58, 96, '#d81b72') + numeroCasa(531, 254, '27'), { remate: '#d81b72' })}
${fachada(740, 300, 300, '#d9447f', ventana(780, 236, 54, 104, '#fff') + puerta(870, 92, 190, '#5a2c1a', '#fff', true) + ventana(984, 236, 30, 104, '#fff') + numeroCasa(782, 370, '34'))}
${fachada(1040, 230, 220, '#2e9c96', ventana(1072, 306, 56, 92, '#fff') + puerta(1166, 68, 150, '#ffd15c', '#fff') + numeroCasa(1175, 262, '41'))}
${fachada(1270, 360, 340, '#f7cbb9', ventana(1312, 186, 54, 80, '#b0452b') + ventana(1424, 186, 54, 80, '#b0452b') + ventana(1536, 186, 54, 80, '#b0452b') + puerta(1406, 90, 176, '#1f5c3a', '#b0452b', true) + ventana(1308, 322, 54, 84, '#b0452b') + ventana(1540, 322, 54, 84, '#b0452b'), { remate: '#b0452b' })}
${bugambilia(470, 214, 170, 120, 91)}${bugambilia(962, 158, 150, 170, 417)}${bugambilia(-20, 208, 90, 110, 55)}
${rect(-10, PISO, 1620, 26, '#e6d3c8')}${rect(-10, PISO, 1620, 7, '#1a0f2b', 'opacity=".2"')}${rect(-10, PISO + 26, 1620, 60, '#5d4a5c')}${rect(-10, PISO + 26, 1620, 8, '#b59f98')}
${maceta(204)}${maceta(716, 40)}${maceta(1250)}
</svg>`);
}

// ---------- Iconos (trazo simple, un solo grosor) ----------
const I = {
  cama: 'M3 18v-6a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v6M3 16h18M6 10V7a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v3',
  bano: 'M4 12h16v2a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5zM6 12V6a2 2 0 0 1 4 0M8 19l-1 2M16 19l1 2',
  metros: 'M4 4h16v16H4zM4 10h4M4 15h3M10 20v-4M15 20v-3',
  auto: 'M4 16v-3l2-5a2 2 0 0 1 2-1h8a2 2 0 0 1 2 1l2 5v3zM4 13h16M7 16v2M17 16v2',
  check: 'M5 12.500l4.5 4.500L19 7', corazon: 'M12 20C5 15 3 11.5 3 8.500A4.5 4.5 0 0 1 12 7a4.5 4.5 0 0 1 9 1.500c0 3-2 6.5-9 11.500z',
  reloj: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7v5l3.5 2', ojo: 'M2 12c3-5 6.5-7 10-7s7 2 10 7c-3 5-6.5 7-10 7s-7-2-10-7zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z',
  chat: 'M4 20l1.5-4.500A8 8 0 1 1 9 19z', mano: 'M8 12l3-3 3 3 2-2M3 9l4-4 5 2 5-2 4 4-7 9a2 2 0 0 1-3 0z', mas: 'M12 5v14M5 12h14', menos: 'M5 12h14',
  izq: 'M15 5l-7 7 7 7', der: 'M9 5l7 7-7 7', cerrar: 'M6 6l12 12M18 6L6 18', camara: 'M4 8h3l2-3h6l2 3h3v11H4zM12 10a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7z',
  escudo: 'M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6zM9 12l2 2 4-4', buscar: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM16 16l5 5', bandera: 'M5 21V4h12l-2 4 2 4H5',
};
export const icono = n => crudo(`<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="${I[n]}"/></svg>`);
