import { unlockAchievements } from "@/lib/achievements";
import { ApiError, readBody, userRoute } from "@/lib/api";
import { dayKeyAt, keyToDate } from "@/lib/dates";
import { prisma } from "@/lib/prisma";
import { logInput } from "@/lib/validation";

export const POST = userRoute(async (req, user) => {
  const { habitId, date: day, completed } = await readBody(req, logInput);

  // The furthest-ahead time zone is UTC+14, so nobody is on a later day than this.
  if (day > dayKeyAt(new Date(), "Pacific/Kiritimati")) {
    throw new ApiError(400, "You can't complete a habit in the future.");
  }

  const habit = await prisma.habit.findFirst({ where: { id: habitId, userId: user.id }, select: { id: true } });
  if (!habit) throw new ApiError(404, "Habit not found.");

  const date = keyToDate(day);
  await prisma.habitLog.upsert({
    where: { habitId_date: { habitId, date } },
    update: { completed },
    create: { habitId, date, completed },
  });

  return { achievements: completed ? await unlockAchievements(user.id) : [] };
});
