export type ApplicationStatus =
  | "wishlist"
  | "applied"
  | "screening"
  | "interview"
  | "offer"
  | "rejected"
  | "accepted"
  | "withdrawn";

export type InteractionType = "email" | "call" | "interview" | "1on1" | "other";
export type DecisionOutcome = "accepted" | "rejected";

export interface Company {
  id: number;
  name: string;
  size: string | null;
  location: string | null;
  industry: string | null;
  website: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface Application {
  id: number;
  company_id: number;
  job_title: string;
  job_description: string | null;
  tech_stack: string[] | null;
  application_date: string | null;
  job_url: string | null;
  application_url: string | null;
  status: ApplicationStatus;
  team_size: number | null;
  team_structure: string | null;
  salary_expectation: number | null;
  created_at: string;
  updated_at: string;
}

export interface Interaction {
  id: number;
  application_id: number;
  type: InteractionType;
  date: string;
  subject: string | null;
  notes: string | null;
  outcome: string | null;
  created_at: string;
}

export interface Offer {
  id: number;
  application_id: number;
  base_salary: number | null;
  bonus: number | null;
  equity: string | null;
  benefits: string[] | null;
  currency: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface Decision {
  id: number;
  application_id: number;
  outcome: DecisionOutcome;
  reasons: string | null;
  feedback: string | null;
  created_at: string;
  updated_at: string;
}

export interface Reminder {
  id: number;
  application_id: number | null;
  due_date: string;
  description: string;
  done: boolean;
  created_at: string;
}

export interface Note {
  id: number;
  application_id: number;
  content: string;
  created_at: string;
  updated_at: string;
}

export type StudyStatus = "planned" | "in_progress" | "completed" | "paused";

export interface StudyTopic {
  id: number;
  title: string;
  description: string | null;
  status: StudyStatus;
  start_date: string | null;
  deadline: string | null;
  created_at: string;
  updated_at: string;
}

export interface StudySubtopic {
  id: number;
  topic_id: number;
  title: string;
  description: string | null;
  status: StudyStatus;
  start_date: string | null;
  deadline: string | null;
  created_at: string;
  updated_at: string;
}

export interface StudyConcept {
  id: number;
  topic_id: number;
  subtopic_id: number | null;
  term: string;
  definition: string;
  created_at: string;
  updated_at: string;
}

// Form input types
export type CompanyCreate = Omit<Company, "id" | "created_at" | "updated_at">;
export type ApplicationCreate = Omit<Application, "id" | "created_at" | "updated_at">;
export type ReminderCreate = { application_id?: number | null; due_date: string; description: string; done?: boolean };
export type NoteCreate = { application_id: number; content: string };
export type InteractionCreate = Omit<Interaction, "id" | "created_at">;
