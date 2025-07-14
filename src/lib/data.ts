import type { RemarkCategory } from './types';

export const remarkCategoriesMap: Record<RemarkCategory, string[]> = {
  'Planning / Prep': [
    'On-going Implementation ECC/CNC',
    'For Application',
    'Pending Approval',
    'For Funding',
    'Funding Released',
    'Pending DEDP',
  ],
  'Operational': [
    'Pending Mobilization',
    'Pending Operation',
    'Ongoing Operation',
    'Rejected',
    'Cancelled',
    'Idle',
    'Completed',
  ],
};
