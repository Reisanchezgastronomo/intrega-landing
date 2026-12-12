import sharp from "sharp";
import { readFile, stat } from "node:fs/promises";
const html = await readFile("public/venezuela-autentica.html", "utf8");
const image = html.match(/<div class="approved-hero"><img[^>]*src="data:image\\/webp;base64,([A-Za-z0-9+/=]+)"/);
if (!image) throw new Error("Portada Venezuela Auténtica no encontrada");
const original = Buffer.from(image[1], "base64");
const md = await sharp(original).metadata();
if (md.width !== 1672 || md.height !== 941) throw new Error("Dimensiones originales no coinciden");
const target = "public/tarjeta-venezuela-autentica.png";
await sharp(original).resize(1200, 630, { fit: "contain", background: "#f8f3ec" }).png({ compressionLevel: 9 }).toFile(target);
const check = await sharp(target).metadata();
const size = (await stat(target)).size;
if (check.width !== 1200 || check.height !== 630 || check.format !== "png" || size < 10000)
  throw new Error("Tarjeta Venezuela Auténtica inválida");
console.log("Venezuela Auténtica: portada preservada y tarjeta OG 1200x630 verificada.");
