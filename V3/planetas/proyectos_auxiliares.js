const proyectosAuxiliares = [
  {
    "id": "P026",
    "descripcion": "Paneles que alimentan los equipos locales con electricidad de origen solar.",
    "revisada": 1,
    // Duda de reglas: cómo aplicar el regreso a la mano desde el tablero auxiliar.
    "tecnica_requiere": {
      "FOT": 1
    },
    "tecnica_otorga": {},
    "tecnica_tokens": 1,
    "nombre": "Paneles solares",
    "tipo": "generador",
    "puntos": "0 [PI]",
    "puntos_carta": 0,
    "puntos_capas": 0,
    "puntos_ingenieros": 0,
    "puntos_otros": 3,
    "copias": 1,
    "discos": 0,
    "bono": "+3 [PE]",
    "disco_soporte": 0,
    "efecto": "Aumenta en 3 tu [PE] producción de energía.\nObtén 1 [FT] ficha de técnica.\nPuedes volver a colocar el cubo en la etapa 1.",
    "destino": "etapa:1",
    "etapas": [
      {
        "m": {
          "Si": 2,
          "Al": 1,
          "Cu": 1
        },
        "o": {
          "IM": 1,
          "En": 1
        }
      }
    ]
  },
  {
    id: 'P200',
    revisada: 1,
    tecnica_requiere: { HAB: 1, SEN: 1 },
    "tecnica_otorga": {
    },
    nombre: 'Construir puesto avanzado',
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
    efecto: '[DA] Coloca un disco en un planeta que no tenga ningún disco de tu color. \nLuego [PC] mira una carta a tu elección de ese planeta y obten 1 [PI] punto por cada seccion completa [SC] en la esfera.\nObtén 1 [FT] ficha de técnica.\nPuedes volver a colocar el cubo en la etapa 1.',
    etapas: [
      { m: { Ti: 2, Fe: 3, Al: 3, Si: 2 }, o: { AI: 1, Tr: 1, LJ: 1 } }
    ],
    destino: 'etapa:1'
  },
  {
    id: 'P201',
    revisada: 1,
    tecnica_requiere: { PL: 1 },
    "tecnica_otorga": {
    },
    nombre: 'Activar puesto avanzado',
    tipo: 'planeta',
    puntos: '0 [PI]',
    bono: '0 [PI]',
    puntos_carta: 0,
    tecnica_tokens: 0,
    puntos_capas: 0,
    puntos_ingenieros: 0,
    puntos_otros: 0,
    discos_planeta: 1,
    copias: 1,
    efecto: 'Toma 3 [MS] fichas de misión y coloca una junto a un disco tuyo en un planeta. \nLuego [PC] mira una carta a tu elección de ese planeta.\nPuedes volver a colocar el cubo en la etapa 1.',
    etapas: [
      { m: { Fe: 3, Al: 1 }, o: { En: 1, Tr: 1, LJ: 1 } }
    ],
    destino: 'etapa:1'
  },
];
