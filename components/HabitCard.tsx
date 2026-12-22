"use client";

import { motion, AnimatePresence } from "framer-motion";
import { COLOR_CLASSES } from "@/lib/habit-options";
import { cn, formatTime } from "@/lib/utils";
import type { HabitView } from "@/types/habit";
import { CheckCircle2, Circle, Clock3, Flame, Edit, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";

const difficultyColor: Record<string, string> = {
  easy: "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border dark:border-emerald-500/20",
  medium: "bg-amber-100 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400 dark:border dark:border-amber-500/20",
  hard: "bg-rose-100 text-rose-700 dark:bg-rose-500/10 dark:text-rose-400 dark:border dark:border-rose-500/20",
};

const priorityColor: Record<string, string> = {
  high: "bg-rose-100 text-rose-700 dark:bg-rose-500/10 dark:text-rose-400 dark:border dark:border-rose-500/20",
  medium:
    "bg-indigo-100 text-indigo-700 dark:bg-indigo-500/10 dark:text-indigo-400 dark:border dark:border-indigo-500/20",
  low: "bg-zinc-100 text-zinc-600 dark:bg-white/5 dark:text-zinc-400 dark:border dark:border-white/10",
};

interface HabitCardProps {
  habit: HabitView;
  onToggle: (habitId: string, completed: boolean) => void;
  onEdit?: () => void;
  onDelete?: () => void;
  ref?: React.Ref<HTMLDivElement>;
}

export function HabitCard({ habit, onToggle, onEdit, onDelete, ref }: HabitCardProps) {
  const isCompleted = habit.completedToday;
  const isWeekly = habit.frequency === "weekly";
  const { currentStreak } = habit;

  return (
    <motion.div
      ref={ref}
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      whileHover={{ y: -2 }}
      transition={{ duration: 0.2 }}
      className={cn(
        "group relative rounded-2xl border bg-white dark:bg-[#111113] p-4 sm:p-5 shadow-sm transition-colors duration-300",
        isCompleted
          ? "border-emerald-200 dark:border-emerald-500/20 bg-emerald-50/50 dark:bg-emerald-500/[0.03] shadow-emerald-100 dark:shadow-none"
          : "border-zinc-100 dark:border-white/[0.08] hover:border-zinc-200 dark:hover:border-white/[0.15] dark:hover:bg-[#161618] hover:shadow-md dark:shadow-none"
      )}
    >
      <div className="flex items-start gap-4">
        {/* Checkbox */}
        <button
          type="button"
          role="checkbox"
          aria-checked={isCompleted}
          aria-label={habit.name}
          onClick={() => onToggle(habit.id, !isCompleted)}
          className="-m-2 rounded-full p-2 outline-none focus-visible:ring-3 focus-visible:ring-ring/50 flex-shrink-0 transition-transform active:scale-90"
        >
          <AnimatePresence mode="wait" initial={false}>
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
                "min-w-0 text-sm font-semibold break-words transition-colors",
                isCompleted ? "line-through text-zinc-400 dark:text-zinc-500" : "text-zinc-900 dark:text-zinc-50"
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
              {habit.priority} priority
            </span>
            {habit.time && (
              <span className="inline-flex items-center gap-1 rounded-full bg-sky-100 px-2 py-0.5 text-xs font-medium text-sky-700 dark:border dark:border-sky-500/20 dark:bg-sky-500/10 dark:text-sky-300">
                <Clock3 className="h-3 w-3" />
                {formatTime(habit.time)}
              </span>
            )}
          </div>

          {habit.description && (
            <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400 line-clamp-2">{habit.description}</p>
          )}

          {/* Streak Dots */}
          <div className="flex items-center gap-1.5 mt-3">
            <Flame
              className={cn(
                "h-3.5 w-3.5",
                currentStreak > 0 ? "text-orange-500 dark:text-orange-400" : "text-zinc-300 dark:text-zinc-700"
              )}
            />
            <span className="text-xs font-semibold text-zinc-700 dark:text-zinc-300 mr-1">
              {currentStreak}
              {isWeekly ? "w" : "d"}
              <span className="sr-only"> streak</span>
            </span>
            <div
              className="flex gap-0.5"
              role="img"
              aria-label={`Done ${habit.lastSevenDays.filter(Boolean).length} of the last 7 days`}
              title="Last 7 days"
            >
              {habit.lastSevenDays.map((filled, i) => (
                <div
                  key={i}
                  className={cn(
                    "h-2 w-2 rounded-full",
                    filled ? "bg-orange-400 dark:bg-orange-500" : "bg-zinc-200 dark:bg-zinc-700"
                  )}
                />
              ))}
            </div>
            {isWeekly && (
              <span className="ml-1 text-xs whitespace-nowrap text-zinc-500 dark:text-zinc-400">
                {habit.weekCount}/{habit.goal} this week
              </span>
            )}
          </div>
        </div>

        {/* Actions: always visible on touch screens, on hover or focus elsewhere */}
        {onEdit && onDelete && (
          <div className="flex items-center gap-1 transition-opacity pointer-fine:opacity-0 pointer-fine:group-hover:opacity-100 pointer-fine:group-focus-within:opacity-100">
            <Button
              variant="ghost"
              size="icon"
              className="text-zinc-400 hover:text-indigo-600"
              aria-label={`Edit ${habit.name}`}
              onClick={onEdit}
            >
              <Edit className="h-3.5 w-3.5" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="text-zinc-400 hover:text-rose-600"
              aria-label={`Delete ${habit.name}`}
              onClick={onDelete}
            >
              <Trash2 className="h-3.5 w-3.5" />
            </Button>
          </div>
        )}

        {/* Color badge */}
        <div className={cn("h-8 w-1.5 rounded-full flex-shrink-0 -my-1", COLOR_CLASSES[habit.color]?.bar)} />
      </div>
    </motion.div>
  );
}
