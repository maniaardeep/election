
"use client";

import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { useRouter } from "next/navigation";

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

import {
    KeyRound,
    Copy,
    CheckCircle,
    Loader2,
    RefreshCcw,
} from "lucide-react";

const API_URL = process.env.NEXT_PUBLIC_PHP_API_URL;

type KeyType = "alphanumeric" | "numeric" | "hex";

interface GeneratedKey {
    id: number;
    key: string;
    referral_code: string;
    status: string;
    valid_from: string;
    valid_to: string;
}

interface CreateResponse {
    success: boolean;
    message: string;
    data?: {
        total_generated: number;
        keys: GeneratedKey[];
    };
}

// Generate a cryptographically random secret key.
function generateLicenseKey(
    type: KeyType,
    length: number,
    prefix: string
): string {
    const characterSets: Record<KeyType, string> = {
        alphanumeric: "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789",
        numeric: "0123456789",
        hex: "0123456789ABCDEF",
    };

    const characters = characterSets[type];

    const safeLength = Math.max(6, Math.min(64, length));
    const randomValues = new Uint8Array(safeLength);

    crypto.getRandomValues(randomValues);

    let key = "";

    for (let i = 0; i < safeLength; i++) {
        key += characters[randomValues[i] % characters.length];
    }

    return `${prefix}${key}`;
}

