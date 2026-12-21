
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Languages,
  Save,
  RefreshCw,
  FileJson,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Search,
  ChevronRight,
  ChevronDown,
  LayoutDashboard,
  Folder,
  FolderOpen,
  Type,
  Code2,
  Eye,
  Hash,
  Globe,
  Layers3,
  PanelLeftClose,
  PanelLeftOpen,
  Settings2,
  X,
} from "lucide-react";

import {
  getLanguageJson,
  updateLanguageJson,
} from "./actions";

type JsonValue =
  | string
  | number
  | boolean
  | null
  | JsonObject
  | JsonValue[];

type JsonObject = {
  [key: string]: JsonValue;
};

const languages = [
  { code: "en", name: "English", native: "English", flag: "EN" },
  { code: "hi", name: "Hindi", native: "हिन्दी", flag: "HI" },
  { code: "mr", name: "Marathi", native: "मराठी", flag: "MR" },
];

const isObject = (value: JsonValue): value is JsonObject =>
  value !== null &&
  typeof value === "object" &&
  !Array.isArray(value);

const formatLabel = (key: string) =>
  key
    .replace(/([A-Z])/g, " $1")
    .replace(/[_-]/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());

function countKeys(value: JsonValue): number {
  if (Array.isArray(value)) {
    return value.reduce<number>(
      (total, item) => total + countKeys(item),
      0
    );
  }

  if (!isObject(value)) return 1;

  return Object.values(value).reduce<number>(
    (total, item) => total + countKeys(item),
    0
  );
}

function updateNestedValue(
  source: JsonObject,
  path: string[],
  value: JsonValue
): JsonObject {
  const result = structuredClone(source);
  let current: JsonObject = result;

  for (let i = 0; i < path.length - 1; i++) {
    const key = path[i];

    if (!isObject(current[key])) return result;

    current = current[key] as JsonObject;
  }

  if (path.length > 0) {
    current[path[path.length - 1]] = value;
  }

  return result;
}

function matchesSearch(
  data: JsonValue,
  search: string
): boolean {
  if (!search) return true;

  const query = search.toLowerCase();

  if (Array.isArray(data)) {
    return data.some((item) => matchesSearch(item, query));
  }

  if (isObject(data)) {
    return Object.entries(data).some(([key, value]) =>
      key.toLowerCase().includes(query) ||
      matchesSearch(value, query)
    );
  }

  return String(data ?? "").toLowerCase().includes(query);
}

