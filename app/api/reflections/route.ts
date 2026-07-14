import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { startOfDay } from "date-fns";

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user) return new NextResponse("Unauthorized", { status: 401 });

  const userId = (session.user as any).id;
  const { content, date } = await req.json();

  const reflectionDate = startOfDay(new Date(date));

  const reflection = await prisma.reflection.upsert({
    where: { userId_date: { userId, date: reflectionDate } },
    update: { content },
    create: { userId, date: reflectionDate, content },
  });

  return NextResponse.json(reflection);
}

export async function GET(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user) return new NextResponse("Unauthorized", { status: 401 });

  const userId = (session.user as any).id;

  const reflections = await prisma.reflection.findMany({
    where: { userId },
    orderBy: { date: "desc" },
    take: 10,
  });

  return NextResponse.json(reflections);
}
