export interface ProviderResponseFixture {
  id: string;
  description: string;
  raw: string;
  expectOk: boolean;
  expectedTitle?: string;
  errorHint?: string;
}

const school = {
  title: 'Photosynthesis: The Engine of Life',
  sections: [
    {
      heading: 'What Is Photosynthesis?',
      blocks: [
        { type: 'paragraph', text: 'Photosynthesis is the process by which plants, algae, and some bacteria convert light energy into chemical energy stored in glucose.' },
        { type: 'quote', text: 'Photosynthesis is the most important chemical process on Earth.', attribution: 'Biology Textbook' },
        { type: 'bullets', items: ['Occurs in chloroplasts containing chlorophyll', 'Requires sunlight, water, and carbon dioxide', 'Produces glucose and oxygen as byproducts'] },
      ],
    },
  ],
};

const business = {
  title: 'Q4 2025 Performance Review',
  sections: [
    {
      heading: 'Revenue Highlights',
      blocks: [
        { type: 'paragraph', text: 'Q4 revenue reached $12.4M, exceeding projections by 8%.' },
        { type: 'callout', text: 'ARR crossed $45M for the first time in company history.' },
        { type: 'table', headers: ['Region', 'Revenue'], rows: [['North America', '$6.8M'], ['EMEA', '$3.1M']] },
      ],
    },
  ],
};

const pitch = {
  title: 'NexusPay: Reimagining Cross-Border Payments',
  sections: [
    {
      heading: 'The Problem',
      blocks: [
        { type: 'paragraph', text: 'Cross-border payments remain slow, expensive, and opaque.' },
        { type: 'bullets', items: ['Global remittance fees average 6.3%', '3+ intermediary banks per transaction'] },
      ],
    },
  ],
};

export const providerResponseFixtures: ProviderResponseFixture[] = [
  {
    id: 'school-raw',
    description: 'Valid raw DocumentIR for school topic',
    raw: JSON.stringify(school),
    expectOk: true,
    expectedTitle: 'Photosynthesis: The Engine of Life',
  },
  {
    id: 'business-raw',
    description: 'Valid raw DocumentIR for business report',
    raw: JSON.stringify(business),
    expectOk: true,
    expectedTitle: 'Q4 2025 Performance Review',
  },
  {
    id: 'pitch-raw',
    description: 'Valid raw DocumentIR for pitch deck',
    raw: JSON.stringify(pitch),
    expectOk: true,
    expectedTitle: 'NexusPay: Reimagining Cross-Border Payments',
  },
  {
    id: 'envelope-format',
    description: 'Valid response wrapped in { document: ... } envelope',
    raw: JSON.stringify({ document: school }),
    expectOk: true,
    expectedTitle: 'Photosynthesis: The Engine of Life',
  },
  {
    id: 'malformed-json',
    description: 'Not valid JSON at all',
    raw: '{ title: unquoted }',
    expectOk: false,
    errorHint: 'not valid JSON',
  },
  {
    id: 'empty-string',
    description: 'Empty string response',
    raw: '',
    expectOk: false,
    errorHint: 'valid JSON',
  },
  {
    id: 'coordinate-x',
    description: 'Block-level x coordinate pollution',
    raw: JSON.stringify({
      title: 'Bad',
      sections: [{ heading: 'S', blocks: [{ type: 'paragraph', text: 'x', x: 100 }] }],
    }),
    expectOk: false,
    errorHint: 'x',
  },
  {
    id: 'coordinate-y',
    description: 'Block-level y coordinate pollution',
    raw: JSON.stringify({
      title: 'Bad',
      sections: [{ heading: 'S', blocks: [{ type: 'paragraph', text: 'y', y: 200 }] }],
    }),
    expectOk: false,
    errorHint: 'y',
  },
  {
    id: 'layout-block',
    description: 'Block-level layout pollution',
    raw: JSON.stringify({
      title: 'Bad',
      sections: [{ heading: 'S', blocks: [{ type: 'paragraph', text: 'x', layout: 'two_column' }] }],
    }),
    expectOk: false,
    errorHint: 'layout',
  },
  {
    id: 'layout-section',
    description: 'Section-level layout pollution',
    raw: JSON.stringify({
      title: 'Bad',
      sections: [{ heading: 'S', blocks: [{ type: 'divider' }], layout: 'hero' }],
    }),
    expectOk: false,
    errorHint: 'layout',
  },
  {
    id: 'template-document',
    description: 'Document-level template pollution',
    raw: JSON.stringify({
      title: 'Bad',
      sections: [{ heading: 'S', blocks: [{ type: 'divider' }] }],
      template: 'modern',
    }),
    expectOk: false,
    errorHint: 'template',
  },
  {
    id: 'template-section',
    description: 'Section-level template pollution',
    raw: JSON.stringify({
      title: 'Bad',
      sections: [{ heading: 'S', blocks: [{ type: 'divider' }], template: 'sales' }],
    }),
    expectOk: false,
    errorHint: 'template',
  },
  {
    id: 'slide-archetype-block',
    description: 'Block-level slideType pollution',
    raw: JSON.stringify({
      title: 'Bad',
      sections: [{ heading: 'S', blocks: [{ type: 'paragraph', text: 'x', slideType: 'problem' }] }],
    }),
    expectOk: false,
    errorHint: 'slideType',
  },
  {
    id: 'envelope-with-extra-keys',
    description: 'Envelope with extra keys at the AI boundary',
    raw: JSON.stringify({
      document: { title: 'Clean', sections: [{ heading: 'S', blocks: [{ type: 'divider' }] }] },
      template: 'modern',
    }),
    expectOk: false,
    errorHint: 'template',
  },
  {
    id: 'width-coordinate',
    description: 'Block-level width pollution',
    raw: JSON.stringify({
      title: 'Bad',
      sections: [{ heading: 'S', blocks: [{ type: 'paragraph', text: 'x', width: 400 }] }],
    }),
    expectOk: false,
    errorHint: 'width',
  },
  {
    id: 'height-coordinate',
    description: 'Block-level height pollution',
    raw: JSON.stringify({
      title: 'Bad',
      sections: [{ heading: 'S', blocks: [{ type: 'paragraph', text: 'x', height: 300 }] }],
    }),
    expectOk: false,
    errorHint: 'height',
  },
];
