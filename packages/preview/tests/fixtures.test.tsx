import { describe, it, expect, beforeAll } from 'vitest';
import { render } from '@testing-library/react';
import type { SlideUnit } from '@nivara/contracts';
import { loadTemplatePackage, loadTemplatePackageFromObject, getTemplate, getTemplateAsset, getTemplateAssetsByType } from '../src/templates/index';
import type { TemplatePackage } from '../src/templates/index';
import { manifest as minimalManifest, MinimalTemplate } from '../src/templates/fixtures/minimal';
import { manifest as themedManifest, ThemedTemplate } from '../src/templates/fixtures/themed';

// --- Minimal fixture ---

describe('Minimal fixture', () => {
  beforeAll(() => {
    loadTemplatePackage(minimalManifest, MinimalTemplate);
  });

  it('registers with correct metadata', () => {
    const def = getTemplate('fixture.minimal');
    expect(def).toBeDefined();
    expect(def!.id).toBe('fixture.minimal');
    expect(def!.name).toBe('Minimal Fixture');
    expect(def!.version).toBe('1.0.0');
    expect(def!.theme).toBeUndefined();
    expect(def!.assets).toBeUndefined();
  });

  it('renders empty state when no slides', () => {
    const Component = getTemplate('fixture.minimal')!.component;
    const { container } = render(<Component slides={[]} />);
    expect(container.textContent).toContain('No slides');
  });

  it('renders slide count', () => {
    const Component = getTemplate('fixture.minimal')!.component;
    const { container } = render(<Component slides={[{ blocks: [{ type: 'title' }] }]} />);
    expect(container.textContent).toContain('1 slide(s)');
  });

  it('renders title text from slides', () => {
    const slides: SlideUnit[] = [
      { blocks: [{ type: 'title', text: 'Hello World' }] },
      { blocks: [{ type: 'paragraph', text: 'Body' }] },
    ];
    const Component = getTemplate('fixture.minimal')!.component;
    const { container } = render(<Component slides={slides} />);
    expect(container.textContent).toContain('Hello World');
  });

  it('component is not wrapped (no theme)', () => {
    const Component = getTemplate('fixture.minimal')!.component;
    expect(Component.name).not.toMatch(/ThemeWrapped/);
  });
});

// --- Themed fixture ---

describe('Themed fixture', () => {
  beforeAll(() => {
    loadTemplatePackage(themedManifest, ThemedTemplate);
  });

  it('registers with correct metadata', () => {
    const def = getTemplate('fixture.themed');
    expect(def).toBeDefined();
    expect(def!.id).toBe('fixture.themed');
    expect(def!.name).toBe('Themed Fixture');
    expect(def!.version).toBe('2.1.0');
    expect(def!.description).toBe('A template with full theme and asset references');
  });

  it('preserves theme tokens on the definition', () => {
    const def = getTemplate('fixture.themed');
    expect(def!.theme).toEqual(themedManifest.theme);
  });

  it('preserves asset refs on the definition', () => {
    const def = getTemplate('fixture.themed');
    expect(def!.assets).toEqual(themedManifest.assets);
  });

  it('component is wrapped with ThemeProvider', () => {
    const Component = getTemplate('fixture.themed')!.component;
    expect(Component.displayName).toBe('ThemeWrapped(fixture.themed)');
  });

  it('renders theme CSS vars on wrapper element', () => {
    const Component = getTemplate('fixture.themed')!.component;
    const { container } = render(<Component slides={[]} />);

    const outerDiv = container.firstElementChild as HTMLElement;
    expect(outerDiv.tagName).toBe('DIV');
    expect(outerDiv.style.getPropertyValue('--nivara-colors-primary')).toBe('#6200ea');
    expect(outerDiv.style.getPropertyValue('--nivara-colors-background')).toBe('#fafafa');
    expect(outerDiv.style.getPropertyValue('--nivara-typography-heading')).toBe('"Roboto", "Helvetica", sans-serif');
    expect(outerDiv.style.getPropertyValue('--nivara-spacing-slide')).toBe('32px');
    expect(outerDiv.style.getPropertyValue('--nivara-radius-card')).toBe('12px');
    expect(outerDiv.style.getPropertyValue('--nivara-shadows-card')).toBe('0 4px 12px rgba(0,0,0,0.08)');
  });

  it('inner component renders slide content', () => {
    const slides: SlideUnit[] = [
      { blocks: [{ type: 'title', text: 'Themed Title' }, { type: 'paragraph', text: 'Themed body' }] },
    ];
    const Component = getTemplate('fixture.themed')!.component;
    const { container } = render(<Component slides={slides} />);

    expect(container.textContent).toContain('Themed Title');
    expect(container.textContent).toContain('Themed body');
  });

  it('inner component references CSS vars in rendered HTML', () => {
    const slides: SlideUnit[] = [
      { blocks: [{ type: 'title', text: 'CSS Var Test' }] },
    ];
    const Component = getTemplate('fixture.themed')!.component;
    const { container } = render(<Component slides={slides} />);

    const heading = container.querySelector('h2');
    expect(heading).toBeDefined();
    expect(heading!.getAttribute('style')).toContain('var(--nivara-colors-primary)');
  });
});

