"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Banknote,
  BriefcaseBusiness,
  FilePlus2,
  Home,
  Layers3,
  LogOut,
  Settings2,
  ShieldCheck,
  UserRoundSearch
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const navItems = [
  { href: "/dashboard", label: "Dashboard", icon: Home },
  { href: "/memory/import", label: "Import", icon: FilePlus2 },
  { href: "/episodes", label: "Episodes", icon: Layers3 },
  { href: "/profile", label: "Profile", icon: UserRoundSearch },
  { href: "/applications/new", label: "New App", icon: BriefcaseBusiness }
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isDemoMode =
    !process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  return (
    <div className="min-h-screen bg-background">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 border-r bg-card md:flex md:flex-col">
        <div className="flex h-16 items-center gap-2 border-b px-5">
          <div className="flex h-9 w-9 items-center justify-center rounded-md bg-primary text-primary-foreground">
            <Banknote className="h-5 w-5" />
          </div>
          <div>
            <div className="text-sm font-semibold">ApplicantOS</div>
            <div className="text-xs text-muted-foreground">Experience bank workspace</div>
          </div>
        </div>
        <nav className="flex-1 space-y-1 p-3">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active =
              pathname === item.href ||
              (item.href !== "/dashboard" && pathname.startsWith(item.href));
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex h-9 items-center gap-3 rounded-md px-3 text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground",
                  active && "bg-primary/10 text-primary"
                )}
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
                {item.label}
              </Link>
            );
          })}
        </nav>
        <div className="border-t p-4">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <ShieldCheck className="h-4 w-4 text-primary" />
            RLS-ready private workspace
          </div>
        </div>
      </aside>

      <div className="md:pl-64">
        <header className="sticky top-0 z-30 border-b bg-background/95 backdrop-blur">
          <div className="flex min-h-16 flex-col gap-3 px-4 py-3 sm:px-6 lg:px-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3 md:hidden">
                <div className="flex h-9 w-9 items-center justify-center rounded-md bg-primary text-primary-foreground">
                  <Banknote className="h-5 w-5" />
                </div>
                <div>
                  <div className="text-sm font-semibold">ApplicantOS</div>
                  <div className="text-xs text-muted-foreground">Korean application OS</div>
                </div>
              </div>
              <div className="hidden md:block">
                <p className="text-xs font-medium uppercase text-muted-foreground">
                  Private AI writing workspace
                </p>
                <h1 className="text-lg font-semibold tracking-normal">ApplicantOS</h1>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant={isDemoMode ? "amber" : "default"}>
                  {isDemoMode ? "Demo mode" : "Supabase connected"}
                </Badge>
                <Button variant="ghost" size="icon" title="Workspace settings">
                  <Settings2 className="h-4 w-4" />
                </Button>
                <Button variant="ghost" size="icon" title="Sign out">
                  <LogOut className="h-4 w-4" />
                </Button>
              </div>
            </div>
            <nav className="flex gap-2 overflow-x-auto pb-1 md:hidden">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = pathname === item.href || pathname.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "inline-flex h-9 shrink-0 items-center gap-2 rounded-md border px-3 text-sm text-muted-foreground",
                      active && "border-primary bg-primary/10 text-primary"
                    )}
                  >
                    <Icon className="h-4 w-4" />
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          </div>
        </header>

        <main className="workspace-grid min-h-[calc(100vh-4rem)]">
          <div className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
