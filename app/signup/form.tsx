"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { motion } from "framer-motion";
import { Loader2 } from "lucide-react";
import { signIn } from "next-auth/react";
import { errorMessage, send } from "@/lib/client-api";
import { passwordChecks, passwordProblem } from "@/lib/password";
import { GoogleAuthButton } from "@/components/auth/GoogleAuthButton";

function getPasswordStrength(password: string, email: string, name: string) {
  const checks = passwordChecks(password, email, name);
  const score = checks.filter((check) => check.passed).length;

  if (!password) {
    return {
      score: 0,
      label: "Empty",
      color: "bg-zinc-200 dark:bg-zinc-700",
      message: "Use a mix of letters, numbers, and symbols.",
      checks,
    };
  }

  if (score <= 2) {
    return {
      score,
      label: "Weak",
      color: "bg-rose-500",
      message: "This password is easy to guess.",
      checks,
    };
  }

  if (score <= 4) {
    return {
      score,
      label: "Good",
      color: "bg-amber-500",
      message: "Good start. Add one more safeguard if you can.",
      checks,
    };
  }

  return {
    score,
    label: "Strong",
    color: "bg-emerald-500",
    message: "Nice. This password is much harder to guess.",
    checks,
  };
}

export function SignupForm({ googleEnabled }: { googleEnabled: boolean }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const passwordStrength = getPasswordStrength(password, email, name);

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const confirmPassword = new FormData(e.currentTarget).get("confirmPassword");
    const problem = password !== confirmPassword ? "Passwords do not match." : passwordProblem(password, email, name);
    if (problem) {
      setError(problem);
      setLoading(false);
      return;
    }

    try {
      await send("POST", "/api/auth/register", { name, email, password });
    } catch (err) {
      setError(errorMessage(err));
      setLoading(false);
      return;
    }

    // The account exists now, so if signing in fails, send them to the login page instead.
    const res = await signIn("credentials", { email, password, redirect: false }).catch(() => null);
    router.push(res?.ok ? "/dashboard" : "/login");
    router.refresh();
  };

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
      <Card className="border border-white/70 bg-white/80 shadow-2xl shadow-indigo-950/10 backdrop-blur-xl dark:border-white/10 dark:bg-zinc-900/80 dark:shadow-none">
        <form onSubmit={onSubmit} className="space-y-4">
          <CardContent className="space-y-4">
            {error && (
              <div
                className="p-3 text-sm font-medium text-rose-600 bg-rose-50 dark:bg-rose-500/10 dark:text-rose-400 rounded-lg"
                role="alert"
              >
                {error}
              </div>
            )}
            {googleEnabled && (
              <>
                <GoogleAuthButton label="Create account with Google" disabled={loading} />
                <div className="relative flex items-center py-1">
                  <div className="flex-grow border-t border-zinc-200 dark:border-zinc-800" />
                  <span className="mx-3 text-xs font-medium uppercase text-zinc-400">or</span>
                  <div className="flex-grow border-t border-zinc-200 dark:border-zinc-800" />
                </div>
              </>
            )}
            <div className="space-y-2">
              <Label htmlFor="name">Name</Label>
              <Input
                id="name"
                name="name"
                type="text"
                required
                maxLength={80}
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="bg-white/50 dark:bg-zinc-950/50"
                placeholder="Your name"
                autoComplete="name"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                name="email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="bg-white/50 dark:bg-zinc-950/50"
                placeholder="you@example.com"
                autoComplete="email"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                name="password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="bg-white/50 dark:bg-zinc-950/50"
                placeholder="••••••••"
                minLength={8}
                autoComplete="new-password"
              />
              <div className="rounded-lg border border-zinc-200 bg-white/50 p-3 dark:border-zinc-800 dark:bg-zinc-950/30">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-zinc-600 dark:text-zinc-300">Password strength</span>
                  <span className="font-semibold text-zinc-700 dark:text-zinc-200">{passwordStrength.label}</span>
                </div>
                <div className="mt-2 grid grid-cols-5 gap-1">
                  {Array.from({ length: 5 }).map((_, index) => (
                    <div
                      key={index}
                      className={`h-1.5 rounded-full ${
                        index < passwordStrength.score ? passwordStrength.color : "bg-zinc-200 dark:bg-zinc-800"
                      }`}
                    />
                  ))}
                </div>
                <p className="mt-2 text-xs text-zinc-500 dark:text-zinc-400">{passwordStrength.message}</p>
                <div className="mt-2 grid gap-1">
                  {passwordStrength.checks.map((check) => (
                    <p
                      key={check.label}
                      className={`text-xs ${
                        check.passed ? "text-emerald-600 dark:text-emerald-400" : "text-zinc-500 dark:text-zinc-400"
                      }`}
                    >
                      <span aria-hidden="true">{check.passed ? "✓" : "○"}</span> {check.label}
                      <span className="sr-only">{check.passed ? " (done)" : " (not yet)"}</span>
                    </p>
                  ))}
                </div>
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="confirmPassword">Confirm Password</Label>
              <Input
                id="confirmPassword"
                name="confirmPassword"
                type="password"
                required
                className="bg-white/50 dark:bg-zinc-950/50"
                placeholder="••••••••"
                minLength={8}
                autoComplete="new-password"
              />
            </div>
          </CardContent>
          <CardFooter className="flex flex-col space-y-4">
            <Button type="submit" className="w-full bg-indigo-600 hover:bg-indigo-700 text-white" disabled={loading}>
              {loading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
              Create Account
            </Button>
            <p className="text-center text-sm text-zinc-600 dark:text-zinc-400">
              Already have an account?{" "}
              <Link href="/login" className="font-semibold text-indigo-600 hover:text-indigo-500 dark:text-indigo-400">
                Login
              </Link>
            </p>
          </CardFooter>
        </form>
      </Card>
    </motion.div>
  );
}
