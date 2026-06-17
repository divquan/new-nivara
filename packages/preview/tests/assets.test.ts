import { describe, it, expect } from 'vitest';
import { resolveAssetRefs, getTemplateAsset, getTemplateAssetsByType, validateManifest } from '../src/templates/index';
import type { AssetReference, TemplateManifest } from '../src/templates/manifest';
import type { TemplateDefinition } from '../src/templates/registry';

const VALID_ASSETS: AssetReference[] = [
  { id: 'font-inter', type: 'font', url: 'https://fonts.example.com/inter.woff2' },
  { id: 'icon-check', type: 'icon', url: 'https://assets.example.com/check.svg' },
  { id: 'style-global', type: 'style', url: 'https://assets.example.com/theme.css' },
  { id: 'img-bg', type: 'image', url: 'https://assets.example.com/bg.png' },
];

// --- resolveAssetRefs ---

describe('resolveAssetRefs', () => {
  it('builds byId map for all assets', () => {
    const result = resolveAssetRefs(VALID_ASSETS);
    expect(result.byId.get('font-inter')).toEqual(VALID_ASSETS[0]);
    expect(result.byId.get('icon-check')).toEqual(VALID_ASSETS[1]);
    expect(result.byId.get('style-global')).toEqual(VALID_ASSETS[2]);
    expect(result.byId.get('img-bg')).toEqual(VALID_ASSETS[3]);
  });

  it('builds byType map grouping assets by type', () => {
    const result = resolveAssetRefs(VALID_ASSETS);
    expect(result.byType.get('font')).toHaveLength(1);
    expect(result.byType.get('font')![0].id).toBe('font-inter');
    expect(result.byType.get('icon')).toHaveLength(1);
    expect(result.byType.get('style')).toHaveLength(1);
    expect(result.byType.get('image')).toHaveLength(1);
  });

  it('reports duplicate asset IDs', () => {
    const assets: AssetReference[] = [
      { id: 'x', type: 'font', url: 'https://ex.com/a.woff2' },
      { id: 'x', type: 'image', url: 'https://ex.com/a.png' },
      { id: 'y', type: 'style', url: 'https://ex.com/a.css' },
      { id: 'x', type: 'icon', url: 'https://ex.com/a.svg' },
    ];
    const result = resolveAssetRefs(assets);
    expect(result.duplicateIds).toEqual(['x', 'x']);
    // byId stores first occurrence only
    expect(result.byId.get('x')!.type).toBe('font');
  });

  it('handles empty array', () => {
    const result = resolveAssetRefs([]);
    expect(result.byId.size).toBe(0);
    expect(result.byType.size).toBe(0);
    expect(result.duplicateIds).toEqual([]);
  });

  it('preserves all assets in byType even with duplicates', () => {
    const assets: AssetReference[] = [
      { id: 'dup', type: 'font', url: 'https://ex.com/a.woff2' },
      { id: 'dup', type: 'font', url: 'https://ex.com/b.woff2' },
    ];
    const result = resolveAssetRefs(assets);
    expect(result.byType.get('font')).toHaveLength(2);
  });
});

// --- getTemplateAsset ---

describe('getTemplateAsset', () => {
  const template: Pick<TemplateDefinition, 'assets'> = {
    assets: VALID_ASSETS,
  };

  it('returns matching asset by id', () => {
    const asset = getTemplateAsset(template, 'font-inter');
    expect(asset).toBeDefined();
    expect(asset!.type).toBe('font');
    expect(asset!.url).toBe('https://fonts.example.com/inter.woff2');
  });

  it('returns undefined for unknown id', () => {
    expect(getTemplateAsset(template, 'unknown')).toBeUndefined();
  });

  it('returns undefined when template has no assets', () => {
    expect(getTemplateAsset({ assets: undefined }, 'anything')).toBeUndefined();
  });
});

// --- getTemplateAssetsByType ---

describe('getTemplateAssetsByType', () => {
  it('returns all assets of a given type', () => {
    const template: Pick<TemplateDefinition, 'assets'> = {
      assets: [
        { id: 'a', type: 'font', url: 'https://ex.com/a.woff2' },
        { id: 'b', type: 'font', url: 'https://ex.com/b.woff2' },
        { id: 'c', type: 'image', url: 'https://ex.com/c.png' },
      ],
    };
    const fonts = getTemplateAssetsByType(template, 'font');
    expect(fonts).toHaveLength(2);
    expect(fonts[0].id).toBe('a');
    expect(fonts[1].id).toBe('b');
  });

  it('returns empty array when type has no assets', () => {
    const template: Pick<TemplateDefinition, 'assets'> = { assets: [] };
    expect(getTemplateAssetsByType(template, 'font')).toEqual([]);
  });

  it('returns empty array when template has no assets', () => {
    expect(getTemplateAssetsByType({ assets: undefined }, 'font')).toEqual([]);
  });
});

// --- validateManifest duplicate asset detection ---

describe('validateManifest (duplicate assets)', () => {
  const BASE: Omit<TemplateManifest, 'assets'> = {
    id: 'dup.test',
    name: 'Dup Test',
    version: '1.0.0',
    capabilities: { density: 'compact' },
  };

  it('rejects duplicate asset IDs', () => {
    const manifest = {
      ...BASE,
      assets: [
        { id: 'font-a', type: 'font', url: 'https://ex.com/a.woff2' },
        { id: 'font-a', type: 'style', url: 'https://ex.com/a.css' },
      ],
    };
    const errors = validateManifest(manifest);
    expect(errors.some((e) => e.message.includes('duplicate asset id'))).toBe(true);
    expect(errors.some((e) => e.field === 'assets[1].id')).toBe(true);
  });

  it('accepts unique asset IDs', () => {
    const manifest = {
      ...BASE,
      assets: [
        { id: 'font-a', type: 'font', url: 'https://ex.com/a.woff2' },
        { id: 'style-b', type: 'style', url: 'https://ex.com/b.css' },
      ],
    };
    const errors = validateManifest(manifest);
    expect(errors.some((e) => e.message.includes('duplicate asset id'))).toBe(false);
  });
});
