
"use client";

import { useState } from "react";
import {
  Activity, HardDrive, Users, UploadCloud, Search,
  AlertTriangle, CheckCircle, Gauge
} from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";

const demoData = [
  { id: 1, client: "ABC Technologies", code: "CL-1001", plan: "Enterprise", api: 82000, apiLimit: 100000, storage: 42, storageLimit: 100, users: 45, userLimit: 100, uploads: 820, uploadLimit: 1000 },
  { id: 2, client: "XYZ Solutions", code: "CL-1002", plan: "Professional", api: 48000, apiLimit: 50000, storage: 48, storageLimit: 50, users: 18, userLimit: 25, uploads: 450, uploadLimit: 500 },
  { id: 3, client: "Digital India Pvt Ltd", code: "CL-1003", plan: "Basic", api: 12000, apiLimit: 20000, storage: 8, storageLimit: 20, users: 8, userLimit: 10, uploads: 120, uploadLimit: 200 },
];

function UsageBar({ value, limit }: { value: number; limit: number }) {
  const percent = Math.min((value / limit) * 100, 100);
  return (
    <div className="space-y-1.5">
      <div className="flex justify-between text-xs">
        <span>{value.toLocaleString()}</span>
        <span className="text-muted-foreground">{limit.toLocaleString()}</span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-muted">
        <div
          className={`h-full rounded-full ${percent >= 90 ? "bg-red-500" : percent >= 75 ? "bg-amber-500" : "bg-primary"}`}
          style={{ width: `${percent}%` }}
        />
      </div>
      <p className="text-right text-xs text-muted-foreground">{percent.toFixed(0)}% used</p>
    </div>
  );
}

export default function UsageLimitsPage() {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");

  const filtered = demoData.filter((item) => {
    const match = item.client.toLowerCase().includes(search.toLowerCase()) ||
      item.code.toLowerCase().includes(search.toLowerCase());
    const high = item.api / item.apiLimit >= 0.9 ||
      item.storage / item.storageLimit >= 0.9 ||
      item.users / item.userLimit >= 0.9;
    return match && (filter === "all" || (filter === "high" ? high : !high));
  });

  return (
    <div className="space-y-6">
      <PageHeader title="Usage & Limits" description="Monitor client resource consumption and plan limits." />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          { title: "Total API Calls", value: "1,42,000", icon: Activity },
          { title: "Storage Used", value: "98 GB", icon: HardDrive },
          { title: "Active Users", value: "71", icon: Users },
          { title: "Total Uploads", value: "1,390", icon: UploadCloud },
        ].map((item) => (
          <Card key={item.title}>
            <CardContent className="flex items-center gap-3 p-5">
              <div className="rounded-lg bg-primary/10 p-3 text-primary">
                <item.icon className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">{item.title}</p>
                <p className="text-xl font-semibold">{item.value}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardContent className="space-y-4 p-5">
          <div>
            <h3 className="font-semibold">Client Resource Usage</h3>
            <p className="text-sm text-muted-foreground">Usage against assigned plan limits.</p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input className="pl-9" placeholder="Search client..." value={search} onChange={(e) => setSearch(e.target.value)} />
            </div>
            <select className="h-10 rounded-md border bg-background px-3 text-sm" value={filter} onChange={(e) => setFilter(e.target.value)}>
              <option value="all">All Clients</option>
              <option value="high">High Usage</option>
              <option value="normal">Normal Usage</option>
            </select>
          </div>

          <div className="space-y-4">
            {filtered.map((item) => (
              <div key={item.id} className="rounded-lg border p-4">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h4 className="font-semibold">{item.client}</h4>
                    <p className="text-xs text-muted-foreground">{item.code} · {item.plan} Plan</p>
                  </div>
                  <Badge variant="secondary">{item.plan}</Badge>
                </div>
                <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
                  <div><p className="mb-2 text-sm font-medium">API Calls</p><UsageBar value={item.api} limit={item.apiLimit} /></div>
                  <div><p className="mb-2 text-sm font-medium">Storage (GB)</p><UsageBar value={item.storage} limit={item.storageLimit} /></div>
                  <div><p className="mb-2 text-sm font-medium">Users</p><UsageBar value={item.users} limit={item.userLimit} /></div>
                  <div><p className="mb-2 text-sm font-medium">Uploads</p><UsageBar value={item.uploads} limit={item.uploadLimit} /></div>
                </div>
              </div>
            ))}
            {filtered.length === 0 && <p className="py-8 text-center text-sm text-muted-foreground">No clients found.</p>}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="flex gap-3 p-4">
          <AlertTriangle className="h-5 w-5 shrink-0 text-amber-500" />
          <div>
            <p className="font-medium text-sm">Usage Alert</p>
            <p className="text-sm text-muted-foreground">XYZ Solutions is approaching its storage and API usage limits. Consider reviewing its subscription plan.</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
