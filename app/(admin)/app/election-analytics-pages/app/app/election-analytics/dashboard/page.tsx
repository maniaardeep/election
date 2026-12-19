"use client";

import { useState } from "react";
import { Activity, BarChart3, Download, MapPin, Users } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

const stats = [["Total Voters", "2,48,560", "+4.8%"], ["Total Booths", "285", "+2"], ["Constituencies", "12", "0"], ["Survey Responses", "18,420", "+12.5%"]];
const boothData = [{ booth: "Booth 001", voters: "1,245", coverage: 82 }, { booth: "Booth 002", voters: "1,180", coverage: 74 }, { booth: "Booth 003", voters: "1,320", coverage: 91 }, { booth: "Booth 004", voters: "1,095", coverage: 63 }];
export default function ElectionAnalyticsDashboardPage() {
  const [period, setPeriod] = useState("This Month");
  return <div className="space-y-6">
    <PageHeader title="Election Dashboard" description="Overview of election data, booth coverage and survey activity." actions={<Button variant="outline" onClick={() => window.print()}><Download className="mr-2 h-4 w-4" /> Export Report</Button>} />
    <div className="flex justify-end"><select className="h-10 rounded-md border bg-background px-3 text-sm" value={period} onChange={e => setPeriod(e.target.value)}><option>This Month</option><option>Last 3 Months</option><option>This Year</option></select></div>
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{stats.map(([label,value,change],i) => <Card key={label}><CardContent className="p-5"><div className="flex items-center justify-between"><p className="text-sm text-muted-foreground">{label}</p>{[Users,MapPin,BarChart3,Activity].map((I,j)=>i===j?<I key={j} className="h-5 w-5 text-muted-foreground"/>:null)}</div><p className="mt-3 text-2xl font-semibold">{value}</p><p className="mt-1 text-xs text-muted-foreground">{change} compared with previous period</p></CardContent></Card>)}</div>
    <div className="grid gap-4 xl:grid-cols-3"><Card className="xl:col-span-2"><CardContent className="p-5"><h2 className="font-semibold">Booth Coverage</h2><p className="mb-5 mt-1 text-sm text-muted-foreground">Sample coverage percentage by booth · {period}</p><div className="space-y-5">{boothData.map(b=><div key={b.booth}><div className="mb-2 flex justify-between text-sm"><span className="font-medium">{b.booth}</span><span className="text-muted-foreground">{b.coverage}%</span></div><div className="h-2 rounded-full bg-muted"><div className="h-2 rounded-full bg-primary" style={{width:`${b.coverage}%`}}/></div><p className="mt-1 text-xs text-muted-foreground">{b.voters} registered voters</p></div>)}</div></CardContent></Card><Card><CardContent className="p-5"><h2 className="font-semibold">Quick Insights</h2><div className="mt-4 space-y-4 text-sm"><div className="rounded-lg border p-3"><p className="font-medium">Voter Records</p><p className="mt-1 text-muted-foreground">Review recent imports and data quality.</p></div><div className="rounded-lg border p-3"><p className="font-medium">Booth Coverage</p><p className="mt-1 text-muted-foreground">Compare booth-level registration totals.</p></div><div className="rounded-lg border p-3"><p className="font-medium">Survey Activity</p><p className="mt-1 text-muted-foreground">Track response counts and completion.</p></div></div></CardContent></Card></div>
    <p className="text-xs text-muted-foreground">Sample dashboard figures for UI preview only. Connect verified election data before operational use.</p>
  </div>;
}
