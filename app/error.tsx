"use client";

import { useEffect } from "react";
import { StatusPage } from "@/components/StatusPage";
import { Button } from "@/components/ui/button";

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <StatusPage title="Something went wrong" message="Your habits are safe. Please try loading the page again.">
      <Button onClick={reset}>Try again</Button>
    </StatusPage>
  );
}
