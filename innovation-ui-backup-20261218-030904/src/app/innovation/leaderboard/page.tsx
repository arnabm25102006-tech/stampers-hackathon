import Link from "next/link";

export default function LeaderboardPage() {
  return (
    <main className="min-h-screen bg-[#080b12] px-6 py-16 text-white">
      <div className="mx-auto max-w-4xl">
        <Link href="/innovation" className="text-sm text-blue-400">← Back to Innovation</Link>
        <h1 className="mt-12 text-4xl font-bold md:text-5xl">Leaderboard</h1>
        <p className="mt-4 text-gray-400">Competition rankings will appear here.</p>
        <div className="mt-10 rounded-2xl border border-white/10 bg-white/[0.04] p-10 text-center">
          <p className="text-xl font-semibold">Results are not available yet.</p>
          <p className="mt-3 text-sm text-gray-500">The leaderboard will display verified scores after the competition.</p>
        </div>
      </div>
    </main>
  );
}
