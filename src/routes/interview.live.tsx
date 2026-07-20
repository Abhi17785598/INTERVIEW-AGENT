import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Video, VideoOff, Mic, MicOff, MonitorUp, PhoneOff, Wifi, Circle,
  Sparkles, Camera, Pause, Play, Download, GraduationCap,
} from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { ScoreRing } from "@/components/score-ring";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import {
  Radar, RadarChart, PolarGrid, PolarAngleAxis, ResponsiveContainer,
  Line as RLine, LineChart, XAxis, YAxis, Tooltip as RTooltip, CartesianGrid,
} from "recharts";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { candidate, evaluation, weeklyProgress } from "@/lib/mock-data";

export const Route = createFileRoute("/interview/live")({
  head: () => ({ meta: [{ title: "Live Video Interview — Prism AI" }, { name: "robots", content: "noindex" }] }),
  component: LiveInterview,
});

type Question = {
  n: number;
  text: string;
  difficulty: "Easy" | "Medium" | "Hard";
  category: string;
  timeSec: number;
  skill: string;
};

const QUESTIONS: Question[] = [
  { n: 1, text: "Walk me through how React's reconciliation algorithm decides when to re-render a component.", difficulty: "Medium", category: "React", timeSec: 180, skill: "React" },
  { n: 2, text: "Explain the practical difference between useMemo and useCallback with an example.", difficulty: "Medium", category: "React", timeSec: 150, skill: "React Hooks" },
  { n: 3, text: "Design an index strategy for a 10M-row table queried by user_id and created_at.", difficulty: "Hard", category: "Databases", timeSec: 240, skill: "SQL" },
  { n: 4, text: "Your app gets 10× traffic overnight. What do you investigate first, and why?", difficulty: "Hard", category: "System Design", timeSec: 300, skill: "System Design" },
  { n: 5, text: "Tell me about a time you disagreed with a technical decision. How did you handle it?", difficulty: "Easy", category: "Behavioral", timeSec: 180, skill: "Communication" },
];

type Line = { ts: string; role: "ai" | "user"; text: string };

const SEED_LINES: Line[] = [
  { ts: "00:04", role: "ai", text: "Hi Alex, thanks for joining. I'll ask five questions across technical and behavioral areas." },
  { ts: "00:12", role: "ai", text: QUESTIONS[0].text },
  { ts: "00:38", role: "user", text: "React uses a virtual DOM and a diffing algorithm keyed by component identity to compute the minimum set of DOM updates." },
  { ts: "01:02", role: "ai", text: "Good. Could you elaborate on how keys influence list reconciliation?" },
];

function fmt(sec: number) {
  const m = String(Math.floor(sec / 60)).padStart(2, "0");
  const s = String(sec % 60).padStart(2, "0");
  return `${m}:${s}`;
}

