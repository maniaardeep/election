
"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";

import {
    ArrowLeft,
    Save,
    Loader2,
    KeyRound,
    CalendarDays,
    Settings2,
    FileText,
    Copy,
    CheckCircle,
} from "lucide-react";

import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
    Card,
    CardContent,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";

const API_URL = process.env.NEXT_PUBLIC_PHP_API_URL;

interface KeyDetails {
    id: number;
    referral_code: string;
    key_prefix: string | null;
    key_type: string;
    key_length: number;
    key_sec: string | null;
    valid_from: string;
    valid_to: string;
    usage_limit: number;
    status: "active" | "disabled";
    notes: string | null;
}

interface DetailResponse {
    success: boolean;
    message: string;
    data: KeyDetails;
}

interface UpdateResponse {
    success: boolean;
    message: string;
}

export default function EditKeyPage() {

    const params = useParams();
    const router = useRouter();

    const id = String(params.id);

    const [form, setForm] = useState({
        referral_code: "",
        valid_from: "",
        valid_to: "",
        usage_limit: 1,
        status: "active",
        notes: "",
    });

    const [keyInfo, setKeyInfo] = useState<KeyDetails | null>(null);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const [copySuccess, setCopySuccess] = useState(false);

    // Copy Secret Key
    const copyLicenseKey = async () => {

        if (!keyInfo?.key_sec) return;

        try {

            await navigator.clipboard.writeText(keyInfo.key_sec);

            setCopySuccess(true);

            setTimeout(() => {
                setCopySuccess(false);
            }, 2000);

        } catch {
            setError("Unable to copy secret key.");
        }
    };

    // Fetch Key Details
    useEffect(() => {

        const controller = new AbortController();

        const fetchDetails = async () => {

            if (!API_URL) {
                setError("PHP API URL is not configured.");
                setLoading(false);
                return;
            }

            try {

                const response = await fetch(
                    `${API_URL.replace(/\/+$/, "")}/api/keys/detail.php?id=${encodeURIComponent(id)}`,
                    {
          credentials: "include",
                        cache: "no-store",
                        signal: controller.signal,
                    }
                );

                const result: DetailResponse = await response.json();

                if (!response.ok || !result.success) {
                    throw new Error(
                        result.message || "Unable to fetch key details."
                    );
                }

                const data = result.data;

                setKeyInfo(data);

                setForm({
                    referral_code: data.referral_code || "",
                    valid_from: data.valid_from?.slice(0, 10) || "",
                    valid_to: data.valid_to?.slice(0, 10) || "",
                    usage_limit: Number(data.usage_limit) || 1,
                    status: data.status || "active",
                    notes: data.notes || "",
                });

            } catch (err) {

                if (err instanceof Error && err.name === "AbortError") {
                    return;
                }

                setError(
                    err instanceof Error
                        ? err.message
                        : "Unable to load key."
                );

            } finally {

                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            }
        };

        fetchDetails();

        return () => controller.abort();

    }, [id]);

    // Handle Form Changes
    const handleChange = (
        e: React.ChangeEvent<
            HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
        >
    ) => {

        const { name, value } = e.target;

        setForm((prev) => ({
            ...prev,
            [name]: name === "usage_limit" ? Number(value) : value,
        }));
    };

    // Submit Update
    const handleSubmit = async (
        e: React.FormEvent<HTMLFormElement>
    ) => {

        e.preventDefault();

        if (!API_URL) {
            setError("PHP API URL is not configured.");
            return;
        }

        setError("");
        setSuccess("");

        if (!form.referral_code.trim()) {
            setError("Referral code is required.");
            return;
        }

        if (!form.valid_from || !form.valid_to) {
            setError("Please select both validity dates.");
            return;
        }

        if (form.valid_to < form.valid_from) {
            setError("Valid To cannot be earlier than Valid From.");
            return;
        }

        if (!Number.isInteger(form.usage_limit) || form.usage_limit < 1) {
            setError("Usage limit must be at least 1.");
            return;
        }

        setSaving(true);

        try {

            const response = await fetch(
                `${API_URL.replace(/\/+$/, "")}/api/keys/update.php`,
                {
          credentials: "include",
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        Accept: "application/json",
                    },
                    body: JSON.stringify({
                        id: Number(id),
                        ...form,
                    }),
                }
            );

            const result: UpdateResponse = await response.json();

            if (!response.ok || !result.success) {
                throw new Error(
                    result.message || "Unable to update key."
                );
            }

            setSuccess("Secret key updated successfully.");

            setTimeout(() => {
                router.push("/app/client-management/keys");
            }, 800);

        } catch (err) {

            setError(
                err instanceof Error
                    ? err.message
                    : "Update failed."
            );

        } finally {
            setSaving(false);
        }
    };

    // Loading
    if (loading) {
        return (
            <div className="flex min-h-[300px] items-center justify-center">
                <div className="flex items-center gap-3 text-muted-foreground">
                    <Loader2 className="h-5 w-5 animate-spin" />
                    Loading key details...
                </div>
            </div>
        );
    }

    // Key Not Found
    if (!keyInfo) {
        return (
            <div className="space-y-4">

                <div className="rounded-lg border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">
                    {error || "Secret key not found."}
                </div>

                <Button
                    variant="outline"
                    onClick={() =>
                        router.push("/app/client-management/keys")
                    }
                >
                    <ArrowLeft className="mr-2 h-4 w-4" />
                    Back to Keys
                </Button>

            </div>
        );
    }

    return (
        <div className="space-y-6">

            {/* PAGE HEADER */}
            <PageHeader
                title="Edit Secret Key"
                description="Update referral code, validity, usage limit and secret key status."
                actions={
                    <Button
                        variant="outline"
                        onClick={() =>
                            router.push("/app/client-management/keys")
                        }
                    >
                        <ArrowLeft className="mr-2 h-4 w-4" />
                        Back to List
                    </Button>
                }
            />

            {/* ERROR MESSAGE */}
            {error && (
                <div className="rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">
                    {error}
                </div>
            )}

            {/* SUCCESS MESSAGE */}
            {success && (
                <div className="rounded-lg border border-green-500/30 bg-green-500/5 p-3 text-sm text-green-700">
                    {success}
                </div>
            )}

            {/* KEY INFORMATION */}
            <Card>

                <CardHeader>
                    <div className="flex items-center gap-2">
                        <KeyRound className="h-5 w-5 text-primary" />
                        <CardTitle>Key Information</CardTitle>
                    </div>
                </CardHeader>

                <CardContent>

                    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">

                        <div>
                            <p className="text-xs text-muted-foreground">
                                Key ID
                            </p>
                            <p className="mt-1 font-semibold">
                                #{keyInfo.id}
                            </p>
                        </div>

                        <div>
                            <p className="text-xs text-muted-foreground">
                                Key Type
                            </p>
                            <p className="mt-1 font-semibold capitalize">
                                {keyInfo.key_type}
                            </p>
                        </div>

                        <div>
                            <p className="text-xs text-muted-foreground">
                                Key Length
                            </p>
                            <p className="mt-1 font-semibold">
                                {keyInfo.key_length} Characters
                            </p>
                        </div>

                        <div>
                            <p className="text-xs text-muted-foreground">
                                Prefix
                            </p>
                            <p className="mt-1 font-semibold">
                                {keyInfo.key_prefix || "None"}
                            </p>
                        </div>

                    </div>

                    {/* Secret KEY */}
                    <div className="mt-6 border-t pt-5">

                        <p className="text-xs text-muted-foreground">
                            Secret Key
                        </p>

                        <div className="mt-2 flex flex-wrap items-center gap-3">

                            <div className="flex min-h-10 items-center gap-2 rounded-lg border bg-muted/50 px-3 py-2">

                                <KeyRound className="h-4 w-4 shrink-0 text-muted-foreground" />

                                <span className="break-all font-mono text-sm font-semibold">
                                    {keyInfo.key_sec || "Not Available"}
                                </span>

                            </div>

                            {keyInfo.key_sec && (
                                <Button
                                    type="button"
                                    size="sm"
                                    variant="outline"
                                    onClick={copyLicenseKey}
                                >
                                    {copySuccess ? (
                                        <>
                                            <CheckCircle className="mr-2 h-4 w-4 text-green-600" />
                                            Copied
                                        </>
                                    ) : (
                                        <>
                                            <Copy className="mr-2 h-4 w-4" />
                                            Copy Key
                                        </>
                                    )}
                                </Button>
                            )}

                        </div>

                    </div>

                    <div className="mt-4 rounded-lg bg-muted/50 p-3 text-xs text-muted-foreground">
                        Key type, length and prefix are read-only. The original
                        secret key cannot be regenerated from a hash.
                    </div>

                </CardContent>
            </Card>

            {/* EDIT FORM */}
            <form onSubmit={handleSubmit} className="space-y-6">

                {/* REFERRAL INFORMATION */}
                <Card>

                    <CardHeader>
                        <div className="flex items-center gap-2">
                            <Settings2 className="h-5 w-5 text-primary" />
                            <CardTitle>Referral Information</CardTitle>
                        </div>
                    </CardHeader>

                    <CardContent className="grid gap-4 md:grid-cols-2">

                        <div className="md:col-span-2">
                            <Input
                                label="Referral Code"
                                name="referral_code"
                                value={form.referral_code}
                                onChange={handleChange}
                                placeholder="Enter referral code"
                                required
                                maxLength={100}
                            />
                        </div>

                        <div>

                            <label className="mb-2 block text-sm font-medium">
                                Key Status
                            </label>

                            <select
                                name="status"
                                value={form.status}
                                onChange={handleChange}
                                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                            >
                                <option value="active">
                                    Active
                                </option>

                                <option value="disabled">
                                    Disabled
                                </option>
                            </select>

                        </div>

                        <div>

                            <label className="mb-2 block text-sm font-medium">
                                Current Status
                            </label>

                            <div className="flex h-10 items-center">
                                <Badge
                                    variant={
                                        keyInfo.status === "active"
                                            ? "success"
                                            : "secondary"
                                    }
                                >
                                    {keyInfo.status === "active"
                                        ? "Active"
                                        : "Disabled"}
                                </Badge>
                            </div>

                        </div>

                    </CardContent>
                </Card>

                {/* VALIDITY AND USAGE */}
                <Card>

                    <CardHeader>
                        <div className="flex items-center gap-2">
                            <CalendarDays className="h-5 w-5 text-primary" />
                            <CardTitle>
                                Validity & Usage Settings
                            </CardTitle>
                        </div>
                    </CardHeader>

                    <CardContent className="grid gap-4 md:grid-cols-2">

                        <Input
                            label="Valid From"
                            name="valid_from"
                            type="date"
                            value={form.valid_from}
                            onChange={handleChange}
                            required
                        />

                        <Input
                            label="Valid To"
                            name="valid_to"
                            type="date"
                            value={form.valid_to}
                            onChange={handleChange}
                            min={form.valid_from || undefined}
                            required
                        />

                        <Input
                            label="Usage / Device Limit"
                            name="usage_limit"
                            type="number"
                            min="1"
                            step="1"
                            value={String(form.usage_limit)}
                            onChange={handleChange}
                            placeholder="Enter usage limit"
                            required
                        />

                    </CardContent>
                </Card>

                {/* NOTES */}
                <Card>

                    <CardHeader>
                        <div className="flex items-center gap-2">
                            <FileText className="h-5 w-5 text-primary" />
                            <CardTitle>
                                Additional Information
                            </CardTitle>
                        </div>
                    </CardHeader>

                    <CardContent>

                        <div>
                            <label className="mb-2 block text-sm font-medium">
                                Internal Notes
                            </label>

                            <textarea
                                name="notes"
                                value={form.notes}
                                onChange={handleChange}
                                rows={4}
                                placeholder="Enter internal notes..."
                                className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            />
                        </div>

                    </CardContent>
                </Card>

                {/* FORM ACTIONS */}
                <div className="flex flex-col-reverse justify-end gap-3 sm:flex-row">

                    <Button
                        type="button"
                        variant="outline"
                        onClick={() =>
                            router.push("/app/client-management/keys")
                        }
                        disabled={saving}
                    >
                        Cancel
                    </Button>

                    <Button type="submit" disabled={saving}>

                        {saving ? (
                            <>
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                Updating...
                            </>
                        ) : (
                            <>
                                <Save className="mr-2 h-4 w-4" />
                                Update Secret Key
                            </>
                        )}

                    </Button>

                </div>

            </form>

        </div>
    );
}
