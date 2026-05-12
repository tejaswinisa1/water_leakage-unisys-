"use client";

import { useState } from "react";
import {
  AlertTriangle,
  CheckCircle,
  Clock,
  Bell,
  Zap,
} from "lucide-react";
import { useUser } from "@clerk/nextjs";
import { useRealTimeAlerts } from "@/hooks/useRealTimeAlerts";
import { SeverityBadge } from "@/components/ui/SeverityBadge";
import { PageLoader } from "@/components/ui/LoadingSpinner";
import { EmptyState } from "@/components/ui/EmptyState";
import { formatRelativeTime, cn } from "@/lib/utils";
import type { AlertStatus } from "@/lib/supabase/types";

const STATUS_FILTERS: { label: string; value: AlertStatus | "all" }[] = [
  { label: "All", value: "all" },
  { label: "Active", value: "active" },
  { label: "Acknowledged", value: "acknowledged" },
  { label: "Resolved", value: "resolved" },
];

const ALERT_TYPE_ICONS: Record<string, React.ReactNode> = {
  major_leak: <AlertTriangle className="w-4 h-4 text-danger-600" />,
  minor_leak: <AlertTriangle className="w-4 h-4 text-warning-600" />,
  anomaly: <Zap className="w-4 h-4 text-purple-600" />,
  pressure_spike: <Bell className="w-4 h-4 text-orange-600" />,
};

const ALERT_TYPE_COLORS: Record<string, string> = {
  major_leak: "border-l-danger-500 bg-danger-50/40",
  minor_leak: "border-l-warning-500 bg-warning-50/40",
  anomaly: "border-l-purple-500 bg-purple-50/40",
  pressure_spike: "border-l-orange-500 bg-orange-50/40",
};

export default function AlertsPage() {
  const [statusFilter, setStatusFilter] = useState<AlertStatus | "all">("all");
  const { user } = useUser();
  const { alerts, loading, activeCount, acknowledgeAlert, resolveAlert } =
    useRealTimeAlerts();

  const filtered = alerts.filter(
    (a) => statusFilter === "all" || a.status === statusFilter
  );

  if (loading) return <PageLoader />;

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold" style={{ color: "rgb(var(--text-primary))" }}>Leak Alerts</h2>
          <p className="text-sm" style={{ color: "rgb(var(--text-muted))" }}>
            {activeCount} active · {alerts.length} total
          </p>
        </div>
        {activeCount > 0 && (
          <div className="flex items-center gap-1.5 px-3 py-1.5 bg-danger-50 border border-danger-200 rounded-lg">
            <span className="w-2 h-2 bg-danger-500 rounded-full animate-pulse" />
            <span className="text-xs font-semibold text-danger-700">
              {activeCount} Active
            </span>
          </div>
        )}
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-3 gap-3">
        {[
          {
            label: "Active",
            count: alerts.filter((a) => a.status === "active").length,
            color: "text-danger-600 bg-danger-50 border-danger-200",
          },
          {
            label: "Acknowledged",
            count: alerts.filter((a) => a.status === "acknowledged").length,
            color: "text-warning-600 bg-warning-50 border-warning-200",
          },
          {
            label: "Resolved",
            count: alerts.filter((a) => a.status === "resolved").length,
            color: "text-success-600 bg-success-50 border-success-200",
          },
        ].map((s) => (
          <div
            key={s.label}
            className={cn("rounded-xl border p-3 text-center", s.color)}
          >
            <p className="text-2xl font-bold tabular-nums">{s.count}</p>
            <p className="text-xs font-medium mt-0.5">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Filter tabs */}
      <div className="flex gap-1 bg-gray-100 p-1 rounded-lg w-fit">
        {STATUS_FILTERS.map((f) => (
          <button
            key={f.value}
            onClick={() => setStatusFilter(f.value)}
            className={cn(
              "px-3 py-1.5 text-xs font-medium rounded-md transition-all",
              statusFilter === f.value
                ? "bg-white text-gray-900 shadow-sm"
                : "text-gray-500 hover:text-gray-700"
            )}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* Alert list */}
      {filtered.length === 0 ? (
        <EmptyState
          icon={CheckCircle}
          title="No alerts"
          description={
            statusFilter === "active"
              ? "All clear — no active leaks detected."
              : "No alerts match this filter."
          }
        />
      ) : (
        <div className="space-y-2">
          {filtered.map((alert) => (
            <div
              key={alert.id}
              className={cn(
                "card border-l-4 p-4 animate-slide-up",
                ALERT_TYPE_COLORS[alert.alert_type] ?? "border-l-gray-300"
              )}
            >
              <div className="flex items-start gap-3">
                <div className="mt-0.5 flex-shrink-0">
                  {ALERT_TYPE_ICONS[alert.alert_type]}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2 flex-wrap">
                    <div>
                      <p className="text-sm font-semibold text-gray-900">
                        {alert.message}
                      </p>
                      <div className="flex items-center gap-2 mt-1 flex-wrap">
                        <span className="text-xs text-gray-500">
                          Pipe {alert.pipe_id}
                        </span>
                        <span className="text-gray-300">·</span>
                        <span className="text-xs text-gray-500">
                          Zone {alert.zone_id}
                        </span>
                        <span className="text-gray-300">·</span>
                        <span className="text-xs text-gray-400">
                          {formatRelativeTime(alert.created_at)}
                        </span>
                      </div>
                    </div>
                    <SeverityBadge severity={alert.severity_pct} />
                  </div>

                  {/* Probability bar */}
                  <div className="mt-2.5">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs text-gray-500">
                        Leak Probability
                      </span>
                      <span className="text-xs font-semibold text-gray-700">
                        {(alert.leak_probability * 100).toFixed(0)}%
                      </span>
                    </div>
                    <div className="h-1.5 bg-gray-200 rounded-full overflow-hidden">
                      <div
                        className={cn(
                          "h-full rounded-full transition-all",
                          alert.leak_probability >= 0.85
                            ? "bg-danger-500"
                            : alert.leak_probability >= 0.6
                            ? "bg-orange-500"
                            : "bg-warning-500"
                        )}
                        style={{
                          width: `${alert.leak_probability * 100}%`,
                        }}
                      />
                    </div>
                  </div>

                  {/* Actions */}
                  {alert.status === "active" && (
                    <div className="flex gap-2 mt-3">
                      <button
                        onClick={() => acknowledgeAlert(alert.id, user?.id ?? "unknown")}
                        className="btn-secondary text-xs py-1.5 px-3"
                      >
                        <Clock className="w-3.5 h-3.5" />
                        Acknowledge
                      </button>
                      <button
                        onClick={() => resolveAlert(alert.id)}
                        className="btn-primary text-xs py-1.5 px-3"
                      >
                        <CheckCircle className="w-3.5 h-3.5" />
                        Resolve
                      </button>
                    </div>
                  )}
                  {alert.status === "acknowledged" && (
                    <div className="flex items-center gap-2 mt-2">
                      <span className="badge bg-warning-50 text-warning-700 border-warning-200">
                        Acknowledged
                      </span>
                      <button
                        onClick={() => resolveAlert(alert.id)}
                        className="btn-primary text-xs py-1 px-2.5"
                      >
                        Mark Resolved
                      </button>
                    </div>
                  )}
                  {alert.status === "resolved" && (
                    <div className="mt-2">
                      <span className="badge bg-success-50 text-success-700 border-success-200">
                        ✓ Resolved
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
