import { CheckCircle2, AlertCircle, Lightbulb } from "lucide-react";
import { cn } from "@/lib/utils";

const TONES = {
  good: { icon: CheckCircle2, color: "text-green-600" },
  bad: { icon: AlertCircle, color: "text-amber-600" },
  tip: { icon: Lightbulb, color: "text-brand-purple" },
} as const;

export function ResultList({ title, items, tone, testId }: { title: string; items: string[]; tone: keyof typeof TONES; testId: string }) {
  const { icon: Icon, color } = TONES[tone];
  if (!items.length) return null;
  return (
    <div data-testid={testId}>
      <h4 className="mb-2 text-sm font-semibold">{title}</h4>
      <ul className="space-y-2">
        {items.map((item, i) => (
          <li key={i} className="flex gap-2 text-sm text-muted-foreground">
            <Icon className={cn("mt-0.5 size-4 shrink-0", color)} />
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function SkillPills({ items, tone, testId }: { items: string[]; tone: "good" | "bad"; testId: string }) {
  if (!items.length) return <p className="text-sm text-muted-foreground">None</p>;
  return (
    <div className="flex flex-wrap gap-2" data-testid={testId}>
      {items.map((s, i) => (
        <span
          key={i}
          className={cn(
            "rounded-full px-3 py-1 text-xs font-medium",
            tone === "good" ? "bg-green-50 text-green-700 ring-1 ring-green-200" : "bg-amber-50 text-amber-800 ring-1 ring-amber-200",
          )}
        >
          {s}
        </span>
      ))}
    </div>
  );
}

export function ScoreMeter({ value, max = 100, label, testId }: { value: number; max?: number; label: string; testId: string }) {
  const pct = Math.round((value / max) * 100);
  const color = pct >= 75 ? "bg-green-600" : pct >= 50 ? "bg-brand" : "bg-amber-500";
  return (
    <div className="rounded-xl bg-accent p-4">
      <div className="flex items-end justify-between">
        <span className="text-sm font-medium text-accent-foreground">{label}</span>
        <span className="text-3xl font-extrabold text-accent-foreground" data-testid={testId}>
          {value}
          <span className="text-base font-semibold text-muted-foreground">{max === 100 ? "%" : `/${max}`}</span>
        </span>
      </div>
      <div className="mt-3 h-2 overflow-hidden rounded-full bg-white">
        <div className={cn("h-full rounded-full", color)} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

export function ErrorNote({ message, testId }: { message: string; testId: string }) {
  return (
    <p className="flex items-start gap-2 rounded-lg bg-red-50 p-3 text-sm text-red-700" data-testid={testId}>
      <AlertCircle className="mt-0.5 size-4 shrink-0" />
      {message}
    </p>
  );
}
