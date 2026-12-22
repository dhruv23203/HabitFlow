import Link from "next/link";
import { TimezoneSync } from "@/components/TimezoneSync";
import { CheckCircle2, Clock3, Flame, LineChart } from "lucide-react";

type AuthPageShellProps = {
  title: string;
  subtitle: string;
  children: React.ReactNode;
};

const previewHabits = [
  { name: "Morning run", time: "7:00 AM", tone: "bg-indigo-600" },
  { name: "Study session", time: "2:00 PM", tone: "bg-emerald-500" },
  { name: "Read notes", time: "9:00 PM", tone: "bg-amber-500" },
];

export function AuthPageShell({ title, subtitle, children }: AuthPageShellProps) {
  return (
    <div className="relative min-h-screen overflow-hidden bg-zinc-50 text-zinc-900 dark:bg-zinc-950 dark:text-zinc-50">
      <TimezoneSync />
      <div className="absolute inset-0 bg-[linear-gradient(135deg,rgba(79,70,229,0.12),transparent_34%),linear-gradient(225deg,rgba(16,185,129,0.10),transparent_36%)] dark:bg-[linear-gradient(135deg,rgba(79,70,229,0.18),transparent_34%),linear-gradient(225deg,rgba(16,185,129,0.12),transparent_36%)]" />
      <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(24,24,27,0.06)_1px,transparent_1px),linear-gradient(to_bottom,rgba(24,24,27,0.06)_1px,transparent_1px)] bg-[size:48px_48px] opacity-40 dark:bg-[linear-gradient(to_right,rgba(255,255,255,0.05)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.05)_1px,transparent_1px)]" />

      <header className="relative z-10 flex items-center justify-between px-6 py-5 sm:px-10">
        <Link href="/" className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 shadow-md shadow-indigo-500/30">
            <CheckCircle2 className="h-5 w-5 text-white" />
          </div>
          <span className="text-lg font-bold">HabitFlow</span>
        </Link>
        <Link
          href="/"
          className="text-sm font-medium text-zinc-500 transition-colors hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-50"
        >
          Back home
        </Link>
      </header>

      <main className="relative z-10 grid min-h-[calc(100vh-5rem)] items-center gap-10 px-6 pb-10 sm:px-10 lg:grid-cols-[1fr_28rem] lg:px-16">
        <section className="hidden max-w-2xl lg:block">
          <div className="inline-flex items-center gap-2 rounded-full border border-indigo-100 bg-white/70 px-4 py-1.5 text-xs font-semibold text-indigo-600 shadow-sm dark:border-indigo-500/20 dark:bg-zinc-900/70 dark:text-indigo-300">
            <LineChart className="h-3.5 w-3.5" />
            Build routines with clarity
          </div>
          <p className="mt-8 text-5xl font-extrabold tracking-tight text-zinc-950 dark:text-white">
            Keep every habit close to the moment it matters.
          </p>
          <p className="mt-5 max-w-xl text-lg leading-8 text-zinc-600 dark:text-zinc-300">
            Track streaks, set reminder times, and see what is coming next from one calm dashboard.
          </p>

          <div className="mt-10 grid max-w-xl gap-3">
            {previewHabits.map((habit) => (
              <div
                key={habit.name}
                className="flex items-center justify-between rounded-2xl border border-white/70 bg-white/75 p-4 shadow-xl shadow-zinc-900/5 backdrop-blur-xl dark:border-white/10 dark:bg-zinc-900/70 dark:shadow-none"
              >
                <div className="flex items-center gap-3">
                  <span className={`h-10 w-1.5 rounded-full ${habit.tone}`} />
                  <div>
                    <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-50">
                      {habit.name}
                    </p>
                    <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                      Scheduled habit
                    </p>
                  </div>
                </div>
                <div className="inline-flex items-center gap-1.5 rounded-full bg-zinc-100 px-3 py-1 text-xs font-semibold text-zinc-600 dark:bg-white/10 dark:text-zinc-300">
                  <Clock3 className="h-3.5 w-3.5" />
                  {habit.time}
                </div>
              </div>
            ))}
          </div>

          <div className="mt-6 inline-flex items-center gap-2 rounded-2xl border border-orange-100 bg-white/70 px-4 py-3 text-sm font-medium text-zinc-700 shadow-lg shadow-zinc-900/5 dark:border-orange-500/20 dark:bg-zinc-900/70 dark:text-zinc-200">
            <Flame className="h-4 w-4 text-orange-500" />
            Watch your streaks grow, day by day
          </div>
        </section>

        <section className="mx-auto w-full max-w-md">
          <div className="mb-8 text-center lg:text-left">
            <h1 className="text-3xl font-bold tracking-tight text-zinc-950 dark:text-white">
              {title}
            </h1>
            <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
              {subtitle}
            </p>
          </div>
          {children}
        </section>
      </main>
    </div>
  );
}
