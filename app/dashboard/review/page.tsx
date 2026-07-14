import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { WeeklyReviewClient } from "./client";
import { eachDayOfInterval, startOfWeek, endOfWeek, format, subDays, startOfDay } from "date-fns";

export default async function WeeklyReviewPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user) redirect("/login");
  const userId = (session.user as any).id;

  const today = startOfDay(new Date());
  const weekStart = startOfWeek(today, { weekStartsOn: 1 });
  const weekEnd = endOfWeek(today, { weekStartsOn: 1 });

  const habits = await prisma.habit.findMany({ where: { userId }, include: { streak: true } });
  const weekLogs = await prisma.habitLog.findMany({
    where: { habit: { userId }, date: { gte: weekStart, lte: weekEnd } },
  });

  const days = eachDayOfInterval({ start: weekStart, end: weekEnd });
  const dailyCounts = days.map((day) => ({
    name: format(day, "EEE"),
    value: weekLogs.filter(
      (l) => format(new Date(l.date), "yyyy-MM-dd") === format(day, "yyyy-MM-dd") && l.completed
    ).length,
  }));

  const totalCompleted = weekLogs.filter((l) => l.completed).length;
  const totalPossible = habits.length * 7;
  const weeklyRate = totalPossible > 0 ? Math.round((totalCompleted / totalPossible) * 100) : 0;

  const bestDayEntry = dailyCounts.reduce((a, b) => (a.value >= b.value ? a : b), { name: "—", value: 0 });
  const bestStreak = habits.map((h) => h.streak?.longestStreak ?? 0).reduce((a, b) => Math.max(a, b), 0);

  const reflections = await prisma.reflection.findMany({
    where: { userId, date: { gte: weekStart, lte: weekEnd } },
    orderBy: { date: "desc" },
  });

  return (
    <WeeklyReviewClient
      dailyCounts={dailyCounts}
      weeklyRate={weeklyRate}
      bestDay={bestDayEntry.name}
      bestStreak={bestStreak}
      totalCompleted={totalCompleted}
      reflections={reflections.map((r) => ({ ...r, date: r.date.toISOString(), createdAt: r.createdAt.toISOString() }))}
      userId={userId}
    />
  );
}
