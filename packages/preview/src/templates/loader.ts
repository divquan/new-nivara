import type { FC } from 'react';
import type { SlideUnit } from '@nivara/contracts';
import { validateManifest } from './manifest';
import { registerTemplate, getTemplate } from './registry';
import { wrapWithTheme } from './theme';
import type { TemplateManifest } from './manifest';
import type { TemplateDefinition } from './registry';

export interface TemplatePackage {
  manifest: TemplateManifest;
  component: FC<{ slides: SlideUnit[] }>;
}

function clone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value));
}

export function loadTemplatePackageFromObject(pkg: TemplatePackage): TemplateDefinition {
  return loadTemplatePackage(pkg.manifest, pkg.component);
}

export function loadTemplatePackage(
  manifest: TemplateManifest,
  component: FC<{ slides: SlideUnit[] }>,
): TemplateDefinition {
  const errors = validateManifest(manifest);
  if (errors.length > 0) {
    const details = errors.map((e) => `  ${e.field}: ${e.message}`).join('\n');
    throw new Error(`Template manifest validation failed:\n${details}`);
  }

  const theme = manifest.theme ? clone(manifest.theme) : undefined;
  const assets = manifest.assets ? clone(manifest.assets) : undefined;
  const capabilities = clone(manifest.capabilities);

  const wrapped = theme
    ? wrapWithTheme(component, theme, manifest.id)
    : component;

  registerTemplate({
    id: manifest.id,
    name: manifest.name,
    capabilities,
    version: manifest.version,
    description: manifest.description,
    theme,
    assets,
    component: wrapped,
  });

  return getTemplate(manifest.id)!;
}
