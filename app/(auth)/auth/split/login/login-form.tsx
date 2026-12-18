
"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";

import {
  UserRound,
  LockKeyhole,
  Eye,
  EyeOff,
  ArrowRight,
  ShieldCheck,
  Loader2,
  AlertCircle,
} from "lucide-react";

const API_URL = process.env.NEXT_PUBLIC_PHP_API_URL;

interface LoginResponse {
  success: boolean;
  message: string;
  user?: {
    id: number;
    name: string;
    email: string;
  };
}

export default function ElectionLoginForm() {
  const router = useRouter();

  const [identity, setIdentity] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  
const handleLogin = async (e: FormEvent<HTMLFormElement>) => {
  e.preventDefault();

  setError("");

  const email = identity.trim().toLowerCase();

  if (!email || !password) {
    setError("Please enter your email and password.");
    return;
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    setError("Please enter a valid email address.");
    return;
  }

  if (!API_URL) {
    setError("API URL is not configured. Please contact administrator.");
    return;
  }

  setLoading(true);

  try {
    const response = await fetch(
      `${API_URL.replace(/\/+$/, "")}/api/auth/login.php`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          email,
          password,
          remember_me: rememberMe,
        }),
      }
    );

    const contentType = response.headers.get("content-type") || "";

    if (!contentType.includes("application/json")) {
      throw new Error("Invalid server response. Please contact administrator.");
    }

    const result: LoginResponse = await response.json();

    if (!response.ok || !result.success) {
      throw new Error(result.message || "Invalid email or password.");
    }

    // Login successful: PHP session cookie is set by the server.
    router.replace("/dashboard");
    router.refresh();

  } catch (err) {
    if (err instanceof TypeError) {
      setError("Unable to connect to the server. Please check your connection.");
    } else {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to login. Please try again."
      );
    }
  } finally {
    setLoading(false);
  }
};


  return (
    <>
      <style jsx global>{`
        html,
        body {
          width: 100%;
          min-height: 100%;
          margin: 0;
          padding: 0;
          overflow-x: hidden;
        }
      `}</style>

      <main className="flex min-h-screen w-full items-center justify-center bg-slate-100 p-0 sm:p-5">

        <div className="grid min-h-screen w-full max-w-7xl grid-cols-1 overflow-hidden bg-white shadow-2xl sm:min-h-[700px] sm:rounded-2xl lg:grid-cols-2">

          {/* LEFT PANEL */}
          <section className="relative hidden overflow-hidden bg-slate-900 lg:block">

            <Image
                src="/smiti/election-left-panel.webp"
                alt="Election Portal"
                fill
                priority
                sizes="(min-width: 1024px) 50vw, 100vw"
                className="object-cover"
                />

            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-transparent to-slate-950/10" />

          </section>

          {/* RIGHT PANEL */}
          <section className="flex w-full min-w-0 flex-col items-center justify-center bg-slate-50 px-5 py-10 sm:px-10 lg:px-12">

            {/* BRAND */}
            <div className="mb-9 flex w-full max-w-md items-center justify-center gap-4">

              {/* LOGO */}
              <svg
                className="h-16 w-16 shrink-0"
                viewBox="0 0 80 80"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                aria-label="Election Portal logo"
                role="img"
              >
                <path
                  d="M14 25 39 5 47 14 22 34Z"
                  fill="#f58220"
                  stroke="#101b2c"
                  strokeWidth="3"
                />

                <path
                  d="M22 38 47 18 55 27 30 47Z"
                  fill="#ffffff"
                  stroke="#101b2c"
                  strokeWidth="3"
                />

                <path
                  d="M30 51 55 31 63 40 38 60Z"
                  fill="#159447"
                  stroke="#101b2c"
                  strokeWidth="3"
                />

                <path
                  d="M42 63 65 44 69 49 47 68Z"
                  fill="#101b2c"
                />

                <circle cx="54" cy="10" r="4" fill="#101b2c" />
                <circle cx="64" cy="19" r="3" fill="#101b2c" />

              </svg>

              <span className="h-14 w-px shrink-0 bg-slate-300" />

              <div>
                <p className="whitespace-nowrap text-2xl font-bold text-slate-900 sm:text-3xl">
                  Election <span className="text-orange-500">Portal</span>
                </p>

                <p className="mt-1 whitespace-nowrap text-xs text-slate-500 sm:text-sm">
                  Election Management System
                </p>
              </div>

            </div>

            {/* LOGIN CARD */}
            <form
              onSubmit={handleLogin}
              className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl sm:p-8"
            >

              <div className="mb-7">

                <h1 className="text-3xl font-bold tracking-tight text-slate-900">
                  Welcome Back!
                </h1>

                <p className="mt-2 text-sm text-slate-500">
                  Sign in to your account to continue
                </p>

              </div>

              {/* ERROR MESSAGE */}
              {error && (
                <div
                  role="alert"
                  className="mb-5 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700"
                >
                  <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />

                  <span>{error}</span>
                </div>
              )}

              {/* EMAIL */}
              <div className="mb-5">

                <label
                  htmlFor="identity"
                  className="mb-2 block text-sm font-semibold text-slate-700"
                >
                  Email Address
                </label>

                <div className="relative">

                  <UserRound className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />

                  <input
                    id="identity"
                    name="identity"
                    type="email"
                    value={identity}
                    onChange={(e) => setIdentity(e.target.value)}
                    placeholder="Enter your email address"
                    autoComplete="username"
                    required
                    disabled={loading}
                    className="h-12 w-full rounded-xl border border-slate-300 bg-slate-50 pl-12 pr-4 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-800 focus:bg-white focus:ring-4 focus:ring-blue-900/10 disabled:opacity-60"
                  />

                </div>

              </div>

              {/* PASSWORD */}
              <div className="mb-5">

                <label
                  htmlFor="password"
                  className="mb-2 block text-sm font-semibold text-slate-700"
                >
                  Password
                </label>

                <div className="relative">

                  <LockKeyhole className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />

                  <input
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    autoComplete="current-password"
                    required
                    disabled={loading}
                    className="h-12 w-full rounded-xl border border-slate-300 bg-slate-50 pl-12 pr-12 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-800 focus:bg-white focus:ring-4 focus:ring-blue-900/10 disabled:opacity-60"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                    disabled={loading}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 transition hover:text-blue-900"
                  >
                    {showPassword ? (
                      <EyeOff className="h-5 w-5" />
                    ) : (
                      <Eye className="h-5 w-5" />
                    )}
                  </button>

                </div>

              </div>

              {/* REMEMBER + FORGOT */}
              <div className="mb-7 flex items-center justify-between gap-3 text-sm">

                <label className="flex cursor-pointer items-center gap-2 text-slate-600">

                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    disabled={loading}
                    className="h-4 w-4 cursor-pointer accent-blue-900"
                  />

                  Remember me

                </label>

                <Link
                  href="/forgot-password"
                  className="font-semibold text-blue-800 transition hover:text-orange-500 hover:underline"
                >
                  Forgot password?
                </Link>

              </div>

              {/* SIGN IN */}
              <button
                type="submit"
                disabled={loading}
                className="group flex h-12 w-full items-center justify-center gap-3 rounded-xl bg-blue-900 text-base font-bold text-white shadow-lg shadow-blue-900/20 transition hover:bg-blue-950 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
              >

                {loading ? (
                  <>
                    <Loader2 className="h-5 w-5 animate-spin" />
                    Signing In...
                  </>
                ) : (
                  <>
                    Sign In

                    <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
                  </>
                )}

              </button>

              {/* SECURE DIVIDER */}
              <div className="my-6 flex items-center gap-3 text-[11px] font-semibold tracking-widest text-slate-400">

                <span className="h-px flex-1 bg-slate-200" />

                SECURE ACCESS

                <span className="h-px flex-1 bg-slate-200" />

              </div>

              {/* PROTECTED BOX */}
              <div className="flex min-h-[68px] items-center gap-4 rounded-xl border border-blue-100 bg-blue-50 p-4">

                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white text-green-600 shadow-sm">

                  <ShieldCheck className="h-7 w-7" />

                </div>

                <div>

                  <strong className="block text-sm font-bold text-slate-800">
                    Protected Login
                  </strong>

                  <span className="mt-1 block text-xs leading-5 text-slate-500">
                    Authorized election personnel only.
                  </span>

                </div>

              </div>

            </form>

            {/* FOOTER */}
            <p className="mt-6 text-center text-xs text-slate-400">
              © 2026 Election Portal | Secure Administration
            </p>

          </section>

        </div>

      </main>
    </>
  );
}
