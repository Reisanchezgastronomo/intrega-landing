/* UNA TAZA QUE TRANSFORMA · MASTERITY TECH · CANDIDATA LOCAL 1.0
   Modelo económico y cuestionario derivados de la lectura verificada del cuaderno original.
   Sin backend, sin analítica, sin transmisión de datos. */
'use strict';
const $=id=>document.getElementById(id);
const FIELDS=[
{id:'kg',label:'Precio del café por kg',unit:'USD/kg',values:[10,14],min:0.01,max:100000},
{id:'dose',label:'Café dosificado por taza',unit:'g',values:[12,10],min:0.1,max:1000},
{id:'waste',label:'Merma sobre café comprado',unit:'%',values:[12,3],min:0,max:99.9},
{id:'price',label:'Precio neto de venta',unit:'USD/taza',values:[1,1],min:0,max:100000},
{id:'other',label:'Otros costes variables',unit:'USD/taza',values:[.2,.2],min:0,max:100000}
];
const EPS=1e-8;
const FORMAT=(v,n=2)=>new Intl.NumberFormat('es-VE',{minimumFractionDigits:n,maximumFractionDigits:n,useGrouping:true}).format(v);
const DOLLAR=(v,n=2)=>(v<0?'−':'')+'$'+FORMAT(Math.abs(v),n);
const signed=(v,n=2,suffix='')=>(v>EPS?'+':v< -EPS?'−':'')+FORMAT(Math.abs(v),n)+suffix;
const moneyDelta=v=>(v>EPS?'+':v< -EPS?'−':'')+DOLLAR(Math.abs(v));
const clean=(v,max=90)=>String(v||'').trim().replace(/[<>\x00-\x1F]/g,'').slice(0,max);
const advice={
'Rendimiento':{title:'El rendimiento no empieza en el precio.',summary:'Evalúa cuántas tazas servibles obtienes del café comprado, cuánto cuesta cada taza y qué contribución conserva cada venta.',action:'Pesa dosis, merma y producción vendible por turno antes de modificar la receta.',evidence:'Registra siete días de kilos utilizados, dosis, tazas vendidas y descartes.',next:'Separa pérdidas de molienda, dosificación, extracción y bebidas repetidas.'},
'Consistencia':{title:'La calidad debe poder repetirse.',summary:'Una buena bebida aislada no constituye un estándar. La consistencia se comprueba con preparaciones comparables y evaluación sensorial.',action:'Define una receta de referencia y practica cinco extracciones consecutivas.',evidence:'Compara dosis, bebida, tiempo y sabor por operador, turno y equipo. Registra descartes.',next:'Estandariza solo después de verificar el sabor y la repetibilidad.'},
'Autonomía':{title:'El resultado debe sobrevivir a la persona.',summary:'Una operación que depende de un solo barista o de la presencia permanente del dueño tiene una dependencia que conviene reducir.',action:'Asigna responsable de receta, apertura, limpieza, calibración y registros.',evidence:'Observa durante siete días el cumplimiento del estándar sin supervisión extraordinaria.',next:'Transfiere competencias y verifica la autonomía entre turnos.'},
'Recompra':{title:'Una buena taza, todos los días.',summary:'La calidad y la satisfacción favorecen la intención de regresar, pero las compras efectivas también dependen de precio, servicio, acceso y demanda.',action:'Reproduce la calidad y observa recurrencia, frecuencia, tazas vendidas y cesta completa.',evidence:'Compara períodos equivalentes; si existen datos legítimos de clientes, mide recompra real. Sin ellos, no confundas ventas con una tasa de recompra.',next:'Contrasta variaciones de ventas con horarios, precio, promociones y otros factores. Revisa contribución y kg consumidos.'}
};
const businessFocus={
'Panadería o cafetería':'Compara turnos, bebidas con leche, inventario y ventas junto con pan o postres.',
'Restaurante':'Considera el café como parte de la experiencia y de la cesta total.',
'Hotel':'Separa venta directa, desayunos incluidos y coste por huésped.',
'Grupo multisede':'Compara recetas y desempeño entre locales con un estándar común.',
'Catering o cocina central':'Mide rendimiento, transporte, temperatura y consistencia por lote.',
'Otro establecimiento':'Define dónde se prepara, quién controla y cómo se registra cada servicio.'};
const roles={preparador:'QUIEN PREPARA · APRENDIZAJE',propietario:'QUIEN DIRIGE · INTELIGENCIA ECONÓMICA',proveedor:'QUIEN SUMINISTRA · VALOR COMERCIAL'};
const anchorRoles={metodo:'preparador',practica:'preparador',economia:'propietario',simulador:'propietario','commercial-model':'propietario',recompra:'propietario',orientacion:'propietario','valor-proveedor':'proveedor'};
let lastModel=null,lastCurrent=null,lastProfile=null,edited=false;
function calcScenario(vals,volume){
 if(!Number.isFinite(volume)||volume<0||!FIELDS.every(f=>Number.isFinite(vals[f.id])&&vals[f.id]>=f.min&&vals[f.id]<=f.max))return null;
 const yieldPerKg=1000*(1-vals.waste/100)/vals.dose,coffeeCost=vals.kg/yieldPerKg,margin=vals.price-vals.other-coffeeCost,monthly=margin*volume,kilos=volume/yieldPerKg,revenue=vals.price*volume,purchase=vals.kg*kilos;
 return [yieldPerKg,coffeeCost,margin,monthly,kilos,revenue,purchase].every(Number.isFinite)?{...vals,volume,yieldPerKg,coffeeCost,margin,monthly,kilos,revenue,purchase}:null;
}
function compare(a,b,growth){
 if(!a||!b)return null;
 const gap=a.monthly-b.monthly,additional=gap>EPS?(b.margin>EPS?Math.max(0,Math.ceil((gap-1e-9)/b.margin)):null):0;
 const g=Number.isFinite(growth)&&growth>=-100&&growth<=1000?growth:null;
 const volume=g===null?null:Math.round(a.volume*(1+g/100));
 const projected=volume===null?null:calcScenario(b,volume);
 const equalKilosVolume=a.kilos*b.yieldPerKg;
 const moreKilos=Math.floor(equalKilosVolume+1e-9)+1;
 return {current:a,target:b,gap,additional,volume:a.volume,growth:g,projected,equalKilosVolume,moreKilos};
}
function fieldNode(field,index){
 const d=document.createElement('label');d.className='field';d.htmlFor=field.id+index;d.textContent=field.label;
 const span=document.createElement('span');span.className='unit';span.textContent=field.unit;
 const i=document.createElement('input');Object.assign(i,{id:field.id+index,type:'number',value:String(field.values[index]),min:String(field.min),max:String(field.max),step:'any',inputMode:'decimal',required:true});i.setAttribute('aria-label',field.label+' — '+(index?'alternativa':'actual'));
 d.append(span,i);return d;
}
function readScenario(index,volume){const entries=FIELDS.map(f=>[f.id,$(f.id+index)]);if(entries.some(([,e])=>!e||!e.checkValidity()||!e.value.trim()||!Number.isFinite(e.valueAsNumber)))return null;return calcScenario(Object.fromEntries(entries.map(([k,e])=>[k,e.valueAsNumber])),volume);}
function showRole(role){
 const selected=Object.hasOwn(roles,role)?role:null;
 document.querySelectorAll('[data-role]').forEach(el=>el.hidden=el.dataset.role!==selected);
 $('role-status').hidden=!selected;$('selected-role').textContent=selected?roles[selected]:'';
 document.querySelectorAll('.role-card a[data-open]').forEach(a=>{if(a.dataset.open===selected)a.setAttribute('aria-current','true');else a.removeAttribute('aria-current');});
}
function routeHash(){let h;try{h=decodeURIComponent(location.hash.slice(1));}catch{return;}if(Object.hasOwn(anchorRoles,h))showRole(anchorRoles[h]);else if(['','inicio','para-ti','idea'].includes(h))showRole(null);}
function initRoutes(){document.querySelectorAll('[data-open]').forEach(a=>a.addEventListener('click',()=>showRole(a.dataset.open)));window.addEventListener('hashchange',routeHash);routeHash();}
function row(container,label,av,bv){const d=document.createElement('div');d.className='result-row';const labelEl=document.createElement('span');labelEl.textContent=label;const a=document.createElement('strong'),b=document.createElement('strong');a.textContent=av;b.textContent=bv;d.append(labelEl,a,b);container.append(d);}
function kpi(container,label,value,delta){const d=document.createElement('div');d.className='kpi';const s=document.createElement('span');s.textContent=label;const v=document.createElement('strong');v.textContent=value;const m=document.createElement('small');m.textContent=delta;d.append(s,v,m);container.append(d);}
function baseReading(a,b){
 const dy=b.yieldPerKg-a.yieldPerKg;
 const ytext=Math.abs(dy)<=EPS?'mantiene el rendimiento por kilogramo':`${dy>0?'produce':'produce'} ${FORMAT(Math.abs(dy),1)} tazas/kg ${dy>0?'más':'menos'}`;
 const dc=b.monthly-a.monthly;
 return `La alternativa ${ytext} y ${Math.abs(dc)<=EPS?'mantiene la contribución mensual':`${dc>0?'aumenta':'reduce'} la contribución mensual en ${DOLLAR(Math.abs(dc))}`} al mismo volumen de ventas.`;
}
function calculate(){
 const ve=$('volume'),validVolume=ve.checkValidity()&&ve.value.trim()&&Number.isFinite(ve.valueAsNumber);const volume=validVolume?ve.valueAsNumber:NaN;
 const a=lastCurrent=readScenario(0,volume),b=readScenario(1,volume),ge=$('growth');const growth=ge.checkValidity()&&ge.value.trim()?ge.valueAsNumber:NaN;
 lastModel=compare(a,b,growth);
 $('data-mode').textContent=edited?'SUPUESTOS EDITADOS · SIN VERIFICAR':'EJEMPLO ILUSTRATIVO';
 $('current-short').textContent=a?DOLLAR(a.monthly):'—';const results=$('base-results');results.replaceChildren();
 const measures=[['Tazas servibles/kg','yieldPerKg',v=>FORMAT(v,1)],['Coste café/taza','coffeeCost',v=>DOLLAR(v,3)],['Contribución/taza','margin',v=>DOLLAR(v,3)],['Contribución mensual','monthly',DOLLAR],['Consumo teórico de café','kilos',v=>FORMAT(v,2)+' kg']];
 measures.forEach(([label,key,fmt])=>row(results,label,a?fmt(a[key],2):'—',b?fmt(b[key],2):'—'));
 const err=$('calculator-error');err.hidden=!!lastModel;err.textContent=!a?'Revisa el volumen y los campos de la situación actual.':!b?'Revisa los campos de la alternativa. Tu situación actual sigue disponible.':'';
 if(!lastModel){$('reading').textContent='Completa los datos válidos para comparar.';$('additional-sales').textContent='—';$('threshold').textContent='';$('action-reading').textContent='';renderGrowth(null);updateProfile();return null;}
 $('reading').textContent=baseReading(a,b);
 $('additional-sales').textContent=lastModel.additional===null?'—':FORMAT(lastModel.additional,0);
 $('threshold').textContent=lastModel.additional===null?'La pérdida de contribución no se compensa con más ventas a este margen alternativo.':lastModel.additional===0?'Tazas adicionales necesarias para igualar la contribución base: ninguna al volumen indicado.':'Tazas adicionales al mes necesarias para compensar la diferencia, con margen alternativo constante.';
 $('action-reading').textContent=b.margin<=0?'La contribución alternativa es nula o negativa. Revisa precio y costes antes de promover más volumen.':a.margin<=0?'La contribución actual es nula o negativa; revisa su viabilidad económica.':'Comprueba que la receta es sensorialmente satisfactoria, que el precio es aceptable y que hay demanda y capacidad para servir más.';
 renderGrowth(lastModel);updateProfile();return lastModel;
}
function renderGrowth(m){const c=$('growth-results');c.replaceChildren();if(!m||!m.projected){$('growth-reading').textContent=m?'Introduce una variación de ventas válida entre −100 % y +1.000 %.':'Completa ambos escenarios válidos.';$('kg-threshold').textContent='';return;}
 const a=m.current,b=m.target,p=m.projected;
 kpi(c,'Tazas vendidas / mes',FORMAT(p.volume,0),signed(p.volume-a.volume,0,' tazas vs actual'));
 kpi(c,'Ingresos netos / mes',DOLLAR(p.revenue),moneyDelta(p.revenue-a.revenue)+' vs actual');
 kpi(c,'Contribución / mes',DOLLAR(p.monthly),moneyDelta(p.monthly-a.monthly)+' vs actual');
 kpi(c,'Café comprado teórico / mes',FORMAT(p.kilos,2)+' kg',signed(p.kilos-a.kilos,2,' kg vs actual'));
 kpi(c,'Valor teórico de compras de café',DOLLAR(p.purchase),moneyDelta(p.purchase-a.purchase)+' vs actual');
 kpi(c,'Contribución por taza',DOLLAR(p.margin,3),moneyDelta(p.margin-a.margin)+' vs actual');
 const vdiff=p.volume-a.volume,kdiff=p.kilos-a.kilos,mdiff=p.monthly-a.monthly;
 const volumeText=Math.abs(vdiff)<=EPS?'el mismo volumen de tazas':(vdiff>0?'más':'menos')+' tazas';
 const kgText=Math.abs(kdiff)<=EPS?'los mismos kilos de café':(kdiff>0?'más':'menos')+' kilos de café';
 const profitText=Math.abs(mdiff)<=EPS?'la misma contribución':(mdiff>0?'una contribución mayor':'una contribución menor');
 $('growth-reading').textContent=`En este escenario se venderían ${volumeText}, con ${profitText}, y se consumirían ${kgText} que en la situación actual. ${vdiff>0&&kdiff< -EPS?'Vender más tazas no implica comprar más café si mejora el rendimiento. ':''}${b.margin<=0?'Más ventas no corrigen una contribución unitaria no positiva. ':''}No equivale a una garantía de demanda ni de recompra.`;
 $('kg-threshold').textContent=`Con el rendimiento alternativo, necesitarías al menos ${FORMAT(m.moreKilos,0)} tazas/mes (${signed((m.moreKilos/a.volume-1)*100,1,'% vs base')}) para superar estrictamente el consumo teórico actual de café. El valor de compras también depende del precio/kg; no es el margen del proveedor.`;
}
function initEconomy(){FIELDS.forEach(f=>{ $('model-current').append(fieldNode(f,0));$('model-target').append(fieldNode(f,1));});['model-current','model-target','volume','growth'].forEach(id=>$(id).addEventListener('input',()=>{edited=true;calculate();}));$('reset').addEventListener('click',()=>{FIELDS.forEach(f=>f.values.forEach((v,i)=>$(f.id+i).value=String(v)));$('volume').value='3000';$('growth').value='10';edited=false;calculate();});}
function initPractice(){const root=$('practice-rows');const keys=[['dose','Dosis (g)',.1,1000],['drink','Bebida (g)',.1,5000],['seconds','Tiempo (s)',.1,600]];
 for(let i=1;i<=5;i++){const rowEl=document.createElement('div');rowEl.className='practice-row';const n=document.createElement('strong');n.textContent='0'+i;rowEl.append(n);
 for(const [key,title,min,max] of keys){const l=document.createElement('label');l.textContent=title;l.htmlFor=`p-${key}-${i}`;const e=document.createElement('input');Object.assign(e,{id:l.htmlFor,type:'number',min:String(min),max:String(max),step:'any',inputMode:'decimal',required:true});e.setAttribute('aria-label',`Taza ${i}, ${title}`);l.append(e);rowEl.append(l);}
 const l=document.createElement('label');l.textContent='Sabor';l.htmlFor=`p-taste-${i}`;const sel=document.createElement('select');sel.id=l.htmlFor;sel.setAttribute('aria-label',`Taza ${i}, sabor`);[['','Sin evaluar'],['ok','Satisfactorio'],['adjust','Requiere ajuste'],['discard','Descartada']].forEach(([v,t])=>{const opt=document.createElement('option');opt.value=v;opt.textContent=t;sel.append(opt);});l.append(sel);rowEl.append(l);root.append(rowEl);}
 root.addEventListener('input',practiceResult);root.addEventListener('change',practiceResult);$('practice-reset').addEventListener('click',()=>{root.querySelectorAll('input,select').forEach(el=>el.value='');practiceResult();});}
