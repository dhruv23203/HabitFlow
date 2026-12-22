"use client";

import { startTransition, useOptimistic, useRef } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { celebrate, errorMessage, send } from "@/lib/client-api";
import { dayKeyAt } from "@/lib/dates";
import type { HabitView } from "@/types/habit";

/** Ticks habits instantly, then saves and refreshes; a failed save springs back with a message. */
export function useHabitToggle(habits: HabitView[]) {
  const router = useRouter();
  const saving = useRef(new Set<string>());
  const [shown, showToggle] = useOptimistic(habits, (current, change: { id: string; completed: boolean }) =>
    current.map((habit) => (habit.id === change.id ? { ...habit, completedToday: change.completed } : habit))
  );

  const toggle = (id: string, completed: boolean) => {
    if (saving.current.has(id)) return;
    saving.current.add(id);

    startTransition(async () => {
      showToggle({ id, completed });
      try {
        const { achievements } = await send<{ achievements: string[] }>("POST", "/api/habits/log", {
          habitId: id,
          date: dayKeyAt(new Date()),
          completed,
        });
        celebrate(achievements);
        startTransition(() => router.refresh());
      } catch (error) {
        toast.error(errorMessage(error));
      } finally {
        saving.current.delete(id);
      }
    });
  };

  return { habits: shown, toggle };
}
