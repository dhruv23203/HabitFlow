import { weekday, type DayKey } from "@/lib/dates";
import { percent, type Progress } from "@/lib/habit-stats";

export type Insight = { type: "tip" | "trend" | "warning"; title: string; message: string };

const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

type InsightInput = {
  habits: { name: string; time: string | null; progress: Progress }[];
  completedDays: DayKey[]; // one entry per completion in the last 30 days
  lastWeek: Progress;
  previousWeek: Progress;
  currentStreak: number;
};

const plural = (count: number, word: string) => `${count} ${word}${count === 1 ? "" : "s"}`;

export function buildInsights({
  habits,
  completedDays,
  lastWeek,
  previousWeek,
  currentStreak,
}: InsightInput): Insight[] {
  if (habits.length === 0) {
    return [
      {
        type: "tip",
        title: "Create your first habit",
        message: "Analytics become useful once you add habits and complete them for a few days.",
      },
    ];
  }

  const insights: Insight[] = [];

  if (completedDays.length === 0) {
    insights.push({
      type: "tip",
      title: "Start logging completions",
      message: "You have habits set up, but no completions in the last 30 days yet.",
    });
  } else {
    const byWeekday = new Array<number>(7).fill(0);
    completedDays.forEach((day) => byWeekday[weekday(day)]++);
    const best = byWeekday.indexOf(Math.max(...byWeekday));
    // Naming a "strongest day" from a handful of completions would just be noise.
    if (completedDays.length >= 7) {
      insights.push({
        type: "trend",
        title: `${WEEKDAYS[best]} is your strongest day`,
        message: `You logged ${plural(byWeekday[best], "completion")} on ${WEEKDAYS[best]}s in the last 30 days.`,
      });
    }

    if (previousWeek.due > 0 && lastWeek.due > 0) {
      const now = percent(lastWeek);
      const before = percent(previousWeek);
      const change = Math.abs(now - before) < 5 ? 0 : now - before; // a few points is just noise
      insights.push({
        type: change < 0 ? "warning" : "trend",
        title:
          change > 0
            ? "Your recent trend is improving"
            : change < 0
              ? "Your recent trend dipped"
              : "You're holding steady",
        message: `You completed ${now}% in the last 7 days, compared with ${before}% in the 7 days before.`,
      });
    }

    const ranked = habits
      .filter((habit) => habit.progress.due >= 3)
      .sort((a, b) => percent(a.progress) - percent(b.progress));
    const weakest = ranked[0];
    const strongest = ranked[ranked.length - 1];
    if (weakest && percent(weakest.progress) < 50) {
      insights.push({
        type: "warning",
        title: `${weakest.name} needs attention`,
        message: `This habit is at ${percent(weakest.progress)}% consistency over the last 30 days.`,
      });
    } else if (strongest) {
      insights.push({
        type: "trend",
        title: `${strongest.name} is your most consistent habit`,
        message: `It is running at ${percent(strongest.progress)}% consistency over the last 30 days.`,
      });
    }

    insights.push(
      currentStreak >= 7
        ? {
            type: "trend",
            title: `${currentStreak} day active streak`,
            message: "You've been active every day for at least a week. Keep it going.",
          }
        : {
            type: "tip",
            title: "Aim for a 7 day streak",
            message: `Your active streak is ${plural(currentStreak, "day")} right now.`,
          }
    );
  }

  const untimed = habits.filter((habit) => !habit.time).length;
  if (untimed > 0) {
    insights.push({
      type: "tip",
      title: "Add reminder times",
      message: `${plural(untimed, "habit")} ${untimed === 1 ? "has" : "have"} no time set, so ${
        untimed === 1 ? "it doesn't" : "they don't"
      } appear in your reminders.`,
    });
  }

  return insights.slice(0, 4);
}
