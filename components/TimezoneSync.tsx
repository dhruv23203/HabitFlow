"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { dayKeyAt } from "@/lib/dates";
import { TIMEZONE_COOKIE } from "@/lib/timezone-cookie";

/** Tells the server the visitor's time zone, and refreshes a page left open past midnight. */
export function TimezoneSync() {
  const router = useRouter();

  useEffect(() => {
    let shownDay = dayKeyAt(new Date());

    const sync = () => {
      const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
      const today = dayKeyAt(new Date());
      const known = document.cookie.split("; ").includes(`${TIMEZONE_COOKIE}=${timeZone}`);
      if (known && today === shownDay) return;

      shownDay = today;
      document.cookie = `${TIMEZONE_COOKIE}=${timeZone}; path=/; max-age=31536000; samesite=lax`;
      router.refresh();
    };

    sync();
    const interval = window.setInterval(sync, 60_000);
    window.addEventListener("focus", sync);
    return () => {
      window.clearInterval(interval);
      window.removeEventListener("focus", sync);
    };
  }, [router]);

  return null;
}
