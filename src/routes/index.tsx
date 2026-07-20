import { createFileRoute, Link } from "@tanstack/react-router";
import {
  Trophy,
  Target,
  Clock,
  Flame,
  Sparkles,
  PlayCircle,
  ArrowRight,
  ChevronRight,
  Send,
} from "lucide-react";
import { motion } from "framer-motion";
import { AppShell } from "@/components/app-shell";
import { StatCard } from "@/components/stat-card";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  Area,
  AreaChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  CartesianGrid,
} from "recharts";
import { ScoreRing } from "@/components/score-ring";
import {
  candidate,
  weeklyProgress,
  skillProgress,
  recentInterviews,
  learningTopics,
} from "@/lib/mock-data";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/")({
  head: () => ({ meta: [{ title: "Dashboard — Prism AI" }] }),
  component: Dashboard,
});

function scoreColor(score: number) {
  if (score >= 85) return "bg-success/10 text-success border-success/20";
  if (score >= 70) return "bg-info/10 text-info border-info/20";
  if (score >= 55) return "bg-warning/10 text-warning-foreground border-warning/30";
  return "bg-destructive/10 text-destructive border-destructive/20";
}

function greeting() {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 18) return "Good afternoon";
  return "Good evening";
}

function Dashboard() {
  return (
    <AppShell>
      <div className="mx-auto max-w-7xl space-y-6 p-4 md:p-8">
        {/* Welcome header */}
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <div className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
              {greeting()}
            </div>
            <h1 className="mt-1 text-3xl font-semibold tracking-tight md:text-4xl">
              Welcome back, <span className="text-gradient-primary">{candidate.firstName}</span>
            </h1>
            <p className="mt-1.5 text-sm text-muted-foreground">
              You're on a {candidate.stats.streak}-day streak. Let's keep the momentum going.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button asChild variant="outline" className="rounded-xl">
              <Link to="/interview/new">Resume Interview</Link>
            </Button>
            <Button asChild className="rounded-xl gradient-primary text-primary-foreground shadow-[var(--shadow-glow)]">
              <Link to="/interview/new">
                <PlayCircle className="mr-2 h-4 w-4" />
                Start New Interview
              </Link>
            </Button>
          </div>
        </div>

        {/* Stat row */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard label="Total Interviews" value={candidate.stats.totalInterviews} delta={12} icon={Trophy} spark={[3,5,4,6,7,8,9]} />
          <StatCard label="Average Score" value={candidate.stats.avgScore} suffix="/100" delta={4} icon={Target} spark={[65,70,68,74,78,80,82]} />
          <StatCard label="Learning Hours" value={candidate.stats.learningHours} suffix="hrs" delta={18} icon={Clock} spark={[10,15,22,28,35,41,47]} />
          <StatCard label="Current Streak" value={candidate.stats.streak} suffix="days" delta={9} icon={Flame} spark={[1,3,5,7,9,10,12]} />
        </div>

        {/* Bento grid */}
        <div className="grid gap-4 lg:grid-cols-3">
          {/* Weekly Progress */}
          <Card className="lg:col-span-2 rounded-2xl p-6 shadow-[var(--shadow-soft)]">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-semibold tracking-tight">Weekly Performance</h3>
                <p className="text-xs text-muted-foreground">Interview scores across the last 7 days</p>
              </div>
              <div className="flex rounded-lg border p-0.5 text-xs">
                {["7D", "30D", "90D"].map((r, i) => (
                  <button key={r} className={cn("rounded-md px-2.5 py-1", i === 0 ? "bg-accent text-accent-foreground" : "text-muted-foreground")}>{r}</button>
                ))}
              </div>
            </div>
            <div className="mt-4 h-64">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={weeklyProgress} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                  <defs>
                    <linearGradient id="areaFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="var(--primary)" stopOpacity={0.35} />
                      <stop offset="100%" stopColor="var(--primary)" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                  <XAxis dataKey="day" stroke="var(--muted-foreground)" fontSize={11} tickLine={false} axisLine={false} />
                  <YAxis stroke="var(--muted-foreground)" fontSize={11} tickLine={false} axisLine={false} />
                  <Tooltip
                    contentStyle={{ background: "var(--popover)", border: "1px solid var(--border)", borderRadius: 12, fontSize: 12 }}
                  />
                  <Area type="monotone" dataKey="score" stroke="var(--primary)" strokeWidth={2.5} fill="url(#areaFill)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </Card>

          {/* Today's Goal */}
          <Card className="rounded-2xl p-6 shadow-[var(--shadow-soft)]">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-semibold tracking-tight">Today's Goal</h3>
              <Badge variant="secondary" className="rounded-full">Daily</Badge>
            </div>
            <div className="mt-4 flex justify-center">
              <ScoreRing value={66} size={150} label="Complete" />
            </div>
            <ul className="mt-4 space-y-2 text-sm">
              {[
                { t: "Complete 1 interview", d: true },
                { t: "Finish React Hooks lesson", d: true },
                { t: "Practice 5 SQL problems", d: false },
              ].map((it) => (
                <li key={it.t} className="flex items-center gap-3">
                  <div className={cn("grid h-5 w-5 place-items-center rounded-md border", it.d ? "border-success bg-success/10 text-success" : "border-border")}>
                    {it.d && <svg viewBox="0 0 20 20" className="h-3 w-3"><path d="M5 10l3 3 7-7" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" /></svg>}
                  </div>
                  <span className={cn(it.d && "text-muted-foreground line-through")}>{it.t}</span>
                </li>
              ))}
            </ul>
          </Card>

          {/* Skill Progress */}
          <Card className="lg:col-span-2 rounded-2xl p-6 shadow-[var(--shadow-soft)]">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-semibold tracking-tight">Skill Progress</h3>
                <p className="text-xs text-muted-foreground">Proficiency across your core skills</p>
              </div>
              <Link to="/profile" className="text-xs font-medium text-primary hover:underline">
                View all →
              </Link>
            </div>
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

          {/* AI Assistant */}
          <Card className="relative overflow-hidden rounded-2xl border p-6 shadow-[var(--shadow-soft)]">
            <div className="absolute inset-0 opacity-60">
              <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-primary/20 blur-3xl" />
              <div className="absolute -bottom-10 -left-10 h-40 w-40 rounded-full bg-primary-glow/20 blur-3xl" />
            </div>
            <div className="relative">
              <div className="flex items-center gap-2">
                <motion.div
                  animate={{ scale: [1, 1.1, 1] }}
                  transition={{ duration: 2, repeat: Infinity }}
                  className="grid h-9 w-9 place-items-center rounded-xl gradient-primary text-primary-foreground"
                >
                  <Sparkles className="h-4 w-4" />
                </motion.div>
                <h3 className="text-base font-semibold tracking-tight">AI Assistant</h3>
              </div>
              <p className="mt-3 text-sm text-muted-foreground">
                Ask about your weak areas, prep tips, or what to focus on next.
              </p>
              <div className="mt-4 flex items-center gap-2 rounded-xl border bg-background/60 p-1.5 pl-3">
                <input placeholder="Ask AI…" className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground" />
                <Button size="icon" className="h-8 w-8 rounded-lg gradient-primary text-primary-foreground">
                  <Send className="h-3.5 w-3.5" />
                </Button>
              </div>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {["What are my weak areas?", "Suggest next topic", "Interview tips"].map((s) => (
                  <button key={s} className="rounded-full border bg-background/60 px-2.5 py-1 text-[11px] text-muted-foreground hover:text-foreground">
                    {s}
                  </button>
                ))}
              </div>
            </div>
          </Card>
        </div>

        {/* Recent Interviews */}
        <Card className="rounded-2xl p-6 shadow-[var(--shadow-soft)]">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-semibold tracking-tight">Recent Interviews</h3>
              <p className="text-xs text-muted-foreground">Your last sessions and results</p>
            </div>
            <Button variant="ghost" size="sm" className="rounded-lg text-xs">
              View all <ChevronRight className="ml-1 h-3.5 w-3.5" />
            </Button>
          </div>
          <div className="mt-4 overflow-hidden rounded-xl border">
            <table className="w-full text-sm">
              <thead className="bg-muted/40 text-xs uppercase tracking-wider text-muted-foreground">
                <tr>
                  <th className="px-4 py-3 text-left font-medium">Role</th>
                  <th className="px-4 py-3 text-left font-medium">Type</th>
                  <th className="px-4 py-3 text-left font-medium">Date</th>
                  <th className="px-4 py-3 text-left font-medium">Score</th>
                  <th className="px-4 py-3 text-right font-medium">Action</th>
                </tr>
              </thead>
              <tbody>
                {recentInterviews.slice(0, 5).map((r) => (
                  <tr key={r.id} className="border-t transition-colors hover:bg-muted/30">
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
                          View Report <ArrowRight className="ml-1 h-3 w-3" />
                        </Link>
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        {/* Recommended Learning */}
        <div>
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="text-base font-semibold tracking-tight">Recommended for You</h3>
              <p className="text-xs text-muted-foreground">Based on your latest evaluation</p>
            </div>
            <Button asChild variant="ghost" size="sm" className="rounded-lg text-xs">
              <Link to="/learning">Explore all <ChevronRight className="ml-1 h-3.5 w-3.5" /></Link>
            </Button>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {learningTopics.slice(0, 4).map((t) => (
              <Link key={t.id} to="/learning/$topic" params={{ topic: t.id }}>
                <Card className="group h-full rounded-2xl p-5 shadow-[var(--shadow-soft)] transition-all hover:-translate-y-0.5 hover:shadow-[var(--shadow-lift)]">
                  <div className="mb-3 grid h-10 w-10 place-items-center rounded-xl bg-accent text-accent-foreground">
                    <Sparkles className="h-4 w-4" />
                  </div>
                  <div className="text-sm font-semibold">{t.title}</div>
                  <div className="mt-1 text-xs text-muted-foreground">{t.difficulty} · {t.time}</div>
                  <div className="mt-3">
                    <Progress value={t.progress} className="h-1.5" />
                  </div>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </AppShell>
  );
}
