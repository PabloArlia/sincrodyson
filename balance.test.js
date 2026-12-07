const fs=require('node:fs');
const vm=require('node:vm');
const assert=require('node:assert/strict');

const nodos=new Map();
const eventos={};
const panel={style:{},setAttribute(){},getBoundingClientRect(){return {width:360,height:420}}};

function nodo(){
 return {innerHTML:'',options:[],checked:false,eventos:{},classList:{add(){},remove(){},toggle(){}},
  addEventListener(tipo,fn){this.eventos[tipo]=fn;}};
}
function plantilla(){
 const costos={classList:{toggle(){}},removeAttribute(){},append(){},innerHTML:''};
 const elemento={innerHTML:'',content:{firstElementChild:{
  classList:{remove(){},toggle(){}},
  querySelector(selector){return selector==='.stages'?costos:{};},
  get outerHTML(){return elemento.innerHTML+costos.innerHTML;}
 }}};
 return elemento;
}
const ctx={URL,addEventListener(){},localStorage:{getItem(){return null;},setItem(){}},document:{
 currentScript:{src:'file:///cartas.js'},
 documentElement:{clientWidth:1000,style:{setProperty(){}}},
 body:{append(){}},
 createElement(tipo){return tipo==='template'?plantilla():panel;},
 addEventListener(tipo,fn){eventos[tipo]=fn;},
 getElementById(id){
  if(!nodos.has(id))nodos.set(id,nodo());
  return nodos.get(id);
 }
}};
ctx.window=ctx;
ctx.document.getElementById('module-set').value='modulos';
ctx.document.getElementById('trial-card').value='P001';
ctx.document.getElementById('colors').checked=true;
vm.createContext(ctx);

function cargarPagina(pagina,contexto){
 const html=fs.readFileSync(pagina,'utf8');
 for(const [,archivo,codigo] of html.matchAll(/<script(?: src="\.\/([^"]+)")?>([\s\S]*?)<\/script>/g)){
  vm.runInContext(archivo?fs.readFileSync(archivo,'utf8'):codigo,contexto,{filename:archivo||pagina});
 }
 return html;
}
cargarPagina('modulos.html',ctx);

