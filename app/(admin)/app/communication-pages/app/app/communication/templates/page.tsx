"use client";

import { useMemo, useState } from "react";
import { Plus, Pencil, Trash2, Search } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

type Template = { id: number; name: string; channel: "SMS" | "WhatsApp" | "Email"; category: string; content: string; status: "Active" | "Inactive" };
const seed: Template[] = [
  { id: 1, name: "Welcome Message", channel: "WhatsApp", category: "Welcome", content: "Hello {{name}}, welcome! Your registration is complete.", status: "Active" },
  { id: 2, name: "Meeting Reminder", channel: "SMS", category: "Reminder", content: "Reminder: {{meeting_title}} is scheduled on {{date}}.", status: "Active" },
  { id: 3, name: "Event Announcement", channel: "Email", category: "Announcement", content: "Dear {{name}}, please find the event details below.", status: "Inactive" },
];
export default function NotificationTemplatesPage() {
  const [rows, setRows] = useState(seed); const [search, setSearch] = useState(""); const [editing, setEditing] = useState<Template | null>(null);
  const [name, setName] = useState(""); const [channel, setChannel] = useState<Template["channel"]>("SMS"); const [category, setCategory] = useState("General"); const [content, setContent] = useState("");
  const filtered = useMemo(() => rows.filter(r => `${r.name} ${r.channel} ${r.category}`.toLowerCase().includes(search.toLowerCase())), [rows, search]);
  const startEdit = (r: Template) => { setEditing(r); setName(r.name); setChannel(r.channel); setCategory(r.category); setContent(r.content); };
  const save = () => { if (!name.trim() || !content.trim()) return; if (editing) setRows(rows.map(r => r.id === editing.id ? { ...r, name, channel, category, content } : r)); else setRows([{ id: Date.now(), name, channel, category, content, status: "Active" }, ...rows]); setEditing(null); setName(""); setContent(""); };
  return <div className="space-y-6">
    <PageHeader title="Notification Templates" description="Create reusable templates for SMS, WhatsApp and email messages." actions={<Button onClick={() => { setEditing(null); setName(""); setContent(""); }}><Plus className="mr-2 h-4 w-4" /> Add Template</Button>} />
    <Card><CardContent className="space-y-4 p-5">{(name || content || editing) && <div className="space-y-3 rounded-lg border p-4"><h2 className="font-semibold">{editing ? "Edit Template" : "New Template"}</h2><Input placeholder="Template name" value={name} onChange={e => setName(e.target.value)} /><div className="grid gap-3 sm:grid-cols-2"><select className="h-10 rounded-md border bg-background px-3 text-sm" value={channel} onChange={e => setChannel(e.target.value as Template["channel"])}><option>SMS</option><option>WhatsApp</option><option>Email</option></select><Input placeholder="Category" value={category} onChange={e => setCategory(e.target.value)} /></div><textarea className="min-h-28 w-full rounded-md border bg-background p-3 text-sm" placeholder="Template content. Variables: {{name}}, {{date}}" value={content} onChange={e => setContent(e.target.value)} /><div className="flex gap-2"><Button onClick={save}>Save Template</Button><Button variant="outline" onClick={() => { setEditing(null); setName(""); setContent(""); }}>Cancel</Button></div></div>}<Input placeholder="Search templates..." value={search} onChange={e => setSearch(e.target.value)} /><div className="grid gap-4 md:grid-cols-2">{filtered.map(r => <div key={r.id} className="rounded-lg border p-4"><div className="flex items-start justify-between gap-3"><div><h3 className="font-semibold">{r.name}</h3><p className="mt-1 text-xs text-muted-foreground">{r.category} · {r.channel}</p></div><Badge variant={r.status === "Active" ? "success" : "secondary"}>{r.status}</Badge></div><p className="mt-4 text-sm text-muted-foreground">{r.content}</p><div className="mt-4 flex justify-end gap-2"><Button size="sm" variant="outline" onClick={() => startEdit(r)}><Pencil className="mr-1 h-3 w-3" /> Edit</Button><Button size="sm" variant="ghost" onClick={() => setRows(rows.filter(x => x.id !== r.id))}><Trash2 className="h-4 w-4" /></Button></div></div>)}</div>{!filtered.length && <p className="py-8 text-center text-sm text-muted-foreground">No templates found.</p>}</CardContent></Card>
    <p className="text-xs text-muted-foreground">Frontend demo only. Template approval and message-provider synchronization are not connected.</p>
  </div>;
}
