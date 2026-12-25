// Todo lo de este archivo es inventado: personas, propiedades y precios.
// Las zonas sí existen; su ubicación viene de OpenStreetMap.

export const ZONAS = {
  'Juriquilla': [20.7126, -100.4584],
  'Altos Juriquilla': [20.6875, -100.4667],
  'Zibatá': [20.6803, -100.3272],
  'El Refugio': [20.6481, -100.3492],
  'El Campanario': [20.6173, -100.3486],
  'Álamos': [20.6071, -100.3805],
  'La Cruz': [20.5971, -100.3869],
  'Milenio III': [20.5964, -100.3556],
  'Centro Histórico': [20.5930, -100.3916],
  'Carretas': [20.5918, -100.3723],
  'Centro Sur': [20.5691, -100.3655],
  'Colinas del Cimatario': [20.5651, -100.3695],
};

export const TIPOS = ['Casa', 'Departamento', 'Terreno', 'Oficina', 'Local'];

const ASESORES = [
  {
    id: 'lupita', nombre: 'Lupita Arriaga', tel: '442 555 0101', desde: 2014, plan: 'pro', verificado: true, color: 'azul',
    especialidad: 'Casas para familias en el norte', zonas: ['Juriquilla', 'El Refugio', 'Álamos'],
    bio: 'Fui maestra de primaria doce años. Conozco las escuelas, el tráfico de la mañana y qué privadas cuidan de verdad sus áreas comunes. Antes de enseñarte una casa te pregunto cómo es tu día.',
    cara: { piel: '#c98d62', pelo: '#2b1a14', estilo: 'melena', ropa: '#f2f4ff', fondo: '#f2b8a2', aretes: '#d81b72' },
  },
  {
    id: 'beto', nombre: 'Beto Olvera', tel: '442 555 0102', desde: 2009, plan: 'gratis', verificado: true, color: 'rosa',
    especialidad: 'Casonas y locales del centro', zonas: ['Centro Histórico', 'La Cruz'],
    bio: 'Nací a dos cuadras del Jardín Zenea. Trabajo con inmuebles antiguos: te digo qué muro no puedes tocar, qué permiso vas a necesitar y cuánto tarda.',
    cara: { piel: '#b87a52', pelo: '#35241d', estilo: 'corto', bigote: true, ropa: '#7a2f4b', fondo: '#ffd76a' },
  },
  {
    id: 'marisol', nombre: 'Marisol Tinajero', tel: '442 555 0103', desde: 2020, plan: 'gratis', verificado: true, color: 'azul',
    especialidad: 'Rentas sin vueltas', zonas: ['Álamos', 'El Refugio', 'Centro Histórico'],
    bio: 'Solo hago rentas. Te digo desde el primer mensaje qué piden de aval, cuánto es el depósito y si aceptan mascotas, para que no des vueltas de más.',
    cara: { piel: '#e0ac82', pelo: '#6b3420', estilo: 'rizado', ropa: '#1d7a78', fondo: '#cfe3ff', aretes: '#ffd76a' },
  },
  {
    id: 'chuy', nombre: 'Don Chuy Landeros', tel: '442 555 0104', desde: 1996, plan: 'pro', verificado: true, color: 'verde',
    especialidad: 'Terrenos, oficinas y locales', zonas: ['Zibatá', 'Centro Sur'],
    bio: 'Treinta años caminando terrenos. Primero reviso escrituras, uso de suelo y agua; ya después hablamos de precio. Si algo no está en regla, se lo digo aunque se caiga la venta.',
    cara: { piel: '#a86a45', pelo: '#d9d5cf', estilo: 'sombrero', bigote: true, ropa: '#e9e2d0', fondo: '#9fd0a8' },
  },
  {
    id: 'ximena', nombre: 'Ximena Rangel', tel: '442 555 0105', desde: 2018, plan: 'gratis', verificado: true, color: 'rosa',
    especialidad: 'Tu primer departamento', zonas: ['Centro Sur', 'Milenio III'],
    bio: 'Acompaño a quien compra por primera vez: comparamos créditos, sumamos los gastos de escritura desde el principio y nadie firma algo que no entendió.',
    cara: { piel: '#d79a70', pelo: '#191417', estilo: 'chongo', lentes: true, ropa: '#d81b72', fondo: '#c9f0e4' },
  },
  {
    id: 'rodrigo', nombre: 'Rodrigo Pacheco', tel: '442 555 0106', desde: 2011, plan: 'pro', verificado: true, color: 'azul',
    especialidad: 'Residencias en privada', zonas: ['El Campanario', 'Altos Juriquilla', 'Zibatá'],
    bio: 'Arquitecto de formación. Reviso instalaciones, humedad y acabados antes de publicar, y comparto ese reporte con quien va a comprar.',
    cara: { piel: '#e6b78f', pelo: '#4a3526', estilo: 'corto', barba: true, ropa: '#23315e', fondo: '#dcd3ff' },
  },
  {
    id: 'paty', nombre: 'Paty Núñez', tel: '442 555 0107', desde: 2016, plan: 'pro', verificado: true, color: 'verde',
    especialidad: 'El sur y el oriente de la ciudad', zonas: ['Colinas del Cimatario', 'Milenio III', 'Centro Sur'],
    bio: 'Vivo en la zona que vendo. Pocas propiedades a la vez y todas visitadas por mí esta misma quincena.',
    cara: { piel: '#c58358', pelo: '#a8462b', estilo: 'largo', ropa: '#f4c430', fondo: '#bfe0ff', aretes: '#ffffff' },
  },
  {
    id: 'ivan', nombre: 'Iván Quezada', tel: '442 555 0108', desde: 2026, plan: 'gratis', verificado: false, color: 'azul',
    especialidad: 'Casas en Carretas y alrededores', zonas: ['Carretas'],
    bio: 'Estoy empezando por mi cuenta después de cuatro años en una oficina. Contesto rápido y voy a todas las visitas.',
    cara: { piel: '#d9a077', pelo: '#120f12', estilo: 'fleco', ropa: '#3f7d4e', fondo: '#ffc2d9' },
  },
];

