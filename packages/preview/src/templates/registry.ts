import type { SlideUnit, TemplateCapabilities } from '@nivara/contracts';
import type { FC } from 'react';

export interface TemplateDefinition {
  id: string;
  name: string;
  capabilities?: TemplateCapabilities;
  component: FC<{ slides: SlideUnit[] }>;
}

const registry = new Map<string, TemplateDefinition>();

export function registerTemplate(template: TemplateDefinition): void {
  if (registry.has(template.id)) {
    throw new Error(
      `Template "${template.id}" is already registered. ` +
        'Use a different id or remove the existing one first.'
    );
  }
  registry.set(template.id, template);
}

export function getTemplate(id: string): TemplateDefinition | undefined {
  return registry.get(id);
}

export function listTemplates(): TemplateDefinition[] {
  return Array.from(registry.values());
}

export function getTemplateNames(): { id: string; name: string }[] {
  return Array.from(registry.values()).map((t) => ({ id: t.id, name: t.name }));
}
