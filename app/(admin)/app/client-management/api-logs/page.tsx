
"use client";

import { useState } from "react";
import { Search, Activity, CheckCircle, XCircle, Clock, RefreshCcw } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const logs = [
  { id: 1, client: "ABC Technologies", key: "sk_live_****8f21", method: "GET", endpoint: "/api/v1/voters", status: 200, time: "120 ms", ip: "103.25.10.12", date: "2026-12-19 10:30:15" },
  { id: 2, client: "XYZ Solutions", key: "sk_live_****2a19", method: "POST", endpoint: "/api/v1/upload", status: 201, time: "340 ms", ip: "103.25.10.18", date: "2026-12-19 10:28:10" },
  { id: 3, client: "ABC Technologies", key: "sk_live_****8f21", method: "GET", endpoint: "/api/v1/booths", status: 401, time: "45 ms", ip: "103.25.10.12", date: "2026-12-19 10:25:30" },
  { id: 4, client: "Digital India Pvt Ltd", key: "sk_live_****9b20", method: "DELETE", endpoint: "/api/v1/users/25", status: 500, time: "890 ms", ip: "103.25.10.25", date: "2026-12-19 10:20:00" },
  { id: 5, client: "XYZ Solutions", key: "sk_live_****2a19", method: "GET", endpoint: "/api/v1/dashboard", status: 200, time: "95 ms", ip: "103.25.10.18", date: "2026-12-19 10:15:00" },
];

export default function ApiAccessLogsPage() {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");

  const filtered = logs.filter((log) => {
    const matches = `${log.client} ${log.endpoint} ${log.ip}`.toLowerCase().includes(search.toLowerCase());
    return matches && (status === "all" || String(log.status) === status);
  });

  return (
    <div className="space-y-6">
      <PageHeader title="API Access Logs" description="Track API requests, responses and access activity." />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          { label: "Total Requests", value: "1,25,480", icon: Activity },
          { label: "Successful", value: "1,22,840", icon: CheckCircle },
          { label: "Failed Requests", value: "2,640", icon: XCircle },
          { label: "Avg. Response", value: "145 ms", icon: Clock },
        ].map((item) => (
          <Card key={item.label}><CardContent className="flex items-center gap-3 p-5">
            <div className="rounded-lg bg-primary/10 p-3 text-primary"><item.icon className="h-5 w-5" /></div>
            <div><p className="text-sm text-muted-foreground">{item.label}</p><p className="text-xl font-semibold">{item.value}</p></div>
          </CardContent></Card>
        ))}
      </div>

      <Card>
        <CardContent className="space-y-4 p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div><h3 className="font-semibold">Request History</h3><p className="text-sm text-muted-foreground">Sample API request records.</p></div>
            <Button variant="outline" size="sm" onClick={() => { setSearch(""); setStatus("all"); }}><RefreshCcw className="h-4 w-4" /> Reset Filters</Button>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Input placeholder="Search client, endpoint or IP..." value={search} onChange={(e) => setSearch(e.target.value)} />
            <select className="h-10 rounded-md border bg-background px-3 text-sm" value={status} onChange={(e) => setStatus(e.target.value)}>
              <option value="all">All Status</option><option value="200">200 Success</option><option value="201">201 Created</option><option value="401">401 Unauthorized</option><option value="500">500 Server Error</option>
            </select>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-sm">
              <thead><tr className="border-b text-left text-muted-foreground">
                {["Client", "Method", "Endpoint", "Status", "Response", "IP Address", "Date & Time"].map((x) => <th key={x} className="p-3">{x}</th>)}
              </tr></thead>
              <tbody>
                {filtered.map((log) => (
                  <tr key={log.id} className="border-b last:border-0">
                    <td className="p-3"><p className="font-medium">{log.client}</p><p className="text-xs text-muted-foreground">{log.key}</p></td>
                    <td className="p-3"><Badge variant="secondary">{log.method}</Badge></td>
                    <td className="p-3 font-mono text-xs">{log.endpoint}</td>
                    <td className="p-3"><Badge variant={log.status >= 400 ? "destructive" : "success"}>{log.status}</Badge></td>
                    <td className="p-3">{log.time}</td><td className="p-3">{log.ip}</td><td className="p-3 whitespace-nowrap">{log.date}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {filtered.length === 0 && <p className="py-8 text-center text-sm text-muted-foreground">No logs found.</p>}
          </div>
          <p className="text-xs text-muted-foreground">Showing {filtered.length} demo records.</p>
        </CardContent>
      </Card>
    </div>
  );
}
