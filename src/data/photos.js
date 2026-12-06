/**
 * REAL DISH PHOTOS — one entry per recipe slug. A recipe without an entry shows the built-in
 * illustration (with a small «تصویرسازی نمونه» tag) until its photo arrives.
 *
 * To add a photo (full steps in docs/photo-guide.md):
 *  1. Process it:  node scripts/optimize-photos.mjs <folder-with-originals>
 *     → writes public/images/recipes/<slug>.webp (1200w) and <slug>-sm.webp (600w).
 *  2. Add an entry below. Only real photographs of the real dish: no AI images, no drawings.
 *
 * credit.kind: 'own'      → we shot it ourselves (no credit line shown)
 *              'licensed' → free-licence photo; author, source, license and url are all REQUIRED
 *                           (a test fails otherwise) and the credit is shown under the photo.
 */
export const PHOTOS = {
  // 'tomato-omelet': {
  //   alt: 'املت گوجه‌فرنگی در تابه، کنار نان',
  //   credit: { kind: 'own' },
  // },
  // 'shirazi-salad': {
  //   alt: 'سالاد شیرازی در کاسه',
  //   credit: { kind: 'licensed', author: 'Name', source: 'Wikimedia Commons', license: 'CC BY-SA 4.0', url: 'https://…' },
  // },
};

export const PHOTO_DIR = '/images/recipes';

/** Returns the photo info for a recipe slug, or null when only the illustration exists. */
export function getPhoto(slug) {
  const entry = PHOTOS[slug];
  if (!entry) return null;
  return {
    src: `${PHOTO_DIR}/${slug}.webp`,
    srcSet: `${PHOTO_DIR}/${slug}-sm.webp 600w, ${PHOTO_DIR}/${slug}.webp 1200w`,
    alt: entry.alt,
    credit: entry.credit.kind === 'licensed' ? entry.credit : null,
  };
}
