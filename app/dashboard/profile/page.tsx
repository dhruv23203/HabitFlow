import type { Metadata } from "next";
import { ProfileClient } from "./client";
import { dayKeyAt, formatDay } from "@/lib/dates";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import { getTimeZone } from "@/lib/timezone";

export const metadata: Metadata = { title: "Profile" };

export default async function ProfilePage() {
  const user = await requireUser();
  const [timeZone, habits, completions, achievements] = await Promise.all([
    getTimeZone(),
    prisma.habit.count({ where: { userId: user.id } }),
    prisma.habitLog.count({ where: { habit: { userId: user.id }, completed: true } }),
    prisma.achievement.findMany({ where: { userId: user.id }, orderBy: { unlockedAt: "asc" } }),
  ]);
  const format = (date: Date) =>
    formatDay(dayKeyAt(date, timeZone), { month: "short", day: "numeric", year: "numeric" });

  return (
    <ProfileClient
      name={user.name}
      email={user.email}
      memberSince={format(user.createdAt)}
      hasPassword={user.password !== null}
      stats={{ habits, completions }}
      unlocked={Object.fromEntries(achievements.map((a) => [a.name, format(a.unlockedAt)]))}
    />
  );
}
