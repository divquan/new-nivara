import type { DocumentIR } from '../../types';

export const goldenMixedMedia: DocumentIR = {
  title: 'Mars Colony: 2050 Mission Architecture',
  sections: [
    {
      heading: 'Mission Overview',
      blocks: [
        {
          type: 'paragraph',
          text: 'The Mars Colony 2050 mission represents humanity\'s first permanent settlement beyond Earth. This document outlines the habitat architecture, life support systems, transportation logistics, and initial science agenda for a 50-person self-sustaining colony.',
        },
        {
          type: 'image',
          src: 'assets/mars_habitat_concept.png',
          alt: 'Rendering of the proposed Mars habitat showing pressurized domes connected by tunnels on a Martian landscape',
        },
        {
          type: 'bullets',
          items: [
            'Launch window: September 2049 (transit time: 6 months)',
            'Initial crew: 50 specialists (scientists, engineers, medical, agriculture)',
            'Mission duration: Permanent settlement with 2-year crew rotation',
            'Estimated cost: $500B over 15-year program lifecycle',
          ],
        },
      ],
    },
    {
      heading: 'Habitat Architecture',
      blocks: [
        {
          type: 'paragraph',
          text: 'The primary habitat consists of six interconnected pressurized domes, each serving a dedicated function. Structures are built using in-situ regolith 3D printing, reducing Earth-supplied mass by 60%.',
        },
        {
          type: 'table',
          headers: ['Dome', 'Diameter', 'Function', 'Capacity'],
          rows: [
            ['A', '50m', 'Residential', '20 crew'],
            ['B', '40m', 'Hydroponics / Food', '5 crew'],
            ['C', '35m', 'Research labs', '10 crew'],
            ['D', '30m', 'Medical / Recreation', '5 crew'],
            ['E', '25m', 'Power / Life support', '5 crew'],
            ['F', '20m', 'Warehouse / Workshop', '5 crew'],
          ],
        },
        {
          type: 'callout',
          text: 'Regolith 3D printing is the critical path item. A pre-deployment mission will deliver 3 autonomous printing units in 2047.',
        },
      ],
    },
    {
      heading: 'Power and Life Support',
      blocks: [
        {
          type: 'chart',
          title: 'Projected Daily Energy Budget (MWh)',
          labels: ['Life Support', 'Hydroponics', 'Research', 'Habitation', 'Comms'],
          datasets: [
            { label: 'Baseline Load', values: [12, 8, 5, 4, 2] },
            { label: 'Peak Load', values: [15, 10, 8, 6, 3] },
          ],
        },
        {
          type: 'paragraph',
          text: 'Primary power comes from a 100 MW fission reactor supplemented by 20 MW of solar arrays. Life support uses a closed-loop ECLSS system with 95% water and 99% oxygen recovery rates.',
        },
        {
          type: 'numbered_list',
          items: [
            'Fission reactor: Kilopower-derived, 10-year fuel cycle, 100 MW output',
          ],
        },
      ],
    },
    {
      heading: 'Science Agenda',
      blocks: [
        {
          type: 'bullets',
          items: [
            'Geological survey of polar ice caps and volcanic regions',
            'Subsurface water extraction and ISRU propellant production',
            'Long-duration low-gravity human physiology studies',
            'Astrobiology search for extant or extinct Martian life',
            'Atmospheric processing for oxygen and feedstock production',
          ],
        },
        {
          type: 'quote',
          text: 'We are not going to Mars to visit. We are going to Mars to build a second branch of human civilization.',
          attribution: 'Mission Commander Statement',
        },
        {
          type: 'divider',
        },
        {
          type: 'paragraph',
          text: 'The science return from a permanent Mars colony will surpass all previous robotic missions combined within the first five years of operation.',
        },
      ],
    },
  ],
};
