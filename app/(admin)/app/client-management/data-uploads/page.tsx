
"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";

import {
  Upload,
  RefreshCw,
  FileArchive,
  HardDrive,
  Building2,
  Calendar,
  Search,
  CheckCircle2,
  AlertCircle,
  X,
  FileCheck2,
  Files,
  CloudUpload,
  Filter,
  FolderOpen,
  Clock3,
  ArrowUpRight,
  ShieldCheck,
  FileText,
  Trash2,
} from "lucide-react";

const API_URL = process.env.NEXT_PUBLIC_PHP_API_URL;
const MAX_FILE_SIZE = 50 * 1024 * 1024;

interface Client {
  id: number;
  client_name: string;
}

interface UploadItem {
  id: number;
  client_id: number;
  client_name: string;
  file_name: string;
  file_path: string;
  file_type: string | null;
  file_size: number | null;
  uploaded_at: string;
}

interface ApiResponse<T> {
  success: boolean;
  message: string;
  data?: T;
  total?: number;
}

export default function DataUploadsPage() {
  const [uploads, setUploads] = useState<UploadItem[]>([]);
  const [clients, setClients] = useState<Client[]>([]);

  const [clientId, setClientId] = useState("");
  const [filterClientId, setFilterClientId] = useState("");

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [search, setSearch] = useState("");

  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [clientsLoading, setClientsLoading] = useState(false);

  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const [total, setTotal] = useState(0);
  const [dragging, setDragging] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // API Response Handler
  const parseResponse = async <T,>(
    response: Response
  ): Promise<ApiResponse<T>> => {
    const text = await response.text();

    let result: ApiResponse<T>;

    try {
      result = JSON.parse(text);
    } catch {
      throw new Error(
        `Invalid API response. HTTP ${response.status}: ${
          text || "Empty response"
        }`
      );
    }

    if (!response.ok || !result.success) {
      throw new Error(result.message || "API request failed.");
    }

    return result;
  };

  // Fetch Clients
  const fetchClients = useCallback(async () => {
    try {
      setClientsLoading(true);

      const response = await fetch(
        `${API_URL}/api/client/client_list.php`,
        {
          method: "GET",
          credentials: "include",
          headers: {
            Accept: "application/json",
          },
          cache: "no-store",
        }
      );

      const result = await parseResponse<Client[]>(response);
      setClients(result.data || []);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to fetch clients."
      );
    } finally {
      setClientsLoading(false);
    }
  }, []);

  // Fetch Uploads
  const fetchUploads = useCallback(async (client = "") => {
    try {
      setLoading(true);
      setError("");

      const query = client
        ? `?client_id=${encodeURIComponent(client)}`
        : "";

      const response = await fetch(
        `${API_URL}/api/upload/data-uploads-list.php${query}`,
        {
          method: "GET",
          credentials: "include",
          headers: {
            Accept: "application/json",
          },
          cache: "no-store",
        }
      );

      const result = await parseResponse<UploadItem[]>(response);

      setUploads(result.data || []);
      setTotal(result.total || 0);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to fetch uploaded files."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  // Initial API Calls
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchUploads();
    fetchClients();
  }, [fetchUploads, fetchClients]);

  // Validate Selected File
  const validateFile = (file: File): boolean => {
    setError("");
    setMessage("");

    if (!file.name.toLowerCase().endsWith(".zip")) {
      setError("Only ZIP files are allowed.");
      return false;
    }

    if (file.size > MAX_FILE_SIZE) {
      setError("Maximum file size allowed is 50 MB.");
      return false;
    }

    setSelectedFile(file);
    return true;
  };

  // File Selection
  const handleFileChange = (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];

    if (file) {
      validateFile(file);
    }
  };

  // Upload ZIP File
  const handleUpload = async (
    e: React.FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();

    setError("");
    setMessage("");

    if (!clientId || Number(clientId) < 1) {
      setError("Please select a client.");
      return;
    }

    if (!selectedFile) {
      setError("Please select a ZIP file.");
      return;
    }

    if (!selectedFile.name.toLowerCase().endsWith(".zip")) {
      setError("Only ZIP files are allowed.");
      return;
    }

    if (selectedFile.size > MAX_FILE_SIZE) {
      setError("Maximum file size allowed is 50 MB.");
      return;
    }

    const formData = new FormData();

    formData.append("client_id", clientId);
    formData.append("file", selectedFile);

    try {
      setUploading(true);

      const response = await fetch(
        `${API_URL}/api/upload/data-uploads.php`,
        {
          method: "POST",
          credentials: "include",
          body: formData,
        }
      );

      const result = await parseResponse<UploadItem>(response);

      setMessage(result.message || "ZIP uploaded successfully.");

      setSelectedFile(null);
      setClientId("");

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }

      await fetchUploads(filterClientId);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "File upload failed."
      );
    } finally {
      setUploading(false);
    }
  };

  // Filter Uploads
  const handleFilter = () => {
    fetchUploads(filterClientId);
  };

  // Clear Filters
  const handleClearFilter = () => {
    setFilterClientId("");
    setSearch("");
    fetchUploads("");
  };

  // Remove Selected File
  const removeSelectedFile = () => {
    setSelectedFile(null);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  // File Size
  const formatFileSize = (bytes: number | null) => {
    if (!bytes) return "0 KB";

    if (bytes >= 1024 * 1024) {
      return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
    }

    return `${(bytes / 1024).toFixed(2)} KB`;
  };

  // Date Format
  const formatDate = (date: string) => {
    if (!date) return "—";

    const parsed = new Date(date.replace(" ", "T"));

    if (Number.isNaN(parsed.getTime())) {
      return date;
    }

    return parsed.toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  // Search
  const filteredUploads = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    if (!keyword) return uploads;

    return uploads.filter((item) => {
      return (
        item.file_name.toLowerCase().includes(keyword) ||
        item.client_name.toLowerCase().includes(keyword) ||
        String(item.client_id).includes(keyword)
      );
    });
  }, [uploads, search]);

  const totalSize = useMemo(() => {
    return uploads.reduce(
      (sum, item) => sum + (item.file_size || 0),
      0
    );
  }, [uploads]);

  return (
    <div className="space-y-6 pb-8">

      {/* PAGE HEADER */}
      <PageHeader
        title="Data Uploads"
        description="Upload, organize and manage client data archives."
      />

      {/* ALERTS */}
      {message && (
        <div className="flex items-start gap-3 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-700 dark:text-emerald-400">
          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" />
          <p className="flex-1">{message}</p>
          <button
            type="button"
            onClick={() => setMessage("")}
            className="opacity-70 hover:opacity-100"
          >
            <X size={17} />
          </button>
        </div>
      )}

      {error && (
        <div className="flex items-start gap-3 rounded-xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive">
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
          <p className="flex-1">{error}</p>
          <button
            type="button"
            onClick={() => setError("")}
            className="opacity-70 hover:opacity-100"
          >
            <X size={17} />
          </button>
        </div>
      )}

      {/* OVERVIEW BANNER */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-slate-950 via-indigo-950 to-blue-900 p-6 text-white shadow-xl shadow-indigo-950/10 sm:p-8">
        <div className="pointer-events-none absolute -right-12 -top-24 h-72 w-72 rounded-full border-[35px] border-white/5" />
        <div className="pointer-events-none absolute -bottom-28 right-40 h-64 w-64 rounded-full bg-blue-400/10 blur-3xl" />

        <div className="relative z-10 flex flex-col justify-between gap-6 md:flex-row md:items-center">
          <div className="max-w-xl">
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-medium text-blue-100">
              <CloudUpload size={14} />
              DATA MANAGEMENT
            </div>

            <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
              Client Data Repository
            </h2>

            <p className="mt-2 text-sm leading-6 text-blue-100/80 sm:text-base">
              Securely upload and manage ZIP archives for your registered
              clients from one centralized workspace.
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-3 rounded-xl border border-white/15 bg-white/10 px-4 py-3 backdrop-blur-sm">
            <div className="rounded-lg bg-white/10 p-2.5">
              <ShieldCheck size={23} />
            </div>
            <div>
              <p className="text-sm font-semibold">Secure Upload</p>
              <p className="mt-0.5 text-xs text-blue-100/70">
                ZIP format · Max 50 MB
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* STATISTICS */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">

        <Card className="overflow-hidden border-border/70 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md">
          <CardContent className="flex items-center justify-between p-5">
            <div>
              <p className="text-sm font-medium text-muted-foreground">
                Total Uploads
              </p>
              <h3 className="mt-2 text-2xl font-bold tracking-tight">
                {total.toLocaleString("en-IN")}
              </h3>
              <p className="mt-1 text-xs text-muted-foreground">
                All uploaded archives
              </p>
            </div>
            <div className="rounded-xl bg-blue-500/10 p-3.5 text-blue-600 dark:text-blue-400">
              <FileArchive size={25} />
            </div>
          </CardContent>
        </Card>

        <Card className="overflow-hidden border-border/70 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md">
          <CardContent className="flex items-center justify-between p-5">
            <div>
              <p className="text-sm font-medium text-muted-foreground">
                Filtered Results
              </p>
              <h3 className="mt-2 text-2xl font-bold tracking-tight">
                {filteredUploads.length.toLocaleString("en-IN")}
              </h3>
              <p className="mt-1 text-xs text-muted-foreground">
                Currently displayed
              </p>
            </div>
            <div className="rounded-xl bg-violet-500/10 p-3.5 text-violet-600 dark:text-violet-400">
              <Files size={25} />
            </div>
          </CardContent>
        </Card>

        <Card className="overflow-hidden border-border/70 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md">
          <CardContent className="flex items-center justify-between p-5">
            <div>
              <p className="text-sm font-medium text-muted-foreground">
                Registered Clients
              </p>
              <h3 className="mt-2 text-2xl font-bold tracking-tight">
                {clients.length.toLocaleString("en-IN")}
              </h3>
              <p className="mt-1 text-xs text-muted-foreground">
                Available clients
              </p>
            </div>
            <div className="rounded-xl bg-emerald-500/10 p-3.5 text-emerald-600 dark:text-emerald-400">
              <Building2 size={25} />
            </div>
          </CardContent>
        </Card>

        <Card className="overflow-hidden border-border/70 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md">
          <CardContent className="flex items-center justify-between p-5">
            <div>
              <p className="text-sm font-medium text-muted-foreground">
                Total Storage
              </p>
              <h3 className="mt-2 text-2xl font-bold tracking-tight">
                {formatFileSize(totalSize)}
              </h3>
              <p className="mt-1 text-xs text-muted-foreground">
                Current loaded files
              </p>
            </div>
            <div className="rounded-xl bg-orange-500/10 p-3.5 text-orange-600 dark:text-orange-400">
              <HardDrive size={25} />
            </div>
          </CardContent>
        </Card>

      </div>

      {/* UPLOAD SECTION */}
      <Card className="overflow-hidden border-border/70 shadow-sm">
        <CardHeader className="border-b bg-muted/20 px-5 py-4 sm:px-6">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle className="flex items-center gap-2 text-lg">
                <div className="rounded-lg bg-primary/10 p-2 text-primary">
                  <Upload size={19} />
                </div>
                Upload ZIP Archive
              </CardTitle>
              <p className="mt-1 text-sm text-muted-foreground">
                Select a client and upload the corresponding ZIP file.
              </p>
            </div>

            <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-700 dark:text-emerald-400">
              <CheckCircle2 size={13} />
              ZIP Supported
            </span>
          </div>
        </CardHeader>

        <CardContent className="p-5 sm:p-6">
          <form onSubmit={handleUpload} className="space-y-5">

            <div className="grid gap-5 lg:grid-cols-2">

              {/* CLIENT SELECT */}
              <div className="space-y-2">
                <label
                  htmlFor="clientId"
                  className="flex items-center gap-1.5 text-sm font-semibold"
                >
                  <Building2 size={15} className="text-muted-foreground" />
                  Select Client
                  <span className="text-destructive">*</span>
                </label>

                <select
                  id="clientId"
                  value={clientId}
                  onChange={(e) => setClientId(e.target.value)}
                  required
                  disabled={clientsLoading || uploading}
                  className="h-11 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none transition-colors focus:border-primary focus:ring-2 focus:ring-primary/15 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <option value="">
                    {clientsLoading
                      ? "Loading clients..."
                      : clients.length === 0
                      ? "No clients available"
                      : "Choose a client"}
                  </option>

                  {clients.map((client) => (
                    <option key={client.id} value={client.id}>
                      {client.client_name} (ID: {client.id})
                    </option>
                  ))}
                </select>

                <p className="text-xs text-muted-foreground">
                  Choose the client associated with this data archive.
                </p>
              </div>

              {/* FILE SELECT */}
              <div className="space-y-2">
                <label
                  htmlFor="zipFile"
                  className="flex items-center gap-1.5 text-sm font-semibold"
                >
                  <FileArchive size={15} className="text-muted-foreground" />
                  ZIP File
                  <span className="text-destructive">*</span>
                </label>

                <div
                  onDragOver={(e) => {
                    e.preventDefault();
                    if (!uploading) setDragging(true);
                  }}
                  onDragLeave={(e) => {
                    e.preventDefault();
                    setDragging(false);
                  }}
                  onDrop={(e) => {
                    e.preventDefault();
                    setDragging(false);

                    if (uploading) return;

                    const file = e.dataTransfer.files?.[0];
                    if (file) validateFile(file);

                    if (fileInputRef.current) {
                      fileInputRef.current.value = "";
                    }
                  }}
                  onClick={() => {
                    if (!uploading) fileInputRef.current?.click();
                  }}
                  className={`group flex min-h-[88px] cursor-pointer items-center gap-4 rounded-xl border-2 border-dashed px-4 py-4 transition-all ${
                    dragging
                      ? "border-primary bg-primary/10"
                      : "border-border bg-muted/20 hover:border-primary/50 hover:bg-primary/5"
                  } ${uploading ? "cursor-not-allowed opacity-50" : ""}`}
                >
                  <div className="rounded-xl bg-primary/10 p-3 text-primary transition-transform group-hover:scale-105">
                    <CloudUpload size={25} />
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold">
                      Drop ZIP file here or{" "}
                      <span className="text-primary">browse</span>
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      ZIP only · Maximum file size 50 MB
                    </p>
                  </div>

                  <ArrowUpRight
                    size={18}
                    className="text-muted-foreground"
                  />

                  <input
                    ref={fileInputRef}
                    id="zipFile"
                    type="file"
                    accept=".zip,application/zip"
                    required
                    disabled={uploading}
                    onChange={handleFileChange}
                    onClick={(e) => {
                      (e.currentTarget as HTMLInputElement).value = "";
                    }}
                    className="hidden"
                  />
                </div>
              </div>
            </div>

            {/* SELECTED FILE */}
            {selectedFile && (
              <div className="flex flex-col gap-3 rounded-xl border border-primary/20 bg-primary/[0.04] p-4 sm:flex-row sm:items-center">
                <div className="flex min-w-0 flex-1 items-center gap-3">
                  <div className="rounded-lg bg-orange-500/10 p-3 text-orange-600">
                    <FileArchive size={23} />
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold">
                      {selectedFile.name}
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {formatFileSize(selectedFile.size)} · ZIP Archive
                    </p>
                  </div>

                  <span className="hidden items-center gap-1 rounded-full bg-emerald-500/10 px-2.5 py-1 text-xs font-medium text-emerald-700 dark:text-emerald-400 sm:inline-flex">
                    <FileCheck2 size={13} />
                    Ready
                  </span>
                </div>

                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  disabled={uploading}
                  onClick={removeSelectedFile}
                  className="w-full sm:w-auto"
                >
                  <Trash2 size={14} className="mr-2" />
                  Remove
                </Button>
              </div>
            )}

            {/* UPLOAD FOOTER */}
            <div className="flex flex-col gap-3 border-t pt-5 sm:flex-row sm:items-center sm:justify-between">
              <p className="flex items-center gap-2 text-xs text-muted-foreground">
                <ShieldCheck size={15} className="text-emerald-600" />
                Make sure the ZIP archive belongs to the selected client.
              </p>

              <Button
                type="submit"
                disabled={
                  uploading ||
                  clientsLoading ||
                  clients.length === 0 ||
                  !selectedFile ||
                  !clientId
                }
                className="h-11 w-full px-6 shadow-sm sm:w-auto"
              >
                {uploading ? (
                  <>
                    <RefreshCw
                      size={16}
                      className="mr-2 animate-spin"
                    />
                    Uploading...
                  </>
                ) : (
                  <>
                    <Upload size={16} className="mr-2" />
                    Upload ZIP File
                  </>
                )}
              </Button>
            </div>

          </form>
        </CardContent>
      </Card>

      {/* UPLOADED FILES */}
      <Card className="overflow-hidden border-border/70 shadow-sm">

        <CardHeader className="border-b bg-muted/20 px-5 py-4 sm:px-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle className="flex items-center gap-2 text-lg">
                <div className="rounded-lg bg-blue-500/10 p-2 text-blue-600 dark:text-blue-400">
                  <FolderOpen size={19} />
                </div>
                Uploaded Files
                <span className="rounded-full bg-muted px-2.5 py-0.5 text-xs font-semibold text-muted-foreground">
                  {filteredUploads.length}
                </span>
              </CardTitle>

              <p className="mt-1 text-sm text-muted-foreground">
                View and search all client ZIP archives.
              </p>
            </div>

            <Button
              variant="outline"
              size="sm"
              onClick={() => fetchUploads(filterClientId)}
              disabled={loading}
              className="w-full sm:w-auto"
            >
              <RefreshCw
                size={15}
                className={`mr-2 ${loading ? "animate-spin" : ""}`}
              />
              Refresh
            </Button>
          </div>
        </CardHeader>

        <CardContent className="space-y-5 p-5 sm:p-6">

          {/* SEARCH AND FILTER */}
          <div className="rounded-xl border bg-muted/20 p-3 sm:p-4">
            <div className="grid gap-3 lg:grid-cols-[1fr_240px_auto_auto]">

              <div className="relative">
                <Search
                  size={17}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
                />

                <Input
                  placeholder="Search file name, client or ID..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="h-10 bg-background pl-10"
                />
              </div>

              <div className="relative">
                <Filter
                  size={15}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
                />

                <select
                  value={filterClientId}
                  onChange={(e) => setFilterClientId(e.target.value)}
                  disabled={clientsLoading}
                  className="h-10 w-full appearance-none rounded-md border border-input bg-background pl-9 pr-3 text-sm outline-none transition-colors focus:border-primary focus:ring-2 focus:ring-primary/15 disabled:opacity-50"
                >
                  <option value="">All Clients</option>

                  {clients.map((client) => (
                    <option key={client.id} value={client.id}>
                      {client.client_name}
                    </option>
                  ))}
                </select>
              </div>

              <Button
                onClick={handleFilter}
                disabled={loading}
                className="h-10"
              >
                <Filter size={15} className="mr-2" />
                Apply Filter
              </Button>

              <Button
                variant="outline"
                onClick={handleClearFilter}
                disabled={loading}
                className="h-10"
              >
                <X size={15} className="mr-2" />
                Clear
              </Button>

            </div>
          </div>

          {/* TABLE */}
          {loading ? (
            <div className="flex flex-col items-center justify-center py-16">
              <div className="rounded-full bg-primary/10 p-4 text-primary">
                <RefreshCw size={25} className="animate-spin" />
              </div>
              <p className="mt-4 text-sm font-medium">
                Loading uploaded files...
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                Please wait while we fetch your data.
              </p>
            </div>
          ) : filteredUploads.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-xl border border-dashed bg-muted/10 px-4 py-14 text-center">
              <div className="rounded-2xl bg-muted p-4 text-muted-foreground">
                <FolderOpen size={30} />
              </div>
              <h3 className="mt-4 text-base font-semibold">
                No uploaded files found
              </h3>
              <p className="mt-1 max-w-sm text-sm text-muted-foreground">
                {search || filterClientId
                  ? "Try changing your search keyword or client filter."
                  : "Uploaded ZIP archives will appear here once you upload them."}
              </p>

              {(search || filterClientId) && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleClearFilter}
                  className="mt-4"
                >
                  Clear Filters
                </Button>
              )}
            </div>
          ) : (
            <div className="overflow-hidden rounded-xl border">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[850px] text-left text-sm">

                  <thead>
                    <tr className="border-b bg-muted/50">
                      <th className="w-16 px-4 py-3.5 font-semibold text-muted-foreground">
                        #
                      </th>
                      <th className="px-4 py-3.5 font-semibold text-muted-foreground">
                        Client
                      </th>
                      <th className="px-4 py-3.5 font-semibold text-muted-foreground">
                        File Name
                      </th>
                      <th className="px-4 py-3.5 font-semibold text-muted-foreground">
                        File Type
                      </th>
                      <th className="px-4 py-3.5 font-semibold text-muted-foreground">
                        File Size
                      </th>
                      <th className="px-4 py-3.5 font-semibold text-muted-foreground">
                        Upload Date
                      </th>
                    </tr>
                  </thead>

                  <tbody>
                    {filteredUploads.map((item, index) => (
                      <tr
                        key={item.id}
                        className="border-b last:border-0 transition-colors hover:bg-muted/30"
                      >
                        <td className="px-4 py-4 text-muted-foreground">
                          {index + 1}
                        </td>

                        <td className="px-4 py-4">
                          <div className="flex items-center gap-3">
                            <div className="rounded-lg bg-blue-500/10 p-2 text-blue-600 dark:text-blue-400">
                              <Building2 size={18} />
                            </div>

                            <div className="min-w-0">
                              <p className="max-w-[180px] truncate font-semibold">
                                {item.client_name}
                              </p>
                              <p className="mt-0.5 text-xs text-muted-foreground">
                                Client ID: {item.client_id}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="px-4 py-4">
                          <div className="flex items-center gap-3">
                            <div className="rounded-lg bg-orange-500/10 p-2 text-orange-600">
                              <FileArchive size={19} />
                            </div>

                            <div className="min-w-0">
                              <p
                                title={item.file_name}
                                className="max-w-[230px] truncate font-semibold"
                              >
                                {item.file_name}
                              </p>
                              <p className="mt-0.5 text-xs text-muted-foreground">
                                Archive #{item.id}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="px-4 py-4">
                          <span className="inline-flex items-center gap-1.5 rounded-md border border-orange-500/20 bg-orange-500/10 px-2.5 py-1 text-xs font-semibold text-orange-700 dark:text-orange-400">
                            <FileText size={13} />
                            {item.file_type || "ZIP"}
                          </span>
                        </td>

                        <td className="px-4 py-4 font-medium tabular-nums">
                          {formatFileSize(item.file_size)}
                        </td>

                        <td className="px-4 py-4">
                          <div className="flex items-center gap-2 text-muted-foreground">
                            <Calendar
                              size={15}
                              className="shrink-0"
                            />
                            <span className="whitespace-nowrap text-xs">
                              {formatDate(item.uploaded_at)}
                            </span>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>

                </table>
              </div>
            </div>
          )}

          {/* TABLE FOOTER */}
          <div className="flex flex-col gap-2 border-t pt-4 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
            <p>
              Showing{" "}
              <span className="font-semibold text-foreground">
                {filteredUploads.length}
              </span>{" "}
              of{" "}
              <span className="font-semibold text-foreground">
                {total}
              </span>{" "}
              uploads
            </p>

            <p className="flex items-center gap-1.5">
              <Clock3 size={13} />
              Data is fetched directly from your server.
            </p>
          </div>

        </CardContent>
      </Card>

    </div>
  );
}
