import type { DocumentIR } from '../../types';

export const goldenBusinessReport: DocumentIR = {
  title: 'Q4 2025 Performance Review',
  sections: [
    {
      heading: 'Revenue Highlights',
      blocks: [
        {
          type: 'paragraph',
          text: 'Q4 revenue reached $12.4M, exceeding projections by 8% and marking a 22% year-over-year increase. Growth was driven by strong enterprise sales and expansion into the APAC market.',
        },
        {
          type: 'callout',
          text: 'ARR crossed $45M for the first time in company history.',
        },
        {
          type: 'table',
          headers: ['Region', 'Q4 Revenue', 'YoY Growth', 'Target'],
          rows: [
            ['North America', '$6.8M', '+18%', '$6.2M'],
            ['EMEA', '$3.1M', '+25%', '$2.9M'],
            ['APAC', '$2.5M', '+34%', '$2.0M'],
          ],
        },
      ],
    },
    {
      heading: 'Customer Metrics',
      blocks: [
        {
          type: 'bullets',
          items: [
            'Net Revenue Retention: 118%, up from 112% in Q3',
            'New enterprise logos: 23, including 3 Fortune 500 companies',
            'Customer satisfaction score: 92 (industry avg: 84)',
            'Support ticket volume decreased 15% despite 20% user growth',
          ],
        },
        {
          type: 'chart',
          title: 'Quarterly Customer Growth',
          labels: ['Q1', 'Q2', 'Q3', 'Q4'],
          datasets: [{ label: 'Active Customers', values: [320, 370, 430, 510] }],
        },
      ],
    },
    {
      heading: 'Strategic Initiatives',
      blocks: [
        {
          type: 'numbered_list',
          items: [
            'AI-powered analytics module launched in October -- 40% adoption within 60 days',
            'Partner program expanded to 15 integrators across EMEA and APAC',
            'Platform migration to multi-region active-active architecture completed',
            'Security compliance achieved: SOC 2 Type II and ISO 27001 recertified',
          ],
        },
        {
          type: 'paragraph',
          text: 'The AI analytics module was the standout initiative, driving both upsell revenue and a measurable reduction in churn among customers who adopted it.',
        },
      ],
    },
    {
      heading: 'Outlook for Q1 2026',
      blocks: [
        {
          type: 'paragraph',
          text: 'We project continued momentum with a Q1 2026 revenue target of $13.2M. Key focus areas include expanding the APAC sales team, launching the self-serve tier, and deepening the enterprise partnership pipeline.',
        },
        {
          type: 'bullets',
          items: [
            'Hire 5 additional sales representatives for APAC region',
            'Launch self-serve SaaS product at $99/month',
            'Enterprise pipeline target: 30 active opportunities',
          ],
        },
      ],
    },
  ],
};
