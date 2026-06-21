// Shape of an application as returned by the API.
export interface Application {
  id: string;
  companyName: string;
  jobTitle: string;
  jobUrl?: string | null;
  location?: string | null;
  workType?: string | null;
  employmentType?: string | null;
  salaryMin?: number | null;
  salaryMax?: number | null;
  currency?: string | null;
  status: string;
  appliedDate?: string | null;
  followUpDate?: string | null;
  contactName?: string | null;
  contactEmail?: string | null;
  contactPhone?: string | null;
  contactLinkedIn?: string | null;
  notes?: string | null;
  jobDescription?: string | null;
  fitScore?: number | null;
  analysis?: JobFitAnalysis | null;
  analysisModel?: string | null;
  analyzedAt?: string | null;
  followUpStatus?: 'none' | 'upcoming' | 'today' | 'overdue';
  createdAt: string;
  updatedAt: string;
}

export interface JobFitAnalysis {
  score: number;
  summary: string;
  strengths: string[];
  gaps: string[];
  redFlags: string[];
  nextSteps: string[];
}

// Values produced by the application form / sent to the API.
export type ApplicationInput = Record<string, unknown>;

// Query parameters for the applications list.
export interface ListParams {
  search?: string;
  location?: string;
  status?: string;
  workType?: string;
  employmentType?: string;
  followUp?: string;
  sortBy?: string;
}

// Dashboard summary payload.
export interface Dashboard {
  totals: {
    total: number;
    byStatus: Record<string, number>;
    needFollowUp: number;
    overdue: number;
  };
  followUps: {
    today: Application[];
    overdue: Application[];
    upcoming: Application[];
  };
  recent: Application[];
}

export interface Activity {
  id: string;
  type: string;
  summary: string;
  createdAt: string;
}

export interface ActionCenter {
  followUps: { overdue: Application[]; today: Application[]; upcoming: Application[] };
  stale: Application[];
  pendingProposals: number;
}

// Single-user context consumed by future AI analysis and generation features.
export interface Profile {
  id: number;
  resumeText: string | null;
  skills: string | null;
  targetRoles: string | null;
  targetSalary: string | null;
  dealBreakers: string | null;
  updatedAt: string | null;
}

export type ProfileInput = Pick<
  Profile,
  'resumeText' | 'skills' | 'targetRoles' | 'targetSalary' | 'dealBreakers'
>;

// Gmail email-sync connection status.
export interface SyncStatus {
  connected: boolean;
  email: string | null;
  lastSyncedAt: string | null;
  pendingCount: number;
}

// Result of a sync run.
export interface SyncResult {
  fetched: number;
  proposed: number;
  skipped: number;
  errors: number;
  errorMessage?: string;
}

// A reviewable proposal produced by a sync run.
export interface SyncProposal {
  id: string;
  emailType: string;
  action: 'create' | 'update';
  targetApplicationId: string | null;
  proposedStatus: string | null;
  company: string | null;
  jobTitle: string | null;
  location: string | null;
  confidence: number | null;
  subject: string | null;
  snippet: string | null;
  createdAt: string;
}
