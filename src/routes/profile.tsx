import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Pencil, Trophy, Target, Clock, Flame, Award, Lock, CheckCircle2, ArrowRight } from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { candidate, recentInterviews, learningTopics, skillProgress } from "@/lib/mock-data";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/profile")({
  head: () => ({ meta: [{ title: "Profile — Prism AI" }] }),
  component: Profile,
});

function scoreColor(score: number) {
  if (score >= 85) return "bg-success/10 text-success border-success/20";
  if (score >= 70) return "bg-info/10 text-info border-info/20";
  if (score >= 55) return "bg-warning/10 text-warning-foreground border-warning/30";
  return "bg-destructive/10 text-destructive border-destructive/20";
}

const ACHIEVEMENTS = [
  { id: 1, name: "First Interview", icon: Trophy, unlocked: true },
  { id: 2, name: "Week Streak", icon: Flame, unlocked: true },
  { id: 3, name: "Score 90+", icon: Target, unlocked: true },
  { id: 4, name: "Marathon Learner", icon: Clock, unlocked: true },
  { id: 5, name: "Perfect Interview", icon: Award, unlocked: false },
  { id: 6, name: "50 Interviews", icon: Trophy, unlocked: false },
];

// 12-week heatmap
const heatmap = Array.from({ length: 84 }, (_, i) => ({
  d: i,
  v: Math.floor(Math.random() * 5),
}));

