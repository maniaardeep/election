
"use client";

import { useState } from "react";

import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

import {
  Bell,
  Send,
  Smartphone,
  MessageSquare,
  CheckCircle,
  AlertCircle,
  Loader2,
  RotateCcw,
  ShieldCheck,
  Info,
} from "lucide-react";

const API_URL = process.env.NEXT_PUBLIC_PHP_API_URL;

interface NotificationResponse {
  success: boolean;
  message: string;
  total_tokens?: number;
  sent?: number;
  failed?: number;
}

export default function PushNotificationPage() {
  const [title, setTitle] = useState("App Update Available");
  const [body, setBody] = useState(
    "A new version is available. Please update your app."
  );

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<NotificationResponse | null>(null);

  const sendNotification = async () => {
    setError("");
    setResult(null);

    if (!API_URL) {
      setError("PHP API URL is not configured.");
      return;
    }

    if (!title.trim()) {
      setError("Notification title is required.");
      return;
    }

    if (!body.trim()) {
      setError("Notification message is required.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(
        `${API_URL.replace(/\/+$/, "")}/api/send_notification.php`,
        {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify({
            title: title.trim(),
            body: body.trim(),
          }),
        }
      );

      const data: NotificationResponse = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to send notification.");
      }

      setResult(data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong while sending notification."
      );
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setTitle("");
    setBody("");
    setError("");
    setResult(null);
  };

  return (
    <div className="space-y-6 pb-8">

      {/* HEADER */}
      <PageHeader
        title="Push Notifications"
        description="Send notifications to registered application devices."
      />

      {/* SUMMARY */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">

        <Card className="border-border/70 shadow-sm">
          <CardContent className="flex items-center justify-between p-5">
            <div>
              <p className="text-sm font-medium text-muted-foreground">
                Notification Type
              </p>
              <h3 className="mt-2 text-xl font-bold">
                Push Notification
              </h3>
              <p className="mt-1 text-xs text-muted-foreground">
                Firebase Cloud Messaging
              </p>
            </div>

            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 dark:bg-blue-500/10">
              <Bell className="h-6 w-6 text-blue-600" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-border/70 shadow-sm">
          <CardContent className="flex items-center justify-between p-5">
            <div>
              <p className="text-sm font-medium text-muted-foreground">
                Delivery Mode
              </p>
              <h3 className="mt-2 text-xl font-bold">
                All Devices
              </h3>
              <p className="mt-1 text-xs text-muted-foreground">
                Registered FCM tokens
              </p>
            </div>

            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-50 dark:bg-emerald-500/10">
              <Smartphone className="h-6 w-6 text-emerald-600" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-border/70 shadow-sm sm:col-span-2 xl:col-span-1">
          <CardContent className="flex items-center justify-between p-5">
            <div>
              <p className="text-sm font-medium text-muted-foreground">
                Notification Service
              </p>
              <h3 className="mt-2 text-xl font-bold">
                Firebase FCM
              </h3>
              <p className="mt-1 text-xs text-muted-foreground">
                HTTP v1 API
              </p>
            </div>

            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-violet-50 dark:bg-violet-500/10">
              <ShieldCheck className="h-6 w-6 text-violet-600" />
            </div>
          </CardContent>
        </Card>

      </div>

      {/* MAIN CONTENT */}
      <div className="grid gap-6 xl:grid-cols-5">

        {/* FORM */}
        <Card className="overflow-hidden border-border/70 shadow-sm xl:col-span-3">

          <div className="border-b border-border p-5">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10">
                <Send className="h-5 w-5 text-primary" />
              </div>

              <div>
                <h2 className="font-semibold">
                  Compose Notification
                </h2>
                <p className="text-xs text-muted-foreground">
                  Enter the notification title and message.
                </p>
              </div>
            </div>
          </div>

          <CardContent className="space-y-5 p-5">

            {/* TITLE */}
            <div className="space-y-2">
              <label className="text-sm font-medium">
                Notification Title
                <span className="ml-1 text-destructive">*</span>
              </label>

              <Input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Enter notification title"
                maxLength={100}
                className="h-11"
              />

              <div className="flex justify-between text-xs text-muted-foreground">
                <span>Short and meaningful title</span>
                <span>{title.length}/100</span>
              </div>
            </div>

            {/* BODY */}
            <div className="space-y-2">
              <label className="text-sm font-medium">
                Notification Message
                <span className="ml-1 text-destructive">*</span>
              </label>

              <textarea
                value={body}
                onChange={(e) => setBody(e.target.value)}
                placeholder="Write your notification message..."
                maxLength={1000}
                rows={6}
                className="w-full resize-y rounded-lg border border-input bg-background px-3 py-3 text-sm outline-none transition placeholder:text-muted-foreground focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/20"
              />

              <div className="flex justify-between text-xs text-muted-foreground">
                <span>Describe your notification clearly</span>
                <span>{body.length}/1000</span>
              </div>
            </div>

            {/* INFO */}
            <div className="flex gap-3 rounded-lg border border-blue-200 bg-blue-50/70 p-3 text-sm text-blue-800 dark:border-blue-900 dark:bg-blue-950/30 dark:text-blue-300">
              <Info className="mt-0.5 h-4 w-4 shrink-0" />

              <p className="text-xs leading-5">
                This notification will be sent to all available registered
                FCM device tokens from the database.
              </p>
            </div>

            {/* ERROR */}
            {error && (
              <div className="flex items-start gap-2 rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                {error}
              </div>
            )}

            {/* SUCCESS */}
            {result && (
              <div className="space-y-2 rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/30 dark:text-emerald-300">
                <div className="flex items-center gap-2 font-semibold">
                  <CheckCircle className="h-5 w-5" />
                  Notification sent successfully
                </div>

                <div className="grid grid-cols-3 gap-3 pt-2 text-center">
                  <div>
                    <p className="text-lg font-bold">
                      {result.total_tokens ?? 0}
                    </p>
                    <p className="text-xs">Total</p>
                  </div>

                  <div>
                    <p className="text-lg font-bold">
                      {result.sent ?? 0}
                    </p>
                    <p className="text-xs">Sent</p>
                  </div>

                  <div>
                    <p className="text-lg font-bold">
                      {result.failed ?? 0}
                    </p>
                    <p className="text-xs">Failed</p>
                  </div>
                </div>
              </div>
            )}

            {/* BUTTONS */}
            <div className="flex flex-col-reverse gap-3 border-t border-border pt-5 sm:flex-row sm:justify-between">

              <Button
                type="button"
                variant="outline"
                onClick={resetForm}
                disabled={loading}
                className="gap-2"
              >
                <RotateCcw className="h-4 w-4" />
                Reset
              </Button>

              <Button
                type="button"
                onClick={sendNotification}
                disabled={loading || !title.trim() || !body.trim()}
                className="gap-2"
              >
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Sending...
                  </>
                ) : (
                  <>
                    <Send className="h-4 w-4" />
                    Send Notification
                  </>
                )}
              </Button>

            </div>
          </CardContent>
        </Card>

        {/* LIVE PREVIEW */}
        <Card className="overflow-hidden border-border/70 shadow-sm xl:col-span-2">

          <div className="border-b border-border p-5">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-50 dark:bg-violet-500/10">
                <Smartphone className="h-5 w-5 text-violet-600" />
              </div>

              <div>
                <h2 className="font-semibold">
                  Notification Preview
                </h2>
                <p className="text-xs text-muted-foreground">
                  Preview before sending
                </p>
              </div>
            </div>
          </div>

          <CardContent className="flex min-h-[390px] flex-col items-center justify-center bg-muted/20 p-5">

            {/* PHONE */}
            <div className="w-full max-w-[290px] rounded-[28px] border-[5px] border-slate-800 bg-slate-900 p-3 shadow-xl dark:border-slate-600">

              <div className="mx-auto mb-5 h-1.5 w-16 rounded-full bg-slate-600" />

              <div className="mb-5 flex items-center justify-between px-2 text-xs text-white">
                <span>9:41</span>
                <span className="flex items-center gap-1">
                  <span>●</span>
                  <span>Wi-Fi</span>
                  <span>100%</span>
                </span>
              </div>

              <div className="min-h-[230px] rounded-2xl bg-gradient-to-br from-slate-700 to-slate-900 p-4">

                <p className="mb-5 text-center text-xs font-medium text-white/70">
                  Notification Preview
                </p>

                <div className="rounded-xl border border-white/20 bg-white/95 p-3 text-slate-900 shadow-lg dark:bg-slate-100">

                  <div className="flex items-start gap-3">

                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary text-white">
                      <Bell className="h-5 w-5" />
                    </div>

                    <div className="min-w-0 flex-1">

                      <div className="flex items-center justify-between gap-2">
                        <p className="text-xs font-bold">
                          KINGMAKER
                        </p>
                        <span className="text-[10px] text-slate-500">
                          Now
                        </span>
                      </div>

                      <p className="mt-2 break-words text-sm font-bold">
                        {title || "Notification title"}
                      </p>

                      <p className="mt-1 whitespace-pre-wrap break-words text-xs leading-5 text-slate-600">
                        {body || "Your notification message will appear here."}
                      </p>

                    </div>
                  </div>
                </div>
              </div>

              <div className="mx-auto mt-5 h-1 w-20 rounded-full bg-slate-500" />
            </div>

            <p className="mt-5 flex items-center gap-2 text-xs text-muted-foreground">
              <MessageSquare className="h-3.5 w-3.5" />
              Android notification preview
            </p>

          </CardContent>
        </Card>
      </div>

      {/* API DETAILS */}
      <Card className="border-border/70 shadow-sm">
        <CardContent className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-muted">
              <ShieldCheck className="h-5 w-5 text-muted-foreground" />
            </div>

            <div>
              <p className="text-sm font-semibold">
                API Request Information
              </p>
              <p className="text-xs text-muted-foreground">
                POST · send_customer_notification.php
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <span className="rounded-md bg-muted px-3 py-1.5 font-mono text-xs">
              title
            </span>
            <span className="rounded-md bg-muted px-3 py-1.5 font-mono text-xs">
              body
            </span>
            <span className="rounded-md bg-emerald-100 px-3 py-1.5 font-mono text-xs text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400">
              JSON
            </span>
          </div>
        </CardContent>
      </Card>

    </div>
  );
}
