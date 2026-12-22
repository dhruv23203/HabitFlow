import type { Metadata } from "next";
import { Sidebar } from "@/components/layout/Sidebar";
import { Topbar } from "@/components/layout/Topbar";
import { TimezoneSync } from "@/components/TimezoneSync";
import { weekCount } from "@/lib/habit-stats";
import { loadHabits } from "@/lib/habits";
import { requireUser } from "@/lib/session";
import { getToday } from "@/lib/timezone";

export const metadata: Metadata = { robots: { index: false } };

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  const { timeZone, today } = await getToday();
  const habits = await loadHabits(user.id, timeZone);

  const reminders = habits.flatMap((habit) =>
    habit.time && !habit.done.has(today) && (habit.frequency === "daily" || weekCount(habit, today) < habit.goal)
      ? [{ id: habit.id, name: habit.name, time: habit.time }]
      : []
  );

  return (
    <div className="flex min-h-screen bg-zinc-50 dark:bg-zinc-950">
      <TimezoneSync />
      <Sidebar />
      <div className="relative flex min-w-0 flex-1 flex-col">
        <Topbar displayName={user.name || user.email.split("@")[0]} reminders={reminders} />
        <main className="mx-auto w-full max-w-7xl flex-1 p-4 sm:p-8 lg:p-12">{children}</main>
      </div>
    </div>
  );
}
