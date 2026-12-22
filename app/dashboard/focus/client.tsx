"use client";

import Link from "next/link";
import { FocusTimer } from "@/components/FocusTimer";
import { HabitCard } from "@/components/HabitCard";
import { useHabitToggle } from "@/hooks/useHabitToggle";
import type { HabitView } from "@/types/habit";

export function FocusClient({ habits: savedHabits }: { habits: HabitView[] }) {
  const { habits, toggle } = useHabitToggle(savedHabits);
  const due = habits.filter((habit) => habit.dueToday || habit.completedToday).length;
  const done = habits.filter((habit) => habit.completedToday).length;

  return (
    <div className="flex flex-col items-center gap-8">
      <div className="text-center">
        <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">Focus Mode</h1>
        <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
          {due > 0 ? `${done}/${due} habits complete today` : "Nothing due today"}
        </p>
      </div>

      <FocusTimer />

      <div className="w-full max-w-xl space-y-3">
        <h2 className="text-sm font-semibold tracking-wide text-zinc-500 uppercase dark:text-zinc-400">
          Today&apos;s Checklist
        </h2>
        {habits.length === 0 ? (
          <p className="py-8 text-center text-sm text-zinc-500 dark:text-zinc-400">
            No habits yet.{" "}
            <Link href="/dashboard/habits" className="font-semibold text-indigo-600 dark:text-indigo-400">
              Create one
            </Link>
          </p>
        ) : (
          habits.map((habit) => <HabitCard key={habit.id} habit={habit} onToggle={toggle} />)
        )}
      </div>
    </div>
  );
}
