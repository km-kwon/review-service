import { CheckCircle2, CircleAlert, Clock3, Loader2 } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

type StatusPillProps = {
  status: "idle" | "running" | "success" | "error" | "draft" | "ready";
  label?: string;
  className?: string;
};

const statusMeta = {
  idle: { icon: Clock3, label: "대기", className: "bg-secondary text-secondary-foreground" },
  running: { icon: Loader2, label: "실행 중", className: "border-amber-200 bg-amber-50 text-amber-800" },
  success: { icon: CheckCircle2, label: "완료", className: "border-emerald-200 bg-emerald-50 text-emerald-800" },
  error: { icon: CircleAlert, label: "오류", className: "border-rose-200 bg-rose-50 text-rose-800" },
  draft: { icon: Clock3, label: "초안", className: "border-indigo-200 bg-indigo-50 text-indigo-800" },
  ready: { icon: CheckCircle2, label: "준비됨", className: "border-teal-200 bg-teal-50 text-teal-800" }
};

export function StatusPill({ status, label, className }: StatusPillProps) {
  const meta = statusMeta[status];
  const Icon = meta.icon;

  return (
    <Badge variant="outline" className={cn(meta.className, className)}>
      <Icon className={cn("mr-1 h-3 w-3", status === "running" && "animate-spin")} />
      {label ?? meta.label}
    </Badge>
  );
}
