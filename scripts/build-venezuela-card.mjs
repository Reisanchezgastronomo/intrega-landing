import sharp from "sharp";
import { readFile, stat, copyFile } from "node:fs/promises";

const source = "public/images/va/hero-desktop.webp";
const original = await readFile(source);
const metadata = await sharp(original).metadata();
if (metadata.width !== 1672 || metadata.height !== 941 || metadata.format !== "webp")
  throw new Error("La fotografia maestra de Venezuela Autentica no coincide con la version aprobada");

// La imagen original tiene texto anterior rasterizado a la izquierda.
// El recorte parte EXCLUSIVAMENTE de su sector fotografico aprobado (sin texto).
const photo = await sharp(original)
  .extract({ left: 875, top: 165, width: 797, height: 776 })
  .resize(800, 630, { fit: "cover", position: "centre" })
  .png()
  .toBuffer();

// Aplicar composición editorial aprobada, manteniendo la imagen madre.
// Todos los titulares son texto nuevo: el lema antiguo nunca se incrusta.
const overlay = Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">' +
  '<defs><linearGradient id="fog" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#f6ede0" stop-opacity="1"/><stop offset="1" stop-color="#f6ede0" stop-opacity="0"/></linearGradient></defs>' +
  '<rect width="555" height="630" fill="#f6ede0"/><rect x="555" y="0" width="290" height="630" fill="url(#fog)"/>' +
  '<text x="55" y="82" font-family="Georgia,DejaVu Serif,serif" font-size="42" fill="#6b132e">VENEZUELA AUTÉNTICA</text>' +
  '<text x="58" y="124" font-family="Arial,DejaVu Sans,sans-serif" font-weight="700" font-size="17" letter-spacing="4" fill="#40322d">TURISMO GASTRONÓMICO</text>' +
  '<path d="M57 158H101" stroke="#862038" stroke-width="3"/>' +
  '<g font-family="Georgia,DejaVu Serif,serif" font-size="56" fill="#33241e"><text x="56" y="260">Transformamos</text><text x="56" y="334">territorios en</text><text x="56" y="408">destinos de valor.</text></g>' +
  '<text x="58" y="531" font-family="Arial,DejaVu Sans,sans-serif" font-size="16" fill="#5d4237" letter-spacing="0.6">EXPERIENCIAS · RUTAS · IDENTIDAD · NEGOCIO</text>' +
  '</svg>');

const target = "public/tarjeta-venezuela-autentica-20261212.png";
await sharp({ create: { width: 1200, height: 630, channels: 3, background: "#f6ede0" } })
  .composite([{ input: photo, left: 400, top: 0 }, { input: overlay, left: 0, top: 0 }])
  .png({ compressionLevel: 9 })
  .toFile(target);

// Conservar la dirección antigua de la tarjeta para no romper enlaces compartidos.
await copyFile(target, "public/tarjeta-venezuela-autentica.png");

// WhatsApp requiere una imagen social liviana (<600 KB). La tarjeta visual
// aprobada no cambia; JPEG es una compresión del PNG maestro generado arriba.
const shareImage = "public/tarjeta-venezuela-autentica-20261212-v2.jpg";
await sharp(target).jpeg({ quality: 88, mozjpeg: true, progressive: true }).toFile(shareImage);
const shareInfo = await sharp(shareImage).metadata();
const shareBytes = (await stat(shareImage)).size;
if (shareInfo.width !== 1200 || shareInfo.height !== 630 ||
    shareInfo.format !== "jpeg" || shareBytes > 350000 || shareBytes < 10000)
  throw new Error("Imagen de WhatsApp fuera de rango: " + shareBytes);
console.log("Venezuela Auténtica: vista WhatsApp JPEG 1200x630 " + shareBytes + " bytes.");

const verify = await sharp(target).metadata();
if (verify.width !== 1200 || verify.height !== 630 || verify.format !== "png" ||
  (await stat(target)).size < 10000) throw new Error("Tarjeta social OG inválida");
console.log("Venezuela Autentica: tarjeta social 1200x630 generada desde fotografia original, sin titular anterior.");
