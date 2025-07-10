import type { User, Project, RemarkCategory } from './types';

export const users: User[] = [
  {
    id: 'user-admin-01',
    name: 'Admin User',
    email: 'admin@dpwh.gov.ph',
    role: 'Admin',
    avatar: 'https://placehold.co/100x100.png',
  },
  {
    id: 'user-facilitator-01',
    name: 'Juan Dela Cruz',
    email: 'juan.delacruz@dpwh.gov.ph',
    role: 'Facilitator',
    avatar: 'https://placehold.co/100x100.png',
  },
  {
    id: 'user-facilitator-02',
    name: 'Maria Clara',
    email: 'maria.clara@dpwh.gov.ph',
    role: 'Facilitator',
    avatar: 'https://placehold.co/100x100.png',
  },
];

export const projects: Project[] = [
  {
    id: 'proj-001',
    name: 'Bicol River Dredging Phase 1',
    location: 'Naga City, Camarines Sur',
    targetVolume: 50000,
    startDate: '2024-05-15',
    durationDays: 120,
    equipment: ['Cutter Suction Dredger "Bicol Pride"'],
    facilitatorId: 'user-facilitator-01',
    adminNotes: ['Monitor progress closely due to upcoming typhoon season.'],
    progressUpdates: [
      {
        id: 'update-001-01',
        date: '2024-06-01',
        volume: 2500,
        remarkCategory: 'Operational',
        remarkSubCategory: 'Ongoing Operation',
        notes: 'Initial operations successful. Equipment performing as expected.',
        coordinates: '13.6215, 123.1843',
        authorId: 'user-facilitator-01',
      },
    ],
    documents: [{ name: 'ECC-CO-R5-2024-0123.pdf', url: '#' }],
  },
  {
    id: 'proj-002',
    name: 'Sorsogon Bay Channel Deepening',
    location: 'Sorsogon City, Sorsogon',
    targetVolume: 75000,
    startDate: '2024-07-01',
    durationDays: 180,
    equipment: ['Trailing Suction Hopper Dredger'],
    facilitatorId: 'user-facilitator-01',
    adminNotes: [],
    progressUpdates: [
       {
        id: 'update-002-01',
        date: '2024-06-01',
        volume: 0,
        remarkCategory: 'Operational',
        remarkSubCategory: 'Pending Mobilization',
        notes: 'Awaiting arrival of primary dredging vessel. All permits secured.',
        coordinates: '12.9697, 124.0053',
        authorId: 'user-facilitator-01',
      },
    ],
    documents: [{ name: 'DEDP_Sorsogon_Bay.pdf', url: '#' }],
  },
  {
    id: 'proj-003',
    name: 'Masbate Port Improvement',
    location: 'Masbate City, Masbate',
    targetVolume: 30000,
    startDate: '2024-08-20',
    durationDays: 90,
    equipment: ['Grab Dredger'],
    facilitatorId: 'user-facilitator-02',
    adminNotes: ['Coordinate with PPA for scheduling.'],
    progressUpdates: [
      {
        id: 'update-003-01',
        date: '2024-06-01',
        volume: 0,
        remarkCategory: 'Planning / Prep',
        remarkSubCategory: 'For Funding',
        notes: 'Budget allocation pending approval from central office.',
        coordinates: '12.3711, 123.6236',
        authorId: 'user-facilitator-02',
      }
    ],
    documents: [],
  },
  {
    id: 'proj-004',
    name: 'Catanduanes River Mouth Maintenance',
    location: 'Virac, Catanduanes',
    targetVolume: 20000,
    startDate: '2023-11-10',
    durationDays: 60,
    equipment: ['Amphibious Dredger'],
    facilitatorId: 'user-facilitator-02',
    adminNotes: [],
    progressUpdates: [
       {
        id: 'update-004-01',
        date: '2024-01-15',
        volume: 20000,
        remarkCategory: 'Operational',
        remarkSubCategory: 'Completed',
        notes: 'Project completed ahead of schedule. Final documentation submitted.',
        coordinates: '13.5856, 124.2355',
        authorId: 'user-facilitator-02',
      }
    ],
    documents: [{ name: 'Completion_Report.pdf', url: '#' }],
  },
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

export const carouselItems = [
  {
    src: 'https://placehold.co/1200x800.png',
    alt: 'Dredging project in action',
    'data-ai-hint': 'dredging ship',
    title: 'Modernizing Waterways',
    description: 'Our commitment to improving river channels and coastal areas.',
  },
  {
    src: 'https://placehold.co/1200x800.png',
    alt: 'DPWH team during a planning session',
    'data-ai-hint': 'engineering planning',
    title: 'Precision in Planning',
    description: 'Meticulous planning for efficient and effective project execution.',
  },
  {
    src: 'https://placehold.co/1200x800.png',
    alt: 'Completed riverway after dredging',
    'data-ai-hint': 'clean river',
    title: 'Sustainable Outcomes',
    description: 'Ensuring long-term benefits for communities and the environment.',
  },
   {
    src: 'https://placehold.co/1200x800.png',
    alt: 'DPWH team during a planning session',
    'data-ai-hint': 'government building',
    title: 'Public Transparency',
    description: 'Tracking progress for all stakeholders.',
  },
   {
    src: 'https://placehold.co/1200x800.png',
    alt: 'DPWH team during a planning session',
    'data-ai-hint': 'coastal sunset',
    title: 'Protecting Our Coasts',
    description: 'Proactive measures for a resilient future.',
  },
];
