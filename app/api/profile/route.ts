import bcrypt from "bcrypt";
import { ApiError, readBody, userRoute } from "@/lib/api";
import { passwordProblem } from "@/lib/password";
import { prisma } from "@/lib/prisma";
import { withinLimit } from "@/lib/rate-limit";
import { passwordInput } from "@/lib/validation";

export const PUT = userRoute(async (req, user) => {
  const { currentPassword, newPassword } = await readBody(req, passwordInput);

  if (user.password) {
    if (!(await withinLimit(`password:${user.id}`, 10, 15))) {
      throw new ApiError(429, "Too many attempts. Please try again in 15 minutes.");
    }
    if (!(await bcrypt.compare(currentPassword ?? "", user.password))) {
      throw new ApiError(400, "Your current password is incorrect.");
    }
  }

  const problem = passwordProblem(newPassword, user.email, user.name ?? "");
  if (problem) throw new ApiError(400, problem);

  // Bumping the version signs out every existing session; the client signs this one back in.
  await prisma.user.update({
    where: { id: user.id },
    data: { password: await bcrypt.hash(newPassword, 10), sessionVersion: { increment: 1 } },
  });
  return { success: true };
});

export const DELETE = userRoute(async (_req, user) => {
  await prisma.user.delete({ where: { id: user.id } });
  return { success: true };
});
