// Genera public/og-image.png (1200×630) nello stile del sito: sfondo chiaro,
// nome a sinistra e campo di puntini blu che forma "AB" a destra.
// Uso: node scripts/generate-og-image.mjs
import { createCanvas, GlobalFonts } from "@napi-rs/canvas";
import { writeFileSync } from "node:fs";
import { join } from "node:path";

const W = 1200;
const H = 630;
const ROOT = process.cwd();
const FONTS = join(ROOT, "node_modules", "@fontsource-variable");

GlobalFonts.registerFromPath(
  join(FONTS, "space-grotesk", "files", "space-grotesk-latin-wght-normal.woff2"),
  "Space Grotesk",
);
GlobalFonts.registerFromPath(
  join(FONTS, "jetbrains-mono", "files", "jetbrains-mono-latin-wght-normal.woff2"),
  "JetBrains Mono",
);

const canvas = createCanvas(W, H);
const ctx = canvas.getContext("2d");

ctx.fillStyle = "#F6F7F9";
ctx.fillRect(0, 0, W, H);

// --- Campo di puntini: campiona la sagoma di "AB" ---
const SW = 640;
const SH = 360;
const sample = createCanvas(SW, SH);
const sg = sample.getContext("2d");
sg.fillStyle = "#000";
sg.fillRect(0, 0, SW, SH);
sg.fillStyle = "#fff";
sg.textAlign = "center";
sg.textBaseline = "middle";
sg.font = '700 300px "Space Grotesk"';
sg.fillText("AB", SW / 2, SH / 2 + 12);
const data = sg.getImageData(0, 0, SW, SH).data;
const pts = [];
for (let y = 0; y < SH; y += 3) {
  for (let x = 0; x < SW; x += 3) {
    if (data[(y * SW + x) * 4] > 128) pts.push([x / SW - 0.5, y / SH - 0.5]);
  }
}

// Generatore pseudo-casuale con seme fisso: l'immagine è riproducibile.
let seed = 20261127;
const rand = () => {
  seed = (seed * 1664525 + 1013904223) % 4294967296;
  return seed / 4294967296;
};
const colors = ["#2F6FD0", "#4C9BFF", "#06111F"];
const boxW = 540;
const cx = 940;
const cy = 330;
for (const [px, py] of pts) {
  const r = 1.2 + rand() * 2.2;
  const c = rand();
  ctx.fillStyle = colors[c < 0.55 ? 0 : c < 0.85 ? 1 : 2];
  ctx.globalAlpha = c >= 0.85 ? 0.75 : 0.9;
  ctx.beginPath();
  ctx.arc(cx + px * boxW, cy + py * boxW * 0.5625, r, 0, Math.PI * 2);
  ctx.fill();
}
ctx.globalAlpha = 1;

// --- Testo a sinistra ---
const textX = 80;
ctx.textBaseline = "alphabetic";
ctx.textAlign = "left";
ctx.fillStyle = "#06111F";
ctx.font = '700 84px "Space Grotesk"';
ctx.fillText("Alessio", textX, 270);
ctx.fillText("Bernardini", textX, 362);

ctx.fillStyle = "#2F6FD0";
ctx.font = '500 28px "JetBrains Mono"';
ctx.fillText("Full Stack Developer · Ascoli Piceno", textX, 428);

ctx.fillStyle = "#7A8899";
ctx.font = '400 24px "JetBrains Mono"';
ctx.fillText("alessiobernardini.dev", textX, 560);

// --- Esporta PNG ---
const out = join(ROOT, "public", "og-image.png");
writeFileSync(out, canvas.toBuffer("image/png"));
console.log(`✅ OG image generata: ${out} (${W}×${H})`);
