const rutaIconos = new URL('./iconos/', document.currentScript.src).href;

// Ajuste de balance de esta variante, sin cambiar los costos de juego.
const balanceBaseTecnica=balanceModulo;
const diagnosticoBaseTecnica=diagnosticoBalance;
balanceModulo=function(m){
 const b=balanceBaseTecnica(m);
 const requisito=Object.values(m.tecnica_requiere||{}).reduce((total,cantidad)=>total+cantidad,0)*2;
 const fichasTecnicaBalance=Number.isFinite(m.tecnica_tokens_balance)?m.tecnica_tokens_balance:(typeof m.tecnica_tokens==='number'?m.tecnica_tokens:0);
 const recompensa=Object.values(m.tecnica_otorga||{}).reduce((total,cantidad)=>total+cantidad,0)*2+fichasTecnicaBalance*3;
 const costoOriginal=b.costo;
 b.costo=costoOriginal+requisito-recompensa;
 b.costoAjustado=b.costo*b.factor;
 b.coef=b.base?b.costoAjustado/b.base:null;
 b.tecnica={costoOriginal,requisito,recompensa,fichasTecnicaBalance};
 return b;
};
diagnosticoBalance=function(m,b){
 const notaFichas=m.tecnica_tokens_balance!==undefined&&m.tecnica_tokens!==m.tecnica_tokens_balance?'Estimación de fichas T usada para balance: '+b.tecnica.fichasTecnicaBalance+' (la carta muestra "'+m.tecnica_tokens+'").\n':'';
 const detalle='Costo original: '+b.tecnica.costoOriginal+'\nRequisitos de experiencia: +'+b.tecnica.requisito+'\nBonificaciones técnicas otorgadas: -'+b.tecnica.recompensa+'\n'+notaFichas;
 return diagnosticoBaseTecnica(m,b).replace('Costo total:',detalle+'Costo total ajustado:');
};
const recursos={Fe:['Hierro','#d84242'],Cu:['Cobre','#3977dc'],Si:['Silicio','#f0d54d'],Ti:['Titanio','#58a85c'],Al:['Aluminio','#292929'],C:['Carbono','#fff'],Nd:['Neodimio','#e345ad'],Er:['Erbio','#ec933c'],En:['Energía','#42c5c1'],Tr:['Transporte','#8650c0']};
const discosParaRetirar={ES:'Estructura',FV:'Fotovoltaica',MO:'Microondas',TS:'Transmisión',RF:'Refrigeración','ES/FV':'Estructura o Fotovoltaica'};
const precios={Fe:1,Cu:3,Si:2,Ti:6,Al:3,C:1,Nd:8,Er:12,Tr:7,
 ...Object.fromEntries(Object.keys(discosParaRetirar).map(id=>[id,3]))};
