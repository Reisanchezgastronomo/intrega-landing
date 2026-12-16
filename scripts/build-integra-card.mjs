import sharp from "sharp";
import { readFile, stat, copyFile, writeFile } from "node:fs/promises";
// MASTERITY OPS: conservar la composición original; sustituir exclusivamente la firma gráfica.
const html=await readFile("public/integra.html","utf8");
const source=html.match(/data-source="data:image\/webp;base64,([A-Za-z0-9+/=]+)"/);
const mobile=html.match(/--mobile-source:url\('data:image\/webp;base64,([A-Za-z0-9+/=]+)'\)/);
if(!source||!mobile)throw Error("Fuentes aprobadas ausentes");
const original=Buffer.from(source[1],"base64");
const md=await sharp(original).metadata();
if(md.width!==1672||md.height!==941)throw Error("Dimensiones de portada no coinciden");
const logo=await sharp("public/una-buena-taza/assets/MASTERITY_OPS_web.png").trim().resize({width:360,height:118,fit:"inside",withoutEnlargement:true}).png().toBuffer();
const clear=Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="480" height="150"><defs><linearGradient id="x"><stop offset="0" stop-color="#f7f3f2"/><stop offset=".88" stop-color="#f7f3f2"/><stop offset="1" stop-color="#f7f3f2" stop-opacity="0"/></linearGradient><linearGradient id="y" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="white"/><stop offset=".78" stop-color="white"/><stop offset="1" stop-color="white" stop-opacity="0"/></linearGradient><mask id="m"><rect width="480" height="150" fill="url(#y)"/></mask></defs><rect width="480" height="150" fill="url(#x)" mask="url(#m)"/></svg>');
const hero=await sharp(original).composite([{input:clear,left:0,top:0},{input:logo,left:83,top:5}]).webp({quality:95}).toBuffer();
await sharp(hero).toFile("public/masterity-ops-portada-v1.webp");
const m=Buffer.from(mobile[1],"base64"), mm=await sharp(m).metadata();
await sharp(m).extract({left:0,top:110,width:mm.width,height:mm.height-110}).webp({quality:90}).toFile("public/masterity-ops-movil-v1.webp");
const photo=await sharp(hero).resize({width:1200}).extract({left:0,top:0,width:1200,height:630}).png().toBuffer();
const svg=Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630"><defs><linearGradient id="fade" x1="0" x2="1"><stop offset="0" stop-color="#f9f4f4"/><stop offset=".80" stop-color="#f9f4f4"/><stop offset="1" stop-color="#f9f4f4" stop-opacity="0"/></linearGradient></defs><rect x="66" y="349" width="575" height="118" fill="url(#fade)"/><g font-family="Arial, Helvetica, sans-serif" font-weight="700" font-size="21" fill="#211c1c"><text x="72" y="385">Dirigimos tu operación para fortalecer</text><text x="72" y="414">la rentabilidad sin perder tu identidad.</text></g></svg>');
const dest="public/tarjeta-masterity-ops-v1.png";
await sharp(photo).composite([{input:svg}]).png({compressionLevel:9}).toFile(dest);
await copyFile(dest,"public/tarjeta-integra.png"); // Compatibilidad con enlaces compartidos anteriores.
const info=await sharp(dest).metadata();
if((await stat(dest)).size<25000||info.width!==1200||info.height!==630||info.format!=="png")throw Error("Tarjeta PNG inválida");
console.log("MASTERITY OPS: portada, recorte móvil y tarjeta 1200×630 generados");

// Favicon: recorte del símbolo de laminado de las firmas aprobadas, sin redibujarlo.
for(const [name,asset] of [["masterity-ops","MASTERITY_OPS_web.png"],["direccion-ejecutiva","MASTERITY_web.png"]]){
 const path="public/una-buena-taza/assets/"+asset;
 const m=await sharp(path).metadata();
 const region={left:Math.round(m.width*.22),top:Math.round(m.height*.09),width:Math.round(m.width*.56),height:Math.round(m.height*.44)};
 const symbol=await sharp(path).extract(region).png().toBuffer();
 for(const [size,suffix] of [[32,"favicon"],[180,"touch"]]){
  const output="public/"+name+"-"+suffix+"-v1.png";
  await sharp(symbol).resize(size,size,{fit:"contain",background:{r:0,g:0,b:0,alpha:0}}).png().toFile(output);
  const a=await sharp(output).metadata();if(a.width!==size||a.height!==size||a.format!=="png")throw Error("Favicon inválido: "+output);
 }
}

