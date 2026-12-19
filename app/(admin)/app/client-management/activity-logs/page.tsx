
"use client";

import { useState } from "react";
import { Search, UserRound, ShieldCheck, KeyRound, LogIn, Settings, Trash2 } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";

const activities = [
  { id: 1, user: "Pradeep Admin", role: "Super Admin", action: "Created Client", detail: "ABC Technologies client account created.", time: "10:30 AM", date: "19 Dec 2026", icon: UserRound, type: "Create" },
  { id: 2, user: "Rahul Sharma", role: "Manager", action: "Login Successful", detail: "User logged in from Mumbai, India.", time: "10:15 AM", date: "19 Dec 2026", icon: LogIn, type: "Login" },
  { id: 3, user: "Pradeep Admin", role: "Super Admin", action: "API Key Generated", detail: "New API key generated for ABC Technologies.", time: "09:50 AM", date: "19 Dec 2026", icon: KeyRound, type: "Security" },
  { id: 4, user: "Amit Patel", role: "Manager", action: "Permission Updated", detail: "User permission changed for Data Upload.", time: "09:30 AM", date: "19 Dec 2026", icon: ShieldCheck, type: "Update" },
  { id: 5, user: "Pradeep Admin", role: "Super Admin", action: "Client Settings Updated", detail: "Client account settings modified.", time: "Yesterday", date: "18 Dec 2026", icon: Settings, type: "Update" },
  { id: 6, user: "Rahul Sharma", role: "Manager", action: "User Deactivated", detail: "Device user account deactivated.", time: "Yesterday", date: "18 Dec 2026", icon: Trash2, type: "Delete" },
];

export default function ActivityLogsPage() {
  const [search, setSearch] = useState("");
  const [type, setType] = useState("all");

  const filtered = activities.filter((item) => {
    const match = `${item.user} ${item.action} ${item.detail}`.toLowerCase().includes(search.toLowerCase());
    return match && (type === "all" || item.type === type);
  });

  return (
    <div className="space-y-6">
      <PageHeader title="Activity Logs" description="Monitor user activities and administrative actions." />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[["Total Activities", "1,850"], ["Login Activities", "920"], ["Create / Update", "680"], ["Security Events", "250"]].map(([label, value]) => (
          <Card key={label}><CardContent className="p-5"><p className="text-sm text-muted-foreground">{label}</p><p className="mt-1 text-2xl font-semibold">{value}</p></CardContent></Card>
        ))}
      </div>

      <Card>
        <CardContent className="space-y-4 p-5">
          <div><h3 className="font-semibold">User Activity Timeline</h3><p className="text-sm text-muted-foreground">Recent administrative and client activities.</p></div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Input placeholder="Search user or activity..." value={search} onChange={(e) => setSearch(e.target.value)} />
            <select className="h-10 rounded-md border bg-background px-3 text-sm" value={type} onChange={(e) => setType(e.target.value)}>
              <option value="all">All Activities</option><option value="Login">Login</option><option value="Create">Create</option><option value="Update">Update</option><option value="Delete">Delete</option><option value="Security">Security</option>
            </select>
          </div>
          <div className="space-y-0">
            {filtered.map((item) => (
              <div key={item.id} className="relative flex gap-4 border-b py-5 last:border-0">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary"><item.icon className="h-5 w-5" /></div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2"><p className="font-semibold">{item.action}</p><Badge variant="secondary">{item.type}</Badge></div>
                  <p className="mt-1 text-sm text-muted-foreground">{item.detail}</p>
                  <p className="mt-2 text-xs text-muted-foreground">{item.user} · {item.role}</p>
                </div>
                <div className="shrink-0 text-right text-xs text-muted-foreground">{item.date}<p className="mt-1">{item.time}</p></div>
              </div>
            ))}
            {filtered.length === 0 && <p className="py-8 text-center text-sm text-muted-foreground">No activities found.</p>}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
