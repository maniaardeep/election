"use client";

import { useMemo, useState } from "react";
import { Mail, Plus, Eye, Trash2 } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

type EmailCampaign = { id: number; subject: string; audience: string; sender: string; status: "Draft" | "Scheduled" | "Sent"; date: string };
const seed: EmailCampaign[] = [
  { id: 1, subject: "Monthly Team Update", audience: "Internal team", sender: "updates@example.com", status: "Sent", date: "18 Dec 2026" },
  { id: 2, subject: "Upcoming Event Details", audience: "Event participants", sender: "events@example.com", status: "Scheduled", date: "21 Dec 2026" },
  { id: 3, subject: "Welcome to the Portal", audience: "New users", sender: "no-reply@example.com", status: "Draft", date: "—" },
];
export default function EmailManagementPage() {
  const [rows, setRows] = useState(seed); const [search, setSearch] = useState(""); const [open, setOpen] = useState(false);
  const [subject, setSubject] = useState(""); const [audience, setAudience] = useState("Internal team"); const [body, setBody] = useState("");
  const filtered = useMemo(() => rows.filter(r => `${r.subject} ${r.audience} ${r.status}`.toLowerCase().includes(search.toLowerCase())), [rows, search]);
  const save = () => { if (!subject.trim()) return; setRows([{ id: Date.now(), subject, audience, sender: "no-reply@example.com", status: "Draft", date: "—" }, ...rows]); setSubject(""); setBody(""); setOpen(false); };
  return <div className="space-y-6">
    <PageHeader title="Email Management" description="Create and organize email announcements and campaigns." actions={<Button onClick={() => setOpen(!open)}><Plus className="mr-2 h-4 w-4" /> Compose Email</Button>} />
    <div className="grid gap-4 sm:grid-cols-3">{[["Total Campaigns", String(rows.length)], ["Sent", String(rows.filter(r => r.status === "Sent").length)], ["Scheduled", String(rows.filter(r => r.status === "Scheduled").length)]].map(([k,v]) => <Card key={k}><CardContent className="p-5"><p className="text-sm text-muted-foreground">{k}</p><p className="mt-2 text-2xl font-semibold">{v}</p></CardContent></Card>)}</div>
    {open && <Card><CardContent className="space-y-3 p-5"><h2 className="font-semibold">Compose Email</h2><Input placeholder="Email subject" value={subject} onChange={e => setSubject(e.target.value)} /><select className="h-10 w-full rounded-md border bg-background px-3 text-sm" value={audience} onChange={e => setAudience(e.target.value)}><option>Internal team</option><option>Event participants</option><option>New users</option></select><textarea className="min-h-32 w-full rounded-md border bg-background p-3 text-sm" placeholder="Write email content..." value={body} onChange={e => setBody(e.target.value)} /><div className="flex gap-2"><Button onClick={save}>Save Draft</Button><Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button></div></CardContent></Card>}
    <Card><CardContent className="space-y-4 p-5"><Input placeholder="Search email campaigns..." value={search} onChange={e => setSearch(e.target.value)} /><div className="overflow-x-auto"><table className="w-full min-w-[650px] text-sm"><thead><tr className="border-b text-left text-muted-foreground"><th className="p-3">Subject</th><th className="p-3">Audience</th><th className="p-3">Sender</th><th className="p-3">Status</th><th className="p-3">Date</th><th className="p-3">Action</th></tr></thead><tbody>{filtered.map(r => <tr key={r.id} className="border-b"><td className="p-3 font-medium">{r.subject}</td><td className="p-3">{r.audience}</td><td className="p-3">{r.sender}</td><td className="p-3"><Badge variant={r.status === "Sent" ? "success" : "secondary"}>{r.status}</Badge></td><td className="p-3">{r.date}</td><td className="p-3"><Button size="sm" variant="ghost" onClick={() => alert(r.subject)}><Eye className="h-4 w-4" /></Button><Button size="sm" variant="ghost" onClick={() => setRows(rows.filter(x => x.id !== r.id))}><Trash2 className="h-4 w-4" /></Button></td></tr>)}</tbody></table>{!filtered.length && <p className="py-8 text-center text-sm text-muted-foreground">No email campaigns found.</p>}</div></CardContent></Card>
    <p className="text-xs text-muted-foreground">Frontend demo only. Email delivery, unsubscribe handling and provider integration are not connected.</p>
  </div>;
}
