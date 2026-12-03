window.modulosPlanetas = [
  {
    id: 'P201',
    revisada: 1,
    tecnica_requiere: { HAB: 1, SEN: 1 },
    "tecnica_otorga": {
      "PL": 1
    },
    nombre: 'Puesto avanzado',
    tipo: 'planeta',
    puntos: '1 [PI] [/] [SC]',
    bono: "1 [DA] / 1 [MS] [y] 1 [PC]",
    puntos_carta: 0,
    tecnica_tokens: 1,
    puntos_capas: 0,
    puntos_ingenieros: 0,
    puntos_otros: 5,
    discos_planeta: 1,
    copias: 1,
    efecto: '[DA] Coloca un disco en un planeta o toma 3 [MS] fichas de misión y coloca una junto a un disco tuyo en un planeta. \nLuego [PC] mira una carta a tu elección de ese planeta y obten 1 [PI] punto por cada seccion completa [SC] en la esfera.\nObtén 1 [FT] ficha de técnica.',
    etapas: [
      { m: { Ti: 2, Fe: 3, Al: 3, Si: 2 }, o: { AI: 1, Tr: 1, LJ: 1 } }
    ],
    destino: 'completados'
  },
  {
    id: 'P202',
    revisada: 1,
    nota_balance: 'Materiales y costos de las etapas 1 y 3 provisionales.',
    tecnica_requiere: { HAB: 2, BIO: 1 },
    "tecnica_otorga": {
      "PL": 1,
      "HAB": 1
    },
    nombre: 'Colonia en la zona habitable',
    tipo: 'planeta',
    puntos: '4 [PI] [/] [PR]',
    bono: "[PL] 3 [=] [TJ] 1 [DA] / 1 [MS] [y] 1 [PR]",
    puntos_carta: 0,
    tecnica_tokens: 0,
    puntos_capas: 0,
    puntos_ingenieros: 0,
    puntos_otros: 12,
    discos_planeta: 5,
    copias: 1,
    efecto: '[TJ] Todos los jugadores (incluido tú) pueden colocar un [DA] disco o una [MS] ficha de misión en el planeta 3. Toma una [MS] ficha de misión por cada jugador que lo haya hecho y coloca una de ellas junto a un disco tuyo en el planeta 4.\nSi hay cartas sin revelar en el planeta 3 obten 4 [PI] puntos y [PR] revela una carta.',
    etapas: [
      { m: { Ti: 4, Al: 3 }, o: { IE: 1, En: 2 } },
      { m: { }, o: { AI: 2, AQ: 1, Tr: 1, LJ: 1 } },
      { m: { C: 5, Si: 3 }, o: { Tr: 1, LJ: 1 } }
    ],
    destino: 'etapa:3'
  },
  {
    id: 'P203',
    revisada: 1,
    tecnica_requiere: { IA: 1, SEN: 1 },
    "tecnica_otorga": {
      "PL": 1
    },
    tecnica_tokens: 1,
    nombre: 'Sonda de sobrevuelo por asistencia planetaria',
    tipo: 'planeta',
    puntos: '0 [PI]',
    bono: '[PL] [NO] [=] 1 [DA] [y] 4 [PC] [y] 1 [MS]',
    puntos_carta: 0,
    puntos_capas: 0,
    puntos_ingenieros: 0,
    puntos_otros: 0,
    discos_planeta: 1,
    copias: 1,
    efecto: '[DA] Coloca un disco en un planeta que no tenga ningún disco. Luego [PC] mira una carta de cada planeta en orden ascendente, del planeta 1 al 4.\nLuego toma 1 [MS] ficha de misión y colócala junto a un disco de tu color en uno de esos planetas.\nObtén 1 [FT] ficha de técnica.',
    etapas: [
      { m: {Ti:1,  Cu:1, Al: 1, Si: 2 }, o: { Tr: 2 } }
    ],
    destino: 'completados'
  },
  {
    id: 'P204',
    revisada: 1,
    tecnica_requiere: { MAT: 1, HAB: 3, BIO: 2, TER: 1 },
    tecnica_otorga: { PL: 1, HAB: 1 },
    nombre: 'Proyecto Terraformación',
    tipo: 'planeta',
    puntos: '3 [PI] [=] [HP]<0',
    bono: '1 [DA] / 2 [MS] [y] 3[PC] [y] - 1[PC]',
    puntos_carta: 3,
    tecnica_tokens: 0,
    puntos_capas: 0,
    puntos_ingenieros: 0,
    puntos_otros: 8,
    discos_planeta: 2,
    copias: 1,
    efecto: '[DA] Coloca un disco en un planeta o toma 4 [MS] fichas de misión y coloca 2 de ellas junto a un disco tuyo en un planeta. Luego [PC] mira todas las cartas de ese planeta y descarta una de ellas. \nSi la carta descartada tenía HP negativa, gana 3 [PI] puntos inmediatos.',
    etapas: [
      { m: { Fe: 3, Al: 3, Si: 3 }, o: { IQ:2, En:4} },
      { m: { Ti:1, C: 2, Si: 1 }, o: { En:2, IQ:1, Tr: 1, LJ: 1 } }
    ],
    destino: 'completados'
  }
];
