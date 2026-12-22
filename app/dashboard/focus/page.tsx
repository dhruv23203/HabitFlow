import type { Metadata } from "next";
import { FocusClient } from "./client";
import { loadHabits, toHabitView } from "@/lib/habits";
import { requireUser } from "@/lib/session";
import { getToday } from "@/lib/timezone";

export const metadata: Metadata = { title: "Focus Mode" };

export default async function FocusPage() {
  const user = await requireUser();
  const { timeZone, today } = await getToday();
  const habits = await loadHabits(user.id, timeZone);

  return <FocusClient habits={habits.map((habit) => toHabitView(habit, today))} />;
}