function Profile() {
  const [sortBy, setSortBy] = useState<"date" | "score">("date");
  const sorted = [...recentInterviews].sort((a, b) =>
    sortBy === "score" ? b.score - a.score : 0,
  );

  return (
    <AppShell>
      <div className="mx-auto max-w-6xl space-y-6 p-4 md:p-8">
        {/* Header */}
        <Card className="overflow-hidden rounded-2xl shadow-[var(--shadow-soft)]">
          <div className="h-24 gradient-primary" />
          <div className="p-6 pt-0">
            <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
              <div className="flex items-end gap-4">
                <div className="-mt-10 grid h-20 w-20 shrink-0 place-items-center rounded-2xl border-4 border-background gradient-primary text-2xl font-semibold text-primary-foreground shadow-lg">
                  {candidate.avatar}
                </div>
                <div className="min-w-0">
                  <h1 className="text-2xl font-semibold tracking-tight">{candidate.name}</h1>
                  <p className="text-sm text-muted-foreground">{candidate.role} · Targeting {candidate.targetRole}</p>
                </div>
              </div>
              <Button variant="outline" className="rounded-xl"><Pencil className="mr-2 h-3.5 w-3.5" /> Edit profile</Button>
            </div>
            <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {[
                { label: "Interviews", value: candidate.stats.totalInterviews, icon: Trophy },
                { label: "Avg Score", value: candidate.stats.avgScore, icon: Target },
                { label: "Learning Hrs", value: candidate.stats.learningHours, icon: Clock },
                { label: "Streak", value: `${candidate.stats.streak}d`, icon: Flame },
              ].map((s) => (
                <div key={s.label} className="flex items-center gap-3 rounded-xl border bg-muted/20 p-4">
                  <div className="grid h-9 w-9 place-items-center rounded-lg bg-accent text-accent-foreground">
                    <s.icon className="h-4 w-4" />
                  </div>
                  <div>
                    <div className="text-[11px] uppercase tracking-wider text-muted-foreground">{s.label}</div>
                    <div className="text-lg font-semibold tabular-nums">{s.value}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </Card>

        <Tabs defaultValue="overview" className="w-full">
          <TabsList className="rounded-xl">
            <TabsTrigger value="overview" className="rounded-lg">Overview</TabsTrigger>
            <TabsTrigger value="history" className="rounded-lg">Interview History</TabsTrigger>
            <TabsTrigger value="learning" className="rounded-lg">Learning Progress</TabsTrigger>
            <TabsTrigger value="achievements" className="rounded-lg">Achievements</TabsTrigger>
          </TabsList>

          {/* Overview */}
          <TabsContent value="overview" className="mt-4 space-y-4">
            <div className="grid gap-4 lg:grid-cols-2">
              <Card className="rounded-2xl p-6 shadow-[var(--shadow-soft)]">
                <h3 className="text-base font-semibold tracking-tight">Skill Proficiency</h3>
                <div className="mt-4 space-y-3.5">
                  {skillProgress.map((s) => (
                    <div key={s.skill}>
                      <div className="mb-1.5 flex items-center justify-between text-sm">
                        <span className="font-medium">{s.skill}</span>
                        <span className="tabular-nums text-muted-foreground">{s.value}%</span>
                      </div>
                      <Progress value={s.value} className="h-2" />
                    </div>
                  ))}
                </div>
              </Card>

              <Card className="rounded-2xl p-6 shadow-[var(--shadow-soft)]">
                <h3 className="text-base font-semibold tracking-tight">Activity</h3>
                <p className="text-xs text-muted-foreground">Last 12 weeks</p>
                <div className="mt-4 grid grid-cols-12 gap-1">
                  {heatmap.map((c) => (
                    <div
                      key={c.d}
                      className={cn(
                        "aspect-square rounded-sm",
                        c.v === 0 && "bg-muted",
                        c.v === 1 && "bg-primary/20",
                        c.v === 2 && "bg-primary/40",
                        c.v === 3 && "bg-primary/70",
                        c.v === 4 && "bg-primary",
                      )}
                      title={`Day ${c.d + 1}`}
                    />
                  ))}
                </div>
                <div className="mt-4 flex items-center gap-2 text-[11px] text-muted-foreground">
                  <span>Less</span>
                  {[0, 1, 2, 3, 4].map((v) => (
                    <div key={v} className={cn("h-3 w-3 rounded-sm",
                      v === 0 && "bg-muted", v === 1 && "bg-primary/20", v === 2 && "bg-primary/40",
                      v === 3 && "bg-primary/70", v === 4 && "bg-primary")} />
                  ))}
                  <span>More</span>
                </div>
              </Card>
            </div>
          </TabsContent>

          {/* History */}
          <TabsContent value="history" className="mt-4">
            <Card className="rounded-2xl p-6 shadow-[var(--shadow-soft)]">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-semibold tracking-tight">Interview History</h3>
                <div className="flex rounded-lg border p-0.5 text-xs">
                  {(["date", "score"] as const).map((k) => (
                    <button key={k} onClick={() => setSortBy(k)}
                      className={cn("rounded-md px-3 py-1 capitalize", sortBy === k ? "bg-accent text-accent-foreground" : "text-muted-foreground")}>
                      Sort: {k}
                    </button>
                  ))}
                </div>
              </div>
              <div className="mt-4 overflow-hidden rounded-xl border">
                <table className="w-full text-sm">
                  <thead className="bg-muted/40 text-xs uppercase tracking-wider text-muted-foreground">
                    <tr>
                      <th className="px-4 py-3 text-left font-medium">Role</th>
                      <th className="px-4 py-3 text-left font-medium">Type</th>
                      <th className="px-4 py-3 text-left font-medium">Date</th>
                      <th className="px-4 py-3 text-left font-medium">Score</th>
                      <th className="px-4 py-3 text-right font-medium">Report</th>
                    </tr>
                  </thead>
                  <tbody>
                    {sorted.map((r) => (
                      <tr key={r.id} className="border-t hover:bg-muted/30">
                        <td className="px-4 py-3 font-medium">{r.role}</td>
                        <td className="px-4 py-3 text-muted-foreground">{r.type}</td>
                        <td className="px-4 py-3 text-muted-foreground">{r.date}</td>
                        <td className="px-4 py-3">
                          <span className={cn("inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium tabular-nums", scoreColor(r.score))}>
                            {r.score}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <Button asChild variant="ghost" size="sm" className="rounded-lg text-xs">
                            <Link to="/interview/$id/evaluation" params={{ id: r.id }}>
                              View <ArrowRight className="ml-1 h-3 w-3" />
                            </Link>
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          </TabsContent>

          {/* Learning */}
          <TabsContent value="learning" className="mt-4">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {learningTopics.map((t) => (
                <Card key={t.id} className="rounded-2xl p-5 shadow-[var(--shadow-soft)]">
                  <div className="flex items-center justify-between">
                    <div className="text-sm font-semibold">{t.title}</div>
                    <div className="relative h-12 w-12">
                      <svg viewBox="0 0 36 36" className="-rotate-90">
                        <circle cx="18" cy="18" r="14" fill="none" stroke="var(--muted)" strokeWidth="3" />
                        <circle cx="18" cy="18" r="14" fill="none" stroke="var(--primary)" strokeWidth="3"
                          strokeDasharray={`${(t.progress / 100) * 88} 88`} strokeLinecap="round" />
                      </svg>
                      <div className="absolute inset-0 grid place-items-center text-[10px] font-semibold tabular-nums">{t.progress}%</div>
                    </div>
                  </div>
                  <div className="mt-2 text-xs text-muted-foreground">{t.difficulty} · {t.time}</div>
                  <Badge variant="outline" className="mt-3 rounded-full text-[10px]">
                    {t.progress === 100 ? "Completed" : t.progress === 0 ? "Not Started" : "In Progress"}
                  </Badge>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* Achievements */}
          <TabsContent value="achievements" className="mt-4">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {ACHIEVEMENTS.map((a) => (
                <Card key={a.id} className={cn(
                  "relative overflow-hidden rounded-2xl p-6 text-center shadow-[var(--shadow-soft)]",
                  !a.unlocked && "opacity-60",
                )}>
                  {a.unlocked && (
                    <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary to-transparent" />
                  )}
                  <div className={cn(
                    "mx-auto grid h-16 w-16 place-items-center rounded-2xl",
                    a.unlocked ? "gradient-primary text-primary-foreground shadow-[var(--shadow-glow)]" : "bg-muted text-muted-foreground",
                  )}>
                    {a.unlocked ? <a.icon className="h-6 w-6" /> : <Lock className="h-5 w-5" />}
                  </div>
                  <div className="mt-3 text-sm font-semibold">{a.name}</div>
                  <div className="mt-1 text-[11px] uppercase tracking-wider text-muted-foreground">
                    {a.unlocked ? "Unlocked" : "Locked"}
                  </div>
                </Card>
              ))}
            </div>

            <div className="mt-6">
              <h3 className="text-sm font-semibold">Certificates</h3>
              <div className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {[
                  { name: "React Fundamentals", unlocked: true },
                  { name: "SQL Practitioner", unlocked: false },
                  { name: "System Design", unlocked: false },
                ].map((c) => (
                  <Card key={c.name} className={cn(
                    "relative overflow-hidden rounded-2xl border p-5 shadow-[var(--shadow-soft)]",
                    !c.unlocked && "opacity-60",
                  )}>
                    <div className="text-[11px] uppercase tracking-wider text-muted-foreground">Certificate</div>
                    <div className="mt-1 text-base font-semibold">{c.name}</div>
                    <div className="mt-4 flex items-center justify-between">
                      {c.unlocked ? (
                        <>
                          <span className="inline-flex items-center gap-1 text-xs text-success"><CheckCircle2 className="h-3 w-3" /> Earned</span>
                          <Button variant="ghost" size="sm" className="rounded-lg text-xs">Download</Button>
                        </>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-xs text-muted-foreground"><Lock className="h-3 w-3" /> Locked</span>
                      )}
                    </div>
                  </Card>
                ))}
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </AppShell>
  );
}
