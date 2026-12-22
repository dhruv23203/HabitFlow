import type { Metadata } from "next";
import { DashboardClient } from "./client";
import { formatDay, weekday } from "@/lib/dates";
import { activityStreak, momentum, progressOn } from "@/lib/habit-stats";
import { loadHabits, toHabitView } from "@/lib/habits";
import { requireUser } from "@/lib/session";
import { getToday } from "@/lib/timezone";

export const metadata: Metadata = { title: "Dashboard" };

function greetingAt(timeZone: string): string {
  const hour = Number(
    new Intl.DateTimeFormat("en-US", { hour: "numeric", hourCycle: "h23", timeZone }).format(new Date())
  );
  if (hour < 12) return "Good morning";
  return hour < 17 ? "Good afternoon" : "Good evening";
}

export default async function DashboardPage() {
  const user = await requireUser();
  const { timeZone, today } = await getToday();
  const habits = await loadHabits(user.id, timeZone);

  const progress = progressOn(habits, today);
  const streak = activityStreak(habits, today);
  const momentumScore = momentum(habits, today);

  // 40% today's completions, 40% current streak against the personal best, 20% momentum.
  const productivityScore = Math.round(
    (progress.done / Math.max(progress.due, 1)) * 40 +
      (streak.current / Math.max(streak.longest, 1)) * 40 +
      momentumScore * 0.2
  );

  return (
    <DashboardClient
      habits={habits.map((habit) => toHabitView(habit, today))}
      stats={{
        completedToday: progress.done,
        dueToday: progress.due,
        currentStreak: streak.current,
        longestStreak: streak.longest,
        momentumScore,
        productivityScore,
      }}
      userName={user.name || user.email.split("@")[0]}
      greeting={greetingAt(timeZone)}
      dateLabel={formatDay(today, { weekday: "long", month: "long", day: "numeric" })}
      quoteIndex={weekday(today)}
    />
  );
}
