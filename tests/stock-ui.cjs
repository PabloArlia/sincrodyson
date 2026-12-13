'use strict';
// Real Chrome + PHP/SQLite, using the browser's DevTools protocol; no npm packages.
const {spawn,spawnSync}=require('node:child_process');
const fs=require('node:fs'),os=require('node:os'),path=require('node:path'),net=require('node:net');
const {randomBytes,randomUUID}=require('node:crypto');
const {pathToFileURL}=require('node:url');
const assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'), temp=fs.mkdtempSync(path.join(os.tmpdir(),'sync-stock-ui-'));
const chrome=process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe';
const env={...process.env,DB_DSN:'sqlite:'+path.join(temp,'test.sqlite'),DB_USER:'',DB_PASSWORD:''};
const pause=ms=>new Promise(resolve=>setTimeout(resolve,ms));
async function port(){const server=net.createServer();await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));const value=server.address().port;await new Promise(resolve=>server.close(resolve));return value;}
async function until(fn,label){for(let i=0;i<120;i++){try{if(await fn())return;}catch{}await pause(100);}throw new Error('Timeout: '+label);}
class CDP {
  constructor(ws){this.ws=ws;this.id=0;this.pending=new Map();this.errors=[];ws.addEventListener('message',event=>{const msg=JSON.parse(event.data);if(msg.id){const pending=this.pending.get(msg.id);if(pending){this.pending.delete(msg.id);msg.error?pending.reject(new Error(JSON.stringify(msg.error))):pending.resolve(msg.result);}}if(msg.method==='Runtime.exceptionThrown')this.errors.push(msg.params.exceptionDetails);});}
  send(method,params={}){return new Promise((resolve,reject)=>{const id=++this.id;this.pending.set(id,{resolve,reject});this.ws.send(JSON.stringify({id,method,params}));});}
  async eval(expression){const result=await this.send('Runtime.evaluate',{expression,awaitPromise:true,returnByValue:true});if(result.exceptionDetails)throw new Error(JSON.stringify(result.exceptionDetails));return result.result.value;}
}
let server,browser,cdp,checks=0;
function check(value,label){assert(value,label);checks++;}
async function run(){
  const init=spawnSync('php',[path.join(root,'website/bin/init.php')],{env,encoding:'utf8',windowsHide:true});assert.equal(init.status,0,init.stderr);
  const httpPort=await port(),debugPort=await port(),base=`http://127.0.0.1:${httpPort}/`;
  server=spawn('php',['-S',`127.0.0.1:${httpPort}`,'-t',path.join(root,'website')],{env,stdio:'ignore',windowsHide:true});
  await until(async()=>{const response=await fetch(base);return response.ok;},'PHP server');
  browser=spawn(chrome,['--headless=new','--disable-gpu','--no-first-run','--no-default-browser-check',`--remote-debugging-port=${debugPort}`,'--remote-debugging-address=127.0.0.1',`--user-data-dir=${path.join(temp,'chrome')}`,'about:blank'],{stdio:'ignore',windowsHide:true});
  let target;await until(async()=>{const targets=await(await fetch(`http://127.0.0.1:${debugPort}/json`)).json();target=targets.find(t=>t.type==='page');return !!target;},'Chrome');
  const ws=new WebSocket(target.webSocketDebuggerUrl);await new Promise((resolve,reject)=>{ws.addEventListener('open',resolve,{once:true});ws.addEventListener('error',reject,{once:true});});cdp=new CDP(ws);
  await cdp.send('Page.enable');await cdp.send('Runtime.enable');
  await cdp.send('Emulation.setDeviceMetricsOverride',{width:1280,height:1000,deviceScaleFactor:1,mobile:false});
  await cdp.send('Page.navigate',{url:base});await until(()=>cdp.eval("!!document.querySelector('#create-form')"),'create screen');
  check(await cdp.eval("document.querySelector('[name=stockMarket]').checked===false"),'Bolsa desmarcada por defecto');
  check(await cdp.eval("document.querySelector('[name=timePressure]').checked===false"),'Presión por tiempo desmarcada por defecto');
  let session;
  const send=async(token,action,data={},code=session.code)=>{
    const response=await fetch(base+'api.php',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+token,'Idempotency-Key':randomUUID()},body:JSON.stringify({action,code,data})});
    const body=await response.json();assert.equal(response.status,200,JSON.stringify(body));return body.game;
  };
  const clickCommand=async command=>{
    const selector=JSON.stringify('[data-command='+command+']:enabled');
    await until(()=>cdp.eval(`!!document.querySelector(${selector})`),command);
    await cdp.eval(`document.querySelector(${selector}).click()`);
  };
  const advanceRound=async round=>{
    await send(session.token,'start-research',{round});
    await send(session.token,'next',{round});
    await cdp.eval("document.querySelector('[data-action=refresh]').click()");
  };
  if(process.argv.includes('--mines')) {
    await cdp.eval("document.querySelector('#create-name').value='Comprador';document.querySelector('#create-form').requestSubmit()");
    await until(()=>cdp.eval("!!document.querySelector('[data-command=start]')"),'lobby');
    session=await cdp.eval("JSON.parse(localStorage.getItem('syncrodyson-session-v1'))");
    const sellerToken=randomBytes(32).toString('hex');
    const seller=await send(sellerToken,'join',{name:'Vendedor',code:session.code});
    await cdp.eval("document.querySelector('[data-command=start]').click()");
    await until(()=>cdp.eval("!!document.querySelector('#fixed-qty-mine')"),'planning');
    check(await cdp.eval("document.querySelector('#fixed-qty-mine').min<0&&document.querySelector('#fixed-qty-mine').max>1&&document.querySelector('[data-fixed-id=mine]').closest('tr').textContent.includes('Vender $3,00')"),'Compra y venta visibles');
    await cdp.eval("const mine=document.querySelector('#fixed-qty-mine');mine.value=3;mine.dispatchEvent(new Event('input',{bubbles:true}));document.querySelector('[data-action=pass]').click()");
    await until(()=>cdp.eval("!!document.querySelector('[data-command=unpass]')"),'buyer passed');
    await send(sellerToken,'pass',{round:1,orders:{Ti:-2},fixedOrders:{mine:-2}});
    await until(()=>cdp.eval("!!document.querySelector('[data-command=refineries-ready]')"),'refineries');
    await send(sellerToken,'refineries-ready',{round:1});
    await cdp.eval("document.querySelector('[data-command=refineries-ready]').click()");
    await until(()=>cdp.eval("document.querySelector('#settle-form')?.textContent.includes('Robá 5 cartas del mazo de yacimientos, descartá 2 y conservá 3')"),'buyer draws in Mercado');
    check(await cdp.eval("!!document.querySelector('#settle-form .settlement-direction.receives svg')"),'Flecha verde para la compra de yacimientos');
    await cdp.eval("document.querySelector('#settle-form').requestSubmit()");
    await until(()=>cdp.eval("document.querySelector('#settle-form')?.textContent.includes('Venta 2 yacimientos')"),'seller instructions');
    check(await cdp.eval("!!document.querySelector('#settle-form .settlement-direction.delivers svg')"),'Flecha roja para la venta de yacimientos');
    check(await cdp.eval("document.querySelector('#settle-form').textContent.includes('$6,00')"),'Total de venta');
    const undiscounted=await cdp.eval("Number(document.querySelector('#settle-form').dataset.amount)");
    const priorCash=await cdp.eval("Number(document.querySelector('#settle-form').dataset.balance)");
    await cdp.eval("document.querySelector('#missing-Ti').value=1;document.querySelector('#missing-Ti').dispatchEvent(new Event('input',{bubbles:true}))");
    check(await cdp.eval(`document.querySelector('[data-settlement-charge]').textContent.includes('$10,00')&&document.querySelector('[data-settlement-balance]').textContent==='$'+((${priorCash}+${undiscounted}-1000)/100).toLocaleString('es-AR',{minimumFractionDigits:2})`),'La vista previa descuenta el máximo del titanio sin entregar');
    await cdp.eval("document.querySelector('#settle-form').requestSubmit()");
    await cdp.send('Emulation.setDeviceMetricsOverride',{width:320,height:740,deviceScaleFactor:1,mobile:true});
    await until(()=>cdp.eval("!!document.querySelector('[data-phase=execution]')"),'execution directly after Mercado');
    const afterSale=await (await fetch(base+'api.php?code='+session.code,{headers:{Authorization:'Bearer '+sellerToken}})).json();
    check(afterSale.game.players.find(p=>p.id===seller.me).cash===priorCash+undiscounted-1000,'La liquidación aplica el mismo descuento');
    await clickCommand('maintenance');
    await until(()=>cdp.eval("!!document.querySelector('#maintenance-form')"),'maintenance');
    check(await cdp.eval("!document.querySelector('.maintenance-event-count, [data-command=start-events]')"),'Mantenimiento espera las confirmaciones');
    await cdp.eval("document.querySelector('#maintenance-form').requestSubmit()");
    await until(()=>cdp.eval("!document.querySelector('#maintenance-form')"),'maintenance submission');
    check(await cdp.eval("!document.querySelector('.phase-card[data-phase=maintenance]')"),'Confirmar mantenimiento quita la tarjeta del formulario');
    await send(sellerToken,'maintain',{round:1,operatingCosts:2,support:0,discs:0});
    await until(()=>cdp.eval("!!document.querySelector('[data-phase=events]')"),'events phase');
    check(await cdp.eval("!!document.querySelector('[data-action=finish]')"),'El anfitrión puede finalizar antes de resolver las cartas de capricho');
    check(await cdp.eval("document.querySelector('.maintenance-event-count').textContent==='Cada jugador roba una carta de su mazo personal de Caprichos y la resuelve.'&&!document.querySelector('#cash-form')"),'Caprichos indica que cada jugador roba y resuelve su carta');
    await cdp.eval("document.querySelector('[data-tab=account]').click()");
    check(await cdp.eval("!!document.querySelector('#cash-amount:enabled')"),'La caja sigue disponible desde Caja y deudas durante Caprichos');
    await cdp.eval("document.querySelector('[data-tab=market]').click()");
    await clickCommand('start-research');
    await until(()=>cdp.eval("!!document.querySelector('[data-phase=research]')"),'research after events');
    check(await cdp.eval("document.querySelector('[aria-current=step] .phase-label').textContent==='Investigación'&&document.querySelectorAll('#research-rules > li').length===3&&document.querySelector('#research-rules').textContent.includes('incluso $0')"),'Investigación muestra las tres reglas, incluidas las ofertas sin monedas');
    check(await cdp.eval("[...document.querySelectorAll('[data-phase=research] .phase-pane button')].map(button=>button.textContent).join('|')==='Depositar|Retirar|Abrir ronda 2'&&document.querySelector('[data-command=next]:enabled')"),'Investigación solo permite depositar, retirar y abrir la ronda');
    check(await cdp.eval("document.querySelectorAll('.phase-step').length===7&&[...document.querySelectorAll('.phase-step')].every(step=>step.scrollWidth<=step.clientWidth)&&document.documentElement.scrollWidth<=document.documentElement.clientWidth"),'Las siete pestañas caben en móvil');
    await cdp.eval("document.querySelector('#cash-deposit').value=3;document.querySelector('#cash-deposit').form.requestSubmit()");
    await until(()=>cdp.eval("!!document.querySelector('#cash-withdraw:enabled')"),'deposit confirmed');
    await cdp.eval("document.querySelector('#cash-withdraw').value=3;document.querySelector('#cash-withdraw').form.requestSubmit()");
    await until(()=>cdp.eval("!!document.querySelector('#cash-deposit:enabled')"),'withdrawal confirmed');
    const researchState=await (await fetch(base+'api.php?code='+session.code,{headers:{Authorization:'Bearer '+session.token}})).json();
    check(researchState.game.ledger.some(entry=>entry.reason==='Depósito'&&entry.amount===300)&&researchState.game.ledger.some(entry=>entry.reason==='Retiro'&&entry.amount===-300),'Investigación permite depositar y retirar dinero');
    await clickCommand('next');
    await until(()=>cdp.eval("!!document.querySelector('[data-action=pass]')"),'next after research');

    const soloToken=randomBytes(32).toString('hex'), solo=await send(soloToken,'create',{name:'Investigador solitario'});
    await send(soloToken,'start',{round:0},solo.code);
    await send(soloToken,'pass',{round:1,orders:{Ti:-2}},solo.code);
    const soloMarket=await send(soloToken,'refineries-ready',{round:1},solo.code);
    const soloExecution=await send(soloToken,'settle',{round:1,player:solo.me,missing:{Ti:2}},solo.code);
    check(soloExecution.players[0].cash===6000+2*soloMarket.settlement.prices.Ti-2000&&soloExecution.players[0].lostPv===0,'Se descuentan $20 al liquidar los dos titanios faltantes sin descontar PV');
    await cdp.eval(`localStorage.setItem('syncrodyson-session-v1',${JSON.stringify(JSON.stringify({code:solo.code,token:soloToken,name:'Investigador solitario'}))})`);
    await cdp.send('Page.reload');
    await until(()=>cdp.eval("!!document.querySelector('[data-phase=execution]')"),'execution with missing titanium');
    check(await cdp.eval("document.querySelector('[data-execution-missing-charge] strong')?.textContent==='−$20,00'"),'Ejecución muestra el descuento que Mercado ya aplicó');
    await send(soloToken,'maintenance',{round:1},solo.code);
    await send(soloToken,'maintain',{round:1,operatingCosts:2,support:0,discs:0},solo.code);
    await send(soloToken,'start-research',{round:1},solo.code);
    await cdp.send('Page.reload');
    await until(()=>cdp.eval("!!document.querySelector('[data-phase=research]')"),'research in solo game');
    check(await cdp.eval("document.querySelector('[data-phase=research]').textContent.includes('En solitario, robá 2 cartas')&&document.querySelectorAll('#research-rules > li').length===3&&!document.querySelector('#research-offers')&&!!document.querySelector('[data-command=next]')"),'En solitario se muestran las reglas completas y solo se juega el robo');
    const webPhases=await cdp.eval("[...document.querySelectorAll('.phase-step')].map(step=>[step.querySelector('.phase-number').textContent,step.querySelector('.phase-label').textContent])");
    await cdp.send('Page.navigate',{url:pathToFileURL(path.join(root,'cartas_ayuda.html')).href});
    await until(()=>cdp.eval("!!document.querySelector('.help-page .values-card')"),'market help card');
    await cdp.send('Emulation.setEmulatedMedia',{media:'print'});
    const phasesCards=await cdp.eval(`[...document.querySelectorAll('.phases-card')].map(card=>({
      phases:[...card.querySelectorAll('.phase h3')].map(heading=>[heading.querySelector('.step').textContent,heading.lastChild.textContent.trim()]),
      hasOldGoalRule:card.textContent.includes('Disminuye en 5 la meta'),
      overflow:card.lastElementChild.getBoundingClientRect().bottom-card.getBoundingClientRect().bottom
    }))`);
    for(const card of phasesCards) {
      assert.deepEqual(card.phases,webPhases);
      check(!card.hasOldGoalRule&&card.overflow<=0,`La carta de fases cabe al imprimir con la regla actual (${card.overflow}px)`);
    }
    check(await cdp.eval("[...document.querySelectorAll('.values-card')].every(card=>card.textContent.includes('1 PV por cada $5 completos de saldo negativo')&&card.querySelector('footer').textContent.includes('Yacimientos: compra $5 / venta $3')&&card.querySelector('footer').getBoundingClientRect().bottom<=card.getBoundingClientRect().bottom)"),'Los precios fijos de yacimientos caben en la carta impresa');
    await cdp.send('Emulation.setEmulatedMedia',{media:''});
    await cdp.send('Page.navigate',{url:pathToFileURL(path.join(root,'eventos.html')).href});
    await until(()=>cdp.eval("document.documentElement.dataset.overflowChecked==='true'"),'event card layout');
    const immediateEvents=await cdp.eval(`['E20','E21','E22','E24','E26'].map(id=>{
      const card=document.querySelector('.card[aria-label^="'+id+' ·"]');
      return {id,visible:!card.hidden,decision:card.textContent.includes('Al revelar esta carta'),die:!!card.querySelector('.quadrant-instruction .quadrant-die')};
    })`);
    for(const event of immediateEvents) check(event.visible&&event.decision&&event.die,`La carta ${event.id} se resuelve al revelarse y cabe en su formato`);
    check(cdp.errors.length===0,'Sin excepciones JavaScript');
    console.log('OK: compra de yacimientos en Mercado e Investigación en Chrome.');
    return;
  }
  await cdp.eval("document.querySelector('#create-name').value='Mesa con presión';document.querySelector('[name=timePressure]').checked=true;document.querySelector('#create-form').requestSubmit()");
  await until(()=>cdp.eval("!!document.querySelector('[data-command=start]')"),'time pressure lobby');
  const pressureSession=await cdp.eval("JSON.parse(localStorage.getItem('syncrodyson-session-v1'))");
  const earlyToken=randomBytes(32).toString('hex');
  await send(earlyToken,'join',{name:'Primer pase',code:pressureSession.code},pressureSession.code);
  await cdp.eval("document.querySelector('[data-command=start]').click()");
  const bonusIs=value=>cdp.eval(`document.querySelector('[data-pass-bonus]')?.textContent===${JSON.stringify(value)}`);
  await until(()=>bonusIs('$10'),'first pass bonus');
  await cdp.eval("document.querySelector('[data-qty]').focus()");
  const firstPass=await send(earlyToken,'pass',{round:1},pressureSession.code);
  check(firstPass.players.find(p=>p.id===firstPass.me).cash===7000,'Primer jugador cobra $10');
  await until(()=>bonusIs('$9'),'timer starts at $9');
  await until(()=>bonusIs('$8'),'timer decrements without a new pass');
  check(await cdp.eval("document.activeElement.matches('[data-qty]')"),'El contador baja mientras se editan órdenes');
  await send(earlyToken,'unpass',{round:1},pressureSession.code);
  await cdp.eval("document.activeElement.blur();document.querySelector('[data-action=pass]').click()");
  await until(()=>cdp.eval("!!document.querySelector('[data-command=unpass]')"),'later pass registered');
  const pressureRead=async()=>(await(await fetch(base+'api.php?code='+pressureSession.code,{headers:{Authorization:'Bearer '+pressureSession.token}})).json()).game;
  const paid=await pressureRead();
  check(paid.players.find(p=>p.id===paid.me).cash>6000&&paid.players.find(p=>p.id===paid.me).cash<=6800,'Los pases siguientes cobran el bono decreciente');
  await cdp.eval("document.querySelector('[data-command=unpass]').click()");
  await until(()=>cdp.eval("document.querySelector('.finance-action')?.textContent.includes('Bono perdido')"),'withdrawal shows lost bonus');
  const refunded=await pressureRead();
  check(refunded.players.every(p=>p.cash===6000),'El retiro devuelve el bono de cada jugador');
  check(await cdp.eval("document.documentElement.scrollWidth<=document.documentElement.clientWidth"),'Bono visible en la barra móvil sin desborde');
  if(process.argv.includes('--time-pressure')) {
    check(cdp.errors.length===0,'Sin excepciones JavaScript: '+JSON.stringify(cdp.errors));
    console.log(`OK: ${checks} comprobaciones de presión por tiempo en Chrome.`);
    return;
  }
  await cdp.eval("localStorage.removeItem('syncrodyson-session-v1')");
  await cdp.send('Page.reload');await until(()=>cdp.eval("!!document.querySelector('#create-form')"),'stock create form');
  await cdp.eval("document.querySelector('#create-name').value='Empresa UI';document.querySelector('[name=stockMarket]').checked=true;document.querySelector('#create-form').requestSubmit()");
  await until(()=>cdp.eval("!!document.querySelector('[data-command=start]')"),'lobby');
  session=await cdp.eval("JSON.parse(localStorage.getItem('syncrodyson-session-v1'))");
  const read=async()=>{const response=await fetch(base+'api.php?code='+session.code,{headers:{Authorization:'Bearer '+session.token}});return(await response.json()).game;};
  const waitForRefineries=()=>until(()=>cdp.eval("!!document.querySelector('[data-command=refineries-ready]')"),'refineries');
  const readyRefineries=()=>cdp.eval("document.querySelector('[data-command=refineries-ready]').click()");
  const tokenB=randomBytes(32).toString('hex');const joined=await send(tokenB,'join',{name:'Otra empresa',code:session.code});const other=joined.me;
  await cdp.eval("document.querySelector('[data-command=start]').click()");await until(()=>cdp.eval("!!document.querySelector('.stock-panel')"),'stock planning');
  let state=await read();const own=state.me;
  check(await cdp.eval("['H2SO4','HCl','Gd','Ce'].every(id=>!document.getElementById('qty-'+id))&&['Nd','Er'].every(id=>document.getElementById('qty-'+id))"),'Mercado solo muestra las tierras raras vigentes y excluye reactivos');
  check(await cdp.eval("!document.querySelector('[data-order=En]')&&!document.querySelector('.market-table').textContent.includes('Energía')"),'Energía no aparece en el mercado');
  await cdp.eval("document.querySelector('#game-menu').open=true;document.querySelector('[data-action=rename]').click()");
  check(await cdp.eval("document.querySelector('#rename-dialog').open&&document.querySelector('#player-name').value==='Empresa UI'"),'Menú permite editar el propio nombre');
  await cdp.eval("document.querySelector('#player-name').value='Nuevo nombre';document.querySelector('#rename-form').requestSubmit()");
  await until(()=>cdp.eval("!document.querySelector('#rename-dialog').open&&document.querySelector('.page-header').textContent.includes('Nuevo nombre')"),'rename player');
  await cdp.send('Page.reload');await until(()=>cdp.eval("document.querySelector('.page-header')?.textContent.includes('Nuevo nombre')"),'rename persists');
  check(await cdp.eval("JSON.parse(localStorage.getItem('syncrodyson-session-v1')).name==='Nuevo nombre'"),'Nombre actualizado persiste al recargar y en acceso local');
  await send(session.token,'rename',{name:'Empresa UI',round:1});
  await cdp.eval("document.querySelector('[data-action=refresh]').click()");
  await until(()=>cdp.eval("document.querySelector('.page-header').textContent.includes('Empresa UI')"),'restore test name');
  check(state.options.stockMarket&&Object.keys(state.stock.companies).length===2,'Opción persistida y una empresa por jugador');
  check(await cdp.eval("document.querySelectorAll('[data-stock-qty]').length===2"),'Un selector por empresa');
  check(await cdp.eval("!document.querySelector('[data-qty=FT]')&&!document.querySelector('.market-table').textContent.includes('Fichas de Técnica')"),'El mercado excluye las fichas de técnica');
  const setQty=async(id,qty)=>cdp.eval(`(()=>{const input=document.getElementById(${JSON.stringify('stock-qty-'+id)});input.value=${qty};input.dispatchEvent(new Event('input',{bubbles:true}));})()`);
  check(await cdp.eval("document.querySelectorAll('.market-table .stock-trade-row').length===2"),'Acciones en la misma tabla de recursos');
  check(await cdp.eval("[...document.querySelectorAll('.stock-trade-row .sparkline')].every(chart=>chart.querySelectorAll('circle').length===3&&chart.querySelector('polyline').getAttribute('points').split(' ').map(point=>point.split(',')[1]).every((y,_,values)=>y===values[0]))"),'Tres valores iniciales iguales en los graficos bursatiles');
  check(await cdp.eval("!document.querySelector('.stock-panel').classList.contains('card')&&!document.querySelector('#app').textContent.includes('Dividendos a recibir')&&!document.querySelector('#app').textContent.includes('400 acciones')&&!document.querySelector('#app').textContent.includes('10 compras')&&!document.querySelector('#app').textContent.includes('En cartera')"),'Resumen compacto sin caja ni etiquetas retiradas');
  await setQty(own,6);await setQty(other,5);
  check(await cdp.eval(`document.getElementById('stock-qty-${other}').value==='4'`),'Limita automaticamente las compras totales');
  check(await cdp.eval("[...document.querySelectorAll('[data-stock-step=\"1\"]')].every(button=>button.disabled)"),'Deshabilita sumas al alcanzar el limite');
  check((await read()).phase==='planning','Limitar no envia ordenes');
  await setQty(own,2);await setQty(other,8);
  check(await cdp.eval("document.querySelector('[data-finance=balance]').textContent.includes('30,00')"),'Balance incluye borrador bursátil');
  await cdp.send('Page.reload');await until(()=>cdp.eval(`document.getElementById(${JSON.stringify('stock-qty-'+other)})?.value==='8'`),'draft restored');checks++;
  await send(tokenB,'pass',{round:1,stockOrders:{[own]:3}});
  await cdp.eval("document.querySelector('[data-action=pass]').click()");await waitForRefineries();
  check(await cdp.eval("(()=>{const stats=[...document.querySelectorAll('.top-stats .card')];return stats.length===3&&stats[0].textContent.includes('Tu saldo')&&stats[0].textContent.includes('$60,00')&&stats[1].textContent.includes('PV por deudas · último cierre')&&stats[2].textContent.includes('Pases')&&stats[2].textContent.includes('2 / 2')})()"),'Refinerías conserva el encabezado común con los datos de la partida');
  check(await cdp.eval("document.querySelector('#refineries-notice').textContent==='Producciones sin uso'&&document.querySelector('.phase-pane p').textContent.includes('cada productor grande')&&document.querySelector('.phase-step[aria-current=step] .phase-label').textContent==='Refinerías'&&!document.querySelector('.market-table, .finance-bar, #settle-form')"),'Refinerías muestra el cartel y oculta el mercado');
  check(await cdp.eval("[...document.querySelectorAll('.phase-number')].every(number=>getComputedStyle(number).display==='none')"),'En escritorio se muestran los nombres completos');
  await readyRefineries();
  await until(()=>cdp.eval("document.querySelector('[data-command=refineries-ready]')?.textContent.includes('esperando')"),'ready and waiting');
  check((await read()).phase==='refineries','Un solo Listo mantiene Refinerías');
  await cdp.send('Page.reload');await waitForRefineries();
  check(await cdp.eval("document.querySelector('[data-command=refineries-ready]').disabled"),'Se conserva Listo al recargar');
  await send(tokenB,'refineries-ready',{round:1});
  await until(()=>cdp.eval("!!document.querySelector('#settle-form')"),'market');
  check(await cdp.eval("!document.querySelector('#closing-prices').open"),'Precios de cierre empiezan cerrados en Mercado');
  await cdp.eval("document.querySelector('#closing-prices summary').click()");
  check(await cdp.eval("document.querySelector('#closing-prices').open&&document.querySelector('#closing-prices .market-table').getBoundingClientRect().height>0"),'Desplegar muestra la tabla de precios');
  await cdp.eval("document.querySelector('[data-action=refresh]').click()");
  await until(()=>cdp.eval("!document.querySelector('[data-action=refresh]').disabled"),'prices refresh');
  check(await cdp.eval("document.querySelector('#closing-prices').open"),'Actualizar la misma fase conserva la tabla abierta');
  check(await cdp.eval("document.querySelector('.stock-panel').textContent.includes('Operaciones bursátiles')"),'Liquidación muestra operaciones');
  state=await read();check(state.stock.round.market.trades.length===3,'Servidor ejecutó todas las órdenes');
  await send(session.token,'settle',{round:1,player:state.settlement.order[0]});
  await cdp.eval("document.querySelector('[data-action=refresh]').click()");
  await until(()=>cdp.eval("document.querySelector('#settle-form .card-title')?.textContent.includes('Empresa UI')"),'host settlement');
  await cdp.eval("document.querySelector('#settle-form').requestSubmit()");await until(()=>cdp.eval("!!document.querySelector('[data-command=maintenance]')"),'execution');
  check(await cdp.eval("!document.querySelector('#closing-prices').open"),'Al pasar a Ejecutar los precios vuelven a empezar cerrados');
  await cdp.eval("document.querySelector('#closing-prices summary').click()");
  check(await cdp.eval("document.querySelector('#closing-prices thead th:last-child').textContent==='Compra de emergencia'&&document.querySelectorAll('[data-emergency-buy]').length===14&&!document.querySelector('[data-emergency-buy=En], [data-emergency-buy=FT]')"),'Compras de emergencia excluyen Energía y fichas de técnica');
  check(await cdp.eval("document.querySelector('#closing-prices thead th:nth-child(3)').textContent==='Comprado'&&document.querySelectorAll('[data-emergency-count]').length===14&&[...document.querySelectorAll('[data-emergency-count]')].every(count=>count.textContent==='0')&&!document.querySelector('#closing-prices .sparkline')"),'Contadores en cero reemplazan al historial durante Ejecutar');
  let beforeEmergency=(await read()).players.find(p=>p.id===own).cash;
  for(const [item,price] of [['Fe',200],['Al',600],['IM',700],['project',300]]) {
    await cdp.eval(`document.querySelector('[data-emergency-buy="${item}"]').click()`);
    await until(async()=>{const current=await read();return current.players.find(p=>p.id===own).cash===beforeEmergency-price;},'emergency purchase '+item);
    await until(()=>cdp.eval("!document.querySelector('[data-emergency-buy]').disabled"),'emergency ready');
    beforeEmergency-=price;
    check((await read()).ledger.at(-1).emergency?.item===item,'Compra de emergencia registrada: '+item);
    check(await cdp.eval(`document.querySelector('[data-emergency-count="${item}"]').textContent==='1'`),'Contador aumenta tras confirmar: '+item);
  }
  await cdp.eval("document.querySelector('[data-emergency-buy=Fe]').click()");
  await until(()=>cdp.eval("document.querySelector('[data-emergency-count=Fe]').textContent==='2'"),'second emergency iron');
  await until(()=>cdp.eval("!document.querySelector('[data-emergency-buy]').disabled"),'second emergency ready');
  await send(tokenB,'emergency-buy',{round:1,item:'Fe'});
  await cdp.send('Page.reload');await until(()=>cdp.eval("!!document.querySelector('[data-emergency-count=Fe]')"),'reload emergency counts');
  await cdp.eval("document.querySelector('#closing-prices summary').click()");
  check(await cdp.eval("document.querySelector('[data-emergency-count=Fe]').textContent==='2'&&document.querySelector('[data-emergency-count=IM]').textContent==='1'&&document.querySelector('[data-emergency-count=project]').textContent==='1'"),'Recarga conserva las compras propias y excluye las de otro jugador');
  check(await cdp.eval("document.querySelector('#closing-prices').open"),'Comprar conserva abierto el panel de precios');
  check(await cdp.eval("(()=>{const next=document.querySelector('[data-command=maintenance]'),panel=next.closest('.card-body');return panel.querySelector('h2').textContent==='Ahora se ejecutan los proyectos'&&!!panel.querySelector('[aria-label=\"Orden de turno\"]')&&next.type==='button'&&Boolean(panel.querySelector('[data-cash-movement] button').compareDocumentPosition(next)&Node.DOCUMENT_POSITION_FOLLOWING)})()"),'Ejecución reúne orden, explicación, registro y avance');
  await cdp.eval("document.querySelector('[data-command=maintenance]').click()");await until(()=>cdp.eval("!!document.querySelector('#maintenance-pv')"),'PV declaration');
  check(await cdp.eval("!!document.querySelector('#closing-prices')&&!document.querySelector('#closing-prices').open"),'Precios de cierre cerrados también en Mantenimiento');
  check(await cdp.eval("(()=>{const form=document.querySelector('#maintenance-form'),panel=form.closest('.phase-card');return !!panel&&!form.classList.contains('card')&&panel.querySelectorAll('.card').length===0&&!panel.contains(document.querySelector('.maintenance-events'))&&!panel.contains(document.querySelector('#cash-form'))&&!panel.contains(document.querySelector('#closing-prices'))&&!panel.contains(document.querySelector('[data-command=next]'))})()"),'La tarjeta de pestañas termina con el formulario de mantenimiento; eventos, caja y precios quedan fuera');
  check(await cdp.eval("document.querySelector('#maintenance-pv').required&&document.querySelector('#maintenance-pv').value===''"),'PV obligatorio sin asumir puntaje');
  check(await cdp.eval("Array.from(document.querySelectorAll('.maintenance-track input')).map(input=>input.name).join(',')==='discs,operatingCosts,support'"),'Orden de selectores con bolsa: discos, costos operativos y soporte');
  check(await cdp.eval("!document.querySelector('#cash-form')&&!document.querySelector('.maintenance-event-count')"),'Mantenimiento no muestra cobros ni eventos');
  await cdp.eval("document.querySelector('#maintenance-pv').value='6';document.querySelector('#maintenance-pv').dispatchEvent(new Event('input',{bubbles:true}));document.querySelector('#maintenance-form').requestSubmit()");
  await until(()=>cdp.eval("!document.querySelector('#maintenance-form')"),'maintenance confirmation');
  check(!(await read()).stock.round.maintenance,'Espera a todos antes de evaluar dividendos');
  await send(tokenB,'maintain',{round:1,operatingCosts:3,support:0,pv:3});
  await cdp.eval("document.querySelector('[data-action=refresh]').click()");
  await until(()=>cdp.eval("document.querySelector('.stock-panel')?.textContent.includes('Resultados de mantenimiento')"),'stock results');
  check(await cdp.eval("document.querySelector('.stock-panel').textContent.includes('Sin expectativa')"),'Primera ronda exenta visible');
  check(await cdp.eval("document.querySelectorAll('.maintenance-pv-result').length===2&&!document.querySelector('#cash-form')"),'Resumen de puntos conserva oculto el formulario de dinero por eventos');
  await advanceRound(1);
  await until(()=>cdp.eval("!!document.querySelector('[data-stock-qty]')"),'round two');
  state=await read();check(state.round===2&&state.stock.companies[own].price===345,'Nueva ronda conserva cierre y expectativas');
  // A second cycle exercises nonzero dividend payouts and the public history.
  await send(tokenB,'pass',{round:2});await cdp.eval("document.querySelector('[data-action=pass]').click()");
  await waitForRefineries();await send(tokenB,'refineries-ready',{round:2});await readyRefineries();
  await until(()=>cdp.eval("!!document.querySelector('#settle-form')"),'second market');
  state=await read();for(const player of state.settlement.order)await send(session.token,'settle',{round:2,player});
  await cdp.eval("document.querySelector('[data-action=refresh]').click()");
  await until(()=>cdp.eval("!!document.querySelector('[data-emergency-count=Fe]')"),'second execution counters');
  check(await cdp.eval("[...document.querySelectorAll('[data-emergency-count]')].every(count=>count.textContent==='0')"),'Los contadores empiezan en cero en la nueva ronda');
  await send(session.token,'maintenance',{round:2});
  await send(session.token,'maintain',{round:2,operatingCosts:3,support:0,pv:10});
  await send(tokenB,'maintain',{round:2,operatingCosts:3,support:0,pv:4});
  await cdp.eval("document.querySelector('[data-action=refresh]').click()");
  await until(()=>cdp.eval("document.querySelector('.stock-panel')?.textContent.includes('Cumple')"),'dividend results');
  check(await cdp.eval("document.querySelector('.stock-panel').textContent.includes('Historial bursátil')"),'Historial de ronda anterior visible');
  state=await read();check(state.stock.round.maintenance.results[own].paidUnits>0,'Dividendos debitados en segunda ronda');
  const penalty=state.stock.round.maintenance.results[other];
  check(penalty.pvDelta<0,'Segundo jugador incumple expectativas');
  check(await cdp.eval(`(()=>{const card=document.querySelector('[data-pv-player="${other}"]');return card.textContent.includes('Pierde ${-penalty.pvDelta} PV')&&card.textContent.includes('${penalty.finalPv} PV')&&parseFloat(getComputedStyle(card.querySelector('.maintenance-pv-change')).fontSize)>=25})()`),'Penalización y puntaje final destacados en grande');
  const artifacts=path.join(__dirname,'artifacts');fs.mkdirSync(artifacts,{recursive:true});
  let shot=await cdp.send('Page.captureScreenshot',{format:'png'});fs.writeFileSync(path.join(artifacts,'stock-desktop.png'),Buffer.from(shot.data,'base64'));
  await advanceRound(2);await until(()=>cdp.eval("!!document.querySelector('[data-stock-qty]')"),'round three');
  await cdp.send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});
  await cdp.send('Page.reload');await until(()=>cdp.eval("!!document.querySelector('[data-stock-qty]')"),'mobile reload');
  check(await cdp.eval("document.documentElement.scrollWidth<=document.documentElement.clientWidth"),'Sin desborde horizontal en celular');
  check(await cdp.eval("document.querySelector('#app').getBoundingClientRect().width>=innerWidth-30"),'Aprovecha el ancho del celular');
  check(await cdp.eval("(()=>{const rect=document.querySelector('.finance-action').getBoundingClientRect();return rect.left>=0&&rect.right<=innerWidth&&rect.bottom<=innerHeight})()"),'Botón inferior visible en celular');
  await cdp.eval("document.querySelector('.stock-panel details').open=true");
  check(await cdp.eval("document.documentElement.scrollWidth<=document.documentElement.clientWidth"),'Historial abierto no desborda en celular');
  await cdp.eval("document.querySelector('.stock-panel details').open=false");
  await setQty(own,-1);
  check(await cdp.eval("document.querySelector('[data-finance=balance]').textContent.includes('+')"),'Venta actualiza balance en tiempo real');
  await cdp.eval(`document.querySelector('[data-stock-id="${own}"][data-stock-step="-1"]').click()`);
  check(await cdp.eval(`document.getElementById('stock-qty-${own}').value==='-2'`),'Stepper permite vender acciones propias');
  shot=await cdp.send('Page.captureScreenshot',{format:'png'});fs.writeFileSync(path.join(artifacts,'stock-mobile.png'),Buffer.from(shot.data,'base64'));
  await cdp.send('Emulation.setDeviceMetricsOverride',{width:320,height:740,deviceScaleFactor:1,mobile:true});
  await cdp.send('Page.reload');await until(()=>cdp.eval("!!document.querySelector('[data-stock-qty]')"),'narrow phone');
  check(await cdp.eval("document.documentElement.scrollWidth<=document.documentElement.clientWidth"),'Sin desborde a 320px');
  check(await cdp.eval("(()=>{const items=[...document.querySelectorAll('.phase-tabs .nav-item')];return items.length===7&&new Set(items.map(item=>item.getBoundingClientRect().top)).size===1})()"),'Las siete fases se organizan en una fila a 320px');
  check(await cdp.eval("[...document.querySelectorAll('.phase-step')].every((step,i)=>{const label=step.querySelector('.phase-label'),number=step.querySelector('.phase-number'),active=step.classList.contains('active');return number.textContent===String(i+1)&&(getComputedStyle(number).display==='none')===active&&(getComputedStyle(label).position==='absolute')===!active})"),'En móvil se ven los números y el nombre completo de la fase activa');
  check(await cdp.eval("(()=>{const strip=document.querySelector('.phase-steps'),bounds=strip.getBoundingClientRect();return strip.scrollWidth<=strip.clientWidth&&[...strip.querySelectorAll('.phase-step')].every(tab=>{const r=tab.getBoundingClientRect();return r.left>=bounds.left-1&&r.right<=bounds.right+1&&tab.scrollWidth<=tab.clientWidth})})()"),'Todas las pestañas y sus textos caben sin scroll a 320px');
  const phaseClip=await cdp.eval("(()=>{const r=document.querySelector('.phase-steps').getBoundingClientRect();return {x:r.left+scrollX,y:r.top+scrollY,width:r.width,height:r.height+2,scale:1}})()");
  const phaseShot=await cdp.send('Page.captureScreenshot',{format:'png',clip:phaseClip,captureBeyondViewport:true});
  fs.writeFileSync(path.join(artifacts,'phase-tabs-mobile.png'),Buffer.from(phaseShot.data,'base64'));
  // A game created without the option has neither stock controls nor a PV requirement.
  const plainToken=randomBytes(32).toString('hex');const plain=await send(plainToken,'create',{name:'Sin bolsa'});
  await send(plainToken,'start',{round:0},plain.code);
  await cdp.eval(`localStorage.setItem('syncrodyson-session-v1',${JSON.stringify(JSON.stringify({code:plain.code,token:plainToken,name:'Sin bolsa'}))})`);
  await cdp.send('Page.reload');await until(()=>cdp.eval("!!document.querySelector('[data-action=pass]')"),'plain planning');
  check(await cdp.eval("!document.querySelector('.stock-panel')&&!document.querySelector('[data-stock-qty]')"),'Partida sin bolsa conserva interfaz');
  check(await cdp.eval("(()=>{const tabs=document.querySelector('.phase-card > .card-header'),body=tabs.nextElementSibling,table=body.querySelector('.market-table-card');return tabs.parentElement.classList.contains('card')&&!!tabs.querySelector('.nav.nav-tabs.card-header-tabs')&&body.classList.contains('card-body')&&!!body.querySelector('.tab-content > .tab-pane.active.show')&&Math.abs(tabs.getBoundingClientRect().bottom-body.getBoundingClientRect().top)<1&&getComputedStyle(table).borderTopWidth==='0px'})()"),'Estructura Tabler: card, card-header con pestañas y card-body unidos');
  const attachedClip=await cdp.eval("(()=>{const r=document.querySelector('.phase-steps').getBoundingClientRect();return {x:r.left+scrollX,y:r.top+scrollY,width:r.width,height:r.height+125,scale:1}})()");
  const attachedShot=await cdp.send('Page.captureScreenshot',{format:'png',clip:attachedClip,captureBeyondViewport:true});
  fs.writeFileSync(path.join(artifacts,'phase-tabs-attached-mobile.png'),Buffer.from(attachedShot.data,'base64'));
  await cdp.eval("document.querySelector('[data-action=pass]').click()");await waitForRefineries();await readyRefineries();
  await until(()=>cdp.eval("!!document.querySelector('#settle-form')"),'plain market');
  await cdp.eval("document.querySelector('#settle-form').requestSubmit()");
  await until(()=>cdp.eval("!!document.querySelector('[data-command=maintenance]')"),'plain execution');
  await cdp.eval("document.querySelector('[data-command=maintenance]').click()");await until(()=>cdp.eval("!!document.querySelector('#maintenance-form')"),'plain maintenance');
  check(await cdp.eval("(()=>{const items=[...document.querySelectorAll('.phase-tabs .nav-item')];const label=document.querySelector('.phase-step.active .phase-label');return label.textContent==='Mantenimiento'&&label.clientWidth>0&&new Set(items.map(item=>item.getBoundingClientRect().top)).size===1&&items.every(item=>item.scrollWidth<=item.clientWidth)})()"),'El nombre Mantenimiento cabe en la fila móvil');
  check(await cdp.eval("!document.querySelector('#maintenance-pv')"),'Sin bolsa no se piden PV');
  check(await cdp.eval("!document.querySelector('.maintenance-event-count')&&!document.querySelector('#cash-form')"),'Mantenimiento en solitario mantiene sus controles de fase');
  check(await cdp.eval("[...document.querySelectorAll('[data-maintenance-track=operatingCosts] .track-value')].map(e=>e.textContent).join(',')==='−$6,−$8,−$10,−$12,−$15,−$17,−$18,−$20,−$23,−$25,−$28,−$30,−$35,−$40,−$45,−$50,−$55'"),'Los costos operativos coinciden con el tablero');
  check(await cdp.eval("[...document.querySelectorAll('[data-maintenance-track=operatingCosts] .track-value')].every(e=>getComputedStyle(e).visibility==='visible')"),'Los diecisiete costos quedan visibles');
  await cdp.eval(`localStorage.setItem('syncrodyson-maintenance-${plain.code}',JSON.stringify({round:1,player:${JSON.stringify(plain.me)},choice:{mines:2,barracks:14,support:1,discs:2}}))`);
  await cdp.send('Page.reload');await until(()=>cdp.eval("!!document.querySelector('#maintenance-operatingCosts')"),'maintenance old draft');
  check(await cdp.eval("document.querySelector('#maintenance-operatingCosts').value==='0'&&document.querySelector('#maintenance-discs').value==='2'&&document.querySelector('#maintenance-support').value==='1'"),'Un borrador anterior conserva discos y soporte y comienza con el primer costo');
  check(await cdp.eval("document.querySelectorAll('[data-maintenance-track=discs]').length===17&&document.querySelectorAll('[data-maintenance-track=operatingCosts]').length===17"),'17 posiciones de discos y 17 costos operativos');
  check(await cdp.eval("document.querySelector('[data-maintenance-track=discs][data-value=\"0\"]').textContent.includes('+$10')&&document.querySelector('[data-maintenance-track=discs][data-value=\"16\"]').textContent.includes('+$42')"),'Importes de discos coinciden con el tablero');
  await cdp.eval("document.querySelector('[data-maintenance-track=discs][data-value=\"16\"]').click();document.querySelector('[data-maintenance-track=operatingCosts][data-value=\"7\"]').click();document.querySelector('[data-maintenance-track=support][data-value=\"0\"]').click()");
  check(await cdp.eval("document.querySelector('#maintenance-total').textContent.includes('22,00')"),'Total inmediato: $42 de discos menos $20 de costos operativos');
  check(await cdp.eval("Array.from(document.querySelectorAll('.maintenance-track input')).map(input=>input.name).join(',')==='discs,operatingCosts,support'"),'Orden de selectores sin bolsa');
  check(await cdp.eval("(()=>{const button=document.querySelector('[data-maintenance-track=operatingCosts][data-value=\"16\"]'),label=button.querySelector('.track-value'),rect=label.getBoundingClientRect();return getComputedStyle(label).whiteSpace==='nowrap'&&rect.height<=parseFloat(getComputedStyle(label).lineHeight)+1&&rect.width<=button.clientWidth})()"),'El importe de −$55 cabe en una sola línea a 320px');
  // Reproduce a browser that still has app.css from before the wrapping fix.
  await cdp.eval("(()=>{for(const sheet of document.styleSheets){if(!sheet.href?.includes('/assets/app.css'))continue;for(let i=sheet.cssRules.length-1;i>=0;i--){const rule=sheet.cssRules[i];if(rule.selectorText==='.maintenance-circle .track-value')sheet.deleteRule(i);else if(rule.selectorText==='.maintenance-circle')rule.style.removeProperty('padding')}}})()");
  check(await cdp.eval("[7,16].every(position=>{const button=document.querySelector('[data-maintenance-track=operatingCosts][data-value=\"'+position+'\"]'),label=button.querySelector('.track-value'),range=document.createRange();range.selectNodeContents(label);return range.getClientRects().length===1&&label.getBoundingClientRect().width<=button.clientWidth&&parseFloat(getComputedStyle(button).paddingLeft)===0})"),'Importes negativos en un solo renglón incluso con el CSS anterior');
  const maintenanceClip=await cdp.eval("(()=>{const r=document.querySelector('#maintenance-operatingCosts').closest('fieldset').getBoundingClientRect();return {x:r.left+scrollX,y:r.top+scrollY,width:r.width,height:r.height,scale:1}})()");
  const maintenanceShot=await cdp.send('Page.captureScreenshot',{format:'png',clip:maintenanceClip,captureBeyondViewport:true});
  fs.writeFileSync(path.join(artifacts,'maintenance-values-mobile.png'),Buffer.from(maintenanceShot.data,'base64'));
  await cdp.send('Page.reload');await until(()=>cdp.eval("!!document.querySelector('#maintenance-discs')"),'maintenance draft reload');
  check(await cdp.eval("document.querySelector('#maintenance-discs').value==='16'&&document.querySelector('#maintenance-operatingCosts').value==='7'"),'Recarga conserva discos y costos sin confirmar');
  check(await cdp.eval("document.documentElement.scrollWidth<=document.documentElement.clientWidth"),'Mantenimiento con discos no desborda a 320px');
  await cdp.eval("document.querySelector('#maintenance-form').requestSubmit()");await until(()=>cdp.eval("!document.querySelector('#maintenance-form')"),'plain maintenance submitted');
  await until(()=>cdp.eval("!!document.querySelector('[data-phase=events]')"),'solo maintenance opens events automatically');
  await send(plainToken,'start-research',{round:1},plain.code);
  const nextPlain=await send(plainToken,'next',{round:1},plain.code);
  check(nextPlain.players[0].maintenanceChoice.discs===16&&nextPlain.players[0].maintenanceChoice.operatingCosts===7,'Servidor recuerda ambas selecciones');
  check(nextPlain.ledger.find(entry=>entry.maintenance)?.amount===2200,'Servidor acredita el mismo total mostrado');
  await cdp.eval(`localStorage.removeItem('syncrodyson-maintenance-${plain.code}')`);
  await cdp.send('Page.reload');await until(()=>cdp.eval("!!document.querySelector('[data-action=pass]')"),'plain next round');
  await cdp.eval("document.querySelector('[data-action=pass]').click()");await waitForRefineries();await readyRefineries();
  await until(()=>cdp.eval("!!document.querySelector('#settle-form')"),'plain next market');
  await cdp.eval("document.querySelector('#settle-form').requestSubmit()");await until(()=>cdp.eval("!!document.querySelector('[data-command=maintenance]')"),'plain next execution');
  await cdp.eval("document.querySelector('[data-command=maintenance]').click()");await until(()=>cdp.eval("!!document.querySelector('#maintenance-form')"),'plain next maintenance');
  check(await cdp.eval("document.querySelector('#maintenance-discs').value==='16'&&document.querySelector('#maintenance-operatingCosts').value==='7'"),'Nueva ronda restaura selecciones desde el servidor sin almacenamiento local');
  await cdp.eval("document.querySelector('[data-tab=account]').click()");await until(()=>cdp.eval("!!document.querySelector('#cash-form')"),'plain account');
  check(await cdp.eval("!document.querySelector('#cash-amount').disabled"),'Caja manual sigue habilitada sin bolsa');

  check(cdp.errors.length===0,'Sin excepciones JavaScript: '+JSON.stringify(cdp.errors));
  console.log(`OK: ${checks} comprobaciones en Chrome real, dos rondas, recarga, dividendos y vista móvil.`);
}
run().catch(error=>{console.error(error);process.exitCode=1;}).finally(async()=>{
  if(cdp){try{await cdp.send('Browser.close');}catch{}cdp.ws.close();}
  if(browser)browser.kill();if(server)server.kill();
  // Only files created inside our unique OS temporary directory are removed.
  await pause(500);
  const resolved=path.resolve(temp);
  if(path.dirname(resolved)===path.resolve(os.tmpdir())&&path.basename(resolved).startsWith('sync-stock-ui-')) {
    try{fs.rmSync(resolved,{recursive:true,force:true});}catch{}
  }
});
