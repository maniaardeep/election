/* eslint-disable @next/next/no-img-element */

"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";

import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";

import {
  ArrowLeft,
  Save,
  Loader2,
  Image as ImageIcon,
  Trash2,
  Upload,
  FileText,
  X,
} from "lucide-react";

const API_URL = process.env.NEXT_PUBLIC_PHP_API_URL;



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
  { key: "party_marathi", label: "Party Name (Marathi)" },
  { key: "party_english", label: "Party Name (English)" },
  { key: "candidate_marathi", label: "Candidate Name (Marathi)" },
  { key: "candidate_english", label: "Candidate Name (English)" },
  { key: "symbol_marathi", label: "Symbol Name (Marathi)" },
  { key: "symbol_english", label: "Symbol Name (English)" },
] as const;

type BannerForm = {
  election_type: string;
  referral_code: string;
  slip_status: string;
  client_name: string;

  party_marathi_1: string;
  party_english_1: string;
  candidate_marathi_1: string;
  candidate_english_1: string;
  symbol_marathi_1: string;
  symbol_english_1: string;

  party_marathi_2: string;
  party_english_2: string;
  candidate_marathi_2: string;
  candidate_english_2: string;
  symbol_marathi_2: string;
  symbol_english_2: string;

  party_marathi_3: string;
  party_english_3: string;
  candidate_marathi_3: string;
  candidate_english_3: string;
  symbol_marathi_3: string;
  symbol_english_3: string;

  party_marathi_4: string;
  party_english_4: string;
  candidate_marathi_4: string;
  candidate_english_4: string;
  symbol_marathi_4: string;
  symbol_english_4: string;
};

type BannerDetails = BannerForm & {
  id: number;
  media_file: string | null;
  flash_image: string;
  home_images: string[];
  slip_symbol: string | null;
  created_at: string;
  updated_at?: string;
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

  party_marathi_1: "",
  party_english_1: "",
  candidate_marathi_1: "",
  candidate_english_1: "",
  symbol_marathi_1: "",
  symbol_english_1: "",

  party_marathi_2: "",
  party_english_2: "",
  candidate_marathi_2: "",
  candidate_english_2: "",
  symbol_marathi_2: "",
  symbol_english_2: "",

  party_marathi_3: "",
  party_english_3: "",
  candidate_marathi_3: "",
  candidate_english_3: "",
  symbol_marathi_3: "",
  symbol_english_3: "",

  party_marathi_4: "",
  party_english_4: "",
  candidate_marathi_4: "",
  candidate_english_4: "",
  symbol_marathi_4: "",
  symbol_english_4: "",
};

