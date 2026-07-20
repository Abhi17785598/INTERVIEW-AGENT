import { Link, useRouterState } from "@tanstack/react-router";
import {
  LayoutDashboard,
  PlayCircle,
  GraduationCap,
  User,
  Sparkles,
  Bell,
  Search,
  Menu,
  ChevronsLeft,
  ChevronsRight,
} from "lucide-react";
import { useState, type ReactNode } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import { ThemeToggle } from "./theme-toggle";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { candidate } from "@/lib/mock-data";

const nav = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard },
  { to: "/interview/new", label: "Start Interview", icon: PlayCircle },
  { to: "/learning", label: "Learning Hub", icon: GraduationCap },
  { to: "/profile", label: "Profile", icon: User },
];

function SidebarInner({ collapsed }: { collapsed: boolean }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const isActive = (to: string) => (to === "/" ? pathname === "/" : pathname.startsWith(to));

  return (
    <div className="flex h-full flex-col">
      <div className={cn("flex h-16 items-center gap-2 px-4", collapsed && "justify-center px-2")}>
        <div className="grid h-9 w-9 shrink-0 place-items-center rounded-xl gradient-primary text-primary-foreground shadow-[var(--shadow-glow)]">
          <Sparkles className="h-4 w-4" />
        </div>
        {!collapsed && (
          <div className="min-w-0">
            <div className="text-sm font-semibold tracking-tight">Prism AI</div>
            <div className="text-[11px] text-muted-foreground">Candidate</div>
          </div>
        )}
      </div>

      <nav className="flex-1 space-y-1 px-2 py-3">
        {nav.map((item) => {
          const active = isActive(item.to);
          return (
            <Link
              key={item.to}
              to={item.to}
              className={cn(
                "group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all",
                active
                  ? "bg-sidebar-accent text-sidebar-accent-foreground"
                  : "text-sidebar-foreground/70 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground",
                collapsed && "justify-center px-0",
              )}
            >
              {active && (
                <motion.span
                  layoutId="nav-active"
                  className="absolute left-0 top-1/2 h-6 w-1 -translate-y-1/2 rounded-r-full bg-primary"
                />
              )}
              <item.icon className="h-4 w-4 shrink-0" />
              {!collapsed && <span className="truncate">{item.label}</span>}
            </Link>
          );
        })}
      </nav>

      <div className={cn("m-2 rounded-2xl border bg-gradient-to-br from-accent to-transparent p-3", collapsed && "hidden")}>
        <div className="flex items-center gap-2">
          <div className="grid h-8 w-8 place-items-center rounded-lg gradient-primary text-primary-foreground">
            <Sparkles className="h-3.5 w-3.5" />
          </div>
          <div className="text-xs font-semibold">AI Assistant</div>
        </div>
        <p className="mt-2 text-[11px] leading-relaxed text-muted-foreground">
          Ask about your interviews, weak areas, or next steps.
        </p>
        <Button size="sm" variant="secondary" className="mt-2 w-full rounded-lg text-xs">
          Ask AI
        </Button>
      </div>
    </div>
  );
}

export function AppShell({ children, focus = false }: { children: ReactNode; focus?: boolean }) {
  const [collapsed, setCollapsed] = useState(false);
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  const title = (() => {
    if (pathname === "/") return "Dashboard";
    if (pathname.startsWith("/interview/new")) return "Start Interview";
    if (pathname.startsWith("/interview") && pathname.includes("evaluation")) return "Evaluation Report";
    if (pathname.startsWith("/interview/session")) return "Live Interview";
    if (pathname.startsWith("/learning/")) return "Learning Topic";
    if (pathname.startsWith("/learning")) return "Learning Hub";
    if (pathname.startsWith("/profile")) return "Profile";
    return "";
  })();

  return (
    <div className="flex min-h-screen w-full bg-background text-foreground">
      {/* Desktop sidebar */}
      {!focus && (
        <aside
          className={cn(
            "sticky top-0 hidden h-screen shrink-0 border-r bg-sidebar transition-[width] duration-300 md:block",
            collapsed ? "w-[72px]" : "w-64",
          )}
        >
          <SidebarInner collapsed={collapsed} />
        </aside>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top bar */}
        <header className={cn(
          "sticky top-0 z-30 flex h-16 items-center gap-2 border-b bg-background/80 px-4 backdrop-blur-md md:px-6",
        )}>
          {!focus && (
            <>
              <Sheet>
                <SheetTrigger asChild>
                  <Button variant="ghost" size="icon" className="md:hidden">
                    <Menu className="h-5 w-5" />
                  </Button>
                </SheetTrigger>
                <SheetContent side="left" className="w-64 p-0 bg-sidebar">
                  <SidebarInner collapsed={false} />
                </SheetContent>
              </Sheet>

              <Button
                variant="ghost"
                size="icon"
                onClick={() => setCollapsed((c) => !c)}
                className="hidden md:inline-flex"
                aria-label="Toggle sidebar"
              >
                {collapsed ? <ChevronsRight className="h-4 w-4" /> : <ChevronsLeft className="h-4 w-4" />}
              </Button>
            </>
          )}

          <div className="min-w-0 flex-1">
            <div className="truncate text-sm font-semibold tracking-tight md:text-base">{title}</div>
          </div>

          <div className="hidden items-center gap-2 md:flex">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search…"
                className="h-9 w-64 rounded-xl border-input bg-muted/40 pl-9 text-sm"
              />
            </div>
          </div>

          <ThemeToggle />

          <Button variant="ghost" size="icon" className="rounded-xl" aria-label="Notifications">
            <Bell className="h-4 w-4" />
          </Button>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className="ml-1 grid h-9 w-9 place-items-center rounded-full gradient-primary text-xs font-semibold text-primary-foreground shadow-[var(--shadow-glow)]">
                {candidate.avatar}
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuLabel>
                <div className="font-medium">{candidate.name}</div>
                <div className="text-xs font-normal text-muted-foreground">{candidate.email}</div>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem asChild><Link to="/profile">Profile</Link></DropdownMenuItem>
              <DropdownMenuItem>Settings</DropdownMenuItem>
              <DropdownMenuItem>Sign out</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </header>

        <AnimatePresence mode="wait">
          <motion.main
            key={pathname}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="flex-1 pb-20 md:pb-8"
          >
            {children}
          </motion.main>
        </AnimatePresence>

        {/* Mobile bottom nav */}
        {!focus && (
          <nav className="fixed inset-x-0 bottom-0 z-40 border-t bg-background/95 backdrop-blur md:hidden">
            <div className="grid grid-cols-4">
              {nav.map((item) => {
                const active = item.to === "/" ? pathname === "/" : pathname.startsWith(item.to);
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    className={cn(
                      "flex flex-col items-center gap-1 py-2.5 text-[10px]",
                      active ? "text-primary" : "text-muted-foreground",
                    )}
                  >
                    <item.icon className="h-5 w-5" />
                    {item.label.split(" ")[0]}
                  </Link>
                );
              })}
            </div>
          </nav>
        )}
      </div>
    </div>
  );
}
