import Link from "next/link";

export default function InnovationRulesPage() {
  return (
    <main className="min-h-screen bg-[#080b13] text-white px-5 py-16">
      <div className="max-w-3xl mx-auto">
        <Link
          href="/innovation"
          className="text-blue-400 text-sm hover:text-blue-300"
        >
          ← Back to INNOVATION
        </Link>

        <div className="mt-10 mb-10">
          <p className="text-blue-400 font-bold tracking-[0.3em] text-sm">
            STAMPERS COMPETITION
          </p>
          <h1 className="text-4xl md:text-5xl font-bold mt-4">
            Competition Rules<span className="text-blue-500">.</span>
          </h1>
          <p className="text-gray-400 mt-4">
            Read the instructions carefully before entering the examination.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-4 mb-8">
          <div className="bg-[#141923] border border-white/10 rounded-2xl p-5">
            <p className="text-3xl font-bold">30</p>
            <p className="text-gray-400 mt-1">Questions</p>
          </div>
          <div className="bg-[#141923] border border-white/10 rounded-2xl p-5">
            <p className="text-3xl font-bold">30 min</p>
            <p className="text-gray-400 mt-1">Time limit</p>
          </div>
        </div>

        <section className="space-y-5">
          {[
            ["01", "Examination duration", "You will have 30 minutes to answer 30 multiple-choice questions."],
            ["02", "One attempt", "The current competition system allows one attempt per participant account. Do not start until you are ready."],
            ["03", "Answer submission", "Your answers are saved through the examination system. Submit before the timer expires."],
            ["04", "Fair participation", "Do not communicate answers, use unauthorized assistance or attempt to manipulate the examination."],
            ["05", "Browser monitoring", "The system may record browser events such as tab switching, fullscreen exit and copy/paste attempts. These signals are not conclusive proof of misconduct."],
            ["06", "Camera permission", "Camera access is required for the system check. The current implementation displays a local camera preview; it does not record or upload webcam video or provide AI face recognition."],
            ["07", "Technical responsibility", "Use a stable internet connection and keep your device powered during the examination."]
          ].map(([number, title, description]) => (
            <div
              key={number}
              className="flex gap-5 bg-[#111620] border border-white/10 rounded-xl p-5"
            >
              <span className="text-blue-400 font-bold">{number}</span>
              <div>
                <h2 className="font-semibold text-lg">{title}</h2>
                <p className="text-gray-400 text-sm leading-7 mt-1">
                  {description}
                </p>
              </div>
            </div>
          ))}
        </section>

        <div className="mt-10 bg-blue-500/10 border border-blue-500/20 rounded-xl p-5">
          <p className="text-sm text-gray-300 leading-7">
            By proceeding, you confirm that you have read these rules and
            agree to participate fairly. Your camera permission is used for
            the system check and local preview.
          </p>
        </div>

        <Link
          href="/innovation/check"
          className="mt-8 flex items-center justify-center w-full rounded-xl bg-blue-600 hover:bg-blue-500 transition py-4 font-semibold"
        >
          Continue to System Check →
        </Link>
      </div>
    </main>
  );
}
