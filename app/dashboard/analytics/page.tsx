import type { Metadata } from "next";
import { AnalyticsClient } from "./client";
import { buildInsights } from "./insights";
import { addDays, dayRange, formatDay } from "@/lib/dates";
import { activityStreak, percent, progressOn, progressOver } from "@/lib/habit-stats";
import { loadHabits } from "@/lib/habits";
import { requireUser } from "@/lib/session";
import { getToday } from "@/lib/timezone";

export const metadata: Metadata = { title: "Analytics" };

const HEATMAP_WEEKS = 15;

export default async function AnalyticsPage() {
  const user = await requireUser();
  const { timeZone, today } = await getToday();
  const habits = await loadHabits(user.id, timeZone);

  const last30Days = dayRange(addDays(today, -29), today);
  const last14Days = last30Days.slice(-14);
  const streak = activityStreak(habits, today);

  const dailyData = last14Days.map((day) => {
    const progress = progressOn(habits, day);
    return {
      name: formatDay(day, { month: "short", day: "numeric" }),
      value: percent(progress),
      completed: progress.done,
      total: progress.due,
    };
  });

  const consistency = habits.map((habit) => ({
    name: habit.name,
    time: habit.time,
    progress: progressOver([habit], last30Days, today),
  }));
  const strongest = consistency
    .filter((habit) => habit.progress.done > 0)
    .sort((a, b) => percent(b.progress) - percent(a.progress) || b.progress.done - a.progress.done)[0];

  const completedDays = habits.flatMap((habit) => last30Days.filter((day) => habit.done.has(day)));

  return (
    <AnalyticsClient
      dailyData={dailyData}
      habitConsistencyData={consistency.map(({ name, progress }) => ({
        name: name.length > 16 ? `${name.slice(0, 15)}…` : name,
        value: percent(progress),
        completed: progress.done,
        total: progress.due,
      }))}
      heatmapDays={dayRange(addDays(today, 1 - HEATMAP_WEEKS * 7), today).map((day) => ({
        label: formatDay(day, { month: "short", day: "numeric", year: "numeric" }),
        count: progressOn(habits, day).done,
      }))}
      insights={buildInsights({
        habits: consistency,
        completedDays,
        lastWeek: progressOver(habits, last14Days.slice(7), today),
        previousWeek: progressOver(habits, last14Days.slice(0, 7), today),
        currentStreak: streak.current,
      })}
      stats={{
        totalCompletions: completedDays.length,
        averageCompletionRate: percent(progressOver(habits, last30Days, today)),
        bestStreak: streak.longest,
        strongestHabit: strongest?.name ?? "None yet",
      }}
    />
  );
}
