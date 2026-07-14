import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/ui/providers/SessionProvider";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "HabitFlow - Premium Habit Tracker",
  description: "Track habits, build streaks, and improve your life with a powerful productivity dashboard.",
  icons: {
    icon: "/icon.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <body className={`${inter.className} bg-background text-foreground antialiased relative selection:bg-indigo-500/30`}>
        <div className="fixed inset-0 z-[-1] bg-background" />
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
