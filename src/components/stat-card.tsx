import type { LucideIcon } from "lucide-react";
import { ArrowUpRight, ArrowDownRight } from "lucide-react";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { LineChart, Line, ResponsiveContainer } from "recharts";

export function StatCard({
  label,
  value,
  delta,
  icon: Icon,
  spark,
  suffix,
}: {
  label: string;
  value: string | number;
  delta?: number;
  icon: LucideIcon;
  spark?: number[];
  suffix?: string;
}) {
  const positive = (delta ?? 0) >= 0;
  const data = (spark ?? [3, 5, 4, 7, 6, 8, 9]).map((v, i) => ({ i, v }));
  return (
    <Card className="group relative overflow-hidden rounded-2xl border p-5 shadow-[var(--shadow-soft)] transition-all hover:shadow-[var(--shadow-lift)]">
      <div className="flex items-start justify-between">
        <div className="min-w-0">
          <div className="text-xs font-medium uppercase tracking-wider text-muted-foreground">{label}</div>
          <div className="mt-2 flex items-baseline gap-1">
            <div className="text-3xl font-semibold tracking-tight">{value}</div>
            {suffix && <span className="text-sm text-muted-foreground">{suffix}</span>}
          </div>
          {delta !== undefined && (
            <div className={cn(
              "mt-1.5 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium",
              positive ? "bg-success/10 text-success" : "bg-destructive/10 text-destructive",
            )}>
              {positive ? <ArrowUpRight className="h-3 w-3" /> : <ArrowDownRight className="h-3 w-3" />}
              {positive ? "+" : ""}{delta}%
            </div>
          )}
        </div>
        <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-accent text-accent-foreground">
          <Icon className="h-4 w-4" />
        </div>
      </div>
      <div className="mt-3 h-10">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data}>
            <Line type="monotone" dataKey="v" stroke="var(--primary)" strokeWidth={2} dot={false} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
}
