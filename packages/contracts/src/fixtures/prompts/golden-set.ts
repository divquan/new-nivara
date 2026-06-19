import type { DocumentIR } from '../../types';
import {
  goldenSchoolTopic,
  goldenBusinessReport,
  goldenPitchContent,
  goldenResearchSummary,
  goldenMixedMedia,
} from '../golden';

export interface GoldenPromptFixture {
  id: string;
  prompt: string;
  response: DocumentIR;
}

export const goldenPromptFixtures: GoldenPromptFixture[] = [
  {
    id: 'school',
    prompt: 'Create a presentation about photosynthesis for a high school biology class',
    response: goldenSchoolTopic,
  },
  {
    id: 'business',
    prompt: 'Create a quarterly business review presentation for Q4 2025',
    response: goldenBusinessReport,
  },
  {
    id: 'pitch',
    prompt: 'Create a pitch deck for a cross-border payment startup called NexusPay',
    response: goldenPitchContent,
  },
  {
    id: 'research',
    prompt: 'Create a presentation summarizing recent advances in CRISPR gene editing',
    response: goldenResearchSummary,
  },
  {
    id: 'mixed-media',
    prompt: 'Create a presentation about a Mars colony mission architecture with images, tables, charts, and quotes',
    response: goldenMixedMedia,
  },
];