// Las tarjetas de revisión deben resolverse en el mismo despliegue que la página.
 // Netlify conserva siempre los metadatos canónicos de producción y la tarjeta DE aprobada.
if (process.env.VERCEL_ENV === "preview") {
  const host = process.env.VERCEL_BRANCH_URL || (process.env.VERCEL_GIT_COMMIT_REF === "candidate/cierre-direccion-masterity-ops-20261216" ? "integra-operacion-mvp-git-candidate-cierre-d-c3c085-rei-sanchez.vercel.app" : process.env.VERCEL_URL);
  if (!host || !/^[a-z0-9.-]+\.vercel\.app$/i.test(host)) throw Error("Host de revisión Vercel no válido");
  const origin = "https://" + host;
  for(const [file,route,card] of [
    ["public/direccion-ejecutiva.html","/direccion-ejecutiva.html","/tarjeta-direccion.png"],
    ["public/integra.html","/masterity-ops","/tarjeta-masterity-ops-v1.png"]
  ]) {
    let page=await readFile(file,"utf8");
    for(const [attr,key,url] of [["property","og:url",origin+route],["property","og:image",origin+card],["property","og:image:secure_url",origin+card],["name","twitter:image",origin+card]]) {
      const marker='<meta '+attr+'="'+key+'" content="';
      const start=page.indexOf(marker);
      if(start<0)throw Error("Metadato social ausente: "+key);
      const begin=start+marker.length,end=page.indexOf('"',begin);
      page=page.slice(0,begin)+url+page.slice(end);
    }
    await writeFile(file,page,"utf8");
    console.log("Tarjeta revisión: "+origin+card+" · "+route);
  }
}

// Optimización de entrega: conservar originales en el repositorio y las tarjetas intactas.
// El navegador no necesita recibir los originales utilizados únicamente durante la compilación.
const blank="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7";
for(const [file,desktop] of [["public/direccion-ejecutiva.html","/direccion-ejecutiva-portada-v2.webp"],["public/integra.html","/masterity-ops-portada-v1.webp"]]){
 let page=await readFile(file,"utf8");
 const before=Buffer.byteLength(page);
 const de=file.includes("direccion-ejecutiva");
 const heroTag=page.match(/<div class="approved-hero">(<img\b[^>]*>)/);
 if(!heroTag)throw Error("Portada ausente "+file);
 let tag=heroTag[1];
 if(de){
  const embedded=tag.match(/src="data:image\/webp;base64,([A-Za-z0-9+/=]+)"/);
  if(!embedded)throw Error("Original DE ausente");
  await writeFile("public"+desktop,Buffer.from(embedded[1],"base64"));
 }
 tag=tag.replace(/\sdata-source="data:image\/webp;base64,[A-Za-z0-9+/=]+"/,"").replace(/\bsrc="[^"]+"/,'src="'+blank+'"');
 page=page.replace(heroTag[1],'<picture><source media="(min-width:701px)" srcset="'+desktop+'">'+tag+'</picture>');
 page=page.replaceAll(".approved-hero>img{",".approved-hero>picture>img{");
 page=page.replace(/;--mobile-source:url\('data:image\/webp;base64,[A-Za-z0-9+/=]+'\)/g,"");
 if(!de){
  const logoPath="public/una-buena-taza/assets/MASTERITY_OPS_web.png";
  const compact=await sharp(logoPath).resize({width:560,withoutEnlargement:true}).webp({quality:92,alphaQuality:100}).toBuffer();
  await writeFile("public/masterity-ops-firma-v2.webp",compact);
  if(compact.length>100000)throw Error("Firma móvil excede 100 KB");
  page=page.replace('src="/una-buena-taza/assets/MASTERITY_OPS_web.png"','src="/masterity-ops-firma-v2.webp"');
  const editorial=page.match(/src="data:image\/webp;base64,([A-Za-z0-9+/=]+)"(?= alt="Pabellón venezolano)/);
  if(!editorial)throw Error("Original editorial ausente");
  await writeFile("public/masterity-ops-sello-valor-v2.webp",Buffer.from(editorial[1],"base64"));
  page=page.replace(editorial[0],'src="/masterity-ops-sello-valor-v2.webp"');
  console.log("PERF firma OPS: 717347 -> "+compact.length+" bytes");
 }
 const after=Buffer.byteLength(page);
 if(after>65000)throw Error("HTML excede presupuesto de 65 KB: "+file+" "+after);
 await writeFile(file,page,"utf8");
 console.log("PERF HTML "+file+": "+before+" -> "+after+" bytes");
}
