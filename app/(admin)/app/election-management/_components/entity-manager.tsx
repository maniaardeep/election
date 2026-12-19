
"use client";

import { useMemo, useState } from "react";
import { Plus, Search, Pencil, Trash2, Download } from "lucide-react";

import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

export type Column = {
  key: string;
  label: string;
};

export type Config = {
  title: string;
  description: string;
  singular: string;
  fields: {
    key: string;
    label: string;
    placeholder: string;
  }[];
  columns: Column[];
  initial: Record<string, string>[];
};

type EntityRow = Record<string, string> & {
  id: string;
};

export function EntityManager({ config }: { config: Config }) {
  const [rows, setRows] = useState<EntityRow[]>(() =>
    config.initial.map((row, index) => ({
      ...row,
      id: String(index + 1),
    }))
  );

  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<Record<string, string>>({});

  // Search records
  const filtered = useMemo<EntityRow[]>(() => {
    const query = search.toLowerCase().trim();

    if (!query) return rows;

    return rows.filter((row) =>
      Object.values(row).some((value) =>
        value.toLowerCase().includes(query)
      )
    );
  }, [rows, search]);

  // Open add form
  const openAdd = () => {
    setEditingId(null);

    setForm(
      Object.fromEntries(
        config.fields.map((field) => [field.key, ""])
      )
    );

    setShowForm(true);
  };

  // Open edit form
  const openEdit = (row: EntityRow) => {
    setEditingId(row.id);

    setForm(
      Object.fromEntries(
        config.fields.map((field) => [
          field.key,
          row[field.key] ?? "",
        ])
      )
    );

    setShowForm(true);
  };

  // Save record
  const save = () => {
    const firstField = config.fields[0]?.key;

    if (!firstField || !form[firstField]?.trim()) return;

    if (editingId) {
      setRows((oldRows) =>
        oldRows.map((row) =>
          row.id === editingId
            ? { ...row, ...form, id: editingId }
            : row
        )
      );
    } else {
      const newRow: EntityRow = {
        ...form,
        id: String(Date.now()),
      };

      setRows((oldRows) => [newRow, ...oldRows]);
    }

    setShowForm(false);
    setEditingId(null);
    setForm({});
  };

  // Delete record
  const deleteRecord = (id: string) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete this ${config.singular}?`
    );

    if (!confirmed) return;

    setRows((oldRows) =>
      oldRows.filter((row) => row.id !== id)
    );
  };

  // Export CSV
  const exportCsv = () => {
    if (filtered.length === 0) return;

    const escapeCsv = (value: string): string =>
      `"${String(value ?? "").replace(/"/g, '""')}"`;

    const header = config.columns
      .map((column) => escapeCsv(column.label))
      .join(",");

    const body = filtered
      .map((row: EntityRow) =>
        config.columns
          .map((column) => escapeCsv(row[column.key] ?? ""))
          .join(",")
      )
      .join("\n");

    const csvContent = "\uFEFF" + header + "\n" + body;

    const blob = new Blob([csvContent], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");

    anchor.href = url;
    anchor.download = `${config.singular
      .toLowerCase()
      .replace(/\s+/g, "-")}.csv`;

    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);

    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title={config.title}
        description={config.description}
        actions={
          <div className="flex gap-2">
            <Button variant="outline" onClick={exportCsv}>
              <Download className="mr-2 h-4 w-4" />
              Export
            </Button>

            <Button onClick={openAdd}>
              <Plus className="mr-2 h-4 w-4" />
              Add {config.singular}
            </Button>
          </div>
        }
      />

      {/* Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardContent className="p-5">
            <p className="text-sm text-muted-foreground">
              Total Records
            </p>
            <p className="mt-2 text-2xl font-semibold">
              {rows.length}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5">
            <p className="text-sm text-muted-foreground">
              Showing Results
            </p>
            <p className="mt-2 text-2xl font-semibold">
              {filtered.length}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5">
            <p className="text-sm text-muted-foreground">
              Module
            </p>
            <p className="mt-2 text-lg font-semibold">
              {config.singular}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Add / Edit Form */}
      {showForm && (
        <Card>
          <CardContent className="space-y-4 p-5">
            <h2 className="font-semibold">
              {editingId ? "Edit" : "Add"} {config.singular}
            </h2>

            <div className="grid gap-3 sm:grid-cols-2">
              {config.fields.map((field) => (
                <label
                  key={field.key}
                  className="space-y-1.5 text-sm"
                >
                  <span className="font-medium">
                    {field.label}
                  </span>

                  <Input
                    placeholder={field.placeholder}
                    value={form[field.key] ?? ""}
                    onChange={(event) =>
                      setForm((old) => ({
                        ...old,
                        [field.key]: event.target.value,
                      }))
                    }
                  />
                </label>
              ))}
            </div>

            <div className="flex gap-2">
              <Button onClick={save}>
                Save {config.singular}
              </Button>

              <Button
                variant="outline"
                onClick={() => {
                  setShowForm(false);
                  setEditingId(null);
                }}
              >
                Cancel
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Records Table */}
      <Card>
        <CardContent className="space-y-4 p-5">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />

            <Input
              className="pl-9"
              placeholder={`Search ${config.title.toLowerCase()}...`}
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-sm">
              <thead>
                <tr className="border-b text-left text-muted-foreground">
                  {config.columns.map((column) => (
                    <th key={column.key} className="p-3">
                      {column.label}
                    </th>
                  ))}
                  <th className="p-3">Actions</th>
                </tr>
              </thead>

              <tbody>
                {filtered.map((row: EntityRow) => (
                  <tr key={row.id} className="border-b last:border-0">
                    {config.columns.map((column) => {
                      const value = row[column.key] ?? "";

                      return (
                        <td key={column.key} className="p-3">
                          {column.key === "status" ? (
                            <Badge
                              variant={
                                value === "Active"
                                  ? "success"
                                  : "secondary"
                              }
                            >
                              {value || "—"}
                            </Badge>
                          ) : (
                            <span
                              className={
                                column.key === config.fields[0]?.key
                                  ? "font-medium"
                                  : ""
                              }
                            >
                              {value || "—"}
                            </span>
                          )}
                        </td>
                      );
                    })}

                    <td className="p-3">
                      <div className="flex gap-1">
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => openEdit(row)}
                          title="Edit"
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>

                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => deleteRecord(row.id)}
                          title="Delete"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {filtered.length === 0 && (
              <p className="py-8 text-center text-sm text-muted-foreground">
                No records found.
              </p>
            )}
          </div>
        </CardContent>
      </Card>

      <p className="text-xs text-muted-foreground">
        Frontend demo only. Add, edit, delete and export operate on
        local sample data; no PHP API or database is connected.
      </p>
    </div>
  );
}