function practiceResult(){const rows=[];for(let i=1;i<=5;i++){const vals=['dose','drink','seconds'].map(k=>$(`p-${k}-${i}`));const taste=$(`p-taste-${i}`).value;if(vals.every(e=>e.checkValidity()&&e.value.trim()&&Number.isFinite(e.valueAsNumber))&&taste)rows.push({dose:vals[0].valueAsNumber,drink:vals[1].valueAsNumber,seconds:vals[2].valueAsNumber,taste});}
 const out=$('practice-result');out.replaceChildren();out.hidden=rows.length!==5;$('practice-status').textContent=`${rows.length} de 5 preparaciones completas.`;if(rows.length!==5)return;
 const stat=(key,unit)=>{const v=rows.map(r=>r[key]);return `${FORMAT(Math.min(...v),1)}–${FORMAT(Math.max(...v),1)} ${unit} (media ${FORMAT(v.reduce((a,b)=>a+b,0)/5,1)})`;};
 const title=document.createElement('strong');title.textContent='Tus cinco preparaciones';out.append(title);
 ['Dosis: '+stat('dose','g'),'Bebida: '+stat('drink','g'),'Tiempo: '+stat('seconds','s'),`Sabor satisfactorio: ${rows.filter(r=>r.taste==='ok').length} de 5 · Descartes: ${rows.filter(r=>r.taste==='discard').length}`].forEach(t=>{const p=document.createElement('p');p.textContent=t;out.append(p);});
 const p=document.createElement('p');p.textContent='Compara los rangos con tu propia receta y el sabor. Si alguna taza requiere ajuste, cambia una sola variable y repite. Estos datos no certifican calidad ni competencia profesional.';out.append(p);}
