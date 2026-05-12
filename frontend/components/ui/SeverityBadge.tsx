import { cn, getSeverityBadgeColor, getSeverityLevel } from "@/lib/utils";

interface SeverityBadgeProps {
  severity: number;
  showValue?: boolean;
  className?: string;
}

export function SeverityBadge({
  severity,
  showValue = true,
  className,
}: SeverityBadgeProps) {
  const level = getSeverityLevel(severity);
  const colorClass = getSeverityBadgeColor(severity);

  const labels = {
    none: "No Leak",
    minor: "Minor",
    major: "Major",
    critical: "Critical",
  };

  return (
    <span className={cn("badge", colorClass, className)}>
      {labels[level]}
      {showValue && severity > 0 && ` · ${severity}%`}
    </span>
  );
}
