export type HabitView = {
  id: string;
  name: string;
  description: string | null;
  time: string | null;
  color: string;
  frequency: string;
  goal: number;
  difficulty: string;
  priority: string;
  category: string;
  completedToday: boolean;
  dueToday: boolean;
  /** Days for daily habits, weeks for weekly ones. */
  currentStreak: number;
  weekCount: number;
  /** Oldest first, ending today. */
  lastSevenDays: boolean[];
};
