import type { DocumentIR } from '../../types';

export const goldenResearchSummary: DocumentIR = {
  title: 'Advances in CRISPR Gene Editing: 2025 Review',
  sections: [
    {
      heading: 'Introduction',
      blocks: [
        {
          type: 'paragraph',
          text: 'CRISPR-Cas9 technology has transformed molecular biology since its first application in mammalian cells in 2013. This summary reviews key advances in 2025 across therapeutic applications, delivery mechanisms, and ethical frameworks.',
        },
        {
          type: 'bullets',
          items: [
            'Over 80 clinical trials are now active or completed globally',
            'First-ever in vivo CRISPR therapy received regulatory approval in Q2 2025',
            'Base editing and prime editing have expanded the therapeutic toolkit significantly',
          ],
        },
      ],
    },
    {
      heading: 'Therapeutic Breakthroughs',
      blocks: [
        {
          type: 'paragraph',
          text: 'The most significant milestone in 2025 was the approval of Casgevy2, an in vivo CRISPR therapy for transthyretin amyloidosis. Unlike ex vivo approaches, this therapy is administered directly to patients, editing target cells inside the body.',
        },
        {
          type: 'table',
          headers: ['Therapy', 'Target', 'Phase', 'Modality'],
          rows: [
            ['Casgevy2', 'TTR gene', 'Approved', 'In vivo'],
            ['EDIT-301', 'BCL11A', 'Phase 3', 'Ex vivo'],
            ['VERVE-201', 'PCSK9', 'Phase 2', 'In vivo'],
            ['BEAM-302', 'SerpinA1', 'Phase 1/2', 'Base editing'],
          ],
        },
        {
          type: 'callout',
          text: 'In vivo delivery remains the critical bottleneck. LNP and AAV vectors dominate but have tissue-specific limitations.',
        },
      ],
    },
    {
      heading: 'Delivery Innovations',
      blocks: [
        {
          type: 'numbered_list',
          items: [
            'Virus-like particles (VLPs) achieved 5x higher editing efficiency in liver tissue',
            'Engineered extracellular vesicles demonstrated neuron-specific delivery in preclinical models',
            'DNA origami nanorobots showed programmable release kinetics in proof-of-concept studies',
          ],
        },
        {
          type: 'chart',
          title: 'Delivery Method Efficiency Comparison',
          labels: ['AAV', 'LNP', 'VLP', 'Exosome', 'DNA Origami'],
          datasets: [{ label: 'Relative Editing Efficiency', values: [80, 65, 90, 45, 35] }],
        },
      ],
    },
    {
      heading: 'Ethical Considerations',
      blocks: [
        {
          type: 'paragraph',
          text: 'As CRISPR moves from lab to clinic, ethical frameworks must evolve. Somatic editing for therapeutic purposes is widely accepted, but germline editing remains controversial and is currently banned in 40+ countries.',
        },
        {
          type: 'quote',
          text: 'The question is no longer whether we can edit the human genome, but how we ensure these powerful tools are used equitably and responsibly.',
          attribution: 'Dr. Jennifer Doudna',
        },
        {
          type: 'bullets',
          items: [
            'Equitable access to therapies is a growing concern across low-resource settings',
            'Regulatory harmonization between FDA, EMA, and PMDA is progressing',
            'Public engagement and informed consent frameworks need standardization',
          ],
        },
      ],
    },
  ],
};
