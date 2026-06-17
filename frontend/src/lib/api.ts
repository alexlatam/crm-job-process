import type {
  Application,
  ApplicationCreate,
  ApplicationStatus,
  Company,
  CompanyCreate,
  Decision,
  Interaction,
  InteractionCreate,
  Note,
  NoteCreate,
  Offer,
  Reminder,
  ReminderCreate,
  StudyConcept,
  StudySubtopic,
  StudyTopic,
} from "@/types";

const BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

async function req<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    headers: { "Content-Type": "application/json", ...init?.headers },
    ...init,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: res.statusText }));
    throw new Error(err.detail ?? res.statusText);
  }
  if (res.status === 204) return undefined as T;
  return res.json();
}

function qs(params: Record<string, string | number | boolean | undefined | null>): string {
  const p = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== null) p.set(k, String(v));
  }
  const s = p.toString();
  return s ? `?${s}` : "";
}

// --- Stats ---
export interface Stats {
  total_applications: number;
  by_status: Record<string, number>;
  upcoming_reminders: number;
  overdue_reminders: number;
}

export const statsApi = {
  get: () => req<Stats>("/stats"),
};

// --- Companies ---
export const companiesApi = {
  list: (params?: { skip?: number; limit?: number }) =>
    req<Company[]>(`/companies${qs(params ?? {})}`),
  get: (id: number) => req<Company>(`/companies/${id}`),
  create: (data: Partial<CompanyCreate>) =>
    req<Company>("/companies", { method: "POST", body: JSON.stringify(data) }),
  update: (id: number, data: Partial<CompanyCreate>) =>
    req<Company>(`/companies/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  delete: (id: number) => req<void>(`/companies/${id}`, { method: "DELETE" }),
};

// --- Applications ---
export const applicationsApi = {
  list: (params?: { status?: ApplicationStatus; skip?: number; limit?: number }) =>
    req<Application[]>(`/applications${qs(params ?? {})}`),
  get: (id: number) => req<Application>(`/applications/${id}`),
  create: (data: Partial<ApplicationCreate>) =>
    req<Application>("/applications", { method: "POST", body: JSON.stringify(data) }),
  update: (id: number, data: Partial<ApplicationCreate>) =>
    req<Application>(`/applications/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  updateStatus: (id: number, status: ApplicationStatus) =>
    req<Application>(`/applications/${id}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    }),
  delete: (id: number) => req<void>(`/applications/${id}`, { method: "DELETE" }),
};

// --- Interactions ---
export const interactionsApi = {
  list: (application_id: number) =>
    req<Interaction[]>(`/interactions${qs({ application_id })}`),
  create: (data: InteractionCreate) =>
    req<Interaction>("/interactions", { method: "POST", body: JSON.stringify(data) }),
  update: (id: number, data: Partial<InteractionCreate>) =>
    req<Interaction>(`/interactions/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  delete: (id: number) => req<void>(`/interactions/${id}`, { method: "DELETE" }),
};

// --- Offers ---
export const offersApi = {
  getByApplication: (application_id: number) =>
    req<Offer[]>(`/offers${qs({ application_id })}`),
  create: (data: { application_id: number; base_salary?: number; bonus?: number; currency?: string; notes?: string }) =>
    req<Offer>("/offers", { method: "POST", body: JSON.stringify(data) }),
  update: (id: number, data: Partial<Offer>) =>
    req<Offer>(`/offers/${id}`, { method: "PUT", body: JSON.stringify(data) }),
};

// --- Decisions ---
export const decisionsApi = {
  create: (data: { application_id: number; outcome: "accepted" | "rejected"; reasons?: string; feedback?: string }) =>
    req<Decision>("/decisions", { method: "POST", body: JSON.stringify(data) }),
  update: (id: number, data: { outcome?: string; reasons?: string; feedback?: string }) =>
    req<Decision>(`/decisions/${id}`, { method: "PUT", body: JSON.stringify(data) }),
};

// --- Reminders ---
export const remindersApi = {
  list: (params?: { done?: boolean; application_id?: number }) =>
    req<Reminder[]>(`/reminders${qs(params ?? {})}`),
  create: (data: ReminderCreate) =>
    req<Reminder>("/reminders", { method: "POST", body: JSON.stringify(data) }),
  update: (id: number, data: Partial<ReminderCreate & { done: boolean }>) =>
    req<Reminder>(`/reminders/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  delete: (id: number) => req<void>(`/reminders/${id}`, { method: "DELETE" }),
};

// --- Study Topics ---
export const studyTopicsApi = {
  list: () => req<StudyTopic[]>("/study-topics"),
  get: (id: number) => req<StudyTopic>(`/study-topics/${id}`),
  create: (data: { title: string; description?: string; status?: string; start_date?: string; deadline?: string }) =>
    req<StudyTopic>("/study-topics", { method: "POST", body: JSON.stringify(data) }),
  update: (id: number, data: Partial<{ title: string; description: string; status: string; start_date: string; deadline: string }>) =>
    req<StudyTopic>(`/study-topics/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  delete: (id: number) => req<void>(`/study-topics/${id}`, { method: "DELETE" }),
};

// --- Study Subtopics ---
export const studySubtopicsApi = {
  list: (topic_id?: number) =>
    req<StudySubtopic[]>(`/study-subtopics${qs({ topic_id })}`),
  get: (id: number) => req<StudySubtopic>(`/study-subtopics/${id}`),
  create: (data: { topic_id: number; title: string; description?: string; status?: string; start_date?: string; deadline?: string }) =>
    req<StudySubtopic>("/study-subtopics", { method: "POST", body: JSON.stringify(data) }),
  update: (id: number, data: Partial<{ title: string; description: string; status: string; start_date: string; deadline: string }>) =>
    req<StudySubtopic>(`/study-subtopics/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  delete: (id: number) => req<void>(`/study-subtopics/${id}`, { method: "DELETE" }),
};

// --- Study Concepts ---
export const studyConceptsApi = {
  list: (topic_id?: number, subtopic_id?: number) =>
    req<StudyConcept[]>(`/study-concepts${qs({ topic_id, subtopic_id })}`),
  random: (topic_id?: number) =>
    req<StudyConcept | null>(`/study-concepts/random${qs({ topic_id })}`),
  get: (id: number) => req<StudyConcept>(`/study-concepts/${id}`),
  create: (data: { topic_id: number; subtopic_id?: number; term: string; definition: string }) =>
    req<StudyConcept>("/study-concepts", { method: "POST", body: JSON.stringify(data) }),
  update: (id: number, data: Partial<{ subtopic_id: number; term: string; definition: string }>) =>
    req<StudyConcept>(`/study-concepts/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  delete: (id: number) => req<void>(`/study-concepts/${id}`, { method: "DELETE" }),
};

// --- Notes ---
export const notesApi = {
  list: (application_id: number) =>
    req<Note[]>(`/notes${qs({ application_id })}`),
  create: (data: NoteCreate) =>
    req<Note>("/notes", { method: "POST", body: JSON.stringify(data) }),
  update: (id: number, content: string) =>
    req<Note>(`/notes/${id}`, { method: "PUT", body: JSON.stringify({ content }) }),
  delete: (id: number) => req<void>(`/notes/${id}`, { method: "DELETE" }),
};
