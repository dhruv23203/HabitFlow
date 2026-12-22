import Link from "next/link";
import { StatusPage } from "@/components/StatusPage";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <StatusPage title="Page not found" message="This page doesn't exist or has moved.">
      <Button asChild>
        <Link href="/">Back to HabitFlow</Link>
      </Button>
    </StatusPage>
  );
}
