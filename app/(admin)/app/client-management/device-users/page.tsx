
"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Plus,
  RefreshCw,
  Search,
  Trash2,
  Users,
  CheckCircle,
  XCircle,
  Filter,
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

  const [form, setForm] = useState({
    mobile: "",
    name: "",
    role: "karyakarta",
    refercode: "",
    devicetoken: "",
  });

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

      setForm({
        mobile: "",
        name: "",
        role: "karyakarta",
        refercode: "",
        devicetoken: "",
      });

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
  const referCodes = Array.from(
    new Set(
      users
        .map((user) => user.refercode)
        .filter((code) => code && code.trim() !== "")
    )
  ).sort((a, b) => a.localeCompare(b));

  // Filters
  const filteredUsers = users.filter((user) => {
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

  // Statistics
  const activeUsers = users.filter((user) => user.status === 1).length;
  const inactiveUsers = users.filter((user) => user.status === 0).length;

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

  return (
    <div className="space-y-6">

      <PageHeader
        title="Device Users"
        description="Manage registered device users, status and access."
      />

      {/* Statistics */}
      <div className="grid gap-4 md:grid-cols-3">

        <Card>
          <CardContent className="flex items-center justify-between p-5">
            <div>
              <p className="text-sm text-muted-foreground">Total Users</p>
              <h3 className="text-2xl font-bold">{users.length}</h3>
            </div>
            <Users className="h-8 w-8 text-primary" />
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center justify-between p-5">
            <div>
              <p className="text-sm text-muted-foreground">Active Users</p>
              <h3 className="text-2xl font-bold">{activeUsers}</h3>
            </div>
            <CheckCircle className="h-8 w-8 text-green-600" />
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center justify-between p-5">
            <div>
              <p className="text-sm text-muted-foreground">Inactive Users</p>
              <h3 className="text-2xl font-bold">{inactiveUsers}</h3>
            </div>
            <XCircle className="h-8 w-8 text-red-500" />
          </CardContent>
        </Card>

      </div>

      {/* Alerts */}
      {success && (
        <div className="rounded-md border border-green-500/30 bg-green-500/5 p-3 text-sm text-green-700">
          {success}
        </div>
      )}

      {error && (
        <div className="rounded-md border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">
          {error}
        </div>
      )}

      {/* Add User Form */}
      {showForm && (
        <Card>
          <CardHeader>
            <CardTitle>Add Device User</CardTitle>
          </CardHeader>

          <CardContent>
            <form onSubmit={handleAdd} className="space-y-4">

              <div className="grid gap-4 md:grid-cols-2">

                <div>
                  <label className="mb-2 block text-sm font-medium">
                    Mobile Number *
                  </label>
                  <Input
                    required
                    value={form.mobile}
                    onChange={(e) =>
                      setForm({ ...form, mobile: e.target.value })
                    }
                    placeholder="Enter mobile number"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium">
                    Name
                  </label>
                  <Input
                    value={form.name}
                    onChange={(e) =>
                      setForm({ ...form, name: e.target.value })
                    }
                    placeholder="Enter name"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium">
                    Role *
                  </label>
                  <select
                    className="h-10 w-full rounded-md border bg-background px-3 text-sm"
                    value={form.role}
                    onChange={(e) =>
                      setForm({ ...form, role: e.target.value })
                    }
                  >
                    <option value="karyakarta">Karyakarta</option>
                    <option value="admin">Admin</option>
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium">
                    Refer Code *
                  </label>
                  <Input
                    required
                    value={form.refercode}
                    onChange={(e) =>
                      setForm({ ...form, refercode: e.target.value })
                    }
                    placeholder="Enter refer code"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="mb-2 block text-sm font-medium">
                    Device Token *
                  </label>
                  <Input
                    required
                    value={form.devicetoken}
                    onChange={(e) =>
                      setForm({ ...form, devicetoken: e.target.value })
                    }
                    placeholder="Enter device token"
                  />
                </div>

              </div>

              <div className="flex gap-2">
                <Button type="submit" disabled={saving}>
                  {saving ? "Saving..." : "Save User"}
                </Button>

                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setShowForm(false)}
                >
                  Cancel
                </Button>
              </div>

            </form>
          </CardContent>
        </Card>
      )}

      {/* User List */}
      <Card>

        <CardHeader className="flex flex-row items-center justify-between gap-3">
          <CardTitle>Device User List</CardTitle>

          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={fetchUsers}
              disabled={loading || bulkLoading}
            >
              <RefreshCw className="mr-2 h-4 w-4" />
              Refresh
            </Button>

            <Button
              size="sm"
              onClick={() => setShowForm(!showForm)}
            >
              <Plus className="mr-2 h-4 w-4" />
              Add User
            </Button>
          </div>
        </CardHeader>

        <CardContent className="space-y-4">

          {/* Filters */}
          <div className="grid gap-4 md:grid-cols-3">

            <div>
              <label className="mb-2 block text-sm font-semibold">
                <Filter className="mr-1 inline h-4 w-4" />
                Filter By Refercode
              </label>

              <select
                className="h-10 w-full rounded-md border bg-background px-3 text-sm"
                value={referFilter}
                onChange={(e) => setReferFilter(e.target.value)}
              >
                <option value="">All Refercodes</option>

                {referCodes.map((code) => (
                  <option key={code} value={code}>
                    {code}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold">
                Filter By Status
              </label>

              <select
                className="h-10 w-full rounded-md border bg-background px-3 text-sm"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="all">All</option>
                <option value="1">Active</option>
                <option value="0">Deactive</option>
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold">
                Filter By Mobile
              </label>

              <Input
                placeholder="Enter mobile number"
                value={mobileFilter}
                onChange={(e) => setMobileFilter(e.target.value)}
              />
            </div>

          </div>

          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
            <Input
              className="pl-9"
              placeholder="Search name, mobile or refer code..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          {/* Bulk Actions */}
          <div className="flex flex-wrap items-center gap-2 rounded-md border p-3">

            <span className="mr-2 text-sm font-semibold">
              Selected: {selectedIds.length}
            </span>

            <Button
              size="sm"
              variant="outline"
              disabled={selectedIds.length === 0 || bulkLoading}
              onClick={() => handleBulkStatus(1)}
            >
              <CheckCircle className="mr-2 h-4 w-4 text-green-600" />
              Active
            </Button>

            <Button
              size="sm"
              variant="outline"
              disabled={selectedIds.length === 0 || bulkLoading}
              onClick={() => handleBulkStatus(0)}
            >
              <XCircle className="mr-2 h-4 w-4 text-red-500" />
              Deactive
            </Button>

            <Button
              size="sm"
              variant="destructive"
              disabled={selectedIds.length === 0 || bulkLoading}
              onClick={handleBulkDelete}
            >
              <Trash2 className="mr-2 h-4 w-4" />
              Delete
            </Button>

            <Button
              size="sm"
              variant="ghost"
              disabled={selectedIds.length === 0 || bulkLoading}
              onClick={() => setSelectedIds([])}
            >
              Clear Selection
            </Button>

            {bulkLoading && (
              <span className="text-sm text-muted-foreground">
                Processing...
              </span>
            )}

          </div>

          {/* Table */}
          <div className="overflow-x-auto rounded-md border">

            <table className="w-full text-sm">

              <thead>
                <tr className="border-b bg-muted/50">

                  <th className="p-3 text-center">
                    <input
                      type="checkbox"
                      checked={allVisibleSelected}
                      onChange={toggleSelectAll}
                      disabled={filteredUsers.length === 0 || bulkLoading}
                      aria-label="Select all visible users"
                      className="h-4 w-4 cursor-pointer"
                    />
                  </th>

                  <th className="p-3 text-left">#</th>
                  <th className="p-3 text-left">Name</th>
                  <th className="p-3 text-left">Mobile</th>
                  <th className="p-3 text-left">Role</th>
                  <th className="p-3 text-left">Refer Code</th>
                  <th className="p-3 text-left">APK Status</th>
                  <th className="p-3 text-left">Data Status</th>
                  <th className="p-3 text-left">Status</th>
                  <th className="p-3 text-right">Actions</th>

                </tr>
              </thead>

              <tbody>

                {loading ? (
                  <tr>
                    <td colSpan={10} className="p-6 text-center text-muted-foreground">
                      Loading users...
                    </td>
                  </tr>
                ) : filteredUsers.length === 0 ? (
                  <tr>
                    <td colSpan={10} className="p-6 text-center text-muted-foreground">
                      No device users found.
                    </td>
                  </tr>
                ) : (
                  filteredUsers.map((user, index) => (
                    <tr
                      key={user.id}
                      className={`border-b last:border-0 ${
                        selectedIds.includes(user.id)
                          ? "bg-muted/50"
                          : ""
                      }`}
                    >

                      <td className="p-3 text-center">
                        <input
                          type="checkbox"
                          checked={selectedIds.includes(user.id)}
                          onChange={() => toggleSelect(user.id)}
                          disabled={bulkLoading}
                          aria-label={`Select user ${user.id}`}
                          className="h-4 w-4 cursor-pointer"
                        />
                      </td>

                      <td className="p-3">{index + 1}</td>

                      <td className="p-3 font-medium">
                        {user.name || "-"}
                      </td>

                      <td className="p-3">{user.mobile}</td>

                      <td className="p-3 capitalize">{user.role}</td>

                      <td className="p-3">{user.refercode}</td>

                      <td className="p-3">
                        {user.apk_status === 1 ? "Active" : "Inactive"}
                      </td>

                      <td className="p-3">
                        {user.data_status === 1 ? "Active" : "Inactive"}
                      </td>

                      <td className="p-3">
                        <span
                          className={`rounded-full px-2 py-1 text-xs ${
                            user.status === 1
                              ? "bg-green-500/10 text-green-700"
                              : "bg-red-500/10 text-red-700"
                          }`}
                        >
                          {user.status === 1 ? "Active" : "Deactive"}
                        </span>
                      </td>

                      <td className="p-3">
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
                            {user.status === 1 ? "Deactivate" : "Activate"}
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

          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm text-muted-foreground">
              Showing {filteredUsers.length} of {users.length} users
            </p>

            <p className="text-sm text-muted-foreground">
              {selectedIds.length} selected
            </p>
          </div>

        </CardContent>
      </Card>

    </div>
  );
}
