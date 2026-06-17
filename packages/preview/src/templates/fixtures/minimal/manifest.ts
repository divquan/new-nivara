import type { TemplateManifest } from '../../manifest';

export const manifest: TemplateManifest = {
  id: 'fixture.minimal',
  name: 'Minimal Fixture',
  version: '1.0.0',
  capabilities: {
    density: 'compact',
    maxBlocksPerSlide: 8,
    slideCapacity: 10,
    supportedBlockTypes: ['title', 'heading', 'paragraph', 'bullets'],
  },
};
