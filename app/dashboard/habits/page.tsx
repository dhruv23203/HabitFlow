import type { Metadata } from "next";
import { HabitList } from "@/components/HabitList";
import { loadHabits, toHabitView } from "@/lib/habits";
import { requireUser } from "@/lib/session";
import { getToday } from "@/lib/timezone";

export const metadata: Metadata = { title: "Habits" };

export default async function HabitsPage() {
  const user = await requireUser();
  const { timeZone, today } = await getToday();
  const habits = await loadHabits(user.id, timeZone);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">My Habits</h1>
        <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">Manage, track, and build your habits</p>
      </div>
      <HabitList habits={habits.map((habit) => toHabitView(habit, today))} />
    </div>
  );
}
