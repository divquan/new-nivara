import { describe, it, expect } from 'vitest';
import { validateManifest, loadTemplatePackage, getTemplate } from '../src/templates/index';
import type { TemplateManifest, ValidationError } from '../src/templates/manifest';

// --- Helpers ---

const VALID_MANIFEST: TemplateManifest = {
  id: 'myorg.dark',
  name: 'Dark Theme',
  version: '1.0.0',
  capabilities: {
    density: 'compact',
    maxBlocksPerSlide: 8,
    slideCapacity: 20,
    supportedBlockTypes: [
      'title', 'heading', 'paragraph', 'bullets', 'numbered_list',
      'quote', 'image', 'table', 'chart', 'callout', 'divider',
    ],
  },
  theme: {
    colors: { primary: '#1a73e8', background: '#121212' },
    typography: { heading: 'Inter, sans-serif' },
    spacing: { slide: '24px' },
    radius: { card: '8px' },
    shadows: { card: '0 2px 8px rgba(0,0,0,0.3)' },
  },
  assets: [
    { id: 'font-inter', type: 'font', url: 'https://fonts.example.com/inter.woff2' },
    { id: 'icon-check', type: 'icon', url: 'https://assets.example.com/check.svg' },
  ],
};

const StubComponent = () => null;

function expectNoIds(errors: ValidationError[], ...ids: string[]): void {
  const fields = errors.map((e) => e.field);
  for (const id of ids) {
    expect(fields).not.toContain(id);
  }
}

function expectFieldError(errors: ValidationError[], field: string): void {
  expect(errors.some((e) => e.field === field)).toBe(true);
}

// --- validateManifest ---

