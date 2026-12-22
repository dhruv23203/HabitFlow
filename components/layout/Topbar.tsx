"use client";

import { useEffect, useState } from "react";
import { Bell, CheckCircle2, Clock3, Moon, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { DropdownMenu, DropdownMenuContent, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { MobileNav } from "@/components/layout/MobileNav";
import { formatTime, initials } from "@/lib/utils";

export type Reminder = { id: string; name: string; time: string };

type UpcomingHabit = {
  id: string;
  name: string;
  time: string;
  formattedTime: string;
  minutesUntil: number;
};

function formatTimeUntil(minutesUntil: number) {
  if (minutesUntil <= 0) return "Due now";
  if (minutesUntil < 60) return `In ${minutesUntil}m`;

  const hours = Math.floor(minutesUntil / 60);
  const minutes = minutesUntil % 60;
  return minutes === 0 ? `In ${hours}h` : `In ${hours}h ${minutes}m`;
}

function getUpcoming(reminders: Reminder[]): UpcomingHabit[] {
  const now = new Date();
  const currentMinutes = now.getHours() * 60 + now.getMinutes();

  return reminders
    .map((reminder) => {
      const [hours, minutes] = reminder.time.split(":").map(Number);
      return {
        ...reminder,
        formattedTime: formatTime(reminder.time),
        minutesUntil: hours * 60 + minutes - currentMinutes,
      };
    })
    .filter((habit) => habit.minutesUntil >= -15)
    .sort((a, b) => a.minutesUntil - b.minutesUntil)
    .slice(0, 5);
}

/** `reminders` are today's timed habits that are not done yet. */
export function Topbar({ displayName, reminders }: { displayName: string; reminders: Reminder[] }) {
  // Filled in after mount, because the server doesn't know the visitor's clock.
  const [upcomingHabits, setUpcomingHabits] = useState<UpcomingHabit[]>([]);

  const toggleTheme = () => {
    const dark = document.documentElement.classList.toggle("dark");
    try {
      localStorage.setItem("theme", dark ? "dark" : "light");
    } catch {
      // Private browsing: the choice just lasts until the page is reloaded.
    }
  };

  useEffect(() => {
    const update = () => setUpcomingHabits(getUpcoming(reminders));
    const first = window.setTimeout(update, 0);
    const interval = window.setInterval(update, 30_000);
    return () => {
      window.clearTimeout(first);
      window.clearInterval(interval);
    };
  }, [reminders]);

  return (
    <header className="sticky top-0 z-10 flex h-16 shrink-0 items-center gap-x-4 border-b border-zinc-200 dark:border-white/[0.08] bg-white/80 dark:bg-[#0A0A0A]/80 backdrop-blur-md px-4 sm:px-6 shadow-sm">
      <div className="flex flex-1 gap-x-4 self-stretch lg:gap-x-6">
        <div className="flex flex-1 items-center">
          <MobileNav />
        </div>
        <div className="flex items-center gap-x-4 lg:gap-x-6">
          <Button
            variant="ghost"
            size="icon"
            className="text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-50"
            onClick={toggleTheme}
          >
            <Sun className="h-5 w-5 dark:hidden" />
            <Moon className="hidden h-5 w-5 dark:block" />
            <span className="sr-only">Toggle theme</span>
          </Button>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="relative text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-50"
              >
                <span className="sr-only">View reminders</span>
                <Bell className="h-5 w-5" />
                {upcomingHabits.length > 0 && (
                  <span className="absolute right-1.5 top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-indigo-600 px-1 text-[10px] font-bold leading-none text-white shadow-sm shadow-indigo-500/30">
                    {upcomingHabits.length}
                  </span>
                )}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
              align="end"
              className="w-80 overflow-hidden border-zinc-200 bg-white p-0 dark:border-white/10 dark:bg-zinc-900"
            >
              <div className="border-b border-zinc-100 px-4 py-3 dark:border-white/10">
                <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-50">Reminders</p>
                <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">Timed habits still to do today</p>
              </div>

              <div className="max-h-72 overflow-y-auto p-2">
                {upcomingHabits.length > 0 ? (
                  <div className="space-y-1">
                    {upcomingHabits.map((habit) => (
                      <div
                        key={habit.id}
                        className="flex items-center gap-3 rounded-lg px-3 py-2.5 transition-colors hover:bg-zinc-50 dark:hover:bg-white/5"
                      >
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-indigo-50 text-indigo-600 dark:bg-indigo-500/10 dark:text-indigo-300">
                          <Clock3 className="h-4 w-4" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-medium text-zinc-900 dark:text-zinc-50">{habit.name}</p>
                          <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
                            {habit.formattedTime} · {formatTimeUntil(habit.minutesUntil)}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="flex flex-col items-center rounded-lg px-3 py-7 text-center">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-300">
                      <CheckCircle2 className="h-5 w-5" />
                    </div>
                    <p className="mt-3 text-sm font-medium text-zinc-900 dark:text-zinc-50">No upcoming reminders</p>
                    <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                      Add a time to a habit to see it here.
                    </p>
                  </div>
                )}
              </div>
            </DropdownMenuContent>
          </DropdownMenu>

          <div className="hidden lg:block lg:h-6 lg:w-px lg:bg-zinc-200 dark:lg:bg-zinc-800" aria-hidden="true" />

          <div className="flex items-center gap-x-2">
            <Avatar className="h-8 w-8 ring-2 ring-indigo-500/20">
              <AvatarFallback className="bg-indigo-100 text-indigo-700 dark:bg-indigo-900/50 dark:text-indigo-300 text-xs font-semibold">
                {initials(displayName)}
              </AvatarFallback>
            </Avatar>
            <span className="hidden lg:flex lg:items-center">
              <span
                className="ml-2 text-sm font-semibold leading-6 text-zinc-900 dark:text-zinc-100"
                aria-hidden="true"
              >
                {displayName}
              </span>
            </span>
          </div>
        </div>
      </div>
    </header>
  );
}
