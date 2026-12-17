"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { supabase } from "@/lib/supabase";
import {
  ArrowLeft,
  ArrowRight,
  Mail,
  LockKeyhole,
  Eye,
  EyeOff,
  LoaderCircle,
  AlertCircle,
  ShieldCheck,
} from "lucide-react";

const STAMPERS_LOGO =
  "https://nhtereiqxgjecpnitlgo.supabase.co/storage/v1/object/public/assets/51990-removebg-preview.png";

export default function AccountLoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleLogin(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");

    const normalizedEmail = email.trim().toLowerCase();

    if (!normalizedEmail || !password) {
      setError("Please enter your email address and password.");
      return;
    }

    try {
      setLoading(true);

      const { data, error: loginError } =
        await supabase.auth.signInWithPassword({
          email: normalizedEmail,
          password,
        });

      if (loginError) {
        throw loginError;
      }

      if (!data.session) {
        throw new Error("Login session could not be created. Please try again.");
      }

      // Continue to the Innovation system check.
      window.location.assign("/innovation/check");
    } catch (err) {
      console.error("STAMPERS login error:", err);

      setError(
        err instanceof Error
          ? err.message
          : "Unable to sign in. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#f3f7fc] text-[#10264a]">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between px-5 sm:px-8">
          <Link href="/">
            <img
              src={STAMPERS_LOGO}
              alt="STAMPERS"
              className="w-[140px] object-contain"
            />
          </Link>

          <Link
            href="/innovation"
            className="flex items-center gap-2 text-sm text-slate-600 hover:text-blue-600"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to competition
          </Link>
        </div>
      </header>

      <section className="flex min-h-[calc(100vh-73px)] items-center justify-center px-5 py-12">
        <div className="grid w-full max-w-5xl overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xl lg:grid-cols-2">

          <aside className="hidden flex-col justify-between bg-[#10264a] p-12 text-white lg:flex">
            <div>
              <div className="inline-flex rounded-xl bg-white px-4 py-3">
                <img
                  src={STAMPERS_LOGO}
                  alt="STAMPERS"
                  className="w-[145px] object-contain"
                />
              </div>

              <p className="mt-16 text-xs font-bold tracking-[0.3em] text-cyan-300">
                THINK. BUILD. COMPETE.
              </p>

              <h1 className="mt-6 text-5xl font-black leading-tight">
                Welcome
                <br />
                <span className="text-cyan-300">back.</span>
              </h1>

              <p className="mt-6 max-w-sm text-sm leading-7 text-slate-300">
                Sign in to your STAMPERS account and continue your
                competition journey.
              </p>
            </div>

            <div className="border-t border-white/10 pt-6">
              <p className="text-xs text-slate-400">
                STAMPERS™ · Competitions · Creativity · Innovation
              </p>
            </div>
          </aside>

          <div className="flex items-center px-6 py-12 sm:px-12 lg:px-14">
            <div className="w-full max-w-md mx-auto">

              <div className="mb-8 lg:hidden">
                <img
                  src={STAMPERS_LOGO}
                  alt="STAMPERS"
                  className="w-[130px] object-contain"
                />
              </div>

              <p className="text-xs font-bold uppercase tracking-[0.2em] text-cyan-700">
                Participant authentication
              </p>

              <h2 className="mt-4 text-4xl font-black tracking-tight">
                Sign in.
              </h2>

              <p className="mt-3 text-sm leading-6 text-slate-500">
                Enter your registered STAMPERS account credentials.
              </p>

              <form onSubmit={handleLogin} className="mt-9 space-y-6">

                <div>
                  <label
                    htmlFor="email"
                    className="mb-2 block text-sm font-semibold"
                  >
                    Email address
                  </label>

                  <div className="relative">
                    <Mail className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />

                    <input
                      id="email"
                      type="email"
                      autoComplete="email"
                      placeholder="you@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                      disabled={loading}
                      className="h-14 w-full rounded-xl border border-slate-200 bg-slate-50 pl-12 pr-4 text-sm outline-none transition focus:border-cyan-500 focus:bg-white focus:ring-4 focus:ring-cyan-500/10"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="password"
                    className="mb-2 block text-sm font-semibold"
                  >
                    Password
                  </label>

                  <div className="relative">
                    <LockKeyhole className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />

                    <input
                      id="password"
                      type={showPassword ? "text" : "password"}
                      autoComplete="current-password"
                      placeholder="Enter your password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                      disabled={loading}
                      className="h-14 w-full rounded-xl border border-slate-200 bg-slate-50 pl-12 pr-12 text-sm outline-none transition focus:border-cyan-500 focus:bg-white focus:ring-4 focus:ring-cyan-500/10"
                    />

                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      aria-label={showPassword ? "Hide password" : "Show password"}
                      className="absolute right-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center text-slate-400 hover:text-slate-700"
                    >
                      {showPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </div>

                {error && (
                  <div
                    role="alert"
                    className="flex gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
                  >
                    <AlertCircle className="h-5 w-5 shrink-0" />
                    <p>{error}</p>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="flex h-14 w-full items-center justify-center gap-3 rounded-xl bg-[#10264a] font-bold text-white transition hover:bg-[#173b68] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {loading ? (
                    <>
                      <LoaderCircle className="h-5 w-5 animate-spin" />
                      Signing in...
                    </>
                  ) : (
                    <>
                      Sign in to STAMPERS
                      <ArrowRight className="h-5 w-5" />
                    </>
                  )}
                </button>
              </form>

              <div className="mt-7 flex items-start gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
                <ShieldCheck className="h-5 w-5 shrink-0 text-cyan-700" />
                <p className="text-xs leading-5 text-slate-500">
                  Your account is authenticated securely through
                  the STAMPERS Supabase authentication system.
                </p>
              </div>

              <div className="mt-8 border-t border-slate-200 pt-6 text-center">
                <p className="text-sm text-slate-500">
                  Don't have an account?
                </p>

                <Link
                  href="/account/register"
                  className="mt-3 inline-flex items-center gap-2 font-bold text-[#10264a] hover:text-cyan-700"
                >
                  Create your account
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>

            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
