"use client";

import { useMemo, useState } from "react";
import { Download, Search } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

type Log = { id: number; recipient: string; channel: "SMS" | "WhatsApp" | "Email"; subject: string; status: "Delivered" | "Sent" | "Failed" | "Queued"; date: string };
const logs: Log[] = [
  { id: 1001, recipient: "Team Member", channel: "SMS", subject: "Meeting Reminder", status: "Delivered", date: "19 Dec 2026, 11:20 AM" },
  { id: 1002, recipient: "Event Participant", channel: "WhatsApp", subject: "Event Invitation", status: "Sent", date: "19 Dec 2026, 10:45 AM" },
  { id: 1003, recipient: "Registered User", channel: "Email", subject: "Welcome Message", status: "Failed", date: "18 Dec 2026, 05:10 PM" },
  { id: 1004, recipient: "Internal Team", channel: "SMS", subject: "Daily Update", status: "Queued", date: "18 Dec 2026, 04:00 PM" },
];
export default function MessageHistoryPage() {
  const [search, setSearch] = useState(""); const [channel, setChannel] = useState("All"); const [status, setStatus] = useState("All");
  const filtered = useMemo(() => logs.filter(r => `${r.recipient} ${r.subject} ${r.channel} ${r.status}`.toLowerCase().includes(search.toLowerCase()) && (channel === "All" || r.channel === channel) && (status === "All" || r.status === status)), [search, channel, status]);
  const exportCsv = () => { const header = "ID,Recipient,Channel,Subject,Status,Date"; const body = filtered.map(r => [r.id,r.recipient,r.channel,r.subject,r.status,r.date].map(v => `"${String(v).replace(/"/g, '""')}"`).join(",")).join("\n"); const blob = new Blob([header + "\n" + body], { type: "text/csv;charset=utf-8;" }); const url = URL.createObjectURL(blob); const a = document.createElement("a"); a.href = url; a.download = "message-history.csv"; a.click(); URL.revokeObjectURL(url); };
  return <div className="space-y-6">
    <PageHeader title="Message History" description="Review communication activity across SMS, WhatsApp and email." actions={<button onClick={exportCsv} className="inline-flex h-9 items-center rounded-md border px-3 text-sm font-medium"><Download className="mr-2 h-4 w-4" /> Export CSV</button>} />
    <div className="grid gap-4 sm:grid-cols-4">{[["Total", String(logs.length)], ["Delivered", String(logs.filter(x => x.status === "Delivered").length)], ["Failed", String(logs.filter(x => x.status === "Failed").length)], ["Queued", String(logs.filter(x => x.status === "Queued").length)]].map(([k,v]) => <Card key={k}><CardContent className="p-5"><p className="text-sm text-muted-foreground">{k}</p><p className="mt-2 text-2xl font-semibold">{v}</p></CardContent></Card>)}</div>
    <Card><CardContent className="space-y-4 p-5"><Input placeholder="Search recipient, subject or channel..." value={search} onChange={e => setSearch(e.target.value)} /><div className="grid gap-3 sm:grid-cols-2"><select className="h-10 rounded-md border bg-background px-3 text-sm" value={channel} onChange={e => setChannel(e.target.value)}><option>All</option><option>SMS</option><option>WhatsApp</option><option>Email</option></select><select className="h-10 rounded-md border bg-background px-3 text-sm" value={status} onChange={e => setStatus(e.target.value)}><option>All</option><option>Delivered</option><option>Sent</option><option>Failed</option><option>Queued</option></select></div><div className="overflow-x-auto"><table className="w-full min-w-[700px] text-sm"><thead><tr className="border-b text-left text-muted-foreground"><th className="p-3">Message ID</th><th className="p-3">Recipient</th><th className="p-3">Channel</th><th className="p-3">Subject / Campaign</th><th className="p-3">Status</th><th className="p-3">Date</th></tr></thead><tbody>{filtered.map(r => <tr key={r.id} className="border-b"><td className="p-3">#{r.id}</td><td className="p-3">{r.recipient}</td><td className="p-3">{r.channel}</td><td className="p-3 font-medium">{r.subject}</td><td className="p-3"><Badge variant={r.status === "Delivered" ? "success" : r.status === "Failed" ? "destructive" : "secondary"}>{r.status}</Badge></td><td className="p-3">{r.date}</td></tr>)}</tbody></table>{!filtered.length && <p className="py-8 text-center text-sm text-muted-foreground">No message records found.</p>}</div></CardContent></Card>
    <p className="text-xs text-muted-foreground">Frontend demo data only. Live provider delivery logs are not connected.</p>
  </div>;
}
