
/* eslint-disable @next/next/no-img-element */
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { FormEvent, ReactNode } from "react";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";

import {
  Users,
  CheckCircle2,
  XCircle,
  Image as ImageIcon,
  Search,
  RefreshCw,
  Plus,
  ChevronLeft,
  ChevronRight,
  Eye,
  Pencil,
  Trash2,
  X,
  Loader2,
  FileText,
  LayoutGrid,
  Layers,
  Filter,
  ChevronDown,
  Sparkles,
  ShieldCheck,
  ArrowUpRight,
  MoreHorizontal,
  CalendarDays,
  Hash,
  Building2,
  Images,
  ExternalLink,
  Save,
  Upload,
  FileImage,
} from "lucide-react";

const API_URL = process.env.NEXT_PUBLIC_PHP_API_URL;
const PAGE_SIZE = 6;

const ELECTION_TYPES = [
  "Vidhan Sabha",
  "Vidhan Parishad",
  "Municipal Corporation",
  "Municipal Council",
  "Nagar Panchayat",
  "Zilla Parishad",
  "Gram Panchayat",
  "Panchayat Samiti",
];

const SINGLE_HEADER_ELECTIONS = [
  "Vidhan Sabha",
  "Vidhan Parishad",
];

const HEADER_FIELDS = [
  { key: "party_marathi", label: "Party Name (Marathi)", placeholder: "पक्षाचे नाव" },
  { key: "party_english", label: "Party Name (English)", placeholder: "Party name" },
  { key: "candidate_marathi", label: "Candidate Name (Marathi)", placeholder: "उमेदवाराचे नाव" },
  { key: "candidate_english", label: "Candidate Name (English)", placeholder: "Candidate name" },
  { key: "symbol_marathi", label: "Symbol Name (Marathi)", placeholder: "निवडणूक चिन्ह" },
  { key: "symbol_english", label: "Symbol Name (English)", placeholder: "Election symbol" },
] as const;

type HeaderFieldKey =
  | "party_marathi"
  | "party_english"
  | "candidate_marathi"
  | "candidate_english"
  | "symbol_marathi"
  | "symbol_english";

type BannerForm = {
  election_type: string;
  referral_code: string;
  slip_status: string;
  client_name: string;
  [key: string]: string;
};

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

type BannerDetails = ElectionBanner & BannerForm;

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
  data: BannerDetails;
};

const INITIAL_FORM: BannerForm = {
  election_type: "",
  referral_code: "",
  slip_status: "1",
  client_name: "",
};

function createInitialForm(): BannerForm {
  const form = { ...INITIAL_FORM };

  for (let header = 1; header <= 4; header++) {
    HEADER_FIELDS.forEach((field) => {
      form[`${field.key}_${header}`] = "";
    });
  }

  return form;
}

type ModalMode = "add" | "edit" | null;

