import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Copy, Check, ArrowRight, BookOpen, Sparkles, CheckCircle2, AlertTriangle, Lightbulb } from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { learningTopics } from "@/lib/mock-data";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/learning/$topic")({
  head: ({ params }) => ({
    meta: [
      { title: `${humanize(params.topic)} — Learning Hub` },
      { name: "description", content: `Learn ${humanize(params.topic)} with AI explanations, examples, and a mini quiz.` },
    ],
  }),
  component: TopicDetail,
});

function humanize(s: string) {
  return s.split("-").map((w) => w[0].toUpperCase() + w.slice(1)).join(" ");
}

const SECTIONS = [
  { id: "explanation", label: "AI Explanation" },
  { id: "diagram", label: "Visual Diagram" },
  { id: "examples", label: "Examples" },
  { id: "best-practices", label: "Best Practices" },
  { id: "interview-tips", label: "Interview Tips" },
  { id: "mistakes", label: "Common Mistakes" },
  { id: "scenarios", label: "Real-world Scenarios" },
  { id: "code", label: "Code Examples" },
  { id: "practice", label: "Practice Questions" },
  { id: "quiz", label: "Mini Quiz" },
];

const QUIZ = [
  {
    q: "Which hook is best for memoizing an expensive computed value?",
    options: ["useState", "useMemo", "useCallback", "useEffect"],
    correct: 1,
  },
  {
    q: "What triggers a component re-render?",
    options: ["Any parent render", "State or props change (with default behavior)", "Only prop change", "Only state change"],
    correct: 1,
  },
  {
    q: "When should you use useCallback?",
    options: ["Always for every function", "When passing callbacks to memoized children", "Only in class components", "Never"],
    correct: 1,
  },
];

