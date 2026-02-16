export type ApplicationStatus =
  | "Applied"
  | "Screening"
  | "Interviewing"
  | "Offered"
  | "Rejected"
  | "Withdrawn";

export interface JobApplication {
  id: string;
  companyName: string;
  position: string;
  status: ApplicationStatus;
  appliedDate: string;
  resumeContent?: string | null;
  coverLetterContent?: string | null;
  notes?: string | null;
  feedback?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateApplicationRequest {
  companyName: string;
  position: string;
  status: ApplicationStatus;
  appliedDate: string;
  resumeContent?: string | null;
  coverLetterContent?: string | null;
  notes?: string | null;
}

export interface UpdateApplicationRequest extends CreateApplicationRequest {
  feedback?: string | null;
}
