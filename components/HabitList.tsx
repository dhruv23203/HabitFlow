"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence } from "framer-motion";
import { Plus, Search } from "lucide-react";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { HabitCard } from "@/components/HabitCard";
import { HabitForm } from "@/components/HabitForm";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useHabitToggle } from "@/hooks/useHabitToggle";
import { celebrate, send } from "@/lib/client-api";
import { CATEGORIES } from "@/lib/habit-options";
import type { HabitInput } from "@/lib/validation";
import type { HabitView } from "@/types/habit";

export function HabitList({ habits: savedHabits }: { habits: HabitView[] }) {
  const router = useRouter();
  const { habits, toggle } = useHabitToggle(savedHabits);
  const [form, setForm] = useState<{ habit: HabitView | null } | null>(null);
  const [deleting, setDeleting] = useState<HabitView | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [category, setCategory] = useState("all");

  const handleSave = async (input: HabitInput) => {
    if (form?.habit) {
      await send("PUT", "/api/habits", { id: form.habit.id, ...input });
    } else {
      const { achievements } = await send<{ achievements: string[] }>("POST", "/api/habits", input);
      celebrate(achievements);
    }
    setForm(null);
    router.refresh();
  };

  const handleDelete = async (habit: HabitView) => {
    await send("DELETE", `/api/habits?id=${encodeURIComponent(habit.id)}`);
    router.refresh();
  };

  const query = searchQuery.trim().toLowerCase();
  const filtered = habits.filter(
    (habit) => (category === "all" || habit.category === category) && habit.name.toLowerCase().includes(query)
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:w-72">
          <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-zinc-400" />
          <Input
            type="search"
            aria-label="Search habits"
            placeholder="Search habits..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="border-zinc-200 bg-white pl-9 dark:border-white/[0.08] dark:bg-[#111113]"
          />
        </div>
        <Button
          onClick={() => setForm({ habit: null })}
          className="gap-2 bg-indigo-600 text-white shadow-sm shadow-indigo-500/30 hover:bg-indigo-700"
        >
          <Plus className="h-4 w-4" /> New Habit
        </Button>
      </div>

      <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by category">
        {["all", ...CATEGORIES].map((option) => (
          <button
            key={option}
            type="button"
            aria-pressed={category === option}
            onClick={() => setCategory(option)}
            className={`rounded-full px-3 py-1.5 text-xs font-medium capitalize transition-colors ${
              category === option
                ? "bg-indigo-600 text-white"
                : "border border-zinc-200 bg-white text-zinc-600 hover:border-zinc-300 dark:border-white/[0.08] dark:bg-[#111113] dark:text-zinc-400 dark:hover:border-white/20"
            }`}
          >
            {option}
          </button>
        ))}
      </div>

      {habits.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-50 dark:bg-indigo-900/20">
            <Plus className="h-8 w-8 text-indigo-500" />
          </div>
          <p className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">No habits yet</p>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">Create your first habit to start tracking</p>
          <Button
            onClick={() => setForm({ habit: null })}
            className="mt-6 gap-2 bg-indigo-600 text-white hover:bg-indigo-700"
          >
            <Plus className="h-4 w-4" /> Create Habit
          </Button>
        </div>
      ) : filtered.length === 0 ? (
        <div className="py-16 text-center">
          <p className="font-semibold text-zinc-900 dark:text-zinc-100">No matching habits</p>
          <Button
            variant="link"
            onClick={() => {
              setSearchQuery("");
              setCategory("all");
            }}
          >
            Clear filters
          </Button>
        </div>
      ) : (
        <div className="grid gap-3">
          <AnimatePresence mode="popLayout">
            {filtered.map((habit) => (
              <HabitCard
                key={habit.id}
                habit={habit}
                onToggle={toggle}
                onEdit={() => setForm({ habit })}
                onDelete={() => setDeleting(habit)}
              />
            ))}
          </AnimatePresence>
        </div>
      )}

      {form && <HabitForm habit={form.habit} onClose={() => setForm(null)} onSave={handleSave} />}
      {deleting && (
        <ConfirmDialog
          title={`Delete "${deleting.name}"?`}
          description="This also deletes its history and streak. It can't be undone."
          confirmLabel="Delete habit"
          onConfirm={() => handleDelete(deleting)}
          onClose={() => setDeleting(null)}
        />
      )}
    </div>
  );
}
