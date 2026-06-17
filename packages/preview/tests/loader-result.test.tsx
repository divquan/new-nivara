import { describe, it, expect, beforeAll } from 'vitest';
import type { SlideUnit } from '@nivara/contracts';
import {
  loadTemplatePackageResult,
  loadTemplatePackage,
  loadTemplatePackageFromObject,
  getTemplate,
} from '../src/templates/index';
import type { TemplatePackage, LoadTemplateResult } from '../src/templates/index';

// --- valid package ---

describe('loadTemplatePackageResult - valid package', () => {
  const pkg: TemplatePackage = {
    manifest: {
      id: 'result.valid',
      name: 'Result Valid',
      version: '1.0.0',
      capabilities: { density: 'compact' },
    },
    component: ({ slides }: { slides: SlideUnit[] }) => <span>{slides.length}</span>,
  };

  let result: LoadTemplateResult;

  beforeAll(() => {
    result = loadTemplatePackageResult(pkg);
  });

  it('returns ok: true', () => {
    expect(result.ok).toBe(true);
  });

  it('returns registered template on success', () => {
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.template.id).toBe('result.valid');
    expect(result.template.name).toBe('Result Valid');
  });

  it('template is available via getTemplate', () => {
    expect(getTemplate('result.valid')).toBeDefined();
  });
});

// --- invalid manifest ---

describe('loadTemplatePackageResult - invalid manifest', () => {
  it('returns INVALID_MANIFEST for bad id', () => {
    const pkg: TemplatePackage = {
      manifest: {
        id: '',
        name: 'Bad',
        version: '1.0.0',
        capabilities: { density: 'compact' },
      },
      component: () => <span />,
    };
    const result = loadTemplatePackageResult(pkg);
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error.code).toBe('INVALID_MANIFEST');
    expect(result.error.errors.length).toBeGreaterThan(0);
    expect(result.error.errors.some((e) => e.field === 'id')).toBe(true);
  });

  it('returns INVALID_MANIFEST with all validation errors', () => {
    const pkg: TemplatePackage = {
      manifest: {
        id: '',
        name: '',
        version: 'bad',
        capabilities: { density: 'ultra' as any },
      },
      component: () => <span />,
    };
    const result = loadTemplatePackageResult(pkg);
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error.code).toBe('INVALID_MANIFEST');
    expect(result.error.errors.length).toBeGreaterThanOrEqual(3);
  });

  it('registry is not mutated on invalid manifest', () => {
    const id = 'result.notregistered';
    expect(getTemplate(id)).toBeUndefined();

    const pkg: TemplatePackage = {
      manifest: {
        id,
        name: 'Should Not Register',
        version: 'not-semver',
        capabilities: { density: 'compact' },
      },
      component: () => <span />,
    };
    const result = loadTemplatePackageResult(pkg);
    expect(result.ok).toBe(false);
    expect(getTemplate(id)).toBeUndefined();
  });
});

// --- duplicate id ---

describe('loadTemplatePackageResult - duplicate id', () => {
  beforeAll(() => {
    // First registration succeeds
    const pkg: TemplatePackage = {
      manifest: {
        id: 'result.dup',
        name: 'Dup Test',
        version: '1.0.0',
        capabilities: { density: 'compact' },
      },
      component: () => <span />,
    };
    loadTemplatePackageResult(pkg);
  });

  it('returns DUPLICATE_TEMPLATE_ID for repeated registration', () => {
    const pkg: TemplatePackage = {
      manifest: {
        id: 'result.dup',
        name: 'Dup Test Again',
        version: '2.0.0',
        capabilities: { density: 'spacious' },
      },
      component: () => <div />,
    };
    const result = loadTemplatePackageResult(pkg);
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error.code).toBe('DUPLICATE_TEMPLATE_ID');
    expect(result.error.id).toBe('result.dup');
  });

  it('does not replace the existing registration on duplicate', () => {
    const def = getTemplate('result.dup');
    expect(def).toBeDefined();
    expect(def!.name).toBe('Dup Test');
    expect(def!.version).toBe('1.0.0');
  });
});

// --- throwing API still works ---

describe('throwing API compatibility', () => {
  it('loadTemplatePackage throws on invalid manifest', () => {
    const manifest = {
      id: '',
      name: '',
      version: 'bad',
      capabilities: { density: 'compact' as const },
    };
    expect(() => loadTemplatePackage(manifest as any, () => <span />)).toThrow(
      'Template manifest validation failed'
    );
  });

  it('loadTemplatePackageFromObject throws on invalid manifest', () => {
    const pkg: TemplatePackage = {
      manifest: {
        id: '',
        name: '',
        version: 'bad',
        capabilities: { density: 'compact' },
      },
      component: () => <span />,
    };
    expect(() => loadTemplatePackageFromObject(pkg)).toThrow(
      'Template manifest validation failed'
    );
  });

  it('loadTemplatePackage throws on duplicate registration', () => {
    const manifest = {
      id: 'result.throwdup',
      name: 'Throw Dup',
      version: '1.0.0',
      capabilities: { density: 'compact' as const },
    };
    const component = () => <span />;
    loadTemplatePackage(manifest as any, component);
    expect(() => loadTemplatePackage(manifest as any, component)).toThrow(
      'already registered'
    );
  });

  it('loadTemplatePackageFromObject throws on duplicate registration', () => {
    const pkg: TemplatePackage = {
      manifest: {
        id: 'result.throwdupobj',
        name: 'Throw Dup Obj',
        version: '1.0.0',
        capabilities: { density: 'compact' },
      },
      component: () => <span />,
    };
    loadTemplatePackageFromObject(pkg);
    expect(() => loadTemplatePackageFromObject(pkg)).toThrow('already registered');
  });
});
