"use client";

import { motion } from "framer-motion";
import { StatsCard } from "@/components/StatsCard";
import { HabitList } from "@/components/HabitList";
import { CheckCircle2, Flame, Trophy, TrendingUp } from "lucide-react";
import { ProgressRing } from "@/components/ProgressRing";
import type { HabitView } from "@/types/habit";

interface DashboardStats {
  completedToday: number;
  dueToday: number;
  currentStreak: number;
  longestStreak: number;
  momentumScore: number;
  productivityScore: number;
}

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.08, delayChildren: 0.1 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 },
};

const QUOTES = [
  "Small consistent steps lead to massive transformations.",
  "Discipline is choosing between what you want now and what you want most.",
  "Every habit is a vote for the person you want to become.",
  "Success is the sum of small efforts, repeated day in and day out.",
];

export function DashboardClient({
  habits,
  stats,
  userName,
  greeting,
  dateLabel,
  quoteIndex,
}: {
  habits: HabitView[];
  stats: DashboardStats;
  userName: string;
  greeting: string;
  dateLabel: string;
  quoteIndex: number;
}) {
  const quote = QUOTES[quoteIndex % QUOTES.length];
  const completionRate = stats.dueToday > 0 ? Math.round((stats.completedToday / stats.dueToday) * 100) : 0;

  return (
    <motion.div variants={containerVariants} initial="hidden" animate="visible" className="space-y-8">
      {/* Header */}
      <motion.div variants={itemVariants} className="space-y-1">
        <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
          {greeting}, {userName} 👋
        </h1>
        <p className="text-sm text-zinc-500 dark:text-zinc-400 italic">&quot;{quote}&quot;</p>
      </motion.div>

      {/* Stats Grid */}
      <motion.div variants={itemVariants} className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <StatsCard
          title="Habits Today"
          value={`${stats.completedToday}/${stats.dueToday}`}
          icon={CheckCircle2}
          description={stats.dueToday > 0 ? `${completionRate}% complete` : "Nothing due today"}
        />
        <StatsCard
          title="Current Streak"
          value={`${stats.currentStreak}d`}
          icon={Flame}
          description="Consecutive days"
        />
        <StatsCard title="Longest Streak" value={`${stats.longestStreak}d`} icon={Trophy} description="Personal best" />
        <StatsCard
          title="Productivity Score"
          value={`${stats.productivityScore}%`}
          icon={TrendingUp}
          description="Today, streak and momentum"
        />
      </motion.div>

      {/* Progress Row */}
      <motion.div variants={itemVariants} className="grid gap-4 md:grid-cols-2">
        <div className="rounded-2xl border border-zinc-100 dark:border-white/[0.08] bg-white dark:bg-[#111113] p-6 col-span-1 flex items-center gap-6 shadow-sm">
          <ProgressRing value={completionRate} color="#6366f1" />
          <div>
            <div className="text-3xl font-bold text-zinc-900 dark:text-zinc-50">{completionRate}%</div>
            <div className="text-sm font-medium text-zinc-700 dark:text-zinc-300">Today&apos;s progress</div>
            <div className="text-sm text-zinc-500 dark:text-zinc-400">
              {stats.completedToday} of {stats.dueToday} habits done
            </div>
            {stats.completedToday === stats.dueToday && stats.dueToday > 0 && (
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                className="mt-2 inline-flex items-center gap-1 rounded-full bg-emerald-100 dark:bg-emerald-900/30 px-2.5 py-1 text-xs font-semibold text-emerald-700 dark:text-emerald-400"
              >
                🎉 All done!
              </motion.div>
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-zinc-100 dark:border-white/[0.08] bg-white dark:bg-[#111113] p-6 col-span-1 flex items-center gap-6 shadow-sm">
          <ProgressRing value={stats.momentumScore} color="#8b5cf6" />
          <div>
            <div className="text-3xl font-bold text-zinc-900 dark:text-zinc-50">{stats.momentumScore}%</div>
            <div className="text-sm font-medium text-zinc-700 dark:text-zinc-300">Momentum</div>
            <div className="text-sm text-zinc-500 dark:text-zinc-400">Active days in the last 2 weeks</div>
            <div className="mt-2 text-xs text-zinc-400">
              {stats.momentumScore >= 80
                ? "🔥 Excellent momentum!"
                : stats.momentumScore >= 50
                  ? "💪 Keep it up!"
                  : "📈 Room to grow"}
            </div>
          </div>
        </div>
      </motion.div>

      {/* Today's Habits */}
      <motion.div variants={itemVariants} className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">Today&apos;s Habits</h2>
          <span className="text-xs text-zinc-400 dark:text-zinc-500">{dateLabel}</span>
        </div>
        <HabitList habits={habits} />
      </motion.div>
    </motion.div>
  );
}
