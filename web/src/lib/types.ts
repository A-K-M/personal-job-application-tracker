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
  followUpStatus?: 'none' | 'upcoming' | 'today' | 'overdue';
  createdAt: string;
  updatedAt: string;
}

// Values produced by the application form / sent to the API.
export type ApplicationInput = Record<string, unknown>;

// Query parameters for the applications list.
export interface ListParams {
  search?: string;
  status?: string;
  workType?: string;
  employmentType?: string;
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
