import { create } from "zustand";
import { Habit, HabitLog, Streak } from "@/types";

interface HabitState {
  habits: Habit[];
  logs: HabitLog[];
  streaks: Streak[];
  isLoading: boolean;
  setHabits: (habits: Habit[]) => void;
  setLogs: (logs: HabitLog[]) => void;
  setStreaks: (streaks: Streak[]) => void;
  addHabit: (habit: Habit) => void;
  updateHabit: (habit: Habit) => void;
  deleteHabit: (id: string) => void;
  toggleHabitLog: (habitId: string, date: Date) => void;
  setIsLoading: (loading: boolean) => void;
}

export const useHabitStore = create<HabitState>((set) => ({
  habits: [],
  logs: [],
  streaks: [],
  isLoading: false,
  setHabits: (habits) => set({ habits }),
  setLogs: (logs) => set({ logs }),
  setStreaks: (streaks) => set({ streaks }),
  addHabit: (habit) =>
    set((state) => ({ habits: [...state.habits, habit] })),
  updateHabit: (updatedHabit) =>
    set((state) => ({
      habits: state.habits.map((h) => (h.id === updatedHabit.id ? updatedHabit : h)),
    })),
  deleteHabit: (id) =>
    set((state) => ({ habits: state.habits.filter((h) => h.id !== id) })),
  toggleHabitLog: (habitId, date) =>
    set((state) => {
      const existingLogIndex = state.logs.findIndex(
        (log) =>
          log.habitId === habitId &&
          new Date(log.date).toDateString() === date.toDateString()
      );

      if (existingLogIndex >= 0) {
        const newLogs = [...state.logs];
        newLogs[existingLogIndex].completed = !newLogs[existingLogIndex].completed;
        return { logs: newLogs };
      } else {
        return {
          logs: [
            ...state.logs,
            { id: Math.random().toString(), habitId, date, completed: true },
          ],
        };
      }
    }),
  setIsLoading: (isLoading) => set({ isLoading }),
}));
