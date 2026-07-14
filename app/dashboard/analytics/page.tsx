import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { AnalyticsClient } from "./client";
import { format, subDays, startOfDay, eachDayOfInterval } from "date-fns";

const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

type Insight = {
  type: "tip" | "trend" | "warning";
  title: string;
  message: string;
};

export const dynamic = "force-dynamic";

export default async function AnalyticsPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user) redirect("/login");
  const userId = (session.user as { id: string }).id;

  const today = startOfDay(new Date());
  const thirtyDaysAgo = subDays(today, 29);
  const thirteenDaysAgo = subDays(today, 13);

  const [habits, logs, allLogs] = await Promise.all([
    prisma.habit.findMany({
      where: { userId },
      include: { streak: true },
      orderBy: { createdAt: "asc" },
    }),
    prisma.habitLog.findMany({
      where: {
        habit: { userId },
        date: { gte: thirtyDaysAgo },
      },
    }),
    prisma.habitLog.findMany({
      where: { habit: { userId }, date: { gte: subDays(today, 180) } },
    }),
  ]);

  const totalHabits = habits.length;
  const completedLogs = logs.filter((log) => log.completed);
  const completionsByDate = new Map<string, number>();
  const completionsByHabit = new Map<string, number>();
  const completionsByWeekday = new Map<number, number>();

  completedLogs.forEach((log) => {
    const date = new Date(log.date);
    const dateKey = format(date, "yyyy-MM-dd");
    completionsByDate.set(dateKey, (completionsByDate.get(dateKey) ?? 0) + 1);
    completionsByHabit.set(log.habitId, (completionsByHabit.get(log.habitId) ?? 0) + 1);
    completionsByWeekday.set(date.getDay(), (completionsByWeekday.get(date.getDay()) ?? 0) + 1);
  });

  const dailyData = eachDayOfInterval({ start: thirteenDaysAgo, end: today }).map((day) => {
    const dayStr = format(day, "yyyy-MM-dd");
    const completed = completionsByDate.get(dayStr) ?? 0;
    return {
      name: format(day, "MMM d"),
      value: totalHabits > 0 ? Math.round((completed / totalHabits) * 100) : 0,
      completed,
      total: totalHabits,
    };
  });

  const habitConsistencyData = habits.map((habit) => {
    const completed = completionsByHabit.get(habit.id) ?? 0;
    return {
      name: habit.name.length > 16 ? `${habit.name.slice(0, 15)}...` : habit.name,
      value: Math.round((completed / 30) * 100),
      completed,
      total: 30,
    };
  });

  const totalCompletions = completedLogs.length;
  const averageCompletionRate =
    totalHabits > 0 ? Math.round((totalCompletions / (totalHabits * 30)) * 100) : 0;
  const bestStreak = habits.map((h) => h.streak?.longestStreak ?? 0).reduce((a, b) => Math.max(a, b), 0);
  const currentStreak = habits.map((h) => h.streak?.currentStreak ?? 0).reduce((a, b) => Math.max(a, b), 0);
  const strongestHabit = habitConsistencyData.reduce(
    (best, habit) => (habit.value > best.value ? habit : best),
    { name: "No habits", value: 0, completed: 0, total: 30 }
  );

  const lastSevenRate =
    totalHabits > 0
      ? Math.round(
          dailyData.slice(-7).reduce((sum, day) => sum + day.value, 0) /
            Math.max(dailyData.slice(-7).length, 1)
        )
      : 0;
  const previousSevenDays = eachDayOfInterval({
    start: subDays(today, 13),
    end: subDays(today, 7),
  });
  const previousSevenRate =
    totalHabits > 0
      ? Math.round(
          previousSevenDays.reduce((sum, day) => {
            const completed = completionsByDate.get(format(day, "yyyy-MM-dd")) ?? 0;
            return sum + Math.round((completed / totalHabits) * 100);
          }, 0) / Math.max(previousSevenDays.length, 1)
        )
      : 0;

  const bestWeekday = Array.from(completionsByWeekday.entries()).sort((a, b) => b[1] - a[1])[0];
  const weakestHabit = habitConsistencyData
    .filter((habit) => habit.completed > 0 || totalCompletions > 0)
    .sort((a, b) => a.value - b.value)[0];
  const habitsWithoutTime = habits.filter((habit) => !habit.time).length;

  const insights: Insight[] = [];

  if (totalHabits === 0) {
    insights.push({
      type: "tip",
      title: "Create your first habit",
      message: "Analytics will become useful once you add habits and complete them for a few days.",
    });
  } else if (totalCompletions === 0) {
    insights.push({
      type: "tip",
      title: "Start logging completions",
      message: "You have habits set up, but no completions in the last 30 days yet.",
    });
  } else {
    if (bestWeekday) {
      insights.push({
        type: "trend",
        title: `${WEEKDAYS[bestWeekday[0]]} is your strongest day`,
        message: `You logged ${bestWeekday[1]} completion${bestWeekday[1] === 1 ? "" : "s"} on ${WEEKDAYS[bestWeekday[0]]} in the last 30 days.`,
      });
    }

    insights.push({
      type: lastSevenRate >= previousSevenRate ? "trend" : "warning",
      title: lastSevenRate >= previousSevenRate ? "Your recent trend is improving" : "Your recent trend dipped",
      message: `Last 7 days averaged ${lastSevenRate}% vs ${previousSevenRate}% in the previous window.`,
    });

    if (weakestHabit && weakestHabit.value < 50) {
      insights.push({
        type: "warning",
        title: `${weakestHabit.name} needs attention`,
        message: `This habit is at ${weakestHabit.value}% consistency over the last 30 days.`,
      });
    } else if (strongestHabit.value > 0) {
      insights.push({
        type: "trend",
        title: `${strongestHabit.name} is your most consistent habit`,
        message: `It is running at ${strongestHabit.value}% consistency over the last 30 days.`,
      });
    }

    insights.push({
      type: currentStreak >= 7 ? "trend" : "tip",
      title: currentStreak >= 7 ? `${currentStreak} day active streak` : "Aim for a 7 day streak",
      message:
        currentStreak >= 7
          ? "You have crossed the first strong consistency milestone."
          : `Your best active streak is ${currentStreak} day${currentStreak === 1 ? "" : "s"} right now.`,
    });
  }

  if (habitsWithoutTime > 0) {
    insights.push({
      type: "tip",
      title: "Add reminder times",
      message: `${habitsWithoutTime} habit${habitsWithoutTime === 1 ? "" : "s"} do not have a time yet, so they cannot appear in upcoming notifications.`,
    });
  }

  return (
    <AnalyticsClient
      dailyData={dailyData}
      habitConsistencyData={habitConsistencyData}
      allLogs={allLogs.map((l) => ({ ...l, date: l.date.toISOString() }))}
      totalHabits={totalHabits}
      insights={insights.slice(0, 4)}
      stats={{
        totalCompletions,
        averageCompletionRate,
        bestStreak,
        strongestHabit: strongestHabit.name,
      }}
    />
  );
}
