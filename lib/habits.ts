import "server-only";
import { cache } from "react";
import type { Habit } from "@prisma/client";
import { addDays, dateToKey, dayKeyAt, type DayKey } from "@/lib/dates";
import { habitStreak, isDue, weekCount, type HabitHistory } from "@/lib/habit-stats";
import { prisma } from "@/lib/prisma";
import type { HabitView } from "@/types/habit";

export type HabitWithHistory = Habit & HabitHistory;

const PRIORITY_ORDER: Record<string, number> = { high: 0, medium: 1, low: 2 };

/** All of a user's habits with the days they were completed, most important first. */
export const loadHabits = cache(async (userId: string, timeZone: string): Promise<HabitWithHistory[]> => {
  const habits = await prisma.habit.findMany({
    where: { userId },
    include: { logs: { where: { completed: true }, select: { date: true } } },
    orderBy: { createdAt: "desc" },
  });

  return habits
    .map(({ logs, ...habit }) => ({
      ...habit,
      createdOn: dayKeyAt(habit.createdAt, timeZone),
      done: new Set(logs.map((log) => dateToKey(log.date))),
    }))
    .sort((a, b) => (PRIORITY_ORDER[a.priority] ?? 1) - (PRIORITY_ORDER[b.priority] ?? 1));
});

/** The plain data the browser needs to draw a habit. */
export function toHabitView(habit: HabitWithHistory, today: DayKey): HabitView {
  return {
    id: habit.id,
    name: habit.name,
    description: habit.description,
    time: habit.time,
    color: habit.color,
    frequency: habit.frequency,
    goal: habit.goal,
    difficulty: habit.difficulty,
    priority: habit.priority,
    category: habit.category,
    completedToday: habit.done.has(today),
    dueToday: isDue(habit, today),
    currentStreak: habitStreak(habit, today).current,
    weekCount: weekCount(habit, today),
    lastSevenDays: Array.from({ length: 7 }, (_, i) => habit.done.has(addDays(today, i - 6))),
  };
}
