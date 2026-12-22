import { addDays, daysBetween, weekStart, type DayKey } from "@/lib/dates";

export type HabitHistory = {
  frequency: string;
  /** Completions wanted per week. Only used by weekly habits. */
  goal: number;
  createdOn: DayKey;
  done: ReadonlySet<DayKey>;
};

export type Streak = { current: number; longest: number };
export type Progress = { done: number; due: number };

function doneInWeek(habit: HabitHistory, monday: DayKey, before = addDays(monday, 7)): number {
  let count = 0;
  for (let day = monday; day < before; day = addDays(day, 1)) {
    if (habit.done.has(day)) count++;
  }
  return count;
}

export function weekCount(habit: HabitHistory, day: DayKey): number {
  return doneInWeek(habit, weekStart(day));
}

/**
 * Whether a habit counts towards a day's total.
 * Daily habits count every day from the day they were created. Weekly habits count on the days they
 * were done, and on days that can no longer be skipped if the week's goal is to be met.
 */
export function isDue(habit: HabitHistory, day: DayKey): boolean {
  if (habit.done.has(day)) return true;
  if (day < habit.createdOn) return false;
  if (habit.frequency !== "weekly") return true;

  const monday = weekStart(day);
  const remaining = habit.goal - doneInWeek(habit, monday, day);
  const daysLeft = 7 - daysBetween(monday, day);
  return remaining >= daysLeft;
}

export function progressOn(habits: HabitHistory[], day: DayKey): Progress {
  return {
    done: habits.filter((habit) => habit.done.has(day)).length,
    due: habits.filter((habit) => isDue(habit, day)).length,
  };
}

/** Progress over several days. Today only counts against the user once a habit is done. */
export function progressOver(habits: HabitHistory[], days: DayKey[], today: DayKey): Progress {
  const total = { done: 0, due: 0 };
  for (const day of days) {
    if (day > today) continue;
    const { done, due } = progressOn(habits, day);
    total.done += done;
    total.due += day === today ? done : due;
  }
  return total;
}

export function percent({ done, due }: Progress): number {
  return due > 0 ? Math.round((done / due) * 100) : 0;
}

/** Consecutive runs, `step` days apart. The latest period may still be open without ending a streak. */
function streakOf(periods: Iterable<DayKey>, latest: DayKey, step: number): Streak {
  const hit = new Set(periods);

  let longest = 0;
  for (const start of hit) {
    if (hit.has(addDays(start, -step))) continue;
    let length = 1;
    while (hit.has(addDays(start, length * step))) length++;
    longest = Math.max(longest, length);
  }

  let current = 0;
  let cursor = hit.has(latest) ? latest : addDays(latest, -step);
  while (hit.has(cursor)) {
    current++;
    cursor = addDays(cursor, -step);
  }

  return { current, longest };
}

/** Days in a row for daily habits; weeks in a row that met the goal for weekly habits. */
export function habitStreak(habit: HabitHistory, today: DayKey): Streak {
  if (habit.frequency !== "weekly") return streakOf(habit.done, today, 1);

  const weeks = new Set([...habit.done].map(weekStart));
  const met = [...weeks].filter((monday) => doneInWeek(habit, monday) >= habit.goal);
  return streakOf(met, weekStart(today), 7);
}

/** Days in a row with at least one completion of any habit. */
export function activityStreak(habits: HabitHistory[], today: DayKey): Streak {
  return streakOf(new Set(habits.flatMap((habit) => [...habit.done])), today, 1);
}

/** Share of the last 14 days (or of the days since starting, if fewer) with a completion. */
export function momentum(habits: HabitHistory[], today: DayKey): number {
  const activeDays = new Set(habits.flatMap((habit) => [...habit.done]));
  const first = [...activeDays, ...habits.map((habit) => habit.createdOn)].sort()[0];
  if (!first) return 0;

  const window = Math.min(14, Math.max(daysBetween(first, today) + 1, 1));
  let active = 0;
  for (let i = 0; i < window; i++) {
    if (activeDays.has(addDays(today, -i))) active++;
  }
  return Math.round((active / window) * 100);
}
