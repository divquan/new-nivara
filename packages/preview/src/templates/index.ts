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
export { ReferenceTemplate } from './ReferenceTemplate';
export { CompactTemplate } from './CompactTemplate';
