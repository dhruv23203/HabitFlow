import "server-only";
import { createHash } from "node:crypto";
import { prisma } from "@/lib/prisma";

/**
 * Counts an attempt and says whether it is still within the limit. The counter lives in the
 * database because serverless instances don't share memory. Keys are hashed so no IPs are stored.
 */
export async function withinLimit(name: string, limit: number, windowMinutes: number): Promise<boolean> {
  const key = createHash("sha256").update(`${process.env.NEXTAUTH_SECRET}:${name}`).digest("hex");
  const now = new Date();
  const resetAt = new Date(now.getTime() + windowMinutes * 60_000);

  const [row] = await prisma.$queryRaw<{ count: number }[]>`
    INSERT INTO "RateLimit" ("key", "count", "resetAt") VALUES (${key}, 1, ${resetAt})
    ON CONFLICT ("key") DO UPDATE SET
      "count" = CASE WHEN "RateLimit"."resetAt" <= ${now} THEN 1 ELSE "RateLimit"."count" + 1 END,
      "resetAt" = CASE WHEN "RateLimit"."resetAt" <= ${now} THEN ${resetAt} ELSE "RateLimit"."resetAt" END
    RETURNING "count"`;

  if (row.count === 1) {
    await prisma.rateLimit.deleteMany({ where: { resetAt: { lt: now } } });
  }
  return row.count <= limit;
}

export function clientIp(forwardedFor: string | null | undefined): string {
  return forwardedFor?.split(",")[0].trim() || "unknown";
}
