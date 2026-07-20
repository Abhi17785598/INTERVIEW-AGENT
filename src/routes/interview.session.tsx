import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, Send, Mic, LogOut, Save, ChevronRight } from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Textarea } from "@/components/ui/textarea";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { toast } from "sonner";
import { candidate } from "@/lib/mock-data";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/interview/session")({
  head: () => ({ meta: [{ title: "Interview Session — Prism AI" }, { name: "robots", content: "noindex" }] }),
  component: Session,
});

const AI_QUESTIONS = [
  "Welcome, Alex. Let's begin with fundamentals — could you walk me through how React's reconciliation algorithm decides when to re-render a component?",
  "Nice. Now, what's the practical difference between useMemo and useCallback, and when would you reach for each?",
  "Let's talk data. How would you design an index strategy for a table with 10M rows that's queried heavily by user_id and created_at?",
  "Suppose your app suddenly gets 10× traffic. Walk me through what you'd investigate first and why.",
  "Last one — tell me about a time you disagreed with a technical decision on your team. How did you handle it?",
];

type Msg = { role: "ai" | "user"; text: string };

function Session() {
  const navigate = useNavigate();
  const total = AI_QUESTIONS.length;
  const [qIdx, setQIdx] = useState(0);
  const [messages, setMessages] = useState<Msg[]>([{ role: "ai", text: AI_QUESTIONS[0] }]);
  const [input, setInput] = useState("");
  const [thinking, setThinking] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [liveScore] = useState(82);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const t = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, thinking]);

  const mm = String(Math.floor(seconds / 60)).padStart(2, "0");
  const ss = String(seconds % 60).padStart(2, "0");
  const progress = ((qIdx + 1) / total) * 100;

  const submit = () => {
    if (!input.trim()) return;
    setMessages((m) => [...m, { role: "user", text: input.trim() }]);
    setInput("");
    setThinking(true);
    setTimeout(() => {
      const nextIdx = qIdx + 1;
      if (nextIdx >= total) {
        setThinking(false);
        toast.success("Interview complete!", { description: "Preparing your evaluation…" });
        setTimeout(() => navigate({ to: "/interview/$id/evaluation", params: { id: "int-001" } }), 900);
        return;
      }
      setMessages((m) => [...m, { role: "ai", text: AI_QUESTIONS[nextIdx] }]);
      setQIdx(nextIdx);
      setThinking(false);
    }, 1400);
  };

  return (
    <AppShell focus>
      <div className="mx-auto flex h-[calc(100vh-4rem)] max-w-4xl flex-col p-4 md:p-6">
        {/* Status bar */}
        <div className="mb-4 rounded-2xl border bg-card p-4 shadow-[var(--shadow-soft)]">
          <div className="flex items-center justify-between gap-4">
            <div className="min-w-0">
              <div className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">Live Interview</div>
              <div className="mt-0.5 text-sm font-semibold">Question {qIdx + 1} of {total}</div>
            </div>
            <div className="flex items-center gap-3 text-sm">
              <div className="rounded-lg bg-muted px-3 py-1.5 tabular-nums">{mm}:{ss}</div>
              <div className="rounded-full bg-success/10 px-3 py-1 text-xs font-medium text-success">
                Live Score · {liveScore}
              </div>
            </div>
          </div>
          <Progress value={progress} className="mt-3 h-1.5" />
          <div className="mt-4 flex justify-end gap-2">
            <Button variant="ghost" size="sm" onClick={() => toast.success("Progress saved")} className="rounded-lg text-xs">
              <Save className="mr-1.5 h-3.5 w-3.5" /> Save Progress
            </Button>
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="ghost" size="sm" className="rounded-lg text-xs text-destructive hover:bg-destructive/10 hover:text-destructive">
                  <LogOut className="mr-1.5 h-3.5 w-3.5" /> Exit
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent className="rounded-2xl">
                <AlertDialogHeader>
                  <AlertDialogTitle>Exit interview?</AlertDialogTitle>
                  <AlertDialogDescription>Your progress will be saved, but the session will end.</AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel className="rounded-xl">Stay</AlertDialogCancel>
                  <AlertDialogAction onClick={() => navigate({ to: "/" })} className="rounded-xl bg-destructive text-destructive-foreground">
                    Exit anyway
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </div>

        {/* Conversation */}
        <div ref={scrollRef} className="flex-1 space-y-5 overflow-y-auto rounded-2xl border bg-card p-4 shadow-[var(--shadow-soft)] md:p-6">
          <AnimatePresence initial={false}>
            {messages.map((m, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25 }}
                className={cn("flex gap-3", m.role === "user" && "flex-row-reverse")}
              >
                <div className={cn(
                  "grid h-9 w-9 shrink-0 place-items-center rounded-full text-xs font-semibold",
                  m.role === "ai"
                    ? "gradient-primary text-primary-foreground shadow-[var(--shadow-glow)]"
                    : "bg-muted text-foreground",
                )}>
                  {m.role === "ai" ? <Sparkles className="h-4 w-4" /> : candidate.avatar}
                </div>
                <div className={cn(
                  "max-w-[75%] rounded-2xl px-4 py-3 text-sm leading-relaxed",
                  m.role === "ai" ? "bg-muted/50" : "bg-primary text-primary-foreground",
                )}>
                  {m.text}
                </div>
              </motion.div>
            ))}
            {thinking && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex gap-3"
              >
                <div className="grid h-9 w-9 shrink-0 place-items-center rounded-full gradient-primary text-primary-foreground">
                  <Sparkles className="h-4 w-4" />
                </div>
                <div className="rounded-2xl bg-muted/50 px-4 py-3.5">
                  <div className="flex gap-1">
                    {[0, 1, 2].map((i) => (
                      <motion.span
                        key={i}
                        animate={{ opacity: [0.3, 1, 0.3], y: [0, -3, 0] }}
                        transition={{ duration: 1.1, repeat: Infinity, delay: i * 0.15 }}
                        className="h-2 w-2 rounded-full bg-primary"
                      />
                    ))}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Composer */}
        <div className="mt-4 rounded-2xl border bg-card p-3 shadow-[var(--shadow-soft)]">
          <Textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) submit();
            }}
            placeholder="Type your answer… (⌘/Ctrl + Enter to submit)"
            rows={3}
            className="resize-none border-0 bg-transparent shadow-none focus-visible:ring-0"
          />
          <div className="mt-2 flex items-center justify-between">
            <div className="flex items-center gap-1">
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button variant="ghost" size="icon" className="rounded-lg">
                      <Mic className="h-4 w-4" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>Voice input coming soon</TooltipContent>
                </Tooltip>
              </TooltipProvider>
              <span className="text-[11px] text-muted-foreground">{input.length} chars</span>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="ghost" size="sm" onClick={submit} disabled={!input.trim()} className="rounded-lg text-xs">
                Skip <ChevronRight className="ml-1 h-3.5 w-3.5" />
              </Button>
              <Button onClick={submit} disabled={!input.trim() || thinking} className="rounded-lg gradient-primary text-primary-foreground">
                <Send className="mr-1.5 h-3.5 w-3.5" /> Submit
              </Button>
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
