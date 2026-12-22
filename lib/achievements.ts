import "server-only";
import { activityStreak } from "@/lib/habit-stats";
import { loadHabits } from "@/lib/habits";
import { prisma } from "@/lib/prisma";
import { getToday } from "@/lib/timezone";

/** Records any milestones the user has reached and returns the names of the new ones. */
export async function unlockAchievements(userId: string): Promise<string[]> {
  const { timeZone, today } = await getToday();
  const [habits, unlocked] = await Promise.all([
    loadHabits(userId, timeZone),
    prisma.achievement.findMany({ where: { userId }, select: { name: true } }),
  ]);
  const completions = habits.reduce((sum, habit) => sum + habit.done.size, 0);
  const { longest } = activityStreak(habits, today);

  const reached = [
    habits.length > 0 && "First Habit",
    longest >= 7 && "7 Day Streak",
    longest >= 30 && "30 Day Streak",
    completions >= 100 && "100 Completions",
  ].filter((name): name is string => Boolean(name));

  const existing = new Set(unlocked.map((achievement) => achievement.name));
  const fresh = reached.filter((name) => !existing.has(name));
  if (fresh.length > 0) {
    await prisma.achievement.createMany({
      data: fresh.map((name) => ({ userId, name })),
      skipDuplicates: true,
    });
  }
  return fresh;
}
