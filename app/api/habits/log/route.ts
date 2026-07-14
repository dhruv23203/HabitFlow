import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { startOfDay, subDays } from "date-fns";

async function recalculateStreak(habitId: string) {
  const logs = await prisma.habitLog.findMany({
    where: { habitId, completed: true },
    orderBy: { date: "desc" },
  });

  if (logs.length === 0) {
    await prisma.streak.upsert({
      where: { habitId },
      update: { currentStreak: 0 },
      create: { habitId, currentStreak: 0, longestStreak: 0 },
    });
    return;
  }

  let currentStreak = 0;
  let longestStreak = 0;
  let streak = 0;
  const today = startOfDay(new Date());
  const completedDates = new Set(
    logs.map((log) => startOfDay(new Date(log.date)).getTime())
  );

  // Calculate consecutive days streak from today backwards
  for (let i = 0; i <= 365; i++) {
    const checkDate = startOfDay(subDays(today, i));
    const hasLog = completedDates.has(checkDate.getTime());
    if (hasLog) {
      streak++;
      if (streak > longestStreak) longestStreak = streak;
    } else if (i > 0) {
      break;
    }
  }
  currentStreak = streak;

  // Get existing streak for longestStreak comparison
  const existing = await prisma.streak.findUnique({ where: { habitId } });
  const finalLongest = Math.max(longestStreak, existing?.longestStreak ?? 0);

  await prisma.streak.upsert({
    where: { habitId },
    update: { currentStreak, longestStreak: finalLongest },
    create: { habitId, currentStreak, longestStreak: finalLongest },
  });
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user) return new NextResponse("Unauthorized", { status: 401 });
  const userId = (session.user as { id: string }).id;

  const { habitId, date, completed } = await req.json();
  if (!habitId || typeof completed !== "boolean") {
    return new NextResponse("Missing habitId or completed", { status: 400 });
  }

  const habit = await prisma.habit.findFirst({
    where: { id: habitId, userId },
    select: { id: true },
  });

  if (!habit) {
    return new NextResponse("Habit not found", { status: 404 });
  }

  const logDate = startOfDay(new Date(date));

  const log = await prisma.habitLog.upsert({
    where: { habitId_date: { habitId, date: logDate } },
    update: { completed },
    create: { habitId, date: logDate, completed },
  });

  await recalculateStreak(habitId);

  const streak = await prisma.streak.findUnique({ where: { habitId } });

  return NextResponse.json({ log, streak });
}