export default function EditElectionBannerPage() {
  const params = useParams();
  const router = useRouter();

  const id = params.id as string;

  const [form, setForm] = useState<BannerForm>(INITIAL_FORM);

  const [loading, setLoading] = useState(true);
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

  const [originalData, setOriginalData] = useState<BannerDetails | null>(null);

  const getFileUrl = (path: string) => {
    if (!API_URL || !path) return "";

    if (path.startsWith("http://") || path.startsWith("https://")) {
      return path;
    }

    return `${API_URL.replace(/\/$/, "")}/${path.replace(/^\//, "")}`;
  };

  const fetchBanner = useCallback(async () => {
    if (!API_URL) {
      setError("PHP API URL is not configured in .env.local.");
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError("");

      const response = await fetch(
        `${API_URL.replace(/\/$/, "")}/api/client/detail.php?id=${encodeURIComponent(id)}`,
        {
          credentials: "include", cache: "no-store" }
      );

      const result: DetailResponse = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to load banner.");
      }

      const data = result.data;

      setOriginalData(data);

      setForm({
        election_type: data.election_type || "",
        referral_code: data.referral_code || "",
        slip_status: String(data.slip_status ?? 1),
        client_name: data.client_name || "",

        party_marathi_1: data.party_marathi_1 || "",
        party_english_1: data.party_english_1 || "",
        candidate_marathi_1: data.candidate_marathi_1 || "",
        candidate_english_1: data.candidate_english_1 || "",
        symbol_marathi_1: data.symbol_marathi_1 || "",
        symbol_english_1: data.symbol_english_1 || "",

        party_marathi_2: data.party_marathi_2 || "",
        party_english_2: data.party_english_2 || "",
        candidate_marathi_2: data.candidate_marathi_2 || "",
        candidate_english_2: data.candidate_english_2 || "",
        symbol_marathi_2: data.symbol_marathi_2 || "",
        symbol_english_2: data.symbol_english_2 || "",

        party_marathi_3: data.party_marathi_3 || "",
        party_english_3: data.party_english_3 || "",
        candidate_marathi_3: data.candidate_marathi_3 || "",
        candidate_english_3: data.candidate_english_3 || "",
        symbol_marathi_3: data.symbol_marathi_3 || "",
        symbol_english_3: data.symbol_english_3 || "",

        party_marathi_4: data.party_marathi_4 || "",
        party_english_4: data.party_english_4 || "",
        candidate_marathi_4: data.candidate_marathi_4 || "",
        candidate_english_4: data.candidate_english_4 || "",
        symbol_marathi_4: data.symbol_marathi_4 || "",
        symbol_english_4: data.symbol_english_4 || "",
      });

      setOldMediaFile(data.media_file || null);
      setOldFlashImage(data.flash_image || "");
      setOldSlipSymbol(data.slip_symbol || null);

      setKeepHomeImages(
        Array.isArray(data.home_images) ? data.home_images : []
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong while loading banner."
      );
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchBanner();
  }, [fetchBanner]);

  const handleChange = (field: keyof BannerForm, value: string) => {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  const handleHomeImages = (files: FileList | null) => {
    if (!files) return;

    const selectedFiles = Array.from(files);

    setHomeImages((previous) => [...previous, ...selectedFiles]);
  };

  const removeNewHomeImage = (index: number) => {
    setHomeImages((previous) =>
      previous.filter((_, fileIndex) => fileIndex !== index)
    );
  };

  const removeOldHomeImage = (image: string) => {
    setKeepHomeImages((previous) =>
      previous.filter((item) => item !== image)
    );
  };

  const validateForm = () => {
    if (!form.election_type) {
      return "Please select election type.";
    }

    if (!form.referral_code.trim()) {
      return "Please enter referral code.";
    }

    if (!form.client_name.trim()) {
      return "Please enter client name.";
    }

    if (!oldFlashImage && !flashImage) {
      return "Flash image is required.";
    }

    if (keepHomeImages.length === 0 && homeImages.length === 0) {
      return "At least one home image is required.";
    }

    return "";
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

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

      formData.append("id", id);

      Object.entries(form).forEach(([key, value]) => {
        formData.append(key, value);
      });

      // Existing home images that should remain.
      formData.append(
        "keep_home_images",
        JSON.stringify(keepHomeImages)
      );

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

      const response = await fetch(
        `${API_URL.replace(/\/$/, "")}/api/client/update.php`,
        {
          credentials: "include",
          method: "POST",
          body: formData,
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to Update Client.");
      }

      setSuccess("Election banner updated successfully.");

      setTimeout(() => {
        router.push("/app/client-management/clients/list");
        router.refresh();
      }, 1000);

    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong while updating banner."
      );
    } finally {
      setSaving(false);
    }
  };

  const visibleHeaders = SINGLE_HEADER_ELECTIONS.includes(
    form.election_type
  )
    ? [1]
    : [1, 2, 3, 4];

  if (loading) {
    return (
      <div className="flex min-h-96 items-center justify-center gap-2">
        <Loader2 className="h-5 w-5 animate-spin" />
        <span className="text-sm text-muted-foreground">
          Loading election banner...
        </span>
      </div>
    );
  }

  if (error && !originalData) {
    return (
      <div className="space-y-4">
        <PageHeader title="Edit Election Client" />

        <Card>
          <CardContent className="space-y-4 p-6">
            <p className="text-sm text-destructive">{error}</p>

            <Button onClick={fetchBanner} variant="outline">
              Retry
            </Button>

            <Link href="/app/client-management/clients/list">
              <Button variant="outline">
                <ArrowLeft className="h-4 w-4" />
                Back to List
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">

      {/* PAGE HEADER */}
      <PageHeader
        title="Edit Election Client"
        description={`Update election banner information. Banner ID: #${id}`}
        actions={
          <Link href="/app/client-management/clients/list">
            <Button variant="outline">
              <ArrowLeft className="h-4 w-4" />
              Back to List
            </Button>
          </Link>
        }
      />

      {error && (
        <div className="rounded-lg border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive">
          {error}
        </div>
      )}

      {success && (
        <div className="rounded-lg border border-green-500/30 bg-green-500/5 px-4 py-3 text-sm text-green-600">
          {success}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">

        {/* BASIC INFORMATION */}
        <Card>
          <CardHeader>
            <CardTitle>Basic Information</CardTitle>
          </CardHeader>

          <CardContent className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">

            <div className="space-y-2">
              <label className="text-sm font-medium">
                Election Type <span className="text-destructive">*</span>
              </label>

              <select
                value={form.election_type}
                onChange={(e) =>
                  handleChange("election_type", e.target.value)
                }
                required
                className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
              >
                <option value="">Select Election Type</option>

                {ELECTION_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">
                Referral Code <span className="text-destructive">*</span>
              </label>

              <Input
                value={form.referral_code}
                onChange={(e) =>
                  handleChange("referral_code", e.target.value)
                }
                placeholder="Enter referral code"
                required
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">
                Client Name <span className="text-destructive">*</span>
              </label>

              <Input
                value={form.client_name}
                onChange={(e) =>
                  handleChange("client_name", e.target.value)
                }
                placeholder="Enter client name"
                required
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">
                Slip Status
              </label>

              <select
                value={form.slip_status}
                onChange={(e) =>
                  handleChange("slip_status", e.target.value)
                }
                className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
              >
                <option value="1">Active</option>
                <option value="0">Inactive</option>
              </select>
            </div>

          </CardContent>
        </Card>

        {/* MEDIA FILE */}
        <Card>
          <CardHeader>
            <CardTitle>Media File</CardTitle>
          </CardHeader>

          <CardContent className="space-y-4">

            {oldMediaFile && (
              <div className="flex items-center gap-3 rounded-lg border p-3">
                <FileText className="h-6 w-6 text-muted-foreground" />

                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium">
                    Existing Media File
                  </p>

                  <a
                    href={getFileUrl(oldMediaFile)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="break-all text-xs text-primary underline"
                  >
                    View current file
                  </a>
                </div>

                <Badge variant="success">Uploaded</Badge>
              </div>
            )}

            <div className="space-y-2">
              <label className="text-sm font-medium">
                Replace Media File
              </label>

              <input
                type="file"
                accept="image/*,video/*,audio/*,.pdf,.doc,.docx,.xls,.xlsx"
                onChange={(e) =>
                  setMediaFile(e.target.files?.[0] || null)
                }
                className="block w-full rounded-md border p-2 text-sm"
              />

              <p className="text-xs text-muted-foreground">
                Optional. Leave empty to keep the existing file. Maximum 20 MB.
              </p>

              {mediaFile && (
                <p className="text-xs text-green-600">
                  New file: {mediaFile.name}
                </p>
              )}
            </div>

          </CardContent>
        </Card>

        {/* FLASH IMAGE */}
        <Card>
          <CardHeader>
            <CardTitle>Flash Image</CardTitle>
          </CardHeader>

          <CardContent className="space-y-4">

            {oldFlashImage && (
              <div>
                <p className="mb-2 text-sm font-medium">
                  Current Flash Image
                </p>

                <img
                  src={getFileUrl(oldFlashImage)}
                  alt="Current flash image"
                  className="max-h-52 w-full rounded-lg border object-contain"
                />
              </div>
            )}

            <div className="space-y-2">
              <label className="text-sm font-medium">
                Replace Flash Image
              </label>

              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                onChange={(e) =>
                  setFlashImage(e.target.files?.[0] || null)
                }
                className="block w-full rounded-md border p-2 text-sm"
              />

              <p className="text-xs text-muted-foreground">
                Optional. Existing image will be retained if no new image is selected.
              </p>

              {flashImage && (
                <img
                  src={URL.createObjectURL(flashImage)}
                  alt="New flash preview"
                  className="max-h-52 rounded-lg border object-contain"
                />
              )}
            </div>

          </CardContent>
        </Card>

        {/* HOME IMAGES */}
        <Card>
          <CardHeader>
            <CardTitle>Home Images</CardTitle>
          </CardHeader>

          <CardContent className="space-y-5">

            {/* EXISTING IMAGES */}
            <div>
              <div className="mb-3 flex items-center justify-between">
                <p className="text-sm font-medium">
                  Existing Images ({keepHomeImages.length})
                </p>

                <Badge variant="secondary">
                  Saved Images
                </Badge>
              </div>

              {keepHomeImages.length === 0 ? (
                <p className="rounded-lg border border-dashed p-5 text-center text-sm text-muted-foreground">
                  No existing home images. Please upload at least one image.
                </p>
              ) : (
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
                  {keepHomeImages.map((image, index) => (
                    <div
                      key={`${image}-${index}`}
                      className="relative overflow-hidden rounded-lg border"
                    >
                      <img
                        src={getFileUrl(image)}
                        alt={`Home image ${index + 1}`}
                        className="h-36 w-full object-cover"
                      />

                      <button
                        type="button"
                        onClick={() => removeOldHomeImage(image)}
                        className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full bg-destructive text-white shadow"
                        title="Remove image"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* NEW IMAGES */}
            <div className="space-y-3 border-t pt-4">
              <label className="text-sm font-medium">
                Upload New Home Images
              </label>

              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                multiple
                onChange={(e) => handleHomeImages(e.target.files)}
                className="block w-full rounded-md border p-2 text-sm"
              />

              <p className="text-xs text-muted-foreground">
                You can select multiple images. Existing images will remain unless removed above.
              </p>

              {homeImages.length > 0 && (
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
                  {homeImages.map((file, index) => (
                    <div
                      key={`${file.name}-${index}`}
                      className="relative overflow-hidden rounded-lg border"
                    >
                      <img
                        src={URL.createObjectURL(file)}
                        alt={file.name}
                        className="h-36 w-full object-cover"
                      />

                      <button
                        type="button"
                        onClick={() => removeNewHomeImage(index)}
                        className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full bg-destructive text-white shadow"
                        title="Remove new image"
                      >
                        <X className="h-4 w-4" />
                      </button>

                      <p className="truncate px-2 py-1 text-xs">
                        {file.name}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>

          </CardContent>
        </Card>

        {/* SLIP SYMBOL */}
        <Card>
          <CardHeader>
            <CardTitle>Slip Symbol</CardTitle>
          </CardHeader>

          <CardContent className="space-y-4">

            {oldSlipSymbol && (
              <div>
                <p className="mb-2 text-sm font-medium">
                  Current Slip Symbol
                </p>

                <img
                  src={getFileUrl(oldSlipSymbol)}
                  alt="Current slip symbol"
                  className="h-28 w-28 rounded-lg border object-contain"
                />
              </div>
            )}

            <div className="space-y-2">
              <label className="text-sm font-medium">
                Replace Slip Symbol
              </label>

              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                onChange={(e) =>
                  setSlipSymbol(e.target.files?.[0] || null)
                }
                className="block w-full rounded-md border p-2 text-sm"
              />

              <p className="text-xs text-muted-foreground">
                Optional. Existing symbol will be retained if no new image is selected.
              </p>

              {slipSymbol && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={URL.createObjectURL(slipSymbol)}
                  alt="New slip symbol"
                  className="h-28 w-28 rounded-lg border object-contain"
                />
              )}
            </div>

          </CardContent>
        </Card>

        {/* HEADER INFORMATION */}
        {form.election_type && (
          <Card>
            <CardHeader>
              <CardTitle>Candidate & Party Information</CardTitle>
              <p className="text-sm text-muted-foreground">
                Configure party, candidate and symbol details.
              </p>
            </CardHeader>

            <CardContent className="space-y-6">

              {visibleHeaders.map((number) => (
                <div
                  key={number}
                  className="space-y-4 rounded-lg border p-4"
                >
                  <h3 className="font-semibold">
                    Header {number}
                  </h3>

                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {HEADER_FIELDS.map((field) => {
                      const key = `${field.key}_${number}` as keyof BannerForm;

                      return (
                        <div
                          key={key}
                          className="space-y-2"
                        >
                          <label className="text-sm font-medium">
                            {field.label}
                          </label>

                          <Input
                            value={form[key]}
                            onChange={(e) =>
                              handleChange(key, e.target.value)
                            }
                            placeholder={`Enter ${field.label}`}
                          />
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}

            </CardContent>
          </Card>
        )}

        {/* SUBMIT BUTTONS */}
        <div className="flex flex-col justify-end gap-3 sm:flex-row">

          <Link href="/app/client-management/clients/list">
            <Button
              type="button"
              variant="outline"
              className="w-full sm:w-auto"
              disabled={saving}
            >
              Cancel
            </Button>
          </Link>

          <Button
            type="submit"
            disabled={saving}
            className="w-full sm:w-auto"
          >
            {saving ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Updating...
              </>
            ) : (
              <>
                <Save className="h-4 w-4" />
                Update Client
              </>
            )}
          </Button>

        </div>

      </form>
    </div>
  );
}
