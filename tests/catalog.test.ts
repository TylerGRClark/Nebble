import { describe, expect, it } from 'vitest';
import example from '../docs/handbook/contracts/catalog.example.json';
import { decideAccess } from '../src/content/access';
import { readCatalog } from '../src/content/catalog';
import { createCatalogStore } from '../src/content/catalog-store';

// The fixture is edited into invalid shapes, so it is deliberately untyped.
type Draft = any;
const draft = (change: (d: Draft) => void = () => {}): Draft => {
  const data = structuredClone(example) as Draft;
  change(data);
  return data;
};
const images = (d: Draft) => d.assets[0].variants;
const modes = ['publish', 'runtime'] as const;

const invalid: [string, (d: Draft) => void][] = [
  ['unknown schema version', (d) => (d.schemaVersion = 2)],
  ['repeated scene ID', (d) => d.scenes.push({ ...d.scenes[0], title: 'duplicate' })],
  ['wrong asset role', (d) => (d.scenes[0].audio = 'trees')],
  ['unknown asset', (d) => (d.scenes[0].image = 'missing')],
  ['unknown access type', (d) => (d.scenes[0].access = 'unknown')],
  ['malformed tags', (d) => (d.scenes[0].tags = 'invalid')],
  ['missing credit', (d) => d.credits.pop()],
  ['image that is not 2:1', (d) => (images(d)[1].width = 500)],
  ['no fallback image', (d) => images(d).shift()],
  ['undersized fallback', (d) => Object.assign(images(d)[0], { width: 2048, height: 1024 })],
  ['wrong extension', (d) => (images(d)[0].path = 'media/test.exe')],
  ['unknown encoding', (d) => (images(d)[1].encoding = 'webp')],
  ['one path, two files', (d) => images(d).push({ ...images(d)[0], id: 'other', sha256: 'f'.repeat(64) })],
  ['unknown scene in a pack', (d) => (d.packs[0].sceneIds = ['invalid'])],
  ['restricted scene in a pilot', (d) => (d.scenes[0].access = 'restricted')],
];

describe('catalog', () => {
  it('reads the example in both modes', () => {
    for (const mode of modes) {
      expect([...readCatalog(draft(), { mode, pilot: true }).scenes.keys()]).toEqual(['trial']);
    }
  });

  it.each(invalid)('rejects %s', (_name, change) => {
    for (const mode of modes) {
      expect(() => readCatalog(draft(change), { mode, pilot: true })).toThrow();
    }
  });

  it('requires a pack for a restricted scene outside a pilot', () => {
    const data = draft((d) => {
      d.scenes[0].access = 'restricted';
      d.scenes.push({ ...d.scenes[0], id: 'orphan', access: 'restricted' });
    });
    expect(() => readCatalog(data, { mode: 'publish', pilot: false })).toThrow('without a pack');
  });

  it('ignores new fields at runtime, drops them, and refuses to publish them', () => {
    const data = draft((d) => {
      d.future = true;
      d.scenes[0].weather = 'calm';
      images(d)[0].profile = 'future';
    });
    const catalog = readCatalog(data, { mode: 'runtime', pilot: true });
    expect(catalog.scenes.get('trial')).not.toHaveProperty('weather');
    expect(catalog.assets.get('trees')?.variants[0]).not.toHaveProperty('profile');
    expect(() => readCatalog(data, { mode: 'publish', pilot: true })).toThrow();
  });

  it('keeps the last good catalog when an update is rejected', () => {
    const store = createCatalogStore({ pilot: true });
    expect(store.offer(draft())).toBe(true);
    expect(store.offer(draft((d) => (d.schemaVersion = 2)))).toBe(false);
    expect(store.current()?.revision).toBe(1);
  });

  it('is not changed by later edits to the document it was read from', () => {
    const store = createCatalogStore({ pilot: true });
    const data = draft();
    store.offer(data);
    data.packs[0].sceneIds.push('invalid');
    data.scenes[0].tags.push('changed');
    data.assets[0].sourceIds.push('unknown');
    expect(store.offer(data)).toBe(false);
    expect(store.current()?.packs.get('starter')?.sceneIds).toEqual(['trial']);
    expect(store.current()?.scenes.get('trial')?.tags).toEqual(['forest', 'quiet']);
    expect(store.current()?.assets.get('trees')?.sourceIds).toEqual(['sample-trees']);
  });
});

describe('access', () => {
  const catalog = readCatalog(
    draft((d) => {
      d.scenes[0].access = 'restricted';
      d.packs.push({ id: 'other', sceneIds: ['trial'] });
    }),
    { mode: 'publish', pilot: false },
  );
  const scene = catalog.scenes.get('trial')!;
  const decide = (grants: string[] | null) =>
    decideAccess(scene, catalog.packs.values(), grants && new Set(grants));

  it('always allows included scenes, even with no provider', () => {
    expect(decideAccess({ ...scene, access: 'included' }, [], null)).toBe('included');
  });

  it('is unknown without a provider and locked without a grant', () => {
    expect(decide(null)).toBe('unknown');
    expect(decide([])).toBe('locked');
  });

  it('unlocks through any containing pack', () => {
    expect(decide(['starter', 'other'])).toBe('unlocked');
    expect(decide(['other'])).toBe('unlocked');
    expect(decide(['unrelated'])).toBe('locked');
  });
});
