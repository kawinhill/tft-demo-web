"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { cn } from "@tft-demo-web/ui/lib/utils";

import { ModeToggle } from "./mode-toggle";
import UserMenu from "./user-menu";

const LINKS = [
  { to: "/", label: "Home" },
  { to: "/dashboard", label: "Dashboard" },
  { to: "/community", label: "Community" },
] as const;

export default function Header() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-40 border-b bg-background/85 backdrop-blur-sm">
      <div className="flex flex-row items-center justify-between gap-4 px-4 py-2.5 sm:px-6">
        <Link href="/" className="flex flex-col leading-[1.05] select-none">
          <span className="text-sm font-extrabold text-primary">Teach for</span>
          <span className="-mt-0.5 text-sm font-extrabold text-primary">Thailand</span>
        </Link>

        <nav className="flex flex-1 items-center gap-1 overflow-x-auto">
          {LINKS.map(({ to, label }) => {
            const isActive = to === "/" ? pathname === to : pathname.startsWith(to);
            return (
              <Link
                key={to}
                href={to}
                className={cn(
                  "rounded-full px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors",
                  isActive
                    ? "bg-primary text-primary-foreground"
                    : "text-foreground/70 hover:bg-muted hover:text-foreground",
                )}
              >
                {label}
              </Link>
            );
          })}
        </nav>

        <div className="flex shrink-0 items-center gap-2">
          <ModeToggle />
          <UserMenu />
        </div>
      </div>
    </header>
  );
}