export default function ElectionBannersPage() {
  const [banners, setBanners] = useState<ElectionBanner[]>([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [viewMode, setViewMode] = useState<"grid" | "list">("list");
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
  const [deleteLoading, setDeleteLoading] = useState<number | null>(null);
  const [showMenu, setShowMenu] = useState<number | null>(null);

  const [modalMode, setModalMode] = useState<ModalMode>(null);
  const [editingId, setEditingId] = useState<number | null>(null);

  const [detailBanner, setDetailBanner] = useState<BannerDetails | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState("");

  const getFileUrl = (path: string | null | undefined) => {
    if (!API_URL || !path) return "";

    if (path.startsWith("http://") || path.startsWith("https://")) {
      return path;
    }

    return `${API_URL.replace(/\/+$/, "")}/${path.replace(/^\/+/, "")}`;
  };

  // FETCH CLIENT LIST
  const fetchBanners = useCallback(
    async (signal?: AbortSignal) => {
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
          `${API_URL.replace(/\/+$/, "")}/api/client/list.php?${params}`,
          {
          credentials: "include",
            method: "GET",
            cache: "no-store",
            signal,
            headers: { Accept: "application/json" },
          }
        );

        const result: ApiResponse = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(result.message || "Unable to load clients.");
        }

        setBanners(result.data || []);
        setStats(result.stats || { total: 0, active: 0, inactive: 0 });
        setTotalRecords(result.pagination?.total_records || 0);
        setTotalPages(Math.max(1, result.pagination?.total_pages || 1));
      } catch (err) {
        if (err instanceof Error && err.name === "AbortError") return;

        setError(
          err instanceof Error ? err.message : "Unable to load clients."
        );
      } finally {
        if (!signal?.aborted) setLoading(false);
      }
    },
    [search, status, page]
  );

  useEffect(() => {
    const controller = new AbortController();
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchBanners(controller.signal);
    return () => controller.abort();
  }, [fetchBanners]);

  const formatDate = (date: string) => {
    if (!date) return "-";

    const parsed = new Date(date.replace(" ", "T"));

    if (Number.isNaN(parsed.getTime())) return date;

    return parsed.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const openAddModal = () => {
    setEditingId(null);
    setModalMode("add");
    setShowMenu(null);
  };

  const openEditModal = (id: number) => {
    setEditingId(id);
    setModalMode("edit");
    setShowMenu(null);
  };

  const closeFormModal = () => {
    setModalMode(null);
    setEditingId(null);
  };

  const handleFormSuccess = async () => {
    closeFormModal();
    setPage(1);
    setSearch("");
    setStatus("all");

    // Fetch after filter state has been reset.
    // The useEffect will also fetch when dependencies change.
    await fetchBanners();
  };

  // FETCH DETAILS
  const openDetails = async (id: number) => {
    if (!API_URL) {
      setDetailError("PHP API URL is not configured.");
      setDetailBanner(null);
      return;
    }

    setShowMenu(null);
    setDetailBanner(null);
    setDetailError("");
    setDetailLoading(true);

    try {
      const response = await fetch(
        `${API_URL.replace(/\/+$/, "")}/api/client/detail.php?id=${id}`,
        {
          credentials: "include", cache: "no-store" }
      );

      const result: DetailResponse = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to load details.");
      }

      setDetailBanner(result.data);
    } catch (err) {
      setDetailError(
        err instanceof Error ? err.message : "Unable to load details."
      );
    } finally {
      setDetailLoading(false);
    }
  };

  // DELETE CLIENT
  const deleteBanner = async (id: number) => {
    if (!API_URL) {
      setError("PHP API URL is not configured.");
      return;
    }

    setShowMenu(null);

    if (
      !window.confirm(
        "Are you sure you want to delete this client? This action cannot be undone."
      )
    ) {
      return;
    }

    setDeleteLoading(id);
    setError("");

    try {
      const response = await fetch(
        `${API_URL.replace(/\/+$/, "")}/api/client/delete.php?id=${id}`,
        {
          credentials: "include",
          method: "GET",
          headers: { Accept: "application/json" },
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to delete client.");
      }

      if (detailBanner?.id === id) {
        setDetailBanner(null);
      }

      if (banners.length === 1 && page > 1) {
        setPage((current) => current - 1);
      } else {
        await fetchBanners();
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to delete client."
      );
    } finally {
      setDeleteLoading(null);
    }
  };

  const pageImages = useMemo(
    () =>
      banners.reduce(
        (total, banner) => total + (banner.home_images?.length || 0),
        0
      ),
    [banners]
  );

  const dashboardStats = [
    {
      title: "Total Clients",
      value: stats.total,
      description: "Registered election clients",
      icon: <Users className="h-5 w-5" />,
      iconClass: "bg-indigo-50 text-indigo-600",
    },
    {
      title: "Active Clients",
      value: stats.active,
      description: "Currently operational",
      icon: <CheckCircle2 className="h-5 w-5" />,
      iconClass: "bg-emerald-50 text-emerald-600",
    },
    {
      title: "Inactive Clients",
      value: stats.inactive,
      description: "Currently disabled",
      icon: <XCircle className="h-5 w-5" />,
      iconClass: "bg-rose-50 text-rose-600",
    },
    {
      title: "Home Images",
      value: pageImages,
      description: "Images on current page",
      icon: <Images className="h-5 w-5" />,
      iconClass: "bg-violet-50 text-violet-600",
    },
  ];

  const clearFilters = () => {
    setSearch("");
    setStatus("all");
    setPage(1);
  };

  return (
    <div className="min-h-screen space-y-6 pb-10">

      {/* PAGE HEADER */}
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2 text-xs text-muted-foreground">
            <span>Dashboard</span>
            <span>/</span>
            <span>Client Management</span>
            <span>/</span>
            <span className="font-medium text-foreground">Clients</span>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden rounded-xl bg-indigo-600 p-3 text-white shadow-lg shadow-indigo-600/20 sm:block">
              <Users className="h-6 w-6" />
            </div>

            <div>
              <h1 className="text-2xl font-bold tracking-tight">
                Client Management
              </h1>
              <p className="mt-1 text-sm text-muted-foreground">
                Manage election clients, banners, candidates, parties and media.
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button variant="outline" onClick={clearFilters}>
            <RefreshCw className="mr-2 h-4 w-4" />
            Reset
          </Button>

          <Button
            onClick={openAddModal}
            className="bg-indigo-600 text-white hover:bg-indigo-700"
          >
            <Plus className="mr-2 h-4 w-4" />
            Add Client
          </Button>
        </div>
      </div>

      {/* OVERVIEW BANNER */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-slate-950 via-indigo-950 to-indigo-800 p-6 text-white shadow-lg">
        <div className="relative z-10 flex flex-col justify-between gap-5 md:flex-row md:items-center">
          <div>
            <div className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-indigo-200">
              <Sparkles className="h-4 w-4" />
              Election Client Control Center
            </div>

            <h2 className="text-xl font-bold sm:text-2xl">
              Manage your election clients
            </h2>

            <p className="mt-2 max-w-xl text-sm leading-relaxed text-indigo-100/80">
              Manage election banners, candidate information, party symbols
              and client media from one centralized dashboard.
            </p>
          </div>

          <div className="flex items-center gap-3 rounded-xl border border-white/15 bg-white/10 p-4 backdrop-blur-sm">
            <div className="rounded-lg bg-emerald-400/15 p-2.5 text-emerald-300">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <div>
              <p className="text-sm font-semibold">System Overview</p>
              <p className="mt-1 text-xs text-indigo-100/70">
                {stats.active} active clients
              </p>
            </div>
            <ArrowUpRight className="ml-3 h-5 w-5 text-indigo-200" />
          </div>
        </div>

        <div className="pointer-events-none absolute -right-12 -top-24 h-72 w-72 rounded-full border border-white/10" />
        <div className="pointer-events-none absolute -right-4 -top-16 h-52 w-52 rounded-full border border-white/10" />
      </div>

      {/* STATISTICS */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {dashboardStats.map((item) => (
          <StatCard key={item.title} {...item} />
        ))}
      </div>

      {/* CLIENT DIRECTORY */}
      <Card className="overflow-visible border-border/70 shadow-sm">
        <div className="space-y-4 border-b p-5">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-lg font-bold">Client Directory</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Browse and manage all registered election clients.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <div className="flex rounded-lg border bg-muted/30 p-1">
                <button
                  type="button"
                  onClick={() => setViewMode("grid")}
                  className={`rounded-md p-2 transition ${
                    viewMode === "grid"
                      ? "bg-background text-indigo-600 shadow-sm"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                  aria-label="Grid view"
                >
                  <LayoutGrid className="h-4 w-4" />
                </button>

                <button
                  type="button"
                  onClick={() => setViewMode("list")}
                  className={`rounded-md p-2 transition ${
                    viewMode === "list"
                      ? "bg-background text-indigo-600 shadow-sm"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                  aria-label="List view"
                >
                  <Layers className="h-4 w-4" />
                </button>
              </div>

              <Button
                variant="outline"
                size="sm"
                onClick={() => fetchBanners()}
                disabled={loading}
              >
                <RefreshCw
                  className={`mr-2 h-4 w-4 ${loading ? "animate-spin" : ""}`}
                />
                Refresh
              </Button>
            </div>
          </div>

          <div className="flex flex-col gap-3 md:flex-row">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search referral code, client name or election type..."
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                className="h-10 pl-9"
              />
            </div>

            <div className="relative md:w-48">
              <Filter className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <select
                aria-label="Filter clients by status"
                value={status}
                onChange={(e) => {
                  setStatus(e.target.value);
                  setPage(1);
                }}
                className="h-10 w-full appearance-none rounded-md border border-input bg-background pl-9 pr-9 text-sm outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="all">All Clients</option>
                <option value="active">Active Only</option>
                <option value="inactive">Inactive Only</option>
              </select>
              <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            </div>

            <Button
              variant="outline"
              className="h-10"
              onClick={clearFilters}
              disabled={!search && status === "all"}
            >
              <X className="mr-2 h-4 w-4" />
              Clear
            </Button>
          </div>
        </div>

        {error && (
          <div className="mx-5 mt-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive">
            <span>{error}</span>
            <Button size="sm" variant="outline" onClick={() => fetchBanners()}>
              Retry
            </Button>
          </div>
        )}

        {loading ? (
          <div className="flex min-h-64 items-center justify-center gap-3 text-sm text-muted-foreground">
            <Loader2 className="h-5 w-5 animate-spin text-indigo-600" />
            Loading clients...
          </div>
        ) : banners.length === 0 ? (
          <div className="p-4">
            <EmptyState
              icon={<Users className="h-8 w-8" />}
              title="No clients found"
              description="Try another search term or clear your filters."
              action={{ label: "Clear filters", onClick: clearFilters }}
            />
          </div>
        ) : (
          <>
            {viewMode === "grid" && (
              <div className="grid gap-4 p-5 md:grid-cols-2 xl:grid-cols-3">
                {banners.map((banner) => (
                  <div
                    key={banner.id}
                    className="group relative overflow-visible rounded-xl border border-border/80 bg-background transition-all duration-200 hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-lg"
                  >
                    <div className="flex items-start justify-between gap-3 p-4">
                      <div className="flex min-w-0 items-center gap-3">
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl border bg-indigo-50">
                          {banner.flash_image ? (
                            <img
                              src={getFileUrl(banner.flash_image)}
                              alt={banner.client_name}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <ImageIcon className="h-6 w-6 text-indigo-600" />
                          )}
                        </div>

                        <div className="min-w-0">
                          <h3 className="truncate font-bold">
                            {banner.client_name || "Unnamed Client"}
                          </h3>
                          <p className="mt-1 text-xs text-muted-foreground">
                            Client ID: #{banner.id}
                          </p>
                        </div>
                      </div>

                      <div className="relative">
                        <button
                          type="button"
                          onClick={() =>
                            setShowMenu(showMenu === banner.id ? null : banner.id)
                          }
                          className="rounded-lg p-2 text-muted-foreground transition hover:bg-muted"
                          aria-label="More actions"
                        >
                          <MoreHorizontal className="h-5 w-5" />
                        </button>

                        {showMenu === banner.id && (
                          <>
                            <button
                              type="button"
                              aria-label="Close menu"
                              className="fixed inset-0 z-20 cursor-default"
                              onClick={() => setShowMenu(null)}
                            />
                            <div className="absolute right-0 top-9 z-30 w-44 rounded-lg border bg-background p-1 shadow-xl">
                              <MenuItem
                                icon={<Eye />}
                                label="View Details"
                                onClick={() => openDetails(banner.id)}
                              />
                              <MenuItem
                                icon={<Pencil />}
                                label="Edit Client"
                                onClick={() => openEditModal(banner.id)}
                              />
                              <div className="my-1 border-t" />
                              <MenuItem
                                danger
                                icon={<Trash2 />}
                                label="Delete Client"
                                onClick={() => deleteBanner(banner.id)}
                              />
                            </div>
                          </>
                        )}
                      </div>
                    </div>

                    <div className="space-y-3 px-4 pb-4">
                      <div className="flex items-center justify-between gap-2">
                        <StatusBadge active={banner.slip_status === 1} />
                        <Badge variant="secondary">
                          {banner.election_type || "Not specified"}
                        </Badge>
                      </div>

                      <div className="space-y-1 rounded-lg bg-muted/30 p-3">
                        <InfoRow
                          icon={<Hash />}
                          label="Referral Code"
                          value={banner.referral_code || "-"}
                        />
                        <InfoRow
                          icon={<Building2 />}
                          label="Election Type"
                          value={banner.election_type || "-"}
                        />
                        <InfoRow
                          icon={<Images />}
                          label="Home Images"
                          value={String(banner.home_images?.length || 0)}
                        />
                        <InfoRow
                          icon={<CalendarDays />}
                          label="Created Date"
                          value={formatDate(banner.created_at)}
                        />
                      </div>

                      {banner.home_images?.length > 0 && (
                        <div className="flex items-center gap-2">
                          <div className="flex -space-x-2">
                            {banner.home_images.slice(0, 3).map((image, i) => (
                              <div
                                key={`${image}-${i}`}
                                className="h-8 w-8 overflow-hidden rounded-lg border-2 border-background bg-muted"
                              >
                                <img
                                  src={getFileUrl(image)}
                                  alt={`Preview ${i + 1}`}
                                  className="h-full w-full object-cover"
                                />
                              </div>
                            ))}
                          </div>
                          <span className="text-xs text-muted-foreground">
                            {banner.home_images.length} media images
                          </span>
                        </div>
                      )}

                      <div className="flex items-center gap-2 border-t pt-3">
                        <Button
                          variant="outline"
                          size="sm"
                          className="flex-1"
                          onClick={() => openDetails(banner.id)}
                        >
                          <Eye className="mr-2 h-3.5 w-3.5" />
                          View
                        </Button>

                        <Button
                          variant="outline"
                          size="sm"
                          className="flex-1"
                          onClick={() => openEditModal(banner.id)}
                        >
                          <Pencil className="mr-2 h-3.5 w-3.5" />
                          Edit
                        </Button>

                        <Button
                          variant="outline"
                          size="icon-sm"
                          title="Delete Client"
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
                    </div>
                  </div>
                ))}
              </div>
            )}

            {viewMode === "list" && (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[900px] text-sm">
                  <thead className="bg-muted/30">
                    <tr className="border-b text-left text-muted-foreground">
                      <th className="px-5 py-3 font-medium">Client</th>
                      <th className="px-5 py-3 font-medium">Election Type</th>
                      <th className="px-5 py-3 font-medium">Referral Code</th>
                      <th className="px-5 py-3 font-medium">Media</th>
                      <th className="px-5 py-3 font-medium">Created Date</th>
                      <th className="px-5 py-3 font-medium">Status</th>
                      <th className="px-5 py-3 text-center font-medium">Actions</th>
                    </tr>
                  </thead>

                  <tbody>
                    {banners.map((banner) => (
                      <tr
                        key={banner.id}
                        className="border-b transition last:border-0 hover:bg-muted/20"
                      >
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <div className="h-11 w-11 shrink-0 overflow-hidden rounded-lg border bg-indigo-50">
                              {banner.flash_image ? (
                                <img
                                  src={getFileUrl(banner.flash_image)}
                                  alt={banner.client_name}
                                  className="h-full w-full object-cover"
                                />
                              ) : (
                                <div className="flex h-full items-center justify-center">
                                  <ImageIcon className="h-5 w-5 text-indigo-600" />
                                </div>
                              )}
                            </div>
                            <div>
                              <p className="font-semibold">
                                {banner.client_name || "Unnamed Client"}
                              </p>
                              <p className="text-xs text-muted-foreground">
                                ID: #{banner.id}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="px-5 py-4">
                          <Badge variant="secondary">
                            {banner.election_type || "-"}
                          </Badge>
                        </td>
                        <td className="px-5 py-4 font-medium">
                          {banner.referral_code || "-"}
                        </td>
                        <td className="px-5 py-4">
                          {banner.home_images?.length || 0} images
                        </td>
                        <td className="px-5 py-4 text-muted-foreground">
                          {formatDate(banner.created_at)}
                        </td>
                        <td className="px-5 py-4">
                          <StatusBadge active={banner.slip_status === 1} />
                        </td>
                        <td className="px-5 py-4">
                          <div className="flex justify-center gap-1">
                            <Button
                              size="icon-sm"
                              variant="ghost"
                              title="View"
                              onClick={() => openDetails(banner.id)}
                            >
                              <Eye className="h-4 w-4 text-indigo-600" />
                            </Button>
                            <Button
                              size="icon-sm"
                              variant="ghost"
                              title="Edit"
                              onClick={() => openEditModal(banner.id)}
                            >
                              <Pencil className="h-4 w-4" />
                            </Button>
                            <Button
                              size="icon-sm"
                              variant="ghost"
                              title="Delete"
                              disabled={deleteLoading === banner.id}
                              onClick={() => deleteBanner(banner.id)}
                            >
                              <Trash2 className="h-4 w-4 text-destructive" />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}

        {!loading && banners.length > 0 && (
          <div className="flex flex-col items-center justify-between gap-3 border-t bg-muted/10 px-5 py-4 sm:flex-row">
            <p className="text-xs text-muted-foreground">
              Showing{" "}
              <span className="font-semibold text-foreground">
                {(page - 1) * PAGE_SIZE + 1} -{" "}
                {Math.min(page * PAGE_SIZE, totalRecords)}
              </span>{" "}
              of{" "}
              <span className="font-semibold text-foreground">
                {totalRecords}
              </span>{" "}
              clients
            </p>

            <div className="flex items-center gap-2">
              <Button
                size="icon-sm"
                variant="outline"
                disabled={page <= 1}
                onClick={() => setPage((current) => current - 1)}
                aria-label="Previous page"
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <span className="min-w-24 text-center text-xs font-medium">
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

      {/* ADD / EDIT POPUP */}
      {modalMode && (
        <ClientFormModal
          mode={modalMode}
          clientId={editingId}
          getFileUrl={getFileUrl}
          onClose={closeFormModal}
          onSuccess={handleFormSuccess}
        />
      )}

      {/* DETAILS POPUP */}
      {(detailLoading || detailError || detailBanner) && (
        <Modal onClose={() => {
          setDetailBanner(null);
          setDetailError("");
        }} wide>
          <div className="flex items-center justify-between border-b px-5 py-4">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-indigo-50 p-3 text-indigo-600">
                <Users className="h-6 w-6" />
              </div>
              <div>
                <h2 className="font-bold">Client Details</h2>
                <p className="text-xs text-muted-foreground">
                  Complete election client information
                </p>
              </div>
            </div>
            <Button
              size="icon"
              variant="ghost"
              onClick={() => {
                setDetailBanner(null);
                setDetailError("");
              }}
            >
              <X className="h-5 w-5" />
            </Button>
          </div>

          <div className="max-h-[70vh] space-y-6 overflow-y-auto p-5">
            {detailLoading ? (
              <div className="flex min-h-52 items-center justify-center gap-3">
                <Loader2 className="h-6 w-6 animate-spin text-indigo-600" />
                Loading details...
              </div>
            ) : detailError ? (
              <p className="rounded-lg border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">
                {detailError}
              </p>
            ) : detailBanner ? (
              <>
                <section className="space-y-4">
                  <SectionHeading
                    icon={<Building2 />}
                    title="Basic Information"
                    description="General client and election details."
                  />
                  <div className="grid gap-4 rounded-xl border bg-muted/10 p-4 sm:grid-cols-2 lg:grid-cols-3">
                    <DetailItem label="Client ID" value={`#${detailBanner.id}`} />
                    <DetailItem label="Client Name" value={detailBanner.client_name} />
                    <DetailItem label="Election Type" value={detailBanner.election_type} />
                    <DetailItem label="Referral Code" value={detailBanner.referral_code} />
                    <DetailItem
                      label="Status"
                      value={detailBanner.slip_status === 1 ? "Active" : "Inactive"}
                    />
                    <DetailItem label="Created Date" value={formatDate(detailBanner.created_at)} />
                  </div>
                </section>

                {detailBanner.flash_image && (
                  <section className="space-y-3">
                    <SectionHeading
                      icon={<ImageIcon />}
                      title="Flash Image"
                      description="Main election banner image."
                    />
                    <a
                      href={getFileUrl(detailBanner.flash_image)}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <img
                        src={getFileUrl(detailBanner.flash_image)}
                        alt="Flash banner"
                        className="max-h-72 w-full rounded-xl border bg-muted/20 object-contain"
                      />
                    </a>
                  </section>
                )}

                <section className="space-y-3">
                  <SectionHeading
                    icon={<Images />}
                    title={`Home Images (${detailBanner.home_images?.length || 0})`}
                    description="Uploaded client home images."
                  />
                  {detailBanner.home_images?.length ? (
                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                      {detailBanner.home_images.map((image, index) => (
                        <a
                          key={`${image}-${index}`}
                          href={getFileUrl(image)}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          <img
                            src={getFileUrl(image)}
                            alt={`Home image ${index + 1}`}
                            className="h-32 w-full rounded-lg border object-cover"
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

                {detailBanner.media_file && (
                  <section className="space-y-3">
                    <SectionHeading
                      icon={<FileText />}
                      title="Media File"
                      description="Uploaded client media document."
                    />
                    <a
                      href={getFileUrl(detailBanner.media_file)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-between rounded-xl border p-4 hover:bg-muted/30"
                    >
                      <span className="flex items-center gap-2 text-sm font-medium">
                        <FileText className="h-5 w-5 text-indigo-600" />
                        View Media File
                      </span>
                      <ExternalLink className="h-4 w-4" />
                    </a>
                  </section>
                )}

                {detailBanner.slip_symbol && (
                  <section className="space-y-3">
                    <SectionHeading
                      icon={<FileImage />}
                      title="Slip Symbol"
                      description="Election slip symbol image."
                    />
                    <img
                      src={getFileUrl(detailBanner.slip_symbol)}
                      alt="Slip symbol"
                      className="h-28 w-28 rounded-lg border object-contain"
                    />
                  </section>
                )}

                <section className="space-y-4">
                  <SectionHeading
                    icon={<Users />}
                    title="Candidate & Party Information"
                    description="Party, candidate and symbol details."
                  />
                  {[1, 2, 3, 4].map((header) => {
                    const fields = HEADER_FIELDS.map((field) => ({
                      label: field.label,
                      value: detailBanner[`${field.key}_${header}`],
                    }));

                    const hasData = fields.some(
                      (field) => field.value && String(field.value).trim()
                    );

                    if (!hasData) return null;

                    return (
                      <div key={header} className="rounded-xl border p-4">
                        <h4 className="mb-4 border-b pb-3 text-sm font-bold">
                          Header {header}
                        </h4>
                        <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3">
                          {fields.map((field) => (
                            <DetailItem
                              key={field.label}
                              label={field.label}
                              value={field.value}
                            />
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </section>
              </>
            ) : null}
          </div>

          {detailBanner && (
            <div className="flex flex-col justify-between gap-3 border-t px-5 py-4 sm:flex-row">
              <Button
                variant="destructive"
                onClick={() => deleteBanner(detailBanner.id)}
                disabled={deleteLoading === detailBanner.id}
              >
                {deleteLoading === detailBanner.id ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <Trash2 className="mr-2 h-4 w-4" />
                )}
                Delete Client
              </Button>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  onClick={() => setDetailBanner(null)}
                >
                  Close
                </Button>
                <Button
                  className="bg-indigo-600 text-white hover:bg-indigo-700"
                  onClick={() => {
                    const id = detailBanner.id;
                    setDetailBanner(null);
                    openEditModal(id);
                  }}
                >
                  <Pencil className="mr-2 h-4 w-4" />
                  Edit Client
                </Button>
              </div>
            </div>
          )}
        </Modal>
      )}
    </div>
  );
}

/* =====================================================
   ADD / EDIT FORM MODAL
===================================================== */

function ClientFormModal({
  mode,
  clientId,
  getFileUrl,
  onClose,
  onSuccess,
}: {
  mode: "add" | "edit";
  clientId: number | null;
  getFileUrl: (path: string | null | undefined) => string;
  onClose: () => void;
  onSuccess: () => Promise<void>;
}) {
  const isEdit = mode === "edit";

  const [form, setForm] = useState<BannerForm>(createInitialForm());

  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [mediaFile, setMediaFile] = useState<File | null>(null);
  const [flashImage, setFlashImage] = useState<File | null>(null);
  const [slipSymbol, setSlipSymbol] = useState<File | null>(null);
  const [homeImages, setHomeImages] = useState<File[]>([]);

  const [oldMediaFile, setOldMediaFile] = useState<string | null>(null);
  const [oldFlashImage, setOldFlashImage] = useState("");
  const [oldSlipSymbol, setOldSlipSymbol] = useState<string | null>(null);
  const [keepHomeImages, setKeepHomeImages] = useState<string[]>([]);

  const [flashPreview, setFlashPreview] = useState("");
  const [symbolPreview, setSymbolPreview] = useState("");
  const [homePreviews, setHomePreviews] = useState<string[]>([]);

  const visibleHeaders = !form.election_type
    ? []
    : SINGLE_HEADER_ELECTIONS.includes(form.election_type)
      ? [1]
      : [1, 2, 3, 4];

  // Load existing data for edit modal
  useEffect(() => {
    if (!isEdit || !clientId || !API_URL) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setLoading(false);
      return;
    }

    let cancelled = false;

    const loadBanner = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(
          `${API_URL.replace(/\/+$/, "")}/api/client/detail.php?id=${encodeURIComponent(String(clientId))}`,
          {
          credentials: "include", cache: "no-store" }
        );

        const result: DetailResponse = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(result.message || "Unable to load client.");
        }

        if (cancelled) return;

        const data = result.data;
        const nextForm = createInitialForm();

        nextForm.election_type = data.election_type || "";
        nextForm.referral_code = data.referral_code || "";
        nextForm.slip_status = String(data.slip_status ?? 1);
        nextForm.client_name = data.client_name || "";

        for (let header = 1; header <= 4; header++) {
          HEADER_FIELDS.forEach((field) => {
            const key = `${field.key}_${header}`;
            nextForm[key] = data[key] || "";
          });
        }

        setForm(nextForm);
        setOldMediaFile(data.media_file || null);
        setOldFlashImage(data.flash_image || "");
        setOldSlipSymbol(data.slip_symbol || null);
        setKeepHomeImages(
          Array.isArray(data.home_images) ? data.home_images : []
        );
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error ? err.message : "Unable to load client."
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    loadBanner();

    return () => {
      cancelled = true;
    };
  }, [isEdit, clientId]);

  // Create and clean up local file previews
  useEffect(() => {
    if (!flashImage) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setFlashPreview("");
      return;
    }

    const url = URL.createObjectURL(flashImage);
    setFlashPreview(url);

    return () => URL.revokeObjectURL(url);
  }, [flashImage]);

  useEffect(() => {
    if (!slipSymbol) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setSymbolPreview("");
      return;
    }

    const url = URL.createObjectURL(slipSymbol);
    setSymbolPreview(url);

    return () => URL.revokeObjectURL(url);
  }, [slipSymbol]);

  useEffect(() => {
    const urls = homeImages.map((file) => URL.createObjectURL(file));
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setHomePreviews(urls);

    return () => urls.forEach((url) => URL.revokeObjectURL(url));
  }, [homeImages]);

  const handleChange = (field: string, value: string) => {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  const removeOldHomeImage = (image: string) => {
    setKeepHomeImages((previous) =>
      previous.filter((item) => item !== image)
    );
  };

  const removeNewHomeImage = (index: number) => {
    setHomeImages((previous) =>
      previous.filter((_, fileIndex) => fileIndex !== index)
    );
  };

  const handleHomeImageSelection = (files: FileList | null) => {
    if (!files) return;
    setHomeImages((previous) => [...previous, ...Array.from(files)]);
  };

  const validateForm = () => {
    if (!form.election_type) return "Please select election type.";
    if (!form.referral_code.trim()) return "Please enter referral code.";
    if (!form.client_name.trim()) return "Please enter client name.";

    if (!isEdit && !flashImage) {
      return "Flash image is required.";
    }

    if (isEdit && !oldFlashImage && !flashImage) {
      return "Flash image is required.";
    }

    if (
      isEdit &&
      keepHomeImages.length === 0 &&
      homeImages.length === 0
    ) {
      return "At least one home image is required.";
    }

    if (
      !isEdit &&
      homeImages.length === 0
    ) {
      return "At least one home image is required.";
    }

    return "";
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!API_URL) {
      setError("PHP API URL is not configured.");
      return;
    }

    const validationError = validateForm();

    if (validationError) {
      setError(validationError);
      return;
    }

    setSaving(true);
    setError("");
    setSuccess("");

    try {
      const formData = new FormData();

      Object.entries(form).forEach(([key, value]) => {
        formData.append(key, value);
      });

      if (isEdit) {
        formData.append("id", String(clientId));
        formData.append("keep_home_images", JSON.stringify(keepHomeImages));
      }

      if (mediaFile) {
        formData.append("media_file", mediaFile);
      }

      if (flashImage) {
        formData.append("flash_image", flashImage);
      }

      if (slipSymbol) {
        formData.append("slip_symbol", slipSymbol);
      }

      homeImages.forEach((file) => {
        formData.append("home_images[]", file);
      });

      const endpoint = isEdit ? "update.php" : "create.php";

      const response = await fetch(
        `${API_URL.replace(/\/+$/, "")}/api/client/${endpoint}`,
        {
          credentials: "include",
          method: "POST",
          body: formData,
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message ||
            (isEdit ? "Unable to update client." : "Unable to create client.")
        );
      }

      setSuccess(
        result.message ||
          (isEdit
            ? "Client updated successfully."
            : "Client created successfully.")
      );

      await onSuccess();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setSaving(false);
    }
  };

  const resetForm = () => {
    if (isEdit) return;

    setForm(createInitialForm());
    setMediaFile(null);
    setFlashImage(null);
    setSlipSymbol(null);
    setHomeImages([]);
    setError("");
    setSuccess("");
  };

  return (
    <Modal onClose={onClose} wide>
      {/* MODAL HEADER */}
      <div className="sticky top-0 z-20 flex items-center justify-between border-b bg-background px-5 py-4 sm:px-6">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-indigo-50 p-3 text-indigo-600">
            {isEdit ? (
              <Pencil className="h-6 w-6" />
            ) : (
              <Plus className="h-6 w-6" />
            )}
          </div>
          <div>
            <h2 className="text-lg font-bold">
              {isEdit ? "Edit Election Client" : "Add Election Client"}
            </h2>
            <p className="mt-1 text-xs text-muted-foreground">
              {isEdit
                ? `Update client information · ID #${clientId}`
                : "Create a new election client with banner and candidate details."}
            </p>
          </div>
        </div>

        <Button
          size="icon"
          variant="ghost"
          onClick={onClose}
          disabled={saving}
          aria-label="Close form"
        >
          <X className="h-5 w-5" />
        </Button>
      </div>

      {/* MODAL FORM */}
      <form onSubmit={handleSubmit}>
        <div className="max-h-[72vh] space-y-6 overflow-y-auto p-5 sm:p-6">

          {error && (
            <div className="flex items-start justify-between gap-3 rounded-lg border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive">
              <span>{error}</span>
              <button
                type="button"
                onClick={() => setError("")}
                aria-label="Dismiss error"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          )}

          {success && (
            <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/5 px-4 py-3 text-sm text-emerald-700">
              {success}
            </div>
          )}

          {loading ? (
            <div className="flex min-h-64 items-center justify-center gap-3 text-sm text-muted-foreground">
              <Loader2 className="h-5 w-5 animate-spin text-indigo-600" />
              Loading client information...
            </div>
          ) : (
            <>
              {/* BASIC INFORMATION */}
              <FormSection
                icon={<Building2 />}
                title="Basic Information"
                description="Enter the election and client information."
              >
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                  <FormField label="Election Type" required>
                    <select
                      name="election_type"
                      value={form.election_type}
                      onChange={(e) =>
                        handleChange("election_type", e.target.value)
                      }
                      required
                      disabled={saving}
                      className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-indigo-500"
                    >
                      <option value="">Select Election Type</option>
                      {ELECTION_TYPES.map((type) => (
                        <option key={type} value={type}>
                          {type}
                        </option>
                      ))}
                    </select>
                  </FormField>

                  <FormField label="Referral Code" required>
                    <Input
                      name="referral_code"
                      value={form.referral_code}
                      onChange={(e) =>
                        handleChange("referral_code", e.target.value)
                      }
                      placeholder="REF123"
                      required
                      disabled={saving}
                    />
                  </FormField>

                  <FormField label="Slip Status" required>
                    <select
                      name="slip_status"
                      value={form.slip_status}
                      onChange={(e) =>
                        handleChange("slip_status", e.target.value)
                      }
                      required
                      disabled={saving}
                      className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-indigo-500"
                    >
                      <option value="1">Active</option>
                      <option value="0">Inactive</option>
                    </select>
                  </FormField>

                  <FormField label="Client Name" required>
                    <Input
                      name="client_name"
                      value={form.client_name}
                      onChange={(e) =>
                        handleChange("client_name", e.target.value)
                      }
                      placeholder="Janseva"
                      required
                      disabled={saving}
                    />
                  </FormField>

                  <FormField label="Banner Media">
                    <input
                      type="file"
                      accept="image/*,video/*,audio/*,.pdf,.doc,.docx,.xls,.xlsx"
                      onChange={(e) =>
                        setMediaFile(e.target.files?.[0] || null)
                      }
                      disabled={saving}
                      className="block h-10 w-full rounded-md border bg-background px-2 py-2 text-xs"
                    />
                    {isEdit && oldMediaFile && !mediaFile && (
                      <ExistingFile
                        path={oldMediaFile}
                        getFileUrl={getFileUrl}
                        label="Current media file"
                      />
                    )}
                    {mediaFile && (
                      <p className="text-xs text-emerald-600">
                        Selected: {mediaFile.name}
                      </p>
                    )}
                  </FormField>
                </div>
              </FormSection>

              {/* BANNER IMAGES */}
              <FormSection
                icon={<Images />}
                title="Banner Images & Media"
                description="Upload flash image, home images and slip symbol."
              >
                <div className="grid gap-5 md:grid-cols-2">
                  <FormField label="Flash Screen Image" required={!isEdit || !oldFlashImage}>
                    {isEdit && oldFlashImage && (
                      <div className="mb-3 rounded-lg border bg-muted/20 p-2">
                        <p className="mb-2 text-xs font-medium text-muted-foreground">
                          Current Flash Image
                        </p>
                        <img
                          src={getFileUrl(oldFlashImage)}
                          alt="Current flash"
                          className="max-h-36 w-full rounded-md object-contain"
                        />
                      </div>
                    )}

                    <input
                      type="file"
                      accept="image/*"
                      required={!isEdit || !oldFlashImage}
                      onChange={(e) =>
                        setFlashImage(e.target.files?.[0] || null)
                      }
                      disabled={saving}
                      className="block h-10 w-full rounded-md border bg-background px-2 py-2 text-xs"
                    />

                    {flashPreview && (
                      <img
                        src={flashPreview}
                        alt="New flash preview"
                        className="mt-3 max-h-36 rounded-lg border object-contain"
                      />
                    )}
                    {isEdit && (
                      <p className="text-xs text-muted-foreground">
                        Leave empty to keep the existing image.
                      </p>
                    )}
                  </FormField>

                  <FormField label="Slip Symbol">
                    {isEdit && oldSlipSymbol && (
                      <div className="mb-3 flex items-center gap-3 rounded-lg border p-2">
                        <img
                          src={getFileUrl(oldSlipSymbol)}
                          alt="Current symbol"
                          className="h-16 w-16 rounded-md object-contain"
                        />
                        <span className="text-xs text-muted-foreground">
                          Current slip symbol
                        </span>
                      </div>
                    )}

                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) =>
                        setSlipSymbol(e.target.files?.[0] || null)
                      }
                      disabled={saving}
                      className="block h-10 w-full rounded-md border bg-background px-2 py-2 text-xs"
                    />

                    {symbolPreview && (
                      <img
                        src={symbolPreview}
                        alt="New symbol preview"
                        className="mt-3 h-24 w-24 rounded-lg border object-contain"
                      />
                    )}
                  </FormField>
                </div>

                {/* EXISTING HOME IMAGES */}
                {isEdit && (
                  <div className="space-y-3 border-t pt-5">
                    <div className="flex items-center justify-between">
                      <h4 className="text-sm font-semibold">
                        Existing Home Images
                      </h4>
                      <Badge variant="secondary">
                        {keepHomeImages.length} Saved
                      </Badge>
                    </div>

                    {keepHomeImages.length ? (
                      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                        {keepHomeImages.map((image, index) => (
                          <div
                            key={`${image}-${index}`}
                            className="group relative overflow-hidden rounded-lg border"
                          >
                            <img
                              src={getFileUrl(image)}
                              alt={`Existing image ${index + 1}`}
                              className="h-32 w-full object-cover"
                            />
                            <button
                              type="button"
                              onClick={() => removeOldHomeImage(image)}
                              disabled={saving}
                              className="absolute right-2 top-2 rounded-full bg-rose-600 p-1.5 text-white shadow hover:bg-rose-700"
                              title="Remove image"
                            >
                              <X className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="rounded-lg border border-dashed p-4 text-center text-xs text-muted-foreground">
                        No existing images. Upload at least one home image.
                      </p>
                    )}
                  </div>
                )}

                {/* NEW HOME IMAGES */}
                <div className="space-y-3 border-t pt-5">
                  <FormField label="Home Images" required={!isEdit}>
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={(e) =>
                        handleHomeImageSelection(e.target.files)
                      }
                      disabled={saving}
                      className="block h-10 w-full rounded-md border bg-background px-2 py-2 text-xs"
                    />
                    <p className="text-xs text-muted-foreground">
                      Select multiple images. You can add more than one image.
                    </p>
                  </FormField>

                  {homeImages.length > 0 && (
                    <div>
                      <p className="mb-3 text-xs font-semibold">
                        Newly Selected Images ({homeImages.length})
                      </p>
                      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                        {homePreviews.map((preview, index) => (
                          <div
                            key={`${homeImages[index]?.name}-${index}`}
                            className="relative overflow-hidden rounded-lg border"
                          >
                            <img
                              src={preview}
                              alt={homeImages[index]?.name || "New image"}
                              className="h-32 w-full object-cover"
                            />
                            <button
                              type="button"
                              onClick={() => removeNewHomeImage(index)}
                              disabled={saving}
                              className="absolute right-2 top-2 rounded-full bg-rose-600 p-1.5 text-white shadow hover:bg-rose-700"
                              title="Remove selected image"
                            >
                              <X className="h-3.5 w-3.5" />
                            </button>
                            <p className="truncate px-2 py-1 text-xs">
                              {homeImages[index]?.name}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </FormSection>

              {/* DYNAMIC HEADER SECTIONS */}
              {visibleHeaders.length > 0 && (
                <FormSection
                  icon={<Users />}
                  title="Candidate & Party Information"
                  description="Enter candidate, party and election symbol details."
                >
                  <div className="space-y-5">
                    {visibleHeaders.map((header) => (
                      <div
                        key={header}
                        className="rounded-xl border bg-muted/10 p-4"
                      >
                        <div className="mb-4 flex items-center justify-between border-b pb-3">
                          <div>
                            <h4 className="text-sm font-bold">
                              Header {header}
                            </h4>
                            <p className="mt-1 text-xs text-muted-foreground">
                              Party, candidate and symbol details
                            </p>
                          </div>
                          <Badge variant="secondary">#{header}</Badge>
                        </div>

                        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                          {HEADER_FIELDS.map((field) => {
                            const key = `${field.key}_${header}`;

                            return (
                              <FormField
                                key={key}
                                label={field.label}
                              >
                                <Input
                                  name={key}
                                  value={form[key] || ""}
                                  onChange={(e) =>
                                    handleChange(key, e.target.value)
                                  }
                                  placeholder={field.placeholder}
                                  disabled={saving}
                                />
                              </FormField>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                </FormSection>
              )}
            </>
          )}
        </div>

        {/* MODAL FOOTER */}
        <div className="sticky bottom-0 flex flex-col-reverse justify-between gap-3 border-t bg-background px-5 py-4 sm:flex-row sm:items-center sm:px-6">
          <p className="text-xs text-muted-foreground">
            Fields marked with * are required.
          </p>

          <div className="flex justify-end gap-2">
            {!isEdit && (
              <Button
                type="button"
                variant="outline"
                onClick={resetForm}
                disabled={saving || loading}
              >
                Reset
              </Button>
            )}

            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={saving}
            >
              Cancel
            </Button>

            <Button
              type="submit"
              disabled={saving || loading}
              className="bg-indigo-600 text-white hover:bg-indigo-700"
            >
              {saving ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  {isEdit ? "Updating..." : "Saving..."}
                </>
              ) : (
                <>
                  {isEdit ? (
                    <Save className="mr-2 h-4 w-4" />
                  ) : (
                    <Plus className="mr-2 h-4 w-4" />
                  )}
                  {isEdit ? "Update Client" : "Save Client"}
                </>
              )}
            </Button>
          </div>
        </div>
      </form>
    </Modal>
  );
}

/* =====================================================
   REUSABLE UI COMPONENTS
===================================================== */

function StatCard({
  title,
  value,
  description,
  icon,
  iconClass,
}: {
  title: string;
  value: number;
  description: string;
  icon: ReactNode;
  iconClass: string;
}) {
  return (
    <Card className="border-border/70 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md">
      <CardContent className="flex items-center justify-between gap-3 p-5">
        <div className="min-w-0">
          <p className="text-xs font-medium text-muted-foreground">{title}</p>
          <h3 className="mt-2 text-3xl font-bold tracking-tight">
            {value.toLocaleString("en-IN")}
          </h3>
          <p className="mt-1 text-[11px] text-muted-foreground">
            {description}
          </p>
        </div>
        <div className={`shrink-0 rounded-xl p-3 ${iconClass}`}>{icon}</div>
      </CardContent>
    </Card>
  );
}

function StatusBadge({ active }: { active: boolean }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${
        active
          ? "bg-emerald-50 text-emerald-700"
          : "bg-rose-50 text-rose-700"
      }`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${
          active ? "bg-emerald-500" : "bg-rose-500"
        }`}
      />
      {active ? "Active" : "Inactive"}
    </span>
  );
}

function InfoRow({
  icon,
  label,
  value,
}: {
  icon: ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center justify-between gap-3 py-1.5 text-xs">
      <span className="flex shrink-0 items-center gap-2 text-muted-foreground">
        <span className="[&_svg]:h-3.5 [&_svg]:w-3.5">{icon}</span>
        {label}
      </span>
      <span className="max-w-[60%] truncate text-right font-semibold">
        {value}
      </span>
    </div>
  );
}

function DetailItem({
  label,
  value,
}: {
  label: string;
  value: unknown;
}) {
  const displayValue =
    value === null || value === undefined || String(value).trim() === ""
      ? "-"
      : String(value);

  return (
    <div className="min-w-0 space-y-1.5">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="break-words text-sm font-semibold">{displayValue}</p>
    </div>
  );
}

function SectionHeading({
  icon,
  title,
  description,
}: {
  icon: ReactNode;
  title: string;
  description: string;
}) {
  return (
    <div className="flex items-start gap-3 border-b pb-3">
      <div className="shrink-0 rounded-lg bg-indigo-50 p-2 text-indigo-600 [&_svg]:h-5 [&_svg]:w-5">
        {icon}
      </div>
      <div>
        <h3 className="text-sm font-bold">{title}</h3>
        <p className="mt-1 text-xs text-muted-foreground">{description}</p>
      </div>
    </div>
  );
}

function FormSection({
  icon,
  title,
  description,
  children,
}: {
  icon: ReactNode;
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <section className="overflow-hidden rounded-xl border bg-background">
      <div className="flex items-start gap-3 border-b bg-muted/20 px-4 py-4">
        <div className="rounded-lg bg-indigo-50 p-2 text-indigo-600 [&_svg]:h-5 [&_svg]:w-5">
          {icon}
        </div>
        <div>
          <h3 className="text-sm font-bold">{title}</h3>
          <p className="mt-1 text-xs text-muted-foreground">{description}</p>
        </div>
      </div>
      <div className="space-y-5 p-4">{children}</div>
    </section>
  );
}

function FormField({
  label,
  required,
  children,
}: {
  label: string;
  required?: boolean;
  children: ReactNode;
}) {
  return (
    <div className="min-w-0 space-y-2">
      <label className="text-xs font-semibold text-foreground">
        {label}
        {required && <span className="ml-1 text-destructive">*</span>}
      </label>
      {children}
    </div>
  );
}

function ExistingFile({
  path,
  getFileUrl,
  label,
}: {
  path: string;
  getFileUrl: (path: string) => string;
  label: string;
}) {
  return (
    <a
      href={getFileUrl(path)}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center gap-1 text-xs text-indigo-600 hover:underline"
    >
      <FileText className="h-3.5 w-3.5" />
      {label}
      <ExternalLink className="h-3 w-3" />
    </a>
  );
}

function MenuItem({
  icon,
  label,
  onClick,
  danger = false,
}: {
  icon: ReactNode;
  label: string;
  onClick: () => void;
  danger?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex w-full items-center gap-2 rounded-md px-3 py-2 text-left text-xs font-medium transition hover:bg-muted ${
        danger ? "text-rose-600" : "text-foreground"
      }`}
    >
      <span className="[&_svg]:h-4 [&_svg]:w-4">{icon}</span>
      {label}
    </button>
  );
}

function Modal({
  children,
  onClose,
  wide = false,
}: {
  children: ReactNode;
  onClose: () => void;
  wide?: boolean;
}) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/60 p-3 backdrop-blur-sm sm:p-6"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        className={`my-auto w-full overflow-hidden rounded-2xl border bg-background shadow-2xl ${
          wide ? "max-w-5xl" : "max-w-xl"
        }`}
      >
        {children}
      </div>
    </div>
  );
}
