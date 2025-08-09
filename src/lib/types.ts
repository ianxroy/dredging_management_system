



export type Region = 
    | "National" // Special region for national admins
    | "NCR"      // National Capital Region
    | "CAR"      // Cordillera Administrative Region
    | "Region I" // Ilocos Region
    | "Region II"// Cagayan Valley
    | "Region III"// Central Luzon
    | "Region IV-A"// CALABARZON
    | "Region IV-B"// MIMAROPA
    | "Region V" // Bicol Region
    | "Region VI"// Western Visayas
    | "Region VII"// Central Visayas
    | "Region VIII"// Eastern Visayas
    | "Region IX"// Zamboanga Peninsula
    | "Region X" // Northern Mindanao
    | "Region XI"// Davao Region
    | "Region XII"// SOCCSKSARGEN
    | "Region XIII"// Caraga
    | "BARMM";    // Bangsamoro Autonomous Region in Muslim Mindanao


export type UserRole = 'Admin' | 'Facilitator' | 'LGU';
export type UserStatus = 'pending' | 'approved' | 'rejected' | 'suspended';
export type Suffix = 'Jr.' | 'Sr.' | 'I' | 'II' | 'III' | 'IV' | 'V';

export type User = {
  id: string;
  email: string;
  role: UserRole;
  region: Region;
  status: UserStatus;
  rejectionReason?: string;
  
  // Name fields
  firstName: string;
  middleName?: string;
  lastName: string;
  suffix?: Suffix;

  // LGU-specific fields
  lgu?: string;
  province?: string;
  headOfOffice?: string;
  contactNo?: string;
  address?: string;

  // Facilitator-specific fields
  jobRole?: string;
  
  // Presence fields
  isOnline?: boolean;
  lastSeen?: string; // ISO string

  // Populated by wrappers
  name?: string;
  avatar?: string;
  notifications?: Notification[];
  projects?: Project[];
};


export type RegistrationRequest = {
  id: string; // Document ID from registration-requests collection
  userId: string; // Corresponds to the ID in the users collection & Firebase Auth UID
  email: string;
  role: UserRole;
  region: Region;
  status: UserStatus;
  timestamp: string; // ISO String
  
  // Name fields
  firstName: string;
  middleName?: string;
  lastName: string;
  suffix?: Suffix;
  
  // LGU-specific
  lgu?: string;
  province?: string;
  headOfOffice?: string;
  contactNo?: string;
  address?: string;

  // Facilitator-specific
  jobRole?: string;
}


export type RemarkCategory = 'Planning / Prep' | 'Operational';

export type RemarkSubCategory =
  // Planning / Prep
  | 'Pending DEDP'
  | 'pending approval of POW - DUPA'
  | 'For Application of ECC/CNC'
  | 'For Funding'
  | 'Ongoing procurement'
  | 'Not feasible'
  | 'On-going Implementation ECC/CNC'
  | 'For Application'
  | 'Pending Approval'
  | 'Funding Released'
  // Operational
  | 'Pending Mobilization'
  | 'Pending Operation'
  | 'Ongoing Operation'
  | 'Cancelled'
  | 'Idle'
  | 'Completed';

export const activityOptions = [
    'Dredging Operation',
    'Upkeep and Maintenance - PM1',
    'Preventive Maintenance - PM2',
    'Preventive Maintenance - PM3',
    'Preventive Maintenance - PM4',
    'Security of Equipment - Idle',
    'Security of Equipment - Typhoon',
    'Mobilization',
    'Demobilization',
    'Corrective Maintenance'
] as const;

export type ActivityPerformed = (typeof activityOptions)[number];

export type Material = {
    id: string;
    dateDelivered: string; // ISO string
    quantity: number;
    unit: string;
    description: string;
    cost?: number;
}

export type ProgressUpdate = {
  id: string;
  authorId: string;
  date: string; // ISO string for the day of the update
  
  // New detailed fields
  dredgingHours?: string; // Format hh:mm
  hourMeterReading?: number;
  cutDepth?: number;
  cutAdvance?: number;
  cutWidth?: number;
  volumeDredged?: number; // Replaces 'volume'
  fuelConsumedDredge?: number;
  fuelConsumedSupport?: number;
  fuelIssuanceNo?: string;
  fuelIssuanceLitres?: number;
  fuelBalanceInStock?: number;
  fuelBalanceInStock?: number;
  fuelTotalStock?: number;
  fuelCost?: number;
  activitiesPerformed?: ActivityPerformed; 
  attachmentUrl?: string;

  // Legacy fields for compatibility - will be phased out or repurposed
  volume: number; // Will be same as volumeDredged for now
  remarkCategory: RemarkCategory;
  remarkSubCategory: RemarkSubCategory;
  notes: string; // Will be same as activitiesPerformed for now
  coordinates: string; // Will be set to N/A

  materials?: Material[];
};

export type CrewMember = {
    name: string;
    position: string;
    rate?: number;
    days?: number;
    cost?: number;
}

export type CompletionData = {
    completionDate: string; // ISO string
    finalHourmeterReading: number;
    totalHoursOperated: string; // hh:mm format
    crew: CrewMember[];
}

export type InitialDocument = {
  url: string;
  type: string;
  context: string;
}

export type Project = {
  id: string;
  dredgingProjectId: string;
  name: string;
  location: string;
  region: Region;
  coordinates: string;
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
  completionData?: CompletionData;
  // New fields from admin
  office: string;
  dredgeMaster: string;
  projectEngineer: string;
  initialDocuments: InitialDocument[];
};

export type CarouselItem = {
  id?: string;
  src: string;
  alt: string;
  title: string;
  description: string;
  order?: number;
  mediaBy?: string;
  mediaType?: 'image' | 'video';
};

export type ProjectRequest = {
  id: string;
  riverName: string;
  location: string;
  region: Region;
  requestDate: any; // Firestore ServerTimestamp or ISO string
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

export type ExcelTemplate = {
    name: string;
    data: string; // Base64 encoded .xlsx file
};

export type Equipment = {
    id: string;
    dpcn: string;
    type: string;
    model: string;
    region: Region;
    engineSerialNumber?: string;
    unitSerialNumber?: string;
    location: string;
    description: string;
    imageUrl: string;
    currentProjectId?: string | null;
    coordinates?: string;
};

// --- Messenger Types ---
export type Conversation = {
  id: string;
  participantIds: string[];
  participants: { [key: string]: { 
      firstName: string; 
      lastName: string; 
      avatar: string | null;
      isOnline?: boolean;
      lastSeen?: string; // ISO string
  } };
  lastMessage: {
    text: string;
    timestamp: any; // Firestore ServerTimestamp or ISO string
    senderId: string;
  } | null;
  lastUpdatedAt: any; // Firestore ServerTimestamp
};

export type Message = {
  id: string;
  conversationId: string;
  senderId: string;
  text: string;
  timestamp: any; // Firestore ServerTimestamp or ISO string
};
