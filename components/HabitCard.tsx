"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Habit, HabitLog, Streak } from "@/types";
import { cn } from "@/lib/utils";
import { CheckCircle2, Circle, Clock3, Flame, Edit, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";

const difficultyColor: Record<string, string> = {
  easy: "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border dark:border-emerald-500/20",
  medium: "bg-amber-100 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400 dark:border dark:border-amber-500/20",
  hard: "bg-rose-100 text-rose-700 dark:bg-rose-500/10 dark:text-rose-400 dark:border dark:border-rose-500/20",
};

const priorityColor: Record<string, string> = {
  high: "bg-rose-100 text-rose-700 dark:bg-rose-500/10 dark:text-rose-400 dark:border dark:border-rose-500/20",
  medium: "bg-indigo-100 text-indigo-700 dark:bg-indigo-500/10 dark:text-indigo-400 dark:border dark:border-indigo-500/20",
  low: "bg-zinc-100 text-zinc-600 dark:bg-white/5 dark:text-zinc-400 dark:border dark:border-white/10",
};

function formatReminderTime(time: string | null) {
  if (!time) return null;

  const [hoursValue, minutesValue] = time.split(":").map(Number);
  if (Number.isNaN(hoursValue) || Number.isNaN(minutesValue)) return time;

  const date = new Date();
  date.setHours(hoursValue, minutesValue, 0, 0);
  return date.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
}

interface HabitCardProps {
  habit: Habit;
  log: HabitLog | undefined;
  streak: Streak | undefined;
  onToggle: (habitId: string, completed: boolean) => void;
  onEdit: (habit: Habit) => void;
  onDelete: (habitId: string) => void;
}

export function HabitCard({ habit, log, streak, onToggle, onEdit, onDelete }: HabitCardProps) {
  const isCompleted = log?.completed ?? false;
  const [isHovered, setIsHovered] = useState(false);
  const currentStreak = streak?.currentStreak ?? 0;
  const reminderTime = formatReminderTime(habit.time);

  const streakDots = Array.from({ length: 7 }, (_, i) => i < currentStreak % 7 || (currentStreak >= 7 && i < 7));

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      whileHover={{ y: -2 }}
      transition={{ duration: 0.2 }}
      onHoverStart={() => setIsHovered(true)}
      onHoverEnd={() => setIsHovered(false)}
      className={cn(
        "group relative rounded-2xl border bg-white dark:bg-[#111113] p-5 shadow-sm transition-all duration-300",
        isCompleted
          ? "border-emerald-200 dark:border-emerald-500/20 bg-emerald-50/50 dark:bg-emerald-500/[0.03] shadow-emerald-100 dark:shadow-none"
          : "border-zinc-100 dark:border-white/[0.08] hover:border-zinc-200 dark:hover:border-white/[0.15] dark:hover:bg-[#161618] hover:shadow-md dark:shadow-none"
      )}
    >
      <div className="flex items-start gap-4">
        {/* Checkbox */}
        <button
          onClick={() => onToggle(habit.id, !isCompleted)}
          className="mt-0.5 flex-shrink-0 transition-transform active:scale-90"
        >
          <AnimatePresence mode="wait">
            {isCompleted ? (
              <motion.div
                key="checked"
                initial={{ scale: 0.5, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.5, opacity: 0 }}
                transition={{ type: "spring", stiffness: 500, damping: 30 }}
              >
                <CheckCircle2 className="h-6 w-6 text-emerald-500" />
              </motion.div>
            ) : (
              <motion.div
                key="unchecked"
                initial={{ scale: 0.5, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.5, opacity: 0 }}
              >
                <Circle className="h-6 w-6 text-zinc-300 dark:text-zinc-700 hover:text-indigo-500 dark:hover:text-indigo-400 transition-colors" />
              </motion.div>
            )}
          </AnimatePresence>
        </button>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h3
              className={cn(
                "text-sm font-semibold transition-colors",
                isCompleted
                  ? "line-through text-zinc-400 dark:text-zinc-500"
                  : "text-zinc-900 dark:text-zinc-50"
              )}
            >
              {habit.name}
            </h3>
            <span
              className={cn(
                "inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium",
                difficultyColor[habit.difficulty]
              )}
            >
              {habit.difficulty}
            </span>
            <span
              className={cn(
                "inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium",
                priorityColor[habit.priority]
              )}
            >
              {habit.priority}
            </span>
            {reminderTime && (
              <span className="inline-flex items-center gap-1 rounded-full bg-sky-100 px-2 py-0.5 text-xs font-medium text-sky-700 dark:border dark:border-sky-500/20 dark:bg-sky-500/10 dark:text-sky-300">
                <Clock3 className="h-3 w-3" />
                {reminderTime}
              </span>
            )}
          </div>

          {habit.description && (
            <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400 truncate">
              {habit.description}
            </p>
          )}

          {/* Streak Dots */}
          <div className="flex items-center gap-1.5 mt-3">
            <Flame
              className={cn(
                "h-3.5 w-3.5",
                currentStreak > 0
                  ? "text-orange-500 dark:text-orange-400"
                  : "text-zinc-300 dark:text-zinc-700"
              )}
            />
            <span className="text-xs font-semibold text-zinc-700 dark:text-zinc-300 mr-1">
              {currentStreak}d
            </span>
            <div className="flex gap-0.5">
              {streakDots.map((filled, i) => (
                <div
                  key={i}
                  className={cn(
                    "h-2 w-2 rounded-full",
                    filled
                      ? "bg-orange-400 dark:bg-orange-500"
                      : "bg-zinc-200 dark:bg-zinc-700"
                  )}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Actions */}
        <div
          className={cn(
            "flex items-center gap-1 transition-opacity",
            isHovered ? "opacity-100" : "opacity-0"
          )}
        >
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7 text-zinc-400 hover:text-indigo-600"
            onClick={() => onEdit(habit)}
          >
            <Edit className="h-3.5 w-3.5" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7 text-zinc-400 hover:text-rose-600"
            onClick={() => onDelete(habit.id)}
          >
            <Trash2 className="h-3.5 w-3.5" />
          </Button>
        </div>

        {/* Color badge */}
        <div
          className={cn(
            "h-8 w-1.5 rounded-full flex-shrink-0 -my-1",
            `bg-${habit.color}-400 dark:bg-${habit.color}-500`
          )}
        />
      </div>
    </motion.div>
  );
}
