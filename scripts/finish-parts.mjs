/** Second half of render-parts.py: drops the wide floor shadow, keeps the contact shadow, writes WebP. */
import { readdirSync } from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const dir = process.argv[2];
for (const file of readdirSync(dir).filter((f) => f.endsWith('.png'))) {
  const { data, info } = await sharp(path.join(dir, file)).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  for (let i = 3; i < data.length; i += 4) {
    const a = data[i] / 255;
    data[i] = Math.round(255 * Math.max(0, (a - 0.42) / 0.58));
  }
  await sharp(data, { raw: info }).webp({ quality: 86 }).toFile(path.join('public/market', file.replace('.png', '.webp')));
}
