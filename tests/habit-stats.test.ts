import { describe, expect, it } from "vitest";
import { dayRange } from "@/lib/dates";
import {
  activityStreak,
  habitStreak,
  isDue,
  momentum,
  percent,
  progressOn,
  progressOver,
  type HabitHistory,
} from "@/lib/habit-stats";

// 2026-12-14 is a Monday.
const TODAY = "2026-12-23"; // Wednesday

const daily = (done: string[], createdOn = "2026-12-01"): HabitHistory => ({
  frequency: "daily",
  goal: 1,
  createdOn,
  done: new Set(done),
});
const weekly = (goal: number, done: string[], createdOn = "2026-12-01"): HabitHistory => ({
  frequency: "weekly",
  goal,
  createdOn,
  done: new Set(done),
});

describe("daily streaks", () => {
  it("survive until today is over", () => {
    expect(habitStreak(daily(["2026-12-21", "2026-12-22"]), TODAY)).toEqual({ current: 2, longest: 2 });
    expect(habitStreak(daily(["2026-12-21", "2026-12-22", TODAY]), TODAY)).toEqual({ current: 3, longest: 3 });
  });

  it("end after a missed day but keep the record", () => {
    const habit = daily(["2026-12-10", "2026-12-11", "2026-12-12", "2026-12-21"]);
    expect(habitStreak(habit, TODAY)).toEqual({ current: 0, longest: 3 });
  });

  it("count beyond a year", () => {
    expect(habitStreak(daily(dayRange("2025-01-01", TODAY)), TODAY).current).toBe(722);
  });

  it("are zero without completions", () => {
    expect(habitStreak(daily([]), TODAY)).toEqual({ current: 0, longest: 0 });
  });
});

describe("weekly streaks", () => {
  it("count weeks that met the goal, and allow the current week to be unfinished", () => {
    const habit = weekly(2, ["2026-12-08", "2026-12-10", "2026-12-14", "2026-12-20", "2026-12-21"]);
    expect(habitStreak(habit, TODAY)).toEqual({ current: 2, longest: 2 });
  });

  it("don't count a week that fell short", () => {
    expect(habitStreak(weekly(3, ["2026-12-14", "2026-12-15"]), TODAY)).toEqual({ current: 0, longest: 0 });
  });
});

describe("what is due", () => {
  it("ignores days before the habit existed", () => {
    expect(isDue(daily([], TODAY), "2026-12-22")).toBe(false);
    expect(isDue(daily([], TODAY), TODAY)).toBe(true);
  });

  it("only asks for a weekly habit when it can't wait any longer", () => {
    const habit = weekly(2, ["2026-12-14"]);
    expect(isDue(habit, "2026-12-14")).toBe(true); // done that day
    expect(isDue(habit, "2026-12-19")).toBe(false); // Saturday: Sunday is still left
    expect(isDue(habit, "2026-12-20")).toBe(true); // Sunday: last chance
  });

  it("gives a weekly habit that met its goal a full score", () => {
    const habit = weekly(3, ["2026-12-14", "2026-12-16", "2026-12-18"]);
    expect(percent(progressOver([habit], dayRange("2026-12-14", "2026-12-20"), TODAY))).toBe(100);
  });

  it("charges a weekly habit for exactly the completions it missed", () => {
    const habit = weekly(3, ["2026-12-14"]);
    expect(progressOver([habit], dayRange("2026-12-14", "2026-12-20"), TODAY)).toEqual({ done: 1, due: 3 });
  });
});

describe("progress", () => {
  it("doesn't hold an unfinished today, or future days, against the user", () => {
    const habit = daily(["2026-12-21", "2026-12-22"], "2026-12-21");
    expect(progressOver([habit], dayRange("2026-12-21", "2026-12-27"), TODAY)).toEqual({ done: 2, due: 2 });
  });

  it("is zero when nothing is due", () => {
    expect(percent(progressOn([], TODAY))).toBe(0);
  });
});

describe("activity", () => {
  it("joins completions from different habits into one streak", () => {
    const habits = [daily(["2026-12-21", TODAY]), daily(["2026-12-22"])];
    expect(activityStreak(habits, TODAY)).toEqual({ current: 3, longest: 3 });
  });

  it("measures momentum from when the user started, up to 14 days", () => {
    expect(momentum([], TODAY)).toBe(0);
    expect(momentum([daily([TODAY], TODAY)], TODAY)).toBe(100);
    expect(momentum([daily(dayRange("2026-12-17", TODAY))], TODAY)).toBe(50);
  });
});
