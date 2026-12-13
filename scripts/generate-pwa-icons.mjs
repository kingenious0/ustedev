import sharp from 'sharp';
import { readFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const svg = readFileSync(fileURLToPath(new URL('../src/app/icon.svg', import.meta.url)));
mkdirSync(fileURLToPath(new URL('../public/icons', import.meta.url)), { recursive: true });
const out = (name) => fileURLToPath(new URL(`../public/icons/${name}`, import.meta.url));

async function sized(size, name) {
  await sharp(svg).resize(size, size).png().toFile(out(name));
  console.log(name, size);
}
async function padded(size, inner, name) {
  const bg = sharp({ create: { width: size, height: size, channels: 4, background: { r: 18, g: 18, b: 20, alpha: 1 } } });
  const innerBuf = await sharp(svg).resize(inner, inner).png().toBuffer();
  const offset = Math.round((size - inner) / 2);
  await bg.composite([{ input: innerBuf, top: offset, left: offset }]).png().toFile(out(name));
  console.log(name, size);
}

await sized(192, 'icon-192.png');
await sized(512, 'icon-512.png');
await padded(512, 400, 'maskable-512.png');
await padded(180, 150, 'apple-touch-icon.png');
console.log('icons done');
