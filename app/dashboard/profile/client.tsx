"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Award, BookOpen, CheckCircle2, Loader2 } from "lucide-react";
import { signIn, signOut } from "next-auth/react";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { StatsCard } from "@/components/StatsCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { errorMessage, send } from "@/lib/client-api";
import { initials } from "@/lib/utils";

const containerVariants = { hidden: { opacity: 0 }, visible: { opacity: 1, transition: { staggerChildren: 0.08 } } };
const itemVariants = { hidden: { opacity: 0, y: 16 }, visible: { opacity: 1, y: 0 } };

const ACHIEVEMENTS = [
  { name: "First Habit", icon: "🌱", how: "Create a habit" },
  { name: "7 Day Streak", icon: "🔥", how: "Be active 7 days in a row" },
  { name: "30 Day Streak", icon: "🏆", how: "Be active 30 days in a row" },
  { name: "100 Completions", icon: "💯", how: "Complete habits 100 times" },
];

type ProfileProps = {
  name: string | null;
  email: string;
  memberSince: string;
  hasPassword: boolean;
  stats: { habits: number; completions: number };
  /** Achievement name to the day it was unlocked. */
  unlocked: Record<string, string>;
};

export function ProfileClient({ name, email, memberSince, hasPassword, stats, unlocked }: ProfileProps) {
  const router = useRouter();
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await send("PUT", "/api/profile", {
        currentPassword: hasPassword ? currentPassword : undefined,
        newPassword,
      });
      // Changing the password signs out every session, so start a new one here.
      const res = await signIn("credentials", { email, password: newPassword, redirect: false });
      if (res?.error) {
        router.push("/login");
        return;
      }
      router.refresh();
      setCurrentPassword("");
      setNewPassword("");
      toast.success("Password updated. Other devices have been signed out.");
    } catch (error) {
      toast.error(errorMessage(error));
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteAccount = async () => {
    await send("DELETE", "/api/profile");
    await signOut({ callbackUrl: "/" });
  };

  return (
    <motion.div variants={containerVariants} initial="hidden" animate="visible" className="space-y-8 max-w-2xl">
      <motion.div variants={itemVariants}>
        <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">Profile</h1>
        <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">Manage your account and view achievements</p>
      </motion.div>

      <motion.div variants={itemVariants} className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4">
        <StatsCard title="Total Habits" value={stats.habits} icon={CheckCircle2} description="Being tracked" />
        <StatsCard title="Completions" value={stats.completions} icon={BookOpen} description="All time" />
        <StatsCard
          title="Achievements"
          value={`${Object.keys(unlocked).length}/${ACHIEVEMENTS.length}`}
          icon={Award}
          description="Unlocked"
        />
      </motion.div>

      {/* Account card */}
      <motion.div
        variants={itemVariants}
        className="rounded-2xl border border-zinc-100 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6 space-y-4"
      >
        <div className="flex items-center gap-3">
          <div className="h-12 w-12 shrink-0 rounded-full bg-indigo-100 dark:bg-indigo-900/30 flex items-center justify-center text-indigo-600 dark:text-indigo-400 font-bold text-lg">
            {initials(name || email)}
          </div>
          <div className="min-w-0">
            <p className="truncate font-semibold text-zinc-900 dark:text-zinc-50">{name || email}</p>
            {name && <p className="truncate text-sm text-zinc-500 dark:text-zinc-400">{email}</p>}
            <p className="text-xs text-zinc-500 dark:text-zinc-400">Member since {memberSince}</p>
          </div>
        </div>

        <form
          onSubmit={handlePasswordChange}
          className="max-w-xs space-y-3 border-t border-zinc-100 pt-4 dark:border-zinc-800"
        >
          <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-50">
            {hasPassword ? "Change password" : "Set a password"}
          </h2>
          <input type="hidden" name="username" autoComplete="username" value={email} readOnly />
          {hasPassword && (
            <div className="space-y-2">
              <Label htmlFor="current-password">Current password</Label>
              <Input
                id="current-password"
                type="password"
                required
                autoComplete="current-password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
              />
            </div>
          )}
          <div className="space-y-2">
            <Label htmlFor="new-password">New password</Label>
            <Input
              id="new-password"
              type="password"
              required
              minLength={8}
              autoComplete="new-password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
            />
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              At least 8 characters, mixing upper and lowercase letters, numbers and symbols.
            </p>
          </div>
          <Button type="submit" disabled={saving} className="bg-indigo-600 text-white hover:bg-indigo-700">
            {saving && <Loader2 className="animate-spin" />}
            {hasPassword ? "Update password" : "Set password"}
          </Button>
        </form>
      </motion.div>

      <motion.div
        variants={itemVariants}
        className="space-y-4 rounded-2xl border border-zinc-100 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900"
      >
        <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-50">Achievements</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          {ACHIEVEMENTS.map(({ name: title, icon, how }) => (
            <div key={title} className="flex items-center gap-3 rounded-xl bg-zinc-50 p-3 dark:bg-zinc-800/50">
              <span aria-hidden="true" className={`text-2xl ${unlocked[title] ? "" : "opacity-30 grayscale"}`}>
                {icon}
              </span>
              <div>
                <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-50">{title}</p>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  {unlocked[title] ? `Unlocked ${unlocked[title]}` : how}
                </p>
              </div>
            </div>
          ))}
        </div>
      </motion.div>

      {/* Danger Zone */}
      <motion.div
        variants={itemVariants}
        className="rounded-2xl border border-rose-200 dark:border-rose-900/40 bg-rose-50/50 dark:bg-rose-950/20 p-6 space-y-3"
      >
        <h2 className="text-sm font-semibold text-rose-700 dark:text-rose-400">Danger Zone</h2>
        <p className="text-xs text-zinc-500">Deleting your account is permanent and cannot be undone.</p>
        <Button variant="destructive" onClick={() => setDeleting(true)}>
          Delete Account
        </Button>
      </motion.div>

      {deleting && (
        <ConfirmDialog
          title="Delete your account?"
          description="This permanently deletes your habits, history and reflections. It can't be undone."
          confirmLabel="Delete account"
          confirmWord="DELETE"
          onConfirm={handleDeleteAccount}
          onClose={() => setDeleting(false)}
        />
      )}
    </motion.div>
  );
}
