import { ApiError, readBody, userRoute } from "@/lib/api";
import { dayKeyAt, keyToDate } from "@/lib/dates";
import { prisma } from "@/lib/prisma";
import { reflectionInput } from "@/lib/validation";

export const POST = userRoute(async (req, user) => {
  const { content, date: day } = await readBody(req, reflectionInput);
  if (day > dayKeyAt(new Date(), "Pacific/Kiritimati")) {
    throw new ApiError(400, "You can't write a reflection for the future.");
  }

  const date = keyToDate(day);
  await prisma.reflection.upsert({
    where: { userId_date: { userId: user.id, date } },
    update: { content },
    create: { userId: user.id, date, content },
  });
  return { success: true };
});
