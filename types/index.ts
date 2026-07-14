export interface User {
  id: string;
  name?: string | null;
  email: string;
}

export interface Habit {
  id: string;
  userId: string;
  name: string;
  description: string | null;
  time: string | null;
  color: string;
  icon: string;
  frequency: string;
  goal: number;
  difficulty: string;
  priority: string;
  category: string;
  createdAt: Date;
}

export interface HabitLog {
  id: string;
  habitId: string;
  date: Date;
  completed: boolean;
}

export interface Streak {
  id: string;
  habitId: string;
  currentStreak: number;
  longestStreak: number;
}
