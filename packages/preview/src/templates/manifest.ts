import type { BlockType } from '@nivara/contracts';

// --- Manifest types ---

export interface TemplateManifest {
  id: string;
  name: string;
  version: string;
  description?: string;
  capabilities: ManifestCapabilities;
  theme?: ThemeTokens;
  assets?: AssetReference[];
}

export interface ManifestCapabilities {
  density?: 'spacious' | 'compact' | 'dense';
  maxBlocksPerSlide?: number;
  slideCapacity?: number;
  supportedBlockTypes?: BlockType[];
}

export interface ThemeTokens {
  colors?: Record<string, string>;
  typography?: Record<string, string>;
  spacing?: Record<string, string>;
  radius?: Record<string, string>;
  shadows?: Record<string, string>;
}

export type AssetType = 'font' | 'image' | 'icon' | 'style';

export interface AssetReference {
  id: string;
  type: AssetType;
  url: string;
  integrity?: string;
}

// --- Validation ---

export interface ValidationError {
  field: string;
  message: string;
}

const ID_REGEX = /^[a-z0-9]+(\.[a-z0-9]+)*$/;
const SEMVER_REGEX = /^\d+\.\d+\.\d+$/;
const MAX_ID_LENGTH = 64;

const VALID_BLOCK_TYPES: readonly BlockType[] = [
  'title', 'heading', 'paragraph', 'bullets', 'numbered_list',
  'quote', 'image', 'table', 'chart', 'callout', 'divider',
];

const VALID_ASSET_TYPES: readonly string[] = ['font', 'image', 'icon', 'style'];
const VALID_DENSITIES: readonly string[] = ['spacious', 'compact', 'dense'];

const THEME_TOKEN_CATEGORIES = ['colors', 'typography', 'spacing', 'radius', 'shadows'] as const;

function isStringRecord(value: unknown): value is Record<string, string> {
  if (value === null || value === undefined || typeof value !== 'object') return false;
  if (Array.isArray(value)) return false;
  return Object.values(value).every((v) => typeof v === 'string');
}

