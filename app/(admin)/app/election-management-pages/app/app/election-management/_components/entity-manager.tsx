"use client";

import { useMemo, useState } from "react";
import { Plus, Search, Pencil, Trash2, Download } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

export type Column = { key: string; label: string };
export type Config = {
  title: string;
  description: string;
  singular: string;
  fields: { key: string; label: string; placeholder: string }[];
  columns: Column[];
  initial: Record<string, string>[];
};

export function EntityManager({ config }: { config: Config }) {
  const [rows, setRows] = useState(config.initial.map((r, i) => ({ id: String(i + 1), ...r })));
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<Record<string, string>>({});
  const filtered = useMemo(
    () => rows.filter(row => Object.values(row).join(" ").toLowerCase().includes(search.toLowerCase())),
    [rows, search]
  );

  const openAdd = () => {
    setEditingId(null);
    setForm(Object.fromEntries(config.fields.map(f => [f.key, ""])));
    setShowForm(true);
  };
  const openEdit = (row: Record<string, string>) => {
    setEditingId(row.id);
    setForm(Object.fromEntries(config.fields.map(f => [f.key, row[f.key] || ""])));
    setShowForm(true);
  };
  const save = () => {
    const first = config.fields[0]?.key;
    if (!first || !form[first]?.trim()) return;
    if (editingId) setRows(old => old.map(row => row.id === editingId ? { ...row, ...form } : row));
    else setRows(old => [{ id: String(Date.now()), ...form }, ...old]);
    setShowForm(false);
    setEditingId(null);
  };
  const exportCsv = () => {
    const header = config.columns.map(c => c.label).join(",");
    const body = filtered.map(row => config.columns.map(c => `"${String(row[c.key] || "").replace(/"/g, '""')}"`).join(",")).join("\n");
    const url = URL.createObjectURL(new Blob([header + "\n" + body], { type: "text/csv;charset=utf-8" }));
    const a = document.createElement("a"); a.href = url; a.download = `${config.singular.toLowerCase().replace(/\s+/g, "-")}.csv`; a.click(); URL.revokeObjectURL(url);
  };

  return <div className="space-y-6">
    <PageHeader title={config.title} description={config.description} actions={<div className="flex gap-2"><Button variant="outline" onClick={exportCsv}><Download className="mr-2 h-4 w-4" /> Export</Button><Button onClick={openAdd}><Plus className="mr-2 h-4 w-4" /> Add {config.singular}</Button></div>} />
    <div className="grid gap-4 sm:grid-cols-3">
      <Card><CardContent className="p-5"><p className="text-sm text-muted-foreground">Total Records</p><p className="mt-2 text-2xl font-semibold">{rows.length}</p></CardContent></Card>
      <Card><CardContent className="p-5"><p className="text-sm text-muted-foreground">Showing Results</p><p className="mt-2 text-2xl font-semibold">{filtered.length}</p></CardContent></Card>
      <Card><CardContent className="p-5"><p className="text-sm text-muted-foreground">Module</p><p className="mt-2 text-lg font-semibold">{config.singular}</p></CardContent></Card>
    </div>
    {showForm && <Card><CardContent className="space-y-4 p-5">
      <h2 className="font-semibold">{editingId ? "Edit" : "Add"} {config.singular}</h2>
      <div className="grid gap-3 sm:grid-cols-2">{config.fields.map(field => <label key={field.key} className="space-y-1.5 text-sm"><span className="font-medium">{field.label}</span><Input placeholder={field.placeholder} value={form[field.key] || ""} onChange={e => setForm(old => ({ ...old, [field.key]: e.target.value }))} /></label>)}</div>
      <div className="flex gap-2"><Button onClick={save}>Save {config.singular}</Button><Button variant="outline" onClick={() => setShowForm(false)}>Cancel</Button></div>
    </CardContent></Card>}
    <Card><CardContent className="space-y-4 p-5">
      <div className="relative"><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" /><Input className="pl-9" placeholder={`Search ${config.title.toLowerCase()}...`} value={search} onChange={e => setSearch(e.target.value)} /></div>
      <div className="overflow-x-auto"><table className="w-full min-w-[720px] text-sm"><thead><tr className="border-b text-left text-muted-foreground">{config.columns.map(c => <th key={c.key} className="p-3">{c.label}</th>)}<th className="p-3">Actions</th></tr></thead><tbody>
        {filtered.map(row => <tr key={row.id} className="border-b last:border-0">{config.columns.map(c => <td key={c.key} className="p-3">{c.key === "status" ? <Badge variant={row[c.key] === "Active" ? "success" : "secondary"}>{row[c.key] || "—"}</Badge> : <span className={c.key === config.fields[0]?.key ? "font-medium" : ""}>{row[c.key] || "—"}</span>}</td>)}<td className="p-3"><div className="flex gap-1"><Button size="sm" variant="ghost" onClick={() => openEdit(row)}><Pencil className="h-4 w-4" /></Button><Button size="sm" variant="ghost" onClick={() => setRows(old => old.filter(x => x.id !== row.id))}><Trash2 className="h-4 w-4" /></Button></div></td></tr>)}
      </tbody></table>{filtered.length === 0 && <p className="py-8 text-center text-sm text-muted-foreground">No records found.</p>}</div>
    </CardContent></Card>
    <p className="text-xs text-muted-foreground">Frontend demo only. Add, edit, delete and export operate on local sample data; no PHP API or database is connected.</p>
  </div>;
}
