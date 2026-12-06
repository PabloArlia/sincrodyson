window.tecnicas = [
  { id: 'FAB', nombre: 'Fabricación', icono: '🏭' },
  { id: 'MAT', nombre: 'Materiales avanzados', icono: '💎' },
  { id: 'NANO', nombre: 'Nanotecnología', icono: '🔬' },
  { id: 'BIO', nombre: 'Biotecnología', icono: '🧬' },
  { id: 'MAG', nombre: 'Electromagnetismo', icono: '🧲' },
  { id: 'FOT', nombre: 'Fotónica', icono: '💡' },
  { id: 'IA', nombre: 'Inteligencia artificial', icono: '🧠' },
  { id: 'NUC', nombre: 'Tecnología nuclear', icono: '☢️' },
  { id: 'TER', nombre: 'Ingeniería térmica', icono: '🌡️' },
  { id: 'SEN', nombre: 'Sensores y control', icono: '📡' },
  { id: 'HAB', nombre: 'Habitabilidad', icono: '🏠' },
  { id: 'PL', nombre: 'Investigación planetaria', icono: '🔭' },
  { id: 'CUA', nombre: 'Cuántica', icono: '⚛️' },
  { id: 'PROP', nombre: 'Propulsión', icono: '🚀' },
  { id: 'FIN', nombre: 'Finanzas', icono: '💰' },
  { id: 'DAT', nombre: 'Datos', icono: '🗄️' },
  { id: 'INI', nombre: 'Inicial', icono: '🚩' },
  { id: 'MIN', nombre: 'Miniaturización', icono: '🤖' },
  { id: 'ELE', nombre: 'Electrónica', icono: '🤖' },
  { id: 'PRE', nombre: 'Precision', icono: '🤖' },
  { id: 'MEG', nombre: 'Megaproyecto', icono: '🤖' },
];

// Syncrodyson — datos de proyectos. Las recetas nuevas no acordadas se identifican en nota_balance.
// bono: texto e iconos entre corchetes, p. ej. "3 [DS]", "+3 [En]", "+18 [Di][RE]".
// Duplicación: materiales ajustados al incremento proporcional de PV totales, manteniendo
// operativos y otros premios. Las decisiones especiales figuran bajo revisada en nota_duplicacion.
// Balance: suma puntos_carta + puntos_capas + puntos_ingenieros + puntos_otros.
// puntos_ingenieros usa -4 por anclado; balance.js permite ajustar ese supuesto.
// puntos_otros: null indica una estimación pendiente; 0 indica que no se suma otro efecto.
// Los puntos por discos de sector y soporte se agregan aparte en balance.js.
// Tipos sin puntos impresos primero; IDs y orden interno de cada tipo conservados.
// PLANTILLA PARA NUEVAS CARTAS (ejemplo comentado; no se incorpora al juego):
// {
//   "id": "PXXX",                  // Identificador único
//   "revisada": 1,                 // 0 = pendiente de revision; 1 = revisada
//   "nombre": "Nombre del proyecto",
//   "tipo": "microondas",         // Categoría de la carta
//   "inicial": false,            // Opcional; true si es una carta inicial
//   "puntos": "0 [PI]",          // Texto visible en la carta
//   "puntos_carta": 0,           // PV impresos
//   "puntos_capas": 0,           // PV estimados por efectos sobre capas
//   "puntos_ingenieros": 0,      // Penalización estimada por anclados (-4 por ingeniero)
//   "puntos_otros": 0,           // Otros efectos estimados; null si está pendiente
//   "copias": 1,
//   "discos": 1,                // Discos colocados en sectores (no en soporte)
//   "bono": "1 [DP][MO] [RE]", // Iconos/texto visibles en la carta
//   "disco_soporte": 0,         // Discos colocados en áreas de soporte
//   "efecto": "Coloca un disco en 1 celda libre de [MO]. Puedes volver a colocar el cubo en la etapa 2.",
//   "etapas": [                 // m = materiales; o = operativos, energía y transporte
//     { "m": { "Fe": 3, "Ti": 1 }, "o": { "IE": 1, "En": 2 } },
//     { "m": { "Fe": 7, "Ti": 2 }, "o": { "IE": 1, "En": 2 } }
//   ],
//   "destino": "etapa:2"       // O "completados", "mano", "derecha", etc.
// },
// Nota: balance.js calcula por separado el valor de discos y el costo por etapas.
// -----------------------------------------------------------------------------
window.modulos = [
  {
    "id": "P001",
    "descripcion": "IA que coordina equipos de la esfera y responde automáticamente a fallas.",
    "revisada": 1,
    "tecnica_requiere": {
      "IA": 1
    },
    "tecnica_otorga": {
      "INI": 1
    },
    "tecnica_tokens": 3,
    "nombre": "Control autónomo por IA",
    "tipo": "control_sensores",
    "inicial": true,
    "puntos": "0 [PI]",
    "puntos_carta": 0,
    "puntos_capas": 0,
    "puntos_ingenieros": 0,
    "puntos_otros": 0,
    "copias": 1,
    "discos": 0,
    "bono": "2 [DP][CO] [/] 2[DP][SN] [/] 1[DP][CO]+1[DP][SN]",
    "disco_soporte": 2,
    "efecto": "Coloca un disco en 2 celdas libres de [CO] Control o [SN] Sensores de una o varias áreas de soporte.\nObtén 3 [FT] fichas de técnica, luego debes darle esta carta al jugador a tu derecha.",
    "etapas": [
      {
        "m": {
          "Nd": 1,
          "Fe": 6,
          "Si": 5,
          "Cu": 3
        },
        "o": {
          "IS": 1,
          "En": 2
        }
      },
      {
        "m": {
          "Nd": 1,
          "Al": 4,
          "Cu": 3
        },
        "o": {
          "IS": 1,
          "En": 1,
          "Tr": 2
        }
      }
    ],
    "destino": "derecha"
  }
];

// Conservar los conjuntos originales aunque alguna carta haya cambiado de tipo.
window.sensores = ["P054","P055","P056","P057","P058","P061","P059","P063"].map(id => window.modulos.find(carta => carta.id === id)).filter(Boolean);
window.control = ["P064","P065","P066","P067","P068","P069","P070","P071"].map(id => window.modulos.find(carta => carta.id === id)).filter(Boolean);
window.mantenimiento = ["P072","P073","P074","P075","P076","P077","P078","P079","P080","P081","P082","P083"].map(id => window.modulos.find(carta => carta.id === id)).filter(Boolean);
