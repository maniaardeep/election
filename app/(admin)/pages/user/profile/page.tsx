
"use client";

import { useEffect, useState } from "react";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  UserRound,
  Mail,
  MapPin,
  ShieldCheck,
  Edit3,
  Save,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  Loader2,
  BriefcaseBusiness,
  Fingerprint,
  ArrowUpRight,
  LockKeyhole,
  CircleUserRound,
  AtSign,
} from "lucide-react";

interface UserProfile {
  id: number;
  name: string;
  first_name?: string;
  last_name?: string;
  email: string;
  bio?: string | null;
  location?: string | null;
  status: string;
  role: string;
}

const API_BASE =
  "https://zenithtechnologyservices.com/smiti-software/api/auth";

export default function UserProfilePage() {
  const [user, setUser] = useState<UserProfile | null>(null);

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [bio, setBio] = useState("");
  const [location, setLocation] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchProfile = async () => {
    try {
      setError("");

      const response = await fetch(`${API_BASE}/profile.php`, {
        method: "GET",
        credentials: "include",
        headers: { Accept: "application/json" },
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to fetch profile.");
      }

      const profile: UserProfile = result.user;

      setUser(profile);

      setFirstName(
        profile.first_name ??
          profile.name?.trim().split(/\s+/)[0] ??
          ""
      );

      setLastName(
        profile.last_name ??
          profile.name?.trim().split(/\s+/).slice(1).join(" ") ??
          ""
      );

      setBio(profile.bio || "");
      setLocation(profile.location || "");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchProfile();
  }, []);

  const updateProfile = async () => {
    setError("");
    setSuccess("");

    if (!firstName.trim()) {
      setError("First name is required.");
      return;
    }

    try {
      setSaving(true);

      const response = await fetch(
        `${API_BASE}/profile-update.php`,
        {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify({
            first_name: firstName.trim(),
            last_name: lastName.trim(),
            bio: bio.trim(),
            location: location.trim(),
          }),
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Profile update failed.");
      }

      setUser(result.user);
      setFirstName(result.user.first_name || "");
      setLastName(result.user.last_name || "");
      setBio(result.user.bio || "");
      setLocation(result.user.location || "");

      setSuccess(result.message || "Profile updated successfully.");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setSaving(false);
    }
  };

  const initials =
    user?.name
      ?.trim()
      .split(/\s+/)
      .map((part) => part[0])
      .join("")
      .slice(0, 2)
      .toUpperCase() || "U";

  const isActive = user?.status?.toLowerCase() === "active";

  if (loading) {
    return (
      <div className="space-y-6">
        <PageHeader
          title="My Profile"
          description="Manage your personal information and account settings."
        />
        <Card>
          <CardContent className="flex min-h-64 items-center justify-center">
            <Loader2 className="h-7 w-7 animate-spin text-primary" />
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="space-y-6">
        <PageHeader
          title="My Profile"
          description="Manage your personal information and account settings."
        />
        <Card>
          <CardContent className="flex min-h-64 flex-col items-center justify-center p-6 text-center">
            <AlertCircle className="h-9 w-9 text-destructive" />
            <p className="mt-3 text-sm text-destructive">
              {error || "Profile not available."}
            </p>
            <Button
              className="mt-4"
              variant="outline"
              onClick={() => {
                setLoading(true);
                fetchProfile();
              }}
            >
              <RefreshCw className="mr-2 h-4 w-4" />
              Retry
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-10">
      <PageHeader
        title="My Profile"
        description="Manage your personal information and account settings."
      />

      {/* Top Profile Identity */}
      <div className="overflow-hidden rounded-xl border bg-card">
        <div className="flex flex-col gap-5 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-7">
          <div className="flex items-center gap-4">
            <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-xl bg-slate-900 text-2xl font-bold text-white shadow-sm dark:bg-slate-100 dark:text-slate-900">
              {initials}
            </div>

            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-xl font-bold tracking-tight">
                  {user.name}
                </h2>

                {isActive && (
                  <span className="rounded-md bg-emerald-50 px-2 py-1 text-[10px] font-bold uppercase tracking-wide text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400">
                    Active
                  </span>
                )}
              </div>

              <p className="mt-1 text-sm text-muted-foreground">
                {user.email}
              </p>

              <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                <span className="inline-flex items-center gap-1.5">
                  <BriefcaseBusiness className="h-3.5 w-3.5" />
                  {user.role}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Fingerprint className="h-3.5 w-3.5" />
                  ID: #{user.id}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 self-start rounded-lg border px-3 py-2 sm:self-center">
            <ShieldCheck className="h-4 w-4 text-emerald-600" />
            <span className="text-xs font-medium">
              Account verified
            </span>
          </div>
        </div>

        <div className="grid border-t bg-muted/20 sm:grid-cols-3">
          <div className="flex items-center gap-3 border-b px-5 py-4 sm:border-b-0 sm:border-r">
            <div className="rounded-lg bg-background p-2">
              <UserRound className="h-4 w-4 text-muted-foreground" />
            </div>
            <div>
              <p className="text-[11px] text-muted-foreground">
                Profile Name
              </p>
              <p className="mt-0.5 text-sm font-semibold">
                {user.name}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 border-b px-5 py-4 sm:border-b-0 sm:border-r">
            <div className="rounded-lg bg-background p-2">
              <BriefcaseBusiness className="h-4 w-4 text-muted-foreground" />
            </div>
            <div>
              <p className="text-[11px] text-muted-foreground">
                Account Role
              </p>
              <p className="mt-0.5 text-sm font-semibold">
                {user.role}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 px-5 py-4">
            <div className="rounded-lg bg-background p-2">
              <ShieldCheck className="h-4 w-4 text-muted-foreground" />
            </div>
            <div>
              <p className="text-[11px] text-muted-foreground">
                Account Status
              </p>
              <p className="mt-0.5 text-sm font-semibold">
                {user.status}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">

        {/* Edit Profile */}
        <Card className="overflow-hidden rounded-xl shadow-sm">
          <div className="flex items-center justify-between border-b px-5 py-5 sm:px-7">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-muted p-2.5">
                <Edit3 className="h-4 w-4" />
              </div>
              <div>
                <h3 className="font-semibold">Edit Profile</h3>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  Update your personal details
                </p>
              </div>
            </div>
            <span className="hidden text-xs text-muted-foreground sm:block">
              Personal settings
            </span>
          </div>

          <CardContent className="space-y-7 p-5 sm:p-7">
            {error && (
              <div className="flex items-center gap-2 rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">
                <AlertCircle className="h-4 w-4 shrink-0" />
                {error}
              </div>
            )}

            {success && (
              <div className="flex items-center gap-2 rounded-lg border border-emerald-500/30 bg-emerald-500/5 p-3 text-sm text-emerald-700 dark:text-emerald-400">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                {success}
              </div>
            )}

            {/* Personal Details */}
            <section>
              <div className="mb-5 flex items-center gap-2 border-b pb-3">
                <UserRound className="h-4 w-4 text-muted-foreground" />
                <h4 className="text-sm font-semibold">
                  Personal Details
                </h4>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <Input
                  label="First Name"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  placeholder="Enter first name"
                />

                <Input
                  label="Last Name"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  placeholder="Enter last name"
                />
              </div>
            </section>

            {/* Contact Details */}
            <section>
              <div className="mb-5 flex items-center gap-2 border-b pb-3">
                <Mail className="h-4 w-4 text-muted-foreground" />
                <h4 className="text-sm font-semibold">
                  Contact Details
                </h4>
              </div>

              <div className="space-y-5">
                <div className="space-y-2">
                  <Input
                    label="Email Address"
                    type="email"
                    value={user.email}
                    readOnly
                  />
                  <p className="text-xs text-muted-foreground">
                    <LockKeyhole className="mr-1 inline h-3 w-3" />
                    Email address is read-only.
                  </p>
                </div>

                <Input
                  label="Location"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="Enter your city or location"
                />
              </div>
            </section>

            {/* About */}
            <section>
              <div className="mb-5 flex items-center gap-2 border-b pb-3">
                <AtSign className="h-4 w-4 text-muted-foreground" />
                <h4 className="text-sm font-semibold">
                  About Me
                </h4>
              </div>

              <Input
                label="Bio"
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Write something about yourself"
              />
            </section>

            <div className="flex flex-col-reverse gap-3 border-t pt-5 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs text-muted-foreground">
                Your changes will be saved securely.
              </p>

              <Button
                onClick={updateProfile}
                disabled={saving}
                className="min-w-36"
              >
                {saving ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Save className="mr-2 h-4 w-4" />
                    Save Changes
                  </>
                )}
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Right Sidebar */}
        <div className="space-y-5">

          {/* Account Summary */}
          <Card className="overflow-hidden rounded-xl shadow-sm">
            <div className="border-b px-5 py-4">
              <h3 className="text-sm font-semibold">
                Account Information
              </h3>
              <p className="mt-1 text-xs text-muted-foreground">
                Overview of your account
              </p>
            </div>

            <CardContent className="space-y-5 p-5">
              <div>
                <p className="text-xs text-muted-foreground">
                  User ID
                </p>
                <p className="mt-1 text-sm font-semibold">
                  #{user.id}
                </p>
              </div>

              <div className="border-t pt-4">
                <p className="text-xs text-muted-foreground">
                  Registered Email
                </p>
                <p className="mt-1 break-all text-sm font-medium">
                  {user.email}
                </p>
              </div>

              <div className="border-t pt-4">
                <p className="text-xs text-muted-foreground">
                  Role
                </p>
                <p className="mt-1 text-sm font-medium">
                  {user.role}
                </p>
              </div>

              <div className="border-t pt-4">
                <p className="text-xs text-muted-foreground">
                  Location
                </p>
                <p className="mt-1 text-sm font-medium">
                  {location || "Not provided"}
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Security Card */}
          <Card className="rounded-xl shadow-sm">
            <CardContent className="p-5">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400">
                  <ShieldCheck className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold">
                    Security Status
                  </h3>
                  <p className="mt-0.5 text-xs text-emerald-600">
                    Account session active
                  </p>
                </div>
              </div>

              <div className="mt-4 rounded-lg bg-muted/50 p-3">
                <p className="text-xs leading-5 text-muted-foreground">
                  Your profile is connected to your authenticated account. Keep your login credentials private.
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Refresh Profile */}
          <Button
            variant="outline"
            className="w-full"
            onClick={() => {
              setLoading(true);
              fetchProfile();
            }}
          >
            <RefreshCw className="mr-2 h-4 w-4" />
            Refresh Profile
          </Button>
        </div>
      </div>
    </div>
  );
}
