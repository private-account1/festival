export type Role = 'admin' | 'team_leader' | 'public';

export interface FestivalSettings {
  id: string;
  festName: string;
  tagline: string;
  theme: string;
  logoUrl: string;
  startDate: string; // ISO
  endDate: string;
  countdownTimestamp: number;
  venue: string;
  publicDashboardVisible: boolean;
  publicResultsVisible: boolean;
  scoring: {
    individual: { first: number; second: number; third: number; gradeA: number; gradeB: number };
    group: { first: number; second: number; third: number; gradeA: number; gradeB: number };
  };
  participationCaps: {
    maxItemsPerCandidate: number;
    maxEntriesPerTeam: number;
  };
  certificate: {
    title: string;
    organizer: string;
    sealText: string;
    signatureLabel: string;
    motto: string;
  };
  adminEmails: string[];
}

export interface Team {
  id: string;
  name: string;
  code: string;
  motto: string;
  color: string;
  leaderEmail?: string;
  leaderName?: string;
}

export interface Candidate {
  id: string;
  name: string;
  chestNo: string;
  teamId: string;
  section: string; // Senior | Junior | General
  class?: string;
  gender?: string;
}

export interface Discipline {
  id: string;
  name: string;
  order: number;
}

export interface Section {
  id: string;
  name: string; // Senior, Junior, General
  order: number;
}

export interface Programme {
  id: string;
  name: string;
  disciplineId: string;
  sectionId: string;
  type: 'individual' | 'group';
  stage: string;
  scheduleTime: string; // ISO or datetime
  date: string;
  slotLimit: number;
  groupSize?: number;
  registrationOpen: boolean;
  published: boolean;
}

export interface ContestantEntry {
  id: string;
  programmeId: string;
  teamId: string;
  candidateIds: string[]; // for group, multiple
  chestNo?: string;
  position?: 1 | 2 | 3 | null;
  grade?: 'A' | 'B' | null;
  points?: number;
  published: boolean;
}

export interface ScheduleEntry {
  id: string;
  programmeId: string;
  day: string;
  time: string;
  stage: string;
  order: number;
}

export interface GalleryPhoto {
  id: string;
  url: string;
  caption: string;
  category: string;
  uploadedBy: string;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: number;
}

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  role: Role;
  teamId?: string;
  photoURL?: string;
}

export interface Standing {
  id: string;
  name: string;
  teamId?: string;
  teamName?: string;
  teamCode?: string;
  points: number;
  firsts: number;
  seconds: number;
  thirds: number;
  gradeAs: number;
  rank: number;
}