export function validateManifest(manifest: unknown): ValidationError[] {
  const errors: ValidationError[] = [];

  if (!manifest || typeof manifest !== 'object') {
    errors.push({ field: '(root)', message: 'Manifest must be a non-null object' });
    return errors;
  }

  const m = manifest as Record<string, unknown>;

  // --- id ---
  const id = m.id;
  if (typeof id !== 'string' || id.length === 0) {
    errors.push({ field: 'id', message: 'id is required and must be a non-empty string' });
  } else {
    if (!ID_REGEX.test(id)) {
      errors.push({
        field: 'id',
        message: 'id must be lowercase dot-separated identifiers (e.g. "myorg.dark")',
      });
    }
    if (id.length > MAX_ID_LENGTH) {
      errors.push({ field: 'id', message: `id must be ${MAX_ID_LENGTH} characters or fewer` });
    }
  }

  // --- name ---
  const name = m.name;
  if (typeof name !== 'string' || name.length === 0) {
    errors.push({ field: 'name', message: 'name is required and must be a non-empty string' });
  }

  // --- version ---
  const version = m.version;
  if (typeof version !== 'string' || version.length === 0) {
    errors.push({ field: 'version', message: 'version is required and must be a non-empty string' });
  } else if (!SEMVER_REGEX.test(version)) {
    errors.push({ field: 'version', message: 'version must be semver (e.g. "1.0.0")' });
  }

  // --- description (optional) ---
  if (m.description !== undefined && typeof m.description !== 'string') {
    errors.push({ field: 'description', message: 'description must be a string if provided' });
  }

  // --- capabilities ---
  const caps = m.capabilities;
  if (!caps || typeof caps !== 'object' || Array.isArray(caps)) {
    errors.push({ field: 'capabilities', message: 'capabilities is required and must be a non-array object' });
  } else {
    const c = caps as Record<string, unknown>;

    if (c.density !== undefined) {
      if (!VALID_DENSITIES.includes(c.density as string)) {
        errors.push({
          field: 'capabilities.density',
          message: `density must be one of: ${VALID_DENSITIES.join(', ')}`,
        });
      }
    }

    if (c.maxBlocksPerSlide !== undefined) {
      if (typeof c.maxBlocksPerSlide !== 'number' || !Number.isInteger(c.maxBlocksPerSlide) || c.maxBlocksPerSlide < 1) {
        errors.push({ field: 'capabilities.maxBlocksPerSlide', message: 'maxBlocksPerSlide must be a positive integer' });
      }
    }

    if (c.slideCapacity !== undefined) {
      if (typeof c.slideCapacity !== 'number' || !Number.isInteger(c.slideCapacity) || c.slideCapacity < 1) {
        errors.push({ field: 'capabilities.slideCapacity', message: 'slideCapacity must be a positive integer' });
      }
    }

    if (c.supportedBlockTypes !== undefined) {
      if (!Array.isArray(c.supportedBlockTypes)) {
        errors.push({ field: 'capabilities.supportedBlockTypes', message: 'supportedBlockTypes must be an array' });
      } else {
        for (let i = 0; i < c.supportedBlockTypes.length; i++) {
          if (!VALID_BLOCK_TYPES.includes(c.supportedBlockTypes[i] as BlockType)) {
            errors.push({
              field: `capabilities.supportedBlockTypes[${i}]`,
              message: `invalid block type "${String(c.supportedBlockTypes[i])}"`,
            });
          }
        }
      }
    }

    const CAPABILITY_KEYS = ['density', 'maxBlocksPerSlide', 'slideCapacity', 'supportedBlockTypes'] as const;
    const extraCapKeys = Object.keys(c).filter((k) => !(CAPABILITY_KEYS as readonly string[]).includes(k));
    for (const key of extraCapKeys) {
      errors.push({ field: `capabilities.${key}`, message: `unknown capability key "${key}"` });
    }
  }

  // --- theme (optional) ---
  if (m.theme !== undefined) {
    if (!m.theme || typeof m.theme !== 'object' || Array.isArray(m.theme)) {
      errors.push({ field: 'theme', message: 'theme must be a non-array object if provided' });
    } else {
      const t = m.theme as Record<string, unknown>;
      for (const category of THEME_TOKEN_CATEGORIES) {
        if (t[category] !== undefined) {
          if (!isStringRecord(t[category])) {
            errors.push({
              field: `theme.${category}`,
              message: `${category} must be an object with string values if provided`,
            });
          }
        }
      }

      const extraKeys = Object.keys(t).filter((k) => !(THEME_TOKEN_CATEGORIES as readonly string[]).includes(k));
      for (const key of extraKeys) {
        errors.push({ field: `theme.${key}`, message: `unknown theme category "${key}"` });
      }
    }
  }

  // --- unknown root keys ---
  const ALLOWED_ROOT_KEYS = ['id', 'name', 'version', 'description', 'capabilities', 'theme', 'assets'] as const;
  const extraRootKeys = Object.keys(m).filter((k) => !(ALLOWED_ROOT_KEYS as readonly string[]).includes(k));
  for (const key of extraRootKeys) {
    errors.push({ field: `(root).${key}`, message: `unknown manifest key "${key}"` });
  }

  // --- assets (optional) ---
  if (m.assets !== undefined) {
    if (!Array.isArray(m.assets)) {
      errors.push({ field: 'assets', message: 'assets must be an array if provided' });
    } else {
      const seenAssetIds = new Set<string>();
      for (let i = 0; i < m.assets.length; i++) {
        const asset = m.assets[i];
        if (!asset || typeof asset !== 'object') {
          errors.push({ field: `assets[${i}]`, message: 'each asset must be a non-null object' });
          continue;
        }
        const a = asset as Record<string, unknown>;

        const assetId = typeof a.id === 'string' ? a.id : '';
        if (assetId.length === 0) {
          errors.push({ field: `assets[${i}].id`, message: 'asset id is required and must be a non-empty string' });
        } else if (seenAssetIds.has(assetId)) {
          errors.push({ field: `assets[${i}].id`, message: `duplicate asset id "${assetId}"` });
        }
        if (assetId.length > 0) {
          seenAssetIds.add(assetId);
        }

        if (typeof a.type !== 'string' || a.type.length === 0) {
          errors.push({ field: `assets[${i}].type`, message: 'asset type is required and must be a non-empty string' });
        } else if (!VALID_ASSET_TYPES.includes(a.type)) {
          errors.push({ field: `assets[${i}].type`, message: `asset type must be one of: ${VALID_ASSET_TYPES.join(', ')}` });
        }

        if (typeof a.url !== 'string' || a.url.length === 0) {
          errors.push({ field: `assets[${i}].url`, message: 'asset url is required and must be a non-empty string' });
        }

        if (a.integrity !== undefined && typeof a.integrity !== 'string') {
          errors.push({ field: `assets[${i}].integrity`, message: 'asset integrity must be a string if provided' });
        }
      }
    }
  }

  return errors;
}
