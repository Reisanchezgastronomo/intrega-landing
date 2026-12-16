import sharp from "sharp";
import { stat, readFile } from "node:fs/promises";

const source = "public/direccion-ejecutiva-portada.webp";
const destination = "public/tarjeta-direccion.png";
const width = 1200, height = 630;
const photo = await sharp(source)
  .extract({ left: 875, top: 0, width: 797, height: 941 })
  .resize({ width: 470, height: 630, fit: "cover", position: "centre" })
  .png()
  .toBuffer();
const svg = String.raw`<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
 <defs>
  <linearGradient id="fade" x1="0" x2="1">
   <stop offset="0" stop-color="#151715"/>
   <stop offset="1" stop-color="#151715" stop-opacity="0"/>
  </linearGradient>
 </defs>
 <rect x="0" y="0" width="735" height="630" fill="#151715"/>
 <rect x="685" y="0" width="110" height="630" fill="url(#fade)"/>
 <g font-family="Arial, Helvetica, sans-serif">
  <text x="58" y="74" font-size="28" font-weight="700" fill="#f6f2e9" letter-spacing="3">REI SÁNCHEZ</text>
  <text x="58" y="108" font-size="15" font-weight="700" fill="#bfd1bc" letter-spacing="2.7">DIRECCIÓN EJECUTIVA</text>
 </g>
 <g font-family="Georgia, 'DejaVu Serif', serif" font-weight="400" font-size="47" fill="#f6f2ea">
  <text x="58" y="225">Dirección ejecutiva para</text>
  <text x="58" y="281">transformar empresas</text>
  <text x="58" y="337">independientes.</text>
 </g>
 <g font-family="Georgia, 'DejaVu Serif', serif" font-size="30" font-weight="600" fill="#cbdcb5">
  <text x="58" y="419">Fortalecemos su rentabilidad</text>
  <text x="58" y="458">sin perder lo que las hace únicas.</text>
 </g>
 <text x="58" y="578" font-family="Arial, Helvetica, sans-serif" font-size="13" font-weight="700" fill="#bdd0ba" letter-spacing="2.1">SIMPLIFICAR PARA TRANSFORMAR.</text>
</svg>`;
const file = await sharp({
  create: { width, height, channels: 4, background: "#151715" }
}).composite([
  { input: photo, left: 730, top: 0 },
  { input: Buffer.from(svg), left: 0, top: 0 }
]).png({ compressionLevel: 9 }).toFile(destination);
const size = (await stat(destination)).size;
const metadata = await sharp(destination).metadata();
if (size < 15000 || metadata.width !== 1200 || metadata.height !== 630 || metadata.format !== "png") {
  throw new Error("Tarjeta social no supera el control de archivo PNG 1200×630");
}
console.log("Tarjeta Dirección Ejecutiva generada: " + size + " bytes.");

// Corregir encuadre móvil sin mostrar la navegación incrustada de la portada original.
const mobileHtml=await readFile("public/direccion-ejecutiva.html","utf8");
const mobileMatch=mobileHtml.match(/--mobile-source:url\('data:image\/webp;base64,([A-Za-z0-9+/=]+)'\)/);
if(!mobileMatch)throw Error("Fuente móvil de Dirección Ejecutiva ausente");
const mobile=Buffer.from(mobileMatch[1],"base64");
const mobileMd=await sharp(mobile).metadata();
await sharp(mobile).extract({left:0,top:110,width:mobileMd.width,height:mobileMd.height-110}).webp({quality:90}).toFile("public/direccion-movil-v1.webp");
