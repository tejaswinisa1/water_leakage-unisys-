import { cn } from "@/lib/utils";
import type { LucideIcon } from "lucide-react";

interface StatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: LucideIcon;
  iconColor?: string;
  iconBg?: string;
  trend?: { value: number; label: string; positive?: boolean };
  className?: string;
}

export function StatCard({
  title,
  value,
  subtitle,
  icon: Icon,
  iconColor = "text-brand-600",
  iconBg = "bg-brand-50 dark:bg-brand-900/30",
  trend,
  className,
}: StatCardProps) {
  return (
    <div className={cn("stat-card", className)}>
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          <p
            className="text-xs font-medium uppercase tracking-wide truncate"
            style={{ color: "rgb(var(--text-muted))" }}
          >
            {title}
          </p>
          <p
            className="text-2xl font-bold mt-0.5 tabular-nums"
            style={{ color: "rgb(var(--text-primary))" }}
          >
            {value}
          </p>
          {subtitle && (
            <p className="text-xs mt-0.5 truncate" style={{ color: "rgb(var(--text-muted))" }}>
              {subtitle}
            </p>
          )}
        </div>
        <div className={cn("p-2.5 rounded-xl flex-shrink-0", iconBg)}>
          <Icon className={cn("w-5 h-5", iconColor)} />
        </div>
      </div>
      {trend && (
        <div className="flex items-center gap-1 mt-2">
          <span className={cn("text-xs font-medium", trend.positive ? "text-success-600" : "text-danger-600")}>
            {trend.positive ? "↑" : "↓"} {Math.abs(trend.value)}%
          </span>
          <span className="text-xs" style={{ color: "rgb(var(--text-muted))" }}>
            {trend.label}
          </span>
        </div>
      )}
    </div>
  );
}