// [id, asesor, tipo, operación, zona, título, precio, m², terreno, recámaras, baños, autos, mantenimiento,
//  nº de fotos, días sin confirmar, vistas, % que comparte, descripción, lo que hay que saber]
const FILAS = [
  ['lago', 'lupita', 'Casa', 'venta', 'Juriquilla', 'Casa blanca con alberca y vista abierta', 11900000, 385, 420, 4, 4.5, 3, 2800, 3, 1, 214, 50,
    'Sala y comedor abren por completo al jardín. La recámara principal está en planta baja y arriba quedan tres más con baño propio.', 'La alberca no tiene calefacción y la reja perimetral es baja si hay niños chicos.'],
  ['palmas', 'lupita', 'Casa', 'venta', 'Juriquilla', 'Casa con palmeras a dos calles del parque', 7850000, 268, 310, 3, 3.5, 2, 1900, 2, 16, 148, 0,
    'Terraza larga en segundo piso, alberca chica y sala muy iluminada. La dueña se muda en marzo.', 'Hay que cambiar el calentador de agua.'],
  ['refugio', 'lupita', 'Casa', 'venta', 'El Refugio', 'Casa nueva de fachada de madera', 4980000, 196, 160, 3, 2.5, 2, 1250, 2, 12, 176, 50,
    'Entrega inmediata. Cocina completa con isla, cuarto de lavado techado y espacio para ampliar en la azotea.', 'De 7:30 a 8:30 la salida a la avenida es lenta.'],
  ['alamos', 'lupita', 'Casa', 'venta', 'Álamos', 'Casa blanca de una planta con patio', 6400000, 232, 300, 3, 2, 2, 0, 3, 4, 131, 40,
    'Todo en un piso, sin escalones. Techos altos, mucha luz por la tarde y un patio con árboles ya grandes.', 'Es de los años setenta: la instalación eléctrica se renovó, la hidráulica no.'],

  ['casona', 'beto', 'Casa', 'venta', 'Centro Histórico', 'Casona restaurada con arcos y vigas', 13500000, 410, 290, 4, 4, 0, 0, 3, 2, 302, 50,
    'Dos patios, muros de adobe y vigas originales restauradas. Uso habitacional y comercial.', 'No tiene cochera; la pensión más cercana está a una cuadra. Es inmueble catalogado: toda obra lleva permiso.'],
  ['cruz', 'beto', 'Departamento', 'venta', 'La Cruz', 'Departamento con luz en casa antigua', 3650000, 94, 0, 2, 1, 0, 600, 2, 6, 189, 50,
    'Segundo piso de una casa dividida en cuatro. Techos de tres metros y medio y ventanales a la calle.', 'Sin elevador y sin estacionamiento.'],
  ['restaurante', 'beto', 'Local', 'renta', 'Centro Histórico', 'Restaurante equipado, listo para abrir', 58000, 240, 0, 0, 2, 0, 0, 1, 9, 97, 30,
    'Cocina a la vista con campana y trampa de grasa, barra y salón para catorce mesas.', 'El traspaso del equipo se cobra aparte.'],

  ['balcon', 'marisol', 'Departamento', 'renta', 'El Refugio', 'Departamento con balcón, acepta mascotas', 16500, 92, 0, 2, 2, 2, 0, 3, 1, 265, 0,
    'Tercer piso con elevador. Mantenimiento incluido, alberca y gimnasio en el edificio.', 'Piden aval o póliza jurídica y un mes de depósito.'],
  ['loft', 'marisol', 'Departamento', 'renta', 'Centro Histórico', 'Loft amueblado cerca de la alameda', 12800, 58, 0, 1, 1, 0, 0, 1, 3, 341, 0,
    'Listo para llegar con maleta: cocina equipada, internet y agua incluidos.', 'Los fines de semana se oye la música de la calle.'],
  ['plantas', 'marisol', 'Departamento', 'renta', 'Álamos', 'Planta baja con jardín chico', 14200, 76, 0, 2, 1, 1, 0, 1, 8, 158, 0,
    'Entrada independiente, jardín al frente y todo a pie: mercado, farmacia y parque.', 'El baño es uno solo y se comparte entre las dos recámaras.'],

  ['terreno', 'chuy', 'Terreno', 'venta', 'Zibatá', 'Terreno plano con vista al poniente', 3150000, 420, 420, 0, 0, 0, 980, 1, 5, 88, 50,
    'Frente de 14 metros, servicios a pie de lote y escritura individual lista.', 'El reglamento pide empezar a construir antes de dos años.'],
  ['tienda', 'chuy', 'Local', 'renta', 'Centro Sur', 'Local con dos vitrinas a la calle', 27500, 85, 0, 0, 1, 2, 1100, 1, 7, 64, 40,
    'Entrada al centro, bodega de doce metros y mucho paso de gente a pie.', 'El contrato mínimo es de dos años.'],
  ['despacho', 'chuy', 'Oficina', 'venta', 'Centro Sur', 'Piso de oficina con ventanal curvo', 8900000, 260, 0, 0, 3, 6, 6200, 2, 10, 73, 50,
    'Planta libre con sala de juntas, dos baños y uno más para visitas. Seis cajones escriturados.', 'El aire acondicionado es por zonas; falta conectar la del fondo.'],

  ['torre', 'ximena', 'Departamento', 'venta', 'Centro Sur', 'Departamento en torre nueva, piso 4', 3290000, 88, 0, 2, 2, 1, 1450, 3, 2, 287, 50,
    'Piso de madera, mucho guardado y área para trabajar en casa. Acepta crédito bancario, Infonavit y Fovissste.', 'Un solo cajón de estacionamiento; el segundo se renta.'],
  ['claro', 'ximena', 'Departamento', 'venta', 'Milenio III', 'Departamento claro, listo para estrenar', 2780000, 74, 0, 2, 1.5, 1, 1200, 1, 13, 203, 50,
    'Sala y comedor juntos, cocina abierta y closets terminados. Los gastos de escritura ya están cotizados.', 'La vista da al estacionamiento.'],

  ['campanario', 'rodrigo', 'Casa', 'venta', 'El Campanario', 'Residencia con terraza de piedra y alberca', 24500000, 720, 980, 5, 6.5, 5, 6900, 3, 3, 119, 50,
    'Doble altura en sala, estudio con entrada propia y terraza orientada a la puesta de sol. Incluye reporte de instalaciones.', 'El mantenimiento de la alberca ronda los 4,500 pesos al mes.'],
  ['mirador', 'rodrigo', 'Casa', 'venta', 'Altos Juriquilla', 'Casa de dos niveles con techo de madera', 17800000, 540, 610, 4, 5, 4, 3900, 3, 6, 142, 50,
    'Cancelería de piso a techo, cuarto de tele junto a la alberca y paneles solares instalados.', 'El cuarto de máquinas queda bajo la recámara de visitas y se alcanza a oír.'],
  ['terraza', 'rodrigo', 'Casa', 'venta', 'El Campanario', 'Casa de una planta con espejo de agua', 15200000, 430, 700, 3, 3.5, 3, 5200, 1, 8, 101, 40,
    'Todo gira alrededor del jardín. Cocina con salida a la terraza y una recámara de visitas aparte.', 'El espejo de agua necesita impermeabilizarse este año.'],
  ['alberca', 'rodrigo', 'Casa', 'venta', 'Zibatá', 'Casa blanca frente al campo de golf', 12900000, 395, 480, 4, 4.5, 3, 3400, 1, 4, 127, 50,
    'Alberca con chapoteadero, terraza techada y tres recámaras con vestidor.', 'En temporada de torneos hay movimiento desde las siete.'],

  ['cimatario', 'paty', 'Casa', 'venta', 'Colinas del Cimatario', 'Casa de ladrillo con alberca y vista', 9700000, 348, 380, 4, 4, 3, 1600, 3, 1, 167, 50,
    'Tres niveles, sala con ventanal corrido y cocina recién renovada. Calle cerrada con vigilancia.', 'Tiene muchas escaleras; no es cómoda para adultos mayores.'],
  ['milenio', 'paty', 'Casa', 'venta', 'Milenio III', 'Casa moderna con patio interior', 6950000, 254, 200, 3, 3.5, 2, 1500, 3, 5, 194, 50,
    'Comedor junto al patio, escalera de concreto y una recámara en planta baja que sirve de estudio.', 'La cochera es angosta para dos camionetas.'],
  ['oficina', 'paty', 'Oficina', 'renta', 'Centro Sur', 'Oficina con recepción y área común', 34000, 135, 0, 0, 2, 3, 2400, 2, 9, 58, 30,
    'Lista para doce personas, piso de madera y luz natural por dos lados.', 'El edificio cierra a las nueve de la noche.'],

  ['carretas', 'ivan', 'Casa', 'venta', 'Carretas', 'Casa con jardín y árbol grande', 8450000, 312, 450, 4, 3, 3, 0, 2, 2, 0, 50,
    'Sala a doble altura hacia el jardín y cuarto de servicio independiente.', 'El árbol está protegido: no se puede talar.'],
];

