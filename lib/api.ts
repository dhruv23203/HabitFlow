import "server-only";
import { NextResponse } from "next/server";
import type { User } from "@prisma/client";
import type { z } from "zod";
import { getCurrentUser } from "@/lib/session";

export class ApiError extends Error {
  constructor(
    readonly status: number,
    message: string
  ) {
    super(message);
  }
}

export async function readBody<T extends z.ZodType>(req: Request, schema: T): Promise<z.output<T>> {
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    throw new ApiError(400, parsed.error.issues[0]?.message ?? "Invalid request.");
  }
  return parsed.data;
}

/** Wraps a route handler so every failure reaches the client as `{ error }` with the right status. */
export function publicRoute(handler: (req: Request) => Promise<unknown>) {
  return async (req: Request) => {
    try {
      return NextResponse.json(await handler(req));
    } catch (error) {
      if (error instanceof ApiError) {
        return NextResponse.json({ error: error.message }, { status: error.status });
      }
      console.error(error);
      return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 500 });
    }
  };
}

export function userRoute(handler: (req: Request, user: User) => Promise<unknown>) {
  return publicRoute(async (req) => {
    const user = await getCurrentUser();
    if (!user) throw new ApiError(401, "Please log in again.");
    return handler(req, user);
  });
}