function selected(name){return document.querySelector(`input[name="${name}"]:checked`)?.value||'';}
function choice(root,name,value){const l=document.createElement('label');const e=document.createElement('input');e.type='radio';e.name=name;e.value=value;l.append(e,document.createTextNode(value));root.append(l);}
function initProfile(){Object.keys(businessFocus).forEach(v=>choice($('business-choices'),'business',v));Object.keys(advice).forEach(v=>choice($('priority-choices'),'priority',v));$('profile-form').addEventListener('submit',e=>{e.preventDefault();const bus=selected('business'),priority=selected('priority');if(!bus||!priority){$('form-feedback').textContent='Selecciona el tipo de establecimiento y una prioridad.';return;}
 lastProfile={bus,priority};updateProfile();$('personal-result').hidden=false;$('form-feedback').textContent='Orientación disponible sin registro.';$('personal-result').scrollIntoView({block:'start',behavior:'smooth'});});$('profile-form').addEventListener('change',()=>{lastProfile=null;$('personal-result').hidden=true;$('form-feedback').textContent='Genera la orientación con tus nuevas elecciones.';});$('download-pdf').addEventListener('click',downloadPDF);}
function dynamicAdvice(profile,model){const a={...advice[profile.priority]};if(model){const b=model.target;const warning=b.margin<=0?' Atención: la contribución alternativa es nula o negativa. Revisa precio y costes antes de aumentar volumen.':model.gap>EPS?' La alternativa reduce la contribución al volumen base. No decidas solo por rendimiento.':'';a.summary+=warning;}return a;}
function updateProfile(){if(!lastProfile)return;const a=dynamicAdvice(lastProfile,lastModel);$('personal-title').textContent=a.title;$('personal-summary').textContent=a.summary+' '+businessFocus[lastProfile.bus];$('personal-action').textContent=a.action;$('personal-evidence').textContent=a.evidence;$('pdf-status').textContent='';}
function downloadPDF(){if(!lastProfile||!$('consent-delivery').checked){$('pdf-status').textContent='Genera tu orientación y autoriza el procesamiento local para descargar.';return;}
 try{const profile={...lastProfile,name:clean($('contact-name').value,70),company:clean($('company').value,90),marketing:$('consent-marketing').checked,model:lastModel,current:lastCurrent,edited,advice:dynamicAdvice(lastProfile,lastModel)};const bytes=buildPDF(profile);if(bytes.length<2000)throw Error('PDF incompleto');const url=URL.createObjectURL(new Blob([bytes],{type:'application/pdf'}));const a=document.createElement('a');a.href=url;a.download='Una_taza_que_transforma_ficha.pdf';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),45000);$('pdf-status').textContent='Ficha generada localmente; descarga iniciada.';try{if(typeof window.sciTrack==='function')window.sciTrack('pdf_click');}catch{}try{window.dataLayer=window.dataLayer||[];window.dataLayer.push({event:'sci_reward_download',product:'una-buena-taza'});if(typeof window.gtag==='function')window.gtag('event','sci_reward_download',{product:'una-buena-taza'});}catch{}}catch(e){$('pdf-status').textContent='No se pudo generar la ficha. Inténtalo de nuevo.';console.error(e);}}
