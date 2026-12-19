"use client";

import { useMemo, useState } from "react";
import { MessageCircle, Plus, Search, Eye, Trash2 } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

type Campaign = { id: number; name: string; template: string; audience: string; status: "Draft" | "Pending Approval" | "Approved"; updated: string };
const seed: Campaign[] = [
  { id: 1, name: "Event Invitation", template: "event_invitation", audience: "Event participants", status: "Approved", updated: "19 Dec 2026" },
  { id: 2, name: "Meeting Reminder", template: "meeting_reminder", audience: "Assigned team", status: "Pending Approval", updated: "18 Dec 2026" },
  { id: 3, name: "Welcome Message", template: "welcome_message", audience: "New registrations", status: "Draft", updated: "17 Dec 2026" },
];
export default function WhatsAppManagementPage() {
  const [rows, setRows] = useState(seed); const [search, setSearch] = useState(""); const [open, setOpen] = useState(false);
  const [name, setName] = useState(""); const [template, setTemplate] = useState("event_invitation"); const [audience, setAudience] = useState("Event participants");
  const filtered = useMemo(() => rows.filter(r => `${r.name} ${r.template} ${r.audience} ${r.status}`.toLowerCase().includes(search.toLowerCase())), [rows, search]);
  const save = () => { if (!name.trim()) return; setRows([{ id: Date.now(), name, template, audience, status: "Draft", updated: "Today" }, ...rows]); setName(""); setOpen(false); };
  return <div className="space-y-6">
    <PageHeader title="WhatsApp Management" description="Manage WhatsApp message campaigns and approved templates." actions={<Button onClick={() => setOpen(!open)}><Plus className="mr-2 h-4 w-4" /> New Campaign</Button>} />
    <div className="grid gap-4 sm:grid-cols-3">{[["Campaigns", String(rows.length)], ["Approved", String(rows.filter(r => r.status === "Approved").length)], ["Pending Approval", String(rows.filter(r => r.status === "Pending Approval").length)]].map(([k,v]) => <Card key={k}><CardContent className="p-5"><p className="text-sm text-muted-foreground">{k}</p><p className="mt-2 text-2xl font-semibold">{v}</p></CardContent></Card>)}</div>
    {open && <Card><CardContent className="space-y-3 p-5"><h2 className="font-semibold">Create WhatsApp Campaign</h2><Input value={name} onChange={e => setName(e.target.value)} placeholder="Campaign name" /><select className="h-10 w-full rounded-md border bg-background px-3 text-sm" value={template} onChange={e => setTemplate(e.target.value)}><option value="event_invitation">Event Invitation</option><option value="meeting_reminder">Meeting Reminder</option><option value="welcome_message">Welcome Message</option></select><select className="h-10 w-full rounded-md border bg-background px-3 text-sm" value={audience} onChange={e => setAudience(e.target.value)}><option>Event participants</option><option>Assigned team</option><option>New registrations</option></select><div className="flex gap-2"><Button onClick={save}>Save Draft</Button><Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button></div></CardContent></Card>}
    <Card><CardContent className="space-y-4 p-5"><Input placeholder="Search campaigns..." value={search} onChange={e => setSearch(e.target.value)} /><div className="overflow-x-auto"><table className="w-full min-w-[650px] text-sm"><thead><tr className="border-b text-left text-muted-foreground"><th className="p-3">Campaign</th><th className="p-3">Template</th><th className="p-3">Audience</th><th className="p-3">Status</th><th className="p-3">Updated</th><th className="p-3">Action</th></tr></thead><tbody>{filtered.map(r => <tr key={r.id} className="border-b"><td className="p-3 font-medium">{r.name}</td><td className="p-3">{r.template}</td><td className="p-3">{r.audience}</td><td className="p-3"><Badge variant={r.status === "Approved" ? "success" : "secondary"}>{r.status}</Badge></td><td className="p-3">{r.updated}</td><td className="p-3"><Button size="sm" variant="ghost" onClick={() => alert(`${r.name}\n${r.template}`)}><Eye className="h-4 w-4" /></Button><Button size="sm" variant="ghost" onClick={() => setRows(rows.filter(x => x.id !== r.id))}><Trash2 className="h-4 w-4" /></Button></td></tr>)}</tbody></table>{!filtered.length && <p className="py-8 text-center text-sm text-muted-foreground">No campaigns found.</p>}</div></CardContent></Card>
    <p className="text-xs text-muted-foreground">Frontend demo only. WhatsApp Business API, consent checks and template approval are not connected.</p>
  </div>;
}
