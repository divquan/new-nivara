import type { DocumentIR } from '../types';

export const mixedContentDocument: DocumentIR = {
  title: 'The Future of Urban Mobility',
  sections: [
    {
      heading: 'Current State',
      blocks: [
        {
          type: 'paragraph',
          text: 'Urban transportation is at a critical inflection point. Cities worldwide face congestion, pollution, and accessibility challenges that demand systemic change rather than incremental improvements.',
        },
        {
          type: 'quote',
          text: 'The future of mobility is not about moving cars faster. It is about moving people better.',
          attribution: 'Janette Sadik-Khan, former NYC Transportation Commissioner',
        },
        {
          type: 'table',
          headers: ['Metric', '2015', '2020', '2025'],
          rows: [
            ['Avg commute time (min)', '42', '48', '52'],
            ['EV market share (%)', '1.2', '4.6', '18.3'],
            ['Micromobility trips (B)', '0.1', '2.3', '7.8'],
            ['Public transit ridership (B)', '56', '38', '45'],
          ],
        },
      ],
    },
    {
      heading: 'Emerging Solutions',
      blocks: [
        {
          type: 'callout',
          text: 'Micromobility has grown faster than any transportation mode in history.',
        },
        {
          type: 'numbered_list',
          items: [
            'Electric scooters and bikes reduce short-trip car usage by 34%',
            'Autonomous shuttle deployments are active in 47 cities globally',
            'Mobility-as-a-Service platforms integrate public and private options',
            'Urban air mobility prototypes completed 12,000+ test flights',
          ],
        },
        {
          type: 'chart',
          title: 'Projected Modal Split by 2035',
          labels: ['Private Car', 'Public Transit', 'Micromobility', 'Autonomous', 'Other'],
          datasets: [
            { label: 'Current Split (%)', values: [45, 30, 5, 0, 20] },
            { label: 'Projected Split (%)', values: [25, 35, 20, 12, 8] },
          ],
        },
      ],
    },
    {
      heading: 'Policy Recommendations',
      blocks: [
        {
          type: 'bullets',
          items: [
            'Implement congestion pricing in urban cores by 2028',
            'Mandate EV-only zones in city centers by 2030',
            'Invest 15% of transportation budgets in micromobility infrastructure',
            'Adopt unified digital ticketing across all modes within 3 years',
            'Establish regulatory sandboxes for autonomous vehicle testing',
          ],
        },
        {
          type: 'divider',
        },
        {
          type: 'paragraph',
          text: 'Cities that act decisively on these recommendations will see a 40% reduction in emissions, 25% improvement in commute times, and significant gains in quality of life for residents.',
        },
      ],
    },
  ],
};
