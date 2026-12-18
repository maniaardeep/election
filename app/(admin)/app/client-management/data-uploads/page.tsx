
"use client";

import { useCallback, useEffect, useState } from "react";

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
} from "lucide-react";

const API_URL = process.env.NEXT_PUBLIC_PHP_API_URL;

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

    if (selectedFile.size > 50 * 1024 * 1024) {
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

      const fileInput = document.getElementById(
        "zipFile"
      ) as HTMLInputElement | null;

      if (fileInput) {
        fileInput.value = "";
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

  // File Size
  const formatFileSize = (bytes: number | null) => {
    if (!bytes) return "0 KB";

    if (bytes >= 1024 * 1024) {
      return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
    }

    return `${(bytes / 1024).toFixed(2)} KB`;
  };

  // Search
  const filteredUploads = uploads.filter((item) => {
    const keyword = search.toLowerCase();

    return (
      item.file_name.toLowerCase().includes(keyword) ||
      item.client_name.toLowerCase().includes(keyword) ||
      String(item.client_id).includes(keyword)
    );
  });

  return (
    <div className="space-y-6">

      {/* Page Header */}
      <PageHeader
        title="Data Uploads"
        description="Upload and manage client ZIP files."
      />

      {/* Alerts */}
      {message && (
        <div className="rounded-md border border-green-500/30 bg-green-500/5 p-3 text-sm text-green-700">
          {message}
        </div>
      )}

      {error && (
        <div className="rounded-md border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">
          {error}
        </div>
      )}

      {/* Statistics */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">

        <Card>
          <CardContent className="flex items-center justify-between p-5">
            <div>
              <p className="text-sm text-muted-foreground">
                Total Uploads
              </p>
              <h2 className="mt-2 text-2xl font-bold">
                {total}
              </h2>
            </div>

            <div className="rounded-lg bg-primary/10 p-3 text-primary">
              <FileArchive size={24} />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center justify-between p-5">
            <div>
              <p className="text-sm text-muted-foreground">
                Filtered Results
              </p>
              <h2 className="mt-2 text-2xl font-bold">
                {filteredUploads.length}
              </h2>
            </div>

            <div className="rounded-lg bg-purple-500/10 p-3 text-purple-600">
              <Building2 size={24} />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center justify-between p-5">
            <div>
              <p className="text-sm text-muted-foreground">
                Supported Format
              </p>
              <h2 className="mt-2 text-2xl font-bold">
                ZIP
              </h2>
            </div>

            <div className="rounded-lg bg-orange-500/10 p-3 text-orange-600">
              <HardDrive size={24} />
            </div>
          </CardContent>
        </Card>

      </div>

      {/* Upload ZIP */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Upload size={20} />
            Upload ZIP File
          </CardTitle>
        </CardHeader>

        <CardContent>
          <form onSubmit={handleUpload} className="space-y-4">

            <div className="grid gap-4 md:grid-cols-2">

              {/* Client Dropdown */}
              <div>
                <label
                  htmlFor="clientId"
                  className="mb-2 block text-sm font-medium"
                >
                  Select Client
                  <span className="ml-1 text-destructive">*</span>
                </label>

                <select
                  id="clientId"
                  value={clientId}
                  onChange={(e) => setClientId(e.target.value)}
                  required
                  disabled={clientsLoading || uploading}
                  className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <option value="">
                    {clientsLoading
                      ? "Loading clients..."
                      : clients.length === 0
                      ? "No clients available"
                      : "Select Client"}
                  </option>

                  {clients.map((client) => (
                    <option key={client.id} value={client.id}>
                      {client.client_name} (ID: {client.id})
                    </option>
                  ))}
                </select>

                <p className="mt-1 text-xs text-muted-foreground">
                  Select the client for this ZIP upload.
                </p>
              </div>

              {/* ZIP File */}
              <div>
                <label
                  htmlFor="zipFile"
                  className="mb-2 block text-sm font-medium"
                >
                  Select ZIP File
                  <span className="ml-1 text-destructive">*</span>
                </label>

                <input
                  id="zipFile"
                  type="file"
                  accept=".zip,application/zip"
                  required
                  onChange={(e) =>
                    setSelectedFile(e.target.files?.[0] || null)
                  }
                  className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm file:mr-3 file:rounded-md file:border-0 file:bg-primary/10 file:px-3 file:py-2 file:text-sm file:font-medium file:text-primary"
                />

                <p className="mt-1 text-xs text-muted-foreground">
                  Only ZIP files. Maximum size: 50 MB.
                </p>
              </div>

            </div>

            {/* Selected File */}
            {selectedFile && (
              <div className="flex items-center gap-3 rounded-md border bg-muted/30 p-3">

                <FileArchive
                  size={24}
                  className="text-primary"
                />

                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">
                    {selectedFile.name}
                  </p>

                  <p className="text-xs text-muted-foreground">
                    {formatFileSize(selectedFile.size)}
                  </p>
                </div>

                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  disabled={uploading}
                  onClick={() => {
                    setSelectedFile(null);

                    const input = document.getElementById(
                      "zipFile"
                    ) as HTMLInputElement | null;

                    if (input) input.value = "";
                  }}
                >
                  Remove
                </Button>

              </div>
            )}

            {/* Submit */}
            <div className="flex justify-end">
              <Button
                type="submit"
                disabled={
                  uploading ||
                  clientsLoading ||
                  clients.length === 0
                }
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
                    Upload ZIP
                  </>
                )}
              </Button>
            </div>

          </form>
        </CardContent>
      </Card>

      {/* Uploaded Files */}
      <Card>

        <CardHeader className="flex flex-row items-center justify-between gap-4">
          <CardTitle>
            Uploaded Files ({filteredUploads.length})
          </CardTitle>

          <Button
            variant="outline"
            size="sm"
            onClick={() => fetchUploads(filterClientId)}
            disabled={loading}
          >
            <RefreshCw
              size={15}
              className={`mr-2 ${loading ? "animate-spin" : ""}`}
            />
            Refresh
          </Button>
        </CardHeader>

        <CardContent className="space-y-4">

          {/* Search and Filter */}
          <div className="grid gap-3 md:grid-cols-[1fr_220px_auto_auto]">

            <div className="relative">
              <Search
                size={16}
                className="absolute left-3 top-3 text-muted-foreground"
              />

              <Input
                placeholder="Search files or clients..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9"
              />
            </div>

            {/* Filter Client Dropdown */}
            <select
              value={filterClientId}
              onChange={(e) => setFilterClientId(e.target.value)}
              disabled={clientsLoading}
              className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-ring"
            >
              <option value="">All Clients</option>

              {clients.map((client) => (
                <option key={client.id} value={client.id}>
                  {client.client_name} (ID: {client.id})
                </option>
              ))}
            </select>

            <Button
              onClick={handleFilter}
              disabled={loading}
            >
              Filter
            </Button>

            <Button
              variant="outline"
              onClick={() => {
                setFilterClientId("");
                fetchUploads("");
              }}
              disabled={loading}
            >
              Clear
            </Button>

          </div>

          {/* Loading */}
          {loading ? (
            <p className="py-8 text-center text-sm text-muted-foreground">
              Loading uploaded files...
            </p>
          ) : filteredUploads.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted-foreground">
              No uploaded files found.
            </p>
          ) : (

            /* Table */
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">

                <thead>
                  <tr className="border-b bg-muted/50">
                    <th className="p-3 font-medium">#</th>
                    <th className="p-3 font-medium">Client</th>
                    <th className="p-3 font-medium">File Name</th>
                    <th className="p-3 font-medium">File Type</th>
                    <th className="p-3 font-medium">File Size</th>
                    <th className="p-3 font-medium">Upload Date</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredUploads.map((item, index) => (
                    <tr
                      key={item.id}
                      className="border-b last:border-0 hover:bg-muted/30"
                    >

                      <td className="p-3">
                        {index + 1}
                      </td>

                      <td className="p-3">
                        <div className="flex items-center gap-2">
                          <Building2
                            size={17}
                            className="text-muted-foreground"
                          />

                          <div>
                            <p className="font-medium">
                              {item.client_name}
                            </p>

                            <p className="text-xs text-muted-foreground">
                              ID: {item.client_id}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="p-3">
                        <div className="flex items-center gap-2">
                          <FileArchive
                            size={19}
                            className="shrink-0 text-orange-500"
                          />

                          <span className="max-w-[220px] truncate font-medium">
                            {item.file_name}
                          </span>
                        </div>
                      </td>

                      <td className="p-3 text-muted-foreground">
                        {item.file_type || "ZIP"}
                      </td>

                      <td className="p-3">
                        {formatFileSize(item.file_size)}
                      </td>

                      <td className="p-3 text-muted-foreground">
                        <div className="flex items-center gap-2">
                          <Calendar size={15} />

                          {new Date(
                            item.uploaded_at.replace(" ", "T")
                          ).toLocaleString()}
                        </div>
                      </td>

                    </tr>
                  ))}
                </tbody>

              </table>
            </div>
          )}

          {/* Footer */}
          <div className="border-t pt-4 text-sm text-muted-foreground">
            Showing {filteredUploads.length} of {total} uploads
          </div>

        </CardContent>
      </Card>

    </div>
  );
}
