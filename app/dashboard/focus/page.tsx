"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { FocusTimer } from "@/components/FocusTimer";
import { HabitCard } from "@/components/HabitCard";
import { Habit, HabitLog, Streak } from "@/types";
import { notifyHabitsChanged } from "@/lib/habit-events";

interface HabitWithData extends Habit {
  logs: HabitLog[];
  streak: Streak | null;
}

export default function FocusPage() {
  const router = useRouter();
  const [habits, setHabits] = useState<HabitWithData[]>([]);
  const [logs, setLogs] = useState<HabitLog[]>([]);
  const [streaks, setStreaks] = useState<Streak[]>([]);

  const fetchHabits = useCallback(async () => {
    const res = await fetch("/api/habits", { cache: "no-store" });
    const data = await res.json();
    const habitsData: HabitWithData[] = data.habits;
    setHabits(habitsData);
    setStreaks(habitsData.filter((h) => h.streak).map((h) => h.streak as Streak));
    setLogs(habitsData.flatMap((h) => h.logs || []));
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      fetchHabits();
    }, 0);

    return () => window.clearTimeout(timer);
  }, [fetchHabits]);

  const handleToggle = async (habitId: string, completed: boolean) => {
    const now = new Date();
    setLogs((currentLogs) => {
      const todayKey = now.toDateString();
      const existingLog = currentLogs.find(
        (log) => log.habitId === habitId && new Date(log.date).toDateString() === todayKey
      );

      if (existingLog) {
        return currentLogs.map((log) =>
          log.id === existingLog.id ? { ...log, completed } : log
        );
      }

      return [
        ...currentLogs,
        {
          id: `temp-${habitId}-${now.getTime()}`,
          habitId,
          date: now,
          completed,
        },
      ];
    });

    const res = await fetch("/api/habits/log", {
      method: "POST",
      body: JSON.stringify({ habitId, date: now.toISOString(), completed }),
      headers: { "Content-Type": "application/json" },
    });
    if (!res.ok) {
      await fetchHabits();
      return;
    }
    await fetchHabits();
    notifyHabitsChanged();
    router.refresh();
  };

  const today = new Date();
  const todayLog = (habitId: string) =>
    logs.find((l) => l.habitId === habitId && new Date(l.date).toDateString() === today.toDateString());

  const totalToday = habits.length;
  const completedToday = habits.filter((h) => todayLog(h.id)?.completed).length;

  return (
    <div className="flex flex-col gap-8 items-center min-h-[calc(100vh-10rem)]">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center"
      >
        <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">Focus Mode</h1>
        <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
          {completedToday}/{totalToday} habits complete today
        </p>
      </motion.div>

      <FocusTimer />

      {/* Today's habits in focus mode */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.3 }}
        className="w-full max-w-xl space-y-3"
      >
        <h2 className="text-sm font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wide">
          Today&apos;s Checklist
        </h2>
        {habits.length === 0 ? (
          <p className="text-center text-sm text-zinc-400 py-8">No habits to show</p>
        ) : (
          habits.map((habit) => (
            <HabitCard
              key={habit.id}
              habit={habit}
              log={todayLog(habit.id)}
              streak={streaks.find((s) => s.habitId === habit.id)}
              onToggle={handleToggle}
              onEdit={() => {}}
              onDelete={() => {}}
            />
          ))
        )}
      </motion.div>
    </div>
  );
}
