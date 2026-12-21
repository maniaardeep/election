
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Plus,
  RefreshCw,
  Search,
  Trash2,
  Users,
  CheckCircle,
  XCircle,
  X,
  UserPlus,
  ShieldCheck,
  FileText,
  Loader2,
  Filter,
  Layers3,
  Tag,
} from "lucide-react";

import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";

interface UserType {
  id: number;
  type_name: string;
  description: string | null;
  status: string;
  created_at: string;
}

const API_URL =
  `${process.env.NEXT_PUBLIC_PHP_API_URL}/api/user/user-types.php`;

export default function UserTypesPage() {
  const [userTypes, setUserTypes] = useState<UserType[]>([]);
  const [typeName, setTypeName] = useState("");
  const [description, setDescription] = useState("");

  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);

  // Fetch User Types
  const fetchUserTypes = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(API_URL, {
        method: "GET",
        credentials: "include",
        cache: "no-store",
        headers: {
          Accept: "application/json",
        },
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to fetch user types.");
      }

      setUserTypes(result.data || []);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchUserTypes();
  }, [fetchUserTypes]);

  // Create User Type
  const createUserType = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!typeName.trim()) {
      setError("User type name is required.");
      return;
    }

    try {
      setSaving(true);
      setError("");
      setMessage("");

      const response = await fetch(API_URL, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          type_name: typeName.trim(),
          description: description.trim(),
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to create user type.");
      }

      setTypeName("");
      setDescription("");
      setShowForm(false);

      setMessage(result.message || "User type created successfully.");

      await fetchUserTypes();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setSaving(false);
    }
  };

  // Delete User Type
  const deleteUserType = async (id: number) => {
    if (!window.confirm("Are you sure you want to delete this user type?")) {
      return;
    }

    try {
      setDeletingId(id);
      setError("");
      setMessage("");

      const response = await fetch(API_URL, {
        method: "DELETE",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({ id }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to delete user type.");
      }

      setMessage(result.message || "User type deleted successfully.");

      await fetchUserTypes();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setDeletingId(null);
    }
  };

  // Search
  const filteredTypes = useMemo(() => {
    const searchText = search.toLowerCase().trim();

    return userTypes.filter((item) =>
      `${item.type_name} ${item.description || ""}`
        .toLowerCase()
        .includes(searchText)
    );
  }, [userTypes, search]);

  // Statistics
  const totalTypes = userTypes.length;

  const activeTypes = userTypes.filter(
    (item) => item.status?.toLowerCase() === "active"
  ).length;

  const inactiveTypes = totalTypes - activeTypes;

  return (
    <div className="min-h-screen space-y-6 pb-8">

      {/* Page Header */}
      <PageHeader
        title="User Types"
        description="Create and manage user categories and access classifications."
      />

      {/* Statistics */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">

        <Card className="overflow-hidden border-border/70 shadow-sm">
          <CardContent className="flex items-center justify-between p-5">
            <div>
              <p className="text-sm font-medium text-muted-foreground">
                Total User Types
              </p>
              <h3 className="mt-2 text-3xl font-bold tracking-tight">
                {totalTypes}
              </h3>
              <p className="mt-1 text-xs text-muted-foreground">
                All registered categories
              </p>
            </div>

            <div className="rounded-2xl bg-blue-500/10 p-3.5">
              <Layers3 className="h-7 w-7 text-blue-600" />
            </div>
          </CardContent>
        </Card>

        <Card className="overflow-hidden border-border/70 shadow-sm">
          <CardContent className="flex items-center justify-between p-5">
            <div>
              <p className="text-sm font-medium text-muted-foreground">
                Active Types
              </p>
              <h3 className="mt-2 text-3xl font-bold tracking-tight text-green-600">
                {activeTypes}
              </h3>
              <p className="mt-1 text-xs text-muted-foreground">
                Currently active categories
              </p>
            </div>

            <div className="rounded-2xl bg-green-500/10 p-3.5">
              <CheckCircle className="h-7 w-7 text-green-600" />
            </div>
          </CardContent>
        </Card>

        <Card className="overflow-hidden border-border/70 shadow-sm">
          <CardContent className="flex items-center justify-between p-5">
            <div>
              <p className="text-sm font-medium text-muted-foreground">
                Inactive Types
              </p>
              <h3 className="mt-2 text-3xl font-bold tracking-tight text-red-500">
                {inactiveTypes}
              </h3>
              <p className="mt-1 text-xs text-muted-foreground">
                Other status categories
              </p>
            </div>

            <div className="rounded-2xl bg-red-500/10 p-3.5">
              <XCircle className="h-7 w-7 text-red-500" />
            </div>
          </CardContent>
        </Card>

      </div>

      {/* Success Alert */}
      {message && (
        <div className="flex items-center gap-3 rounded-xl border border-green-500/30 bg-green-500/5 p-4 text-sm text-green-700 dark:text-green-400">
          <CheckCircle className="h-5 w-5 shrink-0" />
          <span className="flex-1">{message}</span>
          <button
            onClick={() => setMessage("")}
            className="rounded-md p-1 hover:bg-green-500/10"
            aria-label="Dismiss success message"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Error Alert */}
      {error && (
        <div className="flex items-center gap-3 rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">
          <XCircle className="h-5 w-5 shrink-0" />
          <span className="flex-1">{error}</span>
          <button
            onClick={() => setError("")}
            className="rounded-md p-1 hover:bg-destructive/10"
            aria-label="Dismiss error message"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* User Types List */}
      <Card className="overflow-hidden border-border/70 shadow-sm">

        {/* List Header */}
        <CardHeader className="border-b bg-muted/20 px-5 py-5">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">

            <div>
              <div className="flex items-center gap-2">
                <div className="rounded-lg bg-primary/10 p-2">
                  <Users className="h-5 w-5 text-primary" />
                </div>

                <CardTitle className="text-lg">
                  User Types List
                </CardTitle>

                <span className="rounded-full bg-primary/10 px-2.5 py-1 text-xs font-semibold text-primary">
                  {filteredTypes.length}
                </span>
              </div>

              <p className="mt-2 text-sm text-muted-foreground">
                View and manage all available user types.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={fetchUserTypes}
                disabled={loading}
              >
                <RefreshCw
                  className={`mr-2 h-4 w-4 ${loading ? "animate-spin" : ""}`}
                />
                Refresh
              </Button>

              <Button
                size="sm"
                onClick={() => {
                  setError("");
                  setTypeName("");
                  setDescription("");
                  setShowForm(true);
                }}
              >
                <Plus className="mr-2 h-4 w-4" />
                Add User Type
              </Button>
            </div>

          </div>
        </CardHeader>

        <CardContent className="space-y-5 p-5">

          {/* Search */}
          <div className="flex flex-col gap-3 rounded-xl border bg-muted/10 p-4 sm:flex-row sm:items-center sm:justify-between">

            <div className="flex items-center gap-2">
              <div className="rounded-lg bg-primary/10 p-2">
                <Filter className="h-4 w-4 text-primary" />
              </div>

              <div>
                <p className="text-sm font-semibold">Search & Filter</p>
                <p className="text-xs text-muted-foreground">
                  Find user types by name or description.
                </p>
              </div>
            </div>

            <div className="relative w-full sm:max-w-sm">
              <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                className="h-10 rounded-lg pl-9"
                placeholder="Search user types..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

          </div>

          {/* Table */}
          <div className="overflow-hidden rounded-xl border">

            <div className="overflow-x-auto">
              <table className="w-full min-w-[700px] text-sm">

                <thead>
                  <tr className="border-b bg-muted/50 text-xs uppercase tracking-wide text-muted-foreground">
                    <th className="w-16 p-4 text-left">#</th>
                    <th className="p-4 text-left">User Type</th>
                    <th className="p-4 text-left">Description</th>
                    <th className="p-4 text-left">Status</th>
                    <th className="p-4 text-left">Created At</th>
                    <th className="p-4 text-right">Actions</th>
                  </tr>
                </thead>

                <tbody>

                  {loading ? (
                    <tr>
                      <td colSpan={6} className="p-12 text-center">
                        <div className="flex flex-col items-center gap-3">
                          <Loader2 className="h-7 w-7 animate-spin text-primary" />
                          <p className="text-sm text-muted-foreground">
                            Loading user types...
                          </p>
                        </div>
                      </td>
                    </tr>
                  ) : filteredTypes.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="p-12 text-center">
                        <div className="flex flex-col items-center gap-3">
                          <div className="rounded-2xl bg-muted p-4">
                            <Layers3 className="h-8 w-8 text-muted-foreground" />
                          </div>

                          <div>
                            <p className="font-semibold">
                              No user types found
                            </p>
                            <p className="mt-1 text-sm text-muted-foreground">
                              {search
                                ? "Try another search term."
                                : "Create your first user type to get started."}
                            </p>
                          </div>

                          {search && (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => setSearch("")}
                            >
                              Clear Search
                            </Button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ) : (
                    filteredTypes.map((item, index) => {
                      const isActive =
                        item.status?.toLowerCase() === "active";

                      return (
                        <tr
                          key={item.id}
                          className="border-b transition-colors last:border-0 hover:bg-muted/30"
                        >
                          <td className="p-4 text-muted-foreground">
                            {index + 1}
                          </td>

                          <td className="p-4">
                            <div className="flex items-center gap-3">
                              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10">
                                <Tag className="h-5 w-5 text-primary" />
                              </div>

                              <div>
                                <p className="font-semibold">
                                  {item.type_name}
                                </p>
                                <p className="text-xs text-muted-foreground">
                                  ID: {item.id}
                                </p>
                              </div>
                            </div>
                          </td>

                          <td className="max-w-sm p-4 text-muted-foreground">
                            <p className="line-clamp-2">
                              {item.description || "No description provided"}
                            </p>
                          </td>

                          <td className="p-4">
                            <span
                              className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${
                                isActive
                                  ? "bg-green-500/10 text-green-700 dark:text-green-400"
                                  : "bg-red-500/10 text-red-700 dark:text-red-400"
                              }`}
                            >
                              <span
                                className={`h-1.5 w-1.5 rounded-full ${
                                  isActive ? "bg-green-500" : "bg-red-500"
                                }`}
                              />
                              {item.status || "Unknown"}
                            </span>
                          </td>

                          <td className="p-4 text-muted-foreground">
                            {item.created_at
                              ? new Date(item.created_at).toLocaleDateString(
                                  "en-IN",
                                  {
                                    day: "2-digit",
                                    month: "short",
                                    year: "numeric",
                                  }
                                )
                              : "-"}
                          </td>

                          <td className="p-4 text-right">
                            <Button
                              variant="destructive"
                              size="sm"
                              disabled={deletingId === item.id}
                              onClick={() => deleteUserType(item.id)}
                            >
                              {deletingId === item.id ? (
                                <Loader2 className="mr-1.5 h-4 w-4 animate-spin" />
                              ) : (
                                <Trash2 className="mr-1.5 h-4 w-4" />
                              )}
                              Delete
                            </Button>
                          </td>
                        </tr>
                      );
                    })
                  )}

                </tbody>
              </table>
            </div>

          </div>

          {/* Table Footer */}
          <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
            <p className="text-muted-foreground">
              Showing{" "}
              <span className="font-semibold text-foreground">
                {filteredTypes.length}
              </span>{" "}
              of{" "}
              <span className="font-semibold text-foreground">
                {userTypes.length}
              </span>{" "}
              user types
            </p>

            <p className="text-xs text-muted-foreground">
              User Type Management
            </p>
          </div>

        </CardContent>
      </Card>

      {/* Create User Type Modal */}
      {showForm && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/60 p-4 backdrop-blur-sm"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget && !saving) {
              setShowForm(false);
            }
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="create-user-type-title"
            className="my-auto w-full max-w-xl overflow-hidden rounded-2xl border bg-background shadow-2xl"
          >

            {/* Modal Header */}
            <div className="relative overflow-hidden bg-gradient-to-r from-slate-900 via-indigo-950 to-blue-950 px-6 py-6 text-white">

              <div className="absolute -right-8 -top-12 h-40 w-40 rounded-full bg-white/5" />
              <div className="absolute -bottom-16 right-28 h-40 w-40 rounded-full bg-blue-400/10" />

              <div className="relative flex items-start justify-between gap-4">

                <div className="flex items-center gap-4">
                  <div className="rounded-xl border border-white/15 bg-white/10 p-3">
                    <UserPlus className="h-6 w-6" />
                  </div>

                  <div>
                    <h2
                      id="create-user-type-title"
                      className="text-xl font-bold tracking-tight"
                    >
                      Create User Type
                    </h2>

                    <p className="mt-1 text-sm text-blue-100/80">
                      Add a new category to your user management system.
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => !saving && setShowForm(false)}
                  disabled={saving}
                  className="rounded-lg p-2 text-white/70 transition hover:bg-white/10 hover:text-white disabled:opacity-50"
                  aria-label="Close modal"
                >
                  <X className="h-5 w-5" />
                </button>

              </div>

              <div className="relative mt-5 flex items-center gap-2 text-xs text-blue-100/80">
                <ShieldCheck className="h-4 w-4" />
                User classification
                <span className="text-white/30">•</span>
                Category setup
              </div>

            </div>

            {/* Modal Form */}
            <form onSubmit={createUserType}>

              <div className="space-y-5 p-6">

                {/* User Type Name */}
                <div>
                  <div className="mb-4 flex items-center gap-2">
                    <div className="rounded-lg bg-primary/10 p-2">
                      <Tag className="h-4 w-4 text-primary" />
                    </div>

                    <div>
                      <h3 className="text-sm font-semibold">
                        Basic Information
                      </h3>
                      <p className="text-xs text-muted-foreground">
                        Define the name of this user type.
                      </p>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium">
                      User Type Name <span className="text-red-500">*</span>
                    </label>

                    <Input
                      autoFocus
                      required
                      placeholder="e.g. Admin, Manager, Staff"
                      value={typeName}
                      onChange={(e) => setTypeName(e.target.value)}
                      className="h-11"
                      maxLength={100}
                    />

                    <p className="text-xs text-muted-foreground">
                      Choose a clear and meaningful category name.
                    </p>
                  </div>
                </div>

                <div className="border-t" />

                {/* Description */}
                <div>
                  <div className="mb-4 flex items-center gap-2">
                    <div className="rounded-lg bg-blue-500/10 p-2">
                      <FileText className="h-4 w-4 text-blue-600" />
                    </div>

                    <div>
                      <h3 className="text-sm font-semibold">
                        Description
                      </h3>
                      <p className="text-xs text-muted-foreground">
                        Add details about this user type.
                      </p>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium">
                      Description
                    </label>

                    <textarea
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="Enter user type description..."
                      rows={4}
                      maxLength={500}
                      className="w-full resize-y rounded-lg border bg-background px-3 py-3 text-sm outline-none transition placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/15"
                    />

                    <div className="flex justify-between text-xs text-muted-foreground">
                      <span>Optional information</span>
                      <span>{description.length}/500</span>
                    </div>
                  </div>
                </div>

                {/* Preview */}
                {typeName.trim() && (
                  <div className="rounded-xl border border-primary/20 bg-primary/5 p-4">
                    <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                      Preview
                    </p>

                    <div className="flex items-center gap-3">
                      <div className="rounded-lg bg-primary/10 p-2">
                        <Tag className="h-5 w-5 text-primary" />
                      </div>

                      <div className="min-w-0">
                        <p className="font-semibold">{typeName}</p>
                        <p className="text-xs text-muted-foreground">
                          {description || "No description"}
                        </p>
                      </div>
                    </div>
                  </div>
                )}

              </div>

              {/* Modal Footer */}
              <div className="flex flex-col-reverse gap-2 border-t bg-muted/20 px-6 py-4 sm:flex-row sm:items-center sm:justify-between">

                <p className="text-xs text-muted-foreground">
                  <span className="text-red-500">*</span> Required field
                </p>

                <div className="flex gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    disabled={saving}
                    onClick={() => setShowForm(false)}
                  >
                    Cancel
                  </Button>

                  <Button type="submit" disabled={saving || !typeName.trim()}>
                    {saving ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Creating...
                      </>
                    ) : (
                      <>
                        <Plus className="mr-2 h-4 w-4" />
                        Create User Type
                      </>
                    )}
                  </Button>
                </div>

              </div>

            </form>

          </div>
        </div>
      )}

    </div>
  );
}
