import { HabitList } from "@/components/HabitList";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Habits - HabitFlow",
};

export default function HabitsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
          My Habits
        </h1>
        <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
          Manage, track, and build your habits
        </p>
      </div>
      <HabitList />
    </div>
  );
}
