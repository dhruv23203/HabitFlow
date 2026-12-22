"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LogOut, Menu } from "lucide-react";
import { signOut } from "next-auth/react";
import { navLinks } from "@/components/layout/nav-links";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

export function MobileNav() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const itemClass = "flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium";

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="ghost" size="icon-lg" className="lg:hidden" aria-label="Open menu">
          <Menu className="size-5" />
        </Button>
      </DialogTrigger>
      <DialogContent className="top-0 left-0 h-dvh w-72 max-w-[85vw] translate-x-0 translate-y-0 content-start rounded-none">
        <DialogHeader>
          <DialogTitle className="px-3 pt-2 text-lg font-bold">HabitFlow</DialogTitle>
          <DialogDescription className="sr-only">Main menu</DialogDescription>
        </DialogHeader>
        <nav aria-label="Main" className="space-y-1">
          {navLinks.map((link) => {
            const isActive = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  itemClass,
                  isActive
                    ? "bg-indigo-50 text-indigo-600 dark:bg-indigo-500/10 dark:text-indigo-400"
                    : "text-zinc-600 dark:text-zinc-400"
                )}
              >
                <link.icon className="size-5" />
                {link.name}
              </Link>
            );
          })}
          <button
            type="button"
            onClick={() => signOut({ callbackUrl: "/" })}
            className={cn(itemClass, "text-zinc-600 dark:text-zinc-400")}
          >
            <LogOut className="size-5" />
            Logout
          </button>
        </nav>
      </DialogContent>
    </Dialog>
  );
}
