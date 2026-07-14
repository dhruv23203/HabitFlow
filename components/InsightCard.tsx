"use client";

import { motion } from "framer-motion";
import { Lightbulb, TrendingUp, AlertCircle } from "lucide-react";

interface InsightCardProps {
  type: "tip" | "trend" | "warning";
  title: string;
  message: string;
}

const typeConfig = {
  tip: {
    icon: Lightbulb,
    bg: "bg-amber-50 dark:bg-amber-900/20",
    border: "border-amber-200 dark:border-amber-800/40",
    iconColor: "text-amber-500",
    titleColor: "text-amber-700 dark:text-amber-400",
  },
  trend: {
    icon: TrendingUp,
    bg: "bg-emerald-50 dark:bg-emerald-900/20",
    border: "border-emerald-200 dark:border-emerald-800/40",
    iconColor: "text-emerald-500",
    titleColor: "text-emerald-700 dark:text-emerald-400",
  },
  warning: {
    icon: AlertCircle,
    bg: "bg-rose-50 dark:bg-rose-900/20",
    border: "border-rose-200 dark:border-rose-800/40",
    iconColor: "text-rose-500",
    titleColor: "text-rose-700 dark:text-rose-400",
  },
};

export function InsightCard({ type, title, message }: InsightCardProps) {
  const config = typeConfig[type];
  const Icon = config.icon;

  return (
    <motion.div
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      className={`flex items-start gap-3 rounded-xl border p-4 ${config.bg} ${config.border}`}
    >
      <Icon className={`h-4 w-4 mt-0.5 flex-shrink-0 ${config.iconColor}`} />
      <div>
        <p className={`text-sm font-semibold ${config.titleColor}`}>{title}</p>
        <p className="mt-0.5 text-xs text-zinc-600 dark:text-zinc-400">{message}</p>
      </div>
    </motion.div>
  );
}