export default function CreateKeyPage() {
    const router = useRouter();

    const today = new Date().toISOString().split("T")[0];

    const nextYear = new Date();
    nextYear.setFullYear(nextYear.getFullYear() + 1);
    const defaultValidTo = nextYear.toISOString().split("T")[0];

    const [form, setForm] = useState({
        referral_code: "",
        limit: 1,
        length: 6,
        prefix: "",
        key_sec: "",
        key_type: "alphanumeric" as KeyType,
        valid_from: today,
        valid_to: defaultValidTo,
        usage_limit: 1,
        status: "active",
        notes: "",
    });

    const [isSubmitting, setIsSubmitting] = useState(false);
    const [message, setMessage] = useState("");
    const [messageType, setMessageType] = useState<"success" | "error">(
        "success"
    );

    const [generatedKeys, setGeneratedKeys] = useState<GeneratedKey[]>([]);
    const [copiedKey, setCopiedKey] = useState<string | null>(null);

    // Generate live preview whenever key settings change.
    useEffect(() => {
        const newKey = generateLicenseKey(
            form.key_type,
            form.length,
            form.prefix
        );

        // eslint-disable-next-line react-hooks/set-state-in-effect
        setForm((previous) => ({
            ...previous,
            key_sec: newKey,
        }));
    }, [form.key_type, form.length, form.prefix]);

    // Update form fields.
    const updateField = (
        name: keyof typeof form,
        value: string | number
    ) => {
        setForm((previous) => ({
            ...previous,
            [name]: value,
        }));
    };

    // Manually regenerate preview.
    const refreshPreview = () => {
        const newKey = generateLicenseKey(
            form.key_type,
            form.length,
            form.prefix
        );

        setForm((previous) => ({
            ...previous,
            key_sec: newKey,
        }));
    };

    // Copy individual key.
    const copyKey = async (key: string) => {
        try {
            await navigator.clipboard.writeText(key);
            setCopiedKey(key);

            setTimeout(() => {
                setCopiedKey((current) =>
                    current === key ? null : current
                );
            }, 2000);
        } catch {
            setMessage("Unable to copy secret key.");
            setMessageType("error");
        }
    };

    // Copy all generated keys.
    const copyAllKeys = async () => {
        try {
            await navigator.clipboard.writeText(
                generatedKeys.map((item) => item.key).join("\n")
            );

            setMessage("All generated keys copied successfully.");
            setMessageType("success");
        } catch {
            setMessage("Unable to copy generated keys.");
            setMessageType("error");
        }
    };

    // Submit form.
    const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        setIsSubmitting(true);
        setMessage("");
        setGeneratedKeys([]);

        try {
            if (!API_URL) {
                throw new Error("PHP API URL is not configured.");
            }

            if (!form.referral_code.trim()) {
                throw new Error("Please enter referral code.");
            }

            if (form.limit < 1 || form.limit > 1000) {
                throw new Error("Number of keys must be between 1 and 1000.");
            }

            if (form.length < 6 || form.length > 64) {
                throw new Error("Key length must be between 6 and 64.");
            }

            if (form.usage_limit < 1) {
                throw new Error("Usage limit must be at least 1.");
            }

            if (form.valid_to < form.valid_from) {
                throw new Error(
                    "Valid To date must be greater than or equal to Valid From."
                );
            }

            if (!form.key_sec) {
                throw new Error("Please generate a secret key first.");
            }

            const response = await fetch(
                `${API_URL.replace(/\/+$/, "")}/api/keys/create.php`,
                {
          credentials: "include",
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        Accept: "application/json",
                    },
                    body: JSON.stringify({
                        ...form,
                        key_sec: form.key_sec,
                    }),
                }
            );

            const result: CreateResponse = await response.json();

            if (!response.ok || !result.success) {
                throw new Error(
                    result.message || "Unable to generate Secret keys."
                );
            }

            setGeneratedKeys(result.data?.keys || []);
            setMessage(
                result.message || "secret keys generated successfully."
            );
            setMessageType("success");

        } catch (error) {
            setMessage(
                error instanceof Error
                    ? error.message
                    : "Something went wrong."
            );
            setMessageType("error");
        } finally {
            setIsSubmitting(false);
        }
    };

    // Reset form.
    const handleReset = () => {
        setForm({
            referral_code: "",
            limit: 1,
            length: 6,
            prefix: "",
            key_sec: generateLicenseKey("alphanumeric", 6, ""),
            key_type: "alphanumeric",
            valid_from: today,
            valid_to: defaultValidTo,
            usage_limit: 1,
            status: "active",
            notes: "",
        });

        setGeneratedKeys([]);
        setMessage("");
        setCopiedKey(null);
    };

    return (
        <div className="space-y-6">

            <PageHeader
                title="Generate Secret Keys"
                description="Create and manage secret keys with custom validity, usage limits and key formats."
            />

            {/* API Response Message */}
            {message && (
                <div
                    className={`flex flex-wrap items-center justify-between gap-2 rounded-md border p-3 text-sm ${
                        messageType === "success"
                            ? "border-green-300 bg-green-50 text-green-700"
                            : "border-red-300 bg-red-50 text-red-700"
                    }`}
                >
                    <span>{message}</span>
                </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">

                {/* Key Generation Details */}
                <Card>
                    <CardHeader>
                        <CardTitle>Key Generation Details</CardTitle>
                    </CardHeader>

                    <CardContent className="grid gap-4 md:grid-cols-3">

                        <Input
                            label="Referral Code"
                            name="referral_code"
                            value={form.referral_code}
                            onChange={(e) =>
                                updateField("referral_code", e.target.value)
                            }
                            placeholder="REF123"
                            required
                            disabled={isSubmitting}
                        />

                        <Input
                            label="Number of Keys"
                            name="limit"
                            type="number"
                            min="1"
                            max="1000"
                            value={String(form.limit)}
                            onChange={(e) =>
                                updateField("limit", Number(e.target.value))
                            }
                            required
                            disabled={isSubmitting}
                        />

                        <Input
                            label="Key Length"
                            name="length"
                            type="number"
                            min="6"
                            max="64"
                            value={String(form.length)}
                            onChange={(e) =>
                                updateField("length", Number(e.target.value))
                            }
                            required
                            disabled={isSubmitting}
                        />

                        <Input
                            label="Key Prefix"
                            name="prefix"
                            value={form.prefix}
                            onChange={(e) =>
                                updateField("prefix", e.target.value)
                            }
                            placeholder="LIC-"
                            disabled={isSubmitting}
                        />

                        <div className="space-y-2">
                            <label className="text-sm font-medium">
                                Key Type *
                            </label>

                            <select
                                name="key_type"
                                value={form.key_type}
                                onChange={(e) =>
                                    updateField(
                                        "key_type",
                                        e.target.value as KeyType
                                    )
                                }
                                required
                                disabled={isSubmitting}
                                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                            >
                                <option value="alphanumeric">
                                    Alphanumeric
                                </option>
                                <option value="numeric">Numeric</option>
                                <option value="hex">Hexadecimal</option>
                            </select>
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium">
                                Key Status *
                            </label>

                            <select
                                name="status"
                                value={form.status}
                                onChange={(e) =>
                                    updateField("status", e.target.value)
                                }
                                required
                                disabled={isSubmitting}
                                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                            >
                                <option value="active">Active</option>
                                <option value="disabled">Disabled</option>
                            </select>
                        </div>

                    </CardContent>
                </Card>

                {/* Validity & Usage */}
                <Card>
                    <CardHeader>
                        <CardTitle>Validity & Usage Settings</CardTitle>
                    </CardHeader>

                    <CardContent className="grid gap-4 md:grid-cols-3">

                        <Input
                            label="Valid From *"
                            name="valid_from"
                            type="date"
                            value={form.valid_from}
                            onChange={(e) =>
                                updateField("valid_from", e.target.value)
                            }
                            required
                            disabled={isSubmitting}
                        />

                        <Input
                            label="Valid To *"
                            name="valid_to"
                            type="date"
                            value={form.valid_to}
                            onChange={(e) =>
                                updateField("valid_to", e.target.value)
                            }
                            required
                            disabled={isSubmitting}
                        />

                        <Input
                            label="Usage Limit"
                            name="usage_limit"
                            type="number"
                            min="1"
                            value={String(form.usage_limit)}
                            onChange={(e) =>
                                updateField(
                                    "usage_limit",
                                    Number(e.target.value)
                                )
                            }
                            required
                            disabled={isSubmitting}
                        />

                    </CardContent>
                </Card>

                {/* Live secret Key Preview */}
                <Card>
                    <CardHeader>
                        <CardTitle>Live secret Key Preview</CardTitle>
                    </CardHeader>

                    <CardContent>

                        <div className="rounded-lg border border-dashed border-primary/40 bg-primary/5 p-5">

                            <div className="mb-3 flex items-center gap-2 text-sm text-muted-foreground">
                                <KeyRound className="h-4 w-4" />
                                Actual Generated secret Key
                                <Badge variant="success">Live</Badge>
                            </div>

                            <div className="flex flex-wrap items-center justify-between gap-3">

                                <p className="break-all font-mono text-xl font-bold tracking-wider text-foreground">
                                    {form.key_sec || "Generating..."}
                                </p>

                                <Button
                                    type="button"
                                    size="sm"
                                    variant="outline"
                                    onClick={refreshPreview}
                                    disabled={isSubmitting}
                                >
                                    <RefreshCcw className="mr-2 h-4 w-4" />
                                    Regenerate
                                </Button>

                            </div>

                            <div className="mt-4 flex flex-wrap gap-2">
                                <Badge variant="secondary">
                                    {form.key_type}
                                </Badge>

                                <Badge variant="secondary">
                                    {form.length} Characters
                                </Badge>

                                {form.prefix && (
                                    <Badge variant="secondary">
                                        Prefix: {form.prefix}
                                    </Badge>
                                )}
                            </div>

                            <p className="mt-3 text-xs text-muted-foreground">
                                This is a real randomly generated key.
                                The same value is submitted to PHP API in key_sec.
                            </p>

                        </div>

                        <div className="mt-4 grid gap-3 sm:grid-cols-3">

                            <div className="rounded-lg border p-3">
                                <p className="text-xs text-muted-foreground">
                                    Total Keys
                                </p>
                                <p className="mt-1 font-semibold">
                                    {form.limit}
                                </p>
                            </div>

                            <div className="rounded-lg border p-3">
                                <p className="text-xs text-muted-foreground">
                                    Key Length
                                </p>
                                <p className="mt-1 font-semibold">
                                    {form.length} Characters
                                </p>
                            </div>

                            <div className="rounded-lg border p-3">
                                <p className="text-xs text-muted-foreground">
                                    Usage Per Key
                                </p>
                                <p className="mt-1 font-semibold">
                                    {form.usage_limit}
                                </p>
                            </div>

                        </div>

                    </CardContent>
                </Card>

                {/* Additional Information */}
                <Card>
                    <CardHeader>
                        <CardTitle>Additional Information</CardTitle>
                    </CardHeader>

                    <CardContent>
                        <div className="space-y-2">
                            <label className="text-sm font-medium">
                                Notes
                            </label>

                            <textarea
                                name="notes"
                                value={form.notes}
                                onChange={(e) =>
                                    updateField("notes", e.target.value)
                                }
                                placeholder="Enter additional information..."
                                rows={4}
                                disabled={isSubmitting}
                                className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm outline-none placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
                            />
                        </div>
                    </CardContent>
                </Card>

                {/* Action Buttons */}
                <div className="flex flex-wrap justify-end gap-3">

                    <Button
                        type="button"
                        variant="outline"
                        disabled={isSubmitting}
                        onClick={handleReset}
                    >
                        <RefreshCcw className="mr-2 h-4 w-4" />
                        Reset
                    </Button>

                    <Button
                        type="button"
                        variant="outline"
                        disabled={isSubmitting}
                        onClick={() => router.push("/app/keys")}
                    >
                        Cancel
                    </Button>

                    <Button
                        type="submit"
                        disabled={
                            isSubmitting ||
                            !form.referral_code.trim() ||
                            !form.key_sec ||
                            form.limit < 1 ||
                            form.limit > 1000 ||
                            form.length < 6 ||
                            form.length > 64 ||
                            form.usage_limit < 1
                        }
                    >
                        {isSubmitting ? (
                            <>
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                Generating...
                            </>
                        ) : (
                            <>
                                <KeyRound className="mr-2 h-4 w-4" />
                                Generate Keys
                            </>
                        )}
                    </Button>

                </div>

            </form>

            {/* Generated Keys */}
            {generatedKeys.length > 0 && (
                <Card>

                    <CardHeader>
                        <div className="flex flex-wrap items-center justify-between gap-3">

                            <div>
                                <CardTitle>Generated secret Keys</CardTitle>
                                <p className="mt-1 text-sm text-muted-foreground">
                                    {generatedKeys.length} keys generated successfully.
                                    Save these keys securely.
                                </p>
                            </div>

                            <Button
                                size="sm"
                                variant="outline"
                                onClick={copyAllKeys}
                            >
                                <Copy className="mr-2 h-4 w-4" />
                                Copy All
                            </Button>

                        </div>
                    </CardHeader>

                    <CardContent className="p-0">
                        <div className="overflow-x-auto">
                            <table className="data-table w-full text-sm">

                                <thead>
                                    <tr className="border-b border-border bg-muted/50">
                                        <th className="px-4 py-3 text-left font-medium text-muted-foreground">
                                            #
                                        </th>
                                        <th className="px-4 py-3 text-left font-medium text-muted-foreground">
                                            secret Key
                                        </th>
                                        <th className="px-4 py-3 text-left font-medium text-muted-foreground">
                                            Referral Code
                                        </th>
                                        <th className="px-4 py-3 text-left font-medium text-muted-foreground">
                                            Validity
                                        </th>
                                        <th className="px-4 py-3 text-left font-medium text-muted-foreground">
                                            Status
                                        </th>
                                        <th className="px-4 py-3 text-right font-medium text-muted-foreground">
                                            Action
                                        </th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {generatedKeys.map((item, index) => (
                                        <tr
                                            key={item.id}
                                            className="border-b border-border last:border-0 hover:bg-muted/50"
                                        >
                                            <td className="px-4 py-3 text-muted-foreground">
                                                {index + 1}
                                            </td>

                                            <td className="px-4 py-3">
                                                <span className="break-all font-mono font-semibold">
                                                    {item.key}
                                                </span>
                                            </td>

                                            <td className="px-4 py-3">
                                                {item.referral_code}
                                            </td>

                                            <td className="whitespace-nowrap px-4 py-3">
                                                <p>{item.valid_from}</p>
                                                <p className="text-xs text-muted-foreground">
                                                    To: {item.valid_to}
                                                </p>
                                            </td>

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

                                            <td className="px-4 py-3 text-right">
                                                <Button
                                                    size="icon-sm"
                                                    variant="outline"
                                                    title="Copy key"
                                                    aria-label={`Copy key ${index + 1}`}
                                                    onClick={() => copyKey(item.key)}
                                                >
                                                    {copiedKey === item.key ? (
                                                        <CheckCircle className="h-4 w-4 text-green-600" />
                                                    ) : (
                                                        <Copy className="h-4 w-4" />
                                                    )}
                                                </Button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>

                            </table>
                        </div>
                    </CardContent>
                </Card>
            )}

        </div>
    );
}
