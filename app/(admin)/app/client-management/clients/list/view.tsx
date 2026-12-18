
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";

import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { GradientCard } from "@/components/ui/gradient-card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";

import {
  Boxes,
  CheckCircle,
  XCircle,
  Search,
  RefreshCcw,
  Plus,
  ChevronLeft,
  ChevronRight,
  Eye,
  Image as ImageIcon,
  Pencil,
  Trash2,
  X,
  Loader2,
  FileText,
} from "lucide-react";

const API_URL = process.env.NEXT_PUBLIC_PHP_API_URL;
const PAGE_SIZE = 6;

type ElectionBanner = {
  id: number;
  election_type: string;
  referral_code: string;
  slip_status: number;
  client_name: string;
  media_file: string | null;
  flash_image: string;
  home_images: string[];
  slip_symbol: string | null;
  created_at: string;
};

type ElectionBannerDetails = ElectionBanner & {
  party_marathi_1?: string | null;
  party_english_1?: string | null;
  candidate_marathi_1?: string | null;
  candidate_english_1?: string | null;
  symbol_marathi_1?: string | null;
  symbol_english_1?: string | null;

  party_marathi_2?: string | null;
  party_english_2?: string | null;
  candidate_marathi_2?: string | null;
  candidate_english_2?: string | null;
  symbol_marathi_2?: string | null;
  symbol_english_2?: string | null;

  party_marathi_3?: string | null;
  party_english_3?: string | null;
  candidate_marathi_3?: string | null;
  candidate_english_3?: string | null;
  symbol_marathi_3?: string | null;
  symbol_english_3?: string | null;

  party_marathi_4?: string | null;
  party_english_4?: string | null;
  candidate_marathi_4?: string | null;
  candidate_english_4?: string | null;
  symbol_marathi_4?: string | null;
  symbol_english_4?: string | null;
};

type ApiResponse = {
  success: boolean;
  message: string;
  data: ElectionBanner[];
  stats: {
    total: number;
    active: number;
    inactive: number;
  };
  pagination: {
    current_page: number;
    per_page: number;
    total_records: number;
    total_pages: number;
  };
};

type DetailResponse = {
  success: boolean;
  message: string;
  data: ElectionBannerDetails;
};

type DeleteResponse = {
  success: boolean;
  message: string;
};

const HEADER_FIELDS = [
  { key: "party_marathi", label: "Party Marathi" },
  { key: "party_english", label: "Party English" },
  { key: "candidate_marathi", label: "Candidate Marathi" },
  { key: "candidate_english", label: "Candidate English" },
  { key: "symbol_marathi", label: "Symbol Marathi" },
  { key: "symbol_english", label: "Symbol English" },
] as const;

