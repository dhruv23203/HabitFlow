import type { Metadata } from "next";
import { WeeklyReviewClient } from "./client";
import { addDays, dateToKey, dayRange, formatDay, weekday, weekStart } from "@/lib/dates";
import { activityStreak, percent, progressOn, progressOver } from "@/lib/habit-stats";
import { loadHabits } from "@/lib/habits";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import { getToday } from "@/lib/timezone";

export const metadata: Metadata = { title: "Weekly Review" };

export default async function WeeklyReviewPage() {
  const user = await requireUser();
  const { timeZone, today } = await getToday();
  const [habits, reflections] = await Promise.all([
    loadHabits(user.id, timeZone),
    prisma.reflection.findMany({ where: { userId: user.id }, orderBy: { date: "desc" }, take: 14 }),
  ]);

  const monday = weekStart(today);
  const days = dayRange(monday, addDays(monday, 6));
  const dailyCounts = days.map((day) => ({
    name: formatDay(day, { weekday: "short" }),
    value: progressOn(habits, day).done,
  }));
  const bestDay = dailyCounts.reduce((best, day) => (day.value > best.value ? day : best));

  return (
    <WeeklyReviewClient
      dailyCounts={dailyCounts}
      weeklyRate={percent(progressOver(habits, days, today))}
      bestDay={bestDay.value > 0 ? bestDay.name : "—"}
      bestStreak={activityStreak(habits, today).longest}
      totalCompleted={dailyCounts.reduce((sum, day) => sum + day.value, 0)}
      quoteIndex={weekday(today)}
      today={today}
      reflections={reflections.map(({ date, content }) => {
        const day = dateToKey(date);
        return { day, label: formatDay(day, { weekday: "long", month: "short", day: "numeric" }), content };
      })}
    />
  );
}
