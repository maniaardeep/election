
"use client";

import { useState } from "react";
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  RefreshCw,
  LayoutGrid,
  CheckCircle,
  XCircle,
} from "lucide-react";

import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

interface Application {
  id: number;
  name: string;
  code: string;
  description: string;
  status: number;
}

const initialApplications: Application[] = [
  {
    id: 1,
    name: "SMITI Software",
    code: "SMITI",
    description: "Main application management system",
    status: 1,
  },
  {
    id: 2,
    name: "Device Management",
    code: "DEVICE",
    description: "Mobile device and user management",
    status: 1,
  },
  {
    id: 3,
    name: "Data Management",
    code: "DATA",
    description: "Client data and upload management",
    status: 0,
  },
];

export default function ApplicationMasterPage() {
  const [applications, setApplications] =
    useState<Application[]>(initialApplications);

  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);

  const [form, setForm] = useState({
    name: "",
    code: "",
    description: "",
    status: 1,
  });

  const filteredApplications = applications.filter((app) =>
    `${app.name} ${app.code} ${app.description}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const resetForm = () => {
    setForm({
      name: "",
      code: "",
      description: "",
      status: 1,
    });
    setEditingId(null);
    setShowForm(false);
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (editingId !== null) {
      setApplications((prev) =>
        prev.map((app) =>
          app.id === editingId
            ? { ...app, ...form }
            : app
        )
      );
    } else {
      setApplications((prev) => [
        ...prev,
        {
          id: Date.now(),
          ...form,
        },
      ]);
    }

    resetForm();
  };

  const handleEdit = (app: Application) => {
    setForm({
      name: app.name,
      code: app.code,
      description: app.description,
      status: app.status,
    });
    setEditingId(app.id);
    setShowForm(true);
  };

  const handleDelete = (id: number) => {
    if (!window.confirm("Are you sure you want to delete this application?")) {
      return;
    }

    setApplications((prev) => prev.filter((app) => app.id !== id));
  };

  const toggleStatus = (id: number) => {
    setApplications((prev) =>
      prev.map((app) =>
        app.id === id
          ? { ...app, status: app.status === 1 ? 0 : 1 }
          : app
      )
    );
  };

  const total = applications.length;
  const active = applications.filter((app) => app.status === 1).length;
  const inactive = total - active;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Application Master"
        description="Manage and configure applications in the system."
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardContent className="flex items-center justify-between p-5">
            <div>
              <p className="text-sm text-muted-foreground">
                Total Applications
              </p>
              <h3 className="mt-1 text-2xl font-bold">{total}</h3>
            </div>
            <div className="rounded-lg bg-primary/10 p-3 text-primary">
              <LayoutGrid className="h-6 w-6" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center justify-between p-5">
            <div>
              <p className="text-sm text-muted-foreground">
                Active Applications
              </p>
              <h3 className="mt-1 text-2xl font-bold">{active}</h3>
            </div>
            <div className="rounded-lg bg-green-500/10 p-3 text-green-600">
              <CheckCircle className="h-6 w-6" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center justify-between p-5">
            <div>
              <p className="text-sm text-muted-foreground">
                Inactive Applications
              </p>
              <h3 className="mt-1 text-2xl font-bold">{inactive}</h3>
            </div>
            <div className="rounded-lg bg-red-500/10 p-3 text-red-600">
              <XCircle className="h-6 w-6" />
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-3">
          <div>
            <CardTitle>Application List</CardTitle>
            <p className="mt-1 text-sm text-muted-foreground">
              View and manage all registered applications.
            </p>
          </div>

          <Button
            onClick={() => {
              resetForm();
              setShowForm(true);
            }}
          >
            <Plus className="mr-2 h-4 w-4" />
            Add Application
          </Button>
        </CardHeader>

        <CardContent className="space-y-4">
          {showForm && (
            <form
              onSubmit={handleSubmit}
              className="space-y-4 rounded-lg border bg-muted/20 p-4"
            >
              <h3 className="font-semibold">
                {editingId !== null ? "Edit Application" : "Add Application"}
              </h3>

              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <label className="text-sm font-medium">
                    Application Name *
                  </label>
                  <Input
                    required
                    maxLength={100}
                    placeholder="Enter application name"
                    value={form.name}
                    onChange={(e) =>
                      setForm({ ...form, name: e.target.value })
                    }
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">
                    Application Code *
                  </label>
                  <Input
                    required
                    maxLength={30}
                    placeholder="e.g. SMITI"
                    value={form.code}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        code: e.target.value.toUpperCase(),
                      })
                    }
                  />
                </div>

                <div className="space-y-2 md:col-span-2">
                  <label className="text-sm font-medium">Description</label>
                  <Input
                    maxLength={255}
                    placeholder="Enter application description"
                    value={form.description}
                    onChange={(e) =>
                      setForm({ ...form, description: e.target.value })
                    }
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">Status</label>
                  <select
                    value={form.status}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        status: Number(e.target.value),
                      })
                    }
                    className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
                  >
                    <option value={1}>Active</option>
                    <option value={0}>Inactive</option>
                  </select>
                </div>
              </div>

              <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={resetForm}>
                  Cancel
                </Button>
                <Button type="submit">
                  {editingId !== null ? "Update Application" : "Save Application"}
                </Button>
              </div>
            </form>
          )}

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative w-full sm:max-w-sm">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search application..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9"
              />
            </div>

            <Button
              variant="outline"
              size="sm"
              onClick={() => setSearch("")}
            >
              <RefreshCw className="mr-2 h-4 w-4" />
              Reset Search
            </Button>
          </div>

          <div className="overflow-x-auto rounded-md border">
            <table className="w-full min-w-[750px] text-sm">
              <thead>
                <tr className="border-b bg-muted/50">
                  <th className="p-3 text-left font-medium">#</th>
                  <th className="p-3 text-left font-medium">
                    Application Name
                  </th>
                  <th className="p-3 text-left font-medium">
                    Application Code
                  </th>
                  <th className="p-3 text-left font-medium">Description</th>
                  <th className="p-3 text-center font-medium">Status</th>
                  <th className="p-3 text-center font-medium">Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredApplications.map((app, index) => (
                  <tr key={app.id} className="border-b last:border-0">
                    <td className="p-3">{index + 1}</td>
                    <td className="p-3 font-medium">{app.name}</td>
                    <td className="p-3">
                      <span className="rounded bg-muted px-2 py-1 text-xs font-semibold">
                        {app.code}
                      </span>
                    </td>
                    <td className="p-3 text-muted-foreground">
                      {app.description || "-"}
                    </td>
                    <td className="p-3 text-center">
                      <button
                        type="button"
                        onClick={() => toggleStatus(app.id)}
                        className={`rounded-full px-3 py-1 text-xs font-medium ${
                          app.status === 1
                            ? "bg-green-500/10 text-green-700"
                            : "bg-red-500/10 text-red-700"
                        }`}
                      >
                        {app.status === 1 ? "Active" : "Inactive"}
                      </button>
                    </td>
                    <td className="p-3">
                      <div className="flex justify-center gap-2">
                        <Button
                          size="icon"
                          variant="outline"
                          onClick={() => handleEdit(app)}
                          aria-label={`Edit ${app.name}`}
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>

                        <Button
                          size="icon"
                          variant="outline"
                          className="text-destructive hover:text-destructive"
                          onClick={() => handleDelete(app.id)}
                          aria-label={`Delete ${app.name}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}

                {filteredApplications.length === 0 && (
                  <tr>
                    <td
                      colSpan={6}
                      className="p-8 text-center text-muted-foreground"
                    >
                      No applications found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
