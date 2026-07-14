"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { motion } from "framer-motion";
import { Loader2 } from "lucide-react";
import { signIn } from "next-auth/react";
import { GoogleAuthButton } from "@/components/auth/GoogleAuthButton";

type PasswordStrength = {
  score: number;
  label: string;
  color: string;
  message: string;
  checks: {
    label: string;
    passed: boolean;
  }[];
};

function getPasswordStrength(password: string, email: string, name: string): PasswordStrength {
  const normalizedPassword = password.toLowerCase();
  const emailName = email.split("@")[0]?.toLowerCase() ?? "";
  const nameParts = name.toLowerCase().split(/\s+/).filter(Boolean);

  const checks = [
    { label: "At least 8 characters", passed: password.length >= 8 },
    { label: "Upper and lowercase letters", passed: /[a-z]/.test(password) && /[A-Z]/.test(password) },
    { label: "At least one number", passed: /\d/.test(password) },
    { label: "At least one symbol", passed: /[^A-Za-z0-9]/.test(password) },
    {
      label: "Does not include your name or email",
      passed:
        password.length === 0 ||
        ((!emailName || !normalizedPassword.includes(emailName)) &&
          !nameParts.some((part) => part.length > 2 && normalizedPassword.includes(part))),
    },
  ];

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

export function SignupForm() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const passwordStrength = getPasswordStrength(password, email, name);

  useEffect(() => {
    router.prefetch("/dashboard");
    router.prefetch("/login");
  }, [router]);

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const formData = new FormData(e.currentTarget);
    const name = formData.get("name") as string;
    const email = formData.get("email") as string;
    const password = formData.get("password") as string;
    const confirmPassword = formData.get("confirmPassword") as string;

    if (!name.trim()) {
      setError("Please enter your name");
      setLoading(false);
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match");
      setLoading(false);
      return;
    }

    if (getPasswordStrength(password, email, name).score < 4) {
      setError("Please choose a stronger password");
      setLoading(false);
      return;
    }

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        body: JSON.stringify({ name, email, password }),
        headers: {
          "Content-Type": "application/json",
        },
      });

      if (!res.ok) {
        const errorText = await res.text();
        throw new Error(errorText || "Registration failed");
      }

      // Auto login after successful registration
      const loginRes = await signIn("credentials", {
        email,
        password,
        redirect: false,
      });

      if (loginRes?.error) {
        throw new Error("Failed to auto-login");
      }

      router.push("/dashboard");
      router.refresh();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Registration failed");
      setLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      <Card className="border border-white/70 bg-white/80 shadow-2xl shadow-indigo-950/10 backdrop-blur-xl dark:border-white/10 dark:bg-zinc-900/80 dark:shadow-none">
        <form onSubmit={onSubmit}>
          <CardContent className="pt-6 space-y-4">
            {error && (
              <div className="p-3 text-sm font-medium text-rose-500 bg-rose-50 dark:bg-rose-500/10 rounded-lg">
                {error}
              </div>
            )}
            <GoogleAuthButton label="Create account with Google" disabled={loading} />
            <div className="relative flex items-center py-1">
              <div className="flex-grow border-t border-zinc-200 dark:border-zinc-800" />
              <span className="mx-3 text-xs font-medium uppercase text-zinc-400">
                or
              </span>
              <div className="flex-grow border-t border-zinc-200 dark:border-zinc-800" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="name">Name</Label>
              <Input
                id="name"
                name="name"
                type="text"
                required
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
                  <span className="font-medium text-zinc-600 dark:text-zinc-300">
                    Password strength
                  </span>
                  <span className="font-semibold text-zinc-700 dark:text-zinc-200">
                    {passwordStrength.label}
                  </span>
                </div>
                <div className="mt-2 grid grid-cols-5 gap-1">
                  {Array.from({ length: 5 }).map((_, index) => (
                    <div
                      key={index}
                      className={`h-1.5 rounded-full ${
                        index < passwordStrength.score
                          ? passwordStrength.color
                          : "bg-zinc-200 dark:bg-zinc-800"
                      }`}
                    />
                  ))}
                </div>
                <p className="mt-2 text-xs text-zinc-500 dark:text-zinc-400">
                  {passwordStrength.message}
                </p>
                <div className="mt-2 grid gap-1">
                  {passwordStrength.checks.map((check) => (
                    <p
                      key={check.label}
                      className={`text-xs ${
                        check.passed
                          ? "text-emerald-600 dark:text-emerald-400"
                          : "text-zinc-400 dark:text-zinc-500"
                      }`}
                    >
                      {check.passed ? "OK" : "--"} {check.label}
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
            <Button
              type="submit"
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white"
              disabled={loading}
            >
              {loading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
              Create Account
            </Button>
            <p className="text-center text-sm text-zinc-600 dark:text-zinc-400">
              Already have an account?{" "}
              <Link
                href="/login"
                className="font-semibold text-indigo-600 hover:text-indigo-500 dark:text-indigo-400"
              >
                Login
              </Link>
            </p>
          </CardFooter>
        </form>
      </Card>
    </motion.div>
  );
}
