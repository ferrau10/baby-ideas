// Makes the app icons from brand/icon.svg. Run after changing brand/icon.svg:
//   node scripts/make-icons.mjs
// Uses sharp, which Next.js already installs for itself (no extra dependency).
import { copyFileSync, mkdirSync, readFileSync } from "node:fs";
import sharp from "sharp";

const svg = new URL("../brand/icon.svg", import.meta.url);
const out = (p) => new URL(`../${p}`, import.meta.url);

mkdirSync(out("public/icons"), { recursive: true });
copyFileSync(svg, out("src/app/icon.svg")); // the favicon (Next.js picks it up by its file name)

for (const [file, size] of [
  ["public/icons/icon-192.png", 192],
  ["public/icons/icon-512.png", 512],
  ["src/app/apple-icon.png", 180], // the iPhone home-screen icon
]) {
  await sharp(readFileSync(svg), { density: 384 }).resize(size, size).png().toFile(out(file).pathname);
}
console.log("Icons made from brand/icon.svg.");
