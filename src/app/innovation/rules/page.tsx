
import Link from "next/link";

const LOGO =
  "https://nhtereiqxgjecpnitlgo.supabase.co/storage/v1/object/public/assets/51990-removebg-preview.png";

const rules = [
  {
    number: "01",
    title: "Examination duration",
    description:
      "You will have 30 minutes to answer 30 multiple-choice questions.",
    tag: "TIME LIMIT",
  },
  {
    number: "02",
    title: "One attempt",
    description:
      "The current competition system allows one attempt per participant account. Do not start until you are ready.",
    tag: "PARTICIPATION",
  },
  {
    number: "03",
    title: "Answer submission",
    description:
      "Your answers are saved through the examination system. Submit before the timer expires.",
    tag: "SUBMISSION",
  },
  {
    number: "04",
    title: "Fair participation",
    description:
      "Do not communicate answers, use unauthorized assistance or attempt to manipulate the examination.",
    tag: "INTEGRITY",
  },
  {
    number: "05",
    title: "Browser monitoring",
    description:
      "The system may record browser events such as tab switching, fullscreen exit and copy/paste attempts. These signals are not conclusive proof of misconduct.",
    tag: "MONITORING",
  },
  {
    number: "06",
    title: "Camera permission",
    description:
      "Camera access is required for the system check. The current implementation displays a local camera preview; it does not record or upload webcam video or provide AI face recognition.",
    tag: "CAMERA POLICY",
  },
  {
    number: "07",
    title: "Technical responsibility",
    description:
      "Use a stable internet connection and keep your device powered during the examination.",
    tag: "PREPARATION",
  },
];