function LiveInterview() {
  const navigate = useNavigate();
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const transcriptRef = useRef<HTMLDivElement>(null);

  const [permission, setPermission] = useState<"idle" | "granted" | "denied">("idle");
  const [camOn, setCamOn] = useState(true);
  const [micOn, setMicOn] = useState(true);
  const [seconds, setSeconds] = useState(0);
  const [qIdx, setQIdx] = useState(0);
  const [aiState, setAiState] = useState<"thinking" | "speaking" | "listening">("speaking");
  const [candidateSpeaking, setCandidateSpeaking] = useState(false);
  const [lines, setLines] = useState<Line[]>(SEED_LINES);
  const [autoscroll, setAutoscroll] = useState(true);
  const [complete, setComplete] = useState(false);

  const q = QUESTIONS[qIdx];
  const progress = ((qIdx + (complete ? 1 : 0)) / QUESTIONS.length) * 100;

  // Timer
  useEffect(() => {
    if (complete) return;
    const t = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [complete]);

  // Simulated AI/candidate speech states
  useEffect(() => {
    if (complete) return;
    const cycle = setInterval(() => {
      setAiState((s) => (s === "speaking" ? "listening" : s === "listening" ? "thinking" : "speaking"));
      setCandidateSpeaking((c) => !c);
    }, 3500);
    return () => clearInterval(cycle);
  }, [complete]);

  // Autoscroll transcript
  useEffect(() => {
    if (!autoscroll) return;
    transcriptRef.current?.scrollTo({ top: transcriptRef.current.scrollHeight, behavior: "smooth" });
  }, [lines, autoscroll]);

  const requestCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
      streamRef.current = stream;
      if (videoRef.current) videoRef.current.srcObject = stream;
      setPermission("granted");
    } catch {
      setPermission("denied");
      toast.error("Camera access denied", { description: "You can still continue in audio-only mode." });
    }
  };

  useEffect(() => {
    return () => {
      streamRef.current?.getTracks().forEach((t) => t.stop());
    };
  }, []);

  const toggleCam = () => {
    const on = !camOn;
    setCamOn(on);
    streamRef.current?.getVideoTracks().forEach((t) => (t.enabled = on));
  };
  const toggleMic = () => {
    const on = !micOn;
    setMicOn(on);
    streamRef.current?.getAudioTracks().forEach((t) => (t.enabled = on));
  };

  const nextQuestion = () => {
    if (qIdx >= QUESTIONS.length - 1) {
      setComplete(true);
      toast.success("Interview complete", { description: "Generating your report…" });
      return;
    }
    const next = qIdx + 1;
    setLines((l) => [
      ...l,
      { ts: fmt(seconds), role: "user", text: "That's my take — happy to expand." },
      { ts: fmt(seconds + 2), role: "ai", text: QUESTIONS[next].text },
    ]);
    setQIdx(next);
  };

  const endInterview = () => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    navigate({ to: "/" });
  };

  if (complete) {
    return <CompleteDashboard onExit={() => navigate({ to: "/" })} />;
  }

  return (
    <AppShell focus>
      <div className="mx-auto max-w-[1400px] space-y-4 p-3 md:p-6">
        {/* Top status bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border bg-card/60 px-4 py-3 shadow-[var(--shadow-soft)] backdrop-blur">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex items-center gap-2 rounded-full bg-destructive/10 px-3 py-1 text-xs font-medium text-destructive">
              <motion.span
                animate={{ opacity: [1, 0.3, 1] }}
                transition={{ duration: 1.4, repeat: Infinity }}
                className="inline-block h-2 w-2 rounded-full bg-destructive"
              />
              REC
            </div>
            <div className="hidden text-xs text-muted-foreground sm:block">
              Session <span className="font-medium text-foreground">#INT-2049</span> · Senior Full Stack Interview
            </div>
          </div>
          <div className="flex items-center gap-2">
            <div className="rounded-lg bg-muted px-3 py-1.5 text-sm tabular-nums">{fmt(seconds)}</div>
            <div className="flex items-center gap-1.5 rounded-lg bg-muted px-3 py-1.5 text-xs">
              <Wifi className="h-3.5 w-3.5 text-success" />
              <span className="hidden sm:inline">Excellent</span>
              <div className="flex items-end gap-0.5">
                {[3, 5, 7, 9].map((h, i) => (
                  <div key={i} className="w-0.5 bg-success" style={{ height: h }} />
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Main grid */}
        <div className="grid gap-4 lg:grid-cols-[1fr_1fr_320px]">
          {/* LEFT — Candidate */}
          <Card className="relative overflow-hidden rounded-3xl border-0 bg-neutral-900 p-0 shadow-[var(--shadow-lift)] aspect-video lg:aspect-auto lg:min-h-[420px]">
            {permission === "granted" ? (
              <>
                <video
                  ref={videoRef}
                  autoPlay
                  muted
                  playsInline
                  className={cn("h-full w-full object-cover", !camOn && "opacity-0")}
                />
                {!camOn && (
                  <div className="absolute inset-0 grid place-items-center bg-neutral-900 text-white/60">
                    <div className="text-center">
                      <div className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-white/5 text-3xl font-semibold">
                        {candidate.avatar}
                      </div>
                      <div className="mt-3 text-sm">Camera Off</div>
                    </div>
                  </div>
                )}
              </>
            ) : (
              <div className="grid h-full min-h-[420px] place-items-center p-6 text-center text-white/80">
                <div className="max-w-xs">
                  <div className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-white/5">
                    <Camera className="h-7 w-7" />
                  </div>
                  <h3 className="mt-4 text-lg font-semibold">Allow camera access to begin your interview.</h3>
                  <p className="mt-2 text-xs text-white/60">
                    Your video is used only for this session. Nothing is uploaded.
                  </p>
                  <Button onClick={requestCamera} className="mt-4 rounded-xl gradient-primary text-primary-foreground">
                    <Camera className="mr-2 h-4 w-4" /> Enable Camera
                  </Button>
                  {permission === "denied" && (
                    <p className="mt-3 text-xs text-destructive">Permission denied. Check your browser settings.</p>
                  )}
                </div>
              </div>
            )}

            {/* Overlays */}
            <div className="pointer-events-none absolute inset-0 flex flex-col justify-between p-4">
              <div className="flex items-start justify-between gap-2">
                <div className="pointer-events-auto flex items-center gap-2 rounded-full bg-black/45 px-3 py-1.5 text-xs font-medium text-white backdrop-blur">
                  <span className="grid h-6 w-6 place-items-center rounded-full bg-white/15 text-[10px] font-semibold">
                    {candidate.avatar}
                  </span>
                  {candidate.name}
                </div>
                <div className="pointer-events-auto flex items-center gap-1.5">
                  <StatusPill icon={camOn ? Video : VideoOff} label={camOn ? "Cam" : "Off"} ok={camOn} />
                  <StatusPill icon={micOn ? Mic : MicOff} label={micOn ? "Mic" : "Muted"} ok={micOn} />
                </div>
              </div>

              <div className="flex items-end justify-between gap-2">
                <AnimatePresence>
                  {candidateSpeaking && micOn && (
                    <motion.div
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      className="pointer-events-auto flex items-center gap-2 rounded-full bg-primary/90 px-3 py-1.5 text-xs font-medium text-primary-foreground backdrop-blur"
                    >
                      <Sparkles className="h-3.5 w-3.5" />
                      AI Listening
                      <div className="flex items-end gap-0.5">
                        {[0, 1, 2, 3].map((i) => (
                          <motion.span
                            key={i}
                            animate={{ height: [4, 12, 4] }}
                            transition={{ duration: 0.9, repeat: Infinity, delay: i * 0.1 }}
                            className="w-0.5 rounded-full bg-primary-foreground"
                          />
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
                <div className="pointer-events-auto rounded-full bg-black/45 px-3 py-1.5 text-xs tabular-nums text-white backdrop-blur">
                  {fmt(seconds)}
                </div>
              </div>
            </div>

            {/* Controls */}
            <div className="absolute inset-x-0 bottom-0 flex items-center justify-center gap-2 bg-gradient-to-t from-black/70 to-transparent p-4">
              <TooltipProvider delayDuration={200}>
                <ControlBtn onClick={toggleCam} active={camOn} tip={camOn ? "Turn camera off" : "Turn camera on"}>
                  {camOn ? <Video className="h-4 w-4" /> : <VideoOff className="h-4 w-4" />}
                </ControlBtn>
                <ControlBtn onClick={toggleMic} active={micOn} tip={micOn ? "Mute" : "Unmute"}>
                  {micOn ? <Mic className="h-4 w-4" /> : <MicOff className="h-4 w-4" />}
                </ControlBtn>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <span>
                      <ControlBtn disabled tip="Screen share unavailable">
                        <MonitorUp className="h-4 w-4" />
                      </ControlBtn>
                    </span>
                  </TooltipTrigger>
                  <TooltipContent>Screen share unavailable</TooltipContent>
                </Tooltip>
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <button
                      className="ml-2 inline-flex items-center gap-2 rounded-full bg-destructive px-4 py-2.5 text-xs font-semibold text-destructive-foreground shadow hover:brightness-110"
                      aria-label="Leave interview"
                    >
                      <PhoneOff className="h-4 w-4" /> Leave
                    </button>
                  </AlertDialogTrigger>
                  <AlertDialogContent className="rounded-2xl">
                    <AlertDialogHeader>
                      <AlertDialogTitle>Leave interview?</AlertDialogTitle>
                      <AlertDialogDescription>
                        You'll lose any un-submitted answers. Your recording will not be saved.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel className="rounded-xl">Stay</AlertDialogCancel>
                      <AlertDialogAction onClick={endInterview} className="rounded-xl bg-destructive text-destructive-foreground">
                        Leave anyway
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </TooltipProvider>
            </div>
          </Card>

          {/* CENTER — AI Interviewer */}
          <Card className="relative overflow-hidden rounded-3xl border p-6 shadow-[var(--shadow-lift)]">
            <div className="absolute inset-0 bg-gradient-to-br from-primary/8 via-transparent to-primary-glow/10" />
            <div className="relative flex h-full flex-col">
              <div className="flex items-center justify-between">
                <Badge variant="secondary" className="rounded-full">AI Interviewer</Badge>
                <AiStateBadge state={aiState} />
              </div>

              <div className="my-4 grid flex-1 place-items-center">
                <AiAvatar state={aiState} />
              </div>

              <div className="rounded-2xl border bg-card/70 p-5 backdrop-blur">
                <div className="flex flex-wrap items-center gap-2 text-[11px]">
                  <span className="rounded-md bg-muted px-2 py-0.5 font-semibold tabular-nums text-muted-foreground">
                    Q{q.n}/{QUESTIONS.length}
                  </span>
                  <Badge
                    variant="secondary"
                    className={cn(
                      "rounded-full text-[10px]",
                      q.difficulty === "Easy" && "bg-success/15 text-success",
                      q.difficulty === "Medium" && "bg-warning/20 text-warning-foreground",
                      q.difficulty === "Hard" && "bg-destructive/15 text-destructive",
                    )}
                  >
                    {q.difficulty}
                  </Badge>
                  <span className="rounded-full border px-2 py-0.5 text-muted-foreground">{q.category}</span>
                  <span className="ml-auto text-muted-foreground">~{Math.round(q.timeSec / 60)} min</span>
                </div>
                <AnimatePresence mode="wait">
                  {aiState === "thinking" ? (
                    <motion.div
                      key="typing"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="mt-3 flex items-center gap-1.5"
                    >
                      {[0, 1, 2].map((i) => (
                        <motion.span
                          key={i}
                          animate={{ opacity: [0.3, 1, 0.3], y: [0, -3, 0] }}
                          transition={{ duration: 1.1, repeat: Infinity, delay: i * 0.15 }}
                          className="h-2 w-2 rounded-full bg-primary"
                        />
                      ))}
                      <span className="ml-2 text-xs text-muted-foreground">AI is preparing the next question…</span>
                    </motion.div>
                  ) : (
                    <motion.p
                      key={q.n}
                      initial={{ opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="mt-3 text-sm leading-relaxed"
                    >
                      {q.text}
                    </motion.p>
                  )}
                </AnimatePresence>
                <div className="mt-4 flex justify-end">
                  <Button size="sm" onClick={nextQuestion} className="rounded-lg gradient-primary text-primary-foreground">
                    Submit & Continue
                  </Button>
                </div>
              </div>
            </div>
          </Card>

          {/* RIGHT SIDEBAR */}
          <div className="space-y-4">
            <Card className="rounded-2xl p-5 shadow-[var(--shadow-soft)]">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-muted-foreground">Overall Progress</span>
                <span className="font-semibold tabular-nums">{Math.round(progress)}%</span>
              </div>
              <Progress value={progress} className="mt-2 h-2" />
              <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
                <div className="rounded-lg bg-muted/60 p-2.5">
                  <div className="text-muted-foreground">Completed</div>
                  <div className="text-base font-semibold tabular-nums">{qIdx}</div>
                </div>
                <div className="rounded-lg bg-muted/60 p-2.5">
                  <div className="text-muted-foreground">Remaining</div>
                  <div className="text-base font-semibold tabular-nums">{QUESTIONS.length - qIdx}</div>
                </div>
              </div>
              <div className="mt-3">
                <div className="text-[11px] text-muted-foreground">Current Skill</div>
                <Badge className="mt-1 rounded-full gradient-primary text-primary-foreground">{q.skill}</Badge>
              </div>
            </Card>

            <Card className="rounded-2xl p-5 shadow-[var(--shadow-soft)]">
              <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Live Scores</div>
              <div className="mt-3 space-y-3">
                <ScoreBar label="Technical" value={84} />
                <ScoreBar label="Communication" value={88} />
                <ScoreBar label="Confidence" value={76} />
              </div>
            </Card>

            <Card className="rounded-2xl p-5 shadow-[var(--shadow-soft)]">
              <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Signals</div>
              <div className="mt-3 space-y-2 text-xs">
                <SignalRow label="Body Language" value="Engaged" tone="success" />
                <SignalRow label="Eye Contact" value="Good" tone="success" />
                <SignalRow label="Speech Clarity" value="Clear" tone="info" />
              </div>
            </Card>
          </div>
        </div>

        {/* BOTTOM — Transcript */}
        <Card className="rounded-2xl p-4 shadow-[var(--shadow-soft)]">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm font-semibold">Live Transcript</div>
              <div className="text-[11px] text-muted-foreground">Auto-generated · timestamps in mm:ss</div>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setAutoscroll((a) => !a)}
              className="rounded-lg text-xs"
            >
              {autoscroll ? <><Pause className="mr-1.5 h-3.5 w-3.5" /> Pause scroll</> : <><Play className="mr-1.5 h-3.5 w-3.5" /> Resume scroll</>}
            </Button>
          </div>
          <div
            ref={transcriptRef}
            onScroll={(e) => {
              const el = e.currentTarget;
              if (el.scrollTop + el.clientHeight < el.scrollHeight - 40) setAutoscroll(false);
            }}
            className="mt-3 h-48 space-y-2.5 overflow-y-auto rounded-xl bg-muted/30 p-3"
          >
            {lines.map((l, i) => (
              <div key={i} className="flex gap-3 text-sm">
                <span className="w-12 shrink-0 pt-0.5 font-mono text-[11px] text-muted-foreground">{l.ts}</span>
                <span
                  className={cn(
                    "shrink-0 rounded px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider",
                    l.role === "ai" ? "bg-primary/15 text-primary" : "bg-muted-foreground/10 text-foreground",
                  )}
                >
                  {l.role === "ai" ? "AI" : "You"}
                </span>
                <p className={cn("leading-relaxed", l.role === "ai" ? "text-foreground/90" : "text-foreground")}>
                  {l.text}
                </p>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </AppShell>
  );
}

/* ---------- helpers ---------- */

function StatusPill({ icon: Icon, label, ok }: { icon: any; label: string; ok: boolean }) {
  return (
    <div className={cn(
      "flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium backdrop-blur",
      ok ? "bg-black/45 text-white" : "bg-destructive/85 text-destructive-foreground",
    )}>
      <Icon className="h-3 w-3" /> {label}
    </div>
  );
}

function ControlBtn({
  children, onClick, active = true, disabled = false, tip,
}: { children: React.ReactNode; onClick?: () => void; active?: boolean; disabled?: boolean; tip: string }) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <button
          onClick={onClick}
          disabled={disabled}
          aria-label={tip}
          className={cn(
            "grid h-11 w-11 place-items-center rounded-full text-white transition-all",
            disabled && "cursor-not-allowed bg-white/5 text-white/30",
            !disabled && active && "bg-white/15 hover:bg-white/25",
            !disabled && !active && "bg-destructive/85 hover:bg-destructive",
          )}
        >
          {children}
        </button>
      </TooltipTrigger>
      <TooltipContent>{tip}</TooltipContent>
    </Tooltip>
  );
}

function AiStateBadge({ state }: { state: "thinking" | "speaking" | "listening" }) {
  const map = {
    thinking: { label: "Thinking", cls: "bg-warning/15 text-warning-foreground" },
    speaking: { label: "Speaking", cls: "bg-primary/15 text-primary" },
    listening: { label: "Listening", cls: "bg-success/15 text-success" },
  } as const;
  const m = map[state];
  return (
    <span className={cn("inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium", m.cls)}>
      <Circle className="h-2 w-2 fill-current" /> AI {m.label}
    </span>
  );
}

function AiAvatar({ state }: { state: "thinking" | "speaking" | "listening" }) {
  const speaking = state === "speaking";
  return (
    <div className="relative grid place-items-center">
      {/* Halos */}
      {[0, 1, 2].map((i) => (
        <motion.span
          key={i}
          animate={speaking ? { scale: [1, 1.35, 1], opacity: [0.35, 0, 0.35] } : { scale: 1, opacity: 0.15 }}
          transition={{ duration: 2.2, repeat: Infinity, delay: i * 0.5 }}
          className="absolute h-40 w-40 rounded-full border border-primary/40"
        />
      ))}
      {/* Core */}
      <motion.div
        animate={speaking ? { scale: [1, 1.05, 1] } : { scale: 1 }}
        transition={{ duration: 1.4, repeat: Infinity }}
        className="relative grid h-28 w-28 place-items-center rounded-full gradient-primary text-primary-foreground shadow-[var(--shadow-glow)]"
      >
        <svg viewBox="0 0 64 64" className="h-14 w-14">
          <circle cx="22" cy="26" r="3" fill="currentColor" />
          <circle cx="42" cy="26" r="3" fill="currentColor" />
          <motion.path
            d="M20 40 Q32 48 44 40"
            stroke="currentColor"
            strokeWidth="3"
            strokeLinecap="round"
            fill="none"
            animate={speaking ? { d: ["M20 40 Q32 46 44 40", "M20 42 Q32 38 44 42", "M20 40 Q32 46 44 40"] } : {}}
            transition={{ duration: 0.7, repeat: Infinity }}
          />
        </svg>
      </motion.div>
      {/* Waveform */}
      <div className="mt-6 flex h-8 items-end gap-1">
        {Array.from({ length: 24 }).map((_, i) => (
          <motion.span
            key={i}
            animate={
              speaking
                ? { height: [4, 4 + ((i * 7) % 22) + Math.random() * 8, 4] }
                : { height: 4 }
            }
            transition={{ duration: 0.6 + (i % 5) * 0.08, repeat: Infinity, delay: (i % 6) * 0.05 }}
            className="w-1 rounded-full bg-primary/70"
          />
        ))}
      </div>
    </div>
  );
}

function ScoreBar({ label, value }: { label: string; value: number }) {
  return (
    <div>
      <div className="flex items-center justify-between text-xs">
        <span className="text-muted-foreground">{label}</span>
        <span className="font-semibold tabular-nums">{value}</span>
      </div>
      <Progress value={value} className="mt-1.5 h-1.5" />
    </div>
  );
}

function SignalRow({ label, value, tone }: { label: string; value: string; tone: "success" | "info" | "warning" }) {
  const toneCls = {
    success: "bg-success/15 text-success",
    info: "bg-info/15 text-info",
    warning: "bg-warning/20 text-warning-foreground",
  }[tone];
  return (
    <div className="flex items-center justify-between rounded-lg bg-muted/40 px-2.5 py-2">
      <span className="text-muted-foreground">{label}</span>
      <span className={cn("rounded-full px-2 py-0.5 text-[10px] font-semibold", toneCls)}>{value}</span>
    </div>
  );
}

/* ---------- Completion Dashboard ---------- */

function CompleteDashboard({ onExit }: { onExit: () => void }) {
  const timeline = useMemo(
    () => weeklyProgress.map((d, i) => ({ q: `Q${i + 1}`, score: 60 + ((d.score * 7) % 40) })),
    []
  );
  return (
    <AppShell focus>
      <div className="mx-auto max-w-6xl space-y-6 p-4 md:p-8">
        <Card className="relative overflow-hidden rounded-3xl p-8 shadow-[var(--shadow-lift)]">
          <div className="absolute -right-20 -top-20 h-72 w-72 rounded-full bg-primary/10 blur-3xl" />
          <div className="relative flex flex-col items-center justify-between gap-8 md:flex-row">
            <div>
              <Badge variant="secondary" className="rounded-full">Interview Complete</Badge>
              <h1 className="mt-3 text-3xl font-semibold tracking-tight md:text-4xl">
                Great work — you scored <span className="text-gradient-primary">{evaluation.overallScore}</span>
              </h1>
              <p className="mt-3 max-w-lg text-sm text-muted-foreground">{evaluation.summary}</p>
              <div className="mt-5 flex flex-wrap gap-2">
                <Button className="rounded-xl gradient-primary text-primary-foreground">
                  <Download className="mr-2 h-4 w-4" /> Download Report
                </Button>
                <Button variant="outline" className="rounded-xl" onClick={onExit}>
                  <GraduationCap className="mr-2 h-4 w-4" /> Start Learning
                </Button>
              </div>
            </div>
            <ScoreRing value={evaluation.overallScore} size={200} label="Overall" />
          </div>
        </Card>

        <div className="grid gap-4 md:grid-cols-2">
          <Card className="rounded-2xl p-6 shadow-[var(--shadow-soft)]">
            <h3 className="text-sm font-semibold">Technical Analysis</h3>
            <p className="mt-1 text-xs text-muted-foreground">Depth, correctness, and reasoning quality.</p>
            <div className="mt-4 space-y-2">
              <ScoreBar label="React & Frontend" value={88} />
              <ScoreBar label="SQL & Data" value={58} />
              <ScoreBar label="System Design" value={62} />
            </div>
          </Card>
          <Card className="rounded-2xl p-6 shadow-[var(--shadow-soft)]">
            <h3 className="text-sm font-semibold">Communication Analysis</h3>
            <p className="mt-1 text-xs text-muted-foreground">Clarity, structure, and pacing.</p>
            <div className="mt-4 space-y-2">
              <ScoreBar label="Clarity" value={90} />
              <ScoreBar label="Structure" value={82} />
              <ScoreBar label="Confidence" value={76} />
            </div>
          </Card>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <Card className="rounded-2xl p-6 shadow-[var(--shadow-soft)]">
            <h3 className="text-sm font-semibold">Strengths</h3>
            <div className="mt-3 flex flex-wrap gap-2">
              {evaluation.strengths.map((s) => (
                <Badge key={s} variant="secondary" className="rounded-full bg-success/10 text-success">{s}</Badge>
              ))}
            </div>
            <h3 className="mt-6 text-sm font-semibold">Weaknesses</h3>
            <div className="mt-3 flex flex-wrap gap-2">
              {evaluation.weaknesses.map((w) => (
                <Badge key={w} variant="secondary" className="rounded-full bg-warning/15 text-warning-foreground">{w}</Badge>
              ))}
            </div>
          </Card>
          <Card className="rounded-2xl p-6 shadow-[var(--shadow-soft)]">
            <h3 className="text-sm font-semibold">Recommended Learning</h3>
            <div className="mt-3 space-y-2">
              {evaluation.suggestions.map((s) => (
                <div key={s.text} className="flex items-center justify-between rounded-xl border p-3 text-sm">
                  <span>{s.text}</span>
                  <Badge variant="secondary" className="rounded-full">{s.topic}</Badge>
                </div>
              ))}
            </div>
          </Card>
        </div>

        <Card className="rounded-2xl p-6 shadow-[var(--shadow-soft)]">
          <h3 className="text-sm font-semibold">AI Summary</h3>
          <div className="mt-3 space-y-3">
            {evaluation.feedback.map((f, i) => (
              <div key={i} className="rounded-xl border-l-2 border-primary/40 bg-muted/30 p-3 text-sm">
                {f}
              </div>
            ))}
          </div>
        </Card>

        <div className="grid gap-4 lg:grid-cols-2">
          <Card className="rounded-2xl p-6 shadow-[var(--shadow-soft)]">
            <h3 className="text-sm font-semibold">Performance Timeline</h3>
            <div className="mt-4 h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={timeline}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                  <XAxis dataKey="q" stroke="var(--muted-foreground)" fontSize={11} tickLine={false} axisLine={false} />
                  <YAxis stroke="var(--muted-foreground)" fontSize={11} tickLine={false} axisLine={false} />
                  <RTooltip contentStyle={{ background: "var(--popover)", border: "1px solid var(--border)", borderRadius: 12, fontSize: 12 }} />
                  <RLine type="monotone" dataKey="score" stroke="var(--primary)" strokeWidth={2.5} dot={{ r: 3 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </Card>
          <Card className="rounded-2xl p-6 shadow-[var(--shadow-soft)]">
            <h3 className="text-sm font-semibold">Skill Radar</h3>
            <div className="mt-4 h-64">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart data={evaluation.radar} outerRadius="75%">
                  <PolarGrid stroke="var(--border)" />
                  <PolarAngleAxis dataKey="skill" tick={{ fill: "var(--muted-foreground)", fontSize: 11 }} />
                  <Radar dataKey="value" stroke="var(--primary)" fill="var(--primary)" fillOpacity={0.25} strokeWidth={2} />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </div>
      </div>
    </AppShell>
  );
}
