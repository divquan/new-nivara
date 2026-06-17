import type { FC } from 'react';
import type { SlideUnit } from '@nivara/contracts';
import { validateManifest } from './manifest';
import { registerTemplate, getTemplate } from './registry';
import { wrapWithTheme } from './theme';
import type { TemplateManifest, ValidationError } from './manifest';
import type { TemplateDefinition } from './registry';

export interface TemplatePackage {
  manifest: TemplateManifest;
  component: FC<{ slides: SlideUnit[] }>;
}

export type TemplateLoadError =
  | { code: 'INVALID_MANIFEST'; errors: ValidationError[] }
  | { code: 'DUPLICATE_TEMPLATE_ID'; id: string };

export type LoadTemplateResult =
  | { ok: true; template: TemplateDefinition }
  | { ok: false; error: TemplateLoadError };

function clone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value));
}

function buildTemplateDef(
  manifest: TemplateManifest,
  component: FC<{ slides: SlideUnit[] }>,
): TemplateDefinition {
  const theme = manifest.theme ? clone(manifest.theme) : undefined;
  const assets = manifest.assets ? clone(manifest.assets) : undefined;
  const capabilities = clone(manifest.capabilities);

  const wrapped = theme
    ? wrapWithTheme(component, theme, manifest.id)
    : component;

  return {
    id: manifest.id,
    name: manifest.name,
    capabilities,
    version: manifest.version,
    description: manifest.description,
    theme,
    assets,
    component: wrapped,
  };
}

export function loadTemplatePackageResult(pkg: TemplatePackage): LoadTemplateResult {
  const errors = validateManifest(pkg.manifest);
  if (errors.length > 0) {
    return { ok: false, error: { code: 'INVALID_MANIFEST', errors } };
  }

  const def = buildTemplateDef(pkg.manifest, pkg.component);

  try {
    registerTemplate(def);
  } catch (e) {
    if (e instanceof Error && e.message.includes('already registered')) {
      return { ok: false, error: { code: 'DUPLICATE_TEMPLATE_ID', id: pkg.manifest.id } };
    }
    throw e;
  }

  return { ok: true, template: getTemplate(pkg.manifest.id)! };
}

function throwFromResult(result: LoadTemplateResult): TemplateDefinition {
  if (result.ok) return result.template;
  if (result.error.code === 'INVALID_MANIFEST') {
    const details = result.error.errors.map((e) => `  ${e.field}: ${e.message}`).join('\n');
    throw new Error(`Template manifest validation failed:\n${details}`);
  }
  throw new Error(
    `Template "${result.error.id}" is already registered. Use a different id or remove the existing one first.`
  );
}

export function loadTemplatePackageFromObject(pkg: TemplatePackage): TemplateDefinition {
  return throwFromResult(loadTemplatePackageResult(pkg));
}

export function loadTemplatePackage(
  manifest: TemplateManifest,
  component: FC<{ slides: SlideUnit[] }>,
): TemplateDefinition {
  return throwFromResult(loadTemplatePackageResult({ manifest, component }));
}
