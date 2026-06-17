import { registerTemplate } from './registry';
import { ReferenceTemplate } from './ReferenceTemplate';
import { CompactTemplate } from './CompactTemplate';

registerTemplate({
  id: 'reference',
  name: 'Reference',
  capabilities: {
    density: 'spacious',
    slideCapacity: 12,
    supportedBlockTypes: [
      'title', 'heading', 'paragraph', 'bullets', 'numbered_list',
      'quote', 'image', 'table', 'chart', 'callout', 'divider',
    ],
  },
  component: ReferenceTemplate,
});

registerTemplate({
  id: 'compact',
  name: 'Compact',
  capabilities: {
    density: 'compact',
    slideCapacity: 20,
    supportedBlockTypes: [
      'title', 'heading', 'paragraph', 'bullets', 'numbered_list',
      'quote', 'image', 'table', 'chart', 'callout', 'divider',
    ],
  },
  component: CompactTemplate,
});

export { getTemplate, listTemplates, getTemplateNames, registerTemplate } from './registry';
export type { TemplateDefinition } from './registry';
export { validateManifest } from './manifest';
export { loadTemplatePackage, loadTemplatePackageFromObject, loadTemplatePackageResult } from './loader';
export type { TemplatePackage, TemplateLoadError, LoadTemplateResult } from './loader';
export { themeToCssVariables, ThemeProvider, wrapWithTheme } from './theme';
export { resolveAssetRefs, getTemplateAsset, getTemplateAssetsByType } from './assets';
export type { AssetMap } from './assets';
export type { TemplateManifest, ManifestCapabilities, ThemeTokens, AssetType, AssetReference, ValidationError } from './manifest';
export { ReferenceTemplate } from './ReferenceTemplate';
export { CompactTemplate } from './CompactTemplate';
