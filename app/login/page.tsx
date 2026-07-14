import { authOptions } from "@/lib/auth";
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { LoginForm } from "./form";
import { Metadata } from "next";
import { AuthPageShell } from "@/components/auth/AuthPageShell";

export const metadata: Metadata = {
  title: "Login - HabitFlow",
};

export default async function LoginPage() {
  const session = await getServerSession(authOptions);

  if (session?.user) {
    redirect("/dashboard");
  }

  return (
    <AuthPageShell
      title="Welcome back"
      subtitle="Login to continue your HabitFlow routine."
    >
      <LoginForm />
    </AuthPageShell>
  );
}
