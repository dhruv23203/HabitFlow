"use client";

import { useState } from "react";
import { errorMessage } from "@/lib/client-api";
import { CATEGORIES, COLOR_CLASSES, COLORS, DIFFICULTIES, FREQUENCIES, PRIORITIES } from "@/lib/habit-options";
import { habitInput, type HabitInput } from "@/lib/validation";
import type { HabitView } from "@/types/habit";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2 } from "lucide-react";

type HabitFormProps = {
  /** The habit being edited, or null to create one. */
  habit: HabitView | null;
  onClose: () => void;
  onSave: (input: HabitInput) => Promise<void>;
};

type ChoiceProps = {
  label: string;
  options: readonly string[];
  value: string;
  onChange: (value: string) => void;
};

function Choice({ label, options, value, onChange }: ChoiceProps) {
  return (
    <div className="space-y-2" role="group" aria-label={label}>
      <Label asChild>
        <span>{label}</span>
      </Label>
      <div className="flex gap-1">
        {options.map((option) => (
          <button
            key={option}
            type="button"
            aria-pressed={value === option}
            onClick={() => onChange(option)}
            className={`flex-1 rounded-lg border py-1.5 text-xs font-medium capitalize transition-all ${
              value === option
                ? "border-indigo-600 bg-indigo-50 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-400"
                : "border-zinc-200 text-zinc-600 hover:border-zinc-300 dark:border-zinc-700 dark:text-zinc-400"
            }`}
          >
            {option}
          </button>
        ))}
      </div>
    </div>
  );
}

export function HabitForm({ habit, onClose, onSave }: HabitFormProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState({
    name: habit?.name ?? "",
    description: habit?.description ?? "",
    time: habit?.time ?? "",
    color: habit?.color ?? "indigo",
    frequency: habit?.frequency ?? "daily",
    goal: habit?.goal ?? 1,
    difficulty: habit?.difficulty ?? "medium",
    priority: habit?.priority ?? "medium",
    category: habit?.category ?? "productivity",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = habitInput.safeParse(form);
    if (!parsed.success) {
      setError(parsed.error.issues[0].message);
      return;
    }

    setLoading(true);
    setError(null);
    try {
      await onSave(parsed.data);
    } catch (err) {
      setError(errorMessage(err));
      setLoading(false);
    }
  };

  return (
    <Dialog open onOpenChange={(open) => !open && !loading && onClose()}>
      <DialogContent
        aria-describedby={undefined}
        className="max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-lg bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800"
      >
        <DialogHeader>
          <DialogTitle className="text-zinc-900 dark:text-zinc-50">
            {habit ? "Edit Habit" : "Create New Habit"}
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 pt-2">
          <div className="space-y-2">
            <Label htmlFor="name">Habit Name</Label>
            <Input
              id="name"
              required
              maxLength={80}
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="e.g., Morning Run"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description (optional)</Label>
            <Input
              id="description"
              maxLength={280}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Brief description..."
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="time">Reminder Time (optional)</Label>
            <Input
              id="time"
              type="time"
              value={form.time}
              onChange={(e) => setForm({ ...form, time: e.target.value })}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Choice
              label="Frequency"
              options={FREQUENCIES}
              value={form.frequency}
              onChange={(frequency) => setForm({ ...form, frequency })}
            />
            <Choice
              label="Difficulty"
              options={DIFFICULTIES}
              value={form.difficulty}
              onChange={(difficulty) => setForm({ ...form, difficulty })}
            />
          </div>

          {form.frequency === "weekly" && (
            <Choice
              label="Times per week"
              options={["1", "2", "3", "4", "5", "6", "7"]}
              value={String(form.goal)}
              onChange={(goal) => setForm({ ...form, goal: Number(goal) })}
            />
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <Choice
              label="Priority"
              options={PRIORITIES}
              value={form.priority}
              onChange={(priority) => setForm({ ...form, priority })}
            />
            <div className="space-y-2">
              <Label htmlFor="category">Category</Label>
              <select
                id="category"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="w-full rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3 py-2 text-xs text-zinc-900 dark:text-zinc-50 capitalize"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c} className="capitalize">
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-2" role="group" aria-label="Color">
            <Label asChild>
              <span>Color</span>
            </Label>
            <div className="flex gap-2">
              {COLORS.map((c) => (
                <button
                  key={c}
                  type="button"
                  aria-label={c}
                  aria-pressed={form.color === c}
                  onClick={() => setForm({ ...form, color: c })}
                  className={`h-8 w-8 rounded-full transition-all ring-offset-2 ring-offset-white dark:ring-offset-zinc-900 ${COLOR_CLASSES[c].swatch} ${
                    form.color === c ? `ring-2 ${COLOR_CLASSES[c].ring} scale-110` : "hover:scale-105"
                  }`}
                />
              ))}
            </div>
          </div>

          {error && (
            <p role="alert" className="text-sm font-medium text-rose-600 dark:text-rose-400">
              {error}
            </p>
          )}

          <DialogFooter>
            <Button type="button" variant="ghost" onClick={onClose} disabled={loading}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading} className="bg-indigo-600 hover:bg-indigo-700 text-white">
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {habit ? "Save Changes" : "Create Habit"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
