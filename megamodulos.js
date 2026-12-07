window.modulos = [
  {
    "id": "P100",
    "descripcion": "Reactor que aprovecha el calor de la fusión de núcleos ligeros para generar electricidad.",
    "revisada": 1,
    "tecnica_requiere": {
      "NUC": 2,
      "MAT": 1,
      "TER": 2,
      "PRE": 2,
      "MAG": 3
    },
    "tecnica_otorga": {
      "MEG": 1
    },
    "nombre": "Centro de fusión nuclear",
    "tipo": "generador",
    "puntos": "25 [PV]",
    "puntos_carta": 25,
    "puntos_capas": 0,
    "puntos_ingenieros": 0,
    "puntos_otros": 20,
    "copias": 1,
    "discos": 0,
    "bono": "[TJ] [En][=<]9 [=] +3 [En] +2 [PI]",
    "disco_soporte": 0,
    "efecto": "Cada jugador con 9 [En] fichas de energía disponibles o menos recibe 3 [En] fichas de energía. Ganas 2 [PI] por cada jugador que las reciba.\nPuedes quitar todos los recursos [RE].\n[FJ] Al final de la partida, obtén 20 [PV] puntos de victoria.",
    "recursos": [
      ["Fe", 3],
      ["Cu", 3],
      ["Ti", 3],
      ["Nd", 2],
      ["En", 2],
      ["Al", 2, "renovable"],
      ["Nd", 1, "renovable"],
      ["En", 1, "renovable"]
    ],
    "operativos": [
      ["IQ", 1],
      ["IE", 1]
    ],
    "eficiencia": "4",
    "destino": "repetible"
  },
  {
    "id": "P101",
    "descripcion": "Lentes o espejos enfocan luz solar sobre celdas fotovoltaicas de alto rendimiento.",
    "revisada": 1,
    "tecnica_requiere": {
      "FOT": 3,
      "TER": 1,
      "MAT": 1
    },
    "tecnica_otorga": {
      "MEG": 1,
      "FOT": 1
    },
    "nombre": "Sistema fotovoltaico de concentración",
    "tipo": "fotovoltaico",
    "puntos": "20 [PV]",
    "puntos_carta": 20,
    "puntos_capas": 0,
    "puntos_ingenieros": 0,
    "puntos_otros": 0,
    "copias": 1,
    "discos": 8,
    "bono": "1-8 [DS][FV] [=]2[QU]",
    "disco_soporte": 0,
    "efecto": "Coloca un disco en todas las celdas libres de [FV] Fotovoltaica de 2 cuadrantes.\n[FJ] Al final de la partida, obtén 20 [PV] puntos de victoria.",
    "recursos": [
      ["Cu", 5],
      ["Si", 10],
      ["Ti", 5],
      ["Al", 5],
      ["Tr", 3],
      ["En", 4]
    ],
    "operativos": [
      ["IE", 1],
      ["IM", 1]
    ],
    "eficiencia": "4",
    "destino": "completados"
  },
  {
    "id": "P102",
    "descripcion": "Capas semiconductoras aprovechan distintas partes del espectro solar en una misma celda.",
    "revisada": 1,
    "tecnica_requiere": {
      "FOT": 2,
      "MAT": 1,
      "MIN": 1,
      "PRE": 1
    },
    "tecnica_otorga": {
      "MEG": 1
    },
    "nombre": "Células solares multiunión",
    "tipo": "fotovoltaico",
    "puntos": "15 [PV]",
    "puntos_carta": 15,
    "puntos_capas": 0,
    "puntos_ingenieros": 0,
    "puntos_otros": 0,
    "copias": 3,
    "discos": 4,
    "bono": "1-4 [DS][FV][AD] [=][QU]",
    "disco_soporte": 0,
    "efecto": "Coloca un disco en todas las celdas libres de [FV] Fotovoltaica de 1 cuadrante.\n[FJ] Al final de la partida, obtén 15 [PV] puntos de victoria.",
    "recursos": [
      ["Cu", 2],
      ["Si", 2],
      ["Ti", 2],
      ["Al", 2],
      ["Nd", 1],
      ["Tr", 2],
      ["En", 6]
    ],
    "operativos": [
      ["IM", 1],
      ["IQ", 1]
    ],
    "eficiencia": "4",
    "destino": "completados"
  },
  {
    "id": "P103",
    "descripcion": "Centro que coordina energía, transporte y mantenimiento entre sectores.",
    "revisada": 1,
    "tecnica_requiere": {
      "DAT": 1,
      "PRE": 2,
      "HAB": 1,
      "ELE": 2
    },
    "tecnica_otorga": {
      "MEG": 1
    },
    "nombre": "Centro de coordinación integral",
    "tipo": "control",
    "puntos": "1 [PV] [/] [DP]",
    "puntos_carta": 10,
    "puntos_capas": 0,
    "puntos_ingenieros": -4,
    "puntos_otros": 0,
    "copias": 1,
    "discos": 0,
    "bono": "2 [DP][CO]",
    "disco_soporte": 2,
    "efecto": "Coloca un disco en 2 celdas libres de [CO] Control de dos áreas de soporte distintas. Ancla un ingeniero del proyecto junto a cualquiera de los discos colocados.\nConsulta la pérdida de puntos por personal anclado.\n[FJ] Al final de la partida, obtén 1 [PV] por cada [DP] disco de cualquier jugador en cualquier área de soporte.",
    "recursos": [
      ["Fe", 2],
      ["Cu", 5],
      ["Al", 2],
      ["Er", 1],
      ["Tr", 2],
      ["En", 4]
    ],
    "operativos": [
      ["AE", 1]
    ],
    "eficiencia": "4",
    "destino": "completados"
  },
  {
    "id": "P104",
    "descripcion": "Taller móvil que lleva repuestos y herramientas por rieles hasta las zonas dañadas.",
    "revisada": 1,
    "tecnica_requiere": {
      "HAB": 1,
      "PRE": 3,
      "ELE": 3
    },
    "tecnica_otorga": {
      "MEG": 1
    },
    "nombre": "Plataforma de reparaciones sobre rieles",
    "tipo": "mantenimiento",
    "puntos": "+1 [PV] [/] [SI][ES]",
    "puntos_carta": 16,
    "puntos_capas": 0,
    "puntos_ingenieros": -8,
    "puntos_otros": -2,
    "copias": 1,
    "discos": 0,
    "bono": "4 [DP][MN] [=] 2 [QU]",
    "disco_soporte": 4,
    "efecto": "Coloca un disco en 4 celdas libres de [MN] Mantenimiento de dos áreas de soporte, 2 en cada una. Ancla los ingenieros del proyecto junto a cualquiera de ellos.\n[FJ] Al final de la partida, obtén 1 [PV] punto de victoria por cada celda de [ES] Estructura con un disco en ella.\nConsulta la pérdida de puntos por personal anclado.",
    "recursos": [
      ["Fe", 10],
      ["Cu", 4],
      ["Ti", 3],
      ["Al", 3],
      ["Nd", 3],
      ["Tr", 2],
      ["En", 4]
    ],
    "operativos": [
      ["AE", 2]
    ],
    "eficiencia": "4",
    "destino": "completados"
  },
  {
    "id": "P105",
    "descripcion": "Estación planetaria que impulsa vehículos equipados con velas mediante haces láser.",
    "revisada": 1,
    "tecnica_requiere": {
      "FOT": 1,
      "PRE": 2,
      "PROP": 1
    },
    "tecnica_otorga": {
      "MEG": 1,
      "PROP": 1
    },
    "nombre": "Estación de propulsión por láser dirigido",
    "tipo": "produccion",
    "puntos": "+1 [PV] [/] [Tr] [=<] 10",
    "puntos_carta": 10,
    "puntos_capas": 0,
    "puntos_ingenieros": 0,
    "puntos_otros": 20,
    "copias": 1,
    "discos": 0,
    "bono": "+4 [Tr] [RE]",
    "disco_soporte": 0,
    "efecto": "Obtén 4 [Tr] Transporte de la reserva.\nPuedes quitar todos los recursos [RE].\n[FJ] Al final de la partida, obtén 1 [PV] punto de victoria por cada [Tr] Transporte en la reserva de transporte de todos los jugadores, hasta un máximo de 10.",
    "recursos": [
      ["Cu", 3],
      ["Ti", 5],
      ["Nd", 1],
      ["Er", 1],
      ["En", 3],
      ["En", 5, "renovable"]
    ],
    "operativos": [
      ["IS", 2]
    ],
    "eficiencia": "4",
    "destino": "repetible"
  },
  {
    "id": "P106",
    "descripcion": "Entramado de nanotubos de carbono diseñado para soportar cargas con muy poca masa.",
    "revisada": 1,
    "tecnica_requiere": {
      "NANO": 1,
      "PRE": 1
    },
    "tecnica_otorga": {
      "MEG": 1
    },
    "nombre": "Estructura de nanotubos de carbono",
    "tipo": "estructura",
    "puntos": "10 [PV]",
    "puntos_carta": 10,
    "puntos_capas": 0,
    "puntos_ingenieros": 0,
    "puntos_otros": 0,
    "copias": 1,
    "discos": 8,
    "bono": "8 [DS][ES]",
    "disco_soporte": 0,
    "efecto": "Coloca un disco en 8 celdas libres de [ES] Estructura.\n[FJ] Al final de la partida, obtén 10 [PV] puntos de victoria.",
    "recursos": [
      ["Al", 2],
      ["C", 20],
      ["Nd", 1],
      ["Tr", 2],
      ["En", 4]
    ],
    "operativos": [
      ["IQ", 1]
    ],
    "eficiencia": "4",
    "destino": "completados"
  },
  {
    "id": "P107",
    "descripcion": "Celdas de película delgada que usan perovskitas para absorber la luz solar.",
    "revisada": 1,
    "tecnica_requiere": {
      "FOT": 1,
      "MAT": 1,
      "NANO": 1
    },
    "tecnica_otorga": {
      "MEG": 1
    },
    "nombre": "Células solares de perovskita",
    "tipo": "fotovoltaico",
    "puntos": "10 [PV]",
    "puntos_carta": 10,
    "puntos_capas": 0,
    "puntos_ingenieros": 0,
    "puntos_otros": 0,
    "copias": 1,
    "discos": 8,
    "bono": "8 [DS][FV] [=<]3[QU][AD]",
    "disco_soporte": 0,
    "efecto": "Coloca un disco en 8 celdas libres de [FV] Fotovoltaica en [=<]3[QU]. Si usas varios cuadrantes, deben ser adyacentes.\n[FJ] Al final de la partida, obtén 10 [PV] puntos de victoria.",
    "recursos": [
      ["Cu", 6],
      ["Si", 7],
      ["Al", 7],
      ["C", 5],
      ["Tr", 2],
      ["En", 6]
    ],
    "operativos": [
      ["IQ", 2]
    ],
    "eficiencia": "4",
    "destino": "completados"
  },
  {
    "id": "P108",
    "descripcion": "Celdas de arseniuro de galio que convierten luz solar en electricidad con alta eficiencia.",
    "revisada": 1,
    "tecnica_requiere": {
      "FOT": 1,
      "MAT": 1,
      "PRE": 1
    },
    "tecnica_otorga": {
      "MEG": 1
    },
    "nombre": "Células solares de arseniuro de galio",
    "tipo": "fotovoltaico",
    "puntos": "15 [PV]",
    "puntos_carta": 15,
    "puntos_capas": 0,
    "puntos_ingenieros": 0,
    "puntos_otros": 0,
    "copias": 1,
    "discos": 7,
    "bono": "1-8 [DS][FV] [=<]2[QU][AD]",
    "disco_soporte": 0,
    "efecto": "Coloca un disco en todas las celdas libres de [FV] Fotovoltaica en [=<]2[QU]. Si usas dos cuadrantes, deben ser adyacentes.\n[FJ] Al final de la partida, obtén 10 [PV] puntos de victoria.",
    "recursos": [
      ["Cu", 2],
      ["Si", 10],
      ["Ti", 2],
      ["Al", 2],
      ["Nd", 2],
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
    "id": "P109",
    "descripcion": "Sistema ficticio de mando remoto inspirado en la transferencia de estados cuánticos.",
    "revisada": 1,
    "tecnica_requiere": {
      "CUA": 2,
      "MAG": 1,
      "FOT": 1,
      "ELE": 1
    },
    "tecnica_otorga": {
      "MEG": 1,
      "CUA": 1
    },
    "nombre": "Control remoto por teletransportación cuántica",
    "tipo": "control",
    "puntos": "17 [PV]",
    "puntos_carta": 17,
    "puntos_capas": 0,
    "puntos_ingenieros": 0,
    "puntos_otros": 0,
    "copias": 1,
    "discos": 3,
    "bono": "1 [DP][CO] + 3 [DS][MO] [=] [QU]",
    "disco_soporte": 1,
    "efecto": "Coloca un disco en 1 celda libre de [CO] Control de un área de soporte y coloca un disco en 3 celdas libres de [MO] Microondas del mismo cuadrante.\n[FJ] Al final de la partida, obtén 10 [PV] puntos de victoria.",
    "recursos": [
      ["Fe", 3],
      ["Si", 2],
      ["Ti", 2],
      ["Al", 3],
      ["Nd", 2],
      ["Er", 1],
      ["Tr", 3],
      ["En", 3]
    ],
    "operativos": [
      ["IQ", 1],
      ["IE", 1]
    ],
    "eficiencia": "4",
    "destino": "completados"
  },
  {
    "id": "P110",
    "descripcion": "Jardines que regulan luz, temperatura y riego para sostener su propio microclima.",
    "revisada": 1,
    "tecnica_requiere": {
      "BIO": 1,
      "HAB": 1,
      "TER": 1
    },
    "tecnica_otorga": {
      "MEG": 1,
      "BIO": 1
    },
    "nombre": "Jardines bioclimáticos",
    "tipo": "mantenimiento",
    "puntos": "20 [PV]",
    "puntos_carta": 20,
    "puntos_capas": 0,
    "puntos_ingenieros": 0,
    "puntos_otros": 9,
    "copias": 1,
    "discos": 0,
    "bono": "2 [DH][MN] [=][QU] - 3 [AI]",
    "disco_soporte": 0,
    "efecto": "Coloca un disco en 2 celdas libres de [MN] Mantenimiento sin cobrar bonos de colocación. Luego puedes retirar hasta 3 [AI] ingenieros anclados de cualquier número de celdas con discos de tu color del mismo cuadrante y devolverlos a la reserva de ingenieros correspondiente.\n[FJ] Al final de la partida, obtén 20 [PV] puntos de victoria.",
    "recursos": [
      ["Cu", 2],
      ["Si", 3],
      ["Ti", 1],
      ["Al", 2],
      ["Nd", 1],
      ["Er", 1],
      ["Tr", 2],
      ["En", 4]
    ],
    "operativos": [
      ["IE", 1],
      ["IQ", 1]
    ],
    "eficiencia": "4",
    "destino": "completados"
  },
  {
    "id": "P114",
    "descripcion": "Instalación con equipos adaptados al ejercicio y al descanso en microgravedad.",
    "revisada": 1,
    "tecnica_requiere": {
      "HAB": 2
    },
    "tecnica_otorga": {
      "MEG": 1,
      "HAB": 1
    },
    "nombre": "Gimnasio y spa de gravedad cero",
    "tipo": "mantenimiento",
    "puntos": "1 [PV] [/] [AI]",
    "puntos_carta": 10,
    "puntos_capas": 0,
    "puntos_ingenieros": 0,
    "puntos_otros": 0,
    "copias": 1,
    "discos": 0,
    "bono": "2 [DH][MN]",
    "disco_soporte": 0,
    "efecto": "Coloca un disco en 2 celdas libres de [MN] Mantenimiento sin cobrar bonos de colocación.\n[FJ] Al final de la partida, obtén 1 [PV] por cada [AI] ingeniero anclado de cualquier jugador.",
    "recursos": [
      ["Fe", 3],
      ["Cu", 2],
      ["Si", 2],
      ["Ti", 1],
      ["Al", 2],
      ["Tr", 2],
      ["En", 2]
    ],
    "operativos": [
      ["IE", 1]
    ],
    "eficiencia": "max",
    "destino": "completados"
  },
  {
    "id": "P111",
    "descripcion": "Instrumentos que miden la densidad, energía y composición de las partículas solares.",
    "revisada": 1,
    "tecnica_requiere": {
      "MAG": 1,
      "PRE": 1,
      "FOT": 1
    },
    "tecnica_otorga": {
      "MEG": 1
    },
    "nombre": "Analizadores de plasma solar",
    "tipo": "sensores",
    "puntos": "18 [PV]",
    "puntos_carta": 18,
    "puntos_capas": 0,
    "puntos_ingenieros": -4,
    "puntos_otros": 0,
    "copias": 1,
    "discos": 0,
    "bono": "2 [DP][SN]",
    "disco_soporte": 2,
    "efecto": "Coloca un disco en 2 celdas libres de [SN] Sensores de dos áreas de soporte distintas. Ancla un ingeniero del proyecto junto a cualquiera de los discos colocados.\n[FJ] Al final de la partida, obtén 10 [PV] puntos de victoria.\nConsulta la pérdida de puntos por personal anclado.",
    "recursos": [
      ["Cu", 4],
      ["Si", 5],
      ["Ti", 2],
      ["Al", 2],
      ["Nd", 2],
      ["Tr", 2],
      ["En", 4]
    ],
    "operativos": [
      ["AM", 1],
      ["IS", 1]
    ],
    "eficiencia": "4",
    "destino": "completados"
  },
  {
    "id": "P112",
    "descripcion": "Sensores detectan actividad solar y activan la protección de sectores expuestos.",
    "revisada": 1,
    "balance_pendiente": [
      "Se mantienen los tres ingenieros de la etapa con mayor dotación y los dos anclajes del original. Confirmar que se anclan un químico y un ingeniero en sistemas."
    ],
    "tecnica_requiere": {
      "MAT": 1,
      "MAG": 1,
      "PRE": 1,
      "HAB": 1
    },
    "tecnica_otorga": {
      "MEG": 1
    },
    "nombre": "Anticipación y blindaje contra llamaradas solares",
    "tipo": "mantenimiento",
    "puntos": "15 [PV]",
    "puntos_carta": 15,
    "puntos_capas": 0,
    "puntos_ingenieros": -8,
    "puntos_otros": -2,
    "copias": 1,
    "discos": 4,
    "bono": "4 [DP][MN] 4[DS][ES] [=]2-6[QU]",
    "disco_soporte": 4,
    "efecto": "Coloca un disco en 4 celdas libres de [MN] Mantenimiento y coloca un disco en 4 celdas libres de [ES] Estructura. Debes colocar por lo menos 1 disco en cada cuadrante.\n[FJ] Al final de la partida, obtén 20 [PV] puntos de victoria.\nConsulta la pérdida de puntos por personal anclado.",
    "recursos": [
      ["Cu", 5],
      ["Si", 5],
      ["Ti", 5],
      ["Al", 3],
      ["Nd", 6],
      ["Tr", 1],
      ["En", 3]
    ],
    "operativos": [
      ["IQ", 1],
      ["AQ", 1],
      ["AS", 1]
    ],
    "eficiencia": "4",
    "destino": "completados"
  },
  {
    "id": "P113",
    "descripcion": "Sensores rastrean micrometeoritos y un láser vaporiza parte de su superficie para desviarlos.",
    "revisada": 1,
    "tecnica_requiere": {
      "FOT": 1,
      "PRE": 1,
      "DAT": 1,
      "HAB": 1
    },
    "tecnica_otorga": {
      "MEG": 1
    },
    "nombre": "Detección y ablación láser de micrometeoritos",
    "tipo": "mantenimiento",
    "puntos": "30 [PV]",
    "puntos_carta": 30,
    "puntos_capas": 0,
    "puntos_ingenieros": -8,
    "puntos_otros": 0,
    "copias": 1,
    "discos": 4,
    "bono": "2 [DP][MN]  [=][QU] [y] 1-4 [DS][MO] [=][QU]",
    "disco_soporte": 2,
    "efecto": "Coloca un disco en 2 celdas libres de [MN] Mantenimiento de un área de soporte y coloca un disco en todas las celdas libres de [MO] Microondas de otro cuadrante.\n[FJ] Al final de la partida, obtén 20 [PV] puntos de victoria.\nConsulta la pérdida de puntos por personal anclado.",
    "recursos": [
      ["Cu", 5],
      ["Si", 5],
      ["Ti", 2],
      ["Al", 6],
      ["Nd", 4],
      ["Er", 2],
      ["Tr", 1],
      ["En", 3]
    ],
    "operativos": [
      ["AM", 1],
      ["AS", 1]
    ],
    "eficiencia": "4",
    "destino": "completados"
  },
  {
    "id": "P115",
    "descripcion": "Un motor Stirling transforma calor solar concentrado en movimiento para generar electricidad.",
    "revisada": 1,
    "tecnica_requiere": {
      "FOT": 1,
      "FAB": 1,
      "TER": 1
    },
    "tecnica_otorga": {
      "MEG": 1
    },
    "nombre": "Generador Stirling de concentración solar",
    "tipo": "refrigeracion",
    "puntos": "10 [PV]",
    "puntos_carta": 10,
    "puntos_capas": 0,
    "puntos_ingenieros": 0,
    "puntos_otros": 0,
    "copias": 2,
    "discos": 12,
    "bono": "4 [DS][FV] [AD] 4 [DS][RF] [AD] 4 [DS][TS]",
    "disco_soporte": 0,
    "efecto": "Coloca un disco en 4 celdas libres de [FV] Fotovoltaica, en 4 celdas libres de [RF] Refrigeración y en 4 celdas libres de [TS] Transmisión; cada disco debe ser adyacente a otro disco colocado por este proyecto.\n[FJ] Al final de la partida, obtén 10 [PV] puntos de victoria.",
    "recursos": [
      ["Fe", 5],
      ["Cu", 5],
      ["Si", 5],
      ["Ti", 5],
      ["Al", 7],
      ["Er", 2],
      ["Tr", 2],
      ["En", 4]
    ],
    "operativos": [
      ["IM", 2]
    ],
    "eficiencia": "4",
    "destino": "completados"
  },
  {
    "id": "P116",
    "descripcion": "Óptica de precisión mantiene el haz láser concentrado hasta un receptor lejano.",
    "revisada": 1,
    "tecnica_requiere": {
      "FOT": 1,
      "PRE": 1,
      "TER": 1
    },
    "tecnica_otorga": {
      "MEG": 1
    },
    "nombre": "Transmisor láser de haz estrecho",
    "tipo": "microondas",
    "puntos": "20 [PV]",
    "puntos_carta": 20,
    "puntos_capas": 0,
    "puntos_ingenieros": 0,
    "puntos_otros": 0,
    "copias": 2,
    "discos": 8,
    "bono": "1-8 [DS][MO] [=] 2 [QU][AD]",
    "disco_soporte": 0,
    "efecto": "Coloca un disco en todas las celdas libres de [MO] Microondas de dos cuadrantes distintos adyacentes.\n[FJ] Al final de la partida, obtén 20 [PV] puntos de victoria.",
    "recursos": [
      ["Cu", 5],
      ["Si", 5],
      ["Ti", 3],
      ["Al", 5],
      ["Nd", 2],
      ["Er", 1],
      ["Tr", 2],
      ["En", 4]
    ],
    "operativos": [
      ["IQ", 1],
      ["IE", 1],
      ["IS", 1]
    ],
    "eficiencia": "4",
    "destino": "completados"
  },
  {
    "id": "P117",
    "descripcion": "Complejo residencial con servicios de alta gama dentro de la esfera.",
    "revisada": 1,
    "tecnica_requiere": {
      "HAB": 3,
      "BIO": 1
    },
    "tecnica_otorga": {
      "MEG": 1,
      "HAB": 1
    },
    "nombre": "Urbanización de lujo interna",
    "tipo": "recursoshumanos",
    "puntos": "0 [PV]",
    "puntos_carta": 0,
    "puntos_capas": -9,
    "puntos_ingenieros": 30,
    "puntos_otros": 0,
    "copias": 1,
    "discos": 0,
    "bono": "-4 [AI] [RE] [=] [OP] +7 [Di]",
    "disco_soporte": 0,
    "efecto": "[QD] Retira uno de tus discos de una celda de [ES] Estructura o [FV] Fotovoltaico y devuelve hasta 4 [AI] ingenieros anclados a la reserva.\nOtros jugadores pueden ofrecerte $7 para que quites uno de sus ingenieros ($7 por ingeniero, uno por oponente por ronda, si aceptas es vinculante).\nPuedes quitar todos los recursos [RE].",
    "recursos": [
      ["Fe", 7],
      ["Si", 4],
      ["Al", 3],
      ["Nd", 1],
      ["En", 3],
      ["En", 2, "renovable"],
      ["ES/FV", 1, "renovable"]
    ],
    "operativos": [
      ["IE", 2],
      ["IS", 1]
    ],
    "eficiencia": "4",
    "destino": "repetible"
  }
];