import type { DocumentIR } from '../../types';

export const goldenPitchContent: DocumentIR = {
  title: 'NexusPay: Reimagining Cross-Border Payments',
  sections: [
    {
      heading: 'The Problem',
      blocks: [
        {
          type: 'paragraph',
          text: 'Cross-border payments remain slow, expensive, and opaque. Businesses lose $120B annually to hidden fees and unfavorable exchange rates. The average B2B cross-border transaction takes 3-5 business days to settle.',
        },
        {
          type: 'bullets',
          items: [
            'Global remittance fees average 6.3% of transaction value',
            'Traditional banking corridors require 3+ intermediary banks per transaction',
            'Real-time tracking is virtually nonexistent in legacy systems',
          ],
        },
      ],
    },
    {
      heading: 'Our Solution',
      blocks: [
        {
          type: 'paragraph',
          text: 'NexusPay is a real-time cross-border payment platform that settles transactions in seconds at a fraction of traditional costs. We aggregate liquidity across multiple corridors and use stablecoin rails for instant settlement.',
        },
        {
          type: 'table',
          headers: ['Metric', 'Traditional', 'NexusPay'],
          rows: [
            ['Settlement time', '3-5 days', '30 seconds'],
            ['Cost per transaction', '$25-$50', '$1.50'],
            ['Transparency', 'Opaque fees', 'Full upfront pricing'],
            ['Coverage', '80+ currencies', '120+ currencies'],
          ],
        },
        {
          type: 'callout',
          text: 'Already processing $2M in monthly volume across 20 corridors with 99.99% uptime.',
        },
      ],
    },
    {
      heading: 'Market Opportunity',
      blocks: [
        {
          type: 'paragraph',
          text: 'The cross-border payment market is projected to reach $250T in transaction volume by 2028. Current fintech penetration is under 15%, leaving massive room for disruption.',
        },
        {
          type: 'bullets',
          items: [
            'Total addressable market: $190T in B2B cross-border flows',
          ],
        },
      ],
    },
    {
      heading: 'Traction and Roadmap',
      blocks: [
        {
          type: 'numbered_list',
          items: [
            'Launched MVP in Q3 2025 with 5 corridors',
            'Grown to 45 business customers processing $2M monthly volume',
            'Secured strategic partnership with GlobalBank for APAC expansion',
            'Q2 2026 target: 50 corridors and $20M monthly volume',
          ],
        },
        {
          type: 'chart',
          title: 'Monthly Processing Volume',
          labels: ['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
          datasets: [{ label: 'Volume ($M)', values: [0.2, 0.5, 0.9, 1.3, 1.7, 2.0] }],
        },
      ],
    },
    {
      heading: 'Why Now',
      blocks: [
        {
          type: 'paragraph',
          text: 'Regulatory tailwinds (instant payment mandates in 12+ countries), maturing stablecoin infrastructure, and enterprise demand for real-time treasury operations have created a once-in-a-decade window. NexusPay is positioned to be the leading infrastructure layer.',
        },
        {
          type: 'quote',
          text: 'NexusPay is solving one of the last remaining friction points in global commerce.',
          attribution: 'Lead Investor',
        },
      ],
    },
  ],
};
