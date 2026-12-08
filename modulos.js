// Costo ajustado por PV base. Los límites están incluidos; fuera del rango, la carta lleva borde rojo.
window.rangosBalance = {
  inicial: { minimo: 5, maximo: 6 },
  modulo: { minimo: 4, maximo: 5 },
  megamodulo: { minimo: 3, maximo: 4 },
};

// Multiplica el costo por factorEtapa elevado al número total de etapas.
window.factorEtapa = 1.25;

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
//   "nombre": "Nombre del proyecto",
//   "revisada": 1,                 // 0 = pendiente de revision; 1 = revisada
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
//   "efecto": "Coloca un disco en 1 celda libre de [MO].\nPuedes quitar todos los recursos [RE].",
//   "recursos": [["Fe", 3], ["Ti", 1], ["En", 2], ["Fe", 7, "renovable"], ["Ti", 2, "renovable"]],
//   "operativos": [["IE", 1]],
//   "eficiencia": "4",          // "max" permite completar todas las columnas. Un entero positivo fija el máximo por ronda.
//   "destino": "repetible"       // O "completados", "mano", "derecha", etc.
// },
// Nota: balance.js calcula por separado el valor de discos y el costo por etapas.
// -----------------------------------------------------------------------------
window.modulos = [
  {
    "id": "P001",
    "nombre": "Control autónomo por IA",
    "descripcion": "IA que coordina equipos de la esfera y responde automáticamente a fallas.",
    "revisada": 1,
    "tecnica_requiere": {
      "IA": 1
    },
    "tecnica_otorga": {
      "INI": 1
    },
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
    "efecto": "Coloca un disco en 2 celdas libres de [CO] Control o [SN] Sensores de una o varias áreas de soporte.\nLuego debes darle esta carta al jugador a tu derecha.",
    "recursos": [
      ["Fe", 2],
      ["Cu", 3],
      ["Si", 2],
      ["Al", 2],
      ["Nd", 2],
      ["Tr", 2],
      ["En", 2]
    ],
    "operativos": [
      ["IS", 1]
    ],
    "eficiencia": "4",
    "destino": "derecha"
  },
  {
    "id": "P002",
    "nombre": "Drones de inspección autónoma",
    "descripcion": "Drones con cámaras y sensores que recorren la estructura en busca de daños.",
    "revisada": 1,
    "tecnica_requiere": {
      "IA": 1,
      "PROP": 1
    },
    "tecnica_otorga": {
      "INI": 1
    },
    "tipo": "mantenimiento",
    "inicial": true,
    "puntos": "0 [PI]",
    "puntos_carta": 0,
    "puntos_capas": 0,
    "puntos_ingenieros": 0,
    "puntos_otros": 0,
    "copias": 1,
    "discos": 0,
    "bono": "2 [DP][MN]",
    "disco_soporte": 2,
    "efecto": "Coloca un disco en 2 celdas libres de [MN] Mantenimiento de una o varias áreas de soporte.\nLuego debes darle esta carta al jugador a tu derecha.",
    "recursos": [
      ["Cu", 2],
      ["Si", 2],
      ["Ti", 2],
      ["Er", 1],
      ["Tr", 2],
      ["En", 4]
    ],
    "operativos": [
      ["IM", 1]
    ],
    "eficiencia": "4",
    "destino": "derecha"
  },
  {
    "id": "P003",
    "nombre": "Red de alto voltaje de cobre",
    "descripcion": "Conductores de cobre que distribuyen electricidad a alta tensión por la esfera.",
    "revisada": 1,
    "tecnica_requiere": {},
    "tecnica_otorga": {
      "INI": 1
    },
    "tipo": "transmision",
    "inicial": true,
    "puntos": "0 [PI]",
    "puntos_carta": 0,
    "puntos_capas": 0,
    "puntos_ingenieros": 0,
    "puntos_otros": 0,
    "copias": 1,
    "discos": 3,
    "bono": "3 [DS][TS] [=]1[QU]",
    "disco_soporte": 0,
    "efecto": "Coloca un disco en 3 celdas libres de [TS] Transmisión del mismo cuadrante.\nLuego debes darle esta carta al jugador a tu derecha.",
    "recursos": [
      ["Fe", 1],
      ["Cu", 3],
      ["Cu", 3],
      ["Si", 1],
      ["Tr", 1],
      ["En", 2]
    ],
    "operativos": [
      ["IM", 2]
    ],
    "eficiencia": "max",
    "destino": "derecha"
  },
  {
    "id": "P004",
    "nombre": "Red de alto voltaje ultraligera",
    "descripcion": "Conductores livianos que reducen la masa del tendido de alta tensión.",
    "revisada": 1,
    "tecnica_requiere": {},
    "tecnica_otorga": {
      "INI": 1
    },
    "tipo": "transmision",
    "inicial": true,
    "puntos": "0 [PI]",
    "puntos_carta": 0,
    "puntos_capas": 0,
    "puntos_ingenieros": 0,
    "puntos_otros": 0,
    "copias": 1,
    "discos": 4,
    "bono": "4 [DS][TS] [=<]2[QU]",
    "disco_soporte": 0,
    "efecto": "Coloca un disco en 4 celdas libres de [TS] Transmisión en [=<]2[QU].\nLuego debes darle esta carta al jugador a tu derecha.",
    "recursos": [
      ["Ti", 1],
      ["Al", 3],
      ["Al", 3],
      ["C", 1],
      ["Tr", 2],
      ["En", 2]
    ],
    "operativos": [
      ["IM", 2]
    ],
    "eficiencia": "max",
    "destino": "derecha"
  },
  {
    "id": "P005",
    "nombre": "Antena parabólica de microondas",
    "descripcion": "Un reflector parabólico concentra microondas y las dirige hacia un receptor.",
    "revisada": 1,
    "tecnica_requiere": {},
    "tecnica_otorga": {
      "INI": 1
    },
    "tipo": "microondas",
    "inicial": true,
    "puntos": "0 [PI]",
    "puntos_carta": 0,
    "puntos_capas": 0,
    "puntos_ingenieros": 0,
    "puntos_otros": 0,
    "copias": 1,
    "discos": 4,
    "bono": "4 [DS][MO][AD]",
    "disco_soporte": 0,
    "efecto": "Coloca un disco en 4 celdas libres y adyacentes de [MO] Microondas.\nLuego debes darle esta carta al jugador a tu derecha.",
    "recursos": [
      ["Cu", 2],
      ["Si", 2],
      ["Ti", 2],
      ["Al", 1],
      ["Tr", 2],
      ["En", 4]
    ],
    "operativos": [
      ["IM", 1]
    ],
    "eficiencia": "max",
    "destino": "derecha"
  },
  {
    "id": "P006",
    "nombre": "Blindaje compuesto",
    "descripcion": "Capas de distintos materiales que absorben impactos y protegen la estructura.",
    "revisada": 1,
    "tecnica_requiere": {},
    "tecnica_otorga": {
      "INI": 1
    },
    "tipo": "microondas",
    "inicial": true,
    "puntos": "0 [PI]",
    "puntos_carta": 0,
    "puntos_capas": 0,
    "puntos_ingenieros": 0,
    "puntos_otros": 0,
    "copias": 1,
    "discos": 2,
    "bono": "2 [DS][MO] [=][QU]",
    "disco_soporte": 0,
    "efecto": "Coloca un disco en 2 celdas libres de [MO] Microondas del mismo cuadrante.\nLuego debes darle esta carta al jugador a tu derecha.",
    "recursos": [
      ["Fe", 3],
      ["Fe", 3],
      ["Fe", 2],
      ["Al", 1],
      ["C", 1],
      ["Tr", 1],
      ["En", 2]
    ],
    "operativos": [
      ["IE", 1]
    ],
    "eficiencia": "max",
    "destino": "derecha"
  },
  {
    "id": "P007",
    "nombre": "Radiadores térmicos de aluminio",
    "descripcion": "Superficies de aluminio que dispersan el calor y lo irradian al espacio.",
    "revisada": 1,
    "tecnica_requiere": {},
    "tecnica_otorga": {
      "INI": 1
    },
    "tipo": "refrigeracion",
    "inicial": true,
    "puntos": "0 [PI]",
    "puntos_carta": 0,
    "puntos_capas": 0,
    "puntos_ingenieros": 0,
    "puntos_otros": 0,
    "copias": 1,
    "discos": 2,
    "bono": "2 [DS][RF] [=][QU]",
    "disco_soporte": 0,
    "efecto": "Coloca un disco en 2 celdas libres de [RF] Refrigeración del mismo cuadrante.\nLuego debes darle esta carta al jugador a tu derecha.",
    "recursos": [
      ["Cu", 1],
      ["Al", 2],
      ["Al", 2],
      ["Tr", 1],
      ["En", 1]
    ],
    "operativos": [
      ["IM", 1]
    ],
    "eficiencia": "max",
    "destino": "derecha"
  },
  {
    "id": "P008",
    "nombre": "Red de tubos de calor",
    "descripcion": "Tubos sellados donde un fluido se evapora y condensa para transportar calor.",
    "revisada": 1,
    "tecnica_requiere": {},
    "tecnica_otorga": {
      "INI": 1
    },
    "tipo": "refrigeracion",
    "inicial": true,
    "puntos": "0 [PI]",
    "puntos_carta": 0,
    "puntos_capas": 0,
    "puntos_ingenieros": 0,
    "puntos_otros": 0,
    "copias": 1,
    "discos": 4,
    "bono": "4 [DS][RF]",
    "disco_soporte": 0,
    "efecto": "Coloca un disco en 4 celdas libres de [RF] Refrigeración.\nLuego debes darle esta carta al jugador a tu derecha.",
    "recursos": [
      ["Cu", 3],
      ["Ti", 2],
      ["Al", 1],
      ["Tr", 2],
      ["En", 4]
    ],
    "operativos": [
      ["IM", 2]
    ],
    "eficiencia": "max",
    "destino": "derecha"
  },
  {
    "id": "P009",
    "nombre": "Paneles fotovoltaicos de película delgada",
    "descripcion": "Capas semiconductoras delgadas que convierten luz solar en electricidad.",
    "revisada": 1,
    "tecnica_requiere": {},
    "tecnica_otorga": {
      "INI": 1
    },
    "tipo": "fotovoltaica",
    "inicial": true,
    "puntos": "0 [PI]",
    "puntos_carta": 0,
    "puntos_capas": 0,
    "puntos_ingenieros": 0,
    "puntos_otros": 0,
    "copias": 1,
    "discos": 3,
    "bono": "3 [DS][FV] [=][QU]",
    "disco_soporte": 0,
    "efecto": "Coloca un disco en 3 celdas libres de [FV] Fotovoltaica de un cuadrante.\nLuego debes darle esta carta al jugador a tu derecha.",
    "recursos": [
      ["Fe", 1],
      ["Cu", 2],
      ["Al", 2],
      ["Er", 1],
      ["Tr", 1],
      ["En", 2]
    ],
    "operativos": [
      ["IM", 1]
    ],
    "eficiencia": "max",
    "destino": "derecha"
  },
  {
    "id": "P010",
    "nombre": "Celdas solares de silicio",
    "descripcion": "Celdas de silicio que convierten directamente la luz solar en corriente eléctrica.",
    "revisada": 1,
    "tecnica_requiere": {},
    "tecnica_otorga": {
      "INI": 1
    },
    "tipo": "fotovoltaico",
    "inicial": true,
    "puntos": "0 [PI]",
    "puntos_carta": 0,
    "puntos_capas": 0,
    "puntos_ingenieros": 0,
    "puntos_otros": 0,
    "copias": 1,
    "discos": 4,
    "bono": "4 [DS][FV] [=<]2[QU][AD]",
    "disco_soporte": 0,
    "efecto": "Coloca un disco en 4 celdas libres de [FV] Fotovoltaica en 2 o menos [QU] cuadrantes. Si usas dos cuadrantes, deben ser adyacentes entre sí.\nLuego debes darle esta carta al jugador a tu derecha.",
    "recursos": [
      ["Cu", 1],
      ["Si", 2],
      ["Ti", 2],
      ["Nd", 1],
      ["Tr", 2],
      ["En", 2]
    ],
    "operativos": [
      ["IQ", 1],
      ["IM", 1]
    ],
    "eficiencia": "max",
    "destino": "derecha"
  },
  {
    "id": "P011",
    "nombre": "Estructura de titanio",
    "descripcion": "Armazón de titanio que combina resistencia mecánica y bajo peso.",
    "revisada": 1,
    "tecnica_requiere": {},
    "tecnica_otorga": {
      "INI": 1
    },
    "tipo": "estructura",
    "inicial": true,
    "puntos": "0 [PI]",
    "puntos_carta": 0,
    "puntos_capas": 0,
    "puntos_ingenieros": 0,
    "puntos_otros": 0,
    "copias": 1,
    "discos": 4,
    "bono": "4 [DS][ES]",
    "disco_soporte": 0,
    "efecto": "Coloca un disco en 4 celdas libres de [ES] Estructura.\nLuego debes darle esta carta al jugador a tu derecha.",
    "recursos": [
      ["Ti", 3],
      ["Ti", 2],
      ["Al", 1],
      ["Tr", 1],
      ["En", 2]
    ],
    "operativos": [
      ["IE", 2]
    ],
    "eficiencia": "max",
    "destino": "derecha"
  },
  {
    "id": "P012",
    "nombre": "Estructura de acero reforzado",
    "descripcion": "Vigas y uniones de acero reforzado que soportan las cargas de la esfera.",
    "revisada": 1,
    "tecnica_requiere": {},
    "tecnica_otorga": {
      "INI": 1
    },
    "tipo": "estructura",
    "inicial": true,
    "puntos": "0 [PI]",
    "puntos_carta": 0,
    "puntos_capas": 0,
    "puntos_ingenieros": 0,
    "puntos_otros": 0,
    "copias": 1,
    "discos": 2,
    "bono": "2 [DS][ES][AD] [=][QU]",
    "disco_soporte": 0,
    "efecto": "Coloca un disco en 2 celdas libres de [ES] Estructura adyacentes de un mismo cuadrante.\nLuego debes darle esta carta al jugador a tu derecha.",
    "recursos": [
      ["Fe", 3],
      ["Fe", 3],
      ["Cu", 1],
      ["C", 1],
      ["Tr", 1],
      ["En", 2]
    ],
    "operativos": [
      ["IE", 2]
    ],
    "eficiencia": "max",
    "destino": "derecha"
  },
  {
    "id": "P013",
    "nombre": "Centro de blockchain",
    "descripcion": "Sistema que registra transacciones en un libro contable compartido y verificable.",
    "revisada": 1,
    "tecnica_requiere": {
      "DAT": 1
    },
    "tecnica_otorga": {
      "FIN": 1
    },
    "tipo": "economia",
    "puntos": "0 [PI]",
    "puntos_carta": 0,
    "puntos_capas": 0,
    "puntos_ingenieros": 0,
    "puntos_otros": 16,
    "copias": 1,
    "discos": 0,
    "bono": "+25 [Di][RE]",
    "disco_soporte": 0,
    "efecto": "Gana $25.\nPuedes quitar todos los recursos [RE].",
    "recursos": [
      ["Cu", 2],
      ["Si", 5],
      ["Al", 4],
      ["Nd", 1],
      ["En", 2, "renovable"]
    ],
    "operativos": [
      ["IS", 1]
    ],
    "eficiencia": "4",
    "destino": "repetible"
  },
  {
    "id": "P015",
    "nombre": "Hotel solar",
    "descripcion": "Alojamiento orbital para visitantes de las instalaciones de la esfera.",
    "revisada": 1,
    "tecnica_requiere": {
      "HAB": 3
    },
    "tecnica_otorga": {
      "FIN": 1
    },
    "tipo": "economia",
    "puntos": "1 [PV]",
    "puntos_carta": 3,
    "puntos_capas": 0,
    "puntos_ingenieros": 0,
    "puntos_otros": 6,
    "copias": 1,
    "discos": 0,
    "bono": "+10 [Di] [RE]",
    "disco_soporte": 0,
    "efecto": "Cobra del banco $10.\nPuedes quitar todos los recursos [RE].\n[FJ] Al final del juego, gana 1 punto de victoria.",
    "recursos": [
      ["Fe", 2],
      ["Cu", 1],
      ["Al", 3],
      ["En", 1],
      ["En", 1, "renovable"]
    ],
    "operativos": [
      ["IE", 1]
    ],
    "eficiencia": "4",
    "destino": "repetible"
  },
  {
    "id": "P016",
    "nombre": "Reemplazo por asistente robótico autónomo",
    "descripcion": "Un robot autónomo asume tareas rutinarias del personal técnico.",
    "revisada": 1,
    "tecnica_requiere": {
      "IA": 1
    },
    "tecnica_otorga": {},
    "tipo": "recursoshumanos",
    "puntos": "2 [PI]",
    "puntos_carta": 0,
    "puntos_capas": 0,
    "puntos_ingenieros": 4,
    "puntos_otros": 3,
    "copias": 4,
    "discos": 0,
    "bono": "-1 [AI] [=] +1 [II] +2 [PI]",
    "disco_soporte": 0,
    "efecto": "Retira un [AI] ingeniero anclado de cualquier celda y colócalo en tus barracas.\nObtén 2 [PI] puntos.\nLuego debes darle esta carta al jugador a tu derecha.",
    "recursos": [
      ["Cu", 1],
      ["Si", 1],
      ["Nd", 1],
      ["Tr", 1],
      ["En", 1]
    ],
    "operativos": [
      ["IS", 1]
    ],
    "eficiencia": "max",
    "destino": "derecha"
  },
  {
    "id": "P017",
    "nombre": "Pasantía",
    "descripcion": "Formación práctica que incorpora personal a los equipos técnicos.",
    "revisada": 1,
    "tecnica_requiere": {},
    "tecnica_otorga": {},
    "tipo": "recursoshumanos",
    "puntos": "0 [PI]",
    "puntos_carta": 0,
    "puntos_capas": 0,
    "puntos_ingenieros": 0,
    "puntos_otros": 0,
    "copias": 3,
    "discos": 0,
    "bono": "+1 [IQ] [/] [GP]",
    "disco_soporte": 0,
    "efecto": "Coloca 1 [IQ] ingeniero químico de la reserva en tus barracas sin gastar fichas de [GP] gastos operativos. Si no hay [IQ] disponibles en la reserva, obtén 1 ficha de [GP] gastos operativos.",
    "recursos": [],
    "operativos": [
      ["IQ", 2]
    ],
    "eficiencia": "max",
    "destino": "completados"
  },
  {
    "id": "P018",
    "nombre": "Programador de IA",
    "descripcion": "Especialista que desarrolla y ajusta la IA que opera los sistemas de la esfera.",
    "revisada": 1,
    "tecnica_requiere": {
      "ELE": 1,
      "IA": 1,
      "DAT": 2
    },
    "tecnica_otorga": {
      "IA": 1,
      "DAT": 1
    },
    "tipo": "recursoshumanos",
    "puntos": "0 [PI]",
    "puntos_carta": 0,
    "puntos_capas": 0,
    "puntos_ingenieros": 0,
    "puntos_otros": 12,
    "copias": 2,
    "discos": 0,
    "bono": "-3[En] +3 [IS][/][GP]",
    "disco_soporte": 0,
    "efecto": "Gasta 3 [En] fichas de energía y coloca hasta 3 [IS] ingenieros en sistemas de la reserva en tus barracas sin gastar fichas de [GP] gastos operativos.\nPor cada uno que no esté disponible, obtén 1 ficha de [GP] gastos operativos.",
    "recursos": [
      ["Cu", 1],
      ["Si", 5],
      ["Nd", 2],
      ["En", 3]
    ],
    "operativos": [
      ["IS", 1]
    ],
    "eficiencia": "4",
    "destino": "completados"
  },
  {
    "id": "P019",
    "nombre": "Desregulación de sueldos",
    "descripcion": "Reforma laboral que permite a los operadores negociar sus propias escalas salariales.",
    "revisada": 1,
    "tecnica_requiere": {
      "FIN": 1
    },
    "tecnica_otorga": {
      "FIN": 1
    },
    "tipo": "recursoshumanos",
    "puntos": "0 [PI]",
    "puntos_carta": 0,
    "puntos_capas": 0,
    "puntos_ingenieros": 0,
    "puntos_otros": 0,
    "copias": 1,
    "discos": 0,
    "bono": "[TJ] +1[GP] [=] +1[PI] [/] [TJ]",
    "disco_soporte": 0,
    "efecto": "Cada jugador obtiene 1 ficha de [GP] gastos operativos. Ganas 1 [PI] por cada ficha de [GP] entregada.",
    "recursos": [
      ["Si", 2],
      ["En", 1]
    ],
    "operativos": [
      ["IS", 1]
    ],
    "eficiencia": "max",
    "destino": "completados"
  },
  {
    "id": "P020",
    "nombre": "Robots multipropósito",
    "descripcion": "Robots con herramientas intercambiables para inspección, montaje y reparación.",
    "revisada": 1,
    "tecnica_requiere": {
      "IA": 3,
      "MIN": 1,
      "ELE": 1,
      "BIO": 3
    },
    "tecnica_otorga": {
      "IA": 1,
      "MIN": 1
    },
    "tipo": "recursoshumanos",
    "puntos": "5 [PI]",
    "puntos_carta": 5,
    "puntos_capas": 0,
    "puntos_ingenieros": 0,
    "puntos_otros": 12,
    "copias": 2,
    "discos": 0,
    "bono": "-4 [En] + 4[II] [/] [GP]",
    "disco_soporte": 0,
    "efecto": "Gasta 4 [En] fichas de energía y coloca hasta 4 [II] ingenieros a elección de la reserva en tus barracas sin gastar fichas de [GP] gastos operativos. Por cada ingeniero que no esté disponible, obtén 1 ficha de [GP] gastos operativos.\nObtén 5 [PI] puntos.",
    "recursos": [
      ["Fe", 1],
      ["Cu", 1],
      ["Si", 1],
      ["Ti", 1],
      ["C", 1],
      ["Nd", 1],
      ["En", 6]
    ],
    "operativos": [
      ["IE", 1],
      ["IM", 1]
    ],
    "eficiencia": "4",
    "destino": "completados"
  },
  {
    "id": "P021",
    "nombre": "Incubadora de proyectos",
    "descripcion": "Programa que apoya equipos para llevar proyectos experimentales a la práctica.",
    "revisada": 1,
    "tecnica_requiere": {},
    "tecnica_otorga": {},
    "tipo": "produccion",
    "puntos": "0 [PI]",
    "puntos_carta": 0,
    "puntos_capas": 0,
    "puntos_ingenieros": 0,
    "puntos_otros": 0,
    "copias": 3,
    "discos": 0,
    "bono": "[TJ] +1 [CP]",
    "disco_soporte": 0,
    "efecto": "Roba 1 [CP] carta de proyecto de la reserva por cada jugador, dale una a cada oponente y conserva la otra.\nPuedes devolver esta carta a tu mano.",
    "recursos": [
      ["En", 1]
    ],
    "operativos": [
      ["IS", 1]
    ],
    "eficiencia": "max",
    "destino": "mano"
  },
  {
    "id": "P022",
    "nombre": "Refinería de escoria por intercambio iónico",
    "descripcion": "Resinas de intercambio iónico separan tierras raras recuperadas de la escoria.",
    "revisada": 1,
    "tecnica_requiere": {
      "MAT": 2
    },
    "tecnica_otorga": {
      "MAT": 1
    },
    "tipo": "produccion",
    "puntos": "0 [PI]",
    "puntos_carta": 0,
    "puntos_capas": 0,
    "puntos_ingenieros": 0,
    "puntos_otros": 0,
    "copias": 2,
    "discos": 0,
    "bono": "+4 [RR][RE]",
    "disco_soporte": 0,
    "efecto": "Obtén de la reserva hasta 4 [RR] tierras raras a elección.\nPuedes quitar todos los recursos [RE].",
    "recursos": [
      ["Cu", 4],
      ["Si", 2],
      ["Ti", 2],
      ["Nd", 1],
      ["En", 2],
      ["En", 6, "renovable"]
    ],
    "operativos": [
      ["IQ", 1]
    ],
    "eficiencia": "4",
    "destino": "repetible"
  },
  {
    "id": "P023",
    "nombre": "Laboratorio móvil",
    "descripcion": "Unidad portátil que analiza muestras y prepara reactivos en el lugar.",
    "revisada": 1,
    "tecnica_requiere": {},
    "tecnica_otorga": {},
    "tipo": "produccion",
    "puntos": "0 [PI]",
    "puntos_carta": 0,
    "puntos_capas": 0,
    "puntos_ingenieros": 0,
    "puntos_otros": 0,
    "copias": 5,
    "discos": 0,
    "bono": "-6[Di] +4[RQ]",
    "disco_soporte": 0,
    "efecto": "Paga $6 para obtener 4 reactivos de tu elección.\nLuego debes darle esta carta al jugador a tu derecha.",
    "recursos": [],
    "operativos": [
      ["IQ", 2]
    ],
    "eficiencia": "max",
    "destino": "derecha"
  },
  {
    "id": "P024",
    "nombre": "Catapulta electromagnética",
    "descripcion": "Una pista electromagnética acelera y lanza cargamentos sin un cohete.",
    "revisada": 1,
    "tecnica_requiere": {
      "MAG": 4
    },
    "tecnica_otorga": {
      "PROP": 1
    },
    "tipo": "produccion",
    "puntos": "0 [PI]",
    "puntos_carta": 0,
    "puntos_capas": 0,
    "puntos_ingenieros": 0,
    "puntos_otros": 15,
    "copias": 1,
    "discos": 0,
    "bono": "+5 [Tr] [RE]",
    "disco_soporte": 0,
    "efecto": "Obtén 5 [Tr] Transporte de la reserva.\nPuedes quitar todos los recursos [RE].",
    "recursos": [
      ["Cu", 2],
      ["Ti", 1],
      ["Al", 2],
      ["Nd", 1],
      ["En", 2],
      ["En", 3, "renovable"]
    ],
    "operativos": [
      ["IM", 1],
      ["IE", 1]
    ],
    "eficiencia": "4",
    "destino": "repetible"
  },
  {
    "id": "P025",
    "nombre": "Gancho orbital",
    "descripcion": "Un cable orbital giratorio recoge y transfiere cargas entre trayectorias.",
    "revisada": 1,
    "tecnica_requiere": {
      "PROP": 3,
      "MAT": 1
    },
    "tecnica_otorga": {
      "PROP": 1
    },
    "tipo": "produccion",
    "puntos": "0 [PI]",
    "puntos_carta": 0,
    "puntos_capas": 0,
    "puntos_ingenieros": 0,
    "puntos_otros": 21,
    "copias": 1,
    "discos": 0,
    "bono": "+7 [Tr] [RE]",
    "disco_soporte": 0,
    "efecto": "Obtén 7 [Tr] Transporte de la reserva.\nPuedes quitar todos los recursos [RE].",
    "recursos": [
      ["Fe", 3],
      ["Ti", 2],
      ["C", 3],
      ["En", 2],
      ["Cu", 3, "renovable"],
      ["Ti", 2, "renovable"],
      ["Nd", 1, "renovable"],
      ["En", 1, "renovable"]
    ],
    "operativos": [
      ["IE", 2]
    ],
    "eficiencia": "4",
    "destino": "repetible"
  },
  {
    "id": "P027",
    "nombre": "Generador de radioisótopos (RTG)",
    "descripcion": "Termopares convierten en electricidad el calor de la desintegración radiactiva.",
    "revisada": 1,
    "tecnica_requiere": {
      "NUC": 1,
      "MAT": 1
    },
    "tecnica_otorga": {
      "NUC": 1
    },
    "tipo": "generador",
    "puntos": "5 [PI]",
    "puntos_carta": 5,
    "puntos_capas": 0,
    "puntos_ingenieros": 0,
    "puntos_otros": 2,
    "copias": 2,
    "discos": 0,
    "bono": "+2 [En]",
    "disco_soporte": 0,
    "efecto": "Obtén 2 [En] fichas de energía.\nObtén 5 [PI] puntos.",
    "recursos": [
      ["Cu", 2],
      ["Nd", 1],
      ["En", 2]
    ],
    "operativos": [
      ["IQ", 1],
      ["IM", 1]
    ],
    "eficiencia": "max",
    "destino": "completados"
  },
  {
    "id": "P028",
    "nombre": "Concentrador solar Stirling",
    "descripcion": "Espejos concentran luz solar en un motor Stirling que acciona un generador.",
    "revisada": 1,
    "tecnica_requiere": {
      "TER": 2
    },
    "tecnica_otorga": {
      "FOT": 1
    },
    "tipo": "generador",
    "puntos": "5 [PI]",
    "puntos_carta": 5,
    "puntos_capas": 0,
    "puntos_ingenieros": 0,
    "puntos_otros": 5,
    "copias": 2,
    "discos": 0,
    "bono": "+5 [En]",
    "disco_soporte": 0,
    "efecto": "Obtén 5 [En] fichas de energía.\nObtén 5 [PI] puntos.",
    "recursos": [
      ["Fe", 2],
      ["Cu", 1],
      ["Si", 1],
      ["C", 1],
      ["Er", 1],
      ["En", 2]
    ],
    "operativos": [
      ["IM", 1]
    ],
    "eficiencia": "4",
    "destino": "completados"
  },
  {
    "id": "P029",
    "nombre": "Central solar de ciclo Brayton",
    "descripcion": "El calor solar expande un gas comprimido que mueve una turbina y genera electricidad.",
    "revisada": 1,
    "tecnica_requiere": {},
    "tecnica_otorga": {
      "TER": 1
    },
    "tipo": "generador",
    "puntos": "0 [PI]",
    "puntos_carta": 0,
    "puntos_capas": 0,
    "puntos_ingenieros": 0,
    "puntos_otros": 5,
    "copias": 1,
    "discos": 0,
    "bono": "+5 [En]",
    "disco_soporte": 0,
    "efecto": "Obtén 5 [En] fichas de energía.",
    "recursos": [
      ["Cu", 1],
      ["Si", 2],
      ["Al", 1],
      ["Ti", 1],
      ["En", 1]
    ],
    "operativos": [
      ["IM", 1]
    ],
    "eficiencia": "max",
    "destino": "completados"
  },
  {
    "id": "P030",
    "nombre": "Micelio estructural",
    "descripcion": "Un compuesto de fibras fúngicas forma piezas livianas para la estructura.",
    "revisada": 1,
    "tecnica_requiere": {
      "BIO": 2
    },
    "tecnica_otorga": {
      "BIO": 1
    },
    "tipo": "estructura",
    "puntos": "0 [PI]",
    "puntos_carta": 0,
    "puntos_capas": 0,
    "puntos_ingenieros": 0,
    "puntos_otros": 0,
    "copias": 1,
    "discos": 3,
    "bono": "(2[AI]) [=] 1 [DS] [ES] [RE]",
    "disco_soporte": 0,
    "efecto": "Si hay 2 o más [AI] ingenieros anclados en la esfera, coloca un disco en 1 celda libre de [ES] Estructura.\nPuedes quitar todos los recursos [RE].",
    "recursos": [
      ["Si", 2],
      ["Cu", 1],
      ["Fe", 1],
      ["C", 3],
      ["Tr", 1],
      ["En", 1, "renovable"]
    ],
    "operativos": [
      ["IQ", 1]
    ],
    "eficiencia": "4",
    "destino": "repetible"
  },
  {
    "id": "P031",
    "nombre": "Estructura de fibra de carbono",
    "descripcion": "Un compuesto de fibra de carbono aporta rigidez con poca masa.",
    "revisada": 1,
    "ignorar_15el": true,
    "tecnica_requiere": {
      "MAT": 1,
      "FAB": 2
    },
    "tecnica_otorga": {
      "MAT": 1
    },
    "tipo": "estructura",
    "puntos": "8 [PI]",
    "puntos_carta": 8,
    "puntos_capas": 0,
    "puntos_ingenieros": 0,
    "puntos_otros": 0,
    "copias": 2,
    "discos": 5,
    "bono": "5 [DS][ES] [=<]2[QU]",
    "disco_soporte": 0,
    "efecto": "Coloca un disco en 5 celdas libres de [ES] Estructura en [=<]2[QU].\nObtén 8 [PI] puntos.",
    "recursos": [
      ["Ti", 2],
      ["C", 5],
      ["C", 5],
      ["C", 5],
      ["Tr", 2],
      ["En", 3]
    ],
    "operativos": [
      ["IQ", 2],
      ["IE", 1]
    ],
    "eficiencia": "4",
    "destino": "completados"
  },
  {
    "id": "P032",
    "nombre": "Estructura alveolar de aluminio",
    "descripcion": "Un núcleo en forma de panal da rigidez a paneles livianos de aluminio.",
    "revisada": 1,
    "tecnica_requiere": {
      "MAT": 1,
      "PRE": 2
    },
    "tecnica_otorga": {
      "FAB": 1,
      "PRE": 1
    },
    "tipo": "estructura",
    "puntos": "3 [PI]",
    "puntos_carta": 3,
    "puntos_capas": 0,
    "puntos_ingenieros": 0,
    "puntos_otros": 0,
    "copias": 3,
    "discos": 5,
    "bono": "5 [DS][ES][AD]",
    "disco_soporte": 0,
    "efecto": "Coloca un disco en 5 celdas libres de [ES] Estructura adyacentes.\nObtén 3 [PI] puntos.",
    "recursos": [
      ["Si", 2],
      ["Ti", 2],
      ["Al", 3],
      ["Al", 3],
      ["Tr", 1],
      ["En", 3]
    ],
    "operativos": [
      ["IE", 1]
    ],
    "eficiencia": "4",
    "destino": "completados"
  },
  {
    "id": "P033",
    "nombre": "Estructura de vidrio metálico",
    "descripcion": "Aleaciones metálicas amorfas forman piezas resistentes a la deformación.",
    "revisada": 1,
    "tecnica_requiere": {
      "MAT": 1,
      "TER": 1
    },
    "tecnica_otorga": {
      "MAT": 1,
      "FAB": 1
    },
    "tipo": "estructura",
    "puntos": "3 [PI]",
    "puntos_carta": 3,
    "puntos_capas": 0,
    "puntos_ingenieros": 0,
    "puntos_otros": 0,
    "copias": 1,
    "discos": 6,
    "bono": "6 [DS][ES]",
    "disco_soporte": 0,
    "efecto": "Coloca un disco en 6 celdas libres de [ES] Estructura.\nObtén 3 [PI] puntos.",
    "recursos": [
      ["Fe", 3],
      ["Fe", 3],
      ["Cu", 2],
      ["Si", 2],
      ["Ti", 1],
      ["Tr", 2],
      ["En", 5]
    ],
    "operativos": [
      ["IQ", 2],
      ["IE", 1]
    ],
    "eficiencia": "4",
    "destino": "completados"
  },
  {
    "id": "P034",
    "nombre": "Paneles de silicio monocristalino",
    "descripcion": "Celdas hechas de un solo cristal de silicio convierten luz solar en electricidad.",
    "revisada": 1,
    "tecnica_requiere": {
      "FAB": 1,
      "PRE": 2,
      "MIN": 1
    },
    "tecnica_otorga": {
      "FOT": 1
    },
    "tipo": "fotovoltaico",
    "puntos": "3 [PI]",
    "puntos_carta": 3,
    "puntos_capas": 0,
    "puntos_ingenieros": 0,
    "puntos_otros": 0,
    "copias": 3,
    "discos": 4,
    "bono": "4 [DS][FV] [=][QU]",
    "disco_soporte": 0,
    "efecto": "Coloca un disco en 4 celdas libres de [FV] Fotovoltaica del mismo cuadrante.\nObtén 3 [PI] puntos.",
    "recursos": [
      ["Cu", 2],
      ["Si", 3],
      ["Si", 2],
      ["Al", 1],
      ["Tr", 1],
      ["En", 4]
    ],
    "operativos": [
      ["IQ", 1]
    ],
    "eficiencia": "4",
    "destino": "completados"
  },
  {
    "id": "P035",
    "nombre": "Red superconductora criogénica",
    "descripcion": "Conductores criogénicos transmiten corriente eléctrica sin resistencia.",
    "revisada": 1,
    "tecnica_requiere": {
      "MAG": 2,
      "TER": 2
    },
    "tecnica_otorga": {
      "MAG": 1
    },
    "tipo": "transmision",
    "puntos": "5 [PI]",
    "puntos_carta": 5,
    "puntos_capas": 0,
    "puntos_ingenieros": 0,
    "puntos_otros": 0,
    "copias": 2,
    "discos": 3,
    "bono": "1[QD][RF] + 4 [DS][TS] [=][QU]",
    "disco_soporte": 0,
    "efecto": "[QD] Retira 1 de tus discos de celdas de [RF] Refrigeración y coloca un disco en 4 celdas libres de [TS] Transmisión del mismo cuadrante.\nObtén 4 [PI] puntos.",
    "recursos": [
      ["Cu", 2],
      ["Al", 3],
      ["Nd", 1],
      ["Tr", 1],
      ["En", 1],
      ["RF", 1]
    ],
    "operativos": [
      ["IQ", 1],
      ["IM", 1]
    ],
    "eficiencia": "max",
    "destino": "completados"
  },
  {
    "id": "P036",
    "nombre": "Superconductores de hidruros a alta presión",
    "descripcion": "Hidruros sometidos a presiones extremas actúan como conductores superconductores.",
    "revisada": 1,
    "tecnica_requiere": {
      "MAG": 2,
      "MAT": 1,
      "CUA": 2
    },
    "tecnica_otorga": {
      "CUA": 1
    },
    "tipo": "transmision",
    "puntos": "4 [PI]",
    "puntos_carta": 4,
    "puntos_capas": 0,
    "puntos_ingenieros": 0,
    "puntos_otros": 0,
    "copias": 1,
    "discos": 8,
    "bono": "4[DS][TS] [AD] 4 [DS][RF]",
    "disco_soporte": 0,
    "efecto": "Coloca un disco en 4 celdas libres de [TS] Transmisión adyacentes.\nLuego, coloca un disco en 1 celda libre de [RF] Refrigeración adyacente a cada una de ellas.\nObtén 4 [PI] puntos.",
    "recursos": [
      ["Cu", 2],
      ["Ti", 1],
      ["Al", 2],
      ["Nd", 1],
      ["Er", 1],
      ["Tr", 2],
      ["En", 4]
    ],
    "operativos": [
      ["IQ", 2],
      ["IM", 1]
    ],
    "eficiencia": "4",
    "destino": "completados"
  },
  {
    "id": "P037",
    "nombre": "Transmisor láser de alta potencia",
    "descripcion": "Un láser de alta potencia envía energía a un receptor óptico distante.",
    "revisada": 1,
    "tecnica_requiere": {
      "FOT": 3,
      "CUA": 1
    },
    "tecnica_otorga": {
      "FOT": 1
    },
    "tipo": "transmision",
    "puntos": "0 [PI]",
    "puntos_carta": 0,
    "puntos_capas": 0,
    "puntos_ingenieros": 0,
    "puntos_otros": 0,
    "copias": 1,
    "discos": 10,
    "bono": "6 [DS][TS] + 4 [DH][RF] [=] 2 [QU]",
    "disco_soporte": 0,
    "efecto": "Coloca un disco en 6 celdas libres de [TS] Transmisión de dos cuadrantes distintos con beneficios normales de colocación. Después, coloca un disco en 4 celdas libres adicionales de [RF] Refrigeración de los mismos dos cuadrantes.\nObtén 5 [PI] puntos.",
    "recursos": [
      ["Cu", 1],
      ["Ti", 1],
      ["Al", 1],
      ["Nd", 1],
      ["Er", 1],
      ["Tr", 2],
      ["En", 2]
    ],
    "operativos": [
      ["IE", 1],
      ["IM", 1]
    ],
    "eficiencia": "3",
    "destino": "completados"
  },
  {
    "id": "P038",
    "nombre": "Radiadores de nanotubos de carbono alineados",
    "descripcion": "Nanotubos alineados conducen calor hacia las superficies que lo irradian al espacio.",
    "revisada": 1,
    "ignorar_15el": true,
    "tecnica_requiere": {
      "NANO": 2,
      "TER": 2
    },
    "tecnica_otorga": {
      "NANO": 1,
      "MAT": 1
    },
    "tipo": "refrigeracion",
    "puntos": "5 [PI]",
    "puntos_carta": 5,
    "puntos_capas": 0,
    "puntos_ingenieros": 0,
    "puntos_otros": 0,
    "copias": 2,
    "discos": 6,
    "bono": "6 [DS][RF] [AD]",
    "disco_soporte": 0,
    "efecto": "Coloca un disco en 6 celdas libres y adyacentes de [RF] Refrigeración.\nObtén 5 [PI] puntos.",
    "recursos": [
      ["Si", 1],
      ["Al", 2],
      ["C", 3],
      ["C", 3],
      ["Er", 1],
      ["Tr", 2],
      ["En", 2]
    ],
    "operativos": [
      ["IQ", 2],
      ["IE", 1]
    ],
    "eficiencia": "4",
    "destino": "completados"
  },
  {
    "id": "P039",
    "nombre": "Radiadores de grafeno multicapa",
    "descripcion": "Láminas de grafeno reparten el calor sobre las superficies que lo irradian al espacio.",
    "revisada": 0,
    "tecnica_requiere": {
      "NANO": 2,
      "MAT": 1
    },
    "tecnica_otorga": {
      "NANO": 1,
      "MAT": 1
    },
    "ignorar_15el": true,
    "tipo": "refrigeracion",
    "puntos": "3 [PI]",
    "puntos_carta": 3,
    "puntos_capas": 0,
    "puntos_ingenieros": 0,
    "puntos_otros": 0,
    "copias": 1,
    "discos": 8,
    "bono": "8 [DS][RF] [=<]3[QU]",
    "disco_soporte": 0,
    "efecto": "Coloca un disco en 8 celdas libres de [RF] Refrigeración en [=<]3[QU].\nObtén 3 [PI] puntos.",
    "recursos": [
      ["Cu", 1],
      ["Al", 2],
      ["C", 3],
      ["C", 3],
      ["C", 2],
      ["Nd", 1],
      ["Tr", 2],
      ["En", 3]
    ],
    "operativos": [
      ["IQ", 2],
      ["IE", 1]
    ],
    "eficiencia": "3",
    "destino": "completados"
  },
  {
    "id": "P040",
    "nombre": "Micromembranas adaptativas",
    "descripcion": "Membranas delgadas que ajustan su forma en respuesta a cambios del entorno.",
    "revisada": 1,
    "tecnica_requiere": {
      "MIN": 2,
      "BIO": 2
    },
    "tecnica_otorga": {
      "MIN": 1
    },
    "tipo": "refrigeracion",
    "puntos": "0 [PI]",
    "puntos_carta": 0,
    "puntos_capas": 0,
    "puntos_ingenieros": 0,
    "puntos_otros": 0,
    "copias": 1,
    "discos": 7,
    "bono": "2 [DS][RF] 2 [DS][MO] [=] 2 [SC] [RE]",
    "disco_soporte": 0,
    "efecto": "Coloca un disco en 2 celdas libres de [RF] Refrigeración y coloca un disco en 2 celdas libres de [MO] Microondas de los mismos dos sectores, uno de cada capa por sector.\nPuedes quitar todos los recursos [RE].",
    "recursos": [
      ["Cu", 2],
      ["Al", 3],
      ["En", 2],
      ["Fe", 2, "renovable"],
      ["Si", 2, "renovable"],
      ["Nd", 1, "renovable"],
      ["Tr", 2, "renovable"],
      ["En", 1, "renovable"]
    ],
    "operativos": [
      ["IM", 1]
    ],
    "eficiencia": "4",
    "destino": "repetible"
  },
  {
    "id": "P041",
    "nombre": "Matriz de antenas en fase",
    "descripcion": "Antenas sincronizadas orientan un haz de microondas ajustando la fase de sus señales.",
    "revisada": 1,
    "tecnica_requiere": {
      "MAG": 1,
      "ELE": 1,
      "MIN": 2
    },
    "tecnica_otorga": {
      "MAG": 1
    },
    "tipo": "microondas",
    "puntos": "0 [PI]",
    "puntos_carta": 0,
    "puntos_capas": 0,
    "puntos_ingenieros": 0,
    "puntos_otros": 0,
    "copias": 3,
    "discos": 7,
    "bono": "7 [DS][MO] [=][QU] [AD] [QU]",
    "disco_soporte": 0,
    "efecto": "Coloca un disco en 7 celdas libres de [MO] Microondas en dos cuadrantes adyacentes.",
    "recursos": [
      ["Cu", 2],
      ["Cu", 2],
      ["Si", 2],
      ["Al", 2],
      ["Tr", 2],
      ["En", 4]
    ],
    "operativos": [
      ["IM", 1],
      ["IS", 1]
    ],
    "eficiencia": "4",
    "destino": "completados"
  },
  {
    "id": "P042",
    "nombre": "Fábrica de blindaje exterior",
    "descripcion": "Planta que fabrica paneles para proteger la cara exterior de la esfera.",
    "revisada": 1,
    "tecnica_requiere": {
      "FAB": 4
    },
    "tecnica_otorga": {
      "FAB": 1
    },
    "tipo": "microondas",
    "puntos": "0 [PI]",
    "puntos_carta": 0,
    "puntos_capas": 0,
    "puntos_ingenieros": 0,
    "puntos_otros": 0,
    "copias": 3,
    "discos": 6,
    "bono": "2 [DS][MO] [RE]",
    "disco_soporte": 0,
    "efecto": "Coloca un disco en 2 celdas libres de [MO] Microondas de cualquier cuadrante.\nPuedes quitar todos los recursos [RE].",
    "recursos": [
      ["Fe", 2],
      ["Fe", 2],
      ["Ti", 2],
      ["En", 2],
      ["Fe", 2, "renovable"],
      ["Ti", 2, "renovable"],
      ["En", 2, "renovable"]
    ],
    "operativos": [
      ["IE", 1]
    ],
    "eficiencia": "4",
    "destino": "repetible"
  },
  {
    "id": "P043",
    "nombre": "Extensómetros de fibra óptica",
    "descripcion": "Fibras ópticas detectan deformaciones de la estructura mediante cambios en la luz.",
    "revisada": 1,
    "tecnica_requiere": {
      "FOT": 3,
      "MAT": 1,
      "MIN": 1
    },
    "tecnica_otorga": {
      "FOT": 1
    },
    "tipo": "sensores",
    "puntos": "0 [PI]",
    "puntos_carta": 0,
    "puntos_capas": 0,
    "puntos_ingenieros": 0,
    "puntos_otros": -2,
    "copias": 1,
    "discos": 0,
    "bono": "2 [DP][SN] \n -1 [PI] [/] [NO] [ES] [=][QU]",
    "disco_soporte": 2,
    "efecto": "Coloca un disco en 2 celdas libres de [SN] Sensores de dos áreas de soporte distintas.\nLuego pierde 1 [PI] por cada celda de [ES] Estructura sin disco en cada cuadrante donde colocaste un disco de soporte.",
    "recursos": [
      ["Fe", 2],
      ["Cu", 3],
      ["Si", 2],
      ["C", 3],
      ["C", 3],
      ["Tr", 1],
      ["En", 2]
    ],
    "operativos": [
      ["IM", 1]
    ],
    "eficiencia": "4",
    "destino": "completados"
  },
  {
    "id": "P044",
    "nombre": "Termografía infrarroja",
    "descripcion": "Cámaras infrarrojas revelan zonas de sobrecalentamiento a distancia.",
    "revisada": 1,
    "tecnica_requiere": {
      "FOT": 1,
      "TER": 1,
      "ELE": 1
    },
    "tecnica_otorga": {
      "FOT": 1
    },
    "tipo": "sensores",
    "puntos": "0 [PI]",
    "puntos_carta": 0,
    "puntos_capas": 0,
    "puntos_ingenieros": 0,
    "puntos_otros": 0,
    "copias": 2,
    "discos": 0,
    "bono": "2 [DP][SN]",
    "disco_soporte": 2,
    "efecto": "Coloca un disco en 2 celdas libres de [SN] Sensores de dos áreas de soporte distintas.",
    "recursos": [
      ["Cu", 2],
      ["Cu", 2],
      ["Si", 3],
      ["Nd", 2],
      ["Tr", 1],
      ["En", 3]
    ],
    "operativos": [
      ["IM", 1],
      ["IS", 1]
    ],
    "eficiencia": "max",
    "destino": "completados"
  },
  {
    "id": "P045",
    "nombre": "Dosímetros de radiación",
    "descripcion": "Instrumentos registran la dosis de radiación que acumulan equipos y personas.",
    "revisada": 1,
    "tecnica_requiere": {
      "NUC": 1,
      "ELE": 1
    },
    "tecnica_otorga": {
      "NUC": 1
    },
    "tipo": "sensores",
    "puntos": "0 [PI]",
    "puntos_carta": 0,
    "puntos_capas": 0,
    "puntos_ingenieros": 0,
    "puntos_otros": -5,
    "copias": 1,
    "discos": 0,
    "bono": "2 [DP][SN] [y] -5[PI] [/] [NO][MN] [=][QU]",
    "disco_soporte": 2,
    "efecto": "Coloca un disco en 2 celdas libres de [SN] Sensores de dos áreas de soporte distintas.\nLuego, pierde 5 [PI] por cada celda de [MN] Mantenimiento sin disco en cada cuadrante donde colocaste un disco de soporte.",
    "recursos": [
      ["Si", 2],
      ["Al", 3],
      ["Er", 1],
      ["Tr", 1],
      ["En", 1]
    ],
    "operativos": [
      ["IQ", 1],
      ["IS", 1]
    ],
    "eficiencia": "max",
    "destino": "completados"
  },
  {
    "id": "P046",
    "nombre": "Detectores de micrometeoritos",
    "descripcion": "Sensores detectan micrometeoritos o registran sus impactos en el revestimiento.",
    "revisada": 0,
    "tecnica_requiere": {
      "ELE": 2,
      "FAB": 1,
      "MIN": 1
    },
    "tecnica_otorga": {
      "ELE": 1
    },
    "tipo": "sensores",
    "puntos": "0 [PI]",
    "puntos_carta": 0,
    "puntos_capas": 0,
    "puntos_ingenieros": 0,
    "puntos_otros": -2,
    "copias": 2,
    "discos": 0,
    "bono": "1 [DP][SN] [y] -1[PI][/][NO][MO] [=][QU]",
    "disco_soporte": 1,
    "efecto": "Coloca un disco en 1 celda libre de [SN] Sensores de un área de soporte.\nLuego pierde 1 [PI] por cada celda de [MO] Microondas sin disco en cada cuadrante donde colocaste un disco de soporte.",
    "recursos": [
      ["Fe", 3],
      ["Cu", 2],
      ["Si", 2],
      ["Nd", 1],
      ["Tr", 1],
      ["En", 2]
    ],
    "operativos": [
      ["IE", 1],
      ["IS", 1]
    ],
    "eficiencia": "max",
    "destino": "completados"
  },
  {
    "id": "P047",
    "nombre": "Red de interferometría láser",
    "descripcion": "Haces láser comparan distancias para detectar desplazamientos diminutos en la estructura.",
    "revisada": 0,
    "tecnica_requiere": {
      "FOT": 1,
      "PRE": 1,
      "CUA": 1
    },
    "tecnica_otorga": {
      "FOT": 1
    },
    "tipo": "sensores",
    "puntos": "0 [PI]",
    "puntos_carta": 0,
    "puntos_capas": 0,
    "puntos_ingenieros": 0,
    "puntos_otros": -2,
    "copias": 1,
    "discos": 0,
    "bono": "1 [DP][SN] [y] -1 [PI] [NO][SN]",
    "disco_soporte": 1,
    "efecto": "Coloca un disco en 1 celda libre de [SN] Sensores de un área de soporte.\nLuego, pierde 1 [PI] por cada celda de [SN] Sensores que no tenga un disco.",
    "recursos": [
      ["Cu", 1],
      ["Si", 2],
      ["Er", 1],
      ["Tr", 1],
      ["En", 2]
    ],
    "operativos": [
      ["IS", 1],
      ["IM", 1]
    ],
    "eficiencia": "max",
    "destino": "completados"
  },
  {
    "id": "P048",
    "nombre": "Monitores de calidad eléctrica",
    "descripcion": "Equipos que registran variaciones de tensión y frecuencia en la red eléctrica.",
    "revisada": 0,
    "tecnica_requiere": {
      "ELE": 1,
      "PRE": 1,
      "MIN": 1
    },
    "tecnica_otorga": {
      "ELE": 1
    },
    "tipo": "sensores",
    "puntos": "0 [PI]",
    "puntos_carta": 0,
    "puntos_capas": 0,
    "puntos_ingenieros": 0,
    "puntos_otros": 0,
    "balance_pendiente": [
      "Se estiman 2 niveles faltantes según el criterio indicado; nivel final 4 y máximo 5 dejarían solo 1. Confirmar este supuesto."
    ],
    "copias": 2,
    "discos": 0,
    "bono": "2 [DP][SN]",
    "disco_soporte": 2,
    "efecto": "Coloca un disco en 2 celdas libres de [SN] Sensores de dos áreas de soporte distintas.",
    "recursos": [
      ["Fe", 2],
      ["Cu", 3],
      ["Si", 7],
      ["Al", 2],
      ["Er", 1],
      ["Tr", 2],
      ["En", 4]
    ],
    "operativos": [
      ["IM", 1]
    ],
    "eficiencia": "4",
    "destino": "completados"
  },
  {
    "id": "P049",
    "nombre": "Red de relojes atómicos de sincronización",
    "descripcion": "Relojes atómicos dan una referencia común de tiempo a estaciones distantes.",
    "revisada": 0,
    "tecnica_requiere": {
      "CUA": 1,
      "PRE": 1,
      "MIN": 1
    },
    "tecnica_otorga": {
      "CUA": 1
    },
    "tipo": "sensores",
    "puntos": "0 [PI]",
    "puntos_carta": 0,
    "puntos_capas": 0,
    "puntos_ingenieros": 0,
    "puntos_otros": 0,
    "copias": 1,
    "discos": 0,
    "bono": "2 [DP][SN]",
    "disco_soporte": 2,
    "efecto": "Coloca un disco en 2 celdas libres de [SN] Sensores de dos áreas de soporte distintas.",
    "recursos": [
      ["Cu", 4],
      ["Al", 2],
      ["Nd", 3],
      ["Tr", 1],
      ["En", 2]
    ],
    "operativos": [
      ["IQ", 1],
      ["IS", 1]
    ],
    "eficiencia": "4",
    "destino": "completados"
  },
  {
    "id": "P050",
    "nombre": "Centro de supervisión orbital",
    "descripcion": "Estación que sigue la posición de sectores, vehículos y cargas en órbita.",
    "revisada": 0,
    "tecnica_requiere": {
      "DAT": 1,
      "ELE": 1,
      "HAB": 1
    },
    "tecnica_otorga": {
      "DAT": 1
    },
    "tipo": "control",
    "puntos": "0 [PI]",
    "puntos_carta": 0,
    "puntos_capas": 0,
    "puntos_ingenieros": -4,
    "puntos_otros": 6,
    "copias": 1,
    "discos": 0,
    "bono": "1 [DP][CO] [y] +3 [PI] [/][SI][SN]",
    "disco_soporte": 1,
    "efecto": "Coloca un disco en 1 celda libre de [CO] Control de un área de soporte. Ancla un ingeniero del proyecto junto al disco colocado.\nLuego gana 3 [PI] por cada celda de [SN] Sensores con un disco de cualquier jugador.\nConsulta la pérdida de puntos por personal anclado.",
    "recursos": [
      ["Fe", 2],
      ["Cu", 1],
      ["Si", 3],
      ["Nd", 1],
      ["Tr", 1],
      ["En", 2]
    ],
    "operativos": [
      ["AS", 1]
    ],
    "eficiencia": "4",
    "destino": "completados"
  },
  {
    "id": "P051",
    "nombre": "Centro de regulación de potencia",
    "descripcion": "Centro que ajusta la generación y el reparto de electricidad según la demanda.",
    "revisada": 0,
    "tecnica_requiere": {
      "DAT": 1,
      "HAB": 1
    },
    "tecnica_otorga": {},
    "tipo": "control",
    "puntos": "5 [PI]",
    "puntos_carta": 5,
    "puntos_capas": 0,
    "puntos_ingenieros": -4,
    "puntos_otros": 0,
    "copias": 1,
    "discos": 0,
    "bono": "2 [DP][CO]",
    "disco_soporte": 2,
    "efecto": "Coloca un disco en 2 celdas libres de [CO] Control de dos áreas de soporte distintas. Ancla un ingeniero electromecánico del proyecto junto a cualquiera de los discos colocados.\nConsulta la pérdida de puntos por personal anclado.\nObtén 5 [PI] puntos.",
    "recursos": [
      ["Cu", 2],
      ["Ti", 1],
      ["Al", 3],
      ["Nd", 1],
      ["Tr", 2],
      ["En", 4]
    ],
    "operativos": [
      ["IM", 1],
      ["AM", 1]
    ],
    "eficiencia": "4",
    "destino": "completados"
  },
  {
    "id": "P052",
    "nombre": "Centro de mantenimiento predictivo",
    "descripcion": "Centro que analiza datos de equipos para prever fallas y programar reparaciones.",
    "revisada": 0,
    "tecnica_requiere": {
      "DAT": 1,
      "ELE": 1,
      "HAB": 1
    },
    "tecnica_otorga": {
      "DAT": 1,
      "HAB": 1
    },
    "tipo": "control",
    "puntos": "5 [PI]",
    "puntos_carta": 5,
    "puntos_capas": 0,
    "puntos_ingenieros": -8,
    "puntos_otros": 0,
    "copias": 1,
    "discos": 0,
    "bono": "2 [DP][CO]",
    "disco_soporte": 2,
    "efecto": "Coloca un disco en 2 celdas libres de [CO] Control de dos áreas de soporte distintas. Ancla los ingenieros del proyecto junto a cualquiera de los discos colocados.\nConsulta la pérdida de puntos por personal anclado.\nObtén 5 [PI] puntos.",
    "recursos": [
      ["Fe", 2],
      ["Ti", 1],
      ["Al", 2],
      ["Er", 1],
      ["Tr", 2],
      ["En", 4]
    ],
    "operativos": [
      ["AM", 1],
      ["AS", 1]
    ],
    "eficiencia": "4",
    "destino": "completados"
  },
  {
    "id": "P053",
    "nombre": "Centro de control por mejora permanente",
    "descripcion": "Centro que ajusta los controles a partir de los datos de operación de la esfera.",
    "revisada": 0,
    "tecnica_requiere": {
      "DAT": 1,
      "IA": 1,
      "HAB": 1
    },
    "tecnica_otorga": {
      "IA": 1,
      "HAB": 1
    },
    "tipo": "control",
    "puntos": "-1 [PI]",
    "puntos_carta": -1,
    "puntos_capas": 0,
    "puntos_ingenieros": -4,
    "puntos_otros": 0,
    "copias": 1,
    "discos": 0,
    "bono": "1 [DP][CO]",
    "disco_soporte": 1,
    "efecto": "Coloca un disco en 1 celda libre de [CO] Control de un área de soporte. Ancla un ingeniero del proyecto junto al disco colocado.\nConsulta la pérdida de puntos por personal anclado.\nPierde 1 [PI] punto.",
    "recursos": [
      ["Fe", 2],
      ["Al", 2],
      ["Tr", 1],
      ["En", 1]
    ],
    "operativos": [
      ["AS", 1]
    ],
    "eficiencia": "max",
    "destino": "completados"
  },
  {
    "id": "P054",
    "nombre": "Centro de calibración retroactiva",
    "descripcion": "Centro que usa registros históricos para detectar y corregir errores de calibración.",
    "revisada": 0,
    "tecnica_requiere": {
      "DAT": 1,
      "PRE": 1
    },
    "tecnica_otorga": {
      "PRE": 1
    },
    "tipo": "control",
    "puntos": "5 [PI]",
    "puntos_carta": 5,
    "puntos_capas": 0,
    "puntos_ingenieros": 0,
    "puntos_otros": 0,
    "copias": 1,
    "discos": -2,
    "bono": "2 [DP][CO] +2 [QD][MO] [=] 2[QU]",
    "disco_soporte": 2,
    "efecto": "[QD] Retira 2 de tus discos de celdas de [MO] Microondas de dos cuadrantes distintos para colocar un disco en 1 celda libre de [CO] Control del área de soporte de cada uno de esos cuadrantes.\nObtén 5 [PI] puntos.",
    "recursos": [
      ["Fe", 2],
      ["Al", 2],
      ["Nd", 1],
      ["Er", 1],
      ["Tr", 1],
      ["En", 4],
      ["MO", 2]
    ],
    "operativos": [
      ["IS", 1],
      ["IQ", 1]
    ],
    "eficiencia": "4",
    "destino": "completados"
  },
  {
    "id": "P055",
    "nombre": "Red de túneles de servicio",
    "descripcion": "Pasadizos internos que dan acceso a los equipos para inspección y reparación.",
    "revisada": 0,
    "tecnica_requiere": {
      "FAB": 1,
      "HAB": 1
    },
    "tecnica_otorga": {
      "FAB": 1
    },
    "tipo": "mantenimiento",
    "puntos": "0 [PI]",
    "puntos_carta": 0,
    "puntos_capas": 0,
    "puntos_ingenieros": -8,
    "puntos_otros": 0,
    "copias": 1,
    "discos": -2,
    "bono": "2 [DP][MN] +2 [QD][ES] [=][QU]",
    "disco_soporte": 2,
    "efecto": "[QD] Retira 2 de tus discos de celdas de [ES] Estructura de un cuadrante para colocar un disco en 2 celdas libres de [MN] Mantenimiento del área de soporte de ese cuadrante. Ancla los ingenieros del proyecto junto a cualquiera de ellos.\nConsulta la pérdida de puntos por personal anclado.",
    "recursos": [
      ["Fe", 6],
      ["Cu", 1],
      ["Tr", 1],
      ["ES", 2]
    ],
    "operativos": [
      ["AE", 2]
    ],
    "eficiencia": "max",
    "destino": "completados"
  },
  {
    "id": "P056",
    "nombre": "Brigada de propulsión iónica",
    "descripcion": "Brigada que se desplaza entre sectores en vehículos de propulsión iónica.",
    "revisada": 0,
    "tecnica_requiere": {
      "PROP": 1,
      "ELE": 1
    },
    "tecnica_otorga": {
      "PROP": 1
    },
    "tipo": "mantenimiento",
    "puntos": "2 [PI][/] [SI][ES][=][QU]",
    "puntos_carta": 0,
    "puntos_capas": 0,
    "puntos_ingenieros": -8,
    "puntos_otros": 6,
    "copias": 3,
    "discos": -2,
    "bono": "2 [DP][MN] +2 [QD][FV] \n ",
    "disco_soporte": 2,
    "efecto": "[QD] Retira 2 de tus discos de celdas de [FV] Fotovoltaica de un cuadrante para colocar un disco en 2 celdas libres de [MN] Mantenimiento del área de soporte de ese cuadrante. Ancla los ingenieros del proyecto junto a cualquiera de ellos. Luego gana 2 [PI] por cada celda de [ES] Estructura con un disco en ese cuadrante.\nConsulta la pérdida de puntos por personal anclado.",
    "recursos": [
      ["Fe", 4],
      ["Cu", 2],
      ["Ti", 2],
      ["Al", 1],
      ["Er", 1],
      ["Tr", 1],
      ["FV", 2]
    ],
    "operativos": [
      ["AE", 2]
    ],
    "eficiencia": "max",
    "destino": "completados"
  },
  {
    "id": "P057",
    "nombre": "Aditivo de nanobots microactuadores",
    "descripcion": "Aditivo ficticio con actuadores diminutos que compensan microdeformaciones en los materiales.",
    "revisada": 0,
    "tecnica_requiere": {
      "NANO": 2,
      "MAT": 1
    },
    "tecnica_otorga": {
      "NANO": 1,
      "MAT": 1
    },
    "tipo": "mantenimiento",
    "puntos": "+3 [PI] [/] [SI][RF] [=][QU]",
    "puntos_carta": 0,
    "puntos_capas": 0,
    "puntos_ingenieros": -4,
    "puntos_otros": 9,
    "copias": 1,
    "discos": -2,
    "bono": "2 [DP][MN] +2 [QD][ES] [=][QU]",
    "disco_soporte": 2,
    "efecto": "[QD] Retira 2 de tus discos de celdas de [ES] Estructura de un cuadrante para colocar un disco en 2 celdas libres de [MN] Mantenimiento del área de soporte de ese cuadrante y gana 3 [PI] por cada celda de [RF] Refrigeración con un disco en el mismo cuadrante.\nConsulta la pérdida de puntos por personal anclado.",
    "recursos": [
      ["Cu", 2],
      ["Si", 6],
      ["Al", 2],
      ["Nd", 1],
      ["Er", 1],
      ["Tr", 3],
      ["ES", 2]
    ],
    "operativos": [
      ["AQ", 1]
    ],
    "eficiencia": "4",
    "destino": "completados"
  },
  {
    "id": "P058",
    "nombre": "Núcleo de control multifísico",
    "descripcion": "Sistema que coordina la respuesta estructural, térmica y eléctrica de la esfera.",
    "revisada": 0,
    "tecnica_requiere": {
      "MAT": 1,
      "TER": 1,
      "ELE": 1
    },
    "tecnica_otorga": {
      "ELE": 1
    },
    "tipo": "mantenimiento",
    "puntos": "10 [PI]",
    "puntos_carta": 10,
    "puntos_capas": 0,
    "puntos_ingenieros": 0,
    "puntos_otros": 0,
    "copias": 1,
    "discos": -3,
    "bono": "1[QD][ES]+1[QD][TS]+1[QD][RF][=][SC]\n 2[DP][MN] [=][QU]",
    "disco_soporte": 2,
    "efecto": "[QD] Retira uno de tus discos de cada una de las capas [ES] Estructura, [TS] Transmisión y [RF] Refrigeración de un sector, para colocar un disco en 2 celdas libres de [MN] Mantenimiento del área de soporte de ese cuadrante.\nObtén 10 [PI] puntos.",
    "recursos": [
      ["Fe", 6],
      ["Ti", 3],
      ["Nd", 1],
      ["Tr", 1],
      ["En", 3],
      ["ES", 1],
      ["TS", 1],
      ["RF", 1]
    ],
    "operativos": [
      ["IS", 1],
      ["IE", 1]
    ],
    "eficiencia": "4",
    "destino": "completados"
  },
  {
    "id": "P059",
    "nombre": "Ascensores de mantenimiento radial",
    "descripcion": "Ascensores que trasladan técnicos y herramientas entre las capas de la esfera.",
    "revisada": 0,
    "tecnica_requiere": {
      "FAB": 1,
      "HAB": 1,
      "MAG": 1
    },
    "tecnica_otorga": {
      "PRE": 1
    },
    "tipo": "mantenimiento",
    "puntos": "3 [PI]",
    "puntos_carta": 3,
    "puntos_capas": 0,
    "puntos_ingenieros": -8,
    "puntos_otros": 0,
    "copias": 1,
    "discos": 0,
    "bono": "3 [DP][MN] [=] 3[QU]",
    "disco_soporte": 3,
    "efecto": "Coloca un disco en 3 celdas libres de [MN] Mantenimiento. Ancla los ingenieros del proyecto junto a cualquiera de ellos. Si el mapa tiene 3 cuadrantes o más, debe ser en 3 cuadrantes distintos.\nConsulta la pérdida de puntos por personal anclado.\nObtén 3 [PI] puntos.",
    "recursos": [
      ["Fe", 3],
      ["Cu", 3],
      ["Ti", 6],
      ["Al", 3],
      ["Tr", 4],
      ["En", 4]
    ],
    "operativos": [
      ["AE", 2]
    ],
    "eficiencia": "max",
    "destino": "completados"
  }
];

// Conservar los conjuntos originales aunque alguna carta haya cambiado de tipo.
window.sensores = ["P054","P055","P056","P057","P058","P061","P059","P063"].map(id => window.modulos.find(carta => carta.id === id));
window.control = ["P064","P065","P066","P067","P068","P069","P070","P071"].map(id => window.modulos.find(carta => carta.id === id));
window.mantenimiento = ["P072","P073","P074","P075","P076","P077","P078","P079","P080","P081","P082","P083"].map(id => window.modulos.find(carta => carta.id === id));
