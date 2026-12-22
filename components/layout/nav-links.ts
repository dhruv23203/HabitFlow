import { BarChart2, CalendarDays, CheckCircle2, Focus, LayoutDashboard, User } from "lucide-react";

export const navLinks = [
  { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { name: "Habits", href: "/dashboard/habits", icon: CheckCircle2 },
  { name: "Analytics", href: "/dashboard/analytics", icon: BarChart2 },
  { name: "Focus Mode", href: "/dashboard/focus", icon: Focus },
  { name: "Weekly Review", href: "/dashboard/review", icon: CalendarDays },
  { name: "Profile", href: "/dashboard/profile", icon: User },
];
