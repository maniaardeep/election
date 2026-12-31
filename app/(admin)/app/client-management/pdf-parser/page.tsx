"use client";

import { DragEvent, FormEvent, useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

import {
  AlertCircle,
  Building2,
  CheckCircle,
  Download,
  FileSpreadsheet,
  FileText,
  Info,
  Landmark,
  Loader2,
  RotateCcw,
  ShieldCheck,
  Trash2,
  UploadCloud,
} from "lucide-react";

import { createJob, deleteJob, downloadUrl, getJob, Job, Kind } from "@/lib/pdfApi";

const TYPES = [
  { kind: "assembly", title: "Assembly Election", sub: "Vidhan Sabha electoral roll", icon: Landmark,
    active: "border-blue-600 bg-blue-600 text-white shadow-md",
    idle: "border-blue-200 bg-blue-50 text-blue-900 hover:bg-blue-100 dark:border-blue-900 dark:bg-blue-500/10 dark:text-blue-200",
    solid: "bg-blue-600 text-white hover:bg-blue-700",
    soft: "bg-blue-50 text-blue-600 dark:bg-blue-500/10",
    panel: "bg-blue-50/40 dark:bg-blue-500/5",
    banner: "from-blue-700 via-blue-600 to-indigo-600",
    header: "bg-blue-50 border-blue-100 dark:bg-blue-500/10 dark:border-blue-900",
    drop: "border-blue-300 bg-blue-50/50 hover:bg-blue-50 dark:border-blue-800 dark:bg-blue-500/5",
    accent: "accent-blue-600",
    card: "border-blue-200 from-blue-50 to-blue-100 dark:border-blue-900 dark:from-blue-500/10 dark:to-blue-500/5" },
  { kind: "corporation", title: "Corporation Election", sub: "Municipal electoral roll", icon: Building2,
    active: "border-emerald-600 bg-emerald-600 text-white shadow-md",
    idle: "border-emerald-200 bg-emerald-50 text-emerald-900 hover:bg-emerald-100 dark:border-emerald-900 dark:bg-emerald-500/10 dark:text-emerald-200",
    solid: "bg-emerald-600 text-white hover:bg-emerald-700",
    soft: "bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10",
    panel: "bg-emerald-50/40 dark:bg-emerald-500/5",
    banner: "from-emerald-700 via-emerald-600 to-teal-600",
    header: "bg-emerald-50 border-emerald-100 dark:bg-emerald-500/10 dark:border-emerald-900",
    drop: "border-emerald-300 bg-emerald-50/50 hover:bg-emerald-50 dark:border-emerald-800 dark:bg-emerald-500/5",
    accent: "accent-emerald-600",
    card: "border-emerald-200 from-emerald-50 to-emerald-100 dark:border-emerald-900 dark:from-emerald-500/10 dark:to-emerald-500/5" },
] as const;

const formatSize = (bytes: number) => `${(bytes / 1024 / 1024).toFixed(1)} MB`;

export default function PdfParserPage() {
  const [kind, setKind] = useState<Kind>("assembly");
  const [files, setFiles] = useState<File[]>([]);
  const [start, setStart] = useState("3");
  const [end, setEnd] = useState("");
  const [chunk, setChunk] = useState("100");
  const [photos, setPhotos] = useState(false);
  const [drag, setDrag] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [jobId, setJobId] = useState("");
  const [job, setJob] = useState<Job | null>(null);
  const [error, setError] = useState("");

  const assembly = kind === "assembly";
  const running = !!jobId && job?.status !== "done" && job?.status !== "error";
  const done = !!jobId && job?.status === "done" && !!job.summary;
  const busy = uploading || running;
  const percent = Math.round((job?.progress ?? 0) * 100);
  const problem = error || job?.error;
  const selected = TYPES.find((t) => t.kind === kind)!;

  useEffect(() => {
    if (!jobId) return;
    let stop = false;
    let timer: ReturnType<typeof setTimeout>;
    let fails = 0;

    const poll = async () => {
      try {
        const data = await getJob(kind, jobId);
        if (stop) return;
        fails = 0;
        setError("");
        setJob(data);
        if (data.status === "done" || data.status === "error") return;
      } catch (err) {
        if (stop) return;
        setError(err instanceof Error ? err.message : "Unable to fetch the job status.");
        if (++fails >= 5) return setJobId("");
      }
      timer = setTimeout(poll, 1500);
    };

    poll();
    return () => {
      stop = true;
      clearTimeout(timer);
    };
  }, [jobId, kind]);

  const resetForm = () => {
    setFiles([]);
    setJobId("");
    setJob(null);
    setError("");
  };

  const changeKind = (value: Kind) => {
    resetForm();
    setKind(value);
    setStart(value === "assembly" ? "3" : "1");
    setEnd("");
    setPhotos(value === "corporation");
  };

  const pickFiles = (list: FileList | null) => {
    if (busy || !list?.length) return;
    const pdfs = Array.from(list).filter((f) => f.name.toLowerCase().endsWith(".pdf"));
    resetForm();
    if (!pdfs.length) return setError("Only PDF files are supported.");
    setFiles(assembly ? pdfs : pdfs.slice(0, 1));
  };

  const onDrop = (e: DragEvent) => {
    e.preventDefault();
    setDrag(false);
    pickFiles(e.dataTransfer.files);
  };

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!files.length) return setError("Please select a PDF file.");
    if (end && Number(end) < Number(start)) {
      return setError("End page cannot be earlier than the start page.");
    }

    const form = new FormData();
    files.forEach((f) => form.append(assembly ? "files" : "file", f));
    form.set("start", start);
    if (end) form.set("end", end);
    if (!assembly) form.set("chunk_size", chunk);
    form.set("photos", String(photos));

    setError("");
    setJob(null);
    setJobId("");
    setUploading(true);
    try {
      setJobId((await createJob(kind, form)).job_id);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to upload the file.");
    } finally {
      setUploading(false);
    }
  };

  const removeData = async () => {
    try {
      await deleteJob(kind, jobId);
      resetForm();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to delete the data.");
    }
  };

  const summaryCards = [
    { label: "Election Type", value: selected.title, note: selected.sub, icon: selected.icon,
      tone: selected.solid, bg: selected.card },
    { label: "Output Format", value: "ZIP Package", note: "Excel, text and split PDF files", icon: FileSpreadsheet,
      tone: "bg-amber-500 text-white",
      bg: "border-amber-200 from-amber-50 to-amber-100 dark:border-amber-900 dark:from-amber-500/10 dark:to-amber-500/5" },
    { label: "Data Retention", value: "Auto Delete", note: "Results are removed after the retention period", icon: ShieldCheck,
      tone: "bg-violet-600 text-white",
      bg: "border-violet-200 from-violet-50 to-violet-100 dark:border-violet-900 dark:from-violet-500/10 dark:to-violet-500/5" },
  ];

  return (
    <div className="space-y-6 pb-8">
      {/* HEADER */}
      <div className={`rounded-xl bg-gradient-to-r p-6 text-white shadow-md ${selected.banner}`}>
        <h1 className="text-2xl font-bold">Electoral Roll PDF Parser</h1>
        <p className="mt-1 text-sm text-white/85">
          Extract voter records from electoral roll PDF files into structured data.
        </p>
      </div>

      {/* SUMMARY */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {summaryCards.map(({ label, value, note, icon: Icon, tone, bg }, i) => (
          <Card key={label} className={`bg-gradient-to-br shadow-sm ${bg} ${i === 2 ? "sm:col-span-2 xl:col-span-1" : ""}`}>
            <CardContent className="flex items-center justify-between gap-3 p-5">
              <div>
                <p className="text-sm font-medium text-muted-foreground">{label}</p>
                <h3 className="mt-2 text-xl font-bold">{value}</h3>
                <p className="mt-1 text-xs text-muted-foreground">{note}</p>
              </div>
              <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${tone}`}>
                <Icon className="h-6 w-6" />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* MAIN CONTENT */}
      <div className="grid gap-6 xl:grid-cols-5">
        {/* FORM */}
        <Card className="overflow-hidden border-border/70 shadow-sm xl:col-span-3">
          <div className={`border-b p-5 ${selected.header}`}>
            <div className="flex items-center gap-3">
              <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${selected.solid}`}>
                <UploadCloud className="h-5 w-5" />
              </div>
              <div>
                <h2 className="font-semibold">Upload Electoral Roll</h2>
                <p className="text-xs text-muted-foreground">
                  Select the election type and configure the extraction settings.
                </p>
              </div>
            </div>
          </div>

          <CardContent className="p-5">
            <form onSubmit={onSubmit} className="space-y-5">
              {/* ELECTION TYPE */}
              <div className="grid gap-3 sm:grid-cols-2">
                {TYPES.map(({ kind: value, title, sub, icon: Icon, active, idle }) => (
                  <button
                    key={value}
                    type="button"
                    disabled={busy}
                    aria-pressed={kind === value}
                    onClick={() => changeKind(value)}
                    className={`flex items-center gap-3 rounded-lg border p-3 text-left transition disabled:cursor-not-allowed disabled:opacity-60 ${
                      kind === value ? active : idle
                    }`}
                  >
                    <Icon className="h-5 w-5 shrink-0" />
                    <span>
                      <span className="block text-sm font-semibold">{title}</span>
                      <span className="block text-xs opacity-80">{sub}</span>
                    </span>
                  </button>
                ))}
              </div>

              {/* FILE */}
              <div className="space-y-2">
                <p className="text-sm font-medium">
                  PDF File<span className="ml-1 text-destructive">*</span>
                </p>
                <label
                  onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
                  onDragLeave={() => setDrag(false)}
                  onDrop={onDrop}
                  className={`flex cursor-pointer flex-col items-center gap-2 rounded-xl border-2 border-dashed px-4 py-8 text-center transition ${selected.drop} ${drag ? "ring-4 ring-current/20" : ""}`}
                >
                  <input
                    type="file"
                    accept=".pdf"
                    multiple={assembly}
                    disabled={busy}
                    className="sr-only"
                    onChange={(e) => { pickFiles(e.target.files); e.target.value = ""; }}
                  />
                  <UploadCloud className={`h-10 w-10 rounded-full p-2 ${selected.solid}`} />
                  <span className="text-sm font-semibold">Drag and drop or click to browse</span>
                  <span className="text-xs text-muted-foreground">
                    {assembly ? "One or more PDF files" : "A single PDF file"}
                  </span>
                </label>

                {files.map((f, i) => (
                  <div key={i} className="flex items-center gap-3 rounded-lg bg-muted px-3 py-2 text-sm">
                    <FileText className="h-4 w-4 shrink-0 text-muted-foreground" />
                    <span className="min-w-0 flex-1 truncate">{f.name}</span>
                    <span className="shrink-0 text-xs text-muted-foreground">{formatSize(f.size)}</span>
                  </div>
                ))}
              </div>

              {/* SETTINGS */}
              <div className={`grid gap-4 ${assembly ? "sm:grid-cols-2" : "sm:grid-cols-3"}`}>
                <label className="space-y-2 text-sm font-medium">
                  <span>Start Page</span>
                  <Input type="number" min={1} required value={start} disabled={busy}
                    onChange={(e) => setStart(e.target.value)} className="h-11" />
                </label>
                <label className="space-y-2 text-sm font-medium">
                  <span>End Page</span>
                  <Input type="number" min={1} placeholder="Last page" value={end} disabled={busy}
                    onChange={(e) => setEnd(e.target.value)} className="h-11" />
                </label>
                {!assembly && (
                  <label className="space-y-2 text-sm font-medium">
                    <span>Pages per Batch</span>
                    <Input type="number" min={1} max={1000} required value={chunk} disabled={busy}
                      onChange={(e) => setChunk(e.target.value)} className="h-11" />
                  </label>
                )}
              </div>

              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={photos} disabled={busy}
                  onChange={(e) => setPhotos(e.target.checked)} className={`h-4 w-4 ${selected.accent}`} />
                Include voter photographs
              </label>

              {/* ERROR */}
              {problem && (
                <div role="alert" className="flex items-start gap-2 rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  {problem}
                </div>
              )}

              {/* BUTTONS */}
              <div className="flex flex-col-reverse gap-3 border-t border-border pt-5 sm:flex-row sm:justify-between">
                <Button type="button" variant="outline" onClick={resetForm} disabled={busy} className="gap-2">
                  <RotateCcw className="h-4 w-4" />
                  Reset
                </Button>
                <Button type="submit" disabled={busy || !files.length} className={`gap-2 bg-gradient-to-r text-white ${selected.banner}`}>
                  {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <FileSpreadsheet className="h-4 w-4" />}
                  {uploading ? "Uploading..." : running ? "Processing..." : "Extract Data"}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>

        {/* RESULT */}
        <Card className="flex flex-col overflow-hidden border-border/70 shadow-sm xl:col-span-2">
          <div className={`border-b p-5 ${selected.header}`}>
            <div className="flex items-center gap-3">
              <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${selected.solid}`}>
                <FileSpreadsheet className="h-5 w-5" />
              </div>
              <div>
                <h2 className="font-semibold">Extraction Result</h2>
                <p className="text-xs text-muted-foreground">Track progress and download the output.</p>
              </div>
            </div>
          </div>

          <CardContent className={`flex min-h-[390px] flex-1 flex-col justify-center p-5 ${selected.panel}`}>
            {done ? (
              <div className="space-y-4">
                <div className="flex items-center justify-center gap-2 font-semibold text-emerald-700 dark:text-emerald-400">
                  <CheckCircle className="h-5 w-5" />
                  Extraction completed
                </div>
                <div className="grid grid-cols-2 gap-3 text-center">
                  {[
                    { label: "Pages Processed", value: job!.summary!.pages,
                      tone: "border-sky-200 bg-sky-50 text-sky-700 dark:border-sky-900 dark:bg-sky-500/10 dark:text-sky-300" },
                    { label: "Voter Records", value: job!.summary!.records,
                      tone: "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900 dark:bg-emerald-500/10 dark:text-emerald-300" },
                    { label: "Photographs", value: job!.summary!.photos,
                      tone: "border-violet-200 bg-violet-50 text-violet-700 dark:border-violet-900 dark:bg-violet-500/10 dark:text-violet-300" },
                    { label: "Needs Review", value: job!.summary!.check,
                      tone: "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-900 dark:bg-amber-500/10 dark:text-amber-300" },
                  ].map(({ label, value, tone }) => (
                    <div key={label} className={`rounded-lg border p-4 ${tone}`}>
                      <p className="text-2xl font-bold">{value}</p>
                      <p className="text-xs font-medium">{label}</p>
                    </div>
                  ))}
                </div>
                <a
                  href={downloadUrl(kind, jobId)}
                  className={`flex h-11 items-center justify-center gap-2 rounded-lg text-sm font-medium shadow-sm ${selected.solid}`}
                >
                  <Download className="h-4 w-4" />
                  Download ZIP
                </a>
                <Button type="button" variant="outline" onClick={removeData} className="w-full gap-2 border-red-600 bg-gradient-to-r from-red-600 to-rose-600 text-white hover:text-white hover:brightness-110">
                  <Trash2 className="h-4 w-4" />
                  Delete Data from Server
                </Button>
              </div>
            ) : busy ? (
              <div className="space-y-4 text-center">
                <Loader2 className={`mx-auto h-12 w-12 animate-spin rounded-full p-2 ${selected.soft}`} />
                <p className="text-sm font-semibold">
                  {uploading ? "Uploading file" : job?.status === "running" ? "Extracting voter records" : "Waiting in queue"}
                </p>
                <div className="h-2.5 overflow-hidden rounded-full bg-muted" role="progressbar"
                  aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100}>
                  <div className={`h-full transition-all ${selected.solid}`} style={{ width: `${percent}%` }} />
                </div>
                <p className="text-xs text-muted-foreground">
                  {percent}% complete · {job?.records ?? 0} records found
                </p>
              </div>
            ) : (
              <div className="text-center text-muted-foreground">
                <FileText className={`mx-auto h-14 w-14 rounded-full p-3 ${selected.soft}`} />
                <p className="mt-3 text-sm font-medium">No results yet</p>
                <p className="mt-1 text-xs">Upload a PDF to view the extraction summary.</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* NOTE */}
      <Card className="border-amber-200 bg-gradient-to-r from-amber-50 to-orange-50 shadow-sm dark:border-amber-900 dark:from-amber-500/10 dark:to-orange-500/5">
        <CardContent className="flex items-start gap-3 p-5">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
          <p className="text-xs leading-5 text-amber-800 dark:text-amber-300">
            Extracted data is generated automatically and may contain recognition errors. Please verify records
            marked for review. Electoral data is personal information and should be handled securely.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}