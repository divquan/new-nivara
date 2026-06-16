import type { DocumentIR } from '../types';

export const simpleDocument: DocumentIR = {
  title: 'Climate Change in Ghana',
  sections: [
    {
      heading: 'Overview',
      blocks: [
        {
          type: 'paragraph',
          text: 'Climate change is affecting rainfall patterns and agriculture in Ghana.',
        },
        {
          type: 'bullets',
          items: [
            'Temperature has risen by 1.0C since 1960',
            'Rainfall has decreased by 20% in the last 50 years',
            'Sea levels are rising along the coast',
          ],
        },
      ],
    },
    {
      heading: 'Key Impacts',
      blocks: [
        {
          type: 'paragraph',
          text: 'The agricultural sector employs 45% of the workforce and is highly vulnerable to climate variability.',
        },
        {
          type: 'callout',
          text: 'Smallholder farmers account for 80% of agricultural production.',
        },
        {
          type: 'numbered_list',
          items: [
            'Crop yield reduction of 15-25% by 2050',
            'Increased frequency of extreme weather events',
            'Water scarcity in northern regions',
          ],
        },
      ],
    },
  ],
};
