import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { ProfileClient } from "./client";

export default async function ProfilePage() {
  const session = await getServerSession(authOptions);
  if (!session?.user) redirect("/login");
  const userId = (session.user as any).id;

  const user = await prisma.user.findUnique({ where: { id: userId } });
  const habits = await prisma.habit.count({ where: { userId } });
  const totalLogs = await prisma.habitLog.count({ where: { habit: { userId }, completed: true } });
  const achievements = await prisma.achievement.findMany({ where: { userId } });

  return (
    <ProfileClient
      email={user?.email || ""}
      stats={{ habits, totalLogs, achievements: achievements.length }}
      achievements={achievements.map((a) => ({ ...a, unlockedAt: a.unlockedAt.toISOString() }))}
    />
  );
}
