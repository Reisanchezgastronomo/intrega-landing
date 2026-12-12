import sharp from "sharp";
import { readFile, stat } from "node:fs/promises";
// Tarjeta WhatsApp INTEGRA, generada desde la portada original aprobada.
const html = await readFile("public/integra.html","utf8");
const match = html.match(/<div class="approved-hero"><img src="data:image\/webp;base64,([A-Za-z0-9+/=]+)"/);
if (!match) throw new Error("No se encontró la portada original INTEGRA");
const source=Buffer.from(match[1],"base64");
const dimensions=await sharp(source).metadata();
if(dimensions.width!==1672||dimensions.height!==941) throw new Error("Portada INTEGRA no coincide con la versión aprobada");
const photo=await sharp(source).resize({width:1200}).extract({left:0,top:0,width:1200,height:630}).png().toBuffer();
const svg=[
'<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">',
'<defs><linearGradient id="fade" x1="0" x2="1"><stop offset="0" stop-color="#f9f4f4"/><stop offset="0.80" stop-color="#f9f4f4"/><stop offset="1" stop-color="#f9f4f4" stop-opacity="0"/></linearGradient></defs>',
'<rect x="66" y="349" width="575" height="118" fill="url(#fade)"/>',
'<g font-family="Arial, Helvetica, sans-serif" font-weight="700" font-size="21" fill="#211c1c">',
'<text x="72" y="385">Dirigimos tu operación para fortalecer</text>',
'<text x="72" y="414">la rentabilidad sin perder tu identidad.</text>',
'</g></svg>'
].join("");
await sharp(photo).composite([{input:Buffer.from(svg)}]).png({compressionLevel:9}).toFile("public/tarjeta-integra.png");
const size=(await stat("public/tarjeta-integra.png")).size;
const md=await sharp("public/tarjeta-integra.png").metadata();
if(size<25000||md.width!==1200||md.height!==630||md.format!=="png") throw new Error("Tarjeta PNG inválida");
console.log("Tarjeta INTEGRA 1200×630 verificada: "+size+" bytes");
