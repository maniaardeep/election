"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { MessageSquare, Plus, Search, Send, Eye, Pencil, Trash2, Smartphone } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

type SmsItem = { id: number; name: string; audience: string; message: string; status: "Draft" | "Scheduled" | "Sent"; date: string };

const initial: SmsItem[] = [
  { id: 1, name: "Meeting Reminder", audience: "Assigned team", message: "Reminder: your team meeting is scheduled for tomorrow.", status: "Scheduled", date: "20 Dec 2026, 10:00 AM" },
  { id: 2, name: "Event Update", audience: "Event participants", message: "The event venue has been updated. Please check the latest details.", status: "Draft", date: "—" },
  { id: 3, name: "Registration Confirmation", audience: "Registered users", message: "Your registration has been received successfully.", status: "Sent", date: "18 Dec 2026, 04:30 PM" },
];

export default function SmsManagementPage() {
  const [items, setItems] = useState(initial);
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState("");
  const [audience, setAudience] = useState("Assigned team");
  const [message, setMessage] = useState("");
  const filtered = useMemo(() => items.filter(x => `${x.name} ${x.audience} ${x.status}`.toLowerCase().includes(search.toLowerCase())), [items, search]);
  const add = () => {
    if (!name.trim() || !message.trim()) return;
    setItems([{ id: Date.now(), name, audience, message, status: "Draft", date: "—" }, ...items]);
    setName(""); setMessage(""); setShowForm(false);
  };
  return <div className="space-y-6">
    <PageHeader title="SMS Management" description="Create and manage SMS communication campaigns." actions={<Button onClick={() => setShowForm(!showForm)}><Plus className="mr-2 h-4 w-4" /> Create SMS</Button>} />
    <div className="grid gap-4 sm:grid-cols-3">
      {[["Total SMS", "1,250"], ["Sent", "980"], ["Drafts", String(items.filter(x => x.status === "Draft").length)]].map(([label, value]) => <Card key={label}><CardContent className="p-5"><p className="text-sm text-muted-foreground">{label}</p><p className="mt-2 text-2xl font-semibold">{value}</p></CardContent></Card>)}
    </div>
    {showForm && <Card><CardContent className="space-y-4 p-5"><h2 className="font-semibold">Create SMS Campaign</h2><Input placeholder="Campaign name" value={name} onChange={e => setName(e.target.value)} /><select className="h-10 w-full rounded-md border bg-background px-3 text-sm" value={audience} onChange={e => setAudience(e.target.value)}><option>Assigned team</option><option>Event participants</option><option>Registered users</option></select><textarea className="min-h-28 w-full rounded-md border bg-background p-3 text-sm" placeholder="Write your SMS message..." value={message} onChange={e => setMessage(e.target.value)} /><p className="text-xs text-muted-foreground">{message.length} characters</p><div className="flex gap-2"><Button onClick={add}>Save Draft</Button><Button variant="outline" onClick={() => setShowForm(false)}>Cancel</Button></div></CardContent></Card>}
    <Card><CardContent className="space-y-4 p-5"><div className="flex items-center gap-2"><Search className="h-4 w-4 text-muted-foreground" /><Input placeholder="Search SMS campaigns..." value={search} onChange={e => setSearch(e.target.value)} /></div><div className="overflow-x-auto"><table className="w-full min-w-[700px] text-sm"><thead><tr className="border-b text-left text-muted-foreground"><th className="p-3">Campaign</th><th className="p-3">Audience</th><th className="p-3">Message</th><th className="p-3">Status</th><th className="p-3">Date</th><th className="p-3">Actions</th></tr></thead><tbody>{filtered.map(x => <tr key={x.id} className="border-b last:border-0"><td className="p-3 font-medium">{x.name}</td><td className="p-3">{x.audience}</td><td className="max-w-xs truncate p-3">{x.message}</td><td className="p-3"><Badge variant={x.status === "Sent" ? "success" : x.status === "Scheduled" ? "secondary" : "outline"}>{x.status}</Badge></td><td className="p-3">{x.date}</td><td className="p-3"><Button size="sm" variant="ghost" onClick={() => alert(x.message)}><Eye className="h-4 w-4" /></Button><Button size="sm" variant="ghost" onClick={() => setItems(items.filter(i => i.id !== x.id))}><Trash2 className="h-4 w-4" /></Button></td></tr>)}</tbody></table>{filtered.length === 0 && <p className="py-8 text-center text-sm text-muted-foreground">No SMS campaigns found.</p>}</div></CardContent></Card>
    <p className="text-xs text-muted-foreground">Frontend demo only. SMS sending and provider integration are not connected.</p>
  </div>;
}
