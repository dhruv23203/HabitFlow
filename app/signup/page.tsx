import { Metadata } from "next";
import { SignupForm } from "./form";
import { AuthPageShell } from "@/components/auth/AuthPageShell";

export const metadata: Metadata = {
  title: "Create Account - HabitFlow",
};

export default function SignupPage() {
  return (
    <AuthPageShell
      title="Create your account"
      subtitle="Start building better habits today."
    >
      <SignupForm />
    </AuthPageShell>
  );
}
