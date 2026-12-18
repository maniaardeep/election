
"use client";

import { useEffect, useState } from "react";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";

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
        headers: {
          Accept: "application/json",
        },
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

  if (loading) {
    return (
      <div className="space-y-6">
        <PageHeader
          title="User Profile"
          description="Manage your personal profile information."
        />
        <Card>
          <CardContent className="p-6 text-sm text-muted-foreground">
            Loading profile...
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="space-y-6">
        <PageHeader
          title="User Profile"
          description="Manage your personal profile information."
        />
        <Card>
          <CardContent className="p-6">
            <p className="text-sm text-destructive">
              {error || "Profile not available."}
            </p>
            <Button
              className="mt-4"
              variant="outline"
              onClick={fetchProfile}
            >
              Retry
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="User Profile"
        description="Manage your personal profile information."
      />

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Profile Card */}
        <Card className="lg:col-span-1">
          <CardContent className="p-5 text-center">
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-primary/10 text-2xl font-bold text-primary">
              {initials}
            </div>

            <h2 className="mt-3 text-lg font-semibold">
              {user.name}
            </h2>

            <p className="text-sm text-muted-foreground">
              {user.email}
            </p>

            <p className="mt-2 text-sm text-muted-foreground">
              {user.role}
            </p>

            <p className="mt-1 text-xs text-muted-foreground">
              Account: {user.status}
            </p>
          </CardContent>
        </Card>

        {/* Edit Profile */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Bio & Info</CardTitle>
          </CardHeader>

          <CardContent className="space-y-4">
            {error && (
              <div className="rounded-md border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">
                {error}
              </div>
            )}

            {success && (
              <div className="rounded-md border border-green-500/30 bg-green-500/5 p-3 text-sm text-green-700">
                {success}
              </div>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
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

            <Input
              label="Email"
              type="email"
              value={user.email}
              readOnly
            />

            <Input
              label="Bio"
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Enter your bio"
            />

            <Input
              label="Location"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="Enter your location"
            />

            <div className="flex justify-end">
              <Button
                onClick={updateProfile}
                disabled={saving}
              >
                {saving ? "Saving..." : "Save Changes"}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
