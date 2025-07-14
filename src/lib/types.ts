export type UserRole = 'Admin' | 'Facilitator' | 'LGU';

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

export type CrewMember = {
    name: string;
    position: string;
}

export type Project = {
  id: string;
  dredgingProjectId: string;
  name: string;
  location: string;
  targetVolume: number;
  startDate: string; // ISO string
  durationDays: number;
  projectCost: number;
  fundingSource: string;
  eccCncNumber: string;
  equipment: string[];
  facilitatorId: string;
  adminNotes: string[];
  progressUpdates: ProgressUpdate[];
  crew: CrewMember[];
};

export type CarouselItem = {
  id?: string;
  src: string;
  alt: string;
  title: string;
  description: string;
  mediaType?: 'image' | 'video';
};

export type ProjectRequest = {
  id: string;
  riverName: string;
  location: string;
  requestDate: string; // ISO string
  letterUrl: string;
  pictureUrls: string[];
  status: 'Pending' | 'Accepted' | 'Rejected';
  requesterId: string; // ID of the LGU user who made the request
};

export type Notification = {
    id: string;
    userId: string;
    message: string;
    link: string;
    read: boolean;
    timestamp: any; // Firestore ServerTimestamp or ISO string
};

    