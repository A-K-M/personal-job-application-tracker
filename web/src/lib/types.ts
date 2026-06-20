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
  createdAt: string;
  updatedAt: string;
}

// Values produced by the application form / sent to the API.
export type ApplicationInput = Record<string, unknown>;
