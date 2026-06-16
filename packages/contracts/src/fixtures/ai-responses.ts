import type { DocumentIR } from '../types';

// --- Valid AI outputs ---

export const directValidResponse: DocumentIR = {
  title: 'Renewable Energy Trends',
  sections: [
    {
      heading: 'Solar Power',
      blocks: [
        {
          type: 'paragraph',
          text: 'Solar energy capacity has grown 25% year-over-year globally.',
        },
        {
          type: 'bullets',
          items: [
            'Cost per watt dropped by 90% since 2010',
            'Over 1 TW installed capacity worldwide',
            'Floating solar farms are emerging as a new frontier',
          ],
        },
      ],
    },
    {
      heading: 'Wind Energy',
      blocks: [
        {
          type: 'paragraph',
          text: 'Offshore wind is becoming increasingly cost-competitive with fossil fuels.',
        },
        {
          type: 'callout',
          text: 'Offshore wind capacity is expected to double by 2030.',
        },
      ],
    },
  ],
};

export const envelopeValidResponse: Record<string, unknown> = {
  document: {
    title: 'AI Safety Research Priorities',
    sections: [
      {
        heading: 'Alignment Problem',
        blocks: [
          {
            type: 'paragraph',
            text: 'Ensuring AI systems behave in accordance with human intent is a core challenge.',
          },
        ],
      },
    ],
  },
};

export const jsonStringValidResponse: string = JSON.stringify({
  title: 'Quantum Computing Overview',
  sections: [
    {
      heading: 'Current State',
      blocks: [
        {
          type: 'numbered_list',
          items: [
            'Over 1000 qubits achieved by leading systems',
            'Error correction remains the key bottleneck',
            'Hybrid quantum-classical algorithms show promise',
          ],
        },
      ],
    },
  ],
});

// --- Invalid AI outputs ---

export const nullResponse: null = null;

export const undefinedResponse: undefined = undefined;

export const nonObjectResponse: number = 42;

export const invalidJsonStringResponse: string = 'not valid json';

export const emptyJsonStringResponse: string = '';

export const missingTitleResponse: Record<string, unknown> = {
  title: '',
  sections: [
    {
      heading: 'Bad',
      blocks: [{ type: 'divider' }],
    },
  ],
};

export const layoutPollutionResponse: Record<string, unknown> = {
  title: 'Bad Deck',
  sections: [
    {
      heading: 'Visual Pollution',
      blocks: [
        {
          type: 'paragraph',
          text: 'This has layout info that should be rejected.',
          layout: 'two_column',
        },
      ],
    },
  ],
};

export const templatePollutionResponse: Record<string, unknown> = {
  title: 'Template Polluted',
  sections: [
    {
      heading: 'Wrong',
      blocks: [{ type: 'paragraph', text: 'Should reject.' }],
    },
  ],
  template: 'modern_theme',
};

export const positionPollutionResponse: Record<string, unknown> = {
  title: 'Positional',
  sections: [
    {
      heading: 'Bad',
      blocks: [
        {
          type: 'paragraph',
          text: 'Has position data.',
          x: 100,
          y: 200,
        },
      ],
    },
  ],
};

export const unknownBlockTypeResponse: Record<string, unknown> = {
  title: 'Unknown',
  sections: [
    {
      heading: 'Bad',
      blocks: [{ type: 'custom_graphic', value: 'foo' }],
    },
  ],
};

export const slideTypePollutionResponse: Record<string, unknown> = {
  title: 'Slide Typed',
  sections: [
    {
      heading: 'Wrong',
      blocks: [
        {
          type: 'paragraph',
          text: 'Has slideType.',
          slideType: 'problem_solution',
        },
      ],
    },
  ],
};

export const envelopeWithExtraKeysResponse: Record<string, unknown> = {
  document: {
    title: 'Clean Document',
    sections: [
      {
        heading: 'Section',
        blocks: [{ type: 'divider' }],
      },
    ],
  },
  template: 'modern',
  slideType: 'pitch',
};
