import { spawn } from "node:child_process";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { setTimeout as delay } from "node:timers/promises";
const origin=process.env.QA_ORIGIN||"http://127.0.0.1:3000";
const profile=await mkdtemp(join(tmpdir(),"footer-qa-"));
const browser=spawn(process.env.CHROME_BIN,["--headless=new","--no-sandbox","--disable-dev-shm-usage","--disable-gpu","--remote-debugging-port=9231","--remote-allow-origins=*","--user-data-dir="+profile,"about:blank"],{stdio:"ignore"});
let ws;
function assert(ok,message){if(!ok)throw Error(message)}
try{
 let tab;
 for(let i=0;i<50;i++){try{tab=(await (await fetch("http://127.0.0.1:9231/json/list")).json()).find(t=>t.type==="page");if(tab)break}catch{}await delay(200)}
 assert(tab,"Chrome no inició");
 ws=new WebSocket(tab.webSocketDebuggerUrl);
 await new Promise((resolve,reject)=>{ws.addEventListener("open",resolve,{once:true});ws.addEventListener("error",reject,{once:true})});
 let seq=0;const pending=new Map();
 ws.addEventListener("message",e=>{const d=JSON.parse(e.data);if(d.id&&pending.has(d.id)){const p=pending.get(d.id);pending.delete(d.id);d.error?p.reject(Error(JSON.stringify(d.error))):p.resolve(d.result)}});
 async function cmd(method,params={}){const id=++seq;const p=new Promise((resolve,reject)=>pending.set(id,{resolve,reject}));ws.send(JSON.stringify({id,method,params}));return Promise.race([p,delay(10000).then(()=>{throw Error("Timeout "+method)})])}
 async function ev(expression){const r=await cmd("Runtime.evaluate",{expression,returnByValue:true,awaitPromise:true});assert(!r.exceptionDetails,"JS "+JSON.stringify(r.exceptionDetails));return r.result.value}
 async function load(path){await cmd("Page.navigate",{url:origin+path});for(let i=0;i<50;i++){if(await ev("document.readyState==='complete' && location.pathname==="+JSON.stringify(path)))return;await delay(200)}throw Error("No cargó "+path)}
 await cmd("Page.enable");await cmd("Runtime.enable");
 for(const width of [320,390,768,1440]){
   await cmd("Emulation.setDeviceMetricsOverride",{width,height:900,deviceScaleFactor:1,mobile:width<701});
   await load("/direccion-ejecutiva.html");
   const info=await ev("(()=>{const p=document.querySelector('.sitefoot>div:last-child');const a=[...p.querySelectorAll('a')];return {gap:parseFloat(getComputedStyle(p).columnGap),row:parseFloat(getComputedStyle(p).rowGap),links:a.map(x=>({text:x.textContent,href:x.getAttribute('href'),h:x.getBoundingClientRect().height,valid:!!document.querySelector(x.getAttribute('href'))})),overflow:document.documentElement.scrollWidth>innerWidth+1}})()");
   assert(info.gap>=18&&info.row>=12&&info.links.length===3&&info.links.every(a=>a.h>=32&&a.valid)&&!info.overflow,"Pie DE "+width+": "+JSON.stringify(info));
   await load("/masterity-ops");
   const a=await ev("(()=>{const a=[...document.querySelectorAll('.sitefoot a')].find(a=>a.textContent.trim()==='Contacto');if(!a)return null;a.scrollIntoView({block:'center',behavior:'instant'});const r=a.getBoundingClientRect();const x=r.left+r.width/2,y=r.top+r.height/2;return {href:a.getAttribute('href'),x,y,hit:document.elementFromPoint(x,y)?.closest('a')===a}})()");
   assert(a&&a.href==="/contacto"&&a.hit,"Contacto OPS "+width+": "+JSON.stringify(a));
   await cmd("Input.dispatchMouseEvent",{type:"mousePressed",x:a.x,y:a.y,button:"left",clickCount:1});
   await cmd("Input.dispatchMouseEvent",{type:"mouseReleased",x:a.x,y:a.y,button:"left",clickCount:1});
   let navigated=false;for(let i=0;i<50;i++){if(await ev("location.pathname==='/contacto' && document.readyState==='complete'")){navigated=true;break}await delay(200)}
   assert(navigated,"Contacto OPS no abrió formulario en "+width);
   console.log("PASS "+width+"px: pie DE separado; clic real OPS abre /contacto");
 }
}finally{if(ws)ws.close();browser.kill("SIGKILL");await rm(profile,{recursive:true,force:true})}
