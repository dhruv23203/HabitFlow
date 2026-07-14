"use client";

import Link from "next/link";
import { motion, type Variants } from "framer-motion";
import {
  CheckCircle2,
  BarChart2,
  Flame,
  Focus,
  Star,
  Brain,
  TrendingUp,
} from "lucide-react";
import { Button } from "@/components/ui/button";

const floatingHabits = [
  { name: "Morning Run 🏃", time: "7:00 AM", color: "from-indigo-500 to-purple-600", x: -240, y: -50 },
  { name: "Read 📚", time: "9:00 PM", color: "from-emerald-500 to-teal-600", x: 240, y: -80 },
  { name: "Meditate 🧘", time: "6:30 AM", color: "from-amber-500 to-orange-600", x: -200, y: 120 },
  { name: "Workout 💪", time: "5:00 PM", color: "from-rose-500 to-pink-600", x: 220, y: 110 },
];

const features = [
  { icon: CheckCircle2, title: "Habit Tracking", description: "Build daily and weekly habits with a beautiful card-based UI", color: "text-indigo-500" },
  { icon: Flame, title: "Streak System", description: "Track consecutive days and visualize your consistency", color: "text-orange-500" },
  { icon: BarChart2, title: "Analytics Dashboard", description: "Deep insights into your productivity trends over time", color: "text-purple-500" },
  { icon: TrendingUp, title: "Momentum Score", description: "See your 14-day habit consistency at a glance", color: "text-emerald-500" },
  { icon: Focus, title: "Focus Mode", description: "25-minute Pomodoro timer with distraction-free layout", color: "text-sky-500" },
  { icon: Brain, title: "Smart Insights", description: "Automatic analysis of your habit patterns and trends", color: "text-rose-500" },
];

const containerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.1 } },
};
const itemVariants: Variants = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" } },
};

