import type { User, Project, RemarkCategory } from './types';

export const users: User[] = [
    {
        id: 'user-admin-01',
        name: 'Admin User',
        email: 'admin@dpwh.gov.ph',
        role: 'Admin',
        avatar: 'https://ui-avatars.com/api/?name=Admin+User&background=3399CC&color=fff'
    },
    {
        id: 'user-facilitator-01',
        name: 'Juan Dela Cruz',
        email: 'juan.delacruz@dpwh.gov.ph',
        role: 'Facilitator',
        avatar: 'https://ui-avatars.com/api/?name=Juan+Dela+Cruz&background=3399CC&color=fff'
    },
     {
        id: 'user-facilitator-02',
        name: 'Maria Clara',
        email: 'maria.clara@dpwh.gov.ph',
        role: 'Facilitator',
        avatar: 'https://ui-avatars.com/api/?name=Maria+Clara&background=3399CC&color=fff'
    }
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

export const projectRequests = [
    {
        id: 'req-001',
        riverName: 'Bicol River',
        location: 'Naga City, Camarines Sur',
        requestDate: '2024-07-28',
        status: 'Pending',
        letterUrl: '#',
        picturesUrl: ['#', '#']
    }
]

