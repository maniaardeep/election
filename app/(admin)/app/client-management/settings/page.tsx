
"use client";

import { useState } from "react";
import { Building2, Bell, ShieldCheck, Save, Globe, Mail, Phone, MapPin } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";

export default function ClientSettingsPage() {
  const [activeTab, setActiveTab] = useState("profile");
  const [saved, setSaved] = useState(false);

  const [form, setForm] = useState({
    company: "ABC Technologies Pvt. Ltd.",
    code: "CL-1001",
    contact: "Rahul Sharma",
    email: "admin@abctechnologies.com",
    phone: "+91 98765 43210",
    website: "https://abctechnologies.com",
    address: "Andheri East, Mumbai, Maharashtra",
    timezone: "Asia/Kolkata",
    language: "English",
    emailAlerts: true,
    usageAlerts: true,
    securityAlerts: true,
    twoFactor: true,
    ipRestriction: false,
    status: true,
  });

  const update = (key: string, value: string | boolean) => {
    setForm((previous) => ({ ...previous, [key]: value }));
    setSaved(false);
  };

  const tabs = [
    { id: "profile", label: "Company Profile", icon: Building2 },
    { id: "notifications", label: "Notifications", icon: Bell },
    { id: "security", label: "Security", icon: ShieldCheck },
  ];

  const saveSettings = () => {
    setSaved(true);
  };

  return (
    <div className="space-y-6">
      <PageHeader title="Client Settings" description="Manage client profile, notifications and security preferences." />

      <Card>
        <CardContent className="flex flex-wrap items-center justify-between gap-4 p-5">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary"><Building2 className="h-6 w-6" /></div>
            <div><h3 className="font-semibold">{form.company}</h3><p className="text-sm text-muted-foreground">{form.code} · Enterprise Plan</p></div>
          </div>
          <Badge variant={form.status ? "success" : "destructive"}>{form.status ? "Active Client" : "Inactive Client"}</Badge>
        </CardContent>
      </Card>

      <div className="grid gap-6 lg:grid-cols-[220px_1fr]">
        <Card className="h-fit">
          <CardContent className="space-y-1 p-2">
            {tabs.map((tab) => (
              <button key={tab.id} onClick={() => setActiveTab(tab.id)} className={`flex w-full items-center gap-3 rounded-lg px-3 py-3 text-left text-sm font-medium transition ${activeTab === tab.id ? "bg-primary text-primary-foreground" : "hover:bg-muted"}`}>
                <tab.icon className="h-4 w-4" />{tab.label}
              </button>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardContent className="space-y-5 p-5">
            {activeTab === "profile" && (
              <>
                <div><h3 className="font-semibold">Company Profile</h3><p className="text-sm text-muted-foreground">Basic client account information.</p></div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2"><label className="text-sm font-medium">Company Name</label><Input value={form.company} onChange={(e) => update("company", e.target.value)} /></div>
                  <div className="space-y-2"><label className="text-sm font-medium">Client Code</label><Input value={form.code} disabled /></div>
                  <div className="space-y-2"><label className="text-sm font-medium">Contact Person</label><Input value={form.contact} onChange={(e) => update("contact", e.target.value)} /></div>
                  <div className="space-y-2"><label className="text-sm font-medium">Email Address</label><Input type="email" value={form.email} onChange={(e) => update("email", e.target.value)} /></div>
                  <div className="space-y-2"><label className="text-sm font-medium">Phone Number</label><Input value={form.phone} onChange={(e) => update("phone", e.target.value)} /></div>
                  <div className="space-y-2"><label className="text-sm font-medium">Website</label><Input value={form.website} onChange={(e) => update("website", e.target.value)} /></div>
                  <div className="space-y-2 sm:col-span-2"><label className="text-sm font-medium">Address</label><Input value={form.address} onChange={(e) => update("address", e.target.value)} /></div>
                  <div className="space-y-2"><label className="text-sm font-medium">Timezone</label><select className="h-10 w-full rounded-md border bg-background px-3 text-sm" value={form.timezone} onChange={(e) => update("timezone", e.target.value)}><option value="Asia/Kolkata">Asia/Kolkata (IST)</option><option value="UTC">UTC</option><option value="Asia/Dubai">Asia/Dubai</option></select></div>
                  <div className="space-y-2"><label className="text-sm font-medium">Language</label><select className="h-10 w-full rounded-md border bg-background px-3 text-sm" value={form.language} onChange={(e) => update("language", e.target.value)}><option>English</option><option>Hindi</option><option>Marathi</option></select></div>
                </div>
              </>
            )}

            {activeTab === "notifications" && (
              <>
                <div><h3 className="font-semibold">Notification Preferences</h3><p className="text-sm text-muted-foreground">Choose which alerts the client should receive.</p></div>
                {[
                  { key: "emailAlerts", label: "Email Notifications", description: "Receive important account updates through email." },
                  { key: "usageAlerts", label: "Usage Limit Alerts", description: "Notify when API or storage usage reaches its limit." },
                  { key: "securityAlerts", label: "Security Alerts", description: "Notify about login and security-related events." },
                ].map((item) => (
                  <div key={item.key} className="flex items-center justify-between gap-4 rounded-lg border p-4">
                    <div><p className="text-sm font-medium">{item.label}</p><p className="text-xs text-muted-foreground">{item.description}</p></div>
                    <input type="checkbox" className="h-4 w-4 accent-primary" checked={form[item.key as "emailAlerts" | "usageAlerts" | "securityAlerts"]} onChange={(e) => update(item.key, e.target.checked)} />
                  </div>
                ))}
              </>
            )}

            {activeTab === "security" && (
              <>
                <div><h3 className="font-semibold">Security Settings</h3><p className="text-sm text-muted-foreground">Manage client account security options.</p></div>
                {[
                  { key: "twoFactor", label: "Two-Factor Authentication", description: "Require an additional verification step during login." },
                  { key: "ipRestriction", label: "IP Address Restriction", description: "Allow access only from approved IP addresses." },
                  { key: "status", label: "Client Account Active", description: "Enable or disable client account access." },
                ].map((item) => (
                  <div key={item.key} className="flex items-center justify-between gap-4 rounded-lg border p-4">
                    <div><p className="text-sm font-medium">{item.label}</p><p className="text-xs text-muted-foreground">{item.description}</p></div>
                    <input type="checkbox" className="h-4 w-4 accent-primary" checked={form[item.key as "twoFactor" | "ipRestriction" | "status"]} onChange={(e) => update(item.key, e.target.checked)} />
                  </div>
                ))}
              </>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 border-t pt-4">
              <p className="text-sm text-muted-foreground">{saved ? "Demo settings updated locally." : "Changes are not saved to the server."}</p>
              <Button onClick={saveSettings}><Save className="h-4 w-4" /> Save Changes</Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