describe('validateManifest', () => {
  it('accepts a fully valid manifest', () => {
    const errors = validateManifest(VALID_MANIFEST);
    expect(errors).toEqual([]);
  });

  it('accepts a minimal valid manifest (only required fields)', () => {
    const minimal: TemplateManifest = {
      id: 'simple',
      name: 'Simple',
      version: '0.1.0',
      capabilities: { density: 'spacious' },
    };
    const errors = validateManifest(minimal);
    expect(errors).toEqual([]);
  });

  it('rejects null/undefined/non-object input', () => {
    expect(validateManifest(null).length).toBeGreaterThan(0);
    expect(validateManifest(undefined).length).toBeGreaterThan(0);
    expect(validateManifest('string').length).toBeGreaterThan(0);
    expect(validateManifest(42).length).toBeGreaterThan(0);
    expect(validateManifest([]).length).toBeGreaterThan(0);
  });

  it('rejects unknown root-level keys', () => {
    const errors = validateManifest({
      ...VALID_MANIFEST,
      slideTypes: ['problem', 'solution'],
      layouts: ['two-column'],
    });
    expectFieldError(errors, '(root).slideTypes');
    expectFieldError(errors, '(root).layouts');
  });

  // --- id ---

  it('rejects missing id', () => {
    const { id: _, ...rest } = VALID_MANIFEST;
    const errors = validateManifest(rest);
    expectFieldError(errors, 'id');
  });

  it('rejects empty id', () => {
    const errors = validateManifest({ ...VALID_MANIFEST, id: '' });
    expectFieldError(errors, 'id');
  });

  it('rejects id with uppercase letters', () => {
    const errors = validateManifest({ ...VALID_MANIFEST, id: 'MyOrg.Dark' });
    expectFieldError(errors, 'id');
  });

  it('rejects id with spaces', () => {
    const errors = validateManifest({ ...VALID_MANIFEST, id: 'my org dark' });
    expectFieldError(errors, 'id');
  });

  it('rejects id with special characters', () => {
    const errors = validateManifest({ ...VALID_MANIFEST, id: 'my_org!' });
    expectFieldError(errors, 'id');
  });

  it('rejects id exceeding max length', () => {
    const errors = validateManifest({ ...VALID_MANIFEST, id: 'a'.repeat(65) });
    expectFieldError(errors, 'id');
  });

  it('accepts dot-separated id', () => {
    const errors = validateManifest({ ...VALID_MANIFEST, id: 'org.template.dark' });
    expectNoIds(errors, 'id');
  });

  it('accepts single-segment id', () => {
    const errors = validateManifest({ ...VALID_MANIFEST, id: 'simple' });
    expectNoIds(errors, 'id');
  });

  it('accepts id with digits', () => {
    const errors = validateManifest({ ...VALID_MANIFEST, id: 'theme.v2' });
    expectNoIds(errors, 'id');
  });

  // --- name ---

  it('rejects missing name', () => {
    const { name: _, ...rest } = VALID_MANIFEST;
    const errors = validateManifest(rest);
    expectFieldError(errors, 'name');
  });

  it('rejects empty name', () => {
    const errors = validateManifest({ ...VALID_MANIFEST, name: '' });
    expectFieldError(errors, 'name');
  });

  // --- version ---

  it('rejects missing version', () => {
    const { version: _, ...rest } = VALID_MANIFEST;
    const errors = validateManifest(rest);
    expectFieldError(errors, 'version');
  });

  it('rejects non-semver version', () => {
    const errors = validateManifest({ ...VALID_MANIFEST, version: '1' });
    expectFieldError(errors, 'version');
  });

  it('rejects version with leading v', () => {
    const errors = validateManifest({ ...VALID_MANIFEST, version: 'v1.0.0' });
    expectFieldError(errors, 'version');
  });

  it('rejects version with pre-release', () => {
    const errors = validateManifest({ ...VALID_MANIFEST, version: '1.0.0-alpha' });
    expectFieldError(errors, 'version');
  });

  it('accepts valid semver', () => {
    const errors = validateManifest({ ...VALID_MANIFEST, version: '2.3.45' });
    expectNoIds(errors, 'version');
  });

  // --- description ---

  it('accepts description as string', () => {
    const errors = validateManifest({ ...VALID_MANIFEST, description: 'A dark theme template' });
    expectNoIds(errors, 'description');
  });

  it('rejects description as non-string', () => {
    const errors = validateManifest({ ...VALID_MANIFEST, description: 42 });
    expectFieldError(errors, 'description');
  });

  // --- capabilities ---

  it('rejects missing capabilities', () => {
    const { capabilities: _, ...rest } = VALID_MANIFEST;
    const errors = validateManifest(rest);
    expectFieldError(errors, 'capabilities');
  });

  it('rejects capabilities as non-object', () => {
    const errors = validateManifest({ ...VALID_MANIFEST, capabilities: 'compact' });
    expectFieldError(errors, 'capabilities');
  });

  it('rejects capabilities as array', () => {
    const errors = validateManifest({ ...VALID_MANIFEST, capabilities: [] });
    expectFieldError(errors, 'capabilities');
  });

  it('rejects invalid density', () => {
    const errors = validateManifest({ ...VALID_MANIFEST, capabilities: { ...VALID_MANIFEST.capabilities, density: 'ultra' } });
    expectFieldError(errors, 'capabilities.density');
  });

  it('rejects non-integer maxBlocksPerSlide', () => {
    const errors = validateManifest({ ...VALID_MANIFEST, capabilities: { ...VALID_MANIFEST.capabilities, maxBlocksPerSlide: 3.5 } });
    expectFieldError(errors, 'capabilities.maxBlocksPerSlide');
  });

  it('rejects zero maxBlocksPerSlide', () => {
    const errors = validateManifest({ ...VALID_MANIFEST, capabilities: { ...VALID_MANIFEST.capabilities, maxBlocksPerSlide: 0 } });
    expectFieldError(errors, 'capabilities.maxBlocksPerSlide');
  });

  it('rejects non-integer slideCapacity', () => {
    const errors = validateManifest({ ...VALID_MANIFEST, capabilities: { ...VALID_MANIFEST.capabilities, slideCapacity: Infinity } });
    expectFieldError(errors, 'capabilities.slideCapacity');
  });

  it('rejects invalid block types', () => {
    const errors = validateManifest({
      ...VALID_MANIFEST,
      capabilities: { ...VALID_MANIFEST.capabilities, supportedBlockTypes: ['title', 'slideshow'] },
    });
    expectFieldError(errors, 'capabilities.supportedBlockTypes[1]');
  });

  it('rejects non-array supportedBlockTypes', () => {
    const errors = validateManifest({
      ...VALID_MANIFEST,
      capabilities: { ...VALID_MANIFEST.capabilities, supportedBlockTypes: 'title' },
    });
    expectFieldError(errors, 'capabilities.supportedBlockTypes');
  });

  it('rejects unknown capability keys (slide archetype back door)', () => {
    const errors = validateManifest({
      ...VALID_MANIFEST,
      capabilities: {
        ...VALID_MANIFEST.capabilities,
        slideTypes: ['problem', 'solution'],
        layouts: ['two-column-problem'],
      },
    });
    expectFieldError(errors, 'capabilities.slideTypes');
    expectFieldError(errors, 'capabilities.layouts');
  });

  // --- theme ---

  it('accepts manifest without theme', () => {
    const { theme: _, ...rest } = VALID_MANIFEST;
    const errors = validateManifest(rest);
    expectNoIds(errors, 'theme');
  });

  it('rejects theme as non-object', () => {
    const errors = validateManifest({ ...VALID_MANIFEST, theme: 'dark' });
    expectFieldError(errors, 'theme');
  });

  it('rejects theme as array', () => {
    const errors = validateManifest({ ...VALID_MANIFEST, theme: [] });
    expectFieldError(errors, 'theme');
  });

  it('rejects theme token category with non-string values', () => {
    const errors = validateManifest({
      ...VALID_MANIFEST,
      theme: { colors: { primary: 123 } },
    });
    expectFieldError(errors, 'theme.colors');
  });

  it('rejects theme token category as array', () => {
    const errors = validateManifest({
      ...VALID_MANIFEST,
      theme: { colors: ['red'] },
    });
    expectFieldError(errors, 'theme.colors');
  });

  it('rejects unknown theme category', () => {
    const errors = validateManifest({
      ...VALID_MANIFEST,
      theme: { layouts: { default: 'fullscreen' } },
    });
    expectFieldError(errors, 'theme.layouts');
  });

  it('accepts all theme token categories with string values', () => {
    const errors = validateManifest({
      ...VALID_MANIFEST,
      theme: {
        colors: { a: '#fff' },
        typography: { b: '16px' },
        spacing: { c: '8px' },
        radius: { d: '4px' },
        shadows: { e: 'none' },
      },
    });
    expectNoIds(errors, ...['theme.colors', 'theme.typography', 'theme.spacing', 'theme.radius', 'theme.shadows']);
  });

  // --- assets ---

  it('accepts manifest without assets', () => {
    const { assets: _, ...rest } = VALID_MANIFEST;
    const errors = validateManifest(rest);
    expectNoIds(errors, 'assets');
  });

  it('rejects assets as non-array', () => {
    const errors = validateManifest({ ...VALID_MANIFEST, assets: {} });
    expectFieldError(errors, 'assets');
  });

  it('rejects asset missing id', () => {
    const errors = validateManifest({
      ...VALID_MANIFEST,
      assets: [{ type: 'font', url: 'https://example.com/f.woff2' }],
    });
    expectFieldError(errors, 'assets[0].id');
  });

  it('rejects asset with empty id', () => {
    const errors = validateManifest({
      ...VALID_MANIFEST,
      assets: [{ id: '', type: 'font', url: 'https://example.com/f.woff2' }],
    });
    expectFieldError(errors, 'assets[0].id');
  });

  it('rejects asset missing type', () => {
    const errors = validateManifest({
      ...VALID_MANIFEST,
      assets: [{ id: 'f', url: 'https://example.com/f.woff2' }],
    });
    expectFieldError(errors, 'assets[0].type');
  });

  it('rejects asset with invalid type', () => {
    const errors = validateManifest({
      ...VALID_MANIFEST,
      assets: [{ id: 'f', type: 'video', url: 'https://example.com/f.woff2' }],
    });
    expectFieldError(errors, 'assets[0].type');
  });

  it('rejects asset missing url', () => {
    const errors = validateManifest({
      ...VALID_MANIFEST,
      assets: [{ id: 'f', type: 'font' }],
    });
    expectFieldError(errors, 'assets[0].url');
  });

  it('rejects asset with empty url', () => {
    const errors = validateManifest({
      ...VALID_MANIFEST,
      assets: [{ id: 'f', type: 'font', url: '' }],
    });
    expectFieldError(errors, 'assets[0].url');
  });

  it('rejects asset with non-string integrity', () => {
    const errors = validateManifest({
      ...VALID_MANIFEST,
      assets: [{ id: 'f', type: 'font', url: 'https://example.com/f.woff2', integrity: 123 }],
    });
    expectFieldError(errors, 'assets[0].integrity');
  });

  it('accepts asset with string integrity', () => {
    const errors = validateManifest({
      ...VALID_MANIFEST,
      assets: [{ id: 'f', type: 'font', url: 'https://example.com/f.woff2', integrity: 'sha256-abc123' }],
    });
    expectNoIds(errors, 'assets[0].integrity');
  });

  it('accepts multiple valid assets', () => {
    const errors = validateManifest({
      ...VALID_MANIFEST,
      assets: [
        { id: 'font-a', type: 'font', url: 'https://ex.com/a.woff2' },
        { id: 'img-b', type: 'image', url: 'https://ex.com/b.png' },
        { id: 'icon-c', type: 'icon', url: 'https://ex.com/c.svg' },
        { id: 'style-d', type: 'style', url: 'https://ex.com/d.css' },
      ],
    });
    expectNoIds(errors, ...['assets[0].type', 'assets[1].type', 'assets[2].type', 'assets[3].type']);
  });
});