const operativos={II:'Ingeniero genérico',IQ:'Ingeniero químico',IE:'Ingeniero estructural',IM:'Ingeniero electromecánico',IS:'Ingeniero en sistemas',En:'Energía',Tr:'Transporte'};
const tiposIcono={
 "sensores": "SN",
 "control": "CO",
 "control_sensores": "CS",
 "mantenimiento": "MN",
 "estructura": "ES",
 "fotovoltaico": "FV",
 "transmision": "TS",
 "refrigeracion": "RF",
 "microondas": "MO",
 "generador": "En",
 "economia": "EC",
 "recursoshumanos": "RH",
 "produccion": "PR",
 "mejora_soporte_externo": "MS-soporte",
 "planeta": "PL"
};
function escapeHTML(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function mostrarColores(){return document.getElementById('colors')?.checked??true;}
function tokens(id,n,etiqueta){
 let color=recursos[id]?.[1]||'#fff';
 if(!mostrarColores())color='#fff';
 const ink=['Al','Tr','Nd','Cu','Ti','Er'].includes(id)&&mostrarColores()?'#fff':'#111';
 const renovable=etiqueta==='renovable';
 const flecha=renovable?`<span role="img" aria-label="Renovable" title="Renovable">${imagenIcono('RE')}</span>`:'';
 return `<span class="resource-line${renovable?' renovable':''}"><span class="coin" style="--c:${color};--ink:${ink}" title="${n} ${escapeHTML(recursos[id]?.[0]||operativos[id]||id)}">${n} ${id}</span>${flecha}</span>`;
}
const destinosIcono={completados:'CM',mano:'MA',mejora:'MS-soporte',especial:'DE',derecha:'DR',etapa:'RE',repetible:'RE'};
const catalogoIconos={
 OP:{nombre:'Oponente',archivo:'OP-oponente.svg'},
 AD:{nombre:'Adyacente',archivo:'AD-adyacente.svg'},
 SI:{nombre:'Celda con disco',archivo:'SI-con-disco.svg'},
 QU:{nombre:'Cuadrante',archivo:'esfera-cuadrante.svg'},
 SC:{nombre:'Sector',archivo:'esfera-sector.svg'},
 '=':{nombre:'Igual',archivo:'igual.svg'},
 '=<':{nombre:'Hasta: máximo de cuadrantes distintos',archivo:'menor-igual.svg'},
 '!=':{nombre:'Distinto',archivo:'distinto.svg'},
 '/':{nombre:'Por',archivo:'separador-barra.svg'},
 'y':{nombre:'Y',archivo:'y-conjuncion.svg'},
 NO:{nombre:'Celda sin disco',archivo:'NO-sin-disco.svg'},
 QD:{nombre:'Quitar disco',archivo:'QD-quitar-disco.svg'},
 FJ:{nombre:'Fin del juego',archivo:'FJ-fin-juego.svg'},
 SN:{nombre:'Sensores',archivo:'SN-sensores.svg'},
 CO:{nombre:'Control',archivo:'CO-control.svg'},
 MN:{nombre:'Mantenimiento',archivo:'MN-mantenimiento.svg'},
 LE:{nombre:'Licencias de excavación',archivo:'LE-licencias-excavacion.svg'},
 YA:{nombre:'Yacimientos',archivo:'YA-yacimientos.svg'},
 RQ:{nombre:'Reactivos químicos',archivo:'RQ-reactivos.svg'},
 RR:{nombre:'Tierra rara',archivo:'RR-tierra-rara.svg'},
 ME:{nombre:'Mercado',archivo:'ME-mercado.svg'},
 TJ:{nombre:'Todos los jugadores',archivo:'TJ-todos-los-jugadores.svg'},
 CN:{nombre:'Ficha de contratación',archivo:'CN-ficha-contratacion.svg'},
 FT:{nombre:'Ficha de Técnica',archivo:'FT-ficha.svg'},
 CP:{nombre:'Carta de proyecto',archivo:'CP-carta-proyecto.svg'},
 SP:{nombre:'Soporte externo',archivo:'SP-soporte-externo.svg'},
 CM:{nombre:'Proyecto completado',archivo:'CM-completado.svg'},
 MA:{nombre:'Vuelve a la mano',archivo:'MA-mano.svg'},
 'MS-soporte':{nombre:'Mejora de soporte externo',archivo:'MS-mejora-soporte-externo.svg'},
 MS:{nombre:'Fichas de misión',archivo:'MS-fichas-mision.svg'},
 LJ:{nombre:'Lejanía',archivo:'LJ-lejania.svg'},
 HP:{nombre:'Hospitabilidad',archivo:'HP-hospitabilidad.svg'},
 PL:{nombre:'Planeta',archivo:'PL-planeta.svg'},
 DA:{nombre:'Colocar un disco en un planeta',archivo:'DA-disco-planeta.svg'},
 PC:{nombre:'Ver una carta de planeta',archivo:'PC-planeta-carta.svg'},
 'PR-planeta':{nombre:'Revelar una carta de planeta',archivo:'PR-planeta-revelar.svg'},
 DR:{nombre:'Pasar a la mano del jugador de la derecha',archivo:'DR-pasar-derecha.svg'},
 DE:{nombre:'Destino especial',archivo:'DE-destino-especial.svg'},
 Fe:{nombre:'Hierro',archivo:'Fe-hierro.svg'},
 PV:{nombre:'Puntos de victoria',archivo:'PV-punto-victoria.svg'},
 PI:{nombre:'Puntos inmediatos',archivo:'PI-puntos-inmediatos.svg'},
 DS:{nombre:'Discos',archivo:'DS-disco.svg'},
 DP:{nombre:'Disco de soporte',archivo:'DP-disco-soporte.svg'},
 AI:{nombre:'Ingeniero anclado',archivo:'AI-ingeniero-anclado.svg'},
 AQ:{nombre:'Ingeniero químico anclado',archivo:'AQ-ingeniero-quimico-anclado.svg'},
 AM:{nombre:'Ingeniero electromecánico anclado',archivo:'AM-ingeniero-electromecanico-anclado.svg'},
 AE:{nombre:'Ingeniero estructural anclado',archivo:'AE-ingeniero-estructural-anclado.svg'},
 AS:{nombre:'Ingeniero en sistemas anclado',archivo:'AS-ingeniero-sistemas-anclado.svg'},
 DH:{nombre:'Disco hueco',archivo:'DH-disco-hueco.svg'},
 En:{nombre:'Energía',archivo:'En-energia.svg'},
 II:{nombre:'Ingeniero genérico',archivo:'II-ingeniero.svg'},
 IQ:{nombre:'Ingeniero químico',archivo:'IQ-ingeniero-quimico.svg'},
 IE:{nombre:'Ingeniero estructural',archivo:'IE-ingeniero-estructural.svg'},
 IM:{nombre:'Ingeniero electromecánico',archivo:'IM-ingeniero-electromecanico.svg'},
 IS:{nombre:'Ingeniero en sistemas',archivo:'IS-ingeniero-sistemas.svg'},
 Di:{nombre:'Dinero',archivo:'Di-dinero.svg'},
 GP:{nombre:'Gastos operativos',archivo:'GP-gastos-operativos.svg'},
 RE:{nombre:'Repetible',archivo:'RE-repetible.svg'},
 Tr:{nombre:'Transporte',archivo:'Tr-transporte.svg'},
 ES:{nombre:"estructura",archivo:"ES-estructura.svg"},
 FV:{nombre:"fotovoltaico",archivo:"FV-fotovoltaico.svg"},
 TS:{nombre:'Transmisión',archivo:'TS-transmision.svg'},
 RF:{nombre:"refrigeracion",archivo:"RF-refrigeracion.svg"},
 MO:{nombre:"microondas",archivo:"MO-microondas.svg"},
 EC:{nombre:"economia",archivo:"EC-economia.svg"},
 RH:{nombre:'Recursos humanos',archivo:'RH-recursos-humanos.svg'},
 PR:{nombre:"produccion",archivo:"PR-produccion.svg"}
};
function imagenIcono(id){
 if(id==='CS')return `<span class="icono-hibrido" title="Control / Sensores" aria-label="Control / Sensores"><img src="${rutaIconos}CO-control.svg" alt=""><img src="${rutaIconos}SN-sensores.svg" alt=""></span>`;
 if(!Object.hasOwn(catalogoIconos,id))return '';
 const variante=['II','IQ','IE','IM','IS','AI','AQ','AM','AE','AS','En','Tr'].includes(id)&&!mostrarColores()?'#sin-color':'';
 return `<img${id==='/'?' class="separator-bar"':''} src="${rutaIconos}${catalogoIconos[id].archivo}${variante}" alt="" aria-hidden="true">`;
}
function idIconoTexto(parte){
 if(!parte.startsWith('[')||!parte.endsWith(']'))return '';
 const id=parte.slice(1,-1);
 return id==='PR'?'PR-planeta':id;
}
function renderBono(bono){
 const partes=String(bono??'').split(/(\[(?:[A-Za-z]{2}|y|\/|=<|!?=)\])/g);
 const etiqueta=partes.map(p=>catalogoIconos[idIconoTexto(p)]?.nombre??p).join(' ');
 const contenido=partes.map(p=>{
  const id=idIconoTexto(p);
  return Object.hasOwn(catalogoIconos,id)?imagenIcono(id):escapeHTML(p).replace(/\\n|\r\n?|\n/g,'<span class="bonus-break" aria-hidden="true"></span>');
 }).join('');
 return contenido?`<span class="card-bonus" title="${escapeHTML(etiqueta)}" aria-label="${escapeHTML(etiqueta)}"><span class="bonus-content">${contenido}</span></span>`:'';
}
function renderEfecto(texto){
 return String(texto??'').split(/(\[(?:[A-Za-z]{2}|y|\/|=<|!?=)\])/g).map(parte=>{
  const id=idIconoTexto(parte);
  if(!Object.hasOwn(catalogoIconos,id))return escapeHTML(parte).replace(/\\n|\r\n?|\n/g,'<br>');
  const nombre=escapeHTML(catalogoIconos[id].nombre);
  return `<span class="inline-icon" role="img" title="${nombre}" aria-label="${nombre}">${imagenIcono(id)}</span>`;
 }).join('');
}
function operationTokens(id,n){
 if(id==='txt')return `<span class="opgroup">${renderBono(n)}</span>`;
 if(id==='LJ')return `<span class="opgroup">${renderBono(Array.from({length:n},()=>'+ [LJ]').join(' '))}</span>`;
 const drawing=imagenIcono(id);
 const klass=id==='Tr'?'rocket':'meeple';
 if(id==='En')return `<span class="opgroup" title="${escapeHTML(operativos[id])}: ${n}" aria-label="${escapeHTML(operativos[id])}: ${n}"><span class="opicons">${Array.from({length:n},()=>`<span class="opicon energy">${drawing}</span>`).join('')}</span></span>`;
 const nombre=escapeHTML(operativos[id]||catalogoIconos[id]?.nombre||id);
 return `<span class="opgroup" title="${nombre}: ${n}" aria-label="${nombre}: ${n}"><span class="opicons">${Array.from({length:n},()=>`<span class="opicon ${klass}">${drawing}</span>`).join('')}</span></span>`;
}
function costoModulo(m){return m.etapas.reduce((total,e)=>total+Object.entries(e.m||{}).reduce((s,[id,n])=>s+n*(precios[id]||0),0)+Object.entries(e.o||{}).filter(([id])=>id!=='txt').reduce((s,[id,n])=>s+n*costoOperativo(id),0),0);}
function entradasCosto(costos){
 return Array.isArray(costos)?costos:Object.entries(costos??{});
}
function etapasCarta(carta){
 const etapas=carta.etapas??[{m:carta.recursos,o:carta.operativos}];
 return etapas.map(({m,o})=>({m:entradasCosto(m),o:entradasCosto(o)}));
}
function etapasPorEficiencia(carta,etapas=etapasCarta(carta)){
 const valor=carta.eficiencia;
 if(valor==='max')return 1;
 const eficiencia=typeof valor==='string'&&/^\d+$/.test(valor.trim())?Number(valor):valor;
 if(!Number.isSafeInteger(eficiencia)||eficiencia<1)return null;
 const columnasOcupadas=etapas.reduce((total,etapa)=>total+etapa.m.length,0);
 return Math.max(1,Math.ceil(columnasOcupadas/eficiencia));
}

const balanceDeCarta=balanceModulo;
balanceModulo=function(carta){
 const balance=balanceDeCarta(carta);
 const etapas=carta.etapasPorEficiencia;
 if(etapas===null||etapas===undefined)return balance;
 const factor=window.factorEtapa**etapas;
 const costoAjustado=balance.costo*factor;
 return {...balance,etapas,factor,costoAjustado,coef:balance.base?costoAjustado/balance.base:null};
};
const diagnosticoDeCarta=diagnosticoBalance;
diagnosticoBalance=function(carta,balance){
 let diagnostico=diagnosticoDeCarta(carta,balance);
 if(carta.etapasPorEficiencia==null)return diagnostico;
 if(carta.etapas.length===1)diagnostico=diagnostico.replace('Recursos básicos de la etapa 1:', 'Recursos básicos del proyecto:');
 const factorEtapa=window.factorEtapa.toLocaleString('es-AR');
 return diagnostico.replace(/^Etapas:.*$/m,`Etapas: ${balance.etapas}; factor: ${factorEtapa} ^ ${balance.etapas} = ${balance.factor}`);
};

function costosParaBalance(entradas){
 const costos=Object.create(null);
 for(const [id,cantidad] of entradas){
  costos[id]=id==='txt'?[costos[id],cantidad].filter(Boolean).join(' '):(costos[id]??0)+cantidad;
 }
 return costos;
}
function etapaParaBalance({m,o}){
 const materiales=costosParaBalance(m);
 const operativos=costosParaBalance(o);
 for(const id of ['En','Tr']){
  if(!Object.hasOwn(materiales,id))continue;
  operativos[id]=(operativos[id]??0)+materiales[id];
  delete materiales[id];
 }
 return {m:materiales,o:operativos};
}

function costosDePruebaValidos(costos,sonOperativos=false){
 return typeof costos==='object'&&entradasCosto(costos).every(entrada=>{
  if(!Array.isArray(entrada))return false;
  if(entrada.length!==2&&(sonOperativos||entrada.length!==3||entrada[2]!=='renovable'))return false;
  const [id,cantidad]=entrada;
  if(typeof id!=='string')return false;
  if(Object.hasOwn(discosParaRetirar,id))return !sonOperativos&&Number.isInteger(cantidad)&&cantidad>0;
  if(!/^[A-Za-z]{1,12}$/.test(id))return false;
  if(id==='txt')return sonOperativos&&typeof cantidad==='string';
  return Number.isInteger(cantidad)&&cantidad>=0;
 });
}

function iconoDestino(d){
 const title=d==='completados'?'Proyecto completado':d==='mano'?'Vuelve a la mano':d==='mejora'?'Mejora de soporte externo':d==='derecha'?'Pasa al jugador de la derecha':d==='especial'?'Destino especial o condicional':d==='repetible'?'Proyecto repetible':d?.startsWith('etapa:')?'Vuelve a la etapa '+d.split(':')[1]:'Proyecto completado';
 const id=d?.startsWith('etapa:')?destinosIcono.etapa:(Object.hasOwn(destinosIcono,d)?destinosIcono[d]:destinosIcono.completados);
 const numero=d?.startsWith('etapa:')?`<small>${escapeHTML(d.split(':')[1])}</small>`:'';
 return `<span class="destino" title="${escapeHTML(title)}" aria-label="${escapeHTML(title)}">${imagenIcono(id)}${numero}</span>`;
}
function render(m,etapasVisibles=etapasCarta(m)){
 const totalRecursos=etapasVisibles.flatMap(({m})=>m).reduce((total,[,cantidad])=>total+cantidad,0);
 const simplificada=!m.etapas;
 if(simplificada)m={...m,etapas:etapasVisibles.map(etapaParaBalance),etapasPorEficiencia:etapasPorEficiencia(m,etapasVisibles)};
 const reglaAnclados='la pérdida de puntos por personal anclado';
 const avisoAnclados=`Consulta ${reglaAnclados}.`;
 const lineasEfecto=(m.efecto||'').split(/\\n|\r\n?|\n/);
 const muestraAviso=lineasEfecto.some(linea=>linea.trim()===avisoAnclados);
 const efecto=lineasEfecto.filter(linea=>linea.trim()!==avisoAnclados).join('\n').trim();
 const consultas=[];
 if(muestraAviso)consultas.push(reglaAnclados);
 if(Object.hasOwn(m.tecnica_otorga||{},'MEG'))consultas.push('la técnica comodín Megaproyecto');
 const puntos=typeof m.puntos==='number'?`${m.puntos} [PV]`:String(m.puntos??'0 [PV]');
 const balance=balanceModulo(m),costo=balance.costo;
 const insignia=renderBono(m.bono);
 const coef=Number.isFinite(balance.coef)?balance.coef.toLocaleString('es-AR',{minimumFractionDigits:2,maximumFractionDigits:2}):'—';
 const esMegamodulo=typeof megamodulosTecnica!=='undefined'&&megamodulosTecnica.some(mega=>mega.id===m.id);
 const categoriaBalance=esMegamodulo?'megamodulo':m.inicial?'inicial':'modulo';
 const {minimo,maximo}=window.rangosBalance[categoriaBalance];
 const fueraRango=!Number.isFinite(balance.coef)||balance.coef<minimo||balance.coef>maximo;
 const excedeRecursos=m.etapas.some(e=>recursosBasicosEtapa(e)>15);
 const clasesBorde=balance.base===0||m.ignorar_15el===true
  ?' borde-negro'
  :`${excedeRecursos?' recursos-excedidos':''}${fueraRango?' coef-fuera-rango':''}${m.revisada===0?' sin-revisar':''}`;
 return `<article class="card${m.etapas.length>2?' many-stages':''}${m.inicial?' inicial':''}${m.pruebaRecursos?' prueba-recursos':''}${clasesBorde}" data-card-id="${escapeHTML(m.id)}" tabindex="0" data-balance="${escapeHTML(diagnosticoBalance(m,balance))}"><header class="heading"><div class="module-icon">${imagenIcono(tiposIcono[m.tipo]||'PR')}</div><div class="heading-content"><div class="heading-row"><div class="name">${escapeHTML(m.nombre)}</div><div class="card-score"><div class="score-row">${renderBono(puntos)}${iconoDestino(m.destino||'completados')}</div></div></div><div class="heading-row"><div class="heading-meta"><div class="type"><span class="card-id">${escapeHTML(m.id)}</span>(${totalRecursos})</div><div class="card-cost"><strong>$${costo}</strong> / $${coef}/VP</div></div>${insignia?`<div class="heading-bonus">${insignia}</div>`:''}</div></div></header>
 <div class="card-body"><div class="card-main"><section class="stages" style="--stage-count:${etapasVisibles.length}">${etapasVisibles.map((etapa,i)=>{
  const titulo=simplificada?`RECURSOS · EFICIENCIA ${escapeHTML(m.eficiencia)}`:`ETAPA ${i+1}`;
  const energia=etapa.o.find(([id])=>id==='En');
  return `<div class="stage"><div class="stage-title">${titulo}</div><div class="items">${etapa.m.map(entrada=>tokens(...entrada)).join('')}</div><div class="crew-line">${etapa.o.filter(([id])=>id!=='En').map(([id,n])=>operationTokens(id,n)).join('')}${energia?.[1]?operationTokens(...energia):''}</div></div>`;
 }).join('')}</section>
 <footer class="footer"><div class="footer-effect-wrap"><div class="footer-effect"><strong>Al completar:</strong> ${renderEfecto(efecto||'Sin efecto adicional')}</div></div>${consultas.length?`<p class="initial-rule">Consulta ${consultas.join(' y ')}.</p>`:''}${m.inicial?'<p class="initial-rule">Carta inicial · No se puede vender.</p>':''}</footer></div>${renderTecnica(m)}</div></article>`;
}
const tecnicas=window.tecnicas??[];
const tecnicasPorId=new Map(tecnicas.map(tecnica=>[tecnica.id,tecnica]));
function iconoTecnica(id){
 if(id==='FT')return imagenIcono(id);
 return tecnicasPorId.has(id)?`<img src="${rutaIconos}tecnicas/${encodeURIComponent(id)}.svg" alt="">`:'';
}
function insigniaTecnica(id,cantidad,clase=''){
 const nombre=id==='FT'?(cantidad===1?'ficha de Técnica':'fichas de Técnica'):escapeHTML(tecnicasPorId.get(id)?.nombre??id);
 return `<span class="tech-entry" role="img" title="${cantidad} ${nombre}" aria-label="${cantidad} ${nombre}"><span class="tech-count">${cantidad}</span><span class="tech-icon tech-badge ${clase}">${iconoTecnica(id)}<span class="tech-id">${escapeHTML(id)}</span></span></span>`;
}
function renderTecnica(m){
 const fichas=m.tecnica_tokens==null?'':insigniaTecnica('FT',m.tecnica_tokens,'reward');
 const requisitos=Object.entries(m.tecnica_requiere||{}).map(([id,cantidad])=>insigniaTecnica(id,cantidad)).join('');
 const recompensas=Object.entries(m.tecnica_otorga||{}).map(([id,cantidad])=>insigniaTecnica(id,cantidad,'reward')).join('');
 return `<aside class="tech-column" aria-label="Experiencia técnica">
  <div class="tech-group"><span class="tech-label">Requiere</span>${requisitos||'<span class="tech-empty">&mdash;</span>'}</div>
  <div class="tech-group"><span class="tech-label">Otorga</span>${recompensas||fichas?recompensas+fichas:'<span class="tech-empty">&mdash;</span>'}</div>
 </aside>`;
}

function ajustarEscalaCartaMobile(){document.documentElement.style.setProperty('--mobile-card-zoom',Math.min(.95,Math.max(.6,(document.documentElement.clientWidth-24)/453)));}

const columnasRecursos=8;
const plantillaCarta=document.createElement('template');

function renderEficiencia(eficiencia,etapas){
 if(etapas===null)return '';
 const limite=eficiencia==='max'?'max':Number(eficiencia);
 return `<div class="costo-eficiencia"><strong>${limite}</strong><span class="costo-eficiencia-etapas">${etapas} ${etapas===1?'etapa':'etapas'}</span></div>`;
}
function operativoSimplificado([id,cantidad]){
 if(id==='txt')return operationTokens(id,cantidad);
 const nombre=escapeHTML(operativos[id]||catalogoIconos[id]?.nombre||id);
 const icono=imagenIcono(id)||escapeHTML(id);
 return `<span class="costo-operativo" title="${nombre}: ${cantidad}" aria-label="${nombre}: ${cantidad}"><span class="costo-operativo-cantidad">${cantidad}</span>${icono}</span>`;
}
function recursoSimplificado([id,cantidad]){
 if(Object.hasOwn(discosParaRetirar,id)){
  const iconos=id.split(/(\/)/).map(imagenIcono).join('');
  const nombre=escapeHTML(discosParaRetirar[id]);
  const titulo=`Retira ${cantidad} ${cantidad===1?'disco':'discos'} de ${nombre}`;
  return `<span class="costo-recurso" data-recurso="${escapeHTML(id)}" role="img" aria-label="${titulo}" title="${titulo}"><span class="costo-cantidad">${cantidad}</span><span class="costo-disco">${iconos}</span></span>`;
 }
 const [nombre,color]=Object.hasOwn(recursos,id)?recursos[id]:[operativos[id]||id,'#fff'];
 const aColor=mostrarColores();
 const tinta=aColor&&['Al','Cu','Nd','Tr'].includes(id)?'#fff':'#111';
 const simbolo=escapeHTML(id);
 return `<span class="costo-recurso" data-recurso="${simbolo}" style="--c:${aColor?color:'#fff'};--ink:${tinta}" title="${cantidad} ${escapeHTML(nombre)}"><span class="costo-cantidad">${cantidad}</span><span class="costo-simbolo">${simbolo}</span></span>`;
}
function costoEtapaSimplificada({m,o},indice,totalEtapas,eficiencia){
 const cantidadCeldas=Math.max(columnasRecursos,Math.ceil(m.length/columnasRecursos)*columnasRecursos);
 const celdas=Array.from({length:cantidadCeldas},(_,i)=>{
  const recurso=m[i];
  const caja=recurso?recursoSimplificado(recurso):'<span class="costo-recurso" aria-hidden="true"></span>';
  const flecha=recurso?.[2]==='renovable'?`<span class="costo-renovable" role="img" aria-label="Renovable" title="Renovable">${imagenIcono('RE')}</span>`:'';
  return `<span class="costo-celda">${caja}${flecha}</span>`;
 });
 const etiqueta=totalEtapas>1?`<span class="costo-etapa-label">Etapa ${indice+1}</span>`:'';
 return `<div class="costo-etapa"><div class="costo-operativos" aria-label="Operativos">${eficiencia}${etiqueta}${o.map(operativoSimplificado).join('')}</div><div class="costo-recursos" aria-label="Recursos">${celdas.join('')}</div></div>`;
}
function renderSimplificado(carta){
 const etapas=etapasCarta(carta);
 const etapasRequeridas=etapasPorEficiencia(carta,etapas);
 const eficiencia=renderEficiencia(carta.eficiencia,etapasRequeridas);
 const etapasBalance=etapas.map(etapaParaBalance);
 plantillaCarta.innerHTML=render({...carta,etapas:etapasBalance,etapasPorEficiencia:etapasRequeridas},etapas);
 const elemento=plantillaCarta.content.firstElementChild;
 const costos=elemento.querySelector('.stages');
 costos.className='costos-simplificados';
 costos.classList.toggle('varias-etapas',etapas.length>1);
 costos.removeAttribute('style');
 costos.innerHTML=`<div class="costo-etapas">${etapas.map((etapa,i)=>costoEtapaSimplificada(etapa,i,etapas.length,i===0?eficiencia:'')).join('')}</div>`;
 costos.append(elemento.querySelector('.footer'));
 elemento.classList.remove('recursos-excedidos');
 elemento.classList.toggle('demasiadas-columnas',etapas.some(etapa=>etapa.m.length>columnasRecursos));
 return elemento.outerHTML;
}
