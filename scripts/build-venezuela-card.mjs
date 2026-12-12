import sharp from "sharp";
import { readFile, stat } from "node:fs/promises";
const original = await readFile("public/images/va/hero-desktop.webp");
const md = await sharp(original).metadata();
if (md.width !== 1672 || md.height !== 941 || md.format !== "webp")
  throw new Error("Portada Venezuela Auténtica incorrecta");
const target = "public/tarjeta-venezuela-autentica.png";
await sharp(original).resize(1200, 630, { fit: "contain", background: "#f8f3ec" }).png({ compressionLevel: 9 }).toFile(target);
const check = await sharp(target).metadata();
const size = (await stat(target)).size;
if (check.width !== 1200 || check.height !== 630 || check.format !== "png" || size < 10000)
  throw new Error("Tarjeta Venezuela Auténtica inválida");
console.log("Venezuela Auténtica: portada original y tarjeta OG 1200x630 verificadas.");
