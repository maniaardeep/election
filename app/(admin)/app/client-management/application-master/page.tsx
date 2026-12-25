
"use client";

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";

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
  MoreHorizontal,
  Settings2,
  FileArchive,
  ShieldCheck,
  ChevronDown,
  History,
  AppWindow,
  Layers,
  Filter,
  ArrowUpRight,
  Sparkles,
  Download,
  Hammer,
  Clock3,
  ExternalLink,
  Loader2,
  Image as ImageIcon,
  AlertCircle,
  Check,
  HardDrive,
  Code2,
  FileCheck,
  RotateCcw,
  Info,
  Upload,
  Users,
  Save
} from "lucide-react";




import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";


/* =========================================================
   CONFIGURATION
========================================================= */

const BUILDER_API_URL = (
  process.env.NEXT_PUBLIC_BUILDER_API_URL ||
  "http://zenithtechnologyservices.com:9615"
).replace(/\/+$/, "");


const PHP_API_BASE = (
  process.env.NEXT_PUBLIC_PHP_API_URL ||
  "https://zenithtechnologyservices.com/smiti-software"
).replace(/\/+$/, "");
const APPLICATION_API_URL = `${PHP_API_BASE}/api/applications`;



const ALLOWED_APK_HOST = "zenithtechnologyservices.com";

const PACKAGE_REGEX =
  /^[a-zA-Z][a-zA-Z0-9_]*(\.[a-zA-Z][a-zA-Z0-9_]*)+$/;

const MAX_ICON_SIZE = 5 * 1024 * 1024;
const BUILD_TIMEOUT = 35 * 60 * 1000;

/* =========================================================
   TYPES
========================================================= */

interface CopyAPKResponse {
  success: boolean;
  message?: string;
  filename: string;
  apkUrl: string;
  error?: string;
  detail?: string;
}

interface APKRelease {
  id: string;
  buildId: string;
  filename: string;
  apkUrl: string;
  apkSize: number;
  version: string;
  createdAt: string;
}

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
  apkUrl: string;
  buildId: string;
  status: number;
  description: string;
  updatedAt: string;
  color: string;
  buildHistory: APKRelease[];
}

interface ApplicationForm {
  clientName: string;
  appName: string;
  launcherName: string;
  packageName: string;
  version: string;
  platform: string;
  status: number;
  description: string;
  color: string;
}

interface BuildResponse {
  success?: boolean;
  apkUrl?: string;
  error?: string;
  detail?: string;
  message?: string;
  buildId?: string;
  filename?: string;
  size?: number;
}

interface NotificationForm {
  title: string;
  message: string;
  audience: string;
  priority: string;
  schedule: string;
}

type BuildStatus = "idle" | "building" | "success" | "error";

/* API (PHP backend) shapes */

interface ApiEnvelope<T> {
  success: boolean;
  message?: string;
  data: T;
}

interface ApplicationRow {
  id: number | string;
  client_name: string | null;
  app_name: string | null;
  launcher_name: string | null;
  package_name: string | null;
  version: string | null;
  platform: string | null;
  status: number | string;
  description: string | null;
  color: string | null;
  apk_name: string | null;
  apk_size: number | string | null;
  apk_url: string | null;
  build_id: string | null;
  created_at: string | null;
  updated_at: string | null;
}

interface HistoryRow {
  id: number | string;
  application_id: number | string;
  build_id: string | null;
  filename: string;
  apk_url: string;
  apk_size: number | string | null;
  version: string | null;
  source: string | null;
  created_at: string | null;
}

interface UploadAPKResult {
  application_id: number;
  history_id: number;
  filename: string;
  apk_url: string;
  apk_size: number;
  version: string;
  build_id: string;
}

interface AppSettings {
  application_id: number;
  home: number;
  login: number;
  database_access: number;
  photo: number;
  search: number;
  report: number;
  geotag: number;
  ocr: number;
  sync: number;
  force_update: number;
  maintenance_mode: number;
  minimum_version: string | null;
  update_message: string | null;
  maintenance_message: string | null;
  refercode?: string | null;
}

interface ClientAppUser {
  user_name?: string | null;
  mobile?: string | null;
  account_status?: number | null;
  last_block_reason?: string | null;
  id: number;
  client_id: number;
  user_id: number;
  device_id: string | null;
  device_name: string | null;
  app_version: string | null;
  database_version: string | null;
  is_active: number;
  login_count: number;
  last_login_at: string | null;
  last_seen_at: string | null;
}

interface ClientUsersResult {
  items: ClientAppUser[];
  pagination: { page: number; limit: number; total: number; total_pages: number };
}

const defaultAppSettings: AppSettings = {
  application_id: 0, home: 1, login: 1, database_access: 1, photo: 1,
  search: 1, report: 1, geotag: 1, ocr: 1, sync: 1, force_update: 0,
  maintenance_mode: 0, minimum_version: "", update_message: "", maintenance_message: ""
};

/* =========================================================
   INITIAL DATA
========================================================= */

const emptyForm: ApplicationForm = {
  clientName: "",
  appName: "",
  launcherName: "",
  packageName: "",
  version: "1.0.0",
  platform: "Android",
  status: 1,
  description: "",
  color: "indigo",
};

const emptyNotification: NotificationForm = {
  title: "",
  message: "",
  audience: "All Users",
  priority: "Normal",
  schedule: "Immediately",
};

const colorStyles: Record<string, string> = {
  indigo: "bg-indigo-100 text-indigo-700",
  blue: "bg-blue-100 text-blue-700",
  emerald: "bg-emerald-100 text-emerald-700",
  violet: "bg-violet-100 text-violet-700",
  orange: "bg-orange-100 text-orange-700",
};

/* =========================================================
   HELPERS
========================================================= */

function formatFileSize(bytes: number) {
  if (!bytes) return "0 MB";
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function currentDate() {
  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date());
}

function validateAPKUrl(url: string) {
  try {
    const parsed = new URL(url);

    return (
      parsed.protocol === "https:" &&
      parsed.hostname === ALLOWED_APK_HOST &&
      parsed.port === "" &&
      parsed.pathname.startsWith("/smiti-software/apk/")
    );
  } catch {
    return false;
  }
}

/* =========================================================
   API HELPERS
========================================================= */

// The UI works with colour names, the database stores a hex colour.
const colorHex: Record<string, string> = {
  indigo: "#4f46e5",
  blue: "#2563eb",
  emerald: "#10b981",
  violet: "#8b5cf6",
  orange: "#f97316",
};

function hexToColorKey(hex?: string | null) {
  const value = (hex || "").toLowerCase();
  const found = Object.entries(colorHex).find(([, v]) => v === value);
  return found ? found[0] : "indigo";
}

function formatApiDate(value?: string | null) {
  if (!value) return currentDate();
  const parsed = new Date(value.replace(" ", "T"));
  if (Number.isNaN(parsed.getTime())) return value;
  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(parsed);
}

async function apiRequest<T>(
  url: string,
  options: RequestInit = {}
): Promise<T> {
  const response = await fetch(url, {
    ...options,
    credentials: "include",
    headers: {
      Accept: "application/json",
      ...(options.headers || {}),
    },
  });

  let result: ApiEnvelope<T> | null = null;

  try {
    result = await response.json();
  } catch {
    result = null;
  }

  if (!response.ok || !result || result.success !== true) {
    if (response.status === 401) {
      throw new Error("Session expired. Please login again.");
    }

    throw new Error(
      result?.message || `Request failed (${response.status}).`
    );
  }

  return result.data;
}

function mapHistory(row: HistoryRow): APKRelease {
  return {
    id: String(row.id),
    buildId: row.build_id || "",
    filename: row.filename,
    apkUrl: row.apk_url,
    apkSize: Number(row.apk_size || 0),
    version: row.version || "1.0.0",
    createdAt: formatApiDate(row.created_at),
  };
}

function mapApplication(
  row: ApplicationRow,
  buildHistory: APKRelease[] = []
): Application {
  return {
    id: Number(row.id),
    clientName: row.client_name || "",
    appName: row.app_name || "",
    launcherName: row.launcher_name || "",
    packageName: row.package_name || "",
    version: row.version || "1.0.0",
    platform: row.platform || "Android",
    apkName: row.apk_name || "",
    apkSize: row.apk_url ? formatFileSize(Number(row.apk_size || 0)) : "",
    apkUrl: row.apk_url || "",
    buildId: row.build_id || "",
    status: Number(row.status) === 1 ? 1 : 0,
    description: row.description || "",
    updatedAt: formatApiDate(row.updated_at || row.created_at),
    color: hexToColorKey(row.color),
    buildHistory,
  };
}

function toPayload(data: ApplicationForm) {
  return {
    client_name: data.clientName.trim(),
    app_name: data.appName.trim(),
    launcher_name: data.launcherName.trim(),
    package_name: data.packageName.trim(),
    version: data.version.trim(),
    platform: data.platform,
    status: data.status,
    description: data.description.trim(),
    color: colorHex[data.color] || colorHex.indigo,
  };
}

const JSON_HEADERS = { "Content-Type": "application/json" };

/* =========================================================
   MAIN PAGE
========================================================= */

