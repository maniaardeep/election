export type Kind = "assembly" | "corporation";

export type Job = {
  job_id: string;
  type: Kind;
  status: "queued" | "running" | "done" | "error";
  progress: number; // 0 से 1
  records: number;
  summary: { pages: number; records: number; photos: number; check: number } | null;
  error: string | null;
};

const base = (kind: Kind) => `/smiti/api/pdf/${kind}/jobs`;

async function read<T>(res: Response): Promise<T> {
  const body = await res.json().catch(() => null);
  if (!res.ok) {
    const d = body?.detail;
    throw new Error(typeof d === "string" ? d : `Request fail हुई (${res.status})`);
  }
  return body as T;
}

export const createJob = async (kind: Kind, form: FormData) =>
  read<{ job_id: string }>(await fetch(base(kind), { method: "POST", body: form }));

export const getJob = async (kind: Kind, id: string) =>
  read<Job>(await fetch(`${base(kind)}/${id}`, { cache: "no-store" }));

export const downloadUrl = (kind: Kind, id: string) => `${base(kind)}/${id}/download`;

export const deleteJob = async (kind: Kind, id: string) =>
  read<{ deleted: string }>(await fetch(`${base(kind)}/${id}`, { method: "DELETE" }));