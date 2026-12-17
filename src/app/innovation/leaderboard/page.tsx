
import Image from "next/image";
import Link from "next/link";

const LOGO =
  "https://nhtereiqxgjecpnitlgo.supabase.co/storage/v1/object/public/assets/51990-removebg-preview.png";

export default function LeaderboardPage() {
  return (
    <main className="relative min-h-screen overflow-hidden bg-[#070812] px-5 py-8 text-white sm:px-8">
      {/* Background effects */}
      <div className="pointer-events-none absolute -left-40 top-20 h-96 w-96 rounded-full bg-violet-600/10 blur-[130px]" />
      <div className="pointer-events-none absolute -right-40 top-60 h-96 w-96 rounded-full bg-blue-600/10 blur-[130px]" />

      <div className="relative mx-auto max-w-6xl">
        {/* Header */}
        <header className="flex items-center justify-between border-b border-white/[0.08] pb-6">
          <Link href="/innovation" className="flex items-center gap-3">
            <Image
              src={LOGO}
              alt="STAMPERS"
              width={150}
              height={48}
              className="h-10 w-auto object-contain"
              priority
            />
          </Link>

          <Link
            href="/innovation"
            className="rounded-full border border-white/10 bg-white/[0.04] px-4 py-2.5 text-xs font-medium text-gray-300 transition hover:border-violet-400/40 hover:bg-white/[0.08] hover:text-white"
          >
            ← Back to Innovation
          </Link>
        </header>

        {/* Hero */}
        <section className="py-16 text-center sm:py-24">
          <div className="mx-auto mb-6 inline-flex items-center gap-2 rounded-full border border-violet-400/20 bg-violet-500/[0.08] px-4 py-2">
            <span className="h-1.5 w-1.5 rounded-full bg-violet-400" />
            <span className="text-[10px] font-bold uppercase tracking-[0.25em] text-violet-300">
              Innovation Challenge
            </span>
          </div>

          <h1 className="text-5xl font-black tracking-tight sm:text-7xl">
            THE{" "}
            <span className="bg-gradient-to-r from-violet-400 via-fuchsia-400 to-blue-400 bg-clip-text text-transparent">
              LEADERBOARD.
            </span>
          </h1>

          <p className="mx-auto mt-6 max-w-xl text-sm leading-7 text-gray-400 sm:text-base">
            Every challenge has its achievers. The official rankings and
            verified scores will be published here after the competition.
          </p>
        </section>

        {/* Results panel */}
        <section className="mx-auto max-w-3xl">
          <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-white/[0.035] p-8 text-center shadow-2xl shadow-violet-950/20 sm:p-14">
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-violet-500/[0.07] via-transparent to-blue-500/[0.07]" />

            <div className="relative">
              <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-2xl border border-violet-400/20 bg-gradient-to-br from-violet-500/15 to-blue-500/15">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  className="h-9 w-9 text-violet-300"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M8 21h8" />
                  <path d="M12 17v4" />
                  <path d="M7 4h10v5a5 5 0 0 1-10 0V4Z" />
                  <path d="M7 7H4v2a4 4 0 0 0 4 4" />
                  <path d="M17 7h3v2a4 4 0 0 1-4 4" />
                </svg>
              </div>

              <p className="mt-8 text-[10px] font-bold uppercase tracking-[0.3em] text-violet-300">
                Official Rankings
              </p>

              <h2 className="mt-4 text-2xl font-bold sm:text-3xl">
                Results are not available yet.
              </h2>

              <p className="mx-auto mt-4 max-w-md text-sm leading-7 text-gray-400">
                The leaderboard will display verified scores after the
                competition. Check back for the official rankings.
              </p>

              <div className="mx-auto mt-9 h-px max-w-xs bg-gradient-to-r from-transparent via-white/20 to-transparent" />

              <Link
                href="/innovation"
                className="mt-8 inline-flex items-center justify-center rounded-full bg-gradient-to-r from-violet-600 to-blue-600 px-7 py-3.5 text-sm font-bold text-white shadow-lg shadow-violet-900/30 transition hover:-translate-y-0.5 hover:shadow-violet-700/30"
              >
                Back to Innovation
                <span className="ml-2">→</span>
              </Link>
            </div>
          </div>
        </section>

        {/* Footer */}
        <footer className="mt-24 border-t border-white/[0.08] py-8 text-center">
          <p className="text-[10px] font-bold tracking-[0.3em] text-gray-500">
            THINK. BUILD. COMPETE.
          </p>
          <p className="mt-3 text-xs text-gray-600">
            © {new Date().getFullYear()} STAMPERS™. All rights reserved.
          </p>
        </footer>
      </div>
    </main>
  );
}
