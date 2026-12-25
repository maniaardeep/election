"use client";

import { useCallback, useEffect, useState } from "react";
import { PageHeader } from "@/components/layout/page-header";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";

const API_URL = (process.env.NEXT_PUBLIC_PHP_API_URL || "").replace(/\/+$/, "");

type Log = {
  id: number;
  event: string;
  detail: string | null;
  app_version: string | null;
  created_at: string;
  user_id: number;
  name: string | null;
  mobile: string | null;
  app_name: string | null;
};

export default function ActivityLogsPage() {
  const [logs, setLogs] = useState<Log[]>([]);
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try {
      const res = await fetch(`${API_URL}/api/applications/activity-logs.php`, {
        credentials: "include",
        cache: "no-store",
      });
      const json = await res.json();
      if (!res.ok || !json.success) throw new Error(json.message || "Unable to load logs.");
      setLogs(json.data || []);
      setError("");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unable to load logs.");
    }
  }, []);

  useEffect(() => {
    load();
    const timer = window.setInterval(load, 30000);
    return () => window.clearInterval(timer);
  }, [load]);

  const filtered = logs.filter((l) =>
    `${l.name} ${l.mobile} ${l.app_name} ${l.event} ${l.detail}`.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <PageHeader title="Activity Logs" description="Live app user tracking (har 30 second mein refresh)." />
      <Card>
        <CardContent className="space-y-4 p-5">
          <Input placeholder="Search name, mobile, app or event..." value={search} onChange={(e) => setSearch(e.target.value)} />
          {error && <p className="text-sm text-rose-600">{error}</p>}
          {filtered.map((l) => (
            <div key={l.id} className="flex flex-wrap items-start justify-between gap-2 border-b py-3 last:border-0">
              <div>
                <div className="flex items-center gap-2">
                  <p className="font-semibold">{l.name || `User #${l.user_id}`}</p>
                  <Badge variant="secondary">{l.event}</Badge>
                </div>
                <p className="text-sm text-muted-foreground">
                  {[l.mobile, l.app_name, l.app_version && `v${l.app_version}`, l.detail].filter(Boolean).join(" · ")}
                </p>
              </div>
              <p className="text-xs text-muted-foreground">{l.created_at}</p>
            </div>
          ))}
          {!error && filtered.length === 0 && <p className="py-8 text-center text-sm text-muted-foreground">No activities found.</p>}
        </CardContent>
      </Card>
    </div>
  );
}
