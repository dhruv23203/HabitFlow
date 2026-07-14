import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { DashboardClient } from "./client";
import { startOfDay, subDays, format } from "date-fns";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user) redirect("/login");
  const userId = (session.user as { id: string }).id;

  const today = startOfDay(new Date());
  const fourteenDaysAgo = subDays(today, 14);

  const [user, habits] = await Promise.all([
    prisma.user.findUnique({
      where: { id: userId },
      select: { name: true, email: true },
    }),
    prisma.habit.findMany({
      where: { userId },
      include: {
        streak: true,
        logs: {
          where: { date: { gte: today } },
        },
      },
      orderBy: [{ priority: "desc" }, { createdAt: "desc" }],
    }),
  ]);

  // Fetch last 14 days of logs for momentum
  const recentLogs = await prisma.habitLog.findMany({
    where: {
      habit: { userId },
      date: { gte: fourteenDaysAgo },
      completed: true,
    },
  });

  const totalHabits = habits.length;
  const completedToday = habits.filter((h) => h.logs.some((l) => l.completed)).length;

  const allStreaks = habits.map((h) => h.streak?.currentStreak ?? 0);
  const currentStreak = allStreaks.length > 0 ? Math.max(...allStreaks) : 0;
  const longestStreak = habits.map((h) => h.streak?.longestStreak ?? 0).reduce((a, b) => Math.max(a, b), 0);

  // Momentum Score: ratio of days with at least one completion in last 14 days
  const daySet = new Set(recentLogs.map((l) => format(new Date(l.date), "yyyy-MM-dd")));
  const momentumScore = Math.round((daySet.size / 14) * 100);

  // Productivity Score: weighted average
  const productivityScore = Math.round(
    (completedToday / Math.max(totalHabits, 1)) * 40 +
    (currentStreak / Math.max(longestStreak, 1)) * 40 +
    (momentumScore / 100) * 20
  );

  return (
    <DashboardClient
      stats={{
        completedToday,
        totalHabits,
        currentStreak,
        longestStreak,
        momentumScore,
        productivityScore,
      }}
      userName={user?.name || user?.email.split("@")[0] || "there"}
    />
  );
}
