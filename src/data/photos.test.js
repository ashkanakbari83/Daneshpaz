import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { RECIPES } from './recipes';
import { PHOTOS, PHOTO_DIR, getPhoto } from './photos';

const publicFile = (p) => resolve(process.cwd(), 'public', p.replace(/^\//, ''));

describe('recipe photos', () => {
  it('returns null for a recipe without a photo', () => {
    expect(getPhoto('no-such-recipe')).toBeNull();
  });

  it.each(Object.entries(PHOTOS))('%s has a valid, complete entry', (slug, entry) => {
    expect(RECIPES.some((r) => r.slug === slug)).toBe(true);
    expect(entry.alt?.trim().length).toBeGreaterThan(5);
    expect(existsSync(publicFile(`${PHOTO_DIR}/${slug}.webp`))).toBe(true);
    expect(existsSync(publicFile(`${PHOTO_DIR}/${slug}-sm.webp`))).toBe(true);
    expect(['own', 'licensed']).toContain(entry.credit?.kind);
    if (entry.credit.kind === 'licensed') {
      for (const key of ['author', 'source', 'license', 'url']) expect(entry.credit[key]?.trim()).toBeTruthy();
      expect(entry.credit.url).toMatch(/^https:\/\//);
    }
  });
});