function TopicDetail() {
  const { topic } = Route.useParams();
  const t = learningTopics.find((x) => x.id === topic) ?? learningTopics[0];
  const title = t?.title ?? humanize(topic);
  const [active, setActive] = useState("explanation");
  const [progress, setProgress] = useState(0);
  const [copied, setCopied] = useState(false);
  const [completed, setCompleted] = useState(false);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      const h = document.documentElement;
      const scrolled = (h.scrollTop / (h.scrollHeight - h.clientHeight)) * 100;
      setProgress(scrolled);
      for (const s of SECTIONS) {
        const el = document.getElementById(s.id);
        if (el && el.getBoundingClientRect().top < 120) setActive(s.id);
      }
    };
    window.addEventListener("scroll", onScroll);
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const copyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const codeSample = `import { useMemo } from "react";

function ProductList({ products, filter }) {
  const filtered = useMemo(
    () => products.filter(p => p.name.includes(filter)),
    [products, filter]
  );
  return filtered.map(p => <Product key={p.id} {...p} />);
}`;

  const correctCount = Object.entries(answers).filter(
    ([i, a]) => QUIZ[Number(i)]?.correct === a,
  ).length;

  return (
    <AppShell>
      {/* Reading progress bar */}
      <div className="sticky top-16 z-20 h-0.5 bg-transparent">
        <div className="h-full gradient-primary transition-all" style={{ width: `${progress}%` }} />
      </div>

      <div className="mx-auto max-w-6xl p-4 md:p-8">
        <div className="mb-6">
          <Link to="/learning" className="text-xs font-medium text-muted-foreground hover:text-foreground">
            ← Learning Hub
          </Link>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <Badge variant="outline" className="rounded-full">{t?.difficulty ?? "Intermediate"}</Badge>
            <Badge variant="outline" className="rounded-full">{t?.time ?? "45 min"}</Badge>
          </div>
          <h1 className="mt-3 text-3xl font-semibold tracking-tight md:text-4xl">{title}</h1>
          <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
            A concise, AI-curated guide covering fundamentals, patterns, and interview-ready insights.
          </p>
        </div>

        <div className="grid gap-8 lg:grid-cols-[1fr_240px]">
          <article className="prose prose-neutral max-w-none space-y-10 dark:prose-invert">
            <Section id="explanation" title="AI Explanation" icon={Sparkles}>
              <p className="text-[15px] leading-relaxed text-foreground/90">
                {title} is a core concept every developer at this level should master. It lets you express intent
                declaratively, keeping components predictable and easy to reason about. The key mental model:
                describe <em>what</em> should be true given some inputs, and let the framework figure out how to get there.
              </p>
              <p className="text-[15px] leading-relaxed text-foreground/90">
                In practice, this pattern shows up whenever you need to derive values, cache computations, or coordinate
                effects across renders. Getting this right pays off in performance, correctness, and clarity.
              </p>
            </Section>

            <Section id="diagram" title="Visual Diagram" icon={BookOpen}>
              <div className="grid place-items-center rounded-2xl border bg-muted/30 p-8">
                <svg viewBox="0 0 400 180" className="w-full max-w-xl">
                  <defs>
                    <linearGradient id="g" x1="0" x2="1"><stop offset="0" stopColor="var(--primary)" /><stop offset="1" stopColor="var(--primary-glow)" /></linearGradient>
                  </defs>
                  {[
                    { x: 20, l: "Input" }, { x: 160, l: "Compute" }, { x: 300, l: "Cached" },
                  ].map((n, i) => (
                    <g key={i}>
                      <rect x={n.x} y="60" width="80" height="60" rx="12" fill="url(#g)" opacity={0.9} />
                      <text x={n.x + 40} y="95" textAnchor="middle" fill="white" fontSize="13" fontWeight="600">{n.l}</text>
                      {i < 2 && <path d={`M${n.x + 90} 90 L${n.x + 150} 90`} stroke="var(--muted-foreground)" strokeWidth="1.5" markerEnd="url(#arr)" />}
                    </g>
                  ))}
                  <defs>
                    <marker id="arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                      <path d="M0,0 L10,5 L0,10 z" fill="var(--muted-foreground)" />
                    </marker>
                  </defs>
                </svg>
              </div>
            </Section>

            <Section id="examples" title="Examples" icon={Lightbulb}>
              <ul className="space-y-3 text-[15px]">
                <li className="rounded-xl border-l-2 border-primary bg-muted/30 p-4">Deriving a filtered list from search input — memoize to avoid recomputation on every keystroke.</li>
                <li className="rounded-xl border-l-2 border-primary bg-muted/30 p-4">Passing stable callbacks to a virtualized list to prevent hundreds of children from re-rendering.</li>
                <li className="rounded-xl border-l-2 border-primary bg-muted/30 p-4">Composing derived state cleanly instead of syncing it in useEffect.</li>
              </ul>
            </Section>

            <Section id="best-practices" title="Best Practices" icon={CheckCircle2}>
              <ul className="space-y-2 text-[15px]">
                {["Prefer derived values over synced state","Keep dependency arrays honest","Measure before you memoize","Extract logic into custom hooks"].map((p) => (
                  <li key={p} className="flex gap-2"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-success" /> {p}</li>
                ))}
              </ul>
            </Section>

            <Section id="interview-tips" title="Interview Tips" icon={Sparkles}>
              <div className="rounded-2xl border bg-gradient-to-br from-primary/5 to-transparent p-5">
                <p className="text-[15px]">Be explicit about tradeoffs. Interviewers love hearing <em>"I'd only do this if profiling showed a real cost, because memoization has its own overhead."</em></p>
              </div>
            </Section>

            <Section id="mistakes" title="Common Mistakes" icon={AlertTriangle}>
              <ul className="space-y-2 text-[15px]">
                {["Memoizing everything by default","Leaving stale closures in dependency arrays","Confusing referential equality with deep equality","Using useEffect for what belongs in an event handler"].map((p) => (
                  <li key={p} className="flex gap-2"><AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-warning-foreground" /> {p}</li>
                ))}
              </ul>
            </Section>

            <Section id="scenarios" title="Real-world Scenarios" icon={BookOpen}>
              <p className="text-[15px]">A data-heavy dashboard renders 10k rows and freezes on filter changes. The fix isn't more hooks — it's virtualizing rows and memoizing derived slices. This is the difference between a junior and a senior answer.</p>
            </Section>

            <Section id="code" title="Code Example" icon={BookOpen}>
              <div className="relative overflow-hidden rounded-xl border bg-[oklch(0.15_0.02_265)] text-[oklch(0.95_0.01_260)]">
                <div className="flex items-center justify-between border-b border-white/10 px-4 py-2 text-xs text-white/60">
                  <span>ProductList.tsx</span>
                  <button onClick={() => copyCode(codeSample)} className="inline-flex items-center gap-1 hover:text-white">
                    {copied ? <><Check className="h-3 w-3" /> Copied</> : <><Copy className="h-3 w-3" /> Copy</>}
                  </button>
                </div>
                <pre className="overflow-x-auto p-4 text-[13px] leading-relaxed"><code>{codeSample}</code></pre>
              </div>
            </Section>

            <Section id="practice" title="Practice Questions" icon={Lightbulb}>
              <ol className="list-inside list-decimal space-y-2 text-[15px]">
                <li>Explain when memoization <em>hurts</em> performance.</li>
                <li>Refactor a component that syncs derived state in useEffect.</li>
                <li>Design a virtualized list without a library.</li>
              </ol>
            </Section>

            <Section id="quiz" title="Mini Quiz" icon={Sparkles}>
              <div className="space-y-4">
                {QUIZ.map((quiz, qi) => (
                  <Card key={qi} className="rounded-2xl p-5">
                    <div className="text-sm font-semibold">{qi + 1}. {quiz.q}</div>
                    <div className="mt-3 space-y-2">
                      {quiz.options.map((opt, oi) => {
                        const sel = answers[qi] === oi;
                        const correct = submitted && oi === quiz.correct;
                        const wrong = submitted && sel && oi !== quiz.correct;
                        return (
                          <button
                            key={oi}
                            onClick={() => !submitted && setAnswers((a) => ({ ...a, [qi]: oi }))}
                            className={cn(
                              "flex w-full items-center gap-2 rounded-xl border p-3 text-left text-sm transition-colors",
                              sel && !submitted && "border-primary bg-primary/5",
                              correct && "border-success bg-success/10 text-success",
                              wrong && "border-destructive bg-destructive/10 text-destructive",
                              !sel && !submitted && "hover:bg-accent",
                            )}
                          >
                            <span className={cn("grid h-5 w-5 place-items-center rounded-full border text-[10px] font-semibold",
                              sel ? "border-current" : "border-muted-foreground/30 text-muted-foreground",
                            )}>{String.fromCharCode(65 + oi)}</span>
                            {opt}
                          </button>
                        );
                      })}
                    </div>
                  </Card>
                ))}
                {!submitted ? (
                  <Button
                    onClick={() => setSubmitted(true)}
                    disabled={Object.keys(answers).length !== QUIZ.length}
                    className="rounded-xl gradient-primary text-primary-foreground"
                  >
                    Submit answers
                  </Button>
                ) : (
                  <div className="rounded-2xl border bg-success/5 p-5 text-center">
                    <div className="text-3xl font-semibold">{correctCount} / {QUIZ.length}</div>
                    <div className="mt-1 text-sm text-muted-foreground">Nice work — {correctCount === QUIZ.length ? "perfect!" : "review the misses above."}</div>
                    <Button variant="ghost" size="sm" onClick={() => { setAnswers({}); setSubmitted(false); }} className="mt-2 rounded-lg">Retry</Button>
                  </div>
                )}
              </div>
            </Section>

            {/* Related & Next */}
            <div>
              <div className="mb-3 text-sm font-semibold">Related Topics</div>
              <div className="flex flex-wrap gap-2">
                {learningTopics.filter((x) => x.id !== t?.id).slice(0, 5).map((r) => (
                  <Link key={r.id} to="/learning/$topic" params={{ topic: r.id }}
                    className="rounded-full border px-3 py-1.5 text-xs font-medium hover:bg-accent">
                    {r.title}
                  </Link>
                ))}
              </div>
            </div>

            <Card className="rounded-2xl border-primary/30 bg-gradient-to-br from-primary/5 to-transparent p-6">
              <div className="text-xs font-medium uppercase tracking-wider text-primary">Next Recommended</div>
              <div className="mt-2 flex items-center justify-between">
                <div>
                  <div className="text-lg font-semibold">System Design Fundamentals</div>
                  <div className="text-xs text-muted-foreground">Advanced · 2h</div>
                </div>
                <Button asChild className="rounded-xl gradient-primary text-primary-foreground">
                  <Link to="/learning/$topic" params={{ topic: "system-design" }}>
                    Continue <ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                </Button>
              </div>
            </Card>

            <div className="flex justify-center">
              <Button
                onClick={() => {
                  setCompleted(true);
                  toast.success("Marked as complete!", { description: "Nice work, added to your progress." });
                }}
                disabled={completed}
                className={cn("rounded-xl", completed ? "bg-success text-success-foreground" : "gradient-primary text-primary-foreground")}
              >
                {completed ? <><Check className="mr-2 h-4 w-4" /> Completed</> : "Mark as Complete"}
              </Button>
            </div>
          </article>

          {/* TOC */}
          <aside className="hidden lg:block">
            <div className="sticky top-24 rounded-2xl border bg-card p-4 shadow-[var(--shadow-soft)]">
              <div className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">On this page</div>
              <ul className="space-y-1 text-sm">
                {SECTIONS.map((s) => (
                  <li key={s.id}>
                    <a
                      href={`#${s.id}`}
                      className={cn(
                        "block rounded-lg px-2.5 py-1.5 transition-colors",
                        active === s.id ? "bg-accent font-medium text-accent-foreground" : "text-muted-foreground hover:text-foreground",
                      )}
                    >
                      {s.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </aside>
        </div>
      </div>
    </AppShell>
  );
}

function Section({ id, title, icon: Icon, children }: { id: string; title: string; icon: any; children: React.ReactNode }) {
  return (
    <motion.section
      id={id}
      initial={{ opacity: 0, y: 10 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-100px" }}
      transition={{ duration: 0.4 }}
      className="scroll-mt-24"
    >
      <div className="mb-3 flex items-center gap-2">
        <div className="grid h-8 w-8 place-items-center rounded-lg bg-accent text-accent-foreground">
          <Icon className="h-4 w-4" />
        </div>
        <h2 className="text-xl font-semibold tracking-tight">{title}</h2>
      </div>
      <div>{children}</div>
    </motion.section>
  );
}
