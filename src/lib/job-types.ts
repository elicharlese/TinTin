export type JobStatus = 'applied' | 'interview_scheduled' | 'offer_received' | 'rejected' | 'archived';

export type JobPriority = 'low' | 'medium' | 'high';

export interface Job {
  id: string;
  title: string;
  company: string;
  applicationDate: string; // ISO date string
  notes?: string;
  priority: JobPriority;
  dueDate?: string; // ISO date string for follow-ups
  status: JobStatus;
  createdAt: string;
  updatedAt: string;
}

export interface JobColumn {
  id: JobStatus;
  title: string;
  jobs: Job[];
}