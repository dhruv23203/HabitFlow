import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { SignupForm } from "./form";
import { AuthPageShell } from "@/components/auth/AuthPageShell";
import { googleEnabled } from "@/lib/auth";
import { getCurrentUser } from "@/lib/session";

export const metadata: Metadata = { title: "Create Account" };

export default async function SignupPage() {
  if (await getCurrentUser()) redirect("/dashboard");

  return (
    <AuthPageShell title="Create your account" subtitle="Start building better habits today.">
      <SignupForm googleEnabled={googleEnabled} />
    </AuthPageShell>
  );
}
