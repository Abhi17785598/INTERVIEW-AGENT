import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Layout, Server, Atom, Hexagon, Boxes, Coffee, Braces, Layers,
  BarChart3, GitBranch, Sparkles, Check, ArrowLeft, ArrowRight,
  Clock, HelpCircle, Search,
} from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { jobRoles } from "@/lib/mock-data";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/interview/new")({
  head: () => ({ meta: [{ title: "Start Interview — Prism AI" }] }),
  component: NewInterview,
});

const ICONS: Record<string, any> = { Layout, Server, Atom, Hexagon, Boxes, Coffee, Braces, Layers, BarChart3, GitBranch, Sparkles };

const STEPS = [
  { id: 0, label: "Job Role" },
  { id: 1, label: "Experience" },
  { id: 2, label: "Difficulty" },
  { id: 3, label: "Type" },
  { id: 4, label: "Review" },
];

function NewInterview() {
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [role, setRole] = useState<string | null>(null);
  const [exp, setExp] = useState<string | null>(null);
  const [diff, setDiff] = useState<string | null>(null);
  const [type, setType] = useState<string | null>(null);
  const [query, setQuery] = useState("");

  const canContinue = [role, exp, diff, type][step] || step === 4;

  const filteredRoles = useMemo(
    () => jobRoles.filter((r) => r.label.toLowerCase().includes(query.toLowerCase())),
    [query],
  );

  const estimate = useMemo(() => {
    const base = diff === "hard" ? 12 : diff === "medium" ? 10 : 8;
    const mult = type === "mixed" ? 1.2 : 1;
    const questions = Math.round(base * mult);
    return { questions, minutes: questions * 3 };
  }, [diff, type]);

  const roleLabel = jobRoles.find((r) => r.id === role)?.label;

  return (
    <AppShell>
      <div className="mx-auto max-w-4xl p-4 md:p-8">
        {/* Stepper */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            {STEPS.map((s, i) => (
              <div key={s.id} className="flex flex-1 items-center">
                <div className={cn(
                  "grid h-8 w-8 shrink-0 place-items-center rounded-full border text-xs font-semibold transition-all",
                  i < step && "border-primary bg-primary text-primary-foreground",
                  i === step && "border-primary bg-primary/10 text-primary ring-4 ring-primary/10",
                  i > step && "border-border bg-background text-muted-foreground",
                )}>
                  {i < step ? <Check className="h-3.5 w-3.5" /> : i + 1}
                </div>
                {i < STEPS.length - 1 && (
                  <div className={cn("mx-2 h-0.5 flex-1 rounded", i < step ? "bg-primary" : "bg-border")} />
                )}
              </div>
            ))}
          </div>
          <div className="mt-3 flex justify-between text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
            {STEPS.map((s) => <span key={s.id}>{s.label}</span>)}
          </div>
        </div>

        <Card className="rounded-2xl border p-6 shadow-[var(--shadow-soft)] md:p-8">
          <AnimatePresence mode="wait">
            <motion.div
              key={step}
              initial={{ opacity: 0, x: 12 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -12 }}
              transition={{ duration: 0.2 }}
            >
              {step === 0 && (
                <div>
                  <h2 className="text-2xl font-semibold tracking-tight">Choose your job role</h2>
                  <p className="mt-1 text-sm text-muted-foreground">We'll tailor the questions to this role.</p>
                  <div className="relative mt-5">
                    <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search roles…" className="rounded-xl pl-9" />
                  </div>
                  <div className="mt-5 grid gap-3 sm:grid-cols-2 md:grid-cols-3">
                    {filteredRoles.map((r) => {
                      const Icon = ICONS[r.icon] ?? Sparkles;
                      const active = role === r.id;
                      return (
                        <button
                          key={r.id}
                          onClick={() => setRole(r.id)}
                          className={cn(
                            "group relative flex items-center gap-3 rounded-xl border p-4 text-left transition-all",
                            active ? "border-primary bg-primary/5 ring-2 ring-primary/20" : "hover:border-primary/40 hover:bg-accent",
                          )}
                        >
                          <div className={cn("grid h-10 w-10 place-items-center rounded-lg", active ? "gradient-primary text-primary-foreground" : "bg-accent text-accent-foreground")}>
                            <Icon className="h-4 w-4" />
                          </div>
                          <div className="min-w-0 text-sm font-medium">{r.label}</div>
                          {active && <Check className="ml-auto h-4 w-4 text-primary" />}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {step === 1 && (
                <SegmentedStep
                  title="What's your experience level?"
                  subtitle="This calibrates question depth."
                  value={exp}
                  onChange={setExp}
                  options={[
                    { id: "fresher", label: "Fresher", desc: "Just starting out" },
                    { id: "1-2", label: "1–2 Years", desc: "Building foundations" },
                    { id: "3-5", label: "3–5 Years", desc: "Solid practitioner" },
                    { id: "5+", label: "5+ Years", desc: "Senior expertise" },
                  ]}
                />
              )}

              {step === 2 && (
                <SegmentedStep
                  title="Pick a difficulty"
                  subtitle="You can always retry with a different level."
                  value={diff}
                  onChange={setDiff}
                  options={[
                    { id: "easy", label: "Easy", desc: "Fundamentals & warm-ups" },
                    { id: "medium", label: "Medium", desc: "Applied problem solving" },
                    { id: "hard", label: "Hard", desc: "Deep expertise & edge cases" },
                  ]}
                />
              )}

              {step === 3 && (
                <SegmentedStep
                  title="Interview type"
                  subtitle="What should we focus on?"
                  value={type}
                  onChange={setType}
                  options={[
                    { id: "technical", label: "Technical", desc: "Code, systems & concepts" },
                    { id: "hr", label: "HR", desc: "Fit, motivation, background" },
                    { id: "behavioral", label: "Behavioral", desc: "STAR-style scenarios" },
                    { id: "mixed", label: "Mixed", desc: "A realistic blend" },
                  ]}
                />
              )}

              {step === 4 && (
                <div>
                  <h2 className="text-2xl font-semibold tracking-tight">Review & start</h2>
                  <p className="mt-1 text-sm text-muted-foreground">Confirm your setup — you can jump back to edit anything.</p>
                  <div className="mt-6 grid gap-3 md:grid-cols-2">
                    {[
                      { label: "Role", value: roleLabel, s: 0 },
                      { label: "Experience", value: exp, s: 1 },
                      { label: "Difficulty", value: diff, s: 2 },
                      { label: "Type", value: type, s: 3 },
                    ].map((it) => (
                      <div key={it.label} className="flex items-center justify-between rounded-xl border bg-muted/30 px-4 py-3">
                        <div>
                          <div className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">{it.label}</div>
                          <div className="text-sm font-medium capitalize">{it.value ?? "—"}</div>
                        </div>
                        <Button variant="ghost" size="sm" onClick={() => setStep(it.s)} className="text-xs">Edit</Button>
                      </div>
                    ))}
                  </div>
                  <div className="mt-5 grid gap-3 md:grid-cols-2">
                    <div className="flex items-center gap-3 rounded-xl border bg-accent/40 p-4">
                      <Clock className="h-5 w-5 text-primary" />
                      <div>
                        <div className="text-xs text-muted-foreground">Estimated duration</div>
                        <div className="text-lg font-semibold tabular-nums">~{estimate.minutes} min</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 rounded-xl border bg-accent/40 p-4">
                      <HelpCircle className="h-5 w-5 text-primary" />
                      <div>
                        <div className="text-xs text-muted-foreground">Estimated questions</div>
                        <div className="text-lg font-semibold tabular-nums">{estimate.questions}</div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </Card>

        {/* Sticky footer */}
        <div className="sticky bottom-0 mt-6 flex justify-between rounded-2xl border bg-background/80 p-3 backdrop-blur">
          <Button
            variant="ghost"
            onClick={() => setStep((s) => Math.max(0, s - 1))}
            disabled={step === 0}
            className="rounded-xl"
          >
            <ArrowLeft className="mr-2 h-4 w-4" /> Back
          </Button>
          {step < 4 ? (
            <Button
              onClick={() => setStep((s) => Math.min(4, s + 1))}
              disabled={!canContinue}
              className="rounded-xl gradient-primary text-primary-foreground"
            >
              Continue <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          ) : (
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button className="rounded-xl gradient-primary text-primary-foreground shadow-[var(--shadow-glow)]">
                  Begin Interview <Sparkles className="ml-2 h-4 w-4" />
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent className="rounded-2xl">
                <AlertDialogHeader>
                  <AlertDialogTitle>Ready to start?</AlertDialogTitle>
                  <AlertDialogDescription>
                    Your session will begin immediately. Find a quiet space — the timer starts as soon as you continue.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel className="rounded-xl">Not yet</AlertDialogCancel>
                  <AlertDialogAction onClick={() => navigate({ to: "/interview/session" })} className="rounded-xl gradient-primary text-primary-foreground">
                    Begin now
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          )}
        </div>
      </div>
    </AppShell>
  );
}

function SegmentedStep({
  title, subtitle, value, onChange, options,
}: {
  title: string; subtitle: string; value: string | null;
  onChange: (v: string) => void;
  options: { id: string; label: string; desc: string }[];
}) {
  return (
    <div>
      <h2 className="text-2xl font-semibold tracking-tight">{title}</h2>
      <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p>
      <div className={cn("mt-5 grid gap-3", options.length > 3 ? "sm:grid-cols-2" : "sm:grid-cols-3")}>
        {options.map((o) => {
          const active = value === o.id;
          return (
            <button
              key={o.id}
              onClick={() => onChange(o.id)}
              className={cn(
                "rounded-xl border p-4 text-left transition-all",
                active ? "border-primary bg-primary/5 ring-2 ring-primary/20" : "hover:border-primary/40 hover:bg-accent",
              )}
            >
              <div className="flex items-center justify-between">
                <div className="text-sm font-semibold">{o.label}</div>
                {active && <Check className="h-4 w-4 text-primary" />}
              </div>
              <div className="mt-1 text-xs text-muted-foreground">{o.desc}</div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
