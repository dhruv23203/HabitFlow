import { toast } from "sonner";

/** Sends JSON and returns the response body. Throws an Error whose message is fit to show the user. */
export async function send<T = unknown>(method: "POST" | "PUT" | "DELETE", url: string, body?: unknown): Promise<T> {
  const res = await fetch(url, {
    method,
    headers: { "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  }).catch(() => {
    throw new Error("You appear to be offline. Please try again.");
  });

  const data = await res.json().catch(() => null);
  if (!res.ok) {
    if (res.status === 401) {
      // A full page load on purpose: it drops everything cached for the old session.
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination
      window.location.assign("/login");
    }
    throw new Error(data?.error ?? "Something went wrong. Please try again.");
  }
  return data as T;
}

export function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : "Something went wrong. Please try again.";
}

export function celebrate(achievements: string[]) {
  achievements.forEach((name) => toast.success(`Achievement unlocked: ${name}`));
}