const modulos=vm.runInContext('modulosTecnica',ctx);
const megamodulos=vm.runInContext('megamodulosTecnica',ctx);
const proyectosDefecto=ctx.modulosDefecto;
const sheet=ctx.document.getElementById('sheet');
const cantidadCartas=()=>[...sheet.innerHTML.matchAll(/<article class="card\b/g)].length;
assert(modulos.length>0&&megamodulos.length>0);
assert.equal(cantidadCartas(),modulos.length);
assert(!sheet.innerHTML.includes('NaN'));

const paraBalance=m=>({...m,etapas:ctx.etapasCarta(m).map(ctx.etapaParaBalance),etapasPorEficiencia:ctx.etapasPorEficiencia(m)});
for(const carta of [...modulos,...megamodulos,...proyectosDefecto]){
 const m=paraBalance(carta), balance=ctx.balanceModulo(m);
 for(const campo of ['puntos_carta','puntos_capas','puntos_ingenieros'])assert(Number.isFinite(m[campo]),m.id);
 assert.equal(Object.values(balance.costosOperativos).reduce((a,v)=>a+v,0),balance.operativos);
 if(m.puntos_otros===null){
  assert.equal(balance.base,null);
  assert.equal(balance.coef,null);
 }else{
  assert.equal(balance.base,m.puntos_carta+m.puntos_capas+m.puntos_ingenieros+(m.puntos_otros||0)+3*m.discos+9*m.disco_soporte);
 }
 const tarjeta=ctx.renderSimplificado(carta);
 const totalRecursos=carta.recursos.reduce((total,[,cantidad])=>total+cantidad,0);
 assert(tarjeta.includes(`<span class="card-id">${carta.id}</span>(${totalRecursos})</div>`),carta.id);
 assert(tarjeta.includes('data-balance="'+ctx.escapeHTML(ctx.diagnosticoBalance(m,balance))+'"'));
 assert.equal(tarjeta.includes('aria-label="Renovable"'),carta.destino==='repetible');
}
const p013=ctx.balanceModulo(paraBalance(modulos.find(carta=>carta.id==='P013')));
assert.equal(p013.costosOperativos.energia,4);
assert.equal(p013.etapas,2);
assert.equal(p013.factor,ctx.factorEtapa**2);
const prueba=modulos.find(carta=>carta.id==='P001');
const recursosPrueba=prueba.recursos.map(([id,cantidad,...etiqueta])=>[id,cantidad+1,...etiqueta]);
const totalPrueba=recursosPrueba.reduce((total,[,cantidad])=>total+cantidad,0);
const vistaPrueba=ctx.renderSimplificado({...prueba,etapas:[{m:recursosPrueba,o:prueba.operativos}]});
assert(vistaPrueba.includes(`<span class="card-id">P001</span>(${totalPrueba})</div>`));
ctx.document.getElementById('module-set').value='mega';
ctx.draw();
assert.equal(cantidadCartas(),megamodulos.length);
ctx.document.getElementById('module-set').value='ambos';
ctx.draw();
assert.equal(cantidadCartas(),modulos.length+megamodulos.length);
ctx.document.getElementById('module-set').value='defecto';
ctx.draw();
assert.equal(cantidadCartas(),proyectosDefecto.length);

const carta={dataset:{balance:'Diagnóstico de prueba'},setAttribute(){},removeAttribute(){},contains(){return false}};
const hijo={closest(){return carta}};
eventos.pointerover({target:hijo,clientX:900,clientY:700});
assert.equal(panel.hidden,false);
assert.equal(panel.textContent,'Diagnóstico de prueba');
assert(Number.parseFloat(panel.style.left)>=12);
assert(Number.parseFloat(panel.style.top)+420<=768);
eventos.pointerout({relatedTarget:null});
assert.equal(panel.hidden,true);
eventos.pointerover({target:hijo,clientX:100,clientY:100});
eventos.keydown({key:'Escape'});
assert.equal(panel.hidden,true);
// Una carta sintética permite comprobar precios y sumas sin reflejar los datos migrados.
const muestra={id:'TEST',nombre:'Diagnóstico',etapas:[{m:{Fe:2,Cu:1},o:{En:2,Tr:1,IE:1}},{m:{Ti:1},o:{}}],puntos_carta:10,puntos_capas:8,puntos_ingenieros:-8,puntos_otros:0,discos:-1,disco_soporte:2};
const b=ctx.balanceModulo(muestra);
assert.equal(b.materiales,11);
assert.equal(b.operativos,15);
assert.equal(b.costosOperativos.ingenieros,4);
assert.equal(b.costosOperativos.energia,4);
assert.equal(b.costosOperativos.transporte,7);
assert.equal(b.costosOperativos.otros,0);
assert.equal(b.costo,26);
assert.equal(b.aproximados,10);
assert.equal(b.discos,-3);
assert.equal(b.soporte,18);
assert.equal(b.base,25);
assert.equal(b.costoAjustado,26*ctx.factorEtapa**2);
assert.equal(b.coef,b.costoAjustado/25);
const diagnostico=ctx.diagnosticoBalance(muestra,b);
assert(!diagnostico.includes('Costo de operativos:'));
assert(!diagnostico.includes('Puntos aproximados (suma):'));

const espacios=[];
const ctxTablero={URL,addEventListener(){},document:{
 ...ctx.document,getElementById(){return null;},addEventListener(){},querySelectorAll(){return espacios;}
}};
ctxTablero.window=ctxTablero;
vm.createContext(ctxTablero);
const tablero=fs.readFileSync('tablero-jugador.html','utf8');
for(const [,proyecto] of tablero.matchAll(/data-proyecto="([^"]+)"/g))espacios.push({dataset:{proyecto}});
cargarPagina('tablero-jugador.html',ctxTablero);
assert.deepEqual(espacios.map(({dataset})=>dataset.proyecto).sort(),Array.from(proyectosDefecto,carta=>carta.id).sort());
for(const {dataset:{proyecto},innerHTML} of espacios){
 const datos=proyectosDefecto.find(carta=>carta.id===proyecto);
 assert.equal(innerHTML,ctx.renderSimplificado(datos));
 assert.equal([...innerHTML.matchAll(/class="costo-renovable"/g)].length,datos.recursos.length);
 assert(!innerHTML.includes('FT-ficha.svg'));
}
console.log(`Módulos y tablero verificados (${modulos.length+megamodulos.length+proyectosDefecto.length} cartas).`);
