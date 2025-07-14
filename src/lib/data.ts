import type { RemarkCategory } from './types';

export const remarkCategoriesMap: Record<RemarkCategory, string[]> = {
  'Planning / Prep': [
    'Pending DEDP',
    'pending approval of POW - DUPA',
    'For Application of ECC/CNC',
    'For Funding',
    'Ongoing procurement',
    'Not feasible',
    // Original values kept for compatibility, can be removed later
    'On-going Implementation ECC/CNC',
    'For Application',
    'Pending Approval',
    'Funding Released',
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
