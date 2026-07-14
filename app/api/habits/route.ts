import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { startOfDay } from "date-fns";

export async function GET(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user) return new NextResponse("Unauthorized", { status: 401 });

  const userId = (session.user as any).id;
  const today = startOfDay(new Date());

  const habits = await prisma.habit.findMany({
    where: { userId },
    include: {
      streak: true,
      logs: {
        where: { date: { gte: today } },
      },
    },
    orderBy: [
      { priority: "desc" },
      { createdAt: "desc" },
    ],
  });

  // Get all logs for heatmap (last 180 days)
  const sixMonthsAgo = new Date();
  sixMonthsAgo.setDate(sixMonthsAgo.getDate() - 180);
  const allLogs = await prisma.habitLog.findMany({
    where: {
      habit: { userId },
      date: { gte: sixMonthsAgo },
    },
  });

  return NextResponse.json({ habits, allLogs });
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user) return new NextResponse("Unauthorized", { status: 401 });

  const userId = (session.user as any).id;
  const body = await req.json();

  const habit = await prisma.habit.create({
    data: { userId, ...body },
  });

  // Create an initial streak record
  await prisma.streak.create({
    data: { habitId: habit.id, currentStreak: 0, longestStreak: 0 },
  });

  return NextResponse.json(habit);
}

export async function PUT(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user) return new NextResponse("Unauthorized", { status: 401 });

  const body = await req.json();
  const { id, ...data } = body;

  const habit = await prisma.habit.update({
    where: { id },
    data,
  });

  return NextResponse.json(habit);
}

export async function DELETE(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user) return new NextResponse("Unauthorized", { status: 401 });

  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) return new NextResponse("Missing id", { status: 400 });

  await prisma.habit.delete({ where: { id } });
  return NextResponse.json({ success: true });
}
