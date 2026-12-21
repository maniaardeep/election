
"use client";

import { useMemo, useRef, useState } from "react";
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  RefreshCw,
  LayoutGrid,
  CheckCircle2,
  XCircle,
  Bell,
  Smartphone,
  UploadCloud,
  Building2,
  Package,
  Send,
  X,
  Download,
  MoreHorizontal,
  Settings2,
  FileArchive,
  ShieldCheck,
  Clock3,
  ChevronDown,
  MonitorSmartphone,
  History,
  Radio,
  ExternalLink,
  AppWindow,
  Layers,
  HardDrive,
  CalendarDays,
  CircleAlert,
  Filter,
  ArrowUpRight,
  Sparkles,
} from "lucide-react";

import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

interface Application {
  id: number;
  clientName: string;
  appName: string;
  launcherName: string;
  packageName: string;
  version: string;
  platform: string;
  apkName: string;
  apkSize: string;
  status: number;
  description: string;
  updatedAt: string;
  color: string;
}

const initialApplications: Application[] = [
  {
    id: 1,
    clientName: "SMITI Technologies",
    appName: "SMITI Software",
    launcherName: "SMITI",
    packageName: "com.smiti.software",
    version: "1.2.0",
    platform: "Android",
    apkName: "smiti-v1.2.0.apk",
    apkSize: "24.5 MB",
    status: 1,
    description: "Main application management system",
    updatedAt: "21 Dec 2026",
    color: "indigo",
  },
  {
    id: 2,
    clientName: "Device Solutions",
    appName: "Device Management",
    launcherName: "Device Manager",
    packageName: "com.device.manager",
    version: "2.1.0",
    platform: "Android",
    apkName: "device-manager.apk",
    apkSize: "32.8 MB",
    status: 1,
    description: "Mobile device and user management",
    updatedAt: "18 Dec 2026",
    color: "blue",
  },
  {
    id: 3,
    clientName: "Data Systems",
    appName: "Data Management",
    launcherName: "Data App",
    packageName: "com.data.management",
    version: "1.0.0",
    platform: "Android",
    apkName: "",
    apkSize: "",
    status: 0,
    description: "Client data and upload management",
    updatedAt: "15 Dec 2026",
    color: "emerald",
  },
];

const emptyForm = {
  clientName: "",
  appName: "",
  launcherName: "",
  packageName: "",
  version: "1.0.0",
  platform: "Android",
  apkName: "",
  apkSize: "",
  status: 1,
  description: "",
  color: "indigo",
};

const colorStyles: Record<string, string> = {
  indigo: "bg-indigo-100 text-indigo-700",
  blue: "bg-blue-100 text-blue-700",
  emerald: "bg-emerald-100 text-emerald-700",
  violet: "bg-violet-100 text-violet-700",
  orange: "bg-orange-100 text-orange-700",
};

