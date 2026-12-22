import { describe, expect, it } from "vitest";
import { addDays, dayKeyAt, dayRange, daysBetween, isDayKey, weekday, weekStart } from "@/lib/dates";

describe("dates", () => {
  it("uses the visitor's calendar day, not the server's", () => {
    const instant = new Date("2026-03-01T20:30:00Z");
    expect(dayKeyAt(instant, "UTC")).toBe("2026-03-01");
    expect(dayKeyAt(instant, "Asia/Kolkata")).toBe("2026-03-02");
    expect(dayKeyAt(new Date("2026-03-01T03:00:00Z"), "America/Los_Angeles")).toBe("2026-02-28");
  });

  it("steps across months, leap days and daylight saving changes", () => {
    expect(addDays("2028-02-28", 1)).toBe("2028-02-29");
    expect(addDays("2026-01-01", -1)).toBe("2025-12-31");
    expect(daysBetween("2026-03-01", "2026-04-01")).toBe(31);
    expect(dayRange("2026-03-28", "2026-03-31")).toHaveLength(4);
    expect(dayRange("2026-03-31", "2026-03-28")).toEqual([]);
  });

  it("starts weeks on Monday", () => {
    expect(weekStart("2026-12-20")).toBe("2026-12-14"); // Sunday
    expect(weekStart("2026-12-21")).toBe("2026-12-21"); // Monday
    expect(weekday("2026-12-20")).toBe(0);
  });

  it("rejects days that don't exist", () => {
    expect(isDayKey("2026-02-29")).toBe(false);
    expect(isDayKey("2026-13-01")).toBe(false);
    expect(isDayKey("2026-1-1")).toBe(false);
    expect(isDayKey("2028-02-29")).toBe(true);
  });
});
