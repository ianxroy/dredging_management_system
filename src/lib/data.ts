import type { RemarkCategory } from './types';

export const remarkCategoriesMap: Record<RemarkCategory, string[]> = {
  'Planning / Prep': [
    'Pending DEDP',
    'pending approval of POW - DUPA',
    'For Application of ECC/CNC',
    'For Funding',
    'Ongoing procurement',
    'Not feasible',
  ],
  'Operational': [
    'Pending Mobilization',
    'Pending Operation',
    'Ongoing Operation',
    'Cancelled',
    'Idle',
    'Completed',
  ],
};
