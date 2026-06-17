import type { FC } from 'react';
import type { SlideUnit } from '@nivara/contracts';
import { validateManifest } from './manifest';
import { registerTemplate, getTemplate } from './registry';
import { wrapWithTheme } from './theme';
import type { TemplateManifest } from './manifest';
import type { TemplateDefinition } from './registry';

export function loadTemplatePackage(
  manifest: TemplateManifest,
  component: FC<{ slides: SlideUnit[] }>,
): TemplateDefinition {
  const errors = validateManifest(manifest);
  if (errors.length > 0) {
    const details = errors.map((e) => `  ${e.field}: ${e.message}`).join('\n');
    throw new Error(`Template manifest validation failed:\n${details}`);
  }

  const wrapped = manifest.theme
    ? wrapWithTheme(component, manifest.theme, manifest.id)
    : component;

  registerTemplate({
    id: manifest.id,
    name: manifest.name,
    capabilities: manifest.capabilities,
    version: manifest.version,
    description: manifest.description,
    theme: manifest.theme,
    assets: manifest.assets,
    component: wrapped,
  });

  return getTemplate(manifest.id)!;
}
