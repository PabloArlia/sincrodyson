window.misiones = [
  ...[
    ['ES', 'Estructura'], ['FV', 'Fotovoltaica'], ['TS', 'Transmisión'],
    ['RF', 'Refrigeración'], ['MO', 'Microondas']
  ].map(([capa, nombre], i) => ({
    id: `M${String(i + 1).padStart(2, '0')}`,
    nombre: `Construcción: ${nombre}`,
    texto: `Coloca un disco en 1 celda libre de la capa ${nombre}.`,
    condicion: `[DS] [${capa}]`, puntos: '2 [PI]', postergar: '-1 [PI] ó [RC][/2]', evento: true
  })),
  {
    id: 'M06', nombre: 'Completar un sector',
    texto: 'Coloca un disco en 1 celda libre que complete un sector.',
    condicion: '[DS] [SC]', puntos: '5 [PI]', postergar: '-1 [PI] ó [RC][/2]', evento: null
  },
  {
    id: 'M07', nombre: 'Área de soporte',
    texto: 'Coloca un disco en 1 celda libre de un área de soporte.',
    condicion: '[DS] [SP]', puntos: '4 [PI]', postergar: '-1 [PI] ó [RC][/2] ', evento: null
  },
  {
    id: 'M08', nombre: 'Sensores completos',
    texto: 'Coloca un disco en la última celda libre de sensores. Gana 6 PI por cada disco de tu color en celdas de sensores.',
    condicion: '[DS] [SN]', puntos: '6 [PI] / [DS] [SN]', postergar: '-1 [PI] ó [RC][/2]', evento: null
  },
  ...[
    ['ES', 'Estructura'], ['FV', 'Fotovoltaica'], ['TS', 'Transmisión'],
    ['RF', 'Refrigeración'], ['MO', 'Microondas']
  ].map(([capa, nombre], i) => ({
    id: `M${String(i + 9).padStart(2, '0')}`,
    nombre: `Última celda: ${nombre}`,
    texto: `Coloca un disco en la última celda libre de la capa ${nombre} de un sector. Gana 1 PI por cada disco propio en esa capa de ese sector.`,
    condicion: `[DS] [${capa}] [SE]`, puntos: `1 [PI] / [DS] [${capa}] [SE]`, postergar: '-1 [PI] ó [RC][/2]', evento: null
  })),
  {
    id: 'M14', nombre: 'Presencia en el cuadrante',
    texto: 'Coloca un disco en 1 celda libre de un cuadrante donde todav?a no tengas discos.',
    condicion: '[DS] Cuadrante sin discos propios', puntos: '3 [PI]', postergar: '-1 [PI] ? [RC][/2]', evento: null
  },
  {
    id: 'M15', nombre: 'Expansi?n por capas',
    texto: 'Coloca un disco en 1 celda libre de una capa donde todav?a no tengas discos.',
    condicion: '[DS] Capa sin discos propios', puntos: '3 [PI]', postergar: '-1 [PI] ? [RC][/2]', evento: null
  },
  {
    id: 'M16', nombre: 'Construcci?n conjunta',
    texto: 'Coloca un disco en 1 celda libre de un sector que ya tenga al menos un disco de otro jugador.',
    condicion: '[DS] [SE] Disco de otro jugador', puntos: '2 [PI]', postergar: '-1 [PI] ? [RC][/2]', evento: null
  },
  {
    id: 'M17', nombre: 'Sector propio',
    texto: 'Coloca un disco en 1 celda libre de un sector que ya tenga al menos 2 discos propios.',
    condicion: '[DS] [SE] 2 discos propios', puntos: '3 [PI]', postergar: '-1 [PI] ? [RC][/2]', evento: null
  },
  {
    id: 'M18', nombre: 'Primera piedra',
    texto: 'Coloca un disco en 1 celda libre de un sector vac?o.',
    condicion: '[DS] [SE] Sector vac?o', puntos: '2 [PI]', postergar: '-1 [PI] ? [RC][/2]', evento: null
  },
  {
    id: 'M19', nombre: 'Diversidad de capas',
    texto: 'Coloca un disco en 1 celda libre y termina con discos propios en al menos 3 capas distintas del mismo cuadrante.',
    condicion: '[DS] 3 capas en un cuadrante', puntos: '4 [PI]', postergar: '-1 [PI] ? [RC][/2]', evento: null
  },
  {
    id: 'M20', nombre: 'Vecinos de capa',
    texto: 'Coloca un disco en 1 celda libre adyacente a un disco de otro jugador en el mismo sector.',
    condicion: '[DS] [SE] Adyacente a otro jugador', puntos: '3 [PI]', postergar: '-1 [PI] ? [RC][/2]', evento: null
  },
  {
    id: 'M21', nombre: 'Cierre compartido',
    texto: 'Coloca un disco en 1 celda libre que complete un sector donde haya discos de al menos otro jugador.',
    condicion: '[DS] [SC] Disco de otro jugador', puntos: '5 [PI]', postergar: '-1 [PI] ? [RC][/2]', evento: null
  },
  {
    id: 'M22', nombre: 'Mesa de tres',
    texto: 'Coloca un disco en 1 celda libre de un sector que ya tenga discos de al menos otros 2 jugadores.',
    condicion: '[DS] [SE] 2 otros jugadores', puntos: '4 [PI]', postergar: '-1 [PI] ? [RC][/2]', evento: null
  },
  {
    id: 'M23', nombre: 'Empate t?cnico',
    texto: 'Coloca un disco en 1 celda libre de un sector y termina con la misma cantidad de discos propios que otro jugador en ese sector.',
    condicion: '[DS] [SE] Empate de discos', puntos: '3 [PI]', postergar: '-1 [PI] ? [RC][/2]', evento: null
  },
  {
    id: 'M24', nombre: 'Apoyo a la construcci?n',
    texto: 'Coloca un disco en 1 celda libre del ?rea de soporte de un cuadrante donde otro jugador tenga al menos un disco en un sector.',
    condicion: '[DS] [SP] Disco de otro jugador', puntos: '3 [PI]', postergar: '-1 [PI] ? [RC][/2]', evento: null
  },
  {
    id: 'M25', nombre: 'Construcci?n plural',
    texto: 'Coloca un disco en 1 celda libre de un sector y termina con discos de al menos 3 jugadores distintos en ese sector.',
    condicion: '[DS] [SE] 3 jugadores', puntos: '4 [PI]', postergar: '-1 [PI] ? [RC][/2]', evento: null
  }
];