export function LandingHero() {
  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 overflow-hidden">
      {/* Nav */}
      <nav className="flex items-center justify-between px-12 py-5 border-b border-zinc-100 dark:border-zinc-800/60 bg-white/80 dark:bg-zinc-950/80 backdrop-blur-md sticky top-0 z-50">
        <div className="flex items-center gap-2">
          <div className="h-8 w-8 rounded-lg bg-indigo-600 flex items-center justify-center shadow-md shadow-indigo-500/30">
            <CheckCircle2 className="h-5 w-5 text-white" />
          </div>
          <span className="text-lg font-bold text-zinc-900 dark:text-zinc-50">HabitFlow</span>
        </div>
        <div className="flex items-center gap-3">
          <Link href="/login">
            <Button variant="ghost" className="text-zinc-600 dark:text-zinc-400">Login</Button>
          </Link>
          <Link href="/signup">
            <Button className="bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm shadow-indigo-500/30 rounded-xl">
              Get Started
            </Button>
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative flex flex-col items-center justify-center text-center pt-24 pb-20 px-12 overflow-hidden">
        {/* Background gradient blobs */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full bg-indigo-500/10 dark:bg-indigo-500/5 blur-3xl" />
        <div className="absolute top-20 left-20 w-[300px] h-[300px] rounded-full bg-purple-500/10 blur-3xl" />
        <div className="absolute bottom-20 right-20 w-[300px] h-[300px] rounded-full bg-emerald-500/10 blur-3xl" />

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
          className="relative z-10 max-w-3xl mx-auto"
        >
          <div className="inline-flex items-center gap-2 rounded-full bg-indigo-50 dark:bg-indigo-900/30 border border-indigo-100 dark:border-indigo-800 px-4 py-1.5 text-xs font-semibold text-indigo-600 dark:text-indigo-400 mb-8">
            <Star className="h-3.5 w-3.5" />
            Premium Habit Tracker
          </div>
          <h1 className="text-6xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-50 leading-tight">
            Build Better{" "}
            <span className="bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
              Habits Daily
            </span>
          </h1>
          <p className="mt-6 text-xl text-zinc-500 dark:text-zinc-400 max-w-2xl mx-auto leading-relaxed">
            Track habits, build streaks, and improve your life with a powerful productivity dashboard. Designed for focus and clarity.
          </p>
          <div className="mt-10 flex items-center justify-center gap-4">
            <Link href="/signup">
              <Button
                size="lg"
                className="bg-indigo-600 hover:bg-indigo-700 text-white text-base px-8 shadow-xl shadow-indigo-500/30 rounded-xl h-12"
              >
                Get Started
              </Button>
            </Link>
            <Link href="/login">
              <Button
                size="lg"
                variant="outline"
                className="text-base px-8 rounded-xl h-12 border-zinc-200 dark:border-zinc-700"
              >
                Login
              </Button>
            </Link>
          </div>
        </motion.div>

        {/* Floating Habit Cards */}
        <div className="relative mt-16 h-80 w-full flex items-center justify-center">
          {floatingHabits.map((habit, i) => (
            <motion.div
              key={habit.name}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{
                opacity: 1,
                scale: 1,
                y: [0, -8, 0],
              }}
              transition={{
                delay: i * 0.15,
                y: {
                  duration: 3 + i * 0.5,
                  repeat: Infinity,
                  ease: "easeInOut",
                },
              }}
              style={{ position: "absolute", x: habit.x, y: habit.y }}
              className={`rounded-2xl bg-gradient-to-br ${habit.color} p-4 text-white shadow-xl min-w-[160px]`}
            >
              <p className="text-sm font-semibold">{habit.name}</p>
              <p className="text-xs opacity-80 mt-1">{habit.time}</p>
              <div className="mt-2 flex gap-1">
                {[1, 2, 3, 4, 5].map((d) => (
                  <div key={d} className={`h-1.5 w-1.5 rounded-full ${d <= 4 ? "bg-white" : "bg-white/30"}`} />
                ))}
              </div>
            </motion.div>
          ))}
          <div className="rounded-3xl border border-zinc-100 dark:border-zinc-800 bg-white/90 dark:bg-zinc-900/90 backdrop-blur-xl p-6 shadow-2xl shadow-zinc-900/10 w-64 z-10">
            <p className="text-xs text-zinc-400 font-medium">Today&apos;s Progress</p>
            <p className="text-3xl font-bold text-zinc-900 dark:text-zinc-50 mt-1">4/5 <span className="text-sm text-zinc-400">habits</span></p>
            <div className="mt-3 h-2 rounded-full bg-zinc-100 dark:bg-zinc-800 overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: "80%" }}
                transition={{ delay: 1, duration: 1.5, ease: "easeOut" }}
                className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-purple-500"
              />
            </div>
            <p className="text-xs text-indigo-500 mt-2 font-medium">🔥 7 day streak!</p>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-24 px-12 bg-white dark:bg-zinc-900">
        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="max-w-5xl mx-auto"
        >
          <motion.div variants={itemVariants} className="text-center mb-16">
            <h2 className="text-4xl font-bold text-zinc-900 dark:text-zinc-50">Everything you need to succeed</h2>
            <p className="mt-4 text-lg text-zinc-500 dark:text-zinc-400">A complete productivity system built for consistency</p>
          </motion.div>
          <div className="grid grid-cols-3 gap-6">
            {features.map((feature) => (
              <motion.div
                key={feature.title}
                variants={itemVariants}
                whileHover={{ y: -4, transition: { duration: 0.2 } }}
                className="rounded-2xl border border-zinc-100 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 p-6 space-y-3 cursor-default"
              >
                <feature.icon className={`h-6 w-6 ${feature.color}`} />
                <h3 className="text-base font-semibold text-zinc-900 dark:text-zinc-50">{feature.title}</h3>
                <p className="text-sm text-zinc-500 dark:text-zinc-400 leading-relaxed">{feature.description}</p>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </section>

      {/* CTA */}
      <section className="py-24 px-12 bg-gradient-to-r from-indigo-600 to-purple-600">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          className="max-w-2xl mx-auto text-center text-white"
        >
          <h2 className="text-4xl font-bold">Ready to build better habits?</h2>
          <p className="mt-4 text-lg opacity-80">A student-built habit tracker for exploring better routines, streaks, and focus.</p>
          <Link href="/signup">
            <Button
              size="lg"
              className="mt-10 bg-white text-indigo-600 hover:bg-zinc-100 text-base px-8 rounded-xl h-12 font-semibold shadow-xl"
            >
              Get Started
            </Button>
          </Link>
        </motion.div>
      </section>

      {/* Footer */}
      <footer className="border-t border-zinc-100 dark:border-zinc-800 bg-white dark:bg-zinc-900 py-8 px-12 flex items-center justify-between text-xs text-zinc-400">
        <div className="flex items-center gap-2">
          <div className="h-5 w-5 rounded bg-indigo-600 flex items-center justify-center">
            <CheckCircle2 className="h-3 w-3 text-white" />
          </div>
          <span className="font-semibold text-zinc-700 dark:text-zinc-300">HabitFlow</span>
        </div>
        <p>© {new Date().getFullYear()} HabitFlow. All rights reserved.</p>
      </footer>
    </div>
  );
}