export default function ApplicationMasterPage() {
  const [applications, setApplications] =
    useState<Application[]>([]);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [viewMode, setViewMode] = useState<"grid" | "list">("list");

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<ApplicationForm>(emptyForm);

  const [showMenu, setShowMenu] = useState<number | null>(null);

  const [notificationApp, setNotificationApp] =
    useState<Application | null>(null);

  const [notification, setNotification] =
    useState<NotificationForm>(emptyNotification);

  const [manageApp, setManageApp] = useState<Application | null>(null);
  const [manageTab, setManageTab] = useState<"settings" | "users">("settings");
  const [appSettings, setAppSettings] = useState<AppSettings>(defaultAppSettings);
  const [settingsLoading, setSettingsLoading] = useState(false);
  const [settingsSaving, setSettingsSaving] = useState(false);
  const [users, setUsers] = useState<ClientAppUser[]>([]);
  const [usersLoading, setUsersLoading] = useState(false);
  const [usersSearch, setUsersSearch] = useState("");
  const [usersPage, setUsersPage] = useState(1);
  const [usersTotal, setUsersTotal] = useState(0);
  const [usersTotalPages, setUsersTotalPages] = useState(1);
  const [newUserId, setNewUserId] = useState("");
  const [userSaving, setUserSaving] = useState(false);
  const [manageError, setManageError] = useState("");

  const [buildApp, setBuildApp] = useState<Application | null>(null);
  const [historyApp, setHistoryApp] = useState<Application | null>(null);

  const [icon, setIcon] = useState<File | null>(null);
  const [iconPreview, setIconPreview] = useState("");

  const [buildStatus, setBuildStatus] = useState<BuildStatus>("idle");
  const [buildError, setBuildError] = useState("");
  const [buildSuccess, setBuildSuccess] = useState("");
  const [buildId, setBuildId] = useState("");
  const [buildFilename, setBuildFilename] = useState("");
  const [buildSize, setBuildSize] = useState(0);
  const [buildUrl, setBuildUrl] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [pageError, setPageError] = useState("");
  const [historyLoading, setHistoryLoading] = useState(false);

  const fileRef = useRef<HTMLInputElement>(null);
  const activeController = useRef<AbortController | null>(null);


  const [manualUploadApp, setManualUploadApp] =
  useState<Application | null>(null);

const [manualAPKFile, setManualAPKFile] = useState<File | null>(null);
const [manualUploading, setManualUploading] = useState(false);
const [manualUploadError, setManualUploadError] = useState("");

  useEffect(() => {
    return () => {
      activeController.current?.abort();
    };
  }, []);

  useEffect(() => {
    if (!iconPreview) return;

    return () => URL.revokeObjectURL(iconPreview);
  }, [iconPreview]);

  /* LOAD APPLICATIONS (index.php + build-history.php) */

  async function loadApplications() {
    setLoading(true);
    setPageError("");

    try {
      const rows = await apiRequest<ApplicationRow[]>(
        `${APPLICATION_API_URL}/index.php`
      );

      // Load build history of every application so the totals are correct.
      const withHistory = await Promise.all(
        rows.map(async (row) => {
          try {
            const history = await apiRequest<HistoryRow[]>(
              `${APPLICATION_API_URL}/build-history.php?application_id=${encodeURIComponent(
                String(row.id)
              )}`
            );
            return mapApplication(row, history.map(mapHistory));
          } catch {
            return mapApplication(row);
          }
        })
      );

      setApplications(withHistory);
    } catch (err) {
      setPageError(
        err instanceof TypeError
          ? "Unable to connect to the application API. Check API URL, CORS and network."
          : err instanceof Error
          ? err.message
          : "Failed to load applications."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadApplications();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);


  function openManualUpload(app: Application) {
  setManualUploadApp(app);
  setManualAPKFile(null);
  setManualUploadError("");
}

function closeManualUpload() {
  if (manualUploading) return;

  setManualUploadApp(null);
  setManualAPKFile(null);
  setManualUploadError("");
}

async function handleManualAPKUpload() {
  if (!manualUploadApp) return;

  if (!manualAPKFile) {
    setManualUploadError("Please select an APK file.");
    return;
  }

  if (!manualAPKFile.name.toLowerCase().endsWith(".apk")) {
    setManualUploadError("Only APK files are allowed.");
    return;
  }

  if (manualAPKFile.size === 0) {
    setManualUploadError("Selected APK file is empty.");
    return;
  }

  const formData = new FormData();
  formData.append("application_id", String(manualUploadApp.id));
  formData.append("apk_file", manualAPKFile);

  try {
    setManualUploading(true);
    setManualUploadError("");

    const response = await fetch(
      `${APPLICATION_API_URL}/upload-apk.php`,
      {
          credentials: "include",
        method: "POST",
        body: formData,
      }
    );

    const result = await response.json();

    if (!response.ok || result.success === false) {
      throw new Error(result.message || "APK upload failed.");
    }

    //const latestApplications = await loadApplications();
    //setApplications(latestApplications);
    loadApplications();
    setManualUploadApp(null);
    setManualAPKFile(null);

    alert("APK uploaded successfully.");
  } catch (error: unknown) {
    setManualUploadError(
      error instanceof Error
        ? error.message
        : "Unable to upload APK."
    );
  } finally {
    setManualUploading(false);
  }
}

  /* APPLICATION SETTINGS + CLIENT USERS */

  async function openManage(app: Application, tab: "settings" | "users" = "settings") {
    setManageApp(app);
    setManageTab(tab);
    setManageError("");
    setUsersPage(1);
    setUsersSearch("");
    setAppSettings({ ...defaultAppSettings, application_id: app.id });
    if (tab === "settings") {
      setSettingsLoading(true);
      try {
        const data = await apiRequest<AppSettings>(
          `${APPLICATION_API_URL}/app-settings.php?application_id=${app.id}`
        );
        setAppSettings({ ...defaultAppSettings, ...data, application_id: app.id });
      } catch (error) {
        setManageError(error instanceof Error ? error.message : "Unable to load settings.");
      } finally {
        setSettingsLoading(false);
      }
    } else {
      await loadClientUsers(app.id, 1, "");
    }
  }

  async function loadClientUsers(applicationId: number, page = usersPage, searchText = usersSearch) {
    setUsersLoading(true);
    setManageError("");
    try {
      const params = new URLSearchParams({
        application_id: String(applicationId), page: String(page), limit: "25"
      });
      if (searchText.trim()) params.set("search", searchText.trim());
      const result = await apiRequest<ClientUsersResult>(
        `${APPLICATION_API_URL}/client-users.php?${params.toString()}`
      );
      setUsers(result.items || []);
      setUsersPage(result.pagination?.page || page);
      setUsersTotal(result.pagination?.total || 0);
      setUsersTotalPages(result.pagination?.total_pages || 1);
    } catch (error) {
      setManageError(error instanceof Error ? error.message : "Unable to load users.");
    } finally {
      setUsersLoading(false);
    }
  }

  async function saveAppSettings(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!manageApp || settingsSaving) return;
    setSettingsSaving(true);
    setManageError("");
    try {
      const payload = { ...appSettings, application_id: manageApp.id };
      await apiRequest<unknown>(`${APPLICATION_API_URL}/app-settings.php`, {
        method: "POST", headers: JSON_HEADERS, body: JSON.stringify(payload)
      });
      alert("Application settings saved successfully.");
    } catch (error) {
      setManageError(error instanceof Error ? error.message : "Unable to save settings.");
    } finally {
      setSettingsSaving(false);
    }
  }

  async function addClientUser(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!manageApp || !/^\d+$/.test(newUserId.trim())) {
      setManageError("Please enter a valid numeric User ID.");
      return;
    }
    setUserSaving(true);
    setManageError("");
    try {
      await apiRequest<unknown>(`${APPLICATION_API_URL}/client-users.php`, {
        method: "POST", headers: JSON_HEADERS,
        body: JSON.stringify({ application_id: manageApp.id, user_id: Number(newUserId), is_active: 1 })
      });
      setNewUserId("");
      await loadClientUsers(manageApp.id, 1, usersSearch);
    } catch (error) {
      setManageError(error instanceof Error ? error.message : "Unable to add user.");
    } finally {
      setUserSaving(false);
    }
  }

  async function toggleClientUser(user: ClientAppUser) {
    if (!manageApp) return;
    const nextStatus = Number(user.is_active) === 1 ? 0 : 1;
    try {
      await apiRequest<unknown>(`${APPLICATION_API_URL}/client-users.php`, {
        method: "PATCH", headers: JSON_HEADERS,
        body: JSON.stringify({ id: user.id, is_active: nextStatus })
      });
      setUsers((prev) => prev.map((item) => item.id === user.id ? { ...item, is_active: nextStatus } : item));
    } catch (error) {
      setManageError(error instanceof Error ? error.message : "Unable to update user.");
    }
  }

  async function deleteClientUser(user: ClientAppUser) {
    if (!window.confirm(`Delete user ${user.user_id} from this application?`)) return;
    try {
      await apiRequest<unknown>(`${APPLICATION_API_URL}/client-users.php?id=${user.id}`, { method: "DELETE" });
      if (manageApp) await loadClientUsers(manageApp.id, usersPage, usersSearch);
    } catch (error) {
      setManageError(error instanceof Error ? error.message : "Unable to delete user.");
    }
  }

  function updateAppSetting<K extends keyof AppSettings>(key: K, value: AppSettings[K]) {
    setAppSettings((prev) => ({ ...prev, [key]: value }));
  }

  /* FILTERING */

  const filteredApplications = useMemo(() => {
    const query = search.toLowerCase().trim();

    return applications.filter((app) => {
      const searchable = [
        app.clientName,
        app.appName,
        app.launcherName,
        app.packageName,
        app.version,
      ]
        .join(" ")
        .toLowerCase();

      const matchesSearch = searchable.includes(query);

      const matchesStatus =
        statusFilter === "all" ||
        (statusFilter === "active" && app.status === 1) ||
        (statusFilter === "inactive" && app.status === 0);

      return matchesSearch && matchesStatus;
    });
  }, [applications, search, statusFilter]);

  /* STATISTICS */

  const total = applications.length;
  const active = applications.filter((a) => a.status === 1).length;
  const inactive = total - active;
  const uploaded = applications.filter((a) => a.apkUrl).length;
  const totalBuilds = applications.reduce(
    (sum, app) => sum + app.buildHistory.length,
    0
  );

  /* RESET */

  function resetFilters() {
    setSearch("");
    setStatusFilter("all");
  }

  function resetForm() {
    setForm({ ...emptyForm });
    setEditingId(null);
    setShowForm(false);
  }

  function resetBuilder() {
    activeController.current?.abort();
    activeController.current = null;

    setIcon(null);
    setIconPreview("");
    setBuildStatus("idle");
    setBuildError("");
    setBuildSuccess("");
    setBuildId("");
    setBuildFilename("");
    setBuildSize(0);
    setBuildUrl("");

    if (fileRef.current) {
      fileRef.current.value = "";
    }
  }

  function closeBuilder() {
    if (buildStatus === "building") {
      const confirmClose = window.confirm(
        "APK build is running. Cancel the build and close?"
      );

      if (!confirmClose) return;
      activeController.current?.abort();
    }

    resetBuilder();
    setBuildApp(null);
  }

  /* ADD APPLICATION */

  function openAddForm() {
    resetForm();
    setForm({ ...emptyForm });
    setShowForm(true);
  }

  /* EDIT APPLICATION (single.php) */

  async function handleEdit(app: Application) {
    setShowMenu(null);

    let current = app;

    try {
      const row = await apiRequest<ApplicationRow>(
        `${APPLICATION_API_URL}/single.php?id=${app.id}`
      );
      current = mapApplication(row, app.buildHistory);
    } catch {
      // Fall back to the data already loaded in the list.
    }

    setForm({
      clientName: current.clientName,
      appName: current.appName,
      launcherName: current.launcherName,
      packageName: current.packageName,
      version: current.version,
      platform: current.platform,
      status: current.status,
      description: current.description,
      color: current.color,
    });

    setEditingId(current.id);
    setShowForm(true);
  }

  /* SAVE APPLICATION (index.php POST / update.php) */

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (saving) return;

    const cleanPackage = form.packageName.trim();

    if (!PACKAGE_REGEX.test(cleanPackage)) {
      alert("Invalid Android package name. Example: com.company.app");
      return;
    }

    setSaving(true);

    try {
      const payload = toPayload({ ...form, packageName: cleanPackage });

      if (editingId !== null) {
        const row = await apiRequest<ApplicationRow>(
          `${APPLICATION_API_URL}/update.php`,
          {
            method: "POST",
            headers: JSON_HEADERS,
            body: JSON.stringify({ id: editingId, ...payload }),
          }
        );

        setApplications((prev) =>
          prev.map((app) =>
            app.id === editingId
              ? mapApplication(row, app.buildHistory)
              : app
          )
        );
      } else {
        const row = await apiRequest<ApplicationRow>(
          `${APPLICATION_API_URL}/index.php`,
          {
            method: "POST",
            headers: JSON_HEADERS,
            body: JSON.stringify(payload),
          }
        );

        setApplications((prev) => [mapApplication(row), ...prev]);
      }

      resetForm();
    } catch (err) {
      alert(
        err instanceof TypeError
          ? "Unable to connect to the application API."
          : err instanceof Error
          ? err.message
          : "Failed to save application."
      );
    } finally {
      setSaving(false);
    }
  }

  /* DELETE APPLICATION (delete.php) */

  async function handleDelete(id: number) {
    setShowMenu(null);

    const confirmed = window.confirm(
      "Are you sure you want to delete this application?"
    );

    if (!confirmed) return;

    try {
      await apiRequest<null>(`${APPLICATION_API_URL}/delete.php?id=${id}`, {
        method: "DELETE",
      });

      setApplications((prev) => prev.filter((app) => app.id !== id));
    } catch (err) {
      alert(
        err instanceof Error ? err.message : "Failed to delete application."
      );
    }
  }

  /* TOGGLE STATUS (update.php) */

  async function toggleStatus(id: number) {
    const target = applications.find((app) => app.id === id);
    if (!target) return;

    try {
      const row = await apiRequest<ApplicationRow>(
        `${APPLICATION_API_URL}/update.php`,
        {
          method: "POST",
          headers: JSON_HEADERS,
          body: JSON.stringify({
            id,
            ...toPayload({
              clientName: target.clientName,
              appName: target.appName,
              launcherName: target.launcherName,
              packageName: target.packageName,
              version: target.version,
              platform: target.platform,
              status: target.status === 1 ? 0 : 1,
              description: target.description,
              color: target.color,
            }),
          }),
        }
      );

      setApplications((prev) =>
        prev.map((app) =>
          app.id === id ? mapApplication(row, app.buildHistory) : app
        )
      );
    } catch (err) {
      alert(
        err instanceof Error ? err.message : "Failed to change status."
      );
    }
  }

  /* =========================================================
     APK BUILDER
  ========================================================= */

  function openBuilder(app: Application) {
    if (app.platform === "iOS") {
      alert("APK generation is only available for Android applications.");
      return;
    }

    resetBuilder();
    setBuildApp(app);
    setShowMenu(null);
  }

  function handleIconChange(file: File | null) {
    setBuildError("");
    setBuildSuccess("");

    if (!file) {
      setIcon(null);
      setIconPreview("");
      return;
    }

    if (
      file.type !== "image/png" ||
      !file.name.toLowerCase().endsWith(".png")
    ) {
      setIcon(null);
      setIconPreview("");
      setBuildError("Only PNG images are allowed.");
      return;
    }

    if (file.size === 0) {
      setIcon(null);
      setIconPreview("");
      setBuildError("Selected image is empty.");
      return;
    }

    if (file.size > MAX_ICON_SIZE) {
      setIcon(null);
      setIconPreview("");
      setBuildError("Launcher icon must be less than 5 MB.");
      return;
    }

    setIcon(file);
    setIconPreview(URL.createObjectURL(file));
  }

  
