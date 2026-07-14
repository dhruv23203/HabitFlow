export const HABITS_CHANGED_EVENT = "habitflow:habits-changed";

export function notifyHabitsChanged() {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent(HABITS_CHANGED_EVENT));
}