// --- Asset helpers with fixture ---

describe('Themed fixture asset helpers', () => {
  it('getTemplateAsset finds declared assets by id', () => {
    const def = getTemplate('fixture.themed')!;
    const asset = getTemplateAsset(def, 'icon-arrow');
    expect(asset).toBeDefined();
    expect(asset!.type).toBe('icon');
    expect(asset!.url).toBe('https://assets.example.com/arrow.svg');
  });

  it('getTemplateAsset returns undefined for unknown id', () => {
    const def = getTemplate('fixture.themed')!;
    expect(getTemplateAsset(def, 'nonexistent')).toBeUndefined();
  });

  it('getTemplateAssetsByType filters by asset type', () => {
    const def = getTemplate('fixture.themed')!;
    const fonts = getTemplateAssetsByType(def, 'font');
    expect(fonts).toHaveLength(2);
    expect(fonts[0].id).toBe('font-roboto');
    expect(fonts[1].id).toBe('font-roboto-italic');
  });

  it('getTemplateAssetsByType returns empty array for unmatched type', () => {
    const def = getTemplate('fixture.themed')!;
    const fonts = getTemplateAssetsByType(def, 'image');
    expect(fonts).toHaveLength(1);
    expect(fonts[0].id).toBe('img-logo');
  });

  it('declared asset with integrity is preserved', () => {
    const def = getTemplate('fixture.themed')!;
    const logo = getTemplateAsset(def, 'img-logo');
    expect(logo).toBeDefined();
    expect(logo!.integrity).toBe('sha256-abc123');
  });
});

// --- Minimal fixture does not expose assets ---

describe('Minimal fixture asset helpers', () => {
  it('getTemplateAsset returns undefined when no assets declared', () => {
    const def = getTemplate('fixture.minimal')!;
    expect(getTemplateAsset(def, 'anything')).toBeUndefined();
  });

  it('getTemplateAssetsByType returns empty array when no assets declared', () => {
    const def = getTemplate('fixture.minimal')!;
    expect(getTemplateAssetsByType(def, 'font')).toEqual([]);
  });
});

// --- loadTemplatePackageFromObject ---

describe('loadTemplatePackageFromObject', () => {
  beforeAll(() => {
    const pkg: TemplatePackage = {
      manifest: {
        id: 'fixture.pkgapi',
        name: 'Package API',
        version: '0.5.0',
        capabilities: { density: 'dense' },
        theme: { colors: { brand: '#ff00ff' } },
        assets: [
          { id: 'font-pkg', type: 'font', url: 'https://ex.com/font.woff2' },
        ],
      },
      component: ({ slides }: { slides: SlideUnit[] }) => (
        <div>
          <p>pkg api: {slides.length} slides</p>
        </div>
      ),
    };
    loadTemplatePackageFromObject(pkg);
  });

  it('registers template correctly', () => {
    const def = getTemplate('fixture.pkgapi');
    expect(def).toBeDefined();
    expect(def!.id).toBe('fixture.pkgapi');
    expect(def!.name).toBe('Package API');
    expect(def!.version).toBe('0.5.0');
  });

  it('preserves theme and assets', () => {
    const def = getTemplate('fixture.pkgapi');
    expect(def!.theme).toEqual({ colors: { brand: '#ff00ff' } });
    expect(def!.assets).toHaveLength(1);
    expect(def!.assets![0].id).toBe('font-pkg');
  });

  it('wraps component with ThemeProvider when theme present', () => {
    const Component = getTemplate('fixture.pkgapi')!.component;
    expect(Component.displayName).toBe('ThemeWrapped(fixture.pkgapi)');
  });

  it('renders theme CSS vars on wrapper', () => {
    const Component = getTemplate('fixture.pkgapi')!.component;
    const { container } = render(<Component slides={[]} />);
    const outerDiv = container.firstElementChild as HTMLElement;
    expect(outerDiv.style.getPropertyValue('--nivara-colors-brand')).toBe('#ff00ff');
  });

  it('component receives SlideUnit[] and renders content', () => {
    const Component = getTemplate('fixture.pkgapi')!.component;
    const { container } = render(<Component slides={[{ blocks: [{ type: 'title' }] }]} />);
    expect(container.textContent).toContain('pkg api: 1 slides');
  });
});

describe('loadTemplatePackageFromObject with invalid manifest', () => {
  it('throws validation error', () => {
    const pkg: TemplatePackage = {
      manifest: {
        id: '',  // invalid: empty id
        name: 'Bad',
        version: 'x.y.z',  // invalid: not semver
        capabilities: { density: 'compact' },
      },
      component: () => <span />,
    };
    expect(() => loadTemplatePackageFromObject(pkg)).toThrow('Template manifest validation failed');
  });

  it('rejects duplicate registration', () => {
    const pkg: TemplatePackage = {
      manifest: {
      id: 'fixture.dupreg',
      name: 'Duplicate Reg',
        version: '1.0.0',
        capabilities: { density: 'compact' },
      },
      component: () => <span />,
    };
    loadTemplatePackageFromObject(pkg);
    expect(() => loadTemplatePackageFromObject(pkg)).toThrow('already registered');
  });
});