export default function ApplicationMasterPage() {
  const [applications, setApplications] =
    useState<Application[]>(initialApplications);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [viewMode, setViewMode] = useState<"grid" | "list">("list");

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState(emptyForm);

  const [notificationApp, setNotificationApp] =
    useState<Application | null>(null);

  const [notification, setNotification] = useState({
    title: "",
    message: "",
    audience: "All Users",
    priority: "Normal",
    schedule: "Immediately",
  });

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [showMenu, setShowMenu] = useState<number | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const filteredApplications = useMemo(() => {
    const query = search.toLowerCase().trim();

    return applications.filter((app) => {
      const matchesSearch = [
        app.clientName,
        app.appName,
        app.launcherName,
        app.packageName,
        app.version,
      ]
        .join(" ")
        .toLowerCase()
        .includes(query);

      const matchesStatus =
        statusFilter === "all" ||
        (statusFilter === "active" && app.status === 1) ||
        (statusFilter === "inactive" && app.status === 0);

      return matchesSearch && matchesStatus;
    });
  }, [applications, search, statusFilter]);

  const total = applications.length;
  const active = applications.filter((a) => a.status === 1).length;
  const inactive = total - active;
  const uploaded = applications.filter((a) => a.apkName).length;

  const resetForm = () => {
    setForm(emptyForm);
    setSelectedFile(null);
    setEditingId(null);
    setShowForm(false);

    if (fileRef.current) {
      fileRef.current.value = "";
    }
  };

  const handleEdit = (app: Application) => {
    setForm({
      clientName: app.clientName,
      appName: app.appName,
      launcherName: app.launcherName,
      packageName: app.packageName,
      version: app.version,
      platform: app.platform,
      apkName: app.apkName,
      apkSize: app.apkSize,
      status: app.status,
      description: app.description,
      color: app.color,
    });

    setSelectedFile(null);
    setEditingId(app.id);
    setShowForm(true);
    setShowMenu(null);
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const updatedForm = {
      ...form,
      apkName: selectedFile?.name || form.apkName,
      apkSize: selectedFile
        ? `${(selectedFile.size / 1024 / 1024).toFixed(2)} MB`
        : form.apkSize,
    };

    if (editingId !== null) {
      setApplications((prev) =>
        prev.map((app) =>
          app.id === editingId ? { ...app, ...updatedForm } : app
        )
      );
    } else {
      setApplications((prev) => [
        ...prev,
        {
          id: Date.now(),
          ...updatedForm,
          updatedAt: "Today",
        },
      ]);
    }

    resetForm();
  };

  const handleDelete = (id: number) => {
    setShowMenu(null);

    if (!window.confirm("Are you sure you want to delete this application?")) {
      return;
    }

    setApplications((prev) => prev.filter((app) => app.id !== id));
  };

  const toggleStatus = (id: number) => {
    setApplications((prev) =>
      prev.map((app) =>
        app.id === id
          ? { ...app, status: app.status === 1 ? 0 : 1 }
          : app
      )
    );
  };

  const openNotification = (app: Application) => {
    setNotificationApp(app);
    setShowMenu(null);
    setNotification({
      title: "",
      message: "",
      audience: "All Users",
      priority: "Normal",
      schedule: "Immediately",
    });
  };

  const handleNotificationSubmit = (
    e: React.FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();

    // Connect Firebase Cloud Messaging or your notification API here.
    alert(
      "Notification form is ready. Connect FCM/API to send this notification."
    );

    setNotificationApp(null);
  };

  const handleFileChange = (file?: File) => {
    if (!file) return;

    if (!file.name.toLowerCase().endsWith(".apk")) {
      alert("Please select a valid APK file.");
      return;
    }

    setSelectedFile(file);
  };

  return (
    <div className="min-h-screen space-y-6 pb-10">

      {/* HEADER */}
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2 text-xs text-muted-foreground">
            <span>Dashboard</span>
            <span>/</span>
            <span>Application Management</span>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden rounded-xl bg-indigo-600 p-3 text-white shadow-lg shadow-indigo-600/20 sm:block">
              <AppWindow className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight">
                Application Management
              </h1>
              <p className="mt-1 text-sm text-muted-foreground">
                Manage clients, applications, APK releases and notifications.
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button variant="outline" onClick={() => {
            setSearch("");
            setStatusFilter("all");
          }}>
            <RefreshCw className="mr-2 h-4 w-4" />
            Reset
          </Button>

          <Button
            onClick={() => {
              resetForm();
              setShowForm(true);
            }}
            className="bg-indigo-600 text-white hover:bg-indigo-700"
          >
            <Plus className="mr-2 h-4 w-4" />
            Add Application
          </Button>
        </div>
      </div>

      {/* WELCOME / OVERVIEW BANNER */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-slate-950 via-indigo-950 to-indigo-800 p-6 text-white shadow-lg">
        <div className="relative z-10 flex flex-col justify-between gap-5 md:flex-row md:items-center">
          <div>
            <div className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-indigo-200">
              <Sparkles className="h-4 w-4" />
              Application Control Center
            </div>

            <h2 className="text-xl font-bold sm:text-2xl">
              Manage your mobile applications
            </h2>

            <p className="mt-2 max-w-xl text-sm text-indigo-100/80">
              Monitor application status, manage APK builds and communicate
              with your application users from one place.
            </p>
          </div>

          <div className="flex items-center gap-3 rounded-xl border border-white/15 bg-white/10 p-4 backdrop-blur-sm">
            <div className="rounded-lg bg-emerald-400/15 p-2.5 text-emerald-300">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <div>
              <p className="text-sm font-semibold">System Overview</p>
              <p className="mt-1 text-xs text-indigo-100/70">
                {active} active applications
              </p>
            </div>
            <ArrowUpRight className="ml-3 h-5 w-5 text-indigo-200" />
          </div>
        </div>

        <div className="pointer-events-none absolute -right-12 -top-24 h-72 w-72 rounded-full border border-white/10" />
        <div className="pointer-events-none absolute -right-4 -top-16 h-52 w-52 rounded-full border border-white/10" />
      </div>

      {/* STATISTICS */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Applications"
          value={total}
          description="Registered applications"
          icon={<Smartphone className="h-5 w-5" />}
          iconClass="bg-indigo-50 text-indigo-600"
        />

        <StatCard
          title="Active Applications"
          value={active}
          description="Currently operational"
          icon={<CheckCircle2 className="h-5 w-5" />}
          iconClass="bg-emerald-50 text-emerald-600"
        />

        <StatCard
          title="Inactive Applications"
          value={inactive}
          description="Currently disabled"
          icon={<XCircle className="h-5 w-5" />}
          iconClass="bg-rose-50 text-rose-600"
        />

        <StatCard
          title="APK Uploaded"
          value={uploaded}
          description="Available APK records"
          icon={<Package className="h-5 w-5" />}
          iconClass="bg-violet-50 text-violet-600"
        />
      </div>

      {/* APPLICATION SECTION */}
      <Card className="overflow-visible border-border/70 shadow-sm">
        <div className="space-y-4 border-b p-5">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-lg font-bold">Application Directory</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Browse and manage all registered applications.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <div className="flex rounded-lg border bg-muted/30 p-1">
                <button
                  type="button"
                  onClick={() => setViewMode("grid")}
                  className={`rounded-md p-2 ${
                    viewMode === "grid"
                      ? "bg-background text-primary shadow-sm"
                      : "text-muted-foreground"
                  }`}
                  title="Grid view"
                >
                  <LayoutGrid className="h-4 w-4" />
                </button>

                <button
                  type="button"
                  onClick={() => setViewMode("list")}
                  className={`rounded-md p-2 ${
                    viewMode === "list"
                      ? "bg-background text-primary shadow-sm"
                      : "text-muted-foreground"
                  }`}
                  title="List view"
                >
                  <Layers className="h-4 w-4" />
                </button>
              </div>

              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setSearch("");
                  setStatusFilter("all");
                }}
              >
                <RefreshCw className="mr-2 h-4 w-4" />
                Clear
              </Button>
            </div>
          </div>

          <div className="flex flex-col gap-3 md:flex-row">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search app, client, launcher or package name..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="h-10 pl-9"
              />
            </div>

            <div className="relative md:w-48">
              <Filter className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="h-10 w-full appearance-none rounded-md border border-input bg-background pl-9 pr-8 text-sm"
              >
                <option value="all">All Applications</option>
                <option value="active">Active Only</option>
                <option value="inactive">Inactive Only</option>
              </select>
              <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            </div>
          </div>
        </div>

        {/* GRID VIEW */}
        {viewMode === "grid" && (
          <div className="grid gap-4 p-5 md:grid-cols-2 xl:grid-cols-3">
            {filteredApplications.map((app) => (
              <div
                key={app.id}
                className="group relative rounded-xl border border-border/80 bg-background transition-all duration-200 hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-lg hover:shadow-indigo-950/5"
              >
                <div className="flex items-start justify-between p-4">
                  <div className="flex min-w-0 items-center gap-3">
                    <div
                      className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${
                        colorStyles[app.color] || colorStyles.indigo
                      }`}
                    >
                      <Smartphone className="h-6 w-6" />
                    </div>

                    <div className="min-w-0">
                      <h3 className="truncate font-bold">{app.appName}</h3>
                      <p className="mt-1 truncate text-xs text-muted-foreground">
                        {app.clientName}
                      </p>
                    </div>
                  </div>

                  <div className="relative">
                    <button
                      type="button"
                      onClick={() =>
                        setShowMenu(showMenu === app.id ? null : app.id)
                      }
                      className="rounded-lg p-2 text-muted-foreground hover:bg-muted hover:text-foreground"
                    >
                      <MoreHorizontal className="h-5 w-5" />
                    </button>

                    {showMenu === app.id && (
                      <div className="absolute right-0 top-9 z-30 w-48 rounded-lg border bg-background p-1 shadow-xl">
                        <MenuItem
                          icon={<Pencil />}
                          label="Edit Application"
                          onClick={() => handleEdit(app)}
                        />
                        <MenuItem
                          icon={<Bell />}
                          label="Send Notification"
                          onClick={() => openNotification(app)}
                        />
                        <MenuItem
                          icon={<History />}
                          label="Version History"
                          onClick={() => {
                            setShowMenu(null);
                            alert("Version history UI can be added here.");
                          }}
                        />
                        <div className="my-1 border-t" />
                        <MenuItem
                          danger
                          icon={<Trash2 />}
                          label="Delete Application"
                          onClick={() => handleDelete(app.id)}
                        />
                      </div>
                    )}
                  </div>
                </div>

                <div className="space-y-3 px-4 pb-4">
                  <div className="flex items-center justify-between">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${
                        app.status === 1
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-rose-50 text-rose-700"
                      }`}
                    >
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${
                          app.status === 1 ? "bg-emerald-500" : "bg-rose-500"
                        }`}
                      />
                      {app.status === 1 ? "Active" : "Inactive"}
                    </span>

                    <span className="text-xs text-muted-foreground">
                      {app.platform}
                    </span>
                  </div>

                  <div className="rounded-lg bg-muted/30 p-3">
                    <InfoRow label="Launcher Name" value={app.launcherName} />
                    <InfoRow label="App Version" value={`v${app.version}`} />
                    <InfoRow
                      label="Package Name"
                      value={app.packageName}
                      truncate
                    />
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <div className="flex min-w-0 items-center gap-2">
                      <div className="rounded-lg bg-violet-50 p-2 text-violet-600">
                        <FileArchive className="h-4 w-4" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-semibold">
                          {app.apkName ? "APK Available" : "No APK uploaded"}
                        </p>
                        <p className="max-w-[150px] truncate text-[11px] text-muted-foreground">
                          {app.apkName || "Upload build"}
                        </p>
                      </div>
                    </div>

                    {app.apkName ? (
                      <span className="text-xs text-muted-foreground">
                        {app.apkSize}
                      </span>
                    ) : (
                      <span className="text-xs text-amber-600">
                        Pending
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-2 border-t pt-3">
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex-1"
                      onClick={() => handleEdit(app)}
                    >
                      <Pencil className="mr-2 h-3.5 w-3.5" />
                      Edit
                    </Button>

                    <Button
                      size="sm"
                      className="flex-1 bg-indigo-600 text-white hover:bg-indigo-700"
                      onClick={() => openNotification(app)}
                    >
                      <Bell className="mr-2 h-3.5 w-3.5" />
                      Notify
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* LIST VIEW */}
        {viewMode === "list" && (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-sm">
              <thead className="bg-muted/30">
                <tr className="border-b text-left text-muted-foreground">
                  <th className="px-5 py-3 font-medium">Application</th>
                  <th className="px-5 py-3 font-medium">Client</th>
                  <th className="px-5 py-3 font-medium">Launcher</th>
                  <th className="px-5 py-3 font-medium">Version</th>
                  <th className="px-5 py-3 font-medium">APK</th>
                  <th className="px-5 py-3 font-medium">Status</th>
                  <th className="px-5 py-3 text-center font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredApplications.map((app) => (
                  <tr key={app.id} className="border-b last:border-0 hover:bg-muted/20">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className={`rounded-lg p-2 ${colorStyles[app.color] || colorStyles.indigo}`}>
                          <Smartphone className="h-5 w-5" />
                        </div>
                        <div>
                          <p className="font-semibold">{app.appName}</p>
                          <p className="text-xs text-muted-foreground">{app.packageName}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4">{app.clientName}</td>
                    <td className="px-5 py-4">{app.launcherName}</td>
                    <td className="px-5 py-4">v{app.version}</td>
                    <td className="px-5 py-4">
                      {app.apkName ? (
                        <span className="text-xs font-medium text-emerald-600">
                          <CheckCircle2 className="mr-1 inline h-4 w-4" />
                          Uploaded
                        </span>
                      ) : (
                        <span className="text-xs text-muted-foreground">Not uploaded</span>
                      )}
                    </td>
                    <td className="px-5 py-4">
                      <button
                        type="button"
                        onClick={() => toggleStatus(app.id)}
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          app.status === 1
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-rose-50 text-rose-700"
                        }`}
                      >
                        {app.status === 1 ? "Active" : "Inactive"}
                      </button>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex justify-center gap-1">
                        <Button size="icon" variant="ghost" onClick={() => openNotification(app)}>
                          <Bell className="h-4 w-4 text-indigo-600" />
                        </Button>
                        <Button size="icon" variant="ghost" onClick={() => handleEdit(app)}>
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button size="icon" variant="ghost" onClick={() => handleDelete(app.id)}>
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {filteredApplications.length === 0 && (
          <div className="px-5 py-16 text-center">
            <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-muted">
              <Search className="h-6 w-6 text-muted-foreground" />
            </div>
            <h3 className="font-semibold">No applications found</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Try another search term or clear your filters.
            </p>
            <Button
              variant="outline"
              size="sm"
              className="mt-4"
              onClick={() => {
                setSearch("");
                setStatusFilter("all");
              }}
            >
              Clear Filters
            </Button>
          </div>
        )}

        <div className="flex flex-wrap justify-between gap-2 border-t bg-muted/10 px-5 py-3 text-xs text-muted-foreground">
          <span>Showing {filteredApplications.length} of {total} applications</span>
          <span>Application Management</span>
        </div>
      </Card>

      {/* ADD / EDIT APPLICATION MODAL */}
      {showForm && (
        <Modal onClose={resetForm} wide>
          <div className="flex items-center justify-between border-b px-6 py-5">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-indigo-50 p-3 text-indigo-600">
                <Smartphone className="h-6 w-6" />
              </div>
              <div>
                <h2 className="text-lg font-bold">
                  {editingId !== null ? "Edit Application" : "New Application"}
                </h2>
                <p className="mt-1 text-xs text-muted-foreground">
                  Configure client, app details and APK build.
                </p>
              </div>
            </div>
            <Button variant="ghost" size="icon" onClick={resetForm}>
              <X className="h-5 w-5" />
            </Button>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="max-h-[70vh] space-y-7 overflow-y-auto p-6">
              <FormSection
                icon={<Building2 />}
                title="Client Information"
                description="Identify the client associated with this application."
              >
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="Client Name" required>
                    <Input
                      required
                      placeholder="Enter client name"
                      value={form.clientName}
                      onChange={(e) =>
                        setForm({ ...form, clientName: e.target.value })
                      }
                    />
                  </Field>
                  <Field label="Application Name" required>
                    <Input
                      required
                      placeholder="Enter app name"
                      value={form.appName}
                      onChange={(e) =>
                        setForm({ ...form, appName: e.target.value })
                      }
                    />
                  </Field>
                  <Field label="Launcher Name" required>
                    <Input
                      required
                      placeholder="Name displayed below app icon"
                      value={form.launcherName}
                      onChange={(e) =>
                        setForm({ ...form, launcherName: e.target.value })
                      }
                    />
                  </Field>
                  <Field label="Package Name" required>
                    <Input
                      required
                      placeholder="com.company.application"
                      value={form.packageName}
                      onChange={(e) =>
                        setForm({ ...form, packageName: e.target.value })
                      }
                    />
                  </Field>
                </div>
              </FormSection>

              <FormSection
                icon={<Settings2 />}
                title="Application Settings"
                description="Set application version, platform and availability."
              >
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  <Field label="Version" required>
                    <Input
                      required
                      placeholder="1.0.0"
                      value={form.version}
                      onChange={(e) =>
                        setForm({ ...form, version: e.target.value })
                      }
                    />
                  </Field>

                  <Field label="Platform">
                    <select
                      value={form.platform}
                      onChange={(e) =>
                        setForm({ ...form, platform: e.target.value })
                      }
                      className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
                    >
                      <option>Android</option>
                      <option>iOS</option>
                      <option>Both</option>
                    </select>
                  </Field>

                  <Field label="Status">
                    <select
                      value={form.status}
                      onChange={(e) =>
                        setForm({ ...form, status: Number(e.target.value) })
                      }
                      className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
                    >
                      <option value={1}>Active</option>
                      <option value={0}>Inactive</option>
                    </select>
                  </Field>

                  <div className="sm:col-span-2 lg:col-span-3">
                    <Field label="Description">
                      <Input
                        placeholder="Short description about this application"
                        value={form.description}
                        onChange={(e) =>
                          setForm({ ...form, description: e.target.value })
                        }
                      />
                    </Field>
                  </div>
                </div>
              </FormSection>

              <FormSection
                icon={<UploadCloud />}
                title="APK Build"
                description="Upload the latest Android application package."
              >
                <input
                  ref={fileRef}
                  type="file"
                  accept=".apk,application/vnd.android.package-archive"
                  className="hidden"
                  onChange={(e) => handleFileChange(e.target.files?.[0])}
                />

                <div
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault();
                    handleFileChange(e.dataTransfer.files?.[0]);
                  }}
                  className="rounded-xl border-2 border-dashed border-indigo-200 bg-indigo-50/40 p-7 text-center transition hover:border-indigo-400"
                >
                  <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-white text-indigo-600 shadow-sm">
                    <UploadCloud className="h-6 w-6" />
                  </div>

                  <p className="font-semibold">Upload APK File</p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Drag and drop your APK file here or browse from your device.
                  </p>

                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="mt-4 bg-background"
                    onClick={() => fileRef.current?.click()}
                  >
                    <UploadCloud className="mr-2 h-4 w-4" />
                    Browse APK
                  </Button>

                  <p className="mt-3 text-[11px] text-muted-foreground">
                    Supported file format: .apk
                  </p>
                </div>

                {(selectedFile || form.apkName) && (
                  <div className="mt-4 flex items-center justify-between gap-3 rounded-xl border bg-muted/20 p-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="rounded-lg bg-violet-100 p-2.5 text-violet-700">
                        <FileArchive className="h-5 w-5" />
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold">
                          {selectedFile?.name || form.apkName}
                        </p>
                        <p className="mt-1 text-xs text-muted-foreground">
                          {selectedFile
                            ? `${(selectedFile.size / 1024 / 1024).toFixed(2)} MB`
                            : form.apkSize || "Existing APK record"}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedFile(null);
                        setForm({ ...form, apkName: "", apkSize: "" });
                        if (fileRef.current) fileRef.current.value = "";
                      }}
                      className="rounded-lg p-2 text-muted-foreground hover:bg-rose-50 hover:text-rose-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                )}
              </FormSection>
            </div>

            <div className="flex justify-end gap-2 border-t bg-muted/10 px-6 py-4">
              <Button type="button" variant="outline" onClick={resetForm}>
                Cancel
              </Button>
              <Button
                type="submit"
                className="bg-indigo-600 text-white hover:bg-indigo-700"
              >
                {editingId !== null ? "Update Application" : "Create Application"}
              </Button>
            </div>
          </form>
        </Modal>
      )}

      {/* NOTIFICATION MODAL */}
      {notificationApp && (
        <Modal onClose={() => setNotificationApp(null)}>
          <div className="flex items-center justify-between border-b px-5 py-5">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-indigo-50 p-3 text-indigo-600">
                <Bell className="h-6 w-6" />
              </div>
              <div>
                <h2 className="font-bold">Send Notification</h2>
                <p className="mt-1 text-xs text-muted-foreground">
                  Compose a push notification for your users.
                </p>
              </div>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setNotificationApp(null)}
            >
              <X className="h-5 w-5" />
            </Button>
          </div>

          <form onSubmit={handleNotificationSubmit}>
            <div className="max-h-[70vh] space-y-5 overflow-y-auto p-5">
              <div className="rounded-xl border bg-muted/20 p-3">
                <div className="flex items-center gap-3">
                  <div className="rounded-lg bg-indigo-100 p-2 text-indigo-700">
                    <Smartphone className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold">
                      {notificationApp.appName}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {notificationApp.clientName}
                    </p>
                  </div>
                  <div className="ml-auto">
                    <span className="rounded-full bg-emerald-50 px-2 py-1 text-[10px] font-semibold text-emerald-700">
                      Target App
                    </span>
                  </div>
                </div>
              </div>

              <Field label="Notification Title" required>
                <Input
                  required
                  maxLength={100}
                  placeholder="Enter notification title"
                  value={notification.title}
                  onChange={(e) =>
                    setNotification({
                      ...notification,
                      title: e.target.value,
                    })
                  }
                />
              </Field>

              <Field label="Notification Message" required>
                <textarea
                  required
                  maxLength={500}
                  rows={4}
                  placeholder="Write your message..."
                  value={notification.message}
                  onChange={(e) =>
                    setNotification({
                      ...notification,
                      message: e.target.value,
                    })
                  }
                  className="w-full resize-y rounded-md border border-input bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-indigo-500"
                />
                <p className="text-right text-xs text-muted-foreground">
                  {notification.message.length}/500 characters
                </p>
              </Field>

              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Target Audience">
                  <select
                    value={notification.audience}
                    onChange={(e) =>
                      setNotification({
                        ...notification,
                        audience: e.target.value,
                      })
                    }
                    className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
                  >
                    <option>All Users</option>
                    <option>Active Users</option>
                    <option>Inactive Users</option>
                    <option>Selected Users</option>
                  </select>
                </Field>

                <Field label="Priority">
                  <select
                    value={notification.priority}
                    onChange={(e) =>
                      setNotification({
                        ...notification,
                        priority: e.target.value,
                      })
                    }
                    className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
                  >
                    <option>Normal</option>
                    <option>High</option>
                    <option>Urgent</option>
                  </select>
                </Field>

                <div className="sm:col-span-2">
                  <Field label="Delivery Schedule">
                    <select
                      value={notification.schedule}
                      onChange={(e) =>
                        setNotification({
                          ...notification,
                          schedule: e.target.value,
                        })
                      }
                      className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
                    >
                      <option>Immediately</option>
                      <option>Schedule for later</option>
                    </select>
                  </Field>
                </div>
              </div>

              {/* PREVIEW */}
              <div className="rounded-xl border bg-slate-50 p-4">
                <div className="mb-3 flex items-center justify-between">
                  <p className="text-xs font-bold uppercase tracking-wide text-slate-500">
                    Notification Preview
                  </p>
                  <span className="text-[10px] text-slate-400">
                    LIVE PREVIEW
                  </span>
                </div>

                <div className="rounded-xl border bg-white p-3 shadow-sm">
                  <div className="flex items-start gap-3">
                    <div className="rounded-lg bg-indigo-100 p-2 text-indigo-600">
                      <Bell className="h-5 w-5" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-bold">
                        {notification.title || "Notification title"}
                      </p>
                      <p className="mt-1 break-words text-xs leading-relaxed text-slate-600">
                        {notification.message ||
                          "Your notification message will appear here."}
                      </p>
                      <p className="mt-2 text-[10px] text-slate-400">
                        {notificationApp.appName} · Now
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2 border-t bg-muted/10 px-5 py-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => setNotificationApp(null)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                className="bg-indigo-600 text-white hover:bg-indigo-700"
              >
                <Send className="mr-2 h-4 w-4" />
                Send Notification
              </Button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}

/* REUSABLE COMPONENTS */

function StatCard({
  title,
  value,
  description,
  icon,
  iconClass,
}: {
  title: string;
  value: number;
  description: string;
  icon: React.ReactNode;
  iconClass: string;
}) {
  return (
    <Card className="border-border/70 shadow-sm transition hover:shadow-md">
      <CardContent className="flex items-center justify-between gap-3 p-5">
        <div>
          <p className="text-xs font-medium text-muted-foreground">{title}</p>
          <h3 className="mt-2 text-3xl font-bold tracking-tight">{value}</h3>
          <p className="mt-1 text-[11px] text-muted-foreground">{description}</p>
        </div>
        <div className={`rounded-xl p-3 ${iconClass}`}>{icon}</div>
      </CardContent>
    </Card>
  );
}

function InfoRow({
  label,
  value,
  truncate = false,
}: {
  label: string;
  value: string;
  truncate?: boolean;
}) {
  return (
    <div className="flex items-center justify-between gap-3 py-1.5 text-xs">
      <span className="shrink-0 text-muted-foreground">{label}</span>
      <span className={`text-right font-semibold ${truncate ? "max-w-[150px] truncate" : ""}`}>
        {value}
      </span>
    </div>
  );
}

function Field({
  label,
  required,
  children,
}: {
  label: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-2">
      <label className="text-xs font-semibold text-foreground">
        {label}
        {required && <span className="ml-1 text-rose-500">*</span>}
      </label>
      {children}
    </div>
  );
}

function FormSection({
  icon,
  title,
  description,
  children,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <section className="space-y-4">
      <div className="flex items-start gap-3 border-b pb-3">
        <div className="rounded-lg bg-indigo-50 p-2 text-indigo-600">
          {icon}
        </div>
        <div>
          <h3 className="text-sm font-bold">{title}</h3>
          <p className="mt-1 text-xs text-muted-foreground">{description}</p>
        </div>
      </div>
      {children}
    </section>
  );
}

function MenuItem({
  icon,
  label,
  onClick,
  danger = false,
}: {
  icon: React.ReactNode;
  label: string;
  onClick: () => void;
  danger?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex w-full items-center gap-2 rounded-md px-3 py-2 text-left text-xs font-medium transition hover:bg-muted ${
        danger ? "text-rose-600" : "text-foreground"
      }`}
    >
      <span className="h-4 w-4 [&_svg]:h-4 [&_svg]:w-4">{icon}</span>
      {label}
    </button>
  );
}

function Modal({
  children,
  onClose,
  wide = false,
}: {
  children: React.ReactNode;
  onClose: () => void;
  wide?: boolean;
}) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/60 p-3 backdrop-blur-sm sm:p-6"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        className={`my-auto w-full overflow-hidden rounded-2xl border bg-background shadow-2xl ${
          wide ? "max-w-3xl" : "max-w-xl"
        }`}
      >
        {children}
      </div>
    </div>
  );
}
