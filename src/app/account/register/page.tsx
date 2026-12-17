"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { supabase } from "@/lib/supabase";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  Phone,
  ShieldCheck,
  Sparkles,
  UserRound,
  AlertCircle,
  LoaderCircle,
} from "lucide-react";

const STAMPERS_LOGO =
  "https://nhtereiqxgjecpnitlgo.supabase.co/storage/v1/object/public/assets/51990-removebg-preview.png";

export default function AccountRegisterPage() {
  const router = useRouter();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [agreed, setAgreed] = useState(false);

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function handleRegister(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setError("");
    setMessage("");

    const normalizedName = fullName.trim();
    const normalizedEmail = email.trim().toLowerCase();
    const normalizedPhone = phone.trim();

    if (normalizedName.length < 2) {
      setError("Please enter your full name.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      setError("Please enter a valid email address.");
      return;
    }

    if (password.length < 6) {
      setError("Password must contain at least 6 characters.");
      return;
    }

    if (!agreed) {
      setError("Please accept the Terms of Service and Privacy Policy.");
      return;
    }

    try {
      setLoading(true);

      const { data, error: signUpError } =
        await supabase.auth.signUp({
          email: normalizedEmail,
          password,
          options: {
            data: {
              full_name: normalizedName,
              phone: normalizedPhone || null,
            },
          },
        });

      if (signUpError) {
        throw signUpError;
      }

      if (!data.user) {
        throw new Error("Account creation failed. Please try again.");
      }

      if (data.session) {
        setMessage("Account created successfully! Redirecting...");

        window.setTimeout(() => {
          router.push("/innovation/check");
          router.refresh();
        }, 1200);
      } else {
        setMessage(
          "Your account has been created. Please verify your email using the link sent to your inbox. You will then be redirected to sign in."
        );

        window.setTimeout(() => {
          router.push(
            `/account/login?email=${encodeURIComponent(normalizedEmail)}`
          );
        }, 4000);
      }
    } catch (err) {
      console.error("STAMPERS registration error:", err);

      const errorMessage =
        err instanceof Error ? err.message : "Registration failed.";

      if (
        errorMessage.toLowerCase().includes("already registered") ||
        errorMessage.toLowerCase().includes("already exists")
      ) {
        setError(
          "An account with this email may already exist. Please sign in or reset your password."
        );
      } else {
        setError(errorMessage);
      }
    } finally {
      setLoading(false);
    }
  }

  const inputClass =
    "h-[52px] w-full rounded-xl border border-slate-200 bg-slate-50 pl-11 pr-4 text-sm text-[#10264a] outline-none transition placeholder:text-slate-400 focus:border-cyan-500 focus:bg-white focus:ring-4 focus:ring-cyan-500/10 disabled:opacity-60";

  const labelClass =
    "mb-2 block text-xs font-semibold tracking-wide text-slate-700";

  return (
    <main className="min-h-screen bg-[#f4f8fd] text-[#10264a]">

      <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between px-5 sm:px-8">
          <Link href="/" aria-label="STAMPERS home">
            <img
              src={STAMPERS_LOGO}
              alt="STAMPERS"
              className="w-[135px] object-contain"
            />
          </Link>

          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-blue-700"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to home
          </Link>
        </div>
      </header>

      <section className="mx-auto flex min-h-[calc(100vh-73px)] max-w-7xl items-center justify-center px-4 py-10 sm:px-8">

        <div className="grid w-full max-w-5xl overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xl lg:grid-cols-[0.88fr_1.12fr]">

          <aside className="relative hidden flex-col justify-between overflow-hidden bg-[#10264a] p-10 text-white lg:flex xl:p-12">

            <div>
              <div className="inline-flex rounded-xl bg-white px-4 py-3">
                <img
                  src={STAMPERS_LOGO}
                  alt="STAMPERS"
                  className="w-[145px] object-contain"
                />
              </div>

              <div className="mt-16 inline-flex items-center gap-2 rounded-full border border-cyan-300/20 bg-cyan-300/10 px-3 py-2 text-xs font-semibold text-cyan-200">
                <Sparkles className="h-4 w-4" />
                YOUR NEXT OPPORTUNITY STARTS HERE
              </div>

              <h1 className="mt-7 text-5xl font-black leading-tight tracking-tight">
                One account.
                <br />
                <span className="text-cyan-300">
                  Endless possibilities.
                </span>
              </h1>

              <p className="mt-6 max-w-sm text-sm leading-7 text-slate-300">
                Your gateway to competitions, hackathons, creative challenges
                and opportunities to showcase your skills.
              </p>

              <div className="mt-10 space-y-6">
                {[
                  ["Discover opportunities", "Find events that match your interests."],
                  ["Showcase your skills", "Take part and put your ideas into action."],
                  ["One account", "Access the STAMPERS platform with one account."],
                ].map(([title, detail]) => (
                  <div key={title} className="flex gap-3">
                    <CheckCircle2 className="mt-1 h-5 w-5 shrink-0 text-cyan-300" />
                    <div>
                      <h2 className="text-sm font-semibold">{title}</h2>
                      <p className="mt-1 text-xs text-slate-400">{detail}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <p className="border-t border-white/10 pt-6 text-xs text-slate-400">
              STAMPERS™ · COMPETITIONS · CREATIVITY · INNOVATION
            </p>
          </aside>

          <section className="px-6 py-10 sm:px-12 lg:px-14">
            <div className="mx-auto max-w-md">

              <div className="mb-8 lg:hidden">
                <img
                  src={STAMPERS_LOGO}
                  alt="STAMPERS"
                  className="w-[130px] object-contain"
                />
              </div>

              <p className="text-xs font-bold uppercase tracking-[0.2em] text-cyan-700">
                Participant registration
              </p>

              <h2 className="mt-4 text-4xl font-black tracking-tight">
                Create account.
              </h2>

              <p className="mt-3 text-sm leading-6 text-slate-500">
                Join STAMPERS and access competitions and opportunities.
              </p>

              <form onSubmit={handleRegister} className="mt-8 space-y-5">

                <div>
                  <label htmlFor="fullName" className={labelClass}>
                    Full name
                  </label>
                  <div className="relative">
                    <UserRound className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      id="fullName"
                      type="text"
                      autoComplete="name"
                      placeholder="Enter your full name"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className={inputClass}
                      maxLength={100}
                      required
                      disabled={loading}
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="email" className={labelClass}>
                    Email address
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      id="email"
                      type="email"
                      autoComplete="email"
                      placeholder="you@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className={inputClass}
                      maxLength={254}
                      required
                      disabled={loading}
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="phone" className={labelClass}>
                    Phone number <span className="font-normal text-slate-400">(optional)</span>
                  </label>
                  <div className="relative">
                    <Phone className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      id="phone"
                      type="tel"
                      autoComplete="tel"
                      placeholder="Your contact number"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className={inputClass}
                      maxLength={20}
                      disabled={loading}
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="password" className={labelClass}>
                    Password
                  </label>
                  <div className="relative">
                    <LockKeyhole className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      id="password"
                      type={showPassword ? "text" : "password"}
                      autoComplete="new-password"
                      placeholder="Create a password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className={`${inputClass} pr-12`}
                      minLength={6}
                      maxLength={128}
                      required
                      disabled={loading}
                    />

                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      aria-label={showPassword ? "Hide password" : "Show password"}
                      className="absolute right-2 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100"
                    >
                      {showPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                  <p className="mt-2 text-xs text-slate-400">
                    Use at least 6 characters.
                  </p>
                </div>

                <label className="flex cursor-pointer items-start gap-3 text-xs leading-5 text-slate-500">
                  <input
                    type="checkbox"
                    checked={agreed}
                    onChange={(e) => setAgreed(e.target.checked)}
                    className="mt-0.5 h-4 w-4 shrink-0 accent-cyan-600"
                    required
                    disabled={loading}
                  />
                  <span>
                    I agree to the STAMPERS Terms of Service and Privacy Policy.
                  </span>
                </label>

                {error && (
                  <div role="alert" className="flex gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                    <AlertCircle className="h-5 w-5 shrink-0" />
                    <p>{error}</p>
                  </div>
                )}

                {message && (
                  <div role="status" className="flex gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm leading-6 text-emerald-800">
                    <CheckCircle2 className="h-5 w-5 shrink-0" />
                    <p>{message}</p>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="flex h-[54px] w-full items-center justify-center gap-3 rounded-xl bg-[#10264a] font-bold text-white transition hover:bg-[#173b68] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {loading ? (
                    <>
                      <LoaderCircle className="h-5 w-5 animate-spin" />
                      Creating account...
                    </>
                  ) : (
                    <>
                      Create account
                      <ArrowRight className="h-5 w-5" />
                    </>
                  )}
                </button>
              </form>

              <div className="mt-6 flex gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
                <ShieldCheck className="h-5 w-5 shrink-0 text-cyan-700" />
                <p className="text-xs leading-5 text-slate-500">
                  Your account is managed securely through the STAMPERS
                  authentication system powered by Supabase.
                </p>
              </div>

              <div className="mt-7 border-t border-slate-200 pt-6 text-center">
                <p className="text-sm text-slate-500">
                  Already have an account?
                </p>
                <Link
                  href="/account/login"
                  className="mt-3 inline-flex items-center gap-2 font-bold text-[#10264a] hover:text-cyan-700"
                >
                  Sign in instead
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </section>
        </div>
      </section>

      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-5 py-5 text-xs text-slate-400 sm:flex-row">
          <p>© 2026 STAMPERS™. All rights reserved.</p>
          <p>Competitions · Creativity · Innovation</p>
        </div>
      </footer>
    </main>
  );
}
