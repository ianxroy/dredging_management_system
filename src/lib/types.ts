export type UserRole = 'Admin' | 'Facilitator';

export type User = {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar: string;
};

export type RemarkCategory = 'Planning / Prep' | 'Operational';

export type RemarkSubCategory =
  // Planning / Prep
  | 'On-going Implementation ECC/CNC'
  | 'For Application'
  | 'Pending Approval'
  | 'For Funding'
  | 'Funding Released'
  | 'Pending DEDP'
  // Operational
  | 'Pending Mobilization'
  | 'Pending Operation'
  | 'Ongoing Operation'
  | 'Rejected'
  | 'Cancelled'
  | 'Idle'
  | 'Completed';

export type ProgressUpdate = {
  id: string;
  date: string;
  volume: number;
  remarkCategory: RemarkCategory;
  remarkSubCategory: RemarkSubCategory;
  notes: string;
  coordinates: string;
  authorId: string;
};

export type Project = {
  id: string;
  name: string;
  location: string;
  targetVolume: number;
  startDate: string;
  durationDays: number;
  equipment: string[];
  facilitatorId: string;
  adminNotes: string[];
  progressUpdates: ProgressUpdate[];
  documents: { name: string; url: string }[];
};

export type CarouselItem = {
  id?: string;
  src: string;
  alt: string;
  'data-ai-hint': string;
  title: string;
  description: string;
  mediaType?: 'image' | 'video';
};
