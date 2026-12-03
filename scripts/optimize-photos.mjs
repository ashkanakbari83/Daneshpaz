#!/usr/bin/env node
/**
 * Turns original dish photos into the two web files the app uses.
 *
 *   npm i --no-save sharp
 *   node scripts/optimize-photos.mjs <folder-with-originals>
 *
 * The file name of each original (without extension) must be the recipe slug, e.g. tomato-omelet.jpg.
 * Output (4:3, centre-cropped, EXIF rotation applied, metadata stripped):
 *   public/images/recipes/<slug>.webp     1200×900
 *   public/images/recipes/<slug>-sm.webp   600×450
 */
import { mkdir, readdir } from 'node:fs/promises';
import { basename, extname, join, resolve } from 'node:path';

let sharp;
try {
  ({ default: sharp } = await import('sharp'));
} catch {
  console.error('sharp is not installed. Run:  npm i --no-save sharp');
  process.exit(1);
}

const input = process.argv[2];
if (!input) {
  console.error('Usage: node scripts/optimize-photos.mjs <folder-with-originals>');
  process.exit(1);
}

const slugs = new Set(
  [...(await import('node:fs')).readFileSync(resolve('src/data/recipes.js'), 'utf8').matchAll(/slug:\s*'([^']+)'/g)].map((m) => m[1]),
);
const out = resolve('public/images/recipes');
await mkdir(out, { recursive: true });

let done = 0;
for (const file of await readdir(input)) {
  const ext = extname(file).toLowerCase();
  if (!['.jpg', '.jpeg', '.png', '.webp', '.heic'].includes(ext)) continue;
  const slug = basename(file, extname(file));
  if (!slugs.has(slug)) {
    console.warn(`skip  ${file}: "${slug}" is not a recipe slug`);
    continue;
  }
  const src = sharp(join(input, file)).rotate();
  const { width = 0, height = 0 } = await src.metadata();
  if (width < 1200) console.warn(`warn  ${file}: only ${width}px wide, 1200+ is better`);
  for (const [suffix, w, h, q] of [['', 1200, 900, 80], ['-sm', 600, 450, 78]]) {
    await src.clone().resize(w, h, { fit: 'cover', position: 'centre' }).webp({ quality: q }).toFile(join(out, `${slug}${suffix}.webp`));
  }
  console.log(`ok    ${slug}`);
  done++;
}
console.log(`${done} photo(s) written to ${out}. Now add each one to src/data/photos.js.`);