export const EJEMPLOS_FOTO = ['nueva-1', 'nueva-2'];

/** Punto cercano al centro de la zona, nunca la dirección exacta. */
export function puntoAproximado(zona, semilla) {
  const [lat, lon] = ZONAS[zona];
  let h = 7;
  for (const c of semilla) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  const ang = (h % 360) * Math.PI / 180, r = 0.002 + (h % 7) * 0.0006;
  return [lat + Math.sin(ang) * r, lon + Math.cos(ang) * r];
}

export function estadoInicial() {
  const dia = 1;
  const propiedades = FILAS.map(([id, asesor, tipo, operacion, zona, titulo, precio, m2, terreno, recamaras, banos, autos,
    mantenimiento, nFotos, hace, vistas, comparte, descripcion, ojo]) => ({
    id, asesor, tipo, operacion, zona, titulo, precio, m2, terreno, recamaras, banos, autos, mantenimiento,
    vistas, comparte, descripcion, ojo, estado: 'activa', confirmada: dia - hace,
    fotos: Array.from({ length: nFotos }, (_, i) => `${id}-${i + 1}`),
    punto: puntoAproximado(zona, id),
  }));
  return {
    dia, consecutivo: 1, guardadas: [], propiedades, asesores: ASESORES,
    colaboraciones: [{ propiedad: 'torre', asesor: 'lupita' }],
    contactos: [
      { id: 'a1', dia: 1, estado: 'nuevo', propiedad: 'lago', asesor: 'lupita', nombre: 'Andrés C.', origen: 'Su página', mensaje: '¿Podría verla el sábado por la mañana?' },
      { id: 'a2', dia: 0, estado: 'nuevo', propiedad: 'refugio', asesor: 'lupita', nombre: 'Gaby L.', origen: 'Portal', mensaje: '¿Aceptan crédito bancario?' },
      { id: 'a3', dia: -2, estado: 'visita', propiedad: 'alamos', asesor: 'lupita', nombre: 'Familia Soto', origen: 'Su página', mensaje: 'Buscamos algo sin escaleras para mis papás.' },
      { id: 'a4', dia: 0, estado: 'nuevo', propiedad: 'balcon', asesor: 'marisol', nombre: 'Diego N.', origen: 'Portal', mensaje: 'Tengo una perrita, ¿no hay problema?' },
      { id: 'a5', dia: -1, estado: 'contestado', propiedad: 'casona', asesor: 'beto', nombre: 'Irene V.', origen: 'Portal', mensaje: '¿Qué uso de suelo tiene?' },
    ],
    reportes: [{ id: 'z1', propiedad: 'plantas', motivo: 'Dice que ya está rentada', dia: 0, abierto: true }],
  };
}
