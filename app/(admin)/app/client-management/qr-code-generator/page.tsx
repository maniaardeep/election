/* eslint-disable @next/next/no-img-element */

"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import QRCode from "qrcode";
import {
  QrCode,
  Download,
  Printer,
  RefreshCcw,
  UserRound,
  MapPin,
  Smartphone,
  CheckCircle,
  Trash2,
  Link as LinkIcon,
  Save,
  Loader2,
} from "lucide-react";

import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";

const API_URL = process.env.NEXT_PUBLIC_PHP_API_URL;
const API_ENDPOINT = `${API_URL?.replace(/\/+$/, "")}/api/qrcode/qr-codes.php`;

type QRType = "full_details" | "link";

interface QRRecord {
  id: number;
  qr_name: string;
  qr_type: QRType;
  qr_content: string;
  created_at: string;
}

const initialForm = {
  qrName: "",
  qrType: "full_details" as QRType,
  link: "",
  voterId: "",
  name: "",
  mobile: "",
  assembly: "",
  partNo: "",
  serialNo: "",
  booth: "",
};

export default function ElectionQRCodeGeneratorPage() {
  const [form, setForm] = useState(initialForm);
  const [qrData, setQrData] = useState("");
  const [qrImageUrl, setQrImageUrl] = useState("");
  const [records, setRecords] = useState<QRRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const fetchRecords = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(API_ENDPOINT, {
        method: "GET",
        credentials: "include",
        cache: "no-store",
        headers: { Accept: "application/json" },
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to load QR codes.");
      }

      setRecords(result.data || []);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to load QR codes."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchRecords();
  }, [fetchRecords]);

  const buildQRContent = () => {
    if (form.qrType === "link") {
      const value = form.link.trim();

      if (!/^https?:\/\/.+/i.test(value)) {
        throw new Error("Please enter a valid HTTP or HTTPS URL.");
      }

      return value;
    }

    return JSON.stringify({
      voter_id: form.voterId.trim(),
      name: form.name.trim(),
      mobile: form.mobile.trim(),
      assembly: form.assembly.trim(),
      part_no: form.partNo.trim(),
      serial_no: form.serialNo.trim(),
      booth: form.booth.trim(),
    });
  };

  const generateImage = async (content: string) => {
    return QRCode.toDataURL(content, {
      width: 300,
      margin: 2,
      errorCorrectionLevel: "M",
    });
  };

  const handleGenerate = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    try {
      setError("");
      setMessage("");

      const content = buildQRContent();
      const image = await generateImage(content);

      setQrData(content);
      setQrImageUrl(image);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to generate QR code."
      );
    }
  };

  const handleSave = async () => {
    if (!qrData || !form.qrName.trim()) {
      setError("Please enter QR Name and generate QR code first.");
      return;
    }

    try {
      setSaving(true);
      setError("");
      setMessage("");

      const response = await fetch(API_ENDPOINT, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          qr_name: form.qrName.trim(),
          qr_type: form.qrType,
          qr_content: qrData,
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to save QR code.");
      }

      setMessage("QR code saved successfully.");
      await fetchRecords();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to save QR code."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm("Are you sure you want to delete this QR code?")) {
      return;
    }

    try {
      setDeletingId(id);
      setError("");
      setMessage("");

      const response = await fetch(`${API_ENDPOINT}?id=${id}`, {
        method: "DELETE",
        credentials: "include",
        headers: { Accept: "application/json" },
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to delete QR code.");
      }

      setMessage("QR code deleted successfully.");
      setRecords((previous) => previous.filter((item) => item.id !== id));
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to delete QR code."
      );
    } finally {
      setDeletingId(null);
    }
  };

  const handleSelectRecord = async (record: QRRecord) => {
    try {
      const image = await generateImage(record.qr_content);

      setQrData(record.qr_content);
      setQrImageUrl(image);

      setForm({
        ...initialForm,
        qrName: record.qr_name,
        qrType: record.qr_type,
      });
    } catch {
      setError("Unable to preview selected QR code.");
    }
  };

  const handleReset = () => {
    setForm(initialForm);
    setQrData("");
    setQrImageUrl("");
    setError("");
    setMessage("");
  };

  const downloadQR = () => {
    if (!qrImageUrl) return;

    const link = document.createElement("a");
    link.href = qrImageUrl;
    link.download = `${form.qrName || "election-qr-code"}.png`;
    link.click();
  };

  const printQR = () => {
    if (!qrImageUrl) return;

    const printWindow = window.open("", "_blank");
    if (!printWindow) {
      setError("Please allow pop-ups to print the QR code.");
      return;
    }

    const safeName = (form.qrName || "Election QR Code").replace(
      /[<>&"']/g,
      ""
    );

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Election QR Code</title>
          <style>
            body {
              font-family: Arial, sans-serif;
              text-align: center;
              padding: 40px;
            }
            img { width: 260px; height: 260px; }
          </style>
        </head>
        <body>
          <h2>${safeName}</h2>
          <img src="${qrImageUrl}" onload="window.print()" />
        </body>
      </html>
    `);

    printWindow.document.close();
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Election QR Code Generator"
        description="Create, manage, download and print election QR codes."
      />

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {message && (
        <div className="rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-700">
          {message}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardContent className="flex items-center gap-3 p-5">
            <div className="rounded-lg bg-primary/10 p-3 text-primary">
              <QrCode className="h-6 w-6" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">QR Generator</p>
              <p className="text-lg font-semibold">Election QR Code</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center gap-3 p-5">
            <div className="rounded-lg bg-green-500/10 p-3 text-green-600">
              <CheckCircle className="h-6 w-6" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Saved QR Codes</p>
              <p className="text-lg font-semibold">{records.length}</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center gap-3 p-5">
            <div className="rounded-lg bg-blue-500/10 p-3 text-blue-600">
              {form.qrType === "link" ? (
                <LinkIcon className="h-6 w-6" />
              ) : (
                <UserRound className="h-6 w-6" />
              )}
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Selected QR Type</p>
              <p className="text-lg font-semibold">
                {form.qrType === "link" ? "Only Link" : "Full Details"}
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardContent className="space-y-5 p-5">
            <div>
              <h3 className="font-semibold">QR Code Information</h3>
              <p className="mt-1 text-sm text-muted-foreground">
                Enter QR name and select the information to store in QR.
              </p>
            </div>

            <form onSubmit={handleGenerate} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2 sm:col-span-2">
                  <label className="text-sm font-medium">QR Name *</label>
                  <Input
                    required
                    placeholder="Enter QR name"
                    value={form.qrName}
                    onChange={(e) =>
                      setForm({ ...form, qrName: e.target.value })
                    }
                  />
                </div>

                <div className="space-y-2">
  <label className="text-sm font-medium">QR Type *</label>

  <select
    value={form.qrType}
    onChange={(e) => {
      setForm({
        ...form,
        qrType: e.target.value as QRType,
      });
      setQrData("");
      setQrImageUrl("");
    }}
    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
  >
    <option value="full_details">Full Details</option>
    <option value="link">Only Link</option>
  </select>
</div>

                {form.qrType === "link" ? (
                  <div className="space-y-2 sm:col-span-2">
                    <label className="text-sm font-medium">Website URL *</label>
                    <Input
                      required
                      type="url"
                      placeholder="https://example.com"
                      value={form.link}
                      onChange={(e) =>
                        setForm({ ...form, link: e.target.value })
                      }
                    />
                  </div>
                ) : (
                  <>
                    <div className="space-y-2">
                      <label className="text-sm font-medium">Voter ID *</label>
                      <Input
                        required
                        placeholder="Enter voter ID"
                        value={form.voterId}
                        onChange={(e) =>
                          setForm({
                            ...form,
                            voterId: e.target.value.toUpperCase(),
                          })
                        }
                      />
                    </div>

                    <div className="space-y-2">
                      <label className="text-sm font-medium">Voter Name *</label>
                      <Input
                        required
                        placeholder="Enter voter name"
                        value={form.name}
                        onChange={(e) =>
                          setForm({ ...form, name: e.target.value })
                        }
                      />
                    </div>

                    <div className="space-y-2">
                      <label className="text-sm font-medium">Mobile Number</label>
                      <Input
                        type="tel"
                        placeholder="Enter mobile number"
                        value={form.mobile}
                        onChange={(e) =>
                          setForm({ ...form, mobile: e.target.value })
                        }
                      />
                    </div>

                    <div className="space-y-2">
                      <label className="text-sm font-medium">Assembly *</label>
                      <Input
                        required
                        placeholder="Assembly number"
                        value={form.assembly}
                        onChange={(e) =>
                          setForm({ ...form, assembly: e.target.value })
                        }
                      />
                    </div>

                    <div className="space-y-2">
                      <label className="text-sm font-medium">Part Number *</label>
                      <Input
                        required
                        placeholder="Enter part number"
                        value={form.partNo}
                        onChange={(e) =>
                          setForm({ ...form, partNo: e.target.value })
                        }
                      />
                    </div>

                    <div className="space-y-2">
                      <label className="text-sm font-medium">Serial Number *</label>
                      <Input
                        required
                        placeholder="Enter serial number"
                        value={form.serialNo}
                        onChange={(e) =>
                          setForm({ ...form, serialNo: e.target.value })
                        }
                      />
                    </div>

                    <div className="space-y-2 sm:col-span-2">
                      <label className="text-sm font-medium">Polling Booth</label>
                      <Input
                        placeholder="Enter polling booth name"
                        value={form.booth}
                        onChange={(e) =>
                          setForm({ ...form, booth: e.target.value })
                        }
                      />
                    </div>
                  </>
                )}
              </div>

              <div className="flex flex-wrap justify-end gap-2 border-t pt-4">
                <Button type="button" variant="outline" onClick={handleReset}>
                  <RefreshCcw className="h-4 w-4" />
                  Reset
                </Button>

                <Button type="submit">
                  <QrCode className="h-4 w-4" />
                  Generate QR Code
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex min-h-[420px] flex-col items-center p-5">
            <div className="mb-5 w-full">
              <h3 className="font-semibold">QR Code Preview</h3>
              <p className="mt-1 text-sm text-muted-foreground">
                Preview your generated QR code.
              </p>
            </div>

            <div className="flex w-full flex-1 flex-col items-center justify-center rounded-lg border border-dashed bg-muted/20 p-5">
              {qrImageUrl ? (
                <>
                  <div className="rounded-xl border bg-white p-3 shadow-sm">
                    <img
                      src={qrImageUrl}
                      alt="Election QR Code"
                      width={220}
                      height={220}
                      className="h-[220px] w-[220px]"
                    />
                  </div>

                  <p className="mt-4 text-center font-semibold">
                    {form.qrName}
                  </p>

                  <Badge variant="success" className="mt-3">
                    QR Generated
                  </Badge>
                </>
              ) : (
                <div className="flex flex-col items-center text-center">
                  <div className="mb-3 rounded-xl bg-muted p-5">
                    <QrCode className="h-16 w-16 text-muted-foreground" />
                  </div>
                  <p className="font-medium">No QR Code Generated</p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Fill information and click Generate QR Code.
                  </p>
                </div>
              )}
            </div>

            <div className="mt-4 grid w-full grid-cols-2 gap-2">
              <Button
                variant="outline"
                onClick={downloadQR}
                disabled={!qrImageUrl}
              >
                <Download className="h-4 w-4" />
                Download
              </Button>

              <Button
                variant="outline"
                onClick={printQR}
                disabled={!qrImageUrl}
              >
                <Printer className="h-4 w-4" />
                Print
              </Button>
            </div>

            <Button
              className="mt-2 w-full"
              onClick={handleSave}
              disabled={!qrData || saving || !form.qrName.trim()}
            >
              {saving ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Save className="h-4 w-4" />
              )}
              {saving ? "Saving..." : "Save QR Code"}
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* SAVED QR CODE LIST */}
      <Card>
        <CardContent className="space-y-4 p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="font-semibold">Saved QR Codes</h3>
              <p className="mt-1 text-sm text-muted-foreground">
                Manage all created QR codes.
              </p>
            </div>

            <Button
              variant="outline"
              size="sm"
              onClick={fetchRecords}
              disabled={loading}
            >
              <RefreshCcw className="h-4 w-4" />
              Refresh
            </Button>
          </div>

          {loading ? (
            <div className="flex items-center justify-center gap-2 py-10 text-sm text-muted-foreground">
              <Loader2 className="h-5 w-5 animate-spin" />
              Loading QR codes...
            </div>
          ) : records.length === 0 ? (
            <div className="rounded-lg border border-dashed py-10 text-center">
              <QrCode className="mx-auto mb-2 h-10 w-10 text-muted-foreground" />
              <p className="font-medium">No QR Codes Found</p>
              <p className="mt-1 text-sm text-muted-foreground">
                Create and save your first QR code.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[650px] text-sm">
                <thead>
                  <tr className="border-b text-left text-muted-foreground">
                    <th className="p-3">QR Name</th>
                    <th className="p-3">QR Type</th>
                    <th className="p-3">Created At</th>
                    <th className="p-3">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {records.map((record) => (
                    <tr key={record.id} className="border-b last:border-0">
                      <td className="p-3 font-medium">{record.qr_name}</td>
                      <td className="p-3">
                        <Badge variant="secondary">
                          {record.qr_type === "link" ? "Only Link" : "Full Details"}
                        </Badge>
                      </td>
                      <td className="p-3 text-muted-foreground">
                        {new Date(record.created_at).toLocaleString()}
                      </td>
                      <td className="p-3">
                        <div className="flex items-center gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleSelectRecord(record)}
                          >
                            <QrCode className="h-4 w-4" />
                            View
                          </Button>

                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() => handleDelete(record.id)}
                            disabled={deletingId === record.id}
                          >
                            {deletingId === record.id ? (
                              <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                              <Trash2 className="h-4 w-4" />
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
      </Card>

      <Card>
        <CardContent className="flex items-start gap-3 p-4">
          <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-muted-foreground" />
          <div>
            <p className="text-sm font-medium">QR Code Information</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Full Details QR contains the entered voter information. Only Link
              QR contains just the website URL. Avoid storing mobile numbers or
              other sensitive voter information in publicly accessible QR codes.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
