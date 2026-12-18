
"use client";

import { useCallback, useEffect, useState } from "react";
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


const API_URL = process.env.NEXT_PUBLIC_PHP_API_URL+"/api/user/user-types.php";

export default function UserTypesPage() {
  const [userTypes, setUserTypes] = useState<UserType[]>([]);
  const [typeName, setTypeName] = useState("");
  const [description, setDescription] = useState("");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const fetchUserTypes = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(API_URL, {
        method: "GET",
        credentials: "include",
        headers: { Accept: "application/json" },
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

  const deleteUserType = async (id: number) => {
    if (!window.confirm("Are you sure you want to delete this user type?")) {
      return;
    }

    try {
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
    }
  };

  const filteredTypes = userTypes.filter((item) =>
    `${item.type_name} ${item.description || ""}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="User Types"
        description="Create and manage user types."
      />

      {message && (
        <div className="rounded-md border border-green-500/30 bg-green-500/5 p-3 text-sm text-green-700">
          {message}
        </div>
      )}

      {error && (
        <div className="rounded-md border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">
          {error}
        </div>
      )}

      {/* Create User Type */}
      <Card>
        <CardHeader>
          <CardTitle>Create User Type</CardTitle>
        </CardHeader>

        <CardContent>
          <form onSubmit={createUserType} className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <Input
                label="User Type Name"
                placeholder="e.g. Admin, Manager, Staff"
                value={typeName}
                onChange={(e) => setTypeName(e.target.value)}
                required
              />

              <Input
                label="Description"
                placeholder="Enter description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>

            <div className="flex justify-end">
              <Button type="submit" disabled={saving}>
                {saving ? "Creating..." : "Create User Type"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* User Types List */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between gap-4">
          <CardTitle>
            User Types List ({filteredTypes.length})
          </CardTitle>

          <Button
            variant="outline"
            size="sm"
            onClick={fetchUserTypes}
            disabled={loading}
          >
            Refresh
          </Button>
        </CardHeader>

        <CardContent className="space-y-4">
          <Input
            placeholder="Search user types..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          {loading ? (
            <p className="py-6 text-center text-sm text-muted-foreground">
              Loading user types...
            </p>
          ) : filteredTypes.length === 0 ? (
            <p className="py-6 text-center text-sm text-muted-foreground">
              No user types found.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b bg-muted/50">
                    <th className="p-3 font-medium">#</th>
                    <th className="p-3 font-medium">User Type</th>
                    <th className="p-3 font-medium">Description</th>
                    <th className="p-3 font-medium">Status</th>
                    <th className="p-3 text-right font-medium">Action</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredTypes.map((item, index) => (
                    <tr key={item.id} className="border-b last:border-0">
                      <td className="p-3">{index + 1}</td>

                      <td className="p-3 font-medium">
                        {item.type_name}
                      </td>

                      <td className="p-3 text-muted-foreground">
                        {item.description || "-"}
                      </td>

                      <td className="p-3">
                        <span className="rounded-full bg-green-500/10 px-2.5 py-1 text-xs text-green-700">
                          {item.status}
                        </span>
                      </td>

                      <td className="p-3 text-right">
                        <Button
                          variant="destructive"
                          size="sm"
                          onClick={() => deleteUserType(item.id)}
                        >
                          Delete
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
