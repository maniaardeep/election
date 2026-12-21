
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
  Filter,
  X,
  Smartphone,
  UserRound,
  ShieldCheck,
  KeyRound,
  Loader2,
  UserPlus,
  ChevronDown,
  Activity,
  SlidersHorizontal,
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

const API_URL = process.env.NEXT_PUBLIC_PHP_API_URL;

interface DeviceUser {
  id: number;
  mobile: string;
  name: string | null;
  role: string;
  refercode: string;
  status: number;
  apk_status: number;
  data_status: number;
  created_at: string;
}

const INITIAL_FORM = {
  mobile: "",
  name: "",
  role: "karyakarta",
  refercode: "",
  devicetoken: "",
};

export default function DeviceUsersPage() {
  const [users, setUsers] = useState<DeviceUser[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [bulkLoading, setBulkLoading] = useState(false);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [referFilter, setReferFilter] = useState("");
  const [mobileFilter, setMobileFilter] = useState("");

  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(INITIAL_FORM);

  const API_ENDPOINT = `${API_URL}/api/device/device-users.php`;

  // Fetch Users
  const fetchUsers = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(API_ENDPOINT, {
        method: "GET",
        credentials: "include",
        cache: "no-store",
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to fetch device users");
      }

      setUsers(
        (result.data || []).map((user: DeviceUser) => ({
          ...user,
          id: Number(user.id),
          status: Number(user.status),
          apk_status: Number(user.apk_status),
          data_status: Number(user.data_status),
        }))
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong"
      );
    } finally {
      setLoading(false);
    }
  }, [API_ENDPOINT]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchUsers();
  }, [fetchUsers]);

  // Add User
  const handleAdd = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const response = await fetch(API_ENDPOINT, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(form),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Failed to add device user");
      }

      setSuccess("Device user added successfully.");
      setForm(INITIAL_FORM);
      setShowForm(false);

      await fetchUsers();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong"
      );
    } finally {
      setSaving(false);
    }
  };

  // Single Status Update
  const handleStatus = async (id: number, status: number) => {
    try {
      setError("");
      setSuccess("");

      const response = await fetch(API_ENDPOINT, {
        method: "PATCH",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ id, status }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Status update failed");
      }

      setSuccess("User status updated successfully.");
      await fetchUsers();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Status update failed"
      );
    }
  };

  // Single Delete
  const handleDelete = async (id: number) => {
    if (!window.confirm("Are you sure you want to delete this user?")) {
      return;
    }

    try {
      setError("");
      setSuccess("");

      const response = await fetch(API_ENDPOINT, {
        method: "DELETE",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ id }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Delete failed");
      }

      setSelectedIds((prev) => prev.filter((item) => item !== id));
      setSuccess("Device user deleted successfully.");

      await fetchUsers();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Delete failed"
      );
    }
  };

  // Unique Refercodes
  const referCodes = useMemo(
    () =>
      Array.from(
        new Set(
          users
            .map((user) => user.refercode)
            .filter((code) => code && code.trim() !== "")
        )
      ).sort((a, b) => a.localeCompare(b)),
    [users]
  );

  // Filters
  const filteredUsers = useMemo(() => {
    return users.filter((user) => {
      const searchText = search.toLowerCase().trim();

      const matchesSearch =
        user.mobile?.toLowerCase().includes(searchText) ||
        user.name?.toLowerCase().includes(searchText) ||
        user.refercode?.toLowerCase().includes(searchText);

      const matchesRefer =
        !referFilter || user.refercode === referFilter;

      const matchesStatus =
        statusFilter === "all" ||
        String(user.status) === statusFilter;

      const matchesMobile =
        !mobileFilter ||
        user.mobile?.includes(mobileFilter.trim());

      return (
        matchesSearch &&
        matchesRefer &&
        matchesStatus &&
        matchesMobile
      );
    });
  }, [users, search, referFilter, statusFilter, mobileFilter]);

  // Statistics
  const activeUsers = users.filter((user) => user.status === 1).length;
  const inactiveUsers = users.filter((user) => user.status === 0).length;
  const apkActive = users.filter((user) => user.apk_status === 1).length;
  const dataActive = users.filter((user) => user.data_status === 1).length;

  // Selection
  const toggleSelect = (id: number) => {
    setSelectedIds((prev) =>
      prev.includes(id)
        ? prev.filter((item) => item !== id)
        : [...prev, id]
    );
  };

  const allVisibleSelected =
    filteredUsers.length > 0 &&
    filteredUsers.every((user) => selectedIds.includes(user.id));

  const toggleSelectAll = () => {
    const visibleIds = filteredUsers.map((user) => user.id);

    if (allVisibleSelected) {
      setSelectedIds((prev) =>
        prev.filter((id) => !visibleIds.includes(id))
      );
    } else {
      setSelectedIds((prev) =>
        Array.from(new Set([...prev, ...visibleIds]))
      );
    }
  };

  // Bulk Status Update
  const handleBulkStatus = async (status: number) => {
    if (selectedIds.length === 0) return;

    const action = status === 1 ? "activate" : "deactivate";

    if (
      !window.confirm(
        `Are you sure you want to ${action} ${selectedIds.length} users?`
      )
    ) {
      return;
    }

    try {
      setBulkLoading(true);
      setError("");
      setSuccess("");

      const results = await Promise.allSettled(
        selectedIds.map(async (id) => {
          const response = await fetch(API_ENDPOINT, {
            method: "PATCH",
            credentials: "include",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({ id, status }),
          });

          const result = await response.json();

          if (!response.ok || !result.success) {
            throw new Error(result.message || `Failed for user ${id}`);
          }

          return id;
        })
      );

      const succeeded = results
        .filter((result) => result.status === "fulfilled")
        .map((result) => (result as PromiseFulfilledResult<number>).value);

      const failed = results.length - succeeded.length;

      setSelectedIds((prev) =>
        prev.filter((id) => !succeeded.includes(id))
      );

      if (failed > 0) {
        setError(`${succeeded.length} updated, ${failed} failed.`);
      } else {
        setSuccess(`${succeeded.length} users ${action}d successfully.`);
      }

      await fetchUsers();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Bulk status update failed"
      );
      await fetchUsers();
    } finally {
      setBulkLoading(false);
    }
  };

  // Bulk Delete
  const handleBulkDelete = async () => {
    if (selectedIds.length === 0) return;

    if (
      !window.confirm(
        `Are you sure you want to delete ${selectedIds.length} selected users? This action cannot be undone.`
      )
    ) {
      return;
    }

    try {
      setBulkLoading(true);
      setError("");
      setSuccess("");

      const results = await Promise.allSettled(
        selectedIds.map(async (id) => {
          const response = await fetch(API_ENDPOINT, {
            method: "DELETE",
            credentials: "include",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({ id }),
          });

          const result = await response.json();

          if (!response.ok || !result.success) {
            throw new Error(result.message || `Failed to delete user ${id}`);
          }

          return id;
        })
      );

      const succeeded = results
        .filter((result) => result.status === "fulfilled")
        .map((result) => (result as PromiseFulfilledResult<number>).value);

      const failed = results.length - succeeded.length;

      setSelectedIds((prev) =>
        prev.filter((id) => !succeeded.includes(id))
      );

      if (failed > 0) {
        setError(`${succeeded.length} deleted, ${failed} failed.`);
      } else {
        setSuccess(`${succeeded.length} users deleted successfully.`);
      }

      await fetchUsers();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Bulk delete failed"
      );
      await fetchUsers();
    } finally {
      setBulkLoading(false);
    }
  };

  const clearFilters = () => {
    setSearch("");
    setStatusFilter("all");
    setReferFilter("");
    setMobileFilter("");
  };

  const hasFilters =
    search !== "" ||
    statusFilter !== "all" ||
    referFilter !== "" ||
    mobileFilter !== "";

  return (
    <div className="min-h-screen space-y-6 pb-8">

      {/* Page Header */}
      <PageHeader
        title="Device Users"
        description="Manage registered device users, account status and device access."
      />

      {/* Top Overview */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">

        <Card className="overflow-hidden border-border/70 shadow-sm">
          <CardContent className="flex items-center justify-between p-5">
            <div>
              <p className="text-sm font-medium text-muted-foreground">
                Total Users
              </p>
              <h3 className="mt-2 text-3xl font-bold tracking-tight">
                {users.length}
              </h3>
              <p className="mt-1 text-xs text-muted-foreground">
                Registered device users
              </p>
            </div>
            <div className="rounded-2xl bg-blue-500/10 p-3.5">
              <Users className="h-7 w-7 text-blue-600" />
            </div>
          </CardContent>
        </Card>

        <Card className="overflow-hidden border-border/70 shadow-sm">
          <CardContent className="flex items-center justify-between p-5">
            <div>
              <p className="text-sm font-medium text-muted-foreground">
                Active Users
              </p>
              <h3 className="mt-2 text-3xl font-bold tracking-tight text-green-600">
                {activeUsers}
              </h3>
              <p className="mt-1 text-xs text-muted-foreground">
                Accounts currently active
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
                Inactive Users
              </p>
              <h3 className="mt-2 text-3xl font-bold tracking-tight text-red-500">
                {inactiveUsers}
              </h3>
              <p className="mt-1 text-xs text-muted-foreground">
                Accounts deactivated
              </p>
            </div>
            <div className="rounded-2xl bg-red-500/10 p-3.5">
              <XCircle className="h-7 w-7 text-red-500" />
            </div>
          </CardContent>
        </Card>

        <Card className="overflow-hidden border-border/70 shadow-sm">
          <CardContent className="flex items-center justify-between p-5">
            <div>
              <p className="text-sm font-medium text-muted-foreground">
                APK Active
              </p>
              <h3 className="mt-2 text-3xl font-bold tracking-tight text-violet-600">
                {apkActive}
              </h3>
              <p className="mt-1 text-xs text-muted-foreground">
                Data active: {dataActive}
              </p>
            </div>
            <div className="rounded-2xl bg-violet-500/10 p-3.5">
              <Smartphone className="h-7 w-7 text-violet-600" />
            </div>
          </CardContent>
        </Card>

      </div>

      {/* Alerts */}
      {success && (
        <div className="flex items-center gap-3 rounded-xl border border-green-500/30 bg-green-500/5 p-4 text-sm text-green-700 dark:text-green-400">
          <CheckCircle className="h-5 w-5 shrink-0" />
          <span className="flex-1">{success}</span>
          <button
            onClick={() => setSuccess("")}
            className="rounded-md p-1 hover:bg-green-500/10"
            aria-label="Dismiss success message"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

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

      {/* Main User List */}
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
                  Device User List
                </CardTitle>
              </div>
              <p className="mt-2 text-sm text-muted-foreground">
                View, search and manage all registered users.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={fetchUsers}
                disabled={loading || bulkLoading}
              >
                <RefreshCw className={`mr-2 h-4 w-4 ${loading ? "animate-spin" : ""}`} />
                Refresh
              </Button>

              <Button
                size="sm"
                onClick={() => {
                  setError("");
                  setForm(INITIAL_FORM);
                  setShowForm(true);
                }}
              >
                <Plus className="mr-2 h-4 w-4" />
                Add Device User
              </Button>
            </div>

          </div>
        </CardHeader>

        <CardContent className="space-y-5 p-5">

          {/* Filters Section */}
          <div className="rounded-xl border bg-muted/10 p-4">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <SlidersHorizontal className="h-4 w-4 text-primary" />
                <h3 className="text-sm font-semibold">Filters & Search</h3>
              </div>

              {hasFilters && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={clearFilters}
                  className="h-8 text-xs text-muted-foreground"
                >
                  <X className="mr-1 h-3.5 w-3.5" />
                  Clear filters
                </Button>
              )}
            </div>

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">

              <div className="space-y-2">
                <label className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
                  <Filter className="h-3.5 w-3.5" />
                  Refer Code
                </label>
                <select
                  className="h-10 w-full rounded-lg border bg-background px-3 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/15"
                  value={referFilter}
                  onChange={(e) => setReferFilter(e.target.value)}
                >
                  <option value="">All Refer Codes</option>
                  {referCodes.map((code) => (
                    <option key={code} value={code}>
                      {code}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-semibold text-muted-foreground">
                  Account Status
                </label>
                <select
                  className="h-10 w-full rounded-lg border bg-background px-3 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/15"
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                >
                  <option value="all">All Status</option>
                  <option value="1">Active</option>
                  <option value="0">Inactive</option>
                </select>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-semibold text-muted-foreground">
                  Mobile Number
                </label>
                <Input
                  className="h-10 rounded-lg"
                  placeholder="Enter mobile number"
                  value={mobileFilter}
                  onChange={(e) => setMobileFilter(e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <label className="text-xs font-semibold text-muted-foreground">
                  Search Users
                </label>
                <div className="relative">
                  <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input
                    className="h-10 rounded-lg pl-9"
                    placeholder="Name, mobile, refer code..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
                </div>
              </div>

            </div>
          </div>

          {/* Bulk Actions */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-background p-3">
            <div className="flex items-center gap-2">
              <div className="rounded-lg bg-primary/10 px-3 py-2 text-sm font-bold text-primary">
                {selectedIds.length}
              </div>
              <div>
                <p className="text-sm font-semibold">Selected Users</p>
                <p className="text-xs text-muted-foreground">
                  Bulk actions
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Button
                size="sm"
                variant="outline"
                disabled={selectedIds.length === 0 || bulkLoading}
                onClick={() => handleBulkStatus(1)}
              >
                <CheckCircle className="mr-1.5 h-4 w-4 text-green-600" />
                Activate
              </Button>

              <Button
                size="sm"
                variant="outline"
                disabled={selectedIds.length === 0 || bulkLoading}
                onClick={() => handleBulkStatus(0)}
              >
                <XCircle className="mr-1.5 h-4 w-4 text-red-500" />
                Deactivate
              </Button>

              <Button
                size="sm"
                variant="destructive"
                disabled={selectedIds.length === 0 || bulkLoading}
                onClick={handleBulkDelete}
              >
                <Trash2 className="mr-1.5 h-4 w-4" />
                Delete
              </Button>

              <Button
                size="sm"
                variant="ghost"
                disabled={selectedIds.length === 0 || bulkLoading}
                onClick={() => setSelectedIds([])}
              >
                Clear
              </Button>

              {bulkLoading && (
                <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
              )}
            </div>
          </div>

          {/* Table */}
          <div className="overflow-hidden rounded-xl border">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[1050px] text-sm">

                <thead>
                  <tr className="border-b bg-muted/50 text-xs uppercase tracking-wide text-muted-foreground">
                    <th className="w-12 p-4 text-center">
                      <input
                        type="checkbox"
                        checked={allVisibleSelected}
                        onChange={toggleSelectAll}
                        disabled={filteredUsers.length === 0 || bulkLoading}
                        aria-label="Select all visible users"
                        className="h-4 w-4 cursor-pointer accent-primary"
                      />
                    </th>
                    <th className="p-4 text-left">#</th>
                    <th className="p-4 text-left">User Details</th>
                    <th className="p-4 text-left">Mobile</th>
                    <th className="p-4 text-left">Role</th>
                    <th className="p-4 text-left">Refer Code</th>
                    <th className="p-4 text-left">APK</th>
                    <th className="p-4 text-left">Data</th>
                    <th className="p-4 text-left">Status</th>
                    <th className="p-4 text-right">Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {loading ? (
                    <tr>
                      <td colSpan={10} className="p-12 text-center">
                        <div className="flex flex-col items-center gap-3">
                          <Loader2 className="h-7 w-7 animate-spin text-primary" />
                          <p className="text-sm text-muted-foreground">
                            Loading device users...
                          </p>
                        </div>
                      </td>
                    </tr>
                  ) : filteredUsers.length === 0 ? (
                    <tr>
                      <td colSpan={10} className="p-12 text-center">
                        <div className="flex flex-col items-center gap-3">
                          <div className="rounded-2xl bg-muted p-4">
                            <Users className="h-8 w-8 text-muted-foreground" />
                          </div>
                          <div>
                            <p className="font-semibold">No users found</p>
                            <p className="mt-1 text-sm text-muted-foreground">
                              Try changing your filters or add a new device user.
                            </p>
                          </div>
                          {hasFilters && (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={clearFilters}
                            >
                              Clear Filters
                            </Button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ) : (
                    filteredUsers.map((user, index) => (
                      <tr
                        key={user.id}
                        className={`border-b last:border-0 transition-colors hover:bg-muted/30 ${
                          selectedIds.includes(user.id) ? "bg-primary/5" : ""
                        }`}
                      >
                        <td className="p-4 text-center">
                          <input
                            type="checkbox"
                            checked={selectedIds.includes(user.id)}
                            onChange={() => toggleSelect(user.id)}
                            disabled={bulkLoading}
                            aria-label={`Select user ${user.id}`}
                            className="h-4 w-4 cursor-pointer accent-primary"
                          />
                        </td>

                        <td className="p-4 text-muted-foreground">
                          {index + 1}
                        </td>

                        <td className="p-4">
                          <div className="flex items-center gap-3">
                            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-sm font-bold text-primary">
                              {(user.name || user.mobile || "U")
                                .charAt(0)
                                .toUpperCase()}
                            </div>
                            <div>
                              <p className="font-semibold">
                                {user.name || "Unnamed User"}
                              </p>
                              <p className="text-xs text-muted-foreground">
                                ID: {user.id}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="p-4 font-medium tabular-nums">
                          {user.mobile}
                        </td>

                        <td className="p-4">
                          <span className="inline-flex rounded-lg bg-muted px-2.5 py-1 text-xs font-medium capitalize">
                            {user.role}
                          </span>
                        </td>

                        <td className="p-4">
                          <span className="font-medium text-primary">
                            {user.refercode || "-"}
                          </span>
                        </td>

                        <td className="p-4">
                          <span
                            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${
                              user.apk_status === 1
                                ? "bg-green-500/10 text-green-700 dark:text-green-400"
                                : "bg-red-500/10 text-red-700 dark:text-red-400"
                            }`}
                          >
                            <span className={`h-1.5 w-1.5 rounded-full ${
                              user.apk_status === 1 ? "bg-green-500" : "bg-red-500"
                            }`} />
                            {user.apk_status === 1 ? "Active" : "Inactive"}
                          </span>
                        </td>

                        <td className="p-4">
                          <span
                            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${
                              user.data_status === 1
                                ? "bg-green-500/10 text-green-700 dark:text-green-400"
                                : "bg-red-500/10 text-red-700 dark:text-red-400"
                            }`}
                          >
                            <span className={`h-1.5 w-1.5 rounded-full ${
                              user.data_status === 1 ? "bg-green-500" : "bg-red-500"
                            }`} />
                            {user.data_status === 1 ? "Active" : "Inactive"}
                          </span>
                        </td>

                        <td className="p-4">
                          <span
                            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${
                              user.status === 1
                                ? "bg-green-500/10 text-green-700 dark:text-green-400"
                                : "bg-red-500/10 text-red-700 dark:text-red-400"
                            }`}
                          >
                            <span className={`h-1.5 w-1.5 rounded-full ${
                              user.status === 1 ? "bg-green-500" : "bg-red-500"
                            }`} />
                            {user.status === 1 ? "Active" : "Inactive"}
                          </span>
                        </td>

                        <td className="p-4">
                          <div className="flex justify-end gap-2">
                            <Button
                              size="sm"
                              variant="outline"
                              disabled={bulkLoading}
                              onClick={() =>
                                handleStatus(
                                  user.id,
                                  user.status === 1 ? 0 : 1
                                )
                              }
                            >
                              {user.status === 1 ? (
                                <>
                                  <XCircle className="mr-1.5 h-3.5 w-3.5 text-red-500" />
                                  Deactivate
                                </>
                              ) : (
                                <>
                                  <CheckCircle className="mr-1.5 h-3.5 w-3.5 text-green-600" />
                                  Activate
                                </>
                              )}
                            </Button>

                            <Button
                              size="icon"
                              variant="destructive"
                              disabled={bulkLoading}
                              onClick={() => handleDelete(user.id)}
                              title="Delete User"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>

              </table>
            </div>
          </div>

          {/* Footer */}
          <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
            <p className="text-muted-foreground">
              Showing <span className="font-semibold text-foreground">{filteredUsers.length}</span> of{" "}
              <span className="font-semibold text-foreground">{users.length}</span> users
            </p>

            <div className="flex items-center gap-2 text-muted-foreground">
              <Activity className="h-4 w-4" />
              <span>{selectedIds.length} selected</span>
            </div>
          </div>

        </CardContent>
      </Card>

      {/* Add Device User Modal */}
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
            aria-labelledby="add-device-user-title"
            className="my-auto w-full max-w-2xl overflow-hidden rounded-2xl border bg-background shadow-2xl"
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
                      id="add-device-user-title"
                      className="text-xl font-bold tracking-tight"
                    >
                      Add Device User
                    </h2>
                    <p className="mt-1 text-sm text-blue-100/80">
                      Register a new user and connect their device.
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
                User registration
                <span className="text-white/30">•</span>
                Device access setup
              </div>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleAdd}>
              <div className="max-h-[65vh] space-y-5 overflow-y-auto p-6">

                <div>
                  <div className="mb-4 flex items-center gap-2">
                    <div className="rounded-lg bg-primary/10 p-2">
                      <UserRound className="h-4 w-4 text-primary" />
                    </div>
                    <div>
                      <h3 className="text-sm font-semibold">
                        Personal Information
                      </h3>
                      <p className="text-xs text-muted-foreground">
                        Enter the user&apos;s basic details.
                      </p>
                    </div>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-2">
                      <label className="text-sm font-medium">
                        Mobile Number <span className="text-red-500">*</span>
                      </label>
                      <Input
                        required
                        type="tel"
                        value={form.mobile}
                        onChange={(e) =>
                          setForm({ ...form, mobile: e.target.value })
                        }
                        placeholder="Enter mobile number"
                        className="h-11"
                      />
                    </div>

                    <div className="space-y-2">
                      <label className="text-sm font-medium">
                        Full Name
                      </label>
                      <Input
                        value={form.name}
                        onChange={(e) =>
                          setForm({ ...form, name: e.target.value })
                        }
                        placeholder="Enter full name"
                        className="h-11"
                      />
                    </div>
                  </div>
                </div>

                <div className="border-t" />

                <div>
                  <div className="mb-4 flex items-center gap-2">
                    <div className="rounded-lg bg-violet-500/10 p-2">
                      <ShieldCheck className="h-4 w-4 text-violet-600" />
                    </div>
                    <div>
                      <h3 className="text-sm font-semibold">
                        Role & Referral
                      </h3>
                      <p className="text-xs text-muted-foreground">
                        Assign the user&apos;s role and referral code.
                      </p>
                    </div>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-2">
                      <label className="text-sm font-medium">
                        User Role <span className="text-red-500">*</span>
                      </label>
                      <select
                        className="h-11 w-full rounded-lg border bg-background px-3 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/15"
                        value={form.role}
                        onChange={(e) =>
                          setForm({ ...form, role: e.target.value })
                        }
                      >
                        <option value="karyakarta">Karyakarta</option>
                        <option value="admin">Admin</option>
                      </select>
                    </div>

                    <div className="space-y-2">
                      <label className="text-sm font-medium">
                        Refer Code <span className="text-red-500">*</span>
                      </label>
                      <Input
                        required
                        value={form.refercode}
                        onChange={(e) =>
                          setForm({ ...form, refercode: e.target.value })
                        }
                        placeholder="Enter referral code"
                        className="h-11"
                      />
                    </div>
                  </div>
                </div>

                <div className="border-t" />

                <div>
                  <div className="mb-4 flex items-center gap-2">
                    <div className="rounded-lg bg-blue-500/10 p-2">
                      <Smartphone className="h-4 w-4 text-blue-600" />
                    </div>
                    <div>
                      <h3 className="text-sm font-semibold">
                        Device Information
                      </h3>
                      <p className="text-xs text-muted-foreground">
                        Enter the device token for device registration.
                      </p>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium">
                      Device Token <span className="text-red-500">*</span>
                    </label>
                    <Input
                      required
                      value={form.devicetoken}
                      onChange={(e) =>
                        setForm({ ...form, devicetoken: e.target.value })
                      }
                      placeholder="Enter device token"
                      className="h-11"
                    />
                    <p className="text-xs text-muted-foreground">
                      Provide the device token received from the user&apos;s device.
                    </p>
                  </div>
                </div>

              </div>

              {/* Modal Footer */}
              <div className="flex flex-col-reverse gap-2 border-t bg-muted/20 px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-xs text-muted-foreground">
                  <span className="text-red-500">*</span> Required fields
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

                  <Button type="submit" disabled={saving}>
                    {saving ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Saving...
                      </>
                    ) : (
                      <>
                        <Plus className="mr-2 h-4 w-4" />
                        Create User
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
