import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import {
  Atom, Braces, Database, Hexagon, Boxes, Network, Radio, Lock, GitBranch, Container,
  Sparkles, Search, Clock, Flame, ArrowRight,
} from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { learningTopics } from "@/lib/mock-data";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/learning")({
  head: () => ({
    meta: [
      { title: "Learning Hub — Prism AI" },
      { name: "description", content: "Personalized learning paths powered by your interview evaluations." },
    ],
  }),
  component: Learning,
});

const ICONS: Record<string, any> = { Atom, Braces, Database, Hexagon, Boxes, Network, Radio, Lock, GitBranch, Container };
const STATUSES = ["All", "Not Started", "In Progress", "Completed"] as const;
const DIFFS = ["All", "Beginner", "Intermediate", "Advanced"] as const;

function Learning() {
  const [q, setQ] = useState("");
  const [status, setStatus] = useState<(typeof STATUSES)[number]>("All");
  const [diff, setDiff] = useState<(typeof DIFFS)[number]>("All");

  const filtered = useMemo(() => {
    return learningTopics.filter((t) => {
      if (q && !t.title.toLowerCase().includes(q.toLowerCase())) return false;
      if (diff !== "All" && t.difficulty !== diff) return false;
      if (status === "Not Started" && t.progress !== 0) return false;
      if (status === "In Progress" && (t.progress === 0 || t.progress === 100)) return false;
      if (status === "Completed" && t.progress !== 100) return false;
      return true;
    });
  }, [q, status, diff]);

  const recommended = learningTopics.filter((t) => t.priority === "high").slice(0, 3);

  return (
    <AppShell>
      <div className="mx-auto max-w-7xl space-y-6 p-4 md:p-8">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight md:text-4xl">Learning Hub</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Curated topics based on your interviews and target role.
          </p>
        </div>

        {/* Recommended row */}
        <div>
          <div className="mb-3 flex items-center gap-2">
            <Flame className="h-4 w-4 text-primary" />
            <h2 className="text-sm font-semibold">Recommended for you</h2>
          </div>
          <div className="grid gap-3 md:grid-cols-3">
            {recommended.map((t) => {
              const Icon = ICONS[t.icon] ?? Sparkles;
              return (
                <Link key={t.id} to="/learning/$topic" params={{ topic: t.id }}>
                  <Card className="group relative overflow-hidden rounded-2xl border-primary/30 bg-gradient-to-br from-primary/5 to-transparent p-5 shadow-[var(--shadow-soft)] transition-all hover:-translate-y-0.5 hover:shadow-[var(--shadow-lift)]">
                    <div className="flex items-start justify-between">
                      <div className="grid h-10 w-10 place-items-center rounded-xl gradient-primary text-primary-foreground">
                        <Icon className="h-4 w-4" />
                      </div>
                      <Badge className="rounded-full bg-primary/10 text-primary hover:bg-primary/10">High Priority</Badge>
                    </div>
                    <div className="mt-3 text-sm font-semibold">{t.title}</div>
                    <div className="mt-1 text-xs text-muted-foreground">{t.note}</div>
                    <div className="mt-4 flex items-center justify-between text-xs">
                      <span className="text-muted-foreground">{t.difficulty} · {t.time}</span>
                      <span className="inline-flex items-center gap-1 font-medium text-primary">
                        {t.progress > 0 ? "Continue" : "Start"} <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
                      </span>
                    </div>
                  </Card>
                </Link>
              );
            })}
          </div>
        </div>

        {/* Filters */}
        <Card className="rounded-2xl p-4 shadow-[var(--shadow-soft)]">
          <div className="flex flex-col gap-3 md:flex-row md:items-center">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search topics…" className="rounded-xl pl-9" />
            </div>
            <div className="flex flex-wrap gap-1.5">
              {DIFFS.map((d) => (
                <button
                  key={d}
                  onClick={() => setDiff(d)}
                  className={cn(
                    "rounded-full border px-3 py-1.5 text-xs font-medium transition-colors",
                    diff === d ? "border-primary bg-primary/10 text-primary" : "hover:bg-accent",
                  )}
                >
                  {d}
                </button>
              ))}
            </div>
            <div className="flex flex-wrap gap-1.5">
              {STATUSES.map((s) => (
                <button
                  key={s}
                  onClick={() => setStatus(s)}
                  className={cn(
                    "rounded-full border px-3 py-1.5 text-xs font-medium transition-colors",
                    status === s ? "border-primary bg-primary/10 text-primary" : "hover:bg-accent",
                  )}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        </Card>

        {/* Grid */}
        {filtered.length === 0 ? (
          <Card className="flex flex-col items-center rounded-2xl p-12 text-center shadow-[var(--shadow-soft)]">
            <div className="grid h-14 w-14 place-items-center rounded-2xl bg-accent">
              <Search className="h-5 w-5 text-muted-foreground" />
            </div>
            <h3 className="mt-4 text-base font-semibold">No topics match</h3>
            <p className="mt-1 text-sm text-muted-foreground">Try clearing your filters or search terms.</p>
            <Button variant="outline" onClick={() => { setQ(""); setDiff("All"); setStatus("All"); }} className="mt-4 rounded-xl">Reset filters</Button>
          </Card>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filtered.map((t) => {
              const Icon = ICONS[t.icon] ?? Sparkles;
              const started = t.progress > 0;
              const done = t.progress === 100;
              return (
                <Link key={t.id} to="/learning/$topic" params={{ topic: t.id }}>
                  <Card className="group h-full rounded-2xl p-5 shadow-[var(--shadow-soft)] transition-all hover:-translate-y-0.5 hover:shadow-[var(--shadow-lift)]">
                    <div className="flex items-start justify-between">
                      <div className="grid h-10 w-10 place-items-center rounded-xl bg-accent text-accent-foreground">
                        <Icon className="h-4 w-4" />
                      </div>
                      <Badge variant="outline" className="rounded-full text-[10px]">{t.difficulty}</Badge>
                    </div>
                    <div className="mt-3 text-sm font-semibold">{t.title}</div>
                    <div className="mt-1 flex items-center gap-2 text-xs text-muted-foreground">
                      <Clock className="h-3 w-3" /> {t.time}
                    </div>
                    {t.priority === "high" && (
                      <div className="mt-2 text-[11px] font-medium text-primary">⚡ {t.note ?? "Priority"}</div>
                    )}
                    <div className="mt-4">
                      <div className="mb-1 flex items-center justify-between text-[11px] text-muted-foreground">
                        <span>{done ? "Completed" : started ? "In Progress" : "Not Started"}</span>
                        <span className="tabular-nums">{t.progress}%</span>
                      </div>
                      <Progress value={t.progress} className="h-1.5" />
                    </div>
                    <div className="mt-4 inline-flex items-center gap-1 text-xs font-medium text-primary">
                      {done ? "Review" : started ? "Continue Learning" : "Start Learning"}
                      <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
                    </div>
                  </Card>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </AppShell>
  );
}
