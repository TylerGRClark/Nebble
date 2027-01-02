/** The gate for the public build: only approved, unaltered files ship. */
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { describe, expect, it } from 'vitest';
import recipe from '../tools/media/recipe.json';
import { readCatalog } from '../src/content/catalog';

const root = join(import.meta.dirname, '../public');
const catalog = readCatalog(JSON.parse(readFileSync(join(root, 'catalog.json'), 'utf8')), {
  mode: 'publish',
  pilot: true,
});
const variants = [...catalog.assets.values()].flatMap((asset) => asset.variants);

describe('published media', () => {
  it('matches the size and checksum recorded for every file', () => {
    for (const file of variants) {
      const bytes = readFileSync(join(root, file.path));
      expect([file.path, bytes.length]).toEqual([file.path, file.bytes]);
      expect([file.path, createHash('sha256').update(bytes).digest('hex')]).toEqual([
        file.path,
        file.sha256,
      ]);
    }
  });

  it('ships no file that the catalog does not list', () => {
    const shipped = readdirSync(join(root, 'media'), { recursive: true, withFileTypes: true })
      .filter((entry) => entry.isFile())
      .map((entry) => relative(root, join(entry.parentPath, entry.name)));
    expect(shipped.sort()).toEqual(variants.map((file) => file.path).sort());
  });

  it('stays within the host limit of 25 MiB a file', () => {
    for (const file of variants) expect(file.bytes).toBeLessThan(25 * 1024 * 1024);
  });

  it('credits only sources named in the recipe, each under CC0', () => {
    const approved = recipe.scenes.flatMap((scene) => [scene.image.source, scene.audio.source]);
    expect([...catalog.credits.keys()].sort()).toEqual(approved.sort());
    for (const credit of catalog.credits.values()) expect(credit.license).toBe('CC0 1.0');
  });
});
