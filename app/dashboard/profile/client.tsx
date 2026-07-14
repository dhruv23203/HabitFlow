"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { User, CheckCircle2, Award, BookOpen } from "lucide-react";
import { StatsCard } from "@/components/StatsCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { signOut } from "next-auth/react";

const containerVariants = { hidden: { opacity: 0 }, visible: { opacity: 1, transition: { staggerChildren: 0.08 } } };
const itemVariants = { hidden: { opacity: 0, y: 16 }, visible: { opacity: 1, y: 0 } };

const ACHIEVEMENT_ICONS: Record<string, string> = {
  "First Habit": "🌱",
  "7 Day Streak": "🔥",
  "30 Day Streak": "🏆",
  "100 Completions": "💯",
  Default: "⭐",
};

export function ProfileClient({ email, stats, achievements }: { email: string; stats: any; achievements: any[] }) {
  const [newPassword, setNewPassword] = useState("");
  const [saved, setSaved] = useState(false);

  const handlePasswordChange = async () => {
    if (!newPassword) return;
    await fetch("/api/profile/password", {
      method: "PUT",
      body: JSON.stringify({ password: newPassword }),
      headers: { "Content-Type": "application/json" },
    });
    setSaved(true);
    setNewPassword("");
    setTimeout(() => setSaved(false), 3000);
  };

  const handleDeleteAccount = async () => {
    if (confirm("Are you sure you want to delete your account? This cannot be undone.")) {
      await fetch("/api/profile", { method: "DELETE" });
      signOut({ callbackUrl: "/" });
    }
  };

  return (
    <motion.div variants={containerVariants} initial="hidden" animate="visible" className="space-y-8 max-w-2xl">
      <motion.div variants={itemVariants}>
        <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">Profile</h1>
        <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">Manage your account and view achievements</p>
      </motion.div>

      <motion.div variants={itemVariants} className="grid grid-cols-3 gap-4">
        <StatsCard title="Total Habits" value={stats.habits} icon={CheckCircle2} description="Created" />
        <StatsCard title="Completions" value={stats.totalLogs} icon={BookOpen} description="All time" />
        <StatsCard title="Achievements" value={stats.achievements} icon={Award} description="Unlocked" />
      </motion.div>

      {/* Account card */}
      <motion.div variants={itemVariants} className="rounded-2xl border border-zinc-100 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6 space-y-4">
        <div className="flex items-center gap-3">
          <div className="h-12 w-12 rounded-full bg-indigo-100 dark:bg-indigo-900/30 flex items-center justify-center text-indigo-600 dark:text-indigo-400 font-bold text-lg">
            {email.substring(0, 2).toUpperCase()}
          </div>
          <div>
            <p className="font-semibold text-zinc-900 dark:text-zinc-50">{email}</p>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">Account member</p>
          </div>
        </div>

        <div className="border-t border-zinc-100 dark:border-zinc-800 pt-4 space-y-3">
          <Label>Change Password</Label>
          <div className="flex gap-3">
            <Input
              type="password"
              placeholder="New password (min 8 chars)"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="max-w-xs"
              minLength={8}
            />
            <Button
              onClick={handlePasswordChange}
              className="bg-indigo-600 hover:bg-indigo-700 text-white"
            >
              {saved ? "✓ Saved!" : "Update"}
            </Button>
          </div>
        </div>
      </motion.div>

      {/* Achievements */}
      {achievements.length > 0 && (
        <motion.div variants={itemVariants} className="rounded-2xl border border-zinc-100 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6 space-y-4">
          <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-50">Achievements</h2>
          <div className="grid grid-cols-2 gap-3">
            {achievements.map((a: any) => (
              <div key={a.id} className="flex items-center gap-3 rounded-xl bg-zinc-50 dark:bg-zinc-800/50 p-3">
                <span className="text-2xl">{ACHIEVEMENT_ICONS[a.name] || "⭐"}</span>
                <div>
                  <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-50">{a.name}</p>
                  <p className="text-xs text-zinc-500">{new Date(a.unlockedAt).toLocaleDateString()}</p>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      )}

      {/* Danger Zone */}
      <motion.div variants={itemVariants} className="rounded-2xl border border-rose-200 dark:border-rose-900/40 bg-rose-50/50 dark:bg-rose-950/20 p-6 space-y-3">
        <h2 className="text-sm font-semibold text-rose-700 dark:text-rose-400">Danger Zone</h2>
        <p className="text-xs text-zinc-500">Deleting your account is permanent and cannot be undone.</p>
        <Button variant="destructive" onClick={handleDeleteAccount}>
          Delete Account
        </Button>
      </motion.div>
    </motion.div>
  );
}