export default function InnovationRulesPage() {
  return (
    <main className="relative min-h-screen overflow-hidden bg-[#070812] px-5 py-6 text-white sm:px-8">
      {/* Background atmosphere */}
      <div className="pointer-events-none absolute -left-40 top-40 h-96 w-96 rounded-full bg-violet-700/15 blur-[130px]" />
      <div className="pointer-events-none absolute -right-40 top-[500px] h-96 w-96 rounded-full bg-blue-600/10 blur-[130px]" />

      <div className="relative mx-auto max-w-5xl">
        {/* Header */}
        <nav className="flex items-center justify-between border-b border-white/[0.08] pb-6">
          <Link href="/innovation" className="flex items-center gap-3">
            <img
              src={LOGO}
              alt="STAMPERS"
              className="h-10 w-auto object-contain"
            />
            <span className="hidden text-[10px] font-semibold tracking-[0.3em] text-white/40 sm:block">
              INNOVATION SERIES
            </span>
          </Link>

          <Link
            href="/innovation"
            className="rounded-full border border-white/10 bg-white/[0.04] px-4 py-2.5 text-xs font-semibold text-white/65 transition hover:border-violet-400/40 hover:text-white"
          >
            ← Back to Innovation
          </Link>
        </nav>

        {/* Intro */}
        <section className="pb-10 pt-14 sm:pt-20">
          <div className="inline-flex items-center gap-2 rounded-full border border-violet-400/20 bg-violet-400/[0.07] px-4 py-2">
            <span className="h-1.5 w-1.5 rounded-full bg-violet-300" />
            <span className="text-[10px] font-bold tracking-[0.25em] text-violet-200">
              PARTICIPANT GUIDELINES
            </span>
          </div>

          <p className="mt-8 text-xs font-bold tracking-[0.4em] text-white/35">
            BEFORE YOU BEGIN
          </p>

          <h1 className="mt-4 text-4xl font-black tracking-[-0.045em] sm:text-6xl">
            Competition
            <br />
            <span className="bg-gradient-to-r from-violet-300 via-fuchsia-300 to-blue-300 bg-clip-text text-transparent">
              Rules & Guidelines.
            </span>
          </h1>

          <p className="mt-6 max-w-2xl text-sm leading-7 text-white/45 sm:text-base">
            A fair competition begins with clear expectations. Read each
            guideline carefully before entering the STAMPERS INNOVATION
            examination.
          </p>
        </section>

        {/* Overview */}
        <section className="mb-12 grid grid-cols-2 gap-4 sm:grid-cols-3">
          {[
            { value: "30", label: "TOTAL QUESTIONS" },
            { value: "30 MIN", label: "EXAMINATION TIME" },
            { value: "01", label: "ATTEMPT PER ACCOUNT" },
          ].map((item, index) => (
            <div
              key={item.label}
              className={`rounded-2xl border border-white/[0.09] bg-white/[0.035] p-5 sm:p-6 ${
                index === 2 ? "col-span-2 sm:col-span-1" : ""
              }`}
            >
              <p className="text-3xl font-black tracking-tight sm:text-4xl">
                {item.value}
              </p>
              <p className="mt-3 text-[9px] font-bold tracking-[0.18em] text-white/35 sm:text-[10px]">
                {item.label}
              </p>
            </div>
          ))}
        </section>

        {/* Rules */}
        <section>
          <div className="mb-6 flex items-center justify-between">
            <div>
              <p className="text-[10px] font-bold tracking-[0.3em] text-violet-300">
                THE GUIDELINES
              </p>
              <h2 className="mt-2 text-2xl font-bold tracking-tight">
                Seven things to know.
              </h2>
            </div>
            <span className="text-xs font-semibold text-white/30">
              07 RULES
            </span>
          </div>

          <div className="space-y-3">
            {rules.map((rule) => (
              <article
                key={rule.number}
                className="group rounded-2xl border border-white/[0.08] bg-[#111221]/80 p-5 transition duration-300 hover:border-violet-400/30 hover:bg-[#17172a] sm:p-6"
              >
                <div className="flex items-start gap-4 sm:gap-6">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-violet-300/15 bg-violet-400/[0.08] text-sm font-black text-violet-200 transition group-hover:border-violet-300/35 group-hover:bg-violet-400/15">
                    {rule.number}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-3">
                      <h3 className="text-base font-bold tracking-tight sm:text-lg">
                        {rule.title}
                      </h3>
                      <span className="rounded-full border border-white/[0.08] px-2.5 py-1 text-[8px] font-bold tracking-[0.15em] text-white/35">
                        {rule.tag}
                      </span>
                    </div>

                    <p className="mt-3 text-xs leading-7 text-white/45 sm:text-sm">
                      {rule.description}
                    </p>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* Agreement notice */}
        <section className="mt-10 overflow-hidden rounded-2xl border border-violet-400/20 bg-gradient-to-br from-violet-500/[0.10] to-blue-500/[0.04] p-6 sm:p-8">
          <p className="text-[10px] font-bold tracking-[0.25em] text-violet-200">
            PARTICIPANT ACKNOWLEDGEMENT
          </p>

          <h3 className="mt-3 text-xl font-bold">
            Excellence begins with integrity.
          </h3>

          <p className="mt-3 text-xs leading-7 text-white/50 sm:text-sm">
            By proceeding, you confirm that you have read these rules and
            agree to participate fairly. Your camera permission is used for
            the system check and local preview.
          </p>
        </section>

        {/* CTA */}
        <section className="pb-12 pt-8">
          <Link
            href="/innovation/check"
            className="group flex w-full items-center justify-center gap-3 rounded-2xl bg-gradient-to-r from-violet-600 via-violet-500 to-fuchsia-500 px-6 py-5 text-sm font-bold shadow-[0_12px_40px_rgba(124,58,237,0.22)] transition hover:-translate-y-1 hover:shadow-[0_16px_45px_rgba(124,58,237,0.35)]"
          >
            Continue to System Check
            <span className="transition group-hover:translate-x-1">→</span>
          </Link>

          <p className="mt-4 text-center text-[10px] tracking-wide text-white/30">
            PLEASE ENSURE YOU ARE READY BEFORE STARTING YOUR ATTEMPT.
          </p>
        </section>

        {/* Footer */}
        <footer className="flex flex-col items-center justify-between gap-4 border-t border-white/[0.08] py-7 text-center sm:flex-row sm:text-left">
          <div className="flex items-center gap-3">
            <img
              src={LOGO}
              alt="STAMPERS"
              className="h-8 w-auto opacity-70"
            />
            <span className="text-[10px] tracking-[0.2em] text-white/35">
              THINK. BUILD. COMPETE.
            </span>
          </div>

          <p className="text-[10px] tracking-wider text-white/30">
            © {new Date().getFullYear()} STAMPERS. ALL RIGHTS RESERVED.
          </p>
        </footer>
      </div>
    </main>
  );
}
