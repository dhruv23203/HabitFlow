"use client";

import { motion } from "framer-motion";
import { AnalyticsChart } from "@/components/AnalyticsChart";
import { Heatmap } from "@/components/Heatmap";
import { InsightCard } from "@/components/InsightCard";
import { StatsCard } from "@/components/StatsCard";
import { BarChart2, CheckCircle2, Flame, Target } from "lucide-react";

type ChartPoint = {
  name: string;
  value: number;
  completed?: number;
  total?: number;
};

type Insight = {
  type: "tip" | "trend" | "warning";
  title: string;
  message: string;
};

type AnalyticsStats = {
  totalCompletions: number;
  averageCompletionRate: number;
  bestStreak: number;
  strongestHabit: string;
};

type AnalyticsClientProps = {
  dailyData: ChartPoint[];
  habitConsistencyData: ChartPoint[];
  allLogs: { id: string; habitId: string; date: string; completed: boolean }[];
  totalHabits: number;
  insights: Insight[];
  stats: AnalyticsStats;
};

const containerVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.08 } },
};

const itemVariants = {
  hidden: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0 },
};

export function AnalyticsClient({
  dailyData,
  habitConsistencyData,
  allLogs,
  totalHabits,
  insights,
  stats,
}: AnalyticsClientProps) {
  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="space-y-8"
    >
      <motion.div variants={itemVariants}>
        <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
          Analytics
        </h1>
        <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
          Performance signals based on your own habit history.
        </p>
      </motion.div>

      <motion.div variants={itemVariants} className="grid grid-cols-3 gap-4">
        <StatsCard
          title="Total Completions"
          value={stats.totalCompletions}
          icon={CheckCircle2}
          description="Last 30 days"
        />
        <StatsCard
          title="Completion Rate"
          value={`${stats.averageCompletionRate}%`}
          icon={BarChart2}
          description="Last 30 days"
        />
        <StatsCard
          title="Best Streak"
          value={`${stats.bestStreak}d`}
          icon={Flame}
          description="Personal record"
        />
      </motion.div>

      <div className="grid grid-cols-2 gap-6">
        <motion.div
          variants={itemVariants}
          className="space-y-4 rounded-2xl border border-zinc-100 bg-white p-6 shadow-sm dark:border-white/[0.08] dark:bg-[#111113]"
        >
          <div>
            <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-50">
              Daily Completion Rate
            </h2>
            <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
              Percent of your active habits completed each day over the last 14 days.
            </p>
          </div>
          <AnalyticsChart
            data={dailyData}
            type="line"
            color="#6366f1"
            label="Completion rate"
            unit="%"
            maxValue={100}
            emptyMessage="Complete a habit to start seeing daily trend data."
          />
        </motion.div>

        <motion.div
          variants={itemVariants}
          className="space-y-4 rounded-2xl border border-zinc-100 bg-white p-6 shadow-sm dark:border-white/[0.08] dark:bg-[#111113]"
        >
          <div>
            <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-50">
              Habit Consistency
            </h2>
            <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
              Completion percentage for each habit over the last 30 days.
            </p>
          </div>
          <AnalyticsChart
            data={habitConsistencyData}
            type="bar"
            color="#8b5cf6"
            label="Consistency"
            unit="%"
            maxValue={100}
            emptyMessage="Create habits and log completions to compare consistency."
          />
        </motion.div>
      </div>

      <motion.div
        variants={itemVariants}
        className="rounded-2xl border border-zinc-100 bg-white p-5 shadow-sm dark:border-white/[0.08] dark:bg-[#111113]"
      >
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-500/10 dark:text-indigo-300">
            <Target className="h-5 w-5" />
          </div>
          <div>
            <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-50">
              Strongest habit: {stats.strongestHabit}
            </p>
            <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
              This is based on your last 30 days of completion history.
            </p>
          </div>
        </div>
      </motion.div>

      <motion.div
        variants={itemVariants}
        className="space-y-4 rounded-2xl border border-zinc-100 bg-white p-6 shadow-sm dark:border-white/[0.08] dark:bg-[#111113]"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-50">
            Activity Heatmap
          </h2>
          <span className="text-xs text-zinc-400">Last 15 weeks</span>
        </div>
        <Heatmap logs={allLogs} totalHabits={totalHabits} />
      </motion.div>

      <motion.div variants={itemVariants} className="space-y-3">
        <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-50">
          Smart Insights
        </h2>
        <div className="grid gap-3">
          {insights.map((insight) => (
            <InsightCard key={`${insight.title}-${insight.message}`} {...insight} />
          ))}
        </div>
      </motion.div>
    </motion.div>
  );
}
