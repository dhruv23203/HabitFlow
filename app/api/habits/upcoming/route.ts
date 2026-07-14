import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { startOfDay } from "date-fns";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user) return new NextResponse("Unauthorized", { status: 401 });

  const userId = (session.user as { id: string }).id;
  const today = startOfDay(new Date());

  const habits = await prisma.habit.findMany({
    where: {
      userId,
      time: { not: null },
    },
    select: {
      id: true,
      name: true,
      time: true,
      logs: {
        where: { date: { gte: today } },
        select: {
          id: true,
          habitId: true,
          date: true,
          completed: true,
        },
      },
    },
    orderBy: { time: "asc" },
  });

  return NextResponse.json({ habits });
}
