
"use client";

import { useState } from "react";
import type { FormEvent } from "react";

import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";

const API_URL = process.env.NEXT_PUBLIC_PHP_API_URL;

const electionTypes = [
  "Vidhan Sabha",
  "Vidhan Parishad",
  "Municipal Corporation",
  "Municipal Council",
  "Nagar Panchayat",
  "Zilla Parishad",
  "Gram Panchayat",
  "Panchayat Samiti",
];

const headers = [1, 2, 3, 4];

const singleHeaderElections = [
  "Vidhan Sabha",
  "Vidhan Parishad",
];

export default function NewProductPage() {
  const [electionType, setElectionType] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState<"success" | "error">(
    "success"
  );

  // Dynamic Header Logic
  const visibleHeaders = !electionType
    ? []
    : singleHeaderElections.includes(electionType)
      ? [1]
      : headers;

  // Submit Form
  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setIsSubmitting(true);
    setMessage("");

    try {
      if (!API_URL) {
        throw new Error("PHP API URL is not configured.");
      }

      const form = e.currentTarget;
      const formData = new FormData(form);

      const response = await fetch(
        `${API_URL}/api/client/create.php`,
        {
          credentials: "include",
          method: "POST",
          body: formData,
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to save election banner.");
      }

      setMessage(result.message || "Election banner created successfully.");
      setMessageType("success");

      form.reset();
      setElectionType("");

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

  // Reset Form
  const handleReset = () => {
    setElectionType("");
    setMessage("");
  };

  return (
    <div className="space-y-6">

      <PageHeader
        title="Add Election Client"
        description="Create and manage election banner details, candidates, parties and media."
      />

      {/* API RESPONSE MESSAGE */}
      {message && (
        <div
          className={`rounded-md border p-3 text-sm ${
            messageType === "success"
              ? "border-green-300 bg-green-50 text-green-700"
              : "border-red-300 bg-red-50 text-red-700"
          }`}
        >
          {message}
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        encType="multipart/form-data"
        className="space-y-6"
      >

        {/* BASIC INFORMATION */}
        <Card>
          <CardHeader>
            <CardTitle>Basic Information</CardTitle>
          </CardHeader>

          <CardContent className="grid gap-4 md:grid-cols-3">

            {/* ELECTION TYPE */}
            <div className="space-y-2">
              <label className="text-sm font-medium">
                Election Type *
              </label>

              <select
                name="election_type"
                value={electionType}
                onChange={(e) => setElectionType(e.target.value)}
                required
                disabled={isSubmitting}
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
              >
                <option value="">Select Election Type</option>

                {electionTypes.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </div>

            <Input
              label="Referral Code"
              name="referral_code"
              placeholder="REF123"
              required
            />

            {/* SLIP STATUS */}
            <div className="space-y-2">
              <label className="text-sm font-medium">
                Slip Status *
              </label>

              <select
                name="slip_status"
                required
                defaultValue=""
                disabled={isSubmitting}
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
              >
                <option value="" disabled>
                  Select Status
                </option>
                <option value="1">Active</option>
                <option value="0">Inactive</option>
              </select>
            </div>

            <Input
              label="Client Name"
              name="client_name"
              placeholder="Janseva"
              required
            />

            <Input
              label="Banner Media"
              name="media_file"
              type="file"
              accept="image/*,video/*,audio/*,.pdf,.doc,.docx,.xls,.xlsx"
            />

          </CardContent>
        </Card>

        {/* IMAGE INFORMATION */}
        <Card>
          <CardHeader>
            <CardTitle>Banner Images & Media</CardTitle>
          </CardHeader>

          <CardContent className="grid gap-4 md:grid-cols-2">

            <Input
              label="Flash Screen Image"
              name="flash_image"
              type="file"
              accept="image/*"
              required
            />

            <Input
              label="Home Images"
              name="home_images[]"
              type="file"
              accept="image/*"
              multiple
              required
            />

            <Input
              label="Slip Symbol"
              name="slip_symbol"
              type="file"
              accept="image/*"
            />

          </CardContent>
        </Card>

        {/* DYNAMIC HEADER SECTIONS */}
        {visibleHeaders.map((header) => (
          <Card key={header}>
            <CardHeader>
              <CardTitle>Header {header}</CardTitle>
            </CardHeader>

            <CardContent className="grid gap-4 md:grid-cols-2">

              <Input
                label="Party Name (Marathi)"
                name={`party_marathi_${header}`}
                placeholder="पक्षाचे नाव"
                disabled={isSubmitting}
              />

              <Input
                label="Party Name (English)"
                name={`party_english_${header}`}
                placeholder="Party name"
                disabled={isSubmitting}
              />

              <Input
                label="Candidate Name (Marathi)"
                name={`candidate_marathi_${header}`}
                placeholder="उमेदवाराचे नाव"
                disabled={isSubmitting}
              />

              <Input
                label="Candidate Name (English)"
                name={`candidate_english_${header}`}
                placeholder="Candidate name"
                disabled={isSubmitting}
              />

              <Input
                label="Election Symbol (Marathi)"
                name={`symbol_marathi_${header}`}
                placeholder="निवडणूक चिन्ह"
                disabled={isSubmitting}
              />

              <Input
                label="Election Symbol (English)"
                name={`symbol_english_${header}`}
                placeholder="Election symbol"
                disabled={isSubmitting}
              />

            </CardContent>
          </Card>
        ))}

        {/* ACTION BUTTONS */}
        <div className="flex justify-end gap-3">

          <Button
            type="reset"
            variant="outline"
            disabled={isSubmitting}
            onClick={handleReset}
          >
            Reset
          </Button>

          <Button
            type="submit"
            disabled={isSubmitting}
          >
            {isSubmitting ? "Saving..." : "Save Banner"}
          </Button>

        </div>

      </form>
    </div>
  );
}