/* Generador PDF 1.4 de tres páginas, derivado del generador original, sin dependencias. */
function buildPDF(p){
 const W=595.28,H=841.89,pages=[],C={ink:[.09,.11,.10],cream:[.96,.94,.90],sand:[.88,.83,.73],gray:[.35,.37,.35],white:[1,1,1],plum:[.318,.051,.224],ops:[.129,.302,.325],blue:[.0,.384,.769],line:[.76,.75,.71]};let c='';
 const rgb=v=>v.map(x=>x.toFixed(3)).join(' ');const sanitize=v=>String(v).replace(/[“”]/g,'"').replace(/[‘’]/g,"'").replace(/[—–−]/g,'-').replace(/→/g,'>').replace(/€/g,'EUR').replace(/\u00a0/g,' ').replace(/[^\x20-\x7E\xA0-\xFF]/g,'?');const esc=s=>sanitize(s).replace(/\\/g,'\\\\').replace(/\(/g,'\\(').replace(/\)/g,'\\)');
 const rect=(x,y,w,h,color)=>{c+=`${rgb(color)} rg ${x} ${y} ${w} ${h} re f\n`;};const line=(x,y,x2,y2,color,width=.7)=>{c+=`${rgb(color)} RG ${width} w ${x} ${y} m ${x2} ${y2} l S\n`;};const text=(s,x,y,size=12,font='F1',color=C.ink)=>{c+=`BT /${font} ${size} Tf ${rgb(color)} rg 1 0 0 1 ${x} ${y} Tm (${esc(s)}) Tj ET\n`;};
 const wrap=(v,width,size,font)=>{const words=sanitize(v).split(/\s+/),lines=[];let s='';const factor=font==='F3'?.55:.58;const max=Math.floor(width/(size*factor));for(let word of words){while(word.length>max){if(s){lines.push(s);s='';}lines.push(word.slice(0,max));word=word.slice(max);}if(s&&s.length+word.length+1>max){lines.push(s);s=word;}else s+=(s?' ':'')+word;}if(s)lines.push(s);return lines;};
 const para=(s,x,y,width,size=12,leading=18,font='F1',color=C.ink)=>{for(const t of wrap(s,width,size,font)){text(t,x,y,size,font,color);y-=leading;}return y;};
 const page=(n,title)=>{c='';rect(0,0,W,H,C.cream);rect(0,H-13,W,13,C.plum);text('MASTERITY',44,H-42,17,'F3',C.plum);text('TECH',149,H-42,14,'F2',C.blue);text('Productos digitales de inteligencia ejecutiva y operativa',44,H-58,8,'F1',C.gray);line(44,H-70,W-44,H-70,C.line);line(44,54,W-44,54,C.line);text('SIMPLIFICAR PARA TRANSFORMAR',44,36,8,'F2',C.gray);text(`${n} / ${title}`,W-220,36,8,'F2',C.gray);};const push=()=>pages.push(c);
 page(1,'ORIENTACIÓN');rect(44,360,W-88,366,C.plum);text('CUADERNOS DE TRANSFORMACIÓN EMPRESARIAL / 01',65,689,9,'F2',C.sand);text('Una taza',64,603,54,'F3',C.white);text('que transforma.',64,546,49,'F3',C.white);line(65,505,W-65,505,C.sand);para('No todos los cafés tienen que ser extraordinarios. Toda taza merece estar bien hecha.',65,471,438,17,24,'F3',C.white);text('CALIDAD · CONSISTENCIA · RECOMPRA',65,391,10,'F2',C.sand);
 text('FICHA PERSONALIZADA',44,325,10,'F2',C.gray);const company=p.company||'Establecimiento no indicado';text(company,44,294,Math.min(24,490/(Math.max(company.length,1)*.6)),'F3',C.ink);let y=para('Dirigida a: '+(p.name||'Responsable de la operación'),44,270,490,11,16,'F1',C.gray)-12;line(44,y,W-44,y,C.line);y-=25;text('ESTABLECIMIENTO',44,y,9,'F2',C.gray);y=para(p.bus,44,y-22,490,13,19,'F1',C.ink)-14;text('PRIORIDAD',44,y,9,'F2',C.gray);y=para(p.priority,44,y-22,490,14,20,'F2',C.ink)-12;para('Orientación preliminar, no una auditoría. Procesamiento local. '+(p.marketing?'La persona ha expresado interés en comunicaciones futuras; no se ha enviado ningún dato.':'No se ha activado ningún registro ni envío de comunicaciones.'),44,y,490,10,15,'F1',C.gray);push();
 page(2,'ECONOMÍA Y DEMANDA');text('02 / QUÉ DEJA CADA TAZA',44,739,10,'F2',C.gray);text('Dos formas de operar.',44,688,35,'F3');let ry=para(p.edited?'Simulación con valores introducidos, no verificados.':'Ejemplo ilustrativo precargado, no datos de un negocio real.',44,655,490,11,15,'F1',C.gray)-15;
 if(p.model){const m=p.model,a=m.current,b=m.target;const rows=[['Precio café / kg',DOLLAR(a.kg),DOLLAR(b.kg)],['Dosis / taza',FORMAT(a.dose,1)+' g',FORMAT(b.dose,1)+' g'],['Merma',FORMAT(a.waste,1)+' %',FORMAT(b.waste,1)+' %'],['Precio neto / taza',DOLLAR(a.price),DOLLAR(b.price)],['Otros costes / taza',DOLLAR(a.other),DOLLAR(b.other)],['Tazas / kg',FORMAT(a.yieldPerKg,1),FORMAT(b.yieldPerKg,1)],['Coste café / taza',DOLLAR(a.coffeeCost,3),DOLLAR(b.coffeeCost,3)],['Contribución / taza',DOLLAR(a.margin,3),DOLLAR(b.margin,3)],['Contribución / mes',DOLLAR(a.monthly),DOLLAR(b.monthly)],['Café teórico / mes',FORMAT(a.kilos,2)+' kg',FORMAT(b.kilos,2)+' kg']];text('ACTUAL',302,ry,9,'F2',C.gray);text('ALTERNATIVA',420,ry,9,'F2',C.gray);ry-=24;rows.forEach(([l,av,bv])=>{text(l,44,ry,10);text(av,302,ry,Math.min(10,105/(av.length*.58)),'F2');text(bv,420,ry,Math.min(10,105/(bv.length*.58)),'F2');line(44,ry-7,W-44,ry-7,C.line,.4);ry-=24;});ry-=7;ry=para(baseReading(a,b),44,ry,495,10,15,'F1',C.ink)-9;const comp=m.additional===null?'La pérdida de contribución no se compensa con más ventas al margen alternativo.':`${FORMAT(m.additional,0)} tazas adicionales necesarias para igualar contribución base, a margen alternativo constante.`;ry=para(comp,44,ry,495,10,14,'F1',C.gray)-12;if(m.projected){const pr=m.projected;text('ESCENARIO DE DEMANDA (SUPUESTO)',44,ry,9,'F2',C.ops);ry-=17;ry=para(`${signed(m.growth,1,'%')} de volumen: ${FORMAT(pr.volume,0)} tazas/mes; contribución ${DOLLAR(pr.monthly)}; café comprado teórico ${FORMAT(pr.kilos,2)} kg; valor teórico de compras ${DOLLAR(pr.purchase)}. Comparado con la base: ${moneyDelta(pr.monthly-a.monthly)} de contribución y ${signed(pr.kilos-a.kilos,2,' kg')}.`,44,ry,495,10,14,'F1',C.ink)-6;ry=para(`Para superar el consumo actual de café: al menos ${FORMAT(m.moreKilos,0)} tazas/mes al rendimiento alternativo. No equivale a pedidos garantizados.`,44,ry,495,9,13,'F1',C.gray)-6;}}
 else{ry=para('No se dispone de dos escenarios económicos válidos. Puedes conservar esta orientación y volver al simulador cuando tengas los datos.',44,ry,490,13,19,'F1',C.ink)-15;if(p.current)ry=para(`Situación actual estimada: ${FORMAT(p.current.volume,0)} tazas/mes; ${DOLLAR(p.current.monthly)} de contribución; ${FORMAT(p.current.kilos,2)} kg de consumo teórico.`,44,ry,490,12,18,'F1',C.ink)-12;}
 para('Contribución antes de costes fijos; no utilidad neta. Resultados sujetos a precio, costes, receta, demanda y capacidad. No se atribuye crecimiento a la calidad sin evidencia.',44,Math.max(79,ry-5),490,8,11,'F1',C.gray);push();
 page(3,'SIGUIENTE DECISIÓN');text('03 / PRIMERAS OPORTUNIDADES',44,739,10,'F2',C.gray);text(p.priority,44,693,42,'F3',C.ink);let z=para(p.advice.title,44,650,495,18,24,'F3',C.ink)-8;z=para(p.advice.summary+' '+businessFocus[p.bus],44,z,495,11,16,'F1',C.gray)-14;
 for(const [label,body] of [['PRIMER CONTROL',p.advice.action],['EVIDENCIA A RECOGER',p.advice.evidence],['SIGUIENTE DECISIÓN',p.advice.next]]){line(44,z,W-44,z,C.line);z-=18;text(label,44,z,9,'F2',C.gray);z=para(body,44,z-20,495,11,16,'F1',C.ink)-15;}
 text('MASTERITY OPS · Dirección de operaciones',44,Math.min(z-12,179),15,'F3',C.ops);para('Si identificas una necesidad empresarial, puedes conversar sobre su encaje ejecutivo. cal.com/rei-sanchez-direccion-ejecutiva',44,Math.min(z-35,156),495,10,14,'F1',C.ink);para('No incluye auditoría, certificación ni previsión garantizada. La calidad favorece la intención de regresar; comprueba la recompra efectiva con tus datos.',44,90,495,8,12,'F1',C.gray);push();
 const objects=[],add=s=>(objects.push(s),objects.length),pageIds=pages.map(()=>add('')),catalog=add(''),pagesId=add(''),f1=add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>'),f2=add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>'),f3=add('<< /Type /Font /Subtype /Type1 /BaseFont /Times-Roman /Encoding /WinAnsiEncoding >>');pages.forEach((s,i)=>{const st=add(`<< /Length ${s.length} >>\nstream\n${s}\nendstream`);objects[pageIds[i]-1]=`<< /Type /Page /Parent ${pagesId} 0 R /MediaBox [0 0 ${W} ${H}] /Resources << /Font << /F1 ${f1} 0 R /F2 ${f2} 0 R /F3 ${f3} 0 R >> >> /Contents ${st} 0 R >>`;});objects[catalog-1]=`<< /Type /Catalog /Pages ${pagesId} 0 R >>`;objects[pagesId-1]=`<< /Type /Pages /Kids [${pageIds.map(id=>id+' 0 R').join(' ')}] /Count ${pages.length} >>`;let pdf='%PDF-1.4\n%âãÏÓ\n',offsets=[0];objects.forEach((obj,i)=>{offsets.push(pdf.length);pdf+=`${i+1} 0 obj\n${obj}\nendobj\n`;});const start=pdf.length;pdf+=`xref\n0 ${objects.length+1}\n0000000000 65535 f \n`;offsets.slice(1).forEach(v=>pdf+=String(v).padStart(10,'0')+' 00000 n \n');pdf+=`trailer\n<< /Size ${objects.length+1} /Root ${catalog} 0 R >>\nstartxref\n${start}\n%%EOF`;const bytes=new Uint8Array(pdf.length);for(let i=0;i<pdf.length;i++)bytes[i]=pdf.charCodeAt(i)&255;return bytes;
}
function photoFallback(){document.querySelectorAll('.photo-frame img').forEach(img=>{const fail=()=>{if(img.dataset.failed)return;img.dataset.failed='1';const t=document.createElement('div');t.className='photo-fallback';t.textContent='Fotografía original · requiere conexión. '+img.alt;img.parentElement.prepend(t);img.hidden=true;};img.addEventListener('error',fail);if(img.complete&&!img.naturalWidth)fail();});}
function start(){initEconomy();initPractice();initProfile();initRoutes();photoFallback();calculate();}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
