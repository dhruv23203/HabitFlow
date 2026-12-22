// A "day key" is a calendar day written as yyyy-MM-dd, as seen by the user in their own time zone.
// The server never guesses the user's day from its own clock: it converts through a time zone, and
// all arithmetic below runs in UTC so it can't be shifted by daylight saving.

export type DayKey = string;

const DAY_MS = 86_400_000;

/** The calendar day at an instant, in a time zone (the device's own when omitted). */
export function dayKeyAt(instant: Date, timeZone?: string): DayKey {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(instant);
  const get = (type: string) => parts.find((part) => part.type === type)?.value ?? "";
  return `${get("year")}-${get("month")}-${get("day")}`;
}

export function keyToDate(key: DayKey): Date {
  return new Date(`${key}T00:00:00.000Z`);
}

export function dateToKey(date: Date): DayKey {
  return date.toISOString().slice(0, 10);
}

export function isDayKey(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = keyToDate(value);
  return !Number.isNaN(date.getTime()) && dateToKey(date) === value;
}

export function addDays(key: DayKey, days: number): DayKey {
  return dateToKey(new Date(keyToDate(key).getTime() + days * DAY_MS));
}

/** Days from `from` to `to`; negative when `to` is earlier. */
export function daysBetween(from: DayKey, to: DayKey): number {
  return Math.round((keyToDate(to).getTime() - keyToDate(from).getTime()) / DAY_MS);
}

/** 0 = Sunday ... 6 = Saturday */
export function weekday(key: DayKey): number {
  return keyToDate(key).getUTCDay();
}

/** Monday of the week containing `key`. */
export function weekStart(key: DayKey): DayKey {
  return addDays(key, -((weekday(key) + 6) % 7));
}

/** Every day from `start` to `end`, inclusive. */
export function dayRange(start: DayKey, end: DayKey): DayKey[] {
  const length = daysBetween(start, end) + 1;
  return Array.from({ length: Math.max(length, 0) }, (_, i) => addDays(start, i));
}

export function formatDay(key: DayKey, options: Intl.DateTimeFormatOptions): string {
  return keyToDate(key).toLocaleDateString("en-US", { ...options, timeZone: "UTC" });
}

export function isTimeZone(value: string): boolean {
  try {
    new Intl.DateTimeFormat("en-US", { timeZone: value });
    return true;
  } catch {
    return false;
  }
}