function TranslationSection({
  data,
  path,
  onUpdate,
  search,
  depth = 0,
}: {
  data: JsonObject;
  path: string[];
  onUpdate: (path: string[], value: JsonValue) => void;
  search: string;
  depth?: number;
}) {
  const [expanded, setExpanded] = useState(depth === 0);

  const entries = Object.entries(data).filter(([key, value]) => {
    if (!search) return true;

    return (
      key.toLowerCase().includes(search.toLowerCase()) ||
      matchesSearch(value, search)
    );
  });

  if (!entries.length) return null;

  const nestedCount = entries.filter(([, value]) => isObject(value)).length;

  return (
    <div className="space-y-3">
      <button
        type="button"
        onClick={() => setExpanded(!expanded)}
        className="group flex w-full items-center justify-between rounded-xl border border-gray-200 bg-white px-4 py-3 text-left transition hover:border-blue-300 hover:bg-blue-50/40 dark:border-gray-700 dark:bg-gray-900 dark:hover:bg-gray-800"
      >
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600 dark:bg-blue-950/50">
            {expanded ? (
              <FolderOpen size={18} />
            ) : (
              <Folder size={18} />
            )}
          </div>

          <div className="min-w-0">
            <p className="text-sm font-semibold text-gray-800 dark:text-white">
              {formatLabel(path[path.length - 1] || "Section")}
            </p>

            <p className="mt-0.5 text-xs text-gray-400">
              {entries.length} items
              {nestedCount > 0 ? ` · ${nestedCount} nested sections` : ""}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="hidden rounded-md bg-gray-100 px-2 py-1 text-[10px] font-medium text-gray-500 dark:bg-gray-800 sm:inline">
            {expanded ? "COLLAPSE" : "EXPAND"}
          </span>

          {expanded ? (
            <ChevronDown size={17} className="text-gray-400" />
          ) : (
            <ChevronRight size={17} className="text-gray-400" />
          )}
        </div>
      </button>

      {expanded && (
        <div className="ml-3 space-y-3 border-l-2 border-blue-100 pl-4 dark:border-gray-700">
          {entries.map(([key, value]) => {
            const currentPath = [...path, key];

            if (isObject(value)) {
              return (
                <TranslationSection
                  key={currentPath.join(".")}
                  data={value}
                  path={currentPath}
                  onUpdate={onUpdate}
                  search={search}
                  depth={depth + 1}
                />
              );
            }

            if (Array.isArray(value)) {
              return (
                <div
                  key={currentPath.join(".")}
                  className="rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-900"
                >
                  <div className="mb-3 flex items-center gap-2">
                    <Layers3 size={16} className="text-blue-500" />
                    <label className="text-sm font-semibold">
                      {formatLabel(key)}
                    </label>
                  </div>

                  <textarea
                    key={currentPath.join(".") + JSON.stringify(value)}
                    defaultValue={JSON.stringify(value, null, 2)}
                    onBlur={(event) => {
                      try {
                        const parsed = JSON.parse(event.target.value);
                        onUpdate(currentPath, parsed);
                        event.target.setCustomValidity("");
                      } catch {
                        event.target.setCustomValidity("Invalid JSON array.");
                        event.target.reportValidity();
                      }
                    }}
                    className="min-h-24 w-full rounded-lg border border-gray-200 bg-gray-50 p-3 font-mono text-xs outline-none focus:border-blue-500 dark:border-gray-700 dark:bg-gray-800"
                  />
                </div>
              );
            }

            return (
              <div
                key={currentPath.join(".")}
                className="group rounded-xl border border-gray-200 bg-white p-4 transition hover:border-blue-300 dark:border-gray-700 dark:bg-gray-900"
              >
                <div className="grid grid-cols-1 gap-3 lg:grid-cols-[minmax(160px,0.8fr)_minmax(200px,2fr)] lg:items-center">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gray-100 text-gray-500 dark:bg-gray-800">
                        <Type size={15} />
                      </div>

                      <div className="min-w-0">
                        <p className="break-words text-sm font-semibold text-gray-800 dark:text-gray-100">
                          {formatLabel(key)}
                        </p>
                        <p className="text-[10px] text-gray-400">
                          Translation value
                        </p>
                      </div>
                    </div>

                    <p className="mt-2 break-all pl-1 text-[10px] text-gray-400">
                      {currentPath.join(" / ")}
                    </p>
                  </div>

                  <div>
                    {typeof value === "boolean" ? (
                      <select
                        value={String(value)}
                        onChange={(event) =>
                          onUpdate(currentPath, event.target.value === "true")
                        }
                        className="w-full rounded-lg border border-gray-200 bg-gray-50 px-3 py-2.5 text-sm outline-none focus:border-blue-500 dark:border-gray-700 dark:bg-gray-800"
                      >
                        <option value="true">True</option>
                        <option value="false">False</option>
                      </select>
                    ) : (
                      <input
                        type="text"
                        value={value === null ? "" : String(value)}
                        onChange={(event) =>
                          onUpdate(
                            currentPath,
                            value === null ? event.target.value : (
                              typeof value === "number"
                                ? Number(event.target.value)
                                : event.target.value
                            )
                          )
                        }
                        className="w-full rounded-lg border border-gray-200 bg-gray-50 px-3 py-2.5 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-500/10 dark:border-gray-700 dark:bg-gray-800 dark:text-white dark:focus:bg-gray-900"
                        placeholder={`Enter ${formatLabel(key)}`}
                      />
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default function LanguageEditorPage() {
  const [language, setLanguage] = useState("en");
  const [jsonData, setJsonData] = useState<JsonObject>({});
  const [jsonText, setJsonText] = useState("");

  const [selectedPage, setSelectedPage] = useState("");
  const [pageSearch, setPageSearch] = useState("");
  const [fieldSearch, setFieldSearch] = useState("");

  const [rawMode, setRawMode] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const pages = useMemo(
    () => Object.keys(jsonData),
    [jsonData]
  );

  const selectedData = selectedPage
    ? jsonData[selectedPage]
    : undefined;

  const totalKeys = useMemo(
    () => countKeys(jsonData),
    [jsonData]
  );

  const loadJson = useCallback(async (code: string) => {
    setLoading(true);
    setError("");
    setMessage("");

    try {
      const result = await getLanguageJson(code);

      if (!result.success) {
        throw new Error(result.error);
      }

      if (!isObject(result.data as JsonValue)) {
        throw new Error("JSON root must be an object.");
      }

      const data = result.data as JsonObject;

      setJsonData(data);
      setJsonText(JSON.stringify(data, null, 2));
      setSelectedPage(Object.keys(data)[0] || "");
      setDirty(false);
    } catch (err) {
      setJsonData({});
      setJsonText("");
      setError(
        err instanceof Error ? err.message : "Unable to load JSON."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadJson("en");
  }, [loadJson]);

  const changeLanguage = (code: string) => {
    if (code === language) return;

    if (dirty && !window.confirm("Discard unsaved changes?")) {
      return;
    }

    setLanguage(code);
    setRawMode(false);
    setPageSearch("");
    setFieldSearch("");
    loadJson(code);
  };

  const updateValue = (path: string[], value: JsonValue) => {
    const updated = updateNestedValue(jsonData, path, value);

    setJsonData(updated);
    setJsonText(JSON.stringify(updated, null, 2));
    setDirty(true);
    setMessage("");
    setError("");
  };

  const handleRawChange = (value: string) => {
    setJsonText(value);
    setDirty(true);
    setMessage("");
    setError("");

    try {
      const parsed = JSON.parse(value);

      if (isObject(parsed)) {
        setJsonData(parsed);
      }
    } catch {
      // Keep last valid visual data.
    }
  };

  const formatJson = () => {
    try {
      const parsed = JSON.parse(jsonText);

      if (!isObject(parsed)) {
        throw new Error("JSON root must be an object.");
      }

      setJsonData(parsed);
      setJsonText(JSON.stringify(parsed, null, 2));
      setError("");
      setMessage("JSON formatted successfully.");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Invalid JSON format."
      );
      setMessage("");
    }
  };

  const saveJson = async () => {
    setSaving(true);
    setError("");
    setMessage("");

    try {
      const parsed = JSON.parse(jsonText);

      if (!isObject(parsed)) {
        throw new Error("JSON root must be an object.");
      }

      const result = await updateLanguageJson(language, jsonText);

      if (!result.success) {
        throw new Error(result.error);
      }

      setJsonData(parsed);
      setJsonText(JSON.stringify(parsed, null, 2));
      setDirty(false);

      setMessage(
        result.message ??
        `${language.toUpperCase()}.json updated successfully.`
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to save JSON."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleReload = () => {
    if (dirty && !window.confirm("Discard changes and reload?")) {
      return;
    }

    loadJson(language);
  };

  const filteredPages = pages.filter((page) =>
    formatLabel(page).toLowerCase().includes(pageSearch.toLowerCase())
  );

  return (
    <div className="min-h-screen space-y-6 bg-[#f7f8fc] p-4 text-gray-900 dark:bg-gray-950 dark:text-white md:p-7">

      {/* Page Header */}
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="mb-2 flex items-center gap-2 text-xs font-bold tracking-[0.12em] text-blue-600">
            <Settings2 size={16} />
            APPLICATION CONFIGURATION
          </div>

          <h1 className="text-2xl font-bold tracking-tight md:text-3xl">
            Language Management
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Manage translations, pages and application content.
          </p>
        </div>

        <div className="flex items-center gap-3 rounded-xl border border-gray-200 bg-white px-4 py-3 shadow-sm dark:border-gray-700 dark:bg-gray-900">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 text-blue-600 dark:bg-blue-950/50">
            <FileJson size={21} />
          </div>

          <div>
            <p className="text-[11px] text-gray-400">CURRENT FILE</p>
            <p className="text-sm font-bold">{language}.json</p>
            <p className="text-[10px] text-gray-400">public/locales</p>
          </div>
        </div>
      </header>

      {/* Language Selection */}
      <section className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-800 dark:bg-gray-900 md:p-5">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-sm font-bold">Available Languages</h2>
            <p className="mt-1 text-xs text-gray-500">
              Choose the language file you want to manage.
            </p>
          </div>

          <Globe size={19} className="text-gray-400" />
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {languages.map((item) => (
            <button
              key={item.code}
              type="button"
              disabled={loading || saving}
              onClick={() => changeLanguage(item.code)}
              className={`group flex items-center justify-between rounded-xl border p-4 text-left transition ${
                language === item.code
                  ? "border-blue-500 bg-blue-50/70 ring-1 ring-blue-500/20 dark:border-blue-500 dark:bg-blue-950/30"
                  : "border-gray-200 bg-white hover:border-blue-300 hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-900 dark:hover:bg-gray-800"
              }`}
            >
              <div className="flex items-center gap-3">
                <div className={`flex h-10 w-10 items-center justify-center rounded-lg text-xs font-bold ${
                  language === item.code
                    ? "bg-blue-600 text-white"
                    : "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-300"
                }`}>
                  {item.flag}
                </div>

                <div>
                  <p className="text-sm font-bold">{item.name}</p>
                  <p className="mt-1 text-xs text-gray-500">
                    {item.native} · {item.code}.json
                  </p>
                </div>
              </div>

              {language === item.code && (
                <CheckCircle2 size={19} className="text-blue-600" />
              )}
            </button>
          ))}
        </div>
      </section>

      {/* Overview Cards */}
      <section className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-800 dark:bg-gray-900">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-gray-500">Total Pages</p>
            <LayoutDashboard size={18} className="text-blue-500" />
          </div>
          <p className="mt-2 text-2xl font-bold">{pages.length}</p>
          <p className="mt-1 text-[11px] text-gray-400">Application sections</p>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-800 dark:bg-gray-900">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-gray-500">Translation Keys</p>
            <Hash size={18} className="text-violet-500" />
          </div>
          <p className="mt-2 text-2xl font-bold">{totalKeys}</p>
          <p className="mt-1 text-[11px] text-gray-400">Total nested values</p>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-800 dark:bg-gray-900">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-gray-500">File Status</p>
            {dirty ? (
              <AlertCircle size={18} className="text-orange-500" />
            ) : (
              <CheckCircle2 size={18} className="text-green-500" />
            )}
          </div>
          <p className={`mt-2 text-lg font-bold ${dirty ? "text-orange-500" : "text-green-600"}`}>
            {dirty ? "Unsaved Changes" : "Up to Date"}
          </p>
          <p className="mt-1 text-[11px] text-gray-400">
            {dirty ? "Please save your changes" : "All changes saved"}
          </p>
        </div>
      </section>

      {/* Main Translation Workspace */}
      <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm dark:border-gray-800 dark:bg-gray-900">

        {/* Editor Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-gray-200 px-4 py-4 dark:border-gray-800 md:px-5">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-gray-200 text-gray-500 hover:bg-gray-100 dark:border-gray-700 dark:hover:bg-gray-800"
              title="Toggle sidebar"
            >
              {sidebarOpen ? (
                <PanelLeftClose size={17} />
              ) : (
                <PanelLeftOpen size={17} />
              )}
            </button>

            <div>
              <h2 className="text-base font-bold">Translation Workspace</h2>
              <p className="mt-0.5 text-xs text-gray-500">
                Edit and organize your application translations.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleReload}
              disabled={loading || saving}
              className="flex items-center gap-2 rounded-lg border border-gray-200 px-3 py-2 text-xs font-semibold text-gray-600 transition hover:bg-gray-50 disabled:opacity-50 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800"
            >
              <RefreshCw size={14} />
              Reload
            </button>

            <button
              type="button"
              onClick={() => setRawMode(!rawMode)}
              disabled={loading}
              className="flex items-center gap-2 rounded-lg border border-gray-200 px-3 py-2 text-xs font-semibold text-gray-600 transition hover:bg-gray-50 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800"
            >
              {rawMode ? <Eye size={14} /> : <Code2 size={14} />}
              {rawMode ? "Visual Editor" : "Raw JSON"}
            </button>

            {rawMode && (
              <button
                type="button"
                onClick={formatJson}
                className="flex items-center gap-2 rounded-lg border border-gray-200 px-3 py-2 text-xs font-semibold text-gray-600 hover:bg-gray-50 dark:border-gray-700 dark:hover:bg-gray-800"
              >
                <FileJson size={14} />
                Format
              </button>
            )}

            <button
              type="button"
              onClick={saveJson}
              disabled={loading || saving || !dirty}
              className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {saving ? (
                <Loader2 size={15} className="animate-spin" />
              ) : (
                <Save size={15} />
              )}
              {saving ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </div>

        {/* Status */}
        {(message || error) && (
          <div className="space-y-2 px-5 pt-4">
            {message && (
              <div className="flex items-center gap-2 rounded-lg border border-green-200 bg-green-50 px-3 py-3 text-xs text-green-700 dark:border-green-900 dark:bg-green-950/30 dark:text-green-400">
                <CheckCircle2 size={16} />
                {message}
                <button
                  type="button"
                  onClick={() => setMessage("")}
                  className="ml-auto"
                >
                  <X size={15} />
                </button>
              </div>
            )}

            {error && (
              <div className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-3 text-xs text-red-700 dark:border-red-900 dark:bg-red-950/30 dark:text-red-400">
                <AlertCircle size={16} />
                {error}
                <button
                  type="button"
                  onClick={() => setError("")}
                  className="ml-auto"
                >
                  <X size={15} />
                </button>
              </div>
            )}
          </div>
        )}

        {/* Editor Content */}
        {loading ? (
          <div className="flex h-[500px] items-center justify-center gap-3 text-sm text-gray-500">
            <Loader2 size={20} className="animate-spin text-blue-600" />
            Loading {language}.json...
          </div>
        ) : rawMode ? (
          <div className="p-4 md:p-5">
            <div className="mb-3 flex items-center gap-2 text-xs text-gray-500">
              <Code2 size={15} />
              Raw JSON Editor
              <span className="ml-auto">{language}.json</span>
            </div>

            <textarea
              value={jsonText}
              onChange={(event) => handleRawChange(event.target.value)}
              spellCheck={false}
              className="min-h-[600px] w-full rounded-xl border border-gray-700 bg-[#111827] p-5 font-mono text-sm leading-7 text-green-400 outline-none focus:border-blue-500"
            />
          </div>
        ) : (
          <div className={`grid min-h-[620px] ${
            sidebarOpen
              ? "grid-cols-1 lg:grid-cols-[260px_minmax(0,1fr)]"
              : "grid-cols-1"
          }`}>

            {/* Page Navigation */}
            {sidebarOpen && (
              <aside className="border-b border-gray-200 bg-[#fafbfe] p-4 dark:border-gray-800 dark:bg-gray-950/40 lg:border-b-0 lg:border-r">
                <div className="mb-4 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <LayoutDashboard size={16} className="text-blue-600" />
                    <h3 className="text-xs font-bold uppercase tracking-wider text-gray-600 dark:text-gray-300">
                      Application Pages
                    </h3>
                  </div>

                  <span className="rounded-md bg-gray-200 px-2 py-1 text-[10px] font-bold text-gray-600 dark:bg-gray-800 dark:text-gray-300">
                    {pages.length}
                  </span>
                </div>

                <div className="relative mb-4">
                  <Search
                    size={15}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                  />
                  <input
                    value={pageSearch}
                    onChange={(event) => setPageSearch(event.target.value)}
                    placeholder="Search application pages..."
                    className="w-full rounded-lg border border-gray-200 bg-white py-2.5 pl-9 pr-3 text-xs outline-none transition focus:border-blue-500 dark:border-gray-700 dark:bg-gray-900"
                  />
                </div>

                <div className="space-y-1">
                  {filteredPages.map((page) => {
                    const active = selectedPage === page;

                    return (
                      <button
                        key={page}
                        type="button"
                        onClick={() => {
                          setSelectedPage(page);
                          setFieldSearch("");
                        }}
                        className={`flex w-full items-center gap-3 rounded-lg px-3 py-3 text-left transition ${
                          active
                            ? "bg-blue-600 text-white shadow-sm"
                            : "text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800"
                        }`}
                      >
                        <Folder size={16} />

                        <span className="min-w-0 flex-1 truncate text-xs font-semibold">
                          {formatLabel(page)}
                        </span>

                        {active && (
                          <ChevronRight size={15} />
                        )}
                      </button>
                    );
                  })}

                  {filteredPages.length === 0 && (
                    <div className="py-8 text-center text-xs text-gray-400">
                      No pages found.
                    </div>
                  )}
                </div>

                <div className="mt-8 rounded-xl border border-blue-100 bg-blue-50/70 p-3 dark:border-blue-900/50 dark:bg-blue-950/20">
                  <div className="flex items-center gap-2 text-blue-700 dark:text-blue-400">
                    <FileJson size={15} />
                    <span className="text-[11px] font-bold">SOURCE FILE</span>
                  </div>

                  <p className="mt-2 break-all text-[11px] text-gray-500">
                    public/locales/{language}.json
                  </p>
                </div>
              </aside>
            )}

            {/* Translation Content */}
            <main className="min-w-0 p-4 md:p-6">
              {selectedPage && selectedData && isObject(selectedData) ? (
                <>
                  {/* Breadcrumb and Page Header */}
                  <div className="mb-6 border-b border-gray-100 pb-5 dark:border-gray-800">
                    <div className="mb-3 flex items-center gap-2 text-[11px] text-gray-400">
                      <span>Application</span>
                      <ChevronRight size={12} />
                      <span>Pages</span>
                      <ChevronRight size={12} />
                      <span className="font-semibold text-blue-600">
                        {formatLabel(selectedPage)}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-4">
                      <div>
                        <h3 className="text-xl font-bold">
                          {formatLabel(selectedPage)}
                        </h3>
                        <p className="mt-1 text-xs text-gray-500">
                          Manage all translation sections and values for this page.
                        </p>
                      </div>

                      <div className="flex items-center gap-2 rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 dark:border-gray-700 dark:bg-gray-800">
                        <Hash size={14} className="text-blue-500" />
                        <span className="text-xs font-semibold">
                          {countKeys(selectedData)} keys
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Search within current page */}
                  <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h4 className="text-sm font-bold">Translation Details</h4>
                      <p className="mt-1 text-[11px] text-gray-400">
                        Edit the values below. Changes are saved together.
                      </p>
                    </div>

                    <div className="relative w-full sm:w-64">
                      <Search
                        size={15}
                        className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                      />
                      <input
                        value={fieldSearch}
                        onChange={(event) => setFieldSearch(event.target.value)}
                        placeholder="Search translation keys..."
                        className="w-full rounded-lg border border-gray-200 bg-gray-50 py-2.5 pl-9 pr-3 text-xs outline-none focus:border-blue-500 dark:border-gray-700 dark:bg-gray-800"
                      />
                    </div>
                  </div>

                  <TranslationSection
                    data={selectedData}
                    path={[selectedPage]}
                    onUpdate={updateValue}
                    search={fieldSearch}
                  />
                </>
              ) : (
                <div className="flex h-96 flex-col items-center justify-center text-center">
                  <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-gray-100 text-gray-400 dark:bg-gray-800">
                    <Folder size={30} />
                  </div>
                  <h3 className="text-sm font-bold">Select an application page</h3>
                  <p className="mt-1 text-xs text-gray-400">
                    Choose a page from the navigation to edit translations.
                  </p>
                </div>
              )}
            </main>
          </div>
        )}

        {/* Bottom Status Bar */}
        <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-gray-200 bg-gray-50 px-4 py-3 dark:border-gray-800 dark:bg-gray-950/40 md:px-5">
          <div className="flex items-center gap-2 text-[11px] text-gray-500">
            <FileJson size={14} />
            <span>public/locales/{language}.json</span>
          </div>

          <div className={`flex items-center gap-2 text-[11px] font-semibold ${
            dirty ? "text-orange-500" : "text-green-600"
          }`}>
            <span className={`h-2 w-2 rounded-full ${
              dirty ? "bg-orange-500" : "bg-green-500"
            }`} />
            {dirty ? "Unsaved changes" : "All changes saved"}
          </div>
        </footer>
      </section>
    </div>
  );
}
