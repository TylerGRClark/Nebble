/**
 * Reads a published catalog into indexed records. Mirrors the reference rules
 * in docs/handbook/contracts/check.py.
 */
import { Ajv2020 } from 'ajv/dist/2020.js';
import schema from '../../docs/handbook/contracts/catalog.schema.json';

export interface Scene {
  id: string;
  title: string;
  projection: 'mono-equirect';
  yawDeg: number;
  image: string;
  audio: string;
  thumbnail: string;
  access: 'included' | 'restricted';
  setting: string;
  tags: readonly string[];
}

export interface Pack {
  id: string;
  sceneIds: readonly string[];
}

export interface Variant {
  id: string;
  path: string;
  bytes: number;
  sha256: string;
  mime: 'image/webp' | 'image/ktx2' | 'audio/ogg' | 'audio/mp4';
  width?: number;
  height?: number;
  encoding?: 'webp' | 'uastc' | 'astc';
  durationSeconds?: number;
}

export interface Asset {
  id: string;
  revision: number;
  role: 'image' | 'audio' | 'thumbnail';
  sourceIds: readonly string[];
  variants: readonly Variant[];
}

export interface Credit {
  id: string;
  title: string;
  creator: string;
  license: string;
}

export interface Catalog {
  revision: number;
  scenes: ReadonlyMap<string, Scene>;
  packs: ReadonlyMap<string, Pack>;
  assets: ReadonlyMap<string, Asset>;
  credits: ReadonlyMap<string, Credit>;
}

export interface ReadOptions {
  /** `publish` rejects unknown fields; `runtime` ignores them. */
  mode: 'publish' | 'runtime';
  /** A public pilot may not contain restricted scenes. */
  pilot: boolean;
}

interface Document {
  revision: number;
  scenes: Scene[];
  packs: Pack[];
  assets: Asset[];
  credits: Credit[];
}

/** The same schema with unknown fields allowed, known fields still checked. */
function tolerant(node: unknown): unknown {
  if (Array.isArray(node)) return node.map(tolerant);
  if (node === null || typeof node !== 'object') return node;
  return Object.fromEntries(
    Object.entries(node)
      .filter(([key]) => key !== 'additionalProperties')
      .map(([key, value]) => [key, tolerant(value)]),
  );
}

const compile = (source: object) => new Ajv2020({ strict: false }).compile<Document>(source);
const validators = {
  publish: compile(schema),
  runtime: compile(tolerant(schema) as object),
};

const EXTENSIONS: Record<Variant['mime'], readonly string[]> = {
  'image/webp': ['.webp'],
  'image/ktx2': ['.ktx2'],
  'audio/ogg': ['.ogg', '.opus'],
  'audio/mp4': ['.m4a', '.mp4'],
};

// Only these are copied out of a document, so that unknown fields never reach
// settings or access decisions.
const SCENE_FIELDS = [
  'id', 'title', 'projection', 'yawDeg', 'image',
  'audio', 'thumbnail', 'access', 'setting', 'tags',
] as const;
const PACK_FIELDS = ['id', 'sceneIds'] as const;
const ASSET_FIELDS = ['id', 'revision', 'role', 'sourceIds', 'variants'] as const;
const VARIANT_FIELDS = [
  'id', 'path', 'bytes', 'sha256', 'mime',
  'width', 'height', 'encoding', 'durationSeconds',
] as const;
const CREDIT_FIELDS = ['id', 'title', 'creator', 'license'] as const;
const FILE_FIELDS = VARIANT_FIELDS.filter((field) => field !== 'id' && field !== 'path');

// Cloned, so that later changes to the caller's document cannot reach a catalog
// that has already passed validation.
function pick<T extends object>(row: T, fields: readonly (keyof T)[]): T {
  return structuredClone(
    Object.fromEntries(
      fields.filter((field) => field in row).map((field) => [field, row[field]]),
    ),
  ) as T;
}

function index<T extends { id: string }>(rows: readonly T[], fields: readonly (keyof T)[]) {
  const found = new Map<string, T>();
  for (const row of rows) {
    if (found.has(row.id)) throw new Error(`duplicate ID: ${row.id}`);
    found.set(row.id, pick(row, fields));
  }
  return found;
}

/** Returns the catalog, or throws without side effects if any rule fails. */
export function readCatalog(data: unknown, { mode, pilot }: ReadOptions): Catalog {
  const validate = validators[mode];
  if (!validate(data)) {
    const first = validate.errors?.[0];
    throw new Error(`invalid catalog: ${first?.instancePath} ${first?.message}`);
  }

  const scenes = index(data.scenes, SCENE_FIELDS);
  const packs = index(data.packs, PACK_FIELDS);
  const assets = index(data.assets, ASSET_FIELDS);
  const credits = index(data.credits, CREDIT_FIELDS);

  const files = new Map<string, string>();
  const sources = new Set<string>();
  for (const asset of assets.values()) {
    asset.sourceIds.forEach((id) => sources.add(id));
    const variants = index(asset.variants, VARIANT_FIELDS);
    for (const variant of variants.values()) {
      if (!EXTENSIONS[variant.mime].some((end) => variant.path.endsWith(end))) {
        throw new Error(`extension does not match MIME type: ${variant.path}`);
      }
      const file = JSON.stringify(FILE_FIELDS.map((field) => variant[field] ?? null));
      if ((files.get(variant.path) ?? file) !== file) {
        throw new Error(`conflicting media path: ${variant.path}`);
      }
      files.set(variant.path, file);
      if (asset.role === 'image' && variant.width !== 2 * (variant.height ?? 0)) {
        throw new Error(`image is not a 2:1 panorama: ${variant.path}`);
      }
    }
    asset.variants = [...variants.values()];
  }

  if (sources.size !== credits.size || [...sources].some((id) => !credits.has(id))) {
    throw new Error('credits must cover exactly the referenced sources');
  }
  for (const pack of packs.values()) {
    if (pack.sceneIds.some((id) => !scenes.has(id))) {
      throw new Error(`unknown scene in pack: ${pack.id}`);
    }
  }
  for (const scene of scenes.values()) {
    for (const role of ['image', 'audio', 'thumbnail'] as const) {
      if (assets.get(scene[role])?.role !== role) {
        throw new Error(`missing asset or wrong role: ${scene.id} ${role}`);
      }
    }
    if (scene.access === 'restricted') {
      if (pilot || ![...packs.values()].some((pack) => pack.sceneIds.includes(scene.id))) {
        throw new Error(`restricted scene in a pilot or without a pack: ${scene.id}`);
      }
    }
  }

  return { revision: data.revision, scenes, packs, assets, credits };
}
