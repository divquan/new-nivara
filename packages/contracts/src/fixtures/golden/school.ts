import type { DocumentIR } from '../../types';

export const goldenSchoolTopic: DocumentIR = {
  title: 'Photosynthesis: The Engine of Life',
  sections: [
    {
      heading: 'What Is Photosynthesis?',
      blocks: [
        {
          type: 'paragraph',
          text: 'Photosynthesis is the process by which plants, algae, and some bacteria convert light energy into chemical energy stored in glucose.',
        },
        {
          type: 'quote',
          text: 'Photosynthesis is the most important chemical process on Earth, producing the oxygen we breathe and the food we eat.',
          attribution: 'Biology Textbook',
        },
        {
          type: 'bullets',
          items: [
            'Occurs in chloroplasts containing chlorophyll',
            'Requires sunlight, water, and carbon dioxide',
            'Produces glucose and oxygen as byproducts',
          ],
        },
      ],
    },
    {
      heading: 'The Chemical Equation',
      blocks: [
        {
          type: 'callout',
          text: '6CO2 + 6H2O + light energy -> C6H12O6 + 6O2',
        },
        {
          type: 'paragraph',
          text: 'Carbon dioxide and water, in the presence of sunlight and chlorophyll, produce glucose and oxygen. This simple equation represents one of the most complex and essential biochemical pathways on Earth.',
        },
        {
          type: 'numbered_list',
          items: [
            'Light-dependent reactions capture solar energy',
            'ATP and NADPH are produced in the thylakoid membranes',
            'The Calvin cycle fixes carbon into glucose molecules',
          ],
        },
      ],
    },
    {
      heading: 'Why It Matters',
      blocks: [
        {
          type: 'paragraph',
          text: 'Without photosynthesis, Earth would have no atmospheric oxygen and no foundation for the food chain. Every breath we take and every meal we eat depends on this ancient process.',
        },
        {
          type: 'bullets',
          items: [
            'Produces 100% of the oxygen in Earth\'s atmosphere',
            'Removes 200 billion tons of CO2 annually',
            'Forms the base of nearly every ecosystem on Earth',
          ],
        },
        {
          type: 'divider',
        },
        {
          type: 'paragraph',
          text: 'Understanding photosynthesis is key to addressing climate change, food security, and renewable energy challenges.',
        },
      ],
    },
  ],
};
