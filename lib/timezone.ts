import "server-only";
import { cookies, headers } from "next/headers";
import { dayKeyAt, isTimeZone, type DayKey } from "@/lib/dates";
import { TIMEZONE_COOKIE } from "@/lib/timezone-cookie";

/** The visitor's time zone: reported by their browser, else estimated by Vercel, else UTC. */
export async function getTimeZone(): Promise<string> {
  const fromBrowser = (await cookies()).get(TIMEZONE_COOKIE)?.value;
  if (fromBrowser && isTimeZone(fromBrowser)) return fromBrowser;

  const fromVercel = (await headers()).get("x-vercel-ip-timezone");
  return fromVercel && isTimeZone(fromVercel) ? fromVercel : "UTC";
}

export async function getToday(): Promise<{ timeZone: string; today: DayKey }> {
  const timeZone = await getTimeZone();
  return { timeZone, today: dayKeyAt(new Date(), timeZone) };
}
