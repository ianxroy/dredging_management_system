import type { User, Project, RemarkCategory } from './types';

export const users: User[] = [
  // Mock data removed. In a real app, this would be fetched from a database.
];

export const projects: Project[] = [
  // Mock data removed. In a real app, this would be fetched from a database.
];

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
