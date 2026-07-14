"use client";

import { useMemo } from "react";
import { format, startOfDay, subDays, parseISO } from "date-fns";

interface HeatmapProps {
  logs: Array<{ date: string; completed: boolean }>;
  totalHabits: number;
}

function getIntensityClass(count: number, max: number): string {
  if (count === 0) return "bg-zinc-100 dark:bg-zinc-800";
  const ratio = count / Math.max(max, 1);
  if (ratio < 0.25) return "bg-emerald-200 dark:bg-emerald-900";
  if (ratio < 0.5) return "bg-emerald-300 dark:bg-emerald-700";
  if (ratio < 0.75) return "bg-emerald-400 dark:bg-emerald-600";
  return "bg-emerald-500 dark:bg-emerald-400";
}

export function Heatmap({ logs, totalHabits }: HeatmapProps) {
  const WEEKS = 15;
  const today = startOfDay(new Date());

  const dailyCounts = useMemo(() => {
    const map: Record<string, number> = {};
    logs.forEach((log) => {
      if (log.completed) {
        const key = format(startOfDay(new Date(log.date)), "yyyy-MM-dd");
        map[key] = (map[key] ?? 0) + 1;
      }
    });
    return map;
  }, [logs]);

  // Build grid: last 15 weeks
  const days: { date: Date; count: number }[] = [];
  for (let i = WEEKS * 7 - 1; i >= 0; i--) {
    const d = subDays(today, i);
    const key = format(d, "yyyy-MM-dd");
    days.push({ date: d, count: dailyCounts[key] ?? 0 });
  }

  const maxCount = Math.max(...days.map((d) => d.count), 1);

  // Split into columns of 7 (weeks)
  const weeks: typeof days[] = [];
  for (let i = 0; i < days.length; i += 7) {
    weeks.push(days.slice(i, i + 7));
  }

  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

  return (
    <div className="space-y-2">
      <div className="flex gap-1 overflow-x-auto pb-2">
        {weeks.map((week, wi) => (
          <div key={wi} className="flex flex-col gap-1">
            {week.map((day, di) => (
              <div key={di} className="group relative">
                <div
                  className={`h-3.5 w-3.5 rounded-sm transition-all cursor-default ${getIntensityClass(day.count, maxCount)}`}
                />
                {/* Tooltip */}
                <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover:block z-50 pointer-events-none">
                  <div className="rounded-lg bg-zinc-900 dark:bg-zinc-800 px-2 py-1.5 text-xs text-white whitespace-nowrap shadow-lg">
                    <div className="font-semibold">{format(day.date, "MMM d, yyyy")}</div>
                    <div className="text-zinc-400">{day.count} habit{day.count !== 1 ? "s" : ""} completed</div>
                    {totalHabits > 0 && (
                      <div className="text-emerald-400">{Math.round((day.count / totalHabits) * 100)}% of total</div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        ))}
      </div>
      {/* Legend */}
      <div className="flex items-center gap-1.5 text-xs text-zinc-400">
        <span>Less</span>
        {["bg-zinc-100 dark:bg-zinc-800", "bg-emerald-200 dark:bg-emerald-900", "bg-emerald-300 dark:bg-emerald-700", "bg-emerald-400 dark:bg-emerald-600", "bg-emerald-500 dark:bg-emerald-400"].map((cls, i) => (
          <div key={i} className={`h-3 w-3 rounded-sm ${cls}`} />
        ))}
        <span>More</span>
      </div>
    </div>
  );
}
