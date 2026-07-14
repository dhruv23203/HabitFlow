"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence } from "framer-motion";
import { Habit, HabitLog, Streak } from "@/types";
import { HabitCard } from "@/components/HabitCard";
import { HabitForm } from "@/components/HabitForm";
import { Button } from "@/components/ui/button";
import { Plus, Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useHabitStore } from "@/hooks/useHabits";
import { notifyHabitsChanged } from "@/lib/habit-events";

interface HabitWithRelations extends Habit {
  logs: HabitLog[];
  streak: Streak | null;
}

export function HabitList() {
  const router = useRouter();
  const { habits, logs, streaks, setHabits, setLogs, setStreaks, toggleHabitLog } = useHabitStore();
  const [loading, setLoading] = useState(true);
  const [formOpen, setFormOpen] = useState(false);
  const [editingHabit, setEditingHabit] = useState<Habit | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterCategory, setFilterCategory] = useState<string>("all");

  const fetchHabits = useCallback(async (showLoading = false) => {
    if (showLoading) {
      setLoading(true);
    }
    try {
      const res = await fetch("/api/habits", { cache: "no-store" });
      const data = await res.json();
      const habitsData: HabitWithRelations[] = data.habits;
      setHabits(habitsData.map((h) => ({ ...h, streak: undefined, logs: undefined } as unknown as Habit)));
      const allStreaks: Streak[] = habitsData.filter((h) => h.streak).map((h) => h.streak as Streak);
      const allLogs: HabitLog[] = habitsData.flatMap((h) => h.logs || []);
      setStreaks(allStreaks);
      setLogs(allLogs);
    } finally {
      setLoading(false);
    }
  }, [setHabits, setStreaks, setLogs]);

  useEffect(() => {
    fetchHabits(true);
  }, [fetchHabits]);

  const handleToggle = async (habitId: string, completed: boolean) => {
    const now = new Date();
    toggleHabitLog(habitId, now);
    const res = await fetch("/api/habits/log", {
      method: "POST",
      body: JSON.stringify({ habitId, date: now.toISOString(), completed }),
      headers: { "Content-Type": "application/json" },
    });
    if (!res.ok) {
      await fetchHabits();
      return;
    }
    await fetchHabits();
    notifyHabitsChanged();
    router.refresh();
  };

  const handleSave = async (habitData: Partial<Habit>) => {
    let res: Response;
    if (editingHabit) {
      res = await fetch("/api/habits", {
        method: "PUT",
        body: JSON.stringify({ id: editingHabit.id, ...habitData }),
        headers: { "Content-Type": "application/json" },
      });
    } else {
      res = await fetch("/api/habits", {
        method: "POST",
        body: JSON.stringify(habitData),
        headers: { "Content-Type": "application/json" },
      });
    }
    if (!res.ok) return;
    setFormOpen(false);
    setEditingHabit(null);
    await fetchHabits();
    notifyHabitsChanged();
    router.refresh();
  };

  const handleDelete = async (habitId: string) => {
    const res = await fetch(`/api/habits?id=${habitId}`, { method: "DELETE" });
    if (!res.ok) return;
    await fetchHabits();
    notifyHabitsChanged();
    router.refresh();
  };

  const handleEdit = (habit: Habit) => {
    setEditingHabit(habit);
    setFormOpen(true);
  };

  const today = new Date();
  const todayLog = (habitId: string) =>
    logs.find(
      (l) => l.habitId === habitId && new Date(l.date).toDateString() === today.toDateString()
    );

  const filtered = habits
    .filter((h) => {
      if (filterCategory !== "all" && h.category !== filterCategory) return false;
      if (searchQuery && !h.name.toLowerCase().includes(searchQuery.toLowerCase())) return false;
      return true;
    })
    .sort((a, b) => {
      const priorityOrder = { high: 0, medium: 1, low: 2 };
      return (priorityOrder[a.priority as keyof typeof priorityOrder] ?? 1) - (priorityOrder[b.priority as keyof typeof priorityOrder] ?? 1);
    });

  const categories = ["all", "health", "fitness", "learning", "productivity", "mindfulness"];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="relative w-72">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
          <Input
            placeholder="Search habits..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9 bg-white dark:bg-[#111113] border-zinc-200 dark:border-white/[0.08]"
          />
        </div>
        <Button
          onClick={() => { setEditingHabit(null); setFormOpen(true); }}
          className="gap-2 bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm shadow-indigo-500/30"
        >
          <Plus className="h-4 w-4" />
          Add Habit
        </Button>
      </div>

      {/* Category filter chips */}
      <div className="flex gap-2 flex-wrap">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setFilterCategory(cat)}
            className={`rounded-full px-3 py-1 text-xs font-medium capitalize transition-all ${
              filterCategory === cat
                ? "bg-indigo-600 dark:bg-indigo-500/20 text-white dark:text-indigo-400 shadow-sm ring-1 ring-indigo-500/50"
                : "bg-white dark:bg-[#111113] text-zinc-600 dark:text-zinc-400 border border-zinc-200 dark:border-white/[0.08] hover:bg-zinc-50 dark:hover:bg-white/[0.03]"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Habit Grid */}
      {loading ? (
        <div className="grid gap-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-24 rounded-2xl bg-zinc-100 dark:bg-white/[0.03] animate-pulse" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <div className="h-16 w-16 rounded-2xl bg-indigo-50 dark:bg-indigo-900/20 flex items-center justify-center mb-4">
            <Plus className="h-8 w-8 text-indigo-500" />
          </div>
          <p className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">No habits yet</p>
          <p className="mt-1 text-sm text-zinc-500">Create your first habit to start tracking</p>
          <Button
            onClick={() => setFormOpen(true)}
            className="mt-6 gap-2 bg-indigo-600 hover:bg-indigo-700 text-white"
          >
            <Plus className="h-4 w-4" /> Create Habit
          </Button>
        </div>
      ) : (
        <AnimatePresence mode="popLayout">
          <div className="grid gap-3">
            {filtered.map((habit) => (
              <HabitCard
                key={habit.id}
                habit={habit}
                log={todayLog(habit.id)}
                streak={streaks.find((s) => s.habitId === habit.id)}
                onToggle={handleToggle}
                onEdit={handleEdit}
                onDelete={handleDelete}
              />
            ))}
          </div>
        </AnimatePresence>
      )}

      {formOpen && (
        <HabitForm
          key={editingHabit?.id ?? "new"}
          open={formOpen}
          onClose={() => { setFormOpen(false); setEditingHabit(null); }}
          onSave={handleSave}
          initialData={editingHabit}
        />
      )}
    </div>
  );
}
