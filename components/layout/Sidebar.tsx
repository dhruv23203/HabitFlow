"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CheckCircle2, LogOut } from "lucide-react";
import { signOut } from "next-auth/react";
import { cn } from "@/lib/utils";
import { navLinks } from "@/components/layout/nav-links";

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="hidden h-dvh w-64 shrink-0 lg:flex flex-col border-r border-zinc-200 dark:border-white/[0.06] bg-zinc-50/50 dark:bg-[#0A0A0A]/80 backdrop-blur-xl sticky top-0">
      <div className="flex h-16 shrink-0 items-center px-6">
        <Link href="/dashboard" className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 shadow-sm shadow-indigo-500/20">
            <CheckCircle2 className="h-5 w-5 text-white" />
          </div>
          <span className="text-lg font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
            HabitFlow
          </span>
        </Link>
      </div>

      <nav aria-label="Main" className="flex flex-1 flex-col px-4 py-4 space-y-1">
        {navLinks.map((link) => {
          const isActive = pathname === link.href;
          return (
            <Link
              key={link.name}
              href={link.href}
              aria-current={isActive ? "page" : undefined}
              className={cn(
                "group flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition-all duration-200",
                isActive
                  ? "bg-white dark:bg-white/[0.04] text-indigo-600 dark:text-indigo-400 shadow-sm ring-1 ring-zinc-200 dark:ring-white/[0.08]"
                  : "text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-white/[0.03] hover:text-zinc-900 dark:hover:text-zinc-50"
              )}
            >
              <link.icon
                className={cn(
                  "h-5 w-5 flex-shrink-0 transition-colors",
                  isActive
                    ? "text-indigo-600 dark:text-indigo-400"
                    : "text-zinc-400 group-hover:text-zinc-500 dark:group-hover:text-zinc-300"
                )}
              />
              {link.name}
            </Link>
          );
        })}
      </nav>

      <div className="p-4 mt-auto">
        <button
          onClick={() => signOut({ callbackUrl: "/" })}
          className="group flex w-full items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium text-zinc-600 dark:text-zinc-400 hover:bg-rose-50 dark:hover:bg-rose-500/10 hover:text-rose-600 dark:hover:text-rose-400 transition-all duration-200"
        >
          <LogOut className="h-5 w-5 flex-shrink-0 text-zinc-400 group-hover:text-rose-500 dark:group-hover:text-rose-400 transition-colors" />
          Logout
        </button>
      </div>
    </aside>
  );
}
