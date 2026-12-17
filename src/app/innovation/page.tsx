
import Image from "next/image";
import Link from "next/link";

const LOGO =
  "https://nhtereiqxgjecpnitlgo.supabase.co/storage/v1/object/public/assets/51990-removebg-preview.png";

const HERO_IMAGE =
  "https://nhtereiqxgjecpnitlgo.supabase.co/storage/v1/object/public/assets/1ec0c6c9-80c5-4005-a7f9-c53ad5043de6.png";

const navigation = [
  { icon: "⌂", label: "Innovation", href: "/innovation", active: true },
  { icon: "♜", label: "Leaderboard", href: "/innovation/leaderboard" },
  { icon: "▤", label: "Rules & Guidelines", href: "/innovation/rules" },
  { icon: "◉", label: "Enter Arena", href: "/innovation/check" },
];

export default function InnovationPage() {
  return (
    <main className="min-h-screen overflow-hidden bg-[#05050a] text-white">
      <style>{`
        @keyframes neon {
          0%,100% { box-shadow: 0 0 12px rgba(168,85,247,.12); }
          50% { box-shadow: 0 0 30px rgba(168,85,247,.3); }
        }

        @keyframes appear {
          from { opacity: 0; transform: translateY(15px); }
          to { opacity: 1; transform: translateY(0); }
        }

        .dashboard-glow {
          animation: neon 4s ease-in-out infinite;
        }

        .dashboard-appear {
          animation: appear .8s ease-out both;
        }

        .dashboard-grid {
          background-image:
            linear-gradient(rgba(139,92,246,.045) 1px,transparent 1px),
            linear-gradient(90deg,rgba(139,92,246,.045) 1px,transparent 1px);
          background-size: 35px 35px;
        }
      `}</style>

      <div className="flex min-h-screen">

        {/* SIDEBAR */}
        <aside className="hidden w-[245px] shrink-0 flex-col border-r border-white/[0.08] bg-[#080811] p-5 lg:flex">

          <Link href="/innovation" className="mb-12 flex items-center">
            <Image
              src={LOGO}
              alt="STAMPERS"
              width={175}
              height={65}
              priority
              className="h-12 w-auto object-contain"
            />
          </Link>

          <p className="mb-4 px-3 text-[9px] font-bold tracking-[0.3em] text-gray-600">
            MAIN MENU
          </p>

          <nav className="space-y-2">
            {navigation.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                className={`flex items-center gap-4 rounded-xl px-4 py-3.5 text-sm transition ${
                  item.active
                    ? "border border-violet-400/30 bg-gradient-to-r from-violet-600/40 to-fuchsia-600/10 text-white shadow-[0_0_25px_rgba(139,92,246,.12)]"
                    : "text-gray-400 hover:bg-white/[0.05] hover:text-white"
                }`}
              >
                <span className="text-xl">{item.icon}</span>
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="mt-10 border-t border-white/[0.08] pt-7">
            <p className="mb-4 px-3 text-[9px] font-bold tracking-[0.3em] text-gray-600">
              STAMPERS EVENTS
            </p>

            <div className="space-y-5 px-3 text-sm text-gray-400">
              <p>⌘ National Hackathon</p>
              <p>♧ Gaming Tournament</p>
              <p>◎ Photography Challenge</p>
            </div>
          </div>

          <div className="mt-auto overflow-hidden rounded-2xl border border-violet-500/20 bg-gradient-to-br from-violet-950/70 to-[#0b0b16] p-4">
            <div className="mb-3 h-1 w-10 rounded-full bg-fuchsia-500" />

            <p className="text-xs font-bold tracking-wider text-white">
              INNOVATION ARENA
            </p>

            <p className="mt-2 text-xs leading-5 text-gray-500">
              Think beyond limits. Build your future.
            </p>

            <p className="mt-4 text-[9px] font-bold tracking-[0.25em] text-violet-300">
              THINK. BUILD. COMPETE.
            </p>
          </div>
        </aside>

        {/* MAIN DASHBOARD */}
        <div className="dashboard-grid relative min-w-0 flex-1">

          <div className="pointer-events-none absolute -right-40 top-40 h-96 w-96 rounded-full bg-violet-700/10 blur-[130px]" />

          <div className="relative mx-auto max-w-[1600px] px-4 sm:px-7 lg:px-9">

            {/* TOP BAR */}
            <header className="flex items-center justify-between gap-4 border-b border-white/[0.08] py-5">

              <div className="flex items-center gap-3 lg:hidden">
                <Image
                  src={LOGO}
                  alt="STAMPERS"
                  width={125}
                  height={42}
                  className="h-9 w-auto object-contain"
                />
              </div>

              <div className="hidden max-w-xl flex-1 items-center gap-3 rounded-xl border border-white/10 bg-white/[0.035] px-4 py-3 sm:flex">
                <span className="text-lg text-gray-500">⌕</span>
                <span className="text-xs text-gray-500">
                  Explore competitions, challenges, leaderboard...
                </span>
              </div>

              <div className="ml-auto flex items-center gap-4">
                <span className="text-lg text-gray-400">♧</span>
                <div className="h-8 w-px bg-white/10" />
                <div className="flex h-9 w-9 items-center justify-center rounded-full border border-violet-400/30 bg-violet-500/10 text-sm">
                  S
                </div>
              </div>
            </header>

            {/* MOBILE NAV */}
            <nav className="flex gap-2 overflow-x-auto py-4 lg:hidden">
              {navigation.map((item) => (
                <Link
                  key={item.label}
                  href={item.href}
                  className={`shrink-0 rounded-lg border px-3 py-2 text-xs ${
                    item.active
                      ? "border-violet-400/40 bg-violet-500/20 text-white"
                      : "border-white/10 text-gray-400"
                  }`}
                >
                  {item.label}
                </Link>
              ))}
            </nav>

            {/* DASHBOARD CONTENT */}
            <div className="dashboard-appear grid gap-5 py-5 xl:grid-cols-[minmax(0,1fr)_310px]">

              <div className="min-w-0">

                {/* HERO IMAGE */}
                <section className="dashboard-glow relative isolate min-h-[340px] overflow-hidden rounded-2xl border border-violet-400/20 bg-[#0b0817] sm:min-h-[450px]">

                  <Image
                    src={HERO_IMAGE}
                    alt="STAMPERS Innovation futuristic gaming arena"
                    fill
                    priority
                    sizes="(max-width: 1280px) 100vw, 75vw"
                    className="object-cover object-center"
                  />

                  <div className="absolute inset-0 bg-gradient-to-r from-[#05050b]/95 via-[#080511]/65 to-transparent" />

                  <div className="absolute inset-0 bg-gradient-to-t from-[#05050b]/70 via-transparent to-transparent" />

                  <div className="relative flex min-h-[340px] flex-col justify-end p-6 sm:min-h-[450px] sm:p-10">

                    <p className="text-[10px] font-bold tracking-[0.3em] text-violet-300">
                      STAMPERS™ PRESENTS
                    </p>

                    {/* <h1 className="mt-5 max-w-xl text-4xl font-black leading-[0.95] tracking-tight sm:text-6xl lg:text-7xl">
                      NEXUS

                      <span className="block bg-gradient-to-r from-fuchsia-400 via-violet-400 to-blue-400 bg-clip-text text-transparent">
                        INNOVATION
                      </span>

                      <span className="mt-2 block text-lg font-light tracking-[0.3em] text-white sm:text-2xl">
                        CHALLENGE
                      </span>
                    </h1> */}
/

                    <div className="mt-7 flex flex-wrap gap-3">

                      <Link
                        href="/innovation/check"
                        className="rounded-lg bg-gradient-to-r from-violet-600 to-fuchsia-600 px-6 py-3 text-xs font-bold shadow-[0_0_25px_rgba(168,85,247,.3)] transition hover:-translate-y-1"
                      >
                        ENTER ARENA →
                      </Link>

                      <Link
                        href="/innovation/rules"
                        className="rounded-lg border border-white/30 bg-black/30 px-6 py-3 text-xs font-semibold backdrop-blur-md transition hover:bg-white/10"
                      >
                        HOW IT WORKS
                      </Link>

                    </div>

                    <div className="mt-8 flex flex-wrap gap-x-7 gap-y-3 border-t border-white/15 pt-5">

                      <div>
                        <p className="text-xl font-black">30</p>
                        <p className="text-[9px] tracking-wider text-gray-400">
                          QUESTIONS
                        </p>
                      </div>

                      <div>
                        <p className="text-xl font-black">30</p>
                        <p className="text-[9px] tracking-wider text-gray-400">
                          MINUTES
                        </p>
                      </div>

                      <div>
                        <p className="text-xl font-black">01</p>
                        <p className="text-[9px] tracking-wider text-gray-400">
                          ATTEMPT
                        </p>
                      </div>

                    </div>
                  </div>
                </section>

                {/* THREE FEATURE CARDS */}
                <section className="mt-7">

                  <div className="mb-4 flex items-center justify-between">
                    <h2 className="text-xs font-bold tracking-[0.3em] text-gray-300">
                      THE COMPETITION PROTOCOL
                    </h2>

                    <span className="text-[9px] text-violet-400">
                      01 — 03
                    </span>
                  </div>

                  <div className="grid gap-3 md:grid-cols-3">

                    {[
                      {
                        icon: "⌘",
                        name: "THINK",
                        desc: "Challenge your intelligence.",
                        color: "violet",
                      },
                      {
                        icon: "</>",
                        name: "SOLVE",
                        desc: "Apply logic and technical skills.",
                        color: "cyan",
                      },
                      {
                        icon: "♜",
                        name: "COMPETE",
                        desc: "Prove your place on the leaderboard.",
                        color: "fuchsia",
                      },
                    ].map((item, index) => (
                      <div
                        key={item.name}
                        className="group rounded-xl border border-white/10 bg-[#0b0b14]/90 p-5 transition duration-300 hover:-translate-y-1 hover:border-violet-400/40"
                      >

                        <div className="flex items-center justify-between">

                          <span
                            className={`text-3xl ${
                              item.color === "cyan"
                                ? "text-cyan-300"
                                : item.color === "fuchsia"
                                  ? "text-fuchsia-300"
                                  : "text-violet-300"
                            }`}
                          >
                            {item.icon}
                          </span>

                          <span className="text-[10px] text-gray-600">
                            0{index + 1}
                          </span>

                        </div>

                        <h3 className="mt-5 text-sm font-black tracking-widest">
                          {item.name}
                        </h3>

                        <p className="mt-2 text-xs leading-5 text-gray-500">
                          {item.desc}
                        </p>

                      </div>
                    ))}

                  </div>
                </section>

                {/* VISUAL FEATURE */}
                <section className="mt-7 grid gap-4 md:grid-cols-2">

                  <div className="relative min-h-[220px] overflow-hidden rounded-xl border border-violet-400/20 bg-gradient-to-br from-violet-950/70 to-[#090912] p-6">

                    <div className="absolute -right-8 -top-8 h-48 w-48 rounded-full bg-violet-500/20 blur-[65px]" />

                    <div className="relative">
                      <p className="text-[9px] font-bold tracking-[0.3em] text-violet-300">
                        AI × LOGIC × INNOVATION
                      </p>

                      <h3 className="mt-5 text-2xl font-black">
                        THINK BEYOND
                        <span className="block text-violet-400">
                          THE ORDINARY.
                        </span>
                      </h3>

                      <p className="mt-4 max-w-xs text-xs leading-6 text-gray-400">
                        A next-generation challenge for curious minds and future builders.
                      </p>
                    </div>
                  </div>

                  <div className="relative flex min-h-[220px] flex-col justify-end overflow-hidden rounded-xl border border-blue-400/20 bg-gradient-to-br from-blue-950/50 to-[#080812] p-6">

                    <div className="absolute -right-10 -top-10 h-52 w-52 rounded-full bg-blue-500/15 blur-[70px]" />

                    <p className="relative text-[9px] font-bold tracking-[0.3em] text-cyan-300">
                      NEXT-GEN BUILDERS
                    </p>

                    <h3 className="relative mt-4 text-2xl font-black">
                      YOUR MIND.
                      <span className="block text-cyan-300">
                        YOUR POWER.
                      </span>
                    </h3>

                    <p className="relative mt-3 text-xs text-gray-400">
                      Think. Solve. Compete.
                    </p>
                  </div>

                </section>
              </div>

              {/* RIGHT PANEL */}
              <aside className="space-y-5">

                {/* CHALLENGE STATUS */}
                <div className="rounded-2xl border border-white/10 bg-[#0b0b14]/95 p-5">

                  <div className="flex items-center justify-between">

                    <p className="text-[10px] font-bold tracking-widest text-gray-400">
                      CHALLENGE STATUS
                    </p>

                    <span className="flex items-center gap-2 text-[10px] font-bold text-emerald-400">
                      <span className="h-2 w-2 rounded-full bg-emerald-400" />
                      ACTIVE
                    </span>

                  </div>

                  <div className="mt-6 flex items-center gap-4">

                    <div className="flex h-14 w-14 items-center justify-center rounded-xl border border-violet-400/20 bg-violet-500/10 text-2xl text-violet-300">
                      ◷
                    </div>

                    <div>
                      <h3 className="text-sm font-black">
                        INNOVATION QUIZ
                      </h3>

                      <p className="mt-1 text-xs text-gray-500">
                        Season 1
                      </p>
                    </div>

                  </div>

                  <Link
                    href="/innovation/check"
                    className="mt-6 block rounded-lg bg-gradient-to-r from-violet-600 to-fuchsia-600 py-3 text-center text-xs font-bold shadow-lg shadow-violet-950/30 transition hover:brightness-110"
                  >
                    CHECK ELIGIBILITY →
                  </Link>

                </div>

                {/* CHALLENGE OVERVIEW */}
                <div className="rounded-2xl border border-white/10 bg-[#0b0b14]/95 p-5">

                  <h3 className="text-[10px] font-bold tracking-widest text-gray-400">
                    CHALLENGE OVERVIEW
                  </h3>

                  <div className="mt-6 grid grid-cols-2 gap-4">

                    <div className="rounded-xl bg-white/[0.035] p-4">
                      <p className="text-2xl font-black text-violet-300">
                        30
                      </p>
                      <p className="mt-1 text-[9px] text-gray-500">
                        QUESTIONS
                      </p>
                    </div>

                    <div className="rounded-xl bg-white/[0.035] p-4">
                      <p className="text-2xl font-black text-cyan-300">
                        30m
                      </p>
                      <p className="mt-1 text-[9px] text-gray-500">
                        DURATION
                      </p>
                    </div>

                    <div className="rounded-xl bg-white/[0.035] p-4">
                      <p className="text-2xl font-black text-fuchsia-300">
                        01
                      </p>
                      <p className="mt-1 text-[9px] text-gray-500">
                        ATTEMPT
                      </p>
                    </div>

                    <div className="rounded-xl bg-white/[0.035] p-4">
                      <p className="text-2xl font-black text-emerald-300">
                        LIVE
                      </p>
                      <p className="mt-1 text-[9px] text-gray-500">
                        ARENA
                      </p>
                    </div>

                  </div>
                </div>

                {/* NEXT MOVE */}
                <div className="rounded-2xl border border-violet-400/15 bg-gradient-to-br from-violet-950/40 to-[#0b0b14] p-5">

                  <p className="text-[9px] font-bold tracking-[0.3em] text-violet-300">
                    YOUR NEXT MOVE
                  </p>

                  <h3 className="mt-4 text-xl font-black">
                    READY TO
                    <span className="block text-violet-400">
                      LEVEL UP?
                    </span>
                  </h3>

                  <p className="mt-3 text-xs leading-6 text-gray-500">
                    Review the guidelines before entering the challenge.
                  </p>

                  <Link
                    href="/innovation/rules"
                    className="mt-5 block rounded-lg border border-violet-400/30 py-3 text-center text-xs font-bold text-violet-200 transition hover:bg-violet-500/10"
                  >
                    VIEW GUIDELINES →
                  </Link>

                </div>
              </aside>
            </div>

            {/* FOOTER */}
            <footer className="flex flex-col justify-between gap-3 border-t border-white/[0.08] py-7 text-center sm:flex-row sm:text-left">

              <div>
                <p className="text-xs font-black tracking-[0.25em]">
                  STAMPERS™
                </p>

                <p className="mt-1 text-[9px] text-gray-600">
                  THINK. BUILD. COMPETE.
                </p>
              </div>

              <p className="text-[10px] text-gray-600">
                © {new Date().getFullYear()} STAMPERS™. ALL RIGHTS RESERVED.
              </p>

            </footer>
          </div>
        </div>
      </div>
    </main>
  );
}
