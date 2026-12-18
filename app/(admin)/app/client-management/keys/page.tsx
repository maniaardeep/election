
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
    KeyRound,
    CheckCircle,
    Ban,
    Search,
    RefreshCcw,
    Plus,
    ChevronLeft,
    ChevronRight,
    Pencil,
    Trash2,
    Copy,
    Loader2,
} from "lucide-react";

const API_URL = process.env.NEXT_PUBLIC_PHP_API_URL;
const PAGE_SIZE = 10;

interface KeyRecord {
    id: number;
    referral_code: string;
    key_prefix: string | null;
    key_preview: string;
    key_type: string;
    key_length: number;
    valid_from: string;
    valid_to: string;
    key_sec: string | null;
    usage_limit: number;
    used_count: number;
    status: "active" | "disabled";
    notes: string | null;
    created_at: string;
}

interface ListResponse {
    success: boolean;
    message: string;
    data: KeyRecord[];
    stats: {
        total: number;
        active: number;
        disabled: number;
    };
    pagination: {
        current_page: number;
        per_page: number;
        total_records: number;
        total_pages: number;
    };
}

interface DeleteResponse {
    success: boolean;
    message: string;
}

export default function KeysListPage() {

    const [records, setRecords] = useState<KeyRecord[]>([]);

    const [stats, setStats] = useState({
        total: 0,
        active: 0,
        disabled: 0,
    });

    const [search, setSearch] = useState("");
    const [status, setStatus] = useState("all");

    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [totalRecords, setTotalRecords] = useState(0);

    const [loading, setLoading] = useState(true);
    const [deleteLoading, setDeleteLoading] = useState<number | null>(null);

    const [error, setError] = useState("");
    const [copySuccess, setCopySuccess] = useState<string | null>(null);

    // Copy License Key / Referral Code
    const copyText = async (value: string, type: string) => {
        try {
            await navigator.clipboard.writeText(value);

            setCopySuccess(value);

            setTimeout(() => {
                setCopySuccess((current) =>
                    current === value ? null : current
                );
            }, 2000);

        } catch {
            setError(`Unable to copy ${type}.`);
        }
    };

    // Fetch license keys
    const fetchKeys = useCallback(async (signal?: AbortSignal) => {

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
                `${API_URL.replace(/\/+$/, "")}/api/keys/list.php?${params}`,
                {
                    method: "GET",
                    cache: "no-store",
                    signal,
                }
            );

            const result: ListResponse = await response.json();

            if (!response.ok || !result.success) {
                throw new Error(
                    result.message || "Unable to fetch license keys."
                );
            }

            setRecords(result.data || []);

            setStats(result.stats || {
                total: 0,
                active: 0,
                disabled: 0,
            });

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
                    : "Unable to fetch license keys."
            );

        } finally {

            if (!signal?.aborted) {
                setLoading(false);
            }
        }

    }, [search, status, page]);

    // Load data with debounce
    useEffect(() => {

        const controller = new AbortController();

        const timer = setTimeout(() => {
            fetchKeys(controller.signal);
        }, 300);

        return () => {
            clearTimeout(timer);
            controller.abort();
        };

    }, [fetchKeys]);

    // Reset filters
    const clearFilters = () => {
        setSearch("");
        setStatus("all");
        setPage(1);
    };

    // Delete license key
    const deleteKey = async (id: number) => {

        if (!API_URL) {
            setError("PHP API URL is not configured.");
            return;
        }

        const confirmed = window.confirm(
            "Are you sure you want to delete this license key? This action cannot be undone."
        );

        if (!confirmed) return;

        setDeleteLoading(id);
        setError("");

        try {

            const response = await fetch(
                `${API_URL.replace(/\/+$/, "")}/api/keys/delete.php?id=${id}`,
                {
                    method: "GET",
                    headers: {
                        Accept: "application/json",
                    },
                }
            );

            const result: DeleteResponse = await response.json();

            if (!response.ok || !result.success) {
                throw new Error(
                    result.message || "Unable to delete license key."
                );
            }

            if (records.length === 1 && page > 1) {
                setPage((current) => current - 1);
            } else {
                await fetchKeys();
            }

        } catch (err) {

            setError(
                err instanceof Error
                    ? err.message
                    : "Unable to delete license key."
            );

        } finally {
            setDeleteLoading(null);
        }
    };

    // Format date
    const formatDate = (date: string) => {

        if (!date) return "-";

        const parsedDate = new Date(date.replace(" ", "T"));

        if (Number.isNaN(parsedDate.getTime())) {
            return date;
        }

        return parsedDate.toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric",
        });
    };

    // Dashboard statistics
    const dashboardStats = [
        {
            title: "Total Keys",
            value: stats.total,
            icon: <KeyRound className="h-4 w-4" />,
            variant: "primary" as const,
        },
        {
            title: "Active Keys",
            value: stats.active,
            icon: <CheckCircle className="h-4 w-4" />,
            variant: "success" as const,
        },
        {
            title: "Disabled Keys",
            value: stats.disabled,
            icon: <Ban className="h-4 w-4" />,
            variant: "warning" as const,
        },
    ];

    return (
        <div className="space-y-6">

            {/* PAGE HEADER */}
            <PageHeader
                title="License Key Management"
                description="Generate, manage and monitor your license keys."
                actions={
                    <Link href="/app/client-management/keys/create">
                        <Button>
                            <Plus className="h-4 w-4" />
                            Generate Keys
                        </Button>
                    </Link>
                }
            />

            {/* DASHBOARD STATISTICS */}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {dashboardStats.map((item) => (
                    <GradientCard key={item.title} {...item} />
                ))}
            </div>

            {/* MAIN LIST CARD */}
            <Card>

                {/* SEARCH AND FILTER */}
                <CardContent className="p-5">

                    <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">

                        <div className="flex flex-1 flex-col gap-3 sm:flex-row sm:items-center">

                            {/* SEARCH */}
                            <div className="sm:w-80">
                                <Input
                                    icon={<Search className="h-4 w-4" />}
                                    value={search}
                                    onChange={(e) => {
                                        setSearch(e.target.value);
                                        setPage(1);
                                    }}
                                    placeholder="Search referral code or prefix..."
                                />
                            </div>

                            {/* STATUS FILTER */}
                            <div className="sm:w-44">
                                <Select
                                    aria-label="Filter by status"
                                    value={status}
                                    onChange={(e) => {
                                        setStatus(e.target.value);
                                        setPage(1);
                                    }}
                                >
                                    <option value="all">All Status</option>
                                    <option value="active">Active</option>
                                    <option value="disabled">Disabled</option>
                                </Select>
                            </div>

                        </div>

                        {/* RESET */}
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
                                onClick={() => fetchKeys()}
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
                            Loading license keys...
                        </div>

                    ) : records.length === 0 ? (

                        <EmptyState
                            className="m-4"
                            icon={<KeyRound className="h-8 w-8" />}
                            title="No license keys found"
                            description="Generate new license keys or adjust your search and filters."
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
                                            #
                                        </th>

                                        <th className="px-4 py-3 text-left font-medium text-muted-foreground">
                                            License Key
                                        </th>

                                        <th className="px-4 py-3 text-left font-medium text-muted-foreground">
                                            Referral Code
                                        </th>

                                        <th className="px-4 py-3 text-left font-medium text-muted-foreground">
                                            Key Type
                                        </th>

                                        <th className="px-4 py-3 text-left font-medium text-muted-foreground">
                                            Validity
                                        </th>

                                        <th className="px-4 py-3 text-left font-medium text-muted-foreground">
                                            Usage Limit
                                        </th>

                                        <th className="px-4 py-3 text-left font-medium text-muted-foreground">
                                            Used
                                        </th>

                                        <th className="px-4 py-3 text-left font-medium text-muted-foreground">
                                            Remaining
                                        </th>

                                        <th className="px-4 py-3 text-left font-medium text-muted-foreground">
                                            Status
                                        </th>

                                        <th className="px-4 py-3 text-right font-medium text-muted-foreground">
                                            Actions
                                        </th>

                                    </tr>
                                </thead>

                                <tbody>

                                    {records.map((item, index) => (

                                        <tr
                                            key={item.id}
                                            className="border-b border-border last:border-0 hover:bg-muted/50"
                                        >

                                            {/* ID */}
                                            <td className="px-4 py-3 text-muted-foreground">
                                                {(page - 1) * PAGE_SIZE + index + 1}
                                            </td>

                                            {/* LICENSE KEY */}
                                            <td className="px-4 py-3">
                                                <div className="flex items-center gap-2">

                                                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border bg-muted">
                                                        <KeyRound className="h-4 w-4 text-muted-foreground" />
                                                    </div>

                                                    <span className="whitespace-nowrap font-mono text-sm font-semibold">
                                                        {item.key_sec || (
                                                            <span className="text-muted-foreground">
                                                                Not Available
                                                            </span>
                                                        )}
                                                    </span>

                                                    {item.key_sec && (
                                                        <button
                                                            type="button"
                                                            title="Copy license key"
                                                            aria-label="Copy license key"
                                                            onClick={() =>
                                                                copyText(item.key_sec!, "license key")
                                                            }
                                                            className="text-muted-foreground transition hover:text-primary"
                                                        >
                                                            {copySuccess === item.key_sec ? (
                                                                <CheckCircle className="h-4 w-4 text-green-600" />
                                                            ) : (
                                                                <Copy className="h-4 w-4" />
                                                            )}
                                                        </button>
                                                    )}

                                                </div>
                                            </td>

                                            {/* REFERRAL CODE */}
                                            <td className="px-4 py-3">
                                                <div className="flex items-center gap-2">

                                                    <span className="font-medium">
                                                        {item.referral_code}
                                                    </span>

                                                    <button
                                                        type="button"
                                                        title="Copy referral code"
                                                        aria-label="Copy referral code"
                                                        onClick={() =>
                                                            copyText(item.referral_code, "referral code")
                                                        }
                                                        className="text-muted-foreground transition hover:text-primary"
                                                    >
                                                        {copySuccess === item.referral_code ? (
                                                            <CheckCircle className="h-4 w-4 text-green-600" />
                                                        ) : (
                                                            <Copy className="h-4 w-4" />
                                                        )}
                                                    </button>

                                                </div>
                                            </td>

                                            {/* KEY TYPE */}
                                            <td className="px-4 py-3">
                                                <Badge variant="secondary">
                                                    {item.key_type}
                                                </Badge>
                                            </td>

                                            {/* VALIDITY */}
                                            <td className="whitespace-nowrap px-4 py-3">
                                                <p className="font-medium">
                                                    {formatDate(item.valid_from)}
                                                </p>

                                                <p className="text-xs text-muted-foreground">
                                                    To: {formatDate(item.valid_to)}
                                                </p>
                                            </td>

                                            {/* USAGE LIMIT */}
                                            <td className="px-4 py-3">
                                                {item.usage_limit}
                                            </td>

                                            {/* USED */}
                                            <td className="px-4 py-3">
                                                {item.used_count}
                                            </td>

                                            {/* REMAINING */}
                                            <td className="px-4 py-3">
                                                {Math.max(
                                                    0,
                                                    item.usage_limit - item.used_count
                                                )}
                                            </td>

                                            {/* STATUS */}
                                            <td className="px-4 py-3">
                                                {item.status === "active" ? (
                                                    <Badge variant="success">
                                                        Active
                                                    </Badge>
                                                ) : (
                                                    <Badge variant="secondary">
                                                        Disabled
                                                    </Badge>
                                                )}
                                            </td>

                                            {/* ACTIONS */}
                                            <td className="px-4 py-3">
                                                <div className="flex justify-end gap-2">

                                                    {/* EDIT */}
                                                    <Link
                                                        href={`/app/client-management/keys/${item.id}/edit`}
                                                        aria-label={`Edit key ${item.id}`}
                                                    >
                                                        <Button
                                                            size="icon-sm"
                                                            variant="outline"
                                                            title="Edit Key"
                                                        >
                                                            <Pencil className="h-4 w-4" />
                                                        </Button>
                                                    </Link>

                                                    {/* DELETE */}
                                                    <Button
                                                        size="icon-sm"
                                                        variant="outline"
                                                        title="Delete Key"
                                                        aria-label={`Delete key ${item.id}`}
                                                        disabled={deleteLoading === item.id}
                                                        onClick={() => deleteKey(item.id)}
                                                    >
                                                        {deleteLoading === item.id ? (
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
                {!loading && records.length > 0 && (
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
                                disabled={page <= 1 || loading}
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
                                disabled={page >= totalPages || loading}
                                onClick={() => setPage((current) => current + 1)}
                                aria-label="Next page"
                            >
                                <ChevronRight className="h-4 w-4" />
                            </Button>

                        </div>

                    </div>
                )}

            </Card>

        </div>
    );
}
