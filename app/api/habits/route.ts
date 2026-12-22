import { unlockAchievements } from "@/lib/achievements";
import { ApiError, readBody, userRoute } from "@/lib/api";
import { prisma } from "@/lib/prisma";
import { habitInput, habitUpdate } from "@/lib/validation";

const MAX_HABITS = 100;

export const POST = userRoute(async (req, user) => {
  const data = await readBody(req, habitInput);
  if ((await prisma.habit.count({ where: { userId: user.id } })) >= MAX_HABITS) {
    throw new ApiError(400, `You can track up to ${MAX_HABITS} habits.`);
  }

  await prisma.habit.create({ data: { ...data, userId: user.id } });
  return { achievements: await unlockAchievements(user.id) };
});

export const PUT = userRoute(async (req, user) => {
  const { id, ...data } = await readBody(req, habitUpdate);
  const { count } = await prisma.habit.updateMany({ where: { id, userId: user.id }, data });
  if (count === 0) throw new ApiError(404, "Habit not found.");
  return { success: true };
});

export const DELETE = userRoute(async (req, user) => {
  const id = new URL(req.url).searchParams.get("id");
  if (!id) throw new ApiError(400, "Missing habit id.");

  const { count } = await prisma.habit.deleteMany({ where: { id, userId: user.id } });
  if (count === 0) throw new ApiError(404, "Habit not found.");
  return { success: true };
});