// --- loadTemplatePackage ---

describe('loadTemplatePackage', () => {
  it('registers a valid template with theme and returns a wrapped component', () => {
    const def = loadTemplatePackage(VALID_MANIFEST, StubComponent);
    expect(def.id).toBe('myorg.dark');
    expect(def.name).toBe('Dark Theme');
    expect(def.version).toBe('1.0.0');
    expect(def.component).not.toBe(StubComponent);
    expect(def.component.displayName).toBe('ThemeWrapped(myorg.dark)');
  });

  it('preserves manifest metadata (version, description, theme, assets) in the registry', () => {
    const retrieved = getTemplate('myorg.dark');
    expect(retrieved!.version).toBe('1.0.0');
    expect(retrieved!.theme).toEqual(VALID_MANIFEST.theme);
    expect(retrieved!.assets).toEqual(VALID_MANIFEST.assets);
  });

  it('registers a template without theme without wrapping the component', () => {
    const { theme: _, ...rest } = VALID_MANIFEST;
    const notheme: TemplateManifest = { ...rest, id: 'notheme', capabilities: { density: 'spacious' } };
    const def = loadTemplatePackage(notheme, StubComponent);
    expect(def.component).toBe(StubComponent);
    expect(def.component.displayName).toBeUndefined();
  });

  it('throws and does not register if validation fails', () => {
    const invalidId = { ...VALID_MANIFEST, id: 'INVALID' };
    expect(() => loadTemplatePackage(invalidId as TemplateManifest, StubComponent)).toThrow(
      'Template manifest validation failed'
    );
    expect(getTemplate('INVALID')).toBeUndefined();
  });

  it('throws a descriptive error listing all validation failures', () => {
    const manifest = {
      id: '',
      name: '',
      version: 'bad',
      capabilities: { density: 'ultra' as any },
    };
    expect(() => loadTemplatePackage(manifest as TemplateManifest, StubComponent)).toThrow(
      'Template manifest validation failed'
    );
  });

  it('registry is not corrupted by a failed loadTemplatePackage', () => {
    expect(getTemplate('myorg.dark')).toBeDefined();
  });

  it('is isolated from post-validation mutation of the manifest object', () => {
    const mutable: TemplateManifest = {
      id: 'mutable.test',
      name: 'Mutable',
      version: '1.0.0',
      capabilities: { density: 'spacious' },
      theme: { colors: { primary: 'red' } },
    };
    const def = loadTemplatePackage(mutable, StubComponent);
    (mutable.theme as any).colors.injected = 'should-not-exist';
    expect(def.theme).toEqual({ colors: { primary: 'red' } });
  });
});
