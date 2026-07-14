"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { AnalyticsChart } from "@/components/AnalyticsChart";
import { StatsCard } from "@/components/StatsCard";
import { CheckCircle2, Flame, Trophy, Calendar, Send } from "lucide-react";
import { Button } from "@/components/ui/button";

const containerVariants = { hidden: { opacity: 0 }, visible: { opacity: 1, transition: { staggerChildren: 0.08 } } };
const itemVariants = { hidden: { opacity: 0, y: 16 }, visible: { opacity: 1, y: 0 } };

const MOTIVATIONAL = [
  "Every small win is a step toward the person you're becoming.",
  "Consistency is the invisible ingredient of every great outcome.",
  "Don't count the days. Make the days count.",
  "Progress, not perfection.",
];

export function WeeklyReviewClient({ dailyCounts, weeklyRate, bestDay, bestStreak, totalCompleted, reflections: initialReflections, userId }: any) {
  const [reflections, setReflections] = useState(initialReflections);
  const [reflection, setReflection] = useState("");
  const [saving, setSaving] = useState(false);
  const quote = MOTIVATIONAL[new Date().getDay() % MOTIVATIONAL.length];

  const saveReflection = async () => {
    if (!reflection.trim()) return;
    setSaving(true);
    await fetch("/api/reflections", {
      method: "POST",
      body: JSON.stringify({ content: reflection, date: new Date().toISOString() }),
      headers: { "Content-Type": "application/json" },
    });
    setReflections([{ content: reflection, date: new Date().toISOString(), id: Date.now().toString() }, ...reflections]);
    setReflection("");
    setSaving(false);
  };

  return (
    <motion.div variants={containerVariants} initial="hidden" animate="visible" className="space-y-8">
      <motion.div variants={itemVariants}>
        <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">Weekly Review</h1>
        <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">Your week at a glance</p>
      </motion.div>

      {/* Quote */}
      <motion.div variants={itemVariants} className="rounded-2xl bg-gradient-to-r from-indigo-500 to-purple-600 p-6 text-white">
        <p className="text-lg font-medium italic">"{quote}"</p>
      </motion.div>

      <motion.div variants={itemVariants} className="grid grid-cols-4 gap-4">
        <StatsCard title="This Week" value={`${weeklyRate}%`} icon={CheckCircle2} description="Completion rate" />
        <StatsCard title="Total Completed" value={totalCompleted} icon={Calendar} description="This week" />
        <StatsCard title="Best Day" value={bestDay} icon={Trophy} description="Most completions" />
        <StatsCard title="Best Streak" value={`${bestStreak}d`} icon={Flame} description="All time" />
      </motion.div>

      <motion.div variants={itemVariants} className="rounded-2xl border border-zinc-100 dark:border-white/[0.08] bg-white dark:bg-[#111113] p-6 space-y-4 shadow-sm">
        <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-50">Daily Breakdown</h2>
        <AnalyticsChart data={dailyCounts} type="bar" color="#6366f1" label="Habits Completed" />
      </motion.div>

      {/* Reflection Journal */}
      <motion.div variants={itemVariants} className="rounded-2xl border border-zinc-100 dark:border-white/[0.08] bg-white dark:bg-[#111113] p-6 space-y-4 shadow-sm">
        <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-50">Daily Reflection</h2>
        <p className="text-xs text-zinc-500">What went well? What could improve tomorrow?</p>
        <textarea
          value={reflection}
          onChange={(e) => setReflection(e.target.value)}
          placeholder="Write your reflection for today..."
          className="w-full rounded-xl border border-zinc-200 dark:border-white/[0.08] bg-zinc-50 dark:bg-white/[0.03] p-4 text-sm text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 dark:placeholder:text-zinc-600 resize-none focus:outline-none focus:ring-2 focus:ring-indigo-500"
          rows={4}
        />
        <Button
          onClick={saveReflection}
          disabled={saving || !reflection.trim()}
          className="gap-2 bg-indigo-600 hover:bg-indigo-700 text-white"
        >
          <Send className="h-4 w-4" />
          Save Reflection
        </Button>

        {reflections.length > 0 && (
          <div className="space-y-3 pt-4 mt-6 border-t border-zinc-100 dark:border-white/[0.08]">
            <p className="text-xs font-medium text-zinc-500">Past Reflections</p>
            {reflections.map((r: any) => (
              <div key={r.id} className="rounded-xl bg-zinc-50 dark:bg-[#1A1A1D] border border-zinc-100 dark:border-white/[0.04] p-4 shadow-sm">
                <p className="text-xs text-zinc-400 mb-1">{new Date(r.date).toLocaleDateString("en-US", { weekday: "long", month: "short", day: "numeric" })}</p>
                <p className="text-sm text-zinc-700 dark:text-zinc-300">{r.content}</p>
              </div>
            ))}
          </div>
        )}
      </motion.div>
    </motion.div>
  );
}
