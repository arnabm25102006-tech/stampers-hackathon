import Link from "next/link";

export default function InnovationPage() {
  return (
    <main className="min-h-screen bg-[#080b12] text-white">
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-6 py-7">
        <Link href="/innovation" className="text-2xl font-black tracking-widest">STAMPERS<span className="text-blue-500">.</span></Link>
        <Link href="/innovation/rules" className="text-sm text-gray-300 hover:text-white">Competition Rules</Link>
      </nav>

      <section className="mx-auto flex min-h-[75vh] max-w-6xl flex-col justify-center px-6 py-20">
        <p className="mb-5 text-sm font-semibold uppercase tracking-[0.35em] text-blue-400">STAMPERS presents</p>
        <h1 className="max-w-4xl text-5xl font-black leading-tight md:text-7xl">
          INNOVATION<span className="text-blue-500">.</span>
        </h1>
        <p className="mt-7 max-w-2xl text-lg leading-8 text-gray-400">
          Challenge your knowledge. Think beyond boundaries. Prove what you can build.
          Welcome to the STAMPERS Innovation Competition.
        </p>

        <div className="mt-10 flex flex-wrap gap-4">
          <Link href="/innovation/rules" className="rounded-xl bg-blue-600 px-8 py-4 font-semibold hover:bg-blue-500">
            Explore Competition
          </Link>
          <Link href="/innovation/leaderboard" className="rounded-xl border border-white/20 px-8 py-4 font-semibold hover:bg-white/10">
            View Leaderboard
          </Link>
        </div>

        <div className="mt-20 grid gap-4 sm:grid-cols-3">
          {[
            ["30", "Questions"],
            ["30 min", "Time Limit"],
            ["Proctored", "Exam Environment"],
          ].map(([value, label]) => (
            <div key={label} className="rounded-2xl border border-white/10 bg-white/[0.04] p-6">
              <p className="text-3xl font-bold">{value}</p>
              <p className="mt-2 text-sm text-gray-400">{label}</p>
            </div>
          ))}
        </div>
      </section>
      <footer className="border-t border-white/10 px-6 py-7 text-center text-sm text-gray-500">
        © {new Date().getFullYear()} STAMPERS. All rights reserved.
      </footer>
    </main>
  );
}
