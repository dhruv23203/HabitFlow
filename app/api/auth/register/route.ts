import bcrypt from "bcrypt";
import { Prisma } from "@prisma/client";
import { ApiError, publicRoute, readBody } from "@/lib/api";
import { passwordProblem } from "@/lib/password";
import { prisma } from "@/lib/prisma";
import { clientIp, withinLimit } from "@/lib/rate-limit";
import { registerInput } from "@/lib/validation";

export const POST = publicRoute(async (req) => {
  const { name, email, password } = await readBody(req, registerInput);

  const problem = passwordProblem(password, email, name);
  if (problem) throw new ApiError(400, problem);

  const ip = clientIp(req.headers.get("x-forwarded-for"));
  if (!(await withinLimit(`register:${ip}`, 10, 60))) {
    throw new ApiError(429, "Too many sign-ups from this network. Please try again later.");
  }

  try {
    await prisma.user.create({ data: { name, email, password: await bcrypt.hash(password, 10) } });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      throw new ApiError(409, "An account with this email already exists.");
    }
    throw error;
  }
  return { success: true };
});
