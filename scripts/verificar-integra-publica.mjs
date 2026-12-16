import { spawn } from "node:child_process";
import { setTimeout as delay } from "node:timers/promises";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

const url = "https://reisanchez-direccion-ejecutiva.netlify.app/masterity-ops";
const browser = process.env.CHROME_BIN;
if (!browser) throw Error("El navegador Chrome no está disponible para pruebas reales.");
const profile = await mkdtemp(join(tmpdir(), "integra-nav-"));
const chrome = spawn(browser, [
  "--headless=new","--no-sandbox","--disable-gpu","--disable-dev-shm-usage",
  "--remote-debugging-port=9229", "--remote-allow-origins=*",
  "--user-data-dir="+profile,"--window-size=1440,900","about:blank"
], {stdio:"ignore"});
let ws;
try {
  let tabs;
  for (let i=0;i<45;i++) {
    try {
      const r=await fetch("http://127.0.0.1:9229/json/list");
      tabs=await r.json();
      if (tabs?.find(t=>t.type==="page")) break;
    } catch {}
    await delay(300);
  }
  const tab=tabs?.find(t=>t.type==="page");
  if (!tab) throw Error("Chrome DevTools no inició.");
  ws=new WebSocket(tab.webSocketDebuggerUrl);
  await new Promise((resolve,reject)=>{
    ws.addEventListener("open",resolve,{once:true});
    ws.addEventListener("error",reject,{once:true});
  });
  let id=0;
  const pending=new Map();
  ws.addEventListener("message",e=>{
    const data=JSON.parse(e.data);
    if (!data.id) return;
    const item=pending.get(data.id);
    if (!item) return;
    pending.delete(data.id);
    if (data.error) item.reject(Error(JSON.stringify(data.error)));
    else item.resolve(data.result||{});
  });
  async function cmd(method,params={}) {
    const n=++id;
    const p=new Promise((resolve,reject)=>pending.set(n,{resolve,reject}));
    ws.send(JSON.stringify({id:n,method,params}));
    return await Promise.race([p,delay(12000).then(()=>{throw Error("Tiempo agotado: "+method)})]);
  }
  async function evaluate(expression) {
    const res=await cmd("Runtime.evaluate",{expression,returnByValue:true,awaitPromise:true});
    if (res.exceptionDetails) throw Error("JS: "+JSON.stringify(res.exceptionDetails).slice(0,500));
    return res.result?.value;
  }
  await cmd("Page.enable");
  await cmd("Runtime.enable");
  await cmd("Emulation.setDeviceMetricsOverride",{width:1440,height:900,deviceScaleFactor:1,mobile:false});
  await cmd("Page.navigate",{url});
  for(let attempt=0;attempt<50;attempt++){
    const ready=await evaluate("document.readyState==='complete' && !!document.querySelector('.integra-hero-nav')");
    if(ready)break;
    if(attempt===49)throw Error("No se cargó el nuevo menú público.");
    await delay(300);
  }
  const targets=[
    ["Qué transformamos","#identidad"],
    ["Cómo intervenimos","#intervencion"],
    ["Casos y capacidades","#sci"],
    ["Conexión con Dirección Ejecutiva","#conexion"],
    ["Contacto","#contacto"]
  ];
  for(const [label,href] of targets){
    await evaluate("window.scrollTo({top:0,behavior:'instant'})");
    await delay(180);
    const expression="(()=>{const a=[...document.querySelectorAll('.integra-hero-nav a')].find(x=>x.getAttribute('aria-label')==="+JSON.stringify(label)+"); if(!a)return {error:'enlace no encontrado'};const r=a.getBoundingClientRect(); const x=r.left+r.width/2,y=r.top+r.height/2; return {href:a.getAttribute('href'),hit:document.elementFromPoint(x,y)?.closest('a')===a,x,y,w:r.width,h:r.height};})()";
    const info=await evaluate(expression);
    if(info.error||info.href!==href||!info.hit||info.w<12||info.h<12)throw Error(label+": zona de clic incorrecta: "+JSON.stringify(info));
    await cmd("Input.dispatchMouseEvent",{type:"mouseMoved",x:info.x,y:info.y,button:"none"});
    await cmd("Input.dispatchMouseEvent",{type:"mousePressed",x:info.x,y:info.y,button:"left",clickCount:1});
    await cmd("Input.dispatchMouseEvent",{type:"mouseReleased",x:info.x,y:info.y,button:"left",clickCount:1});
    await delay(850);
    const result=await evaluate("({hash:location.hash,y:scrollY,top:document.querySelector("+JSON.stringify(href)+")?.getBoundingClientRect().top})");
    if(result.hash!==href||!Number.isFinite(result.top)||result.top>920)throw Error(label+": clic no navega: "+JSON.stringify(result));
    console.log("OK clic navegador: "+label+" -> "+href+" (scroll "+Math.round(result.y)+")");
  }
  await cmd("Emulation.setDeviceMetricsOverride",{width:390,height:844,deviceScaleFactor:1,mobile:true});
  await cmd("Page.navigate",{url});
  for(let attempt=0;attempt<40;attempt++){
    if(await evaluate("document.readyState==='complete' && !!document.querySelector('.mobile-nav details')"))break;
    if(attempt===39)throw Error("El menú móvil no cargó.");
    await delay(300);
  }
  const m=await evaluate("(()=>{const d=document.querySelector('.mobile-nav details');d.open=true;const a=d.querySelector('a[href=\"#conexion\"]');return {open:d.open,href:a?.getAttribute('href'),width:a?.getBoundingClientRect().width};})()");
  if(!m.open||m.href!=="#conexion"||!m.width)throw Error("Menú móvil inoperativo: "+JSON.stringify(m));
  console.log("OK navegación móvil; 5 clics escritorio comprobados.");
} finally {
  if(ws)ws.close();
  chrome.kill("SIGKILL");
  await rm(profile,{recursive:true,force:true});
}