export default function ElectionBannersPage() {
  const [banners, setBanners] = useState<ElectionBanner[]>([]);

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [page, setPage] = useState(1);

  const [stats, setStats] = useState({
    total: 0,
    active: 0,
    inactive: 0,
  });

  const [totalRecords, setTotalRecords] = useState(0);
  const [totalPages, setTotalPages] = useState(1);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Details modal
  const [selectedBanner, setSelectedBanner] =
    useState<ElectionBannerDetails | null>(null);

  const [showDetails, setShowDetails] = useState(false);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState("");

  // Delete state
  const [deleteLoading, setDeleteLoading] = useState<number | null>(null);

  const getFileUrl = (path: string | null | undefined) => {
    if (!API_URL || !path) return "";

    if (path.startsWith("http://") || path.startsWith("https://")) {
      return path;
    }

    return `${API_URL.replace(/\/$/, "")}/${path.replace(/^\//, "")}`;
  };

  // Fetch banners
  const fetchBanners = useCallback(async (signal?: AbortSignal) => {
    if (!API_URL) {
      setError("PHP API URL is not configured in .env.local.");
      setLoading(false);
      return;
    }

    setLoading(true);
    setError("");

    try {
      const params = new URLSearchParams({
        search,
        status,
        page: String(page),
        limit: String(PAGE_SIZE),
      });

      const response = await fetch(
        `${API_URL.replace(/\/$/, "")}/api/client/list.php?${params}`,
        {
          method: "GET",
          cache: "no-store",
          signal,
        }
      );

      const result: ApiResponse = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Unable to load election banners."
        );
      }

      setBanners(result.data || []);

      setStats(
        result.stats || {
          total: 0,
          active: 0,
          inactive: 0,
        }
      );

      setTotalRecords(result.pagination?.total_records || 0);

      setTotalPages(
        Math.max(1, result.pagination?.total_pages || 1)
      );

    } catch (err) {
      if (err instanceof Error && err.name === "AbortError") {
        return;
      }

      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong while loading banners."
      );
    } finally {
      if (!signal?.aborted) {
        setLoading(false);
      }
    }
  }, [search, status, page]);

  useEffect(() => {
    const controller = new AbortController();

    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchBanners(controller.signal);

    return () => controller.abort();
  }, [fetchBanners]);

  // Clear filters
  const clearFilters = () => {
    setSearch("");
    setStatus("all");
    setPage(1);
  };

  // Date formatter
  const formatDate = (date: string) => {
    if (!date) return "-";

    const parsedDate = new Date(
      date.replace(" ", "T")
    );

    if (Number.isNaN(parsedDate.getTime())) {
      return date;
    }

    return parsedDate.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  // View banner details
  const openDetails = async (id: number) => {
    if (!API_URL) return;

    setShowDetails(true);
    setDetailLoading(true);
    setDetailError("");
    setSelectedBanner(null);

    try {
      const response = await fetch(
        `${API_URL.replace(/\/$/, "")}/api/client/detail.php?id=${id}`,
        {
          method: "GET",
          cache: "no-store",
        }
      );

      const result: DetailResponse = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Unable to load banner details."
        );
      }

      setSelectedBanner(result.data);

    } catch (err) {
      setDetailError(
        err instanceof Error
          ? err.message
          : "Unable to load banner details."
      );
    } finally {
      setDetailLoading(false);
    }
  };

  // Delete banner
  const deleteBanner = async (id: number) => {
    if (!API_URL) {
        setError("API URL is not configured.");
        return;
    }

    const confirmed = window.confirm(
        "Are you sure you want to delete this election banner? This action cannot be undone."
    );

    if (!confirmed) return;

    setDeleteLoading(id);
    setError("");

    try {
        const url = `${API_URL.replace(/\/+$/, "")}/api/client/delete.php?id=${id}`;

        const response = await fetch(url, {
            method: "get",
            headers: {
                Accept: "application/json",
            },
        });

        const result: DeleteResponse = await response.json();

        console.log(result);

        if (!response.ok || !result.success) {
            throw new Error(
                result.message || `Delete failed. Status: ${response.status}`
            );
        }

        if (selectedBanner?.id === id) {
            setSelectedBanner(null);
            setShowDetails(false);
        }

        if (banners.length === 1 && page > 1) {
            setPage((current) => current - 1);
        } else {
            await fetchBanners();
        }

    } catch (err) {
        console.error("Delete API Error:", err);

        setError(
            err instanceof Error
                ? err.message
                : "Network error. Unable to connect to API."
        );
    } finally {
        setDeleteLoading(null);
    }
};

  // Dashboard statistics
  const dashboardStats = [
    {
      title: "Total banners",
      value: stats.total,
      icon: <Boxes className="h-4 w-4" />,
      variant: "primary" as const,
    },
    {
      title: "Active banners",
      value: stats.active,
      icon: <CheckCircle className="h-4 w-4" />,
      variant: "success" as const,
    },
    {
      title: "Inactive banners",
      value: stats.inactive,
      icon: <XCircle className="h-4 w-4" />,
      variant: "warning" as const,
    },
  ];

  return (
    <div className="space-y-6">

      {/* PAGE HEADER */}
      <PageHeader
        title="Election Banners"
        description="Manage election banners, candidates, parties and media."
        actions={
          <Link href="/app/client-management/clients/create">
            <Button>
              <Plus className="h-4 w-4" />
              Add Client
            </Button>
          </Link>
        }
      />

      {/* DASHBOARD STATS */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {dashboardStats.map((item) => (
          <GradientCard key={item.title} {...item} />
        ))}
      </div>

      {/* LIST CARD */}
      <Card>

        {/* SEARCH AND FILTER */}
        <CardContent className="p-5">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">

            <div className="flex flex-1 flex-col gap-3 sm:flex-row sm:items-center">

              <div className="sm:w-72">
                <Input
                  icon={<Search className="h-4 w-4" />}
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setPage(1);
                  }}
                  placeholder="Search referral, client, election..."
                />
              </div>

              <div className="sm:w-44">
                <Select
                  aria-label="Filter by status"
                  value={status}
                  onChange={(e) => {
                    setStatus(e.target.value);
                    setPage(1);
                  }}
                >
                  <option value="all">All status</option>
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </Select>
              </div>

            </div>

            <Button
              size="sm"
              variant="outline"
              onClick={clearFilters}
              disabled={!search && status === "all"}
            >
              <RefreshCcw className="h-4 w-4" />
              Reset
            </Button>

          </div>

          {/* ERROR MESSAGE */}
          {error && (
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive">
              <span>{error}</span>

              <Button
                size="sm"
                variant="outline"
                onClick={() => fetchBanners()}
              >
                Retry
              </Button>
            </div>
          )}
        </CardContent>

        {/* TABLE */}
        <CardContent className="p-0">

          {loading ? (
            <div className="flex min-h-56 items-center justify-center gap-2 text-sm text-muted-foreground">
              <Loader2 className="h-5 w-5 animate-spin" />
              Loading election banners...
            </div>
          ) : banners.length === 0 ? (
            <EmptyState
              className="m-4"
              icon={<ImageIcon className="h-8 w-8" />}
              title="No election banners found"
              description="Create a new banner or adjust your search and filters."
              action={{
                label: "Clear filters",
                onClick: clearFilters,
              }}
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="data-table w-full text-sm">

                <thead>
                  <tr className="border-b border-border bg-muted/50">

                    <th className="px-4 py-3 text-left font-medium text-muted-foreground">
                      Banner
                    </th>

                    <th className="px-4 py-3 text-left font-medium text-muted-foreground">
                      Election Type
                    </th>

                    <th className="px-4 py-3 text-left font-medium text-muted-foreground">
                      Referral Code
                    </th>

                    <th className="px-4 py-3 text-left font-medium text-muted-foreground">
                      Client Name
                    </th>

                    <th className="px-4 py-3 text-left font-medium text-muted-foreground">
                      Status
                    </th>

                    <th className="px-4 py-3 text-left font-medium text-muted-foreground">
                      Created Date
                    </th>

                    <th className="px-4 py-3 text-right font-medium text-muted-foreground">
                      Actions
                    </th>

                  </tr>
                </thead>

                <tbody>
                  {banners.map((banner) => (
                    <tr
                      key={banner.id}
                      className="border-b border-border last:border-0 hover:bg-muted/50"
                    >

                      {/* BANNER */}
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">

                          <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-lg border bg-muted">
                            {banner.flash_image ? (
                              <img
                                src={getFileUrl(banner.flash_image)}
                                alt="Banner"
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              <ImageIcon className="h-5 w-5 text-muted-foreground" />
                            )}
                          </div>

                          <div>
                            <p className="font-medium">
                              Banner #{banner.id}
                            </p>

                            <p className="text-xs text-muted-foreground">
                              {banner.home_images?.length || 0} home images
                            </p>
                          </div>

                        </div>
                      </td>

                      {/* ELECTION TYPE */}
                      <td className="px-4 py-3">
                        <Badge variant="secondary">
                          {banner.election_type}
                        </Badge>
                      </td>

                      {/* REFERRAL CODE */}
                      <td className="px-4 py-3 font-medium">
                        {banner.referral_code}
                      </td>

                      {/* CLIENT NAME */}
                      <td className="px-4 py-3">
                        {banner.client_name}
                      </td>

                      {/* STATUS */}
                      <td className="px-4 py-3">
                        {banner.slip_status === 1 ? (
                          <Badge variant="success">Active</Badge>
                        ) : (
                          <Badge variant="secondary">Inactive</Badge>
                        )}
                      </td>

                      {/* CREATED DATE */}
                      <td className="px-4 py-3 text-muted-foreground">
                        {formatDate(banner.created_at)}
                      </td>

                      {/* ACTIONS */}
                      <td className="px-4 py-3">
                        <div className="flex justify-end gap-2">

                          {/* VIEW */}
                          <Button
                            size="icon-sm"
                            variant="outline"
                            title="View Details"
                            aria-label={`View banner ${banner.id}`}
                            onClick={() => openDetails(banner.id)}
                          >
                            <Eye className="h-4 w-4" />
                          </Button>

                          {/* EDIT */}
                          <Link
                            href={`/app/client-management/clients/${banner.id}/edit`}
                            aria-label={`Edit Client ${banner.id}`}
                          >
                            <Button
                              size="icon-sm"
                              variant="outline"
                              title="Edit Client"
                            >
                              <Pencil className="h-4 w-4" />
                            </Button>
                          </Link>

                          {/* DELETE */}
                          <Button
                            size="icon-sm"
                            variant="outline"
                            title="Delete Banner"
                            aria-label={`Delete banner ${banner.id}`}
                            disabled={deleteLoading === banner.id}
                            onClick={() => deleteBanner(banner.id)}
                          >
                            {deleteLoading === banner.id ? (
                              <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                              <Trash2 className="h-4 w-4 text-destructive" />
                            )}
                          </Button>

                        </div>
                      </td>

                    </tr>
                  ))}
                </tbody>

              </table>
            </div>
          )}

        </CardContent>

        {/* PAGINATION */}
        {!loading && banners.length > 0 && (
          <div className="flex flex-col items-center justify-between gap-3 border-t border-border px-5 py-3 sm:flex-row">

            <p className="text-sm text-muted-foreground">
              Showing{" "}
              <span className="font-medium text-foreground">
                {(page - 1) * PAGE_SIZE + 1}
              </span>
              –
              <span className="font-medium text-foreground">
                {Math.min(page * PAGE_SIZE, totalRecords)}
              </span>{" "}
              of{" "}
              <span className="font-medium text-foreground">
                {totalRecords}
              </span>
            </p>

            <div className="flex items-center gap-1">

              <Button
                size="icon-sm"
                variant="outline"
                disabled={page <= 1}
                onClick={() => setPage((current) => current - 1)}
                aria-label="Previous page"
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>

              <span className="px-3 text-sm">
                Page {page} of {totalPages}
              </span>

              <Button
                size="icon-sm"
                variant="outline"
                disabled={page >= totalPages}
                onClick={() => setPage((current) => current + 1)}
                aria-label="Next page"
              >
                <ChevronRight className="h-4 w-4" />
              </Button>

            </div>
          </div>
        )}

      </Card>

      {/* VIEW DETAILS MODAL */}
      {showDetails && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-3 sm:p-5"
          onClick={() => {
            setShowDetails(false);
            setSelectedBanner(null);
          }}
        >
          <div
            className="max-h-[92vh] w-full max-w-5xl overflow-y-auto rounded-xl border bg-background shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >

            {/* MODAL HEADER */}
            <div className="sticky top-0 z-10 flex items-center justify-between border-b bg-background px-5 py-4">

              <div>
                <h2 className="text-lg font-semibold">
                  Election Banner Details
                </h2>

                <p className="text-sm text-muted-foreground">
                  Complete banner information
                </p>
              </div>

              <Button
                size="icon-sm"
                variant="outline"
                onClick={() => {
                  setShowDetails(false);
                  setSelectedBanner(null);
                }}
                aria-label="Close details"
              >
                <X className="h-4 w-4" />
              </Button>

            </div>

            {/* MODAL BODY */}
            <div className="space-y-6 p-5">

              {detailLoading ? (
                <div className="flex min-h-52 items-center justify-center gap-2">
                  <Loader2 className="h-5 w-5 animate-spin" />
                  <span className="text-sm text-muted-foreground">
                    Loading banner details...
                  </span>
                </div>
              ) : detailError ? (
                <div className="rounded-lg border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">
                  {detailError}
                </div>
              ) : selectedBanner ? (
                <>

                  {/* BASIC INFORMATION */}
                  <section>
                    <h3 className="mb-3 font-semibold">
                      Basic Information
                    </h3>

                    <div className="grid gap-4 rounded-lg border p-4 sm:grid-cols-2 lg:grid-cols-3">

                      <div>
                        <p className="text-xs text-muted-foreground">
                          Banner ID
                        </p>
                        <p className="font-medium">
                          #{selectedBanner.id}
                        </p>
                      </div>

                      <div>
                        <p className="text-xs text-muted-foreground">
                          Election Type
                        </p>
                        <p className="font-medium">
                          {selectedBanner.election_type}
                        </p>
                      </div>

                      <div>
                        <p className="text-xs text-muted-foreground">
                          Referral Code
                        </p>
                        <p className="font-medium">
                          {selectedBanner.referral_code}
                        </p>
                      </div>

                      <div>
                        <p className="text-xs text-muted-foreground">
                          Client Name
                        </p>
                        <p className="font-medium">
                          {selectedBanner.client_name}
                        </p>
                      </div>

                      <div>
                        <p className="text-xs text-muted-foreground">
                          Status
                        </p>

                        {selectedBanner.slip_status === 1 ? (
                          <Badge variant="success">Active</Badge>
                        ) : (
                          <Badge variant="secondary">Inactive</Badge>
                        )}
                      </div>

                      <div>
                        <p className="text-xs text-muted-foreground">
                          Created Date
                        </p>
                        <p className="font-medium">
                          {formatDate(selectedBanner.created_at)}
                        </p>
                      </div>

                    </div>
                  </section>

                  {/* FLASH IMAGE */}
                  {selectedBanner.flash_image && (
                    <section>
                      <h3 className="mb-3 font-semibold">
                        Flash Image
                      </h3>

                      <img
                        src={getFileUrl(selectedBanner.flash_image)}
                        alt="Flash banner"
                        className="max-h-72 w-full rounded-lg border object-contain"
                      />
                    </section>
                  )}

                  {/* HOME IMAGES */}
                  <section>
                    <h3 className="mb-3 font-semibold">
                      Home Images ({selectedBanner.home_images?.length || 0})
                    </h3>

                    {selectedBanner.home_images?.length ? (
                      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
                        {selectedBanner.home_images.map((image, index) => (
                          <a
                            key={`${image}-${index}`}
                            href={getFileUrl(image)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="overflow-hidden rounded-lg border"
                          >
                            <img
                              src={getFileUrl(image)}
                              alt={`Home image ${index + 1}`}
                              className="h-36 w-full object-cover"
                            />
                          </a>
                        ))}
                      </div>
                    ) : (
                      <p className="text-sm text-muted-foreground">
                        No home images available.
                      </p>
                    )}
                  </section>

                  {/* MEDIA FILE */}
                  {selectedBanner.media_file && (
                    <section>
                      <h3 className="mb-3 font-semibold">
                        Media File
                      </h3>

                      <a
                        href={getFileUrl(selectedBanner.media_file)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 rounded-lg border p-3 text-sm text-primary hover:bg-muted"
                      >
                        <FileText className="h-5 w-5" />
                        View / Download Media File
                      </a>
                    </section>
                  )}

                  {/* SLIP SYMBOL */}
                  {selectedBanner.slip_symbol && (
                    <section>
                      <h3 className="mb-3 font-semibold">
                        Slip Symbol
                      </h3>

                      <a
                        href={getFileUrl(selectedBanner.slip_symbol)}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <img
                          src={getFileUrl(selectedBanner.slip_symbol)}
                          alt="Slip symbol"
                          className="h-28 w-28 rounded-lg border object-contain"
                        />
                      </a>
                    </section>
                  )}

                  {/* HEADER INFORMATION */}
                  <section>
                    <h3 className="mb-3 font-semibold">
                      Candidate & Party Information
                    </h3>

                    <div className="space-y-4">

                      {[1, 2, 3, 4].map((number) => {
                        const fields = HEADER_FIELDS.map((field) => {
                          const key = `${field.key}_${number}` as keyof ElectionBannerDetails;

                          return {
                            label: field.label,
                            value: selectedBanner[key],
                          };
                        });

                        const hasData = fields.some(
                          (field) => field.value
                        );

                        if (!hasData) return null;

                        return (
                          <div
                            key={number}
                            className="rounded-lg border p-4"
                          >
                            <h4 className="mb-3 font-medium">
                              Header {number}
                            </h4>

                            <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-3">
                              {fields.map((field) => (
                                <div key={field.label}>
                                  <p className="text-xs text-muted-foreground">
                                    {field.label}
                                  </p>

                                  <p className="break-words text-sm font-medium">
                                    {field.value || "-"}
                                  </p>
                                </div>
                              ))}
                            </div>
                          </div>
                        );
                      })}

                    </div>
                  </section>

                </>
              ) : (
                <p className="py-10 text-center text-sm text-muted-foreground">
                  No banner details available.
                </p>
              )}

            </div>

            {/* MODAL FOOTER */}
            {selectedBanner && !detailLoading && (
              <div className="sticky bottom-0 flex flex-col justify-between gap-3 border-t bg-background px-5 py-4 sm:flex-row">

                <Button
                  variant="destructive"
                  onClick={() => deleteBanner(selectedBanner.id)}
                  disabled={deleteLoading === selectedBanner.id}
                >
                  {deleteLoading === selectedBanner.id ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Trash2 className="h-4 w-4" />
                  )}
                  Delete
                </Button>

                <div className="flex gap-2">

                  <Button
                    variant="outline"
                    onClick={() => {
                      setShowDetails(false);
                      setSelectedBanner(null);
                    }}
                  >
                    Close
                  </Button>

                  <Link
                    href={`/app/client-management/clients/${selectedBanner.id}/edit`}
                  >
                    <Button>
                      <Pencil className="h-4 w-4" />
                      Edit Client
                    </Button>
                  </Link>

                </div>
              </div>
            )}

          </div>
        </div>
      )}

    </div>
  );
}