async function buildAPK(e: FormEvent<HTMLFormElement>) {
  e.preventDefault();

  if (!buildApp) return;

  setBuildError("");
  setBuildSuccess("");
  setBuildUrl("");
  setBuildId("");
  setBuildFilename("");
  setBuildSize(0);

  const cleanAppName = buildApp.appName.trim();
  const cleanPackageName = buildApp.packageName.trim();

  if (!cleanAppName) {
    setBuildError("Application name is required.");
    return;
  }

  if (cleanAppName.length > 50) {
    setBuildError("Application name must be within 50 characters.");
    return;
  }

  if (/[\u0000-\u001F]/.test(cleanAppName)) {
    setBuildError("Application name contains invalid characters.");
    return;
  }

  if (!PACKAGE_REGEX.test(cleanPackageName)) {
    setBuildError("Invalid Android package name.");
    return;
  }

  if (!icon) {
    setBuildError("Please upload a launcher PNG image.");
    return;
  }

  setBuildStatus("building");

  const controller = new AbortController();
  activeController.current = controller;

  const timeoutId = window.setTimeout(() => {
    controller.abort();
  }, BUILD_TIMEOUT);

  try {
    // ==========================================
    // STEP 1: BUILD APK
    // ==========================================

    const formData = new FormData();

    formData.append("app_name", cleanAppName);
    formData.append("package_name", cleanPackageName);
    formData.append("project_id", "my_flutter_app");
    formData.append("launcher_image", icon);

    const response = await fetch(
      `${BUILDER_API_URL}/build-apk`,
      {
        method: "POST",
        body: formData,
        signal: controller.signal,
      }
    );

    const contentType =
      response.headers.get("content-type") || "";

    let result: BuildResponse;

    if (contentType.includes("application/json")) {
      result = await response.json();
    } else {
      const message = await response.text();

      throw new Error(
        message || `Builder server error (${response.status}).`
      );
    }

    if (!response.ok || result.success !== true) {
      throw new Error(
        result.detail ||
          result.error ||
          result.message ||
          `APK build failed (${response.status}).`
      );
    }

    if (!result.filename) {
      throw new Error(
        "APK filename was not returned by builder API."
      );
    }

    // Validate builder filename
    if (!/^[a-zA-Z0-9._-]+\.apk$/i.test(result.filename)) {
      throw new Error("Invalid APK filename returned by server.");
    }

    // ==========================================
    // STEP 2: COPY APK USING PHP API
    // ==========================================

    const copyResponse = await fetch(
      "https://zenithtechnologyservices.com/smiti-software/api/copy-apk.php",
      {
          credentials: "include",
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          filename: result.filename,
        }),
        signal: controller.signal,
      }
    );

    const copyContentType =
      copyResponse.headers.get("content-type") || "";

    let copyResult: CopyAPKResponse;

    if (copyContentType.includes("application/json")) {
      copyResult = await copyResponse.json();
    } else {
      const message = await copyResponse.text();

      throw new Error(
        message || `APK copy API error (${copyResponse.status}).`
      );
    }

    if (
      !copyResponse.ok ||
      copyResult.success !== true
    ) {
      throw new Error(
        copyResult.error ||
          copyResult.detail ||
          copyResult.message ||
          `APK copy failed (${copyResponse.status}).`
      );
    }

    if (!copyResult.filename || !copyResult.apkUrl) {
      throw new Error(
        "APK copy API did not return filename or apkUrl."
      );
    }

    // ==========================================
    // STEP 3: VALIDATE COPIED APK
    // ==========================================

    if (
      !/^[a-zA-Z0-9._-]+\.apk$/i.test(copyResult.filename)
    ) {
      throw new Error(
        "Invalid APK filename returned by copy API."
      );
    }

    if (!validateAPKUrl(copyResult.apkUrl)) {
      throw new Error(
        "Invalid APK download URL returned by copy API."
      );
    }

    // Use PHP API filename and URL
    const finalFilename = copyResult.filename;
    const finalApkUrl = copyResult.apkUrl;

    // ==========================================
    // STEP 4: SAVE APK + BUILD HISTORY (upload-apk.php)
    // ==========================================

    const saved = await apiRequest<UploadAPKResult>(
      `${APPLICATION_API_URL}/upload-apk.php`,
      {
        method: "POST",
        headers: JSON_HEADERS,
        body: JSON.stringify({
          application_id: buildApp.id,
          filename: finalFilename,
          apk_url: finalApkUrl,
          apk_size: result.size || 0,
          version: buildApp.version,
          build_id: result.buildId || "",
        }),
        signal: controller.signal,
      }
    );

    const newRelease: APKRelease = {
      id: String(saved.history_id),
      buildId: saved.build_id || "",
      filename: saved.filename,
      apkUrl: saved.apk_url,
      apkSize: Number(saved.apk_size || 0),
      version: saved.version || buildApp.version,
      createdAt: currentDate(),
    };

    // ==========================================
    // STEP 5: UPDATE APPLICATION
    // ==========================================

    setApplications((prev) =>
      prev.map((app) =>
        app.id === buildApp.id
          ? {
              ...app,
              apkName: newRelease.filename,
              apkSize: formatFileSize(newRelease.apkSize),
              apkUrl: newRelease.apkUrl,
              buildId: newRelease.buildId,
              updatedAt: currentDate(),
              buildHistory: [
                newRelease,
                ...app.buildHistory,
              ],
            }
          : app
      )
    );

    // ==========================================
    // STEP 6: UPDATE BUILD STATE
    // ==========================================

    setBuildId(newRelease.buildId);
    setBuildFilename(newRelease.filename);
    setBuildSize(newRelease.apkSize);
    setBuildUrl(newRelease.apkUrl);

    setBuildSuccess(
      "APK generated, copied successfully and associated with this application."
    );

    setBuildStatus("success");

    // Update selected application
    setBuildApp((prev) =>
      prev
        ? {
            ...prev,
            apkName: newRelease.filename,
            apkSize: formatFileSize(newRelease.apkSize),
            apkUrl: newRelease.apkUrl,
            buildId: newRelease.buildId,
            buildHistory: [
              newRelease,
              ...prev.buildHistory,
            ],
          }
        : null
    );

  } catch (err) {
    if (
      err instanceof DOMException &&
      err.name === "AbortError"
    ) {
      setBuildError(
        "Build was cancelled or timed out. Check the builder server before retrying."
      );
    } else if (err instanceof TypeError) {
      setBuildError(
        "Unable to connect to builder, copy or application API. Check API URL, CORS and network."
      );
    } else {
      setBuildError(
        err instanceof Error
          ? err.message
          : "Something went wrong while generating APK."
      );
    }

    setBuildStatus("error");

  } finally {
    window.clearTimeout(timeoutId);
    activeController.current = null;
  }
}


  function downloadAPK(url: string) {
    if (!url || !validateAPKUrl(url)) {
      alert("Invalid APK download URL.");
      return;
    }

    window.open(url, "_blank", "noopener,noreferrer");
  }

  /* =========================================================
     APK HISTORY
  ========================================================= */

  async function openHistory(app: Application) {
    setShowMenu(null);
    setHistoryApp(app);
    setHistoryLoading(true);

    try {
      const rows = await apiRequest<HistoryRow[]>(
        `${APPLICATION_API_URL}/build-history.php?application_id=${app.id}`
      );
      const history = rows.map(mapHistory);

      setHistoryApp((prev) =>
        prev && prev.id === app.id ? { ...prev, buildHistory: history } : prev
      );

      setApplications((prev) =>
        prev.map((item) =>
          item.id === app.id ? { ...item, buildHistory: history } : item
        )
      );
    } catch (err) {
      alert(
        err instanceof Error ? err.message : "Failed to load build history."
      );
    } finally {
      setHistoryLoading(false);
    }
  }

  /* =========================================================
     NOTIFICATIONS
  ========================================================= */

  function openNotification(app: Application) {
    setNotificationApp(app);
    setShowMenu(null);
    setNotification({ ...emptyNotification });
  }

  function handleNotificationSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    alert(
      "Notification form is ready. Connect Firebase Cloud Messaging API to send notifications."
    );

    setNotificationApp(null);
  }

  /* =========================================================
     REUSABLE APPLICATION CARD
  ========================================================= */

  function ApplicationActions({ app }: { app: Application }) {
    return (
      <div className="flex flex-wrap items-center gap-2">
        <Button size="sm" variant="outline" onClick={() => openManage(app, "settings")}>
          <Settings2 className="mr-2 h-3.5 w-3.5" /> Manage
        </Button>
        <Button
          size="sm"
          variant="outline"
          onClick={() => handleEdit(app)}
        >
          <Pencil className="mr-2 h-3.5 w-3.5" />
          Edit
        </Button>

        <Button
          size="sm"
          className="bg-indigo-600 text-white hover:bg-indigo-700"
          onClick={() => openBuilder(app)}
        >
          <Hammer className="mr-2 h-3.5 w-3.5" />
          Build APK
        </Button>

        <Button
          size="icon"
          variant="ghost"
          onClick={() => openNotification(app)}
          title="Send notification"
        >
          <Bell className="h-4 w-4 text-indigo-600" />
        </Button>

        <Button
          size="icon"
          variant="ghost"
          onClick={() => handleDelete(app.id)}
          title="Delete application"
        >
          <Trash2 className="h-4 w-4 text-rose-600" />
        </Button>
      </div>
    );
  }

  /* =========================================================
     PAGE UI
  ========================================================= */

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
                Manage clients, Android APK builds, releases and notifications.
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button variant="outline" onClick={resetFilters}>
            <RefreshCw className="mr-2 h-4 w-4" />
            Reset
          </Button>

          <Button
            onClick={openAddForm}
            className="bg-indigo-600 text-white hover:bg-indigo-700"
          >
            <Plus className="mr-2 h-4 w-4" />
            Add Application
          </Button>
        </div>
      </div>

      {/* OVERVIEW BANNER */}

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
              Register applications, generate release APKs, manage versions
              and communicate with application users from one place.
            </p>

            <div className="mt-5 flex flex-wrap gap-3">
              <div className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/10 px-3 py-2 text-xs">
                <Smartphone className="h-4 w-4 text-indigo-200" />
                {total} Applications
              </div>

              <div className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/10 px-3 py-2 text-xs">
                <FileArchive className="h-4 w-4 text-indigo-200" />
                {uploaded} APK Releases
              </div>

              <div className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/10 px-3 py-2 text-xs">
                <History className="h-4 w-4 text-indigo-200" />
                {totalBuilds} Total Builds
              </div>
            </div>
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

      {/* API ERROR */}
{manualUploadApp && (
  <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
    <div className="w-full max-w-lg overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-2xl dark:border-gray-800 dark:bg-gray-950">

      {/* Header */}
      <div className="flex items-center justify-between border-b border-gray-200 px-6 py-5 dark:border-gray-800">
        <div>
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
            Manual APK Upload
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            Upload an existing APK for this application.
          </p>
        </div>

        <Button
          size="icon"
          variant="ghost"
          onClick={closeManualUpload}
          disabled={manualUploading}
        >
          <X className="h-5 w-5" />
        </Button>
      </div>

      {/* Content */}
      <div className="space-y-5 p-6">

        <div className="rounded-xl border border-gray-200 bg-gray-50 p-4 dark:border-gray-800 dark:bg-gray-900">
          <p className="text-xs font-medium uppercase tracking-wide text-gray-500">
            Application
          </p>

          <p className="mt-1 font-semibold text-gray-900 dark:text-white">
            {manualUploadApp.appName}
          </p>

          <p className="mt-1 text-sm text-gray-500">
            {manualUploadApp.packageName}
          </p>
        </div>

        {/* APK File Input */}
        <div>
          <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
            Select APK File
          </label>

          <label
            htmlFor="manual-apk-input"
            className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-gray-300 bg-gray-50 px-5 py-8 text-center transition hover:border-blue-500 hover:bg-blue-50/50 dark:border-gray-700 dark:bg-gray-900 dark:hover:bg-blue-950/20"
          >
            <Upload className="mb-3 h-9 w-9 text-blue-600" />

            <span className="text-sm font-semibold text-gray-800 dark:text-gray-200">
              Browse APK File
            </span>

            <span className="mt-1 text-xs text-gray-500">
              Click to select an .apk file
            </span>

            <input
              id="manual-apk-input"
              type="file"
              accept=".apk,application/vnd.android.package-archive"
              className="hidden"
              disabled={manualUploading}
              onChange={(e) => {
                const file = e.target.files?.[0] || null;
                setManualAPKFile(file);
                setManualUploadError("");
              }}
            />
          </label>
        </div>

        {/* Selected File */}
        {manualAPKFile && (
          <div className="flex items-center gap-3 rounded-xl border border-blue-200 bg-blue-50 p-3 dark:border-blue-900 dark:bg-blue-950/30">
            <FileArchive className="h-8 w-8 shrink-0 text-blue-600" />

            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-gray-900 dark:text-white">
                {manualAPKFile.name}
              </p>

              <p className="text-xs text-gray-500">
                {(manualAPKFile.size / (1024 * 1024)).toFixed(2)} MB
              </p>
            </div>

            <Button
              size="icon"
              variant="ghost"
              disabled={manualUploading}
              onClick={() => setManualAPKFile(null)}
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        )}

        {/* Error */}
        {manualUploadError && (
          <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-600 dark:border-red-900 dark:bg-red-950/30">
            {manualUploadError}
          </div>
        )}

        {/* Actions */}
        <div className="flex justify-end gap-3 border-t border-gray-200 pt-5 dark:border-gray-800">
          <Button
            type="button"
            variant="outline"
            onClick={closeManualUpload}
            disabled={manualUploading}
          >
            Cancel
          </Button>

          <Button
            type="button"
            onClick={handleManualAPKUpload}
            disabled={!manualAPKFile || manualUploading}
            className="bg-blue-600 text-white hover:bg-blue-700"
          >
            {manualUploading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Uploading...
              </>
            ) : (
              <>
                <Upload className="mr-2 h-4 w-4" />
                Upload APK
              </>
            )}
          </Button>
        </div>
      </div>
    </div>
  </div>
)}
      {pageError && (
        <div
          role="alert"
          className="flex items-start justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700"
        >
          <div className="flex items-start gap-2">
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />

            <p className="break-words text-xs leading-relaxed">
              {pageError}
            </p>
          </div>

          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={loadApplications}
          >
            <RefreshCw className="mr-2 h-3.5 w-3.5" />
            Retry
          </Button>
        </div>
      )}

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

      {/* APPLICATION DIRECTORY */}

      <Card className="overflow-visible border-border/70 shadow-sm">
        <div className="space-y-4 border-b p-5">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-lg font-bold">
                Application Directory
              </h2>

              <p className="mt-1 text-sm text-muted-foreground">
                Browse applications and manage APK builds and releases.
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
                onClick={resetFilters}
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

        {/* LOADING */}

        {loading && (
          <div className="flex items-center justify-center gap-2 px-5 py-16 text-sm text-muted-foreground">
            <Loader2 className="h-5 w-5 animate-spin text-indigo-600" />
            Loading applications...
          </div>
        )}

        {/* GRID VIEW */}

        {viewMode === "grid" && filteredApplications.length > 0 && (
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
                      <h3 className="truncate font-bold">
                        {app.appName}
                      </h3>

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
                          icon={<Hammer />}
                          label="Build APK"
                          onClick={() => openBuilder(app)}
                        />

                        <MenuItem
                          icon={<History />}
                          label="Version History"
                          onClick={() => openHistory(app)}
                        />

                        <MenuItem
                          icon={<Bell />}
                          label="Send Notification"
                          onClick={() => openNotification(app)}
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
                    <StatusBadge status={app.status} />

                    <span className="text-xs text-muted-foreground">
                      {app.platform}
                    </span>
                  </div>

                  <div className="rounded-lg bg-muted/30 p-3">
                    <InfoRow
                      label="Launcher Name"
                      value={app.launcherName}
                    />

                    <InfoRow
                      label="App Version"
                      value={`v${app.version}`}
                    />

                    <InfoRow
                      label="Package Name"
                      value={app.packageName}
                      truncate
                    />
                  </div>

                  <div className="flex items-center justify-between gap-2 rounded-lg border bg-background p-3">
                    <div className="flex min-w-0 items-center gap-2">
                      <div className="rounded-lg bg-violet-50 p-2 text-violet-600">
                        <FileArchive className="h-4 w-4" />
                      </div>

                      <div className="min-w-0">
                        <p className="text-xs font-semibold">
                          {app.apkName ? "APK Available" : "No APK uploaded"}
                        </p>

                        <p className="max-w-[150px] truncate text-[11px] text-muted-foreground">
                          {app.apkName || "Build APK"}
                        </p>
                      </div>
                    </div>

                    {app.apkName ? (
                      <span className="shrink-0 text-xs text-muted-foreground">
                        {app.apkSize}
                      </span>
                    ) : (
                      <span className="text-xs text-amber-600">
                        Pending
                      </span>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2 border-t pt-3">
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
                      onClick={() => openBuilder(app)}
                    >
                      <Hammer className="mr-2 h-3.5 w-3.5" />
                      Build APK
                    </Button>
                  </div>

                  {app.apkUrl && (
                    <Button
                      size="sm"
                      variant="outline"
                      className="w-full"
                      onClick={() => downloadAPK(app.apkUrl)}
                    >
                      <Download className="mr-2 h-4 w-4" />
                      Download Latest APK
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* LIST VIEW */}

        {viewMode === "list" && filteredApplications.length > 0 && (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1050px] text-sm">
              <thead className="bg-muted/30">
                <tr className="border-b text-left text-muted-foreground">
                  <th className="px-5 py-3 font-medium">Application</th>
                  <th className="px-5 py-3 font-medium">Client</th>
                  <th className="px-5 py-3 font-medium">Launcher</th>
                  <th className="px-5 py-3 font-medium">Version</th>
                  <th className="px-5 py-3 font-medium">APK</th>
                  <th className="px-5 py-3 font-medium">Status</th>
                  <th className="px-5 py-3 text-center font-medium">
                    Actions
                  </th>
                </tr>
              </thead>

              <tbody>
                {filteredApplications.map((app) => (
                  <tr
                    key={app.id}
                    className="border-b last:border-0 hover:bg-muted/20"
                  >
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div
                          className={`rounded-lg p-2 ${
                            colorStyles[app.color] || colorStyles.indigo
                          }`}
                        >
                          <Smartphone className="h-5 w-5" />
                        </div>

                        <div>
                          <p className="font-semibold">{app.appName}</p>
                          <p className="text-xs text-muted-foreground">
                            {app.packageName}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-5 py-4">{app.clientName}</td>
                    <td className="px-5 py-4">{app.launcherName}</td>
                    <td className="px-5 py-4">v{app.version}</td>

                    <td className="px-5 py-4">
                      {app.apkUrl ? (
                        <div>
                          <span className="text-xs font-medium text-emerald-600">
                            <CheckCircle2 className="mr-1 inline h-4 w-4" />
                            Uploaded
                          </span>
                          <p className="mt-1 text-[11px] text-muted-foreground">
                            {app.apkSize}
                          </p>
                        </div>
                      ) : (
                        <span className="text-xs text-muted-foreground">
                          Not uploaded
                        </span>
                      )}
                    </td>

                    <td className="px-5 py-4">
                      <button
                        type="button"
                        onClick={() => toggleStatus(app.id)}
                        title="Click to change status"
                      >
                        <StatusBadge status={app.status} />
                      </button>
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex justify-center gap-1">
                        <Button
                          size="icon"
                          variant="ghost"
                          title="Build APK"
                          onClick={() => openBuilder(app)}
                        >
                          <Hammer className="h-4 w-4 text-indigo-600" />
                        </Button>

                        <Button
                          size="icon"
                          variant="ghost"
                          title="Download APK"
                          disabled={!app.apkUrl}
                          onClick={() => downloadAPK(app.apkUrl)}
                        >
                          <Download className="h-4 w-4 text-emerald-600" />
                        </Button>


                        <Button
                            size="icon"
                            variant="ghost"
                            title="Upload APK manually"
                            onClick={() => openManualUpload(app)}
                          >
                            <Upload className="h-4 w-4 text-blue-600" />
                          </Button>

                        <Button
                          size="icon"
                          variant="ghost"
                          title="Build history"
                          onClick={() => openHistory(app)}
                        >
                          <History className="h-4 w-4" />
                        </Button>

                        <Button
                          size="icon"
                          variant="ghost"
                          title="Send notification"
                          onClick={() => openNotification(app)}
                        >
                          <Bell className="h-4 w-4 text-indigo-600" />
                        </Button>

                        <Button
                          size="icon"
                          variant="ghost"
                          title="Manage app settings and users"
                          onClick={() => openManage(app, "settings")}
                        >
                          <Settings2 className="h-4 w-4 text-indigo-600" />
                        </Button>

                        <Button
                          size="icon"
                          variant="ghost"
                          title="Edit"
                          onClick={() => handleEdit(app)}
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>

                        <Button
                          size="icon"
                          variant="ghost"
                          title="Delete"
                          onClick={() => handleDelete(app.id)}
                        >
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

        {/* EMPTY STATE */}

        {!loading && filteredApplications.length === 0 && (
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
              onClick={resetFilters}
            >
              Clear Filters
            </Button>
          </div>
        )}

        <div className="flex flex-wrap justify-between gap-2 border-t bg-muted/10 px-5 py-3 text-xs text-muted-foreground">
          <span>
            Showing {filteredApplications.length} of {total} applications
          </span>

          <span>Application Management</span>
        </div>
      </Card>

      {/* =====================================================
          ADD / EDIT APPLICATION MODAL
      ===================================================== */}

      {showForm && (
        <Modal onClose={resetForm} wide>
          <div className="flex items-center justify-between border-b px-6 py-5">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-indigo-50 p-3 text-indigo-600">
                <Smartphone className="h-6 w-6" />
              </div>

              <div>
                <h2 className="text-lg font-bold">
                  {editingId !== null
                    ? "Edit Application"
                    : "New Application"}
                </h2>

                <p className="mt-1 text-xs text-muted-foreground">
                  Configure client information and application settings.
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
                      maxLength={50}
                      placeholder="Enter application name"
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
                    <p className="text-[11px] text-muted-foreground">
                      Example: com.kingmaker.app
                    </p>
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
                        setForm({
                          ...form,
                          status: Number(e.target.value),
                        })
                      }
                      className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
                    >
                      <option value={1}>Active</option>
                      <option value={0}>Inactive</option>
                    </select>
                  </Field>

                  <div className="sm:col-span-2 lg:col-span-3">
                    <Field label="Description">
                      <textarea
                        rows={3}
                        placeholder="Short description about this application"
                        value={form.description}
                        onChange={(e) =>
                          setForm({
                            ...form,
                            description: e.target.value,
                          })
                        }
                        className="w-full resize-y rounded-md border border-input bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                    </Field>
                  </div>
                </div>
              </FormSection>

              <FormSection
                icon={<PaletteIcon />}
                title="Application Appearance"
                description="Select a color for the application directory icon."
              >
                <div className="flex flex-wrap gap-3">
                  {Object.keys(colorStyles).map((color) => (
                    <button
                      key={color}
                      type="button"
                      onClick={() => setForm({ ...form, color })}
                      className={`flex h-10 w-10 items-center justify-center rounded-xl border-2 ${
                        colorStyles[color]
                      } ${
                        form.color === color
                          ? "border-indigo-600 ring-2 ring-indigo-100"
                          : "border-transparent"
                      }`}
                      title={color}
                    >
                      {form.color === color && (
                        <Check className="h-5 w-5" />
                      )}
                    </button>
                  ))}
                </div>
              </FormSection>

              {editingId !== null && (
                <div className="rounded-xl border border-indigo-100 bg-indigo-50/50 p-4">
                  <div className="flex items-start gap-3">
                    <Info className="mt-0.5 h-5 w-5 text-indigo-600" />
                    <div>
                      <p className="text-sm font-semibold text-indigo-900">
                        APK Build Management
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-indigo-700">
                        Save application details first. Use the Build APK
                        action in the application directory to generate a
                        new release and manage APK history.
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="flex justify-end gap-2 border-t bg-muted/10 px-6 py-4">
              <Button type="button" variant="outline" onClick={resetForm}>
                Cancel
              </Button>

              <Button
                type="submit"
                disabled={saving}
                className="bg-indigo-600 text-white hover:bg-indigo-700"
              >
                {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {editingId !== null
                  ? "Update Application"
                  : "Create Application"}
              </Button>
            </div>
          </form>
        </Modal>
      )}

      {/* =====================================================
          APK BUILDER MODAL
      ===================================================== */}

      {buildApp && (
        <Modal onClose={closeBuilder} wide>
          <div className="flex items-center justify-between border-b px-6 py-5">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-indigo-50 p-3 text-indigo-600">
                <Hammer className="h-6 w-6" />
              </div>

              <div>
                <h2 className="text-lg font-bold">
                  Android APK Builder
                </h2>

                <p className="mt-1 text-xs text-muted-foreground">
                  Generate a release APK for {buildApp.appName}.
                </p>
              </div>
            </div>

            <Button
              variant="ghost"
              size="icon"
              onClick={closeBuilder}
            >
              <X className="h-5 w-5" />
            </Button>
          </div>

          <form onSubmit={buildAPK}>
            <div className="max-h-[72vh] space-y-6 overflow-y-auto p-6">

              {/* SELECTED APPLICATION */}

              <div className="rounded-xl border bg-muted/20 p-4">
                <div className="mb-3 flex items-center gap-2">
                  <AppWindow className="h-4 w-4 text-indigo-600" />
                  <p className="text-xs font-bold uppercase tracking-wide">
                    Selected Application
                  </p>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <p className="text-[11px] text-muted-foreground">
                      Application Name
                    </p>
                    <p className="mt-1 text-sm font-semibold">
                      {buildApp.appName}
                    </p>
                  </div>

                  <div>
                    <p className="text-[11px] text-muted-foreground">
                      Client Name
                    </p>
                    <p className="mt-1 text-sm font-semibold">
                      {buildApp.clientName}
                    </p>
                  </div>

                  <div>
                    <p className="text-[11px] text-muted-foreground">
                      Package Name
                    </p>
                    <p className="mt-1 break-all font-mono text-xs font-semibold">
                      {buildApp.packageName}
                    </p>
                  </div>

                  <div>
                    <p className="text-[11px] text-muted-foreground">
                      Application Version
                    </p>
                    <p className="mt-1 text-sm font-semibold">
                      v{buildApp.version}
                    </p>
                  </div>
                </div>
              </div>

              {/* BUILDER CONFIGURATION */}

              <FormSection
                icon={<Code2 />}
                title="Flutter Build Configuration"
                description="Application configuration will be sent to your existing Flutter builder API."
              >
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="Application Name">
                    <Input
                      value={buildApp.appName}
                      disabled
                      className="bg-muted/40"
                    />
                  </Field>

                  <Field label="Package Name">
                    <Input
                      value={buildApp.packageName}
                      disabled
                      className="bg-muted/40 font-mono text-xs"
                    />
                  </Field>
                </div>

                <div className="rounded-xl border border-blue-100 bg-blue-50 p-4">
                  <div className="flex items-center gap-2 text-sm font-semibold text-blue-900">
                    <CheckCircle2 className="h-4 w-4" />
                    Flutter Project Connected
                  </div>

                  <p className="mt-2 text-sm font-medium text-blue-800">
                    my_flutter_app
                  </p>

                  <p className="mt-1 text-xs text-blue-700">
                    Configured Flutter project on the builder server.
                  </p>

                  <p className="mt-2 break-all text-[11px] text-blue-600">
                    API: {BUILDER_API_URL}/build-apk
                  </p>
                </div>
              </FormSection>

              {/* LAUNCHER ICON */}

              <FormSection
                icon={<ImageIcon />}
                title="Launcher Icon"
                description="Upload the PNG icon that will appear on the Android device."
              >
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/png,.png"
                  className="hidden"
                  onChange={(e) =>
                    handleIconChange(e.target.files?.[0] || null)
                  }
                />

                <div
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault();
                    handleIconChange(e.dataTransfer.files?.[0] || null);
                  }}
                  className="rounded-xl border-2 border-dashed border-indigo-200 bg-indigo-50/40 p-7 text-center transition hover:border-indigo-400"
                >
                  {iconPreview ? (
                    <div className="flex flex-col items-center">
                      <img
                        src={iconPreview}
                        alt="Launcher icon preview"
                        className="mb-3 h-24 w-24 rounded-2xl border bg-white object-cover shadow"
                      />

                      <p className="max-w-full break-all text-sm font-semibold">
                        {icon?.name}
                      </p>

                      <p className="mt-1 text-xs text-muted-foreground">
                        {icon ? formatFileSize(icon.size) : ""}
                      </p>
                    </div>
                  ) : (
                    <>
                      <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-xl bg-white text-indigo-600 shadow-sm">
                        <UploadCloud className="h-7 w-7" />
                      </div>

                      <p className="font-semibold">
                        Upload Launcher PNG
                      </p>

                      <p className="mt-1 text-xs text-muted-foreground">
                        Drag and drop your PNG file or browse from your device.
                      </p>
                    </>
                  )}

                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="mt-4 bg-background"
                    disabled={buildStatus === "building"}
                    onClick={() => fileRef.current?.click()}
                  >
                    <UploadCloud className="mr-2 h-4 w-4" />
                    {icon ? "Change Icon" : "Browse PNG"}
                  </Button>

                  <p className="mt-3 text-[11px] text-muted-foreground">
                    PNG format · Maximum 5 MB
                  </p>
                </div>

                {icon && (
                  <div className="flex items-center justify-between rounded-lg border bg-background p-3">
                    <div className="flex min-w-0 items-center gap-2">
                      <FileArchive className="h-5 w-5 shrink-0 text-violet-600" />
                      <span className="truncate text-xs font-medium">
                        {icon.name}
                      </span>
                    </div>

                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      disabled={buildStatus === "building"}
                      onClick={() => {
                        setIcon(null);
                        setIconPreview("");
                        if (fileRef.current) fileRef.current.value = "";
                      }}
                    >
                      <Trash2 className="h-4 w-4 text-rose-600" />
                    </Button>
                  </div>
                )}
              </FormSection>

              {/* ERROR */}

              {buildError && (
                <div
                  role="alert"
                  className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700"
                >
                  <div className="flex items-center gap-2 font-semibold">
                    <AlertCircle className="h-5 w-5" />
                    APK Build Error
                  </div>

                  <p className="mt-2 break-words text-xs leading-relaxed">
                    {buildError}
                  </p>
                </div>
              )}

              {/* BUILDING */}

              {buildStatus === "building" && (
                <div className="rounded-xl border border-indigo-200 bg-indigo-50 p-5">
                  <div className="flex items-center gap-3">
                    <Loader2 className="h-6 w-6 animate-spin text-indigo-600" />

                    <div>
                      <p className="text-sm font-bold text-indigo-900">
                        Building Android APK...
                      </p>

                      <p className="mt-1 text-xs text-indigo-700">
                        Flutter release build is running on the builder server.
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 h-2 overflow-hidden rounded-full bg-indigo-100">
                    <div className="h-full w-1/2 animate-pulse rounded-full bg-indigo-600" />
                  </div>

                  <p className="mt-2 text-[11px] text-indigo-700">
                    Please keep this window open. The build can take several minutes.
                  </p>
                </div>
              )}

              {/* SUCCESS */}

              {buildStatus === "success" && (
                
                <div
                  role="status"
                  className="space-y-4 rounded-xl border border-emerald-200 bg-emerald-50 p-5"
                >
                  <div className="flex items-center gap-3">
                    <div className="rounded-full bg-emerald-100 p-2 text-emerald-700">
                      <CheckCircle2 className="h-6 w-6" />
                    </div>

                    <div>
                      <p className="font-bold text-emerald-900">
                        APK Build Successful!
                      </p>

                      <p className="mt-1 text-xs text-emerald-700">
                        APK has been generated and linked to this application.
                      </p>
                    </div>
                  </div>

                  <div className="space-y-2 rounded-lg border border-emerald-200 bg-white p-3">
                    <InfoRow
                      label="Build ID"
                      value={buildId || "Not provided"}
                    />

                    <InfoRow
                      label="Filename"
                      value={buildFilename}
                      truncate
                    />

                    <InfoRow
                      label="APK Size"
                      value={formatFileSize(buildSize)}
                    />

                    <InfoRow
                      label="Version"
                      value={`v${buildApp.version}`}
                    />
                  </div>

                  <Button
                    type="button"
                    className="w-full bg-emerald-600 text-white hover:bg-emerald-700"
                    onClick={() => downloadAPK(buildUrl)}
                  >
                    <Download className="mr-2 h-4 w-4" />
                    Download Generated APK
                  </Button>
                </div>
              )}

              {/* EXISTING RELEASE */}

              {buildStatus !== "success" && buildApp.apkUrl && (
                <div className="rounded-xl border bg-muted/20 p-4">
                  <div className="flex items-center gap-2">
                    <FileCheck className="h-5 w-5 text-emerald-600" />
                    <p className="text-sm font-semibold">
                      Current APK Release
                    </p>
                  </div>

                  <p className="mt-2 truncate text-xs font-medium">
                    {buildApp.apkName}
                  </p>

                  <p className="mt-1 text-xs text-muted-foreground">
                    {buildApp.apkSize} · Latest saved release
                  </p>

                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="mt-3"
                    onClick={() => downloadAPK(buildApp.apkUrl)}
                  >
                    <Download className="mr-2 h-4 w-4" />
                    Download Existing APK
                  </Button>
                </div>
              )}
            </div>

            {/* BUILDER FOOTER */}

            <div className="flex flex-wrap justify-end gap-2 border-t bg-muted/10 px-6 py-4">
              <Button
                type="button"
                variant="outline"
                onClick={closeBuilder}
              >
                Close
              </Button>

              {buildStatus === "success" ? (
                <Button
                  type="button"
                  className="bg-indigo-600 text-white hover:bg-indigo-700"
                  onClick={resetBuilder}
                >
                  <RotateCcw className="mr-2 h-4 w-4" />
                  Build Again
                </Button>
              ) : (
                <Button
                  type="submit"
                  disabled={buildStatus === "building"}
                  className="bg-indigo-600 text-white hover:bg-indigo-700"
                >
                  {buildStatus === "building" ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Building APK...
                    </>
                  ) : (
                    <>
                      <Hammer className="mr-2 h-4 w-4" />
                      Build Android APK
                    </>
                  )}
                </Button>
              )}
            </div>
          </form>
        </Modal>
      )}

      {/* =====================================================
          APK VERSION HISTORY MODAL
      ===================================================== */}

      {historyApp && (
        <Modal onClose={() => setHistoryApp(null)} wide>
          <div className="flex items-center justify-between border-b px-6 py-5">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-violet-50 p-3 text-violet-600">
                <History className="h-6 w-6" />
              </div>

              <div>
                <h2 className="text-lg font-bold">APK Build History</h2>

                <p className="mt-1 text-xs text-muted-foreground">
                  {historyApp.appName} · {historyApp.packageName}
                </p>
              </div>
            </div>

            <Button
              variant="ghost"
              size="icon"
              onClick={() => setHistoryApp(null)}
            >
              <X className="h-5 w-5" />
            </Button>
          </div>

          <div className="max-h-[65vh] overflow-y-auto p-6">
            {historyLoading && historyApp.buildHistory.length === 0 ? (
              <div className="py-12 text-center">
                <Loader2 className="mx-auto h-6 w-6 animate-spin text-indigo-600" />

                <p className="mt-3 text-xs text-muted-foreground">
                  Loading build history...
                </p>
              </div>
            ) : historyApp.buildHistory.length > 0 ? (
              <div className="space-y-3">
                {historyApp.buildHistory.map((release, index) => (
                  <div
                    key={release.id}
                    className="rounded-xl border p-4 transition hover:border-indigo-200 hover:bg-muted/20"
                  >
                    <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                      <div className="flex min-w-0 items-start gap-3">
                        <div className="rounded-lg bg-violet-50 p-2.5 text-violet-600">
                          <FileArchive className="h-5 w-5" />
                        </div>

                        <div className="min-w-0">
                          <p className="break-all text-sm font-semibold">
                            {release.filename}
                          </p>

                          <p className="mt-1 text-xs text-muted-foreground">
                            Version v{release.version} · {release.createdAt}
                          </p>

                          <p className="mt-1 text-[11px] text-muted-foreground">
                            Build ID: {release.buildId || "Not provided"}
                          </p>

                          <p className="mt-1 text-[11px] text-muted-foreground">
                            Size: {formatFileSize(release.apkSize)}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        {index === 0 && (
                          <span className="rounded-full bg-emerald-50 px-2 py-1 text-[10px] font-semibold text-emerald-700">
                            Latest
                          </span>
                        )}

                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => downloadAPK(release.apkUrl)}
                        >
                          <Download className="mr-2 h-4 w-4" />
                          Download
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="py-12 text-center">
                <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-muted">
                  <History className="h-6 w-6 text-muted-foreground" />
                </div>

                <h3 className="font-semibold">No build history</h3>

                <p className="mt-1 text-xs text-muted-foreground">
                  Generate your first APK to see release history here.
                </p>

                <Button
                  className="mt-4 bg-indigo-600 text-white hover:bg-indigo-700"
                  size="sm"
                  onClick={() => {
                    const app = historyApp;
                    setHistoryApp(null);
                    openBuilder(app);
                  }}
                >
                  <Hammer className="mr-2 h-4 w-4" />
                  Build First APK
                </Button>
              </div>
            )}
          </div>

          <div className="flex justify-end border-t bg-muted/10 px-6 py-4">
            <Button
              variant="outline"
              onClick={() => setHistoryApp(null)}
            >
              Close
            </Button>
          </div>
        </Modal>
      )}

      {/* =====================================================
          NOTIFICATION MODAL
      ===================================================== */}

      {manageApp && (
        <Modal onClose={() => setManageApp(null)} wide>
          <div className="flex items-start justify-between border-b px-5 py-4">
            <div>
              <h2 className="text-lg font-bold">Manage Application</h2>
              <p className="mt-1 text-xs text-muted-foreground">{manageApp.appName} · {manageApp.clientName} · ID #{manageApp.id}</p>
            </div>
            <Button size="icon" variant="ghost" onClick={() => setManageApp(null)}><X className="h-4 w-4" /></Button>
          </div>

          <div className="flex gap-2 border-b px-5 py-3">
            <Button size="sm" variant={manageTab === "settings" ? "default" : "outline"} onClick={() => openManage(manageApp, "settings")}>
              <Settings2 className="mr-2 h-4 w-4" /> Feature Settings
            </Button>
            <Button size="sm" variant={manageTab === "users" ? "default" : "outline"} onClick={() => { setManageTab("users"); loadClientUsers(manageApp.id, 1, usersSearch); }}>
              <Users className="mr-2 h-4 w-4" /> App Users ({usersTotal})
            </Button>
          </div>

          {manageError && <div className="mx-5 mt-4 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">{manageError}</div>}

          {manageTab === "settings" ? (
            <form onSubmit={saveAppSettings} className="max-h-[70vh] space-y-5 overflow-y-auto p-5">
              {settingsLoading ? <div className="py-12 text-center text-sm text-muted-foreground"><Loader2 className="mx-auto mb-2 h-5 w-5 animate-spin" />Loading settings...</div> : <>
                <div>
                  <h3 className="mb-3 text-sm font-bold">Application Features</h3>
                  <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    {([
                      ["home", "Home Screen"], ["login", "Login"], ["database_access", "Database"],
                      ["photo", "Photo"], ["search", "Search"], ["report", "Reports"],
                      ["geotag", "Geotag"], ["ocr", "OCR"], ["sync", "Data Sync"]
                    ] as const).map(([key, label]) => (
                      <label key={key} className="flex cursor-pointer items-center justify-between rounded-lg border p-3 text-sm">
                        <span className="font-medium">{label}</span>
                        <input type="checkbox" className="h-4 w-4 accent-indigo-600" checked={Number(appSettings[key]) === 1} onChange={(e) => updateAppSetting(key, e.target.checked ? 1 : 0)} />
                      </label>
                    ))}
                  </div>
                </div>
                <div>
                  <h3 className="mb-3 text-sm font-bold">Update & Maintenance</h3>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <label className="flex items-center justify-between rounded-lg border p-3 text-sm"><span>Force Update</span><input type="checkbox" className="h-4 w-4 accent-indigo-600" checked={Number(appSettings.force_update) === 1} onChange={(e) => updateAppSetting("force_update", e.target.checked ? 1 : 0)} /></label>
                    <label className="flex items-center justify-between rounded-lg border p-3 text-sm"><span>Maintenance Mode</span><input type="checkbox" className="h-4 w-4 accent-indigo-600" checked={Number(appSettings.maintenance_mode) === 1} onChange={(e) => updateAppSetting("maintenance_mode", e.target.checked ? 1 : 0)} /></label>
                    <Field label="Reference Code (app login)"><Input value={appSettings.refercode || ""} maxLength={50} placeholder="DEMO123" onChange={(e) => updateAppSetting("refercode", e.target.value)} /></Field>
                    <Field label="Minimum App Version"><Input value={appSettings.minimum_version || ""} maxLength={50} placeholder="1.0.0" onChange={(e) => updateAppSetting("minimum_version", e.target.value)} /></Field>
                    <Field label="Update Message"><Input value={appSettings.update_message || ""} maxLength={5000} placeholder="Please update your application" onChange={(e) => updateAppSetting("update_message", e.target.value)} /></Field>
                    <div className="sm:col-span-2"><Field label="Maintenance Message"><textarea rows={3} maxLength={5000} value={appSettings.maintenance_message || ""} onChange={(e) => updateAppSetting("maintenance_message", e.target.value)} className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm" placeholder="Application is temporarily under maintenance." /></Field></div>
                  </div>
                </div>
                <div className="flex justify-end gap-2 border-t pt-4">
                  <Button type="button" variant="outline" onClick={() => setManageApp(null)}>Close</Button>
                  <Button type="submit" disabled={settingsSaving}><Save className="mr-2 h-4 w-4" />{settingsSaving ? "Saving..." : "Save Settings"}</Button>
                </div>
              </>}
            </form>
          ) : (
            <div className="max-h-[70vh] space-y-4 overflow-y-auto p-5">
              <form onSubmit={addClientUser} className="flex flex-col gap-2 rounded-xl border bg-muted/20 p-3 sm:flex-row">
                <div className="flex-1"><label className="mb-1 block text-xs font-semibold">Add Existing User ID</label><Input inputMode="numeric" value={newUserId} onChange={(e) => setNewUserId(e.target.value)} placeholder="Enter user ID" /></div>
                <div className="flex items-end"><Button type="submit" disabled={userSaving || !newUserId.trim()}><Plus className="mr-2 h-4 w-4" />{userSaving ? "Adding..." : "Add User"}</Button></div>
              </form>
              <div className="flex flex-col gap-2 sm:flex-row">
                <Input value={usersSearch} onChange={(e) => setUsersSearch(e.target.value)} placeholder="Search user ID or device..." />
                <Button variant="outline" onClick={() => loadClientUsers(manageApp.id, 1, usersSearch)}><Search className="mr-2 h-4 w-4" />Search</Button>
              </div>
              <div className="flex items-center justify-between text-xs text-muted-foreground"><span>{usersTotal} registered users</span><span>Page {usersPage} of {usersTotalPages}</span></div>
              {usersLoading ? <div className="py-10 text-center text-sm text-muted-foreground"><Loader2 className="mx-auto mb-2 h-5 w-5 animate-spin" />Loading users...</div> : users.length ? (
                <div className="overflow-x-auto rounded-lg border">
                  <table className="w-full min-w-[760px] text-left text-xs">
                    <thead className="bg-muted/50 text-muted-foreground"><tr><th className="p-3">User</th><th className="p-3">Device</th><th className="p-3">App / DB</th><th className="p-3">Last Seen</th><th className="p-3">Logins</th><th className="p-3">Status</th><th className="p-3 text-right">Actions</th></tr></thead>
                    <tbody>{users.map((user) => <tr key={user.id} className="border-t"><td className="p-3 font-semibold">{user.user_name || `#${user.user_id}`}<div className="mt-1 font-normal text-muted-foreground">{user.mobile || "—"}</div>{user.last_block_reason && <div className="mt-1 font-normal text-rose-600">Blocked: {user.last_block_reason}</div>}</td><td className="p-3"><div>{user.device_name || "Unknown device"}</div><div className="mt-1 max-w-[180px] truncate text-muted-foreground">{user.device_id || "—"}</div></td><td className="p-3">{user.app_version || "—"}<div className="mt-1 text-muted-foreground">DB: {user.database_version || "—"}</div></td><td className="p-3">{user.last_seen_at || "Never"}</td><td className="p-3">{user.login_count}</td><td className="p-3"><span className={`rounded-full px-2 py-1 font-semibold ${Number(user.is_active) === 1 ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-700"}`}>{Number(user.is_active) === 1 ? "Active" : "Disabled"}</span></td><td className="p-3"><div className="flex justify-end gap-1"><Button size="sm" variant="outline" onClick={() => toggleClientUser(user)}>{Number(user.is_active) === 1 ? "Disable" : "Enable"}</Button><Button size="icon" variant="ghost" onClick={() => deleteClientUser(user)} title="Remove user"><Trash2 className="h-4 w-4 text-rose-600" /></Button></div></td></tr>)}</tbody>
                  </table>
                </div>
              ) : <div className="rounded-lg border border-dashed py-10 text-center text-sm text-muted-foreground">No users found for this application.</div>}
              <div className="flex justify-end gap-2"><Button size="sm" variant="outline" disabled={usersPage <= 1 || usersLoading} onClick={() => loadClientUsers(manageApp.id, usersPage - 1, usersSearch)}>Previous</Button><Button size="sm" variant="outline" disabled={usersPage >= usersTotalPages || usersLoading} onClick={() => loadClientUsers(manageApp.id, usersPage + 1, usersSearch)}>Next</Button></div>
            </div>
          )}
        </Modal>
      )}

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
                  Compose a push notification for your application users.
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

              {/* LIVE PREVIEW */}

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

/* =========================================================
   REUSABLE COMPONENTS
========================================================= */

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
  icon: ReactNode;
  iconClass: string;
}) {
  return (
    <Card className="border-border/70 shadow-sm transition hover:shadow-md">
      <CardContent className="flex items-center justify-between gap-3 p-5">
        <div>
          <p className="text-xs font-medium text-muted-foreground">
            {title}
          </p>

          <h3 className="mt-2 text-3xl font-bold tracking-tight">
            {value}
          </h3>

          <p className="mt-1 text-[11px] text-muted-foreground">
            {description}
          </p>
        </div>

        <div className={`rounded-xl p-3 ${iconClass}`}>
          {icon}
        </div>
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
      <span className="shrink-0 text-muted-foreground">
        {label}
      </span>

      <span
        className={`text-right font-semibold ${
          truncate ? "max-w-[170px] truncate" : "break-all"
        }`}
      >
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
  children: ReactNode;
}) {
  return (
    <div className="space-y-2">
      <label className="text-xs font-semibold text-foreground">
        {label}
        {required && (
          <span className="ml-1 text-rose-500">*</span>
        )}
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
  icon: ReactNode;
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <section className="space-y-4">
      <div className="flex items-start gap-3 border-b pb-3">
        <div className="rounded-lg bg-indigo-50 p-2 text-indigo-600 [&_svg]:h-5 [&_svg]:w-5">
          {icon}
        </div>

        <div>
          <h3 className="text-sm font-bold">{title}</h3>

          <p className="mt-1 text-xs text-muted-foreground">
            {description}
          </p>
        </div>
      </div>

      {children}
    </section>
  );
}



function StatusBadge({ status }: { status: number }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${
        status === 1
          ? "bg-emerald-50 text-emerald-700"
          : "bg-rose-50 text-rose-700"
      }`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${
          status === 1 ? "bg-emerald-500" : "bg-rose-500"
        }`}
      />

      {status === 1 ? "Active" : "Inactive"}
    </span>
  );
}

function MenuItem({
  icon,
  label,
  onClick,
  danger = false,
}: {
  icon: ReactNode;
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
      <span className="h-4 w-4 [&_svg]:h-4 [&_svg]:w-4">
        {icon}
      </span>

      {label}
    </button>
  );
}

function Modal({
  children,
  onClose,
  wide = false,
}: {
  children: ReactNode;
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

function PaletteIcon() {
  return <Settings2 className="h-5 w-5" />;
}
