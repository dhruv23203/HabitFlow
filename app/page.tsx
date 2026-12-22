import { redirect } from "next/navigation";
import { LandingHero } from "./hero";
import { getCurrentUser } from "@/lib/session";

export default async function HomePage() {
  if (await getCurrentUser()) redirect("/dashboard");

  return <LandingHero />;
}
