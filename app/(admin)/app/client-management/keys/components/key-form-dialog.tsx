
"use client";

import { useEffect, useState } from "react";
import type { FormEvent } from "react";

import {
  X,
  KeyRound,
  RefreshCcw,
  Copy,
  CheckCircle,
  Loader2,
  CalendarDays,
  Settings2,
  FileText,
  Save,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

const API_URL = process.env.NEXT_PUBLIC_PHP_API_URL;

type KeyType = "alphanumeric" | "numeric" | "hex";
type DialogMode = "create" | "edit";

interface GeneratedKey {
  id: number;
  key: string;
  referral_code: string;
  status: string;
  valid_from: string;
  valid_to: string;
}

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

interface Props {
  open: boolean;
  mode: DialogMode;
  keyId?: number | null;
  onClose: () => void;
  onSaved: () => void;
}

interface CreateResponse {
  success: boolean;
  message: string;
  data?: {
    total_generated: number;
    keys: GeneratedKey[];
  };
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

const getDate = (date: Date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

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

  const safeLength = Math.max(6, Math.min(64, length));
  const characters = characterSets[type];
  const randomValues = new Uint8Array(safeLength);

  crypto.getRandomValues(randomValues);

  let key = "";

  for (let i = 0; i < safeLength; i++) {
    key += characters[randomValues[i] % characters.length];
  }

  return `${prefix}${key}`;
}

const initialForm = () => {
  const today = new Date();
  const nextYear = new Date();

  nextYear.setFullYear(nextYear.getFullYear() + 1);

  return {
    referral_code: "",
    limit: 1,
    length: 6,
    prefix: "",
    key_sec: generateLicenseKey("alphanumeric", 6, ""),
    key_type: "alphanumeric" as KeyType,
    valid_from: getDate(today),
    valid_to: getDate(nextYear),
    usage_limit: 1,
    status: "active",
    notes: "",
  };
};

const Field = ({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) => (
  <div className="space-y-2">
    <label className="text-sm font-semibold">{label}</label>
    {children}
  </div>
);

const inputClass =
  "h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/15 disabled:opacity-50";

export default function KeyFormDialog({
  open,
  mode,
  keyId,
  onClose,
  onSaved,
}: Props) {
  const [form, setForm] = useState(initialForm);

  const [keyInfo, setKeyInfo] = useState<KeyDetails | null>(null);

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const [generatedKeys, setGeneratedKeys] = useState<GeneratedKey[]>([]);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const [copyAllSuccess, setCopyAllSuccess] = useState(false);

  const isEdit = mode === "edit";

  // Reset and load details when popup opens.
  useEffect(() => {
    if (!open) return;

    // eslint-disable-next-line react-hooks/set-state-in-effect
    setError("");
    setMessage("");
    setGeneratedKeys([]);
    setCopiedKey(null);
    setCopyAllSuccess(false);
    setKeyInfo(null);

    if (mode === "create") {
      setForm(initialForm());
      setLoading(false);
      return;
    }

    if (!keyId || !API_URL) {
      setError("Invalid key ID or PHP API URL is not configured.");
      setLoading(false);
      return;
    }

    const controller = new AbortController();

    const loadDetails = async () => {
      setLoading(true);

      try {
        const response = await fetch(
          `${API_URL.replace(/\/+$/, "")}/api/keys/detail.php?id=${encodeURIComponent(String(keyId))}`,
          {
          credentials: "include",
            cache: "no-store",
            signal: controller.signal,
          }
        );

        const result: DetailResponse = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(result.message || "Unable to fetch key details.");
        }

        const data = result.data;

        setKeyInfo(data);

        setForm((previous) => ({
          ...previous,
          referral_code: data.referral_code || "",
          valid_from: data.valid_from?.slice(0, 10) || "",
          valid_to: data.valid_to?.slice(0, 10) || "",
          usage_limit: Number(data.usage_limit) || 1,
          status: data.status || "active",
          notes: data.notes || "",
        }));
      } catch (err) {
        if (err instanceof Error && err.name === "AbortError") return;

        setError(
          err instanceof Error
            ? err.message
            : "Unable to load key details."
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    loadDetails();

    return () => controller.abort();
  }, [open, mode, keyId]);

  // Generate a new preview when create settings change.
  useEffect(() => {
    if (!open || mode !== "create") return;

    // eslint-disable-next-line react-hooks/set-state-in-effect
    setForm((previous) => ({
      ...previous,
      key_sec: generateLicenseKey(
        previous.key_type,
        previous.length,
        previous.prefix
      ),
    }));
  }, [form.key_type, form.length, form.prefix, mode, open]);

  const updateField = (
    name: keyof typeof form,
    value: string | number
  ) => {
    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const regeneratePreview = () => {
    setForm((previous) => ({
      ...previous,
      key_sec: generateLicenseKey(
        previous.key_type,
        previous.length,
        previous.prefix
      ),
    }));
  };

  const copyKey = async (key: string) => {
    try {
      await navigator.clipboard.writeText(key);
      setCopiedKey(key);

      window.setTimeout(() => {
        setCopiedKey((current) => current === key ? null : current);
      }, 2000);
    } catch {
      setError("Unable to copy secret key.");
    }
  };

  const copyAllKeys = async () => {
    try {
      await navigator.clipboard.writeText(
        generatedKeys.map((item) => item.key).join("\n")
      );

      setCopyAllSuccess(true);

      window.setTimeout(() => setCopyAllSuccess(false), 2000);
    } catch {
      setError("Unable to copy generated keys.");
    }
  };

  // CREATE
  const handleCreate = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!API_URL) {
      setError("PHP API URL is not configured.");
      return;
    }

    if (!form.referral_code.trim()) {
      setError("Please enter referral code.");
      return;
    }

    if (form.limit < 1 || form.limit > 1000) {
      setError("Number of keys must be between 1 and 1000.");
      return;
    }

    if (form.length < 6 || form.length > 64) {
      setError("Key length must be between 6 and 64.");
      return;
    }

    if (form.usage_limit < 1) {
      setError("Usage limit must be at least 1.");
      return;
    }

    if (form.valid_to < form.valid_from) {
      setError("Valid To must be greater than or equal to Valid From.");
      return;
    }

    setSaving(true);
    setError("");
    setMessage("");
    setGeneratedKeys([]);

    try {
      const response = await fetch(
        `${API_URL.replace(/\/+$/, "")}/api/keys/create.php`,
        {
          credentials: "include",
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify(form),
        }
      );

      const result: CreateResponse = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to generate keys.");
      }

      setGeneratedKeys(result.data?.keys || []);
      setMessage(result.message || "Secret keys generated successfully.");

      onSaved();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to generate secret keys."
      );
    } finally {
      setSaving(false);
    }
  };

  // UPDATE
  const handleUpdate = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!API_URL || !keyId) {
      setError("Invalid key ID or API URL.");
      return;
    }

    setError("");
    setMessage("");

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
            id: Number(keyId),
            referral_code: form.referral_code,
            valid_from: form.valid_from,
            valid_to: form.valid_to,
            usage_limit: form.usage_limit,
            status: form.status,
            notes: form.notes,
          }),
        }
      );

      const result: UpdateResponse = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to update key.");
      }

      setMessage(result.message || "Secret key updated successfully.");

      onSaved();
      onClose();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to update secret key."
      );
    } finally {
      setSaving(false);
    }
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/60 p-3 backdrop-blur-sm sm:p-5"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget && !saving) onClose();
      }}
    >
      <div className="flex max-h-[94vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border bg-background shadow-2xl">

        {/* HEADER */}
        <div className="flex items-center justify-between gap-4 border-b bg-gradient-to-r from-slate-950 via-indigo-950 to-blue-900 px-5 py-5 text-white sm:px-7">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-white/10 p-3">
              {isEdit ? <Settings2 size={22} /> : <Sparkles size={22} />}
            </div>

            <div>
              <h2 className="text-lg font-bold sm:text-xl">
                {isEdit ? "Edit Secret Key" : "Generate Secret Keys"}
              </h2>
              <p className="mt-1 text-xs text-blue-100/80 sm:text-sm">
                {isEdit
                  ? "Update key information, validity and usage settings."
                  : "Configure and generate secure license keys."}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            className="rounded-lg p-2 text-white/80 transition hover:bg-white/10 hover:text-white disabled:opacity-50"
            aria-label="Close dialog"
          >
            <X size={21} />
          </button>
        </div>

        {/* BODY */}
        <div className="min-h-0 flex-1 overflow-y-auto p-5 sm:p-7">

          {error && (
            <div className="mb-5 flex items-start gap-2 rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">
              <ShieldCheck size={17} className="mt-0.5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {message && (
            <div className="mb-5 flex items-start gap-2 rounded-lg border border-green-500/30 bg-green-500/5 p-3 text-sm text-green-700 dark:text-green-400">
              <CheckCircle size={17} className="mt-0.5 shrink-0" />
              <span>{message}</span>
            </div>
          )}

          {loading ? (
            <div className="flex min-h-64 items-center justify-center gap-3 text-sm text-muted-foreground">
              <Loader2 className="h-5 w-5 animate-spin" />
              Loading key details...
            </div>
          ) : (
            <>
              {/* EDIT KEY INFORMATION */}
              {isEdit && keyInfo && (
                <div className="mb-6 rounded-xl border bg-muted/20 p-5">
                  <div className="mb-4 flex items-center gap-2">
                    <KeyRound className="h-5 w-5 text-primary" />
                    <h3 className="font-semibold">Key Information</h3>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <div>
                      <p className="text-xs text-muted-foreground">Key ID</p>
                      <p className="mt-1 font-semibold">#{keyInfo.id}</p>
                    </div>

                    <div>
                      <p className="text-xs text-muted-foreground">Key Type</p>
                      <p className="mt-1 font-semibold capitalize">{keyInfo.key_type}</p>
                    </div>

                    <div>
                      <p className="text-xs text-muted-foreground">Key Length</p>
                      <p className="mt-1 font-semibold">{keyInfo.key_length} Characters</p>
                    </div>

                    <div>
                      <p className="text-xs text-muted-foreground">Prefix</p>
                      <p className="mt-1 font-semibold">{keyInfo.key_prefix || "None"}</p>
                    </div>
                  </div>

                  <div className="mt-5 border-t pt-4">
                    <p className="mb-2 text-xs text-muted-foreground">Secret Key</p>

                    <div className="flex flex-wrap items-center gap-3">
                      <code className="break-all rounded-lg border bg-background px-3 py-2 text-sm font-semibold">
                        {keyInfo.key_sec || "Not Available"}
                      </code>

                      {keyInfo.key_sec && (
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          onClick={() => copyKey(keyInfo.key_sec!)}
                        >
                          {copiedKey === keyInfo.key_sec ? (
                            <CheckCircle className="mr-2 h-4 w-4 text-green-600" />
                          ) : (
                            <Copy className="mr-2 h-4 w-4" />
                          )}
                          Copy
                        </Button>
                      )}
                    </div>

                    <p className="mt-3 text-xs text-muted-foreground">
                      Key type, length and prefix are read-only.
                    </p>
                  </div>
                </div>
              )}

              {/* FORM */}
              <form
                id="key-form"
                onSubmit={isEdit ? handleUpdate : handleCreate}
                className="space-y-6"
              >
                {/* GENERATION DETAILS */}
                {!isEdit && (
                  <section className="space-y-4">
                    <div className="flex items-center gap-2 border-b pb-3">
                      <KeyRound className="h-5 w-5 text-primary" />
                      <h3 className="font-semibold">Key Generation Details</h3>
                    </div>

                    <div className="grid gap-4 md:grid-cols-3">
                      <Field label="Referral Code *">
                        <input
                          value={form.referral_code}
                          onChange={(e) => updateField("referral_code", e.target.value)}
                          placeholder="REF123"
                          required
                          disabled={saving}
                          className={inputClass}
                        />
                      </Field>

                      <Field label="Number of Keys *">
                        <input
                          type="number"
                          min="1"
                          max="1000"
                          value={form.limit}
                          onChange={(e) => updateField("limit", Number(e.target.value))}
                          required
                          disabled={saving}
                          className={inputClass}
                        />
                      </Field>

                      <Field label="Key Length *">
                        <input
                          type="number"
                          min="6"
                          max="64"
                          value={form.length}
                          onChange={(e) => updateField("length", Number(e.target.value))}
                          required
                          disabled={saving}
                          className={inputClass}
                        />
                      </Field>

                      <Field label="Key Prefix">
                        <input
                          value={form.prefix}
                          onChange={(e) => updateField("prefix", e.target.value)}
                          placeholder="LIC-"
                          disabled={saving}
                          className={inputClass}
                        />
                      </Field>

                      <Field label="Key Type *">
                        <select
                          value={form.key_type}
                          onChange={(e) => updateField("key_type", e.target.value as KeyType)}
                          disabled={saving}
                          className={inputClass}
                        >
                          <option value="alphanumeric">Alphanumeric</option>
                          <option value="numeric">Numeric</option>
                          <option value="hex">Hexadecimal</option>
                        </select>
                      </Field>

                      <Field label="Key Status *">
                        <select
                          value={form.status}
                          onChange={(e) => updateField("status", e.target.value)}
                          disabled={saving}
                          className={inputClass}
                        >
                          <option value="active">Active</option>
                          <option value="disabled">Disabled</option>
                        </select>
                      </Field>
                    </div>
                  </section>
                )}

                {/* EDIT REFERRAL DETAILS */}
                {isEdit && (
                  <section className="space-y-4">
                    <div className="flex items-center gap-2 border-b pb-3">
                      <Settings2 className="h-5 w-5 text-primary" />
                      <h3 className="font-semibold">Referral Information</h3>
                    </div>

                    <div className="grid gap-4 md:grid-cols-2">
                      <Field label="Referral Code *">
                        <input
                          value={form.referral_code}
                          onChange={(e) => updateField("referral_code", e.target.value)}
                          maxLength={100}
                          required
                          disabled={saving}
                          className={inputClass}
                        />
                      </Field>

                      <Field label="Key Status *">
                        <select
                          value={form.status}
                          onChange={(e) => updateField("status", e.target.value)}
                          disabled={saving}
                          className={inputClass}
                        >
                          <option value="active">Active</option>
                          <option value="disabled">Disabled</option>
                        </select>
                      </Field>
                    </div>
                  </section>
                )}

                {/* VALIDITY */}
                <section className="space-y-4">
                  <div className="flex items-center gap-2 border-b pb-3">
                    <CalendarDays className="h-5 w-5 text-primary" />
                    <h3 className="font-semibold">Validity & Usage Settings</h3>
                  </div>

                  <div className="grid gap-4 md:grid-cols-3">
                    <Field label="Valid From *">
                      <input
                        type="date"
                        value={form.valid_from}
                        onChange={(e) => updateField("valid_from", e.target.value)}
                        required
                        disabled={saving}
                        className={inputClass}
                      />
                    </Field>

                    <Field label="Valid To *">
                      <input
                        type="date"
                        min={form.valid_from}
                        value={form.valid_to}
                        onChange={(e) => updateField("valid_to", e.target.value)}
                        required
                        disabled={saving}
                        className={inputClass}
                      />
                    </Field>

                    <Field label="Usage Limit *">
                      <input
                        type="number"
                        min="1"
                        step="1"
                        value={form.usage_limit}
                        onChange={(e) => updateField("usage_limit", Number(e.target.value))}
                        required
                        disabled={saving}
                        className={inputClass}
                      />
                    </Field>
                  </div>
                </section>

                {/* CREATE PREVIEW */}
                {!isEdit && (
                  <section className="rounded-xl border border-primary/20 bg-primary/[0.04] p-5">
                    <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-2">
                        <KeyRound className="h-5 w-5 text-primary" />
                        <h3 className="font-semibold">Live Secret Key Preview</h3>
                        <Badge variant="success">Live</Badge>
                      </div>

                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={regeneratePreview}
                        disabled={saving}
                      >
                        <RefreshCcw className="mr-2 h-4 w-4" />
                        Regenerate
                      </Button>
                    </div>

                    <div className="break-all rounded-lg border bg-background px-4 py-4 font-mono text-lg font-bold tracking-wider">
                      {form.key_sec}
                    </div>

                    <div className="mt-3 flex flex-wrap gap-2">
                      <Badge variant="secondary">{form.key_type}</Badge>
                      <Badge variant="secondary">{form.length} Characters</Badge>
                      <Badge variant="secondary">Prefix: {form.prefix || "None"}</Badge>
                    </div>

                    <p className="mt-3 text-xs text-muted-foreground">
                      This preview is submitted as key_sec to your existing PHP API.
                    </p>
                  </section>
                )}

                {/* NOTES */}
                <section className="space-y-4">
                  <div className="flex items-center gap-2 border-b pb-3">
                    <FileText className="h-5 w-5 text-primary" />
                    <h3 className="font-semibold">Additional Information</h3>
                  </div>

                  <Field label="Internal Notes">
                    <textarea
                      value={form.notes}
                      onChange={(e) => updateField("notes", e.target.value)}
                      rows={3}
                      placeholder="Enter additional information..."
                      disabled={saving}
                      className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/15 disabled:opacity-50"
                    />
                  </Field>
                </section>
              </form>

              {/* GENERATED KEYS */}
              {!isEdit && generatedKeys.length > 0 && (
                <section className="mt-7 overflow-hidden rounded-xl border">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b bg-muted/30 p-4">
                    <div>
                      <h3 className="font-semibold">Generated Secret Keys</h3>
                      <p className="mt-1 text-xs text-muted-foreground">
                        {generatedKeys.length} keys generated successfully.
                      </p>
                    </div>

                    <Button
                      size="sm"
                      variant="outline"
                      onClick={copyAllKeys}
                    >
                      {copyAllSuccess ? (
                        <CheckCircle className="mr-2 h-4 w-4 text-green-600" />
                      ) : (
                        <Copy className="mr-2 h-4 w-4" />
                      )}
                      {copyAllSuccess ? "Copied" : "Copy All"}
                    </Button>
                  </div>

                  <div className="max-h-64 overflow-auto">
                    {generatedKeys.map((item, index) => (
                      <div
                        key={item.id}
                        className="flex items-center justify-between gap-3 border-b p-3 last:border-0"
                      >
                        <div className="min-w-0">
                          <p className="text-xs text-muted-foreground">Key #{index + 1}</p>
                          <code className="break-all text-sm font-semibold">
                            {item.key}
                          </code>
                        </div>

                        <Button
                          size="icon-sm"
                          variant="outline"
                          onClick={() => copyKey(item.key)}
                          aria-label={`Copy key ${index + 1}`}
                        >
                          {copiedKey === item.key ? (
                            <CheckCircle className="h-4 w-4 text-green-600" />
                          ) : (
                            <Copy className="h-4 w-4" />
                          )}
                        </Button>
                      </div>
                    ))}
                  </div>
                </section>
              )}
            </>
          )}
        </div>

        {/* FOOTER */}
        <div className="flex flex-col-reverse gap-3 border-t bg-muted/20 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-7">
          <p className="hidden text-xs text-muted-foreground sm:block">
            {isEdit ? "Update the selected key details." : "Review your settings before generating."}
          </p>

          <div className="flex flex-col-reverse gap-2 sm:flex-row">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={saving}
            >
              {generatedKeys.length > 0 ? "Close" : "Cancel"}
            </Button>

            {generatedKeys.length === 0 && (
              <Button
                type="submit"
                form="key-form"
                disabled={
                  loading ||
                  saving ||
                  (isEdit && !keyInfo) ||
                  !form.referral_code.trim() ||
                  form.valid_to < form.valid_from ||
                  form.usage_limit < 1 ||
                  (!isEdit && (form.limit < 1 || form.limit > 1000 || form.length < 6 || form.length > 64))
                }
              >
                {saving ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    {isEdit ? "Updating..." : "Generating..."}
                  </>
                ) : (
                  <>
                    {isEdit ? (
                      <Save className="mr-2 h-4 w-4" />
                    ) : (
                      <KeyRound className="mr-2 h-4 w-4" />
                    )}
                    {isEdit ? "Update Key" : "Generate Keys"}
                  </>
                )}
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
