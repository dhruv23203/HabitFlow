"use client";

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Play, Pause, RotateCcw, Timer } from "lucide-react";
import { Button } from "@/components/ui/button";

const MODES = [
  { label: "Focus", duration: 25 * 60 },
  { label: "Short Break", duration: 5 * 60 },
  { label: "Long Break", duration: 15 * 60 },
];

export function FocusTimer() {
  const [modeIndex, setModeIndex] = useState(0);
  const [timeLeft, setTimeLeft] = useState(MODES[0].duration);
  const [isRunning, setIsRunning] = useState(false);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  const totalDuration = MODES[modeIndex].duration;
  const progress = ((totalDuration - timeLeft) / totalDuration) * 100;
  const radius = 100;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (progress / 100) * circumference;

  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;

  useEffect(() => {
    if (isRunning) {
      intervalRef.current = setInterval(() => {
        setTimeLeft((t) => {
          if (t <= 1) {
            setIsRunning(false);
            return 0;
          }
          return t - 1;
        });
      }, 1000);
    }
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, [isRunning]);

  const reset = () => {
    setIsRunning(false);
    setTimeLeft(MODES[modeIndex].duration);
  };

  const switchMode = (i: number) => {
    setModeIndex(i);
    setIsRunning(false);
    setTimeLeft(MODES[i].duration);
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="flex flex-col items-center gap-6 rounded-3xl border border-zinc-100 dark:border-white/[0.08] bg-white dark:bg-[#111113] p-10 shadow-xl shadow-zinc-100 dark:shadow-none w-full max-w-sm"
    >
      {/* Mode Switcher */}
      <div className="flex gap-1 rounded-full bg-zinc-100 dark:bg-white/[0.03] p-1 border dark:border-white/[0.05]">
        {MODES.map((mode, i) => (
          <button
            key={mode.label}
            onClick={() => switchMode(i)}
            className={`rounded-full px-3 py-1 text-xs font-medium transition-all ${
              modeIndex === i
                ? "bg-white dark:bg-white/[0.08] text-zinc-900 dark:text-white shadow-sm ring-1 ring-zinc-200 dark:ring-white/[0.08]"
                : "text-zinc-500 dark:text-zinc-400 hover:text-zinc-700 hover:bg-white/[0.02]"
            }`}
          >
            {mode.label}
          </button>
        ))}
      </div>

      {/* Circle Timer */}
      <div className="relative flex items-center justify-center">
        <svg width={240} height={240} className="-rotate-90">
          <circle cx={120} cy={120} r={radius} fill="none" stroke="currentColor" strokeWidth={10} className="text-zinc-100 dark:text-white/[0.05]" />
          <circle
            cx={120} cy={120} r={radius} fill="none"
            stroke={modeIndex === 0 ? "#6366f1" : modeIndex === 1 ? "#10b981" : "#f59e0b"}
            strokeWidth={10}
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            strokeLinecap="round"
            style={{ transition: "stroke-dashoffset 0.5s ease" }}
          />
        </svg>
        <div className="absolute flex flex-col items-center">
          <span className="text-5xl font-bold tabular-nums text-zinc-900 dark:text-zinc-50">
            {String(minutes).padStart(2, "0")}:{String(seconds).padStart(2, "0")}
          </span>
          <span className="text-xs text-zinc-400 mt-1">{MODES[modeIndex].label}</span>
        </div>
      </div>

      {/* Controls */}
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" onClick={reset} className="rounded-full h-10 w-10">
          <RotateCcw className="h-4 w-4 text-zinc-400" />
        </Button>
        <Button
          onClick={() => setIsRunning(!isRunning)}
          className={`rounded-full h-14 w-14 text-white shadow-lg transition-all ${
            modeIndex === 0
              ? "bg-indigo-600 hover:bg-indigo-700 shadow-indigo-500/30"
              : modeIndex === 1
              ? "bg-emerald-600 hover:bg-emerald-700 shadow-emerald-500/30"
              : "bg-amber-500 hover:bg-amber-600 shadow-amber-500/30"
          }`}
          size="icon"
        >
          <AnimatePresence mode="wait">
            {isRunning ? (
              <motion.div key="pause" initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }}>
                <Pause className="h-6 w-6" />
              </motion.div>
            ) : (
              <motion.div key="play" initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }}>
                <Play className="h-6 w-6 ml-0.5" />
              </motion.div>
            )}
          </AnimatePresence>
        </Button>
      </div>
    </motion.div>
  );
}
