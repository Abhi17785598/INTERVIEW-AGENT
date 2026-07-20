import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import {
  Download, Sparkles, TrendingUp, TrendingDown, ArrowRight, Quote, CheckCircle2, AlertCircle,
} from "lucide-react";
import {
  Radar, RadarChart, PolarGrid, PolarAngleAxis, ResponsiveContainer,
  Bar, BarChart, XAxis, YAxis, Tooltip, CartesianGrid, Cell,
} from "recharts";
import { AppShell } from "@/components/app-shell";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { ScoreRing } from "@/components/score-ring";
import { evaluation } from "@/lib/mock-data";

export const Route = createFileRoute("/interview/$id/evaluation")({
  head: () => ({ meta: [{ title: "Evaluation Report — Prism AI" }] }),
  component: Evaluation,
});

function Section({ children, delay = 0 }: { children: React.ReactNode; delay?: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-50px" }}
      transition={{ duration: 0.5, delay }}
    >
      {children}
    </motion.div>
  );
}

function Evaluation() {
  return (
    <AppShell>
      <div className="mx-auto max-w-6xl space-y-6 p-4 md:p-8">
        {/* Hero */}
        <Section>
          <Card className="relative overflow-hidden rounded-3xl border p-6 shadow-[var(--shadow-soft)] md:p-10">
            <div className="absolute -right-20 -top-20 h-72 w-72 rounded-full bg-primary/10 blur-3xl" />
            <div className="absolute -bottom-20 -left-20 h-72 w-72 rounded-full bg-primary-glow/10 blur-3xl" />
            <div className="relative flex flex-col items-center gap-8 md:flex-row md:items-center md:justify-between">
              <div className="max-w-xl">
                <Badge variant="secondary" className="rounded-full">Evaluation Complete</Badge>
                <h1 className="mt-3 text-3xl font-semibold tracking-tight md:text-4xl">
                  You scored <span className="text-gradient-primary">{evaluation.grade}</span>
                </h1>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground md:text-base">
                  {evaluation.summary}
                </p>
                <div className="mt-5 flex flex-wrap gap-2">
                  <Button className="rounded-xl gradient-primary text-primary-foreground shadow-[var(--shadow-glow)]">
                    <Sparkles className="mr-2 h-4 w-4" /> Start Recommended Learning
                  </Button>
                  <Button variant="outline" className="rounded-xl">
                    <Download className="mr-2 h-4 w-4" /> Download Report
                  </Button>
                </div>
              </div>
              <ScoreRing value={evaluation.overallScore} size={200} label="Overall" />
            </div>
          </Card>
        </Section>

        {/* Sub scores */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {evaluation.subScores.map((s, i) => (
            <Section key={s.label} delay={i * 0.05}>
              <Card className="rounded-2xl p-5 shadow-[var(--shadow-soft)]">
                <div className="text-xs font-medium uppercase tracking-wider text-muted-foreground">{s.label}</div>
                <div className="mt-2 flex items-baseline gap-1">
                  <div className="text-3xl font-semibold tabular-nums">{s.value}</div>
                  <span className="text-sm text-muted-foreground">/100</span>
                </div>
                <Progress value={s.value} className="mt-3 h-1.5" />
                <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
                  {s.value >= 80 ? "Excellent — a clear strength." : s.value >= 65 ? "Solid, with room to sharpen." : "Focus area — practice suggested."}
                </p>
              </Card>
            </Section>
          ))}
        </div>

        {/* Charts */}
        <div className="grid gap-4 lg:grid-cols-2">
          <Section>
            <Card className="rounded-2xl p-6 shadow-[var(--shadow-soft)]">
              <h3 className="text-base font-semibold tracking-tight">Skill Radar</h3>
              <p className="text-xs text-muted-foreground">Proficiency across evaluated dimensions</p>
              <div className="mt-4 h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart data={evaluation.radar} outerRadius="75%">
                    <PolarGrid stroke="var(--border)" />
                    <PolarAngleAxis dataKey="skill" tick={{ fill: "var(--muted-foreground)", fontSize: 11 }} />
                    <Radar dataKey="value" stroke="var(--primary)" fill="var(--primary)" fillOpacity={0.25} strokeWidth={2} />
                  </RadarChart>
                </ResponsiveContainer>
              </div>
            </Card>
          </Section>
          <Section delay={0.1}>
            <Card className="rounded-2xl p-6 shadow-[var(--shadow-soft)]">
              <h3 className="text-base font-semibold tracking-tight">Topic Breakdown</h3>
              <p className="text-xs text-muted-foreground">Per-topic performance</p>
              <div className="mt-4 h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={evaluation.topics} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                    <XAxis dataKey="topic" stroke="var(--muted-foreground)" fontSize={10} tickLine={false} axisLine={false} />
                    <YAxis stroke="var(--muted-foreground)" fontSize={11} tickLine={false} axisLine={false} />
                    <Tooltip contentStyle={{ background: "var(--popover)", border: "1px solid var(--border)", borderRadius: 12, fontSize: 12 }} />
                    <Bar dataKey="score" radius={[6, 6, 0, 0]}>
                      {evaluation.topics.map((t, i) => (
                        <Cell key={i} fill={t.score >= 70 ? "var(--primary)" : "var(--warning)"} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Card>
          </Section>
        </div>

        {/* Strengths / Weaknesses */}
        <div className="grid gap-4 md:grid-cols-2">
          <Section>
            <Card className="rounded-2xl p-6 shadow-[var(--shadow-soft)]">
              <div className="flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-success" />
                <h3 className="text-base font-semibold tracking-tight">Strengths</h3>
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                {evaluation.strengths.map((s) => (
                  <span key={s} className="inline-flex items-center gap-1.5 rounded-full border border-success/20 bg-success/10 px-3 py-1 text-xs font-medium text-success">
                    <CheckCircle2 className="h-3 w-3" /> {s}
                  </span>
                ))}
              </div>
            </Card>
          </Section>
          <Section delay={0.1}>
            <Card className="rounded-2xl p-6 shadow-[var(--shadow-soft)]">
              <div className="flex items-center gap-2">
                <TrendingDown className="h-4 w-4 text-warning-foreground" />
                <h3 className="text-base font-semibold tracking-tight">Weaknesses</h3>
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                {evaluation.weaknesses.map((w) => (
                  <span key={w} className="inline-flex items-center gap-1.5 rounded-full border border-warning/30 bg-warning/10 px-3 py-1 text-xs font-medium text-warning-foreground">
                    <AlertCircle className="h-3 w-3" /> {w}
                  </span>
                ))}
              </div>
            </Card>
          </Section>
        </div>

        {/* Feedback */}
        <Section>
          <Card className="rounded-2xl p-6 shadow-[var(--shadow-soft)] md:p-8">
            <h3 className="text-base font-semibold tracking-tight">AI Feedback</h3>
            <div className="mt-4 space-y-4">
              {evaluation.feedback.map((f, i) => (
                <div key={i} className="flex gap-3 rounded-xl border-l-2 border-primary/40 bg-muted/30 p-4">
                  <Quote className="h-4 w-4 shrink-0 text-primary" />
                  <p className="text-sm leading-relaxed text-foreground/90">{f}</p>
                </div>
              ))}
            </div>
          </Card>
        </Section>

        {/* Suggestions */}
        <Section>
          <Card className="rounded-2xl p-6 shadow-[var(--shadow-soft)]">
            <h3 className="text-base font-semibold tracking-tight">Improvement Suggestions</h3>
            <p className="text-xs text-muted-foreground">Curated based on your evaluation</p>
            <div className="mt-4 space-y-2">
              {evaluation.suggestions.map((s) => (
                <Link
                  key={s.text}
                  to="/learning/$topic"
                  params={{ topic: s.topic }}
                  className="group flex items-center justify-between rounded-xl border p-4 transition-all hover:border-primary/40 hover:bg-accent"
                >
                  <div className="flex items-center gap-3">
                    <div className="grid h-8 w-8 place-items-center rounded-lg gradient-primary text-primary-foreground">
                      <Sparkles className="h-3.5 w-3.5" />
                    </div>
                    <span className="text-sm font-medium">{s.text}</span>
                  </div>
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-primary">
                    Learn this <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                  </span>
                </Link>
              ))}
            </div>
          </Card>
        </Section>
      </div>
    </AppShell>
  );
}
