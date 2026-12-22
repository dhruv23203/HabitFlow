import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { LoginForm } from "./form";
import { AuthPageShell } from "@/components/auth/AuthPageShell";
import { googleEnabled } from "@/lib/auth";
import { getCurrentUser } from "@/lib/session";

export const metadata: Metadata = { title: "Login" };

function errorText(code: string | string[] | undefined): string | null {
  if (!code) return null;
  if (code === "AccountExists") {
    return "You already have an account with this email. Please log in with your password.";
  }
  return "We couldn't sign you in. Please try again.";
}

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  if (await getCurrentUser()) redirect("/dashboard");
  const { error } = await searchParams;

  return (
    <AuthPageShell title="Welcome back" subtitle="Log in to continue your HabitFlow routine.">
      <LoginForm googleEnabled={googleEnabled} initialError={errorText(error)} />
    </AuthPageShell>
  );
}
