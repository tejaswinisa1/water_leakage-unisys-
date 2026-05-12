"use client";

import { useMemo, useEffect, useState } from "react";
import { Droplets, AlertTriangle, Activity, Gauge, TrendingUp, TrendingDown, Minus, Zap, RefreshCw } from "lucide-react";
import { AreaChart, Area, LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { useRealTimeReadings } from "@/hooks/useRealTimeReadings";
import { useRealTimeAlerts }   from "@/hooks/useRealTimeAlerts";
import { checkMLHealth }       from "@/lib/api";
import { SeverityBadge }       from "@/components/ui/SeverityBadge";
import { PageLoader }          from "@/components/ui/LoadingSpinner";
import { formatRelativeTime, formatFrequency, formatPressure, formatFlow, cn } from "@/lib/utils";

function Trend({ current, prev }: { current: number; prev: number }) {
  if (!prev) return null;
  const diff = current - prev;
  const pct  = Math.abs(Math.round((diff / prev) * 100));
  if (Math.abs(diff) < 0.01) return <span className="text-xs text-gray-400 flex items-center gap-0.5"><Minus className="w-3 h-3" /> stable</span>;
  return diff > 0
    ? <span className="text-xs text-red-500 flex items-center gap-0.5"><TrendingUp className="w-3 h-3" /> +{pct}%</span>
    : <span className="text-xs text-green-500 flex items-center gap-0.5"><TrendingDown className="w-3 h-3" /> -{pct}%</span>;
}

export default function DashboardPage() {
  const { readings, loading } = useRealTimeReadings({ limit: 50 });
  const { alerts, activeCount } = useRealTimeAlerts(true);
  const [mlStatus, setMlStatus] = useState<any>(null);

  useEffect(() => {
    checkMLHealth()
      .then(data => setMlStatus(data.ml_service))
      .catch(err => {
        console.error('Failed to check ML health:', err);
        setMlStatus(null);
      });
  }, []);

  const stats = useMemo(() => {
    if (!readings.length) return null;
    const leaks = readings.filter(r => r.leak);
    const avg = (arr: number[]) => arr.reduce((a, b) => a + b, 0) / arr.length;
    return {
      leakRate:    Math.round((leaks.length / readings.length) * 100),
      avgPressure: avg(readings.map(r => r.pressure_bar)),
      avgFlow:     avg(readings.map(r => r.flow_lpm)),
      avgAnomaly:  avg(readings.map(r => r.anomaly_score)),
      maxFreq:     Math.max(...readings.map(r => r.frequency_hz)),
      totalLeaks:  leaks.length,
    };
  }, [readings]);

  const chartData = useMemo(() =>
    [...readings].reverse().slice(-20).map(r => ({
      t:    r.reading_time.slice(0, 5),
      sev:  r.severity_pct,
      anom: parseFloat((r.anomaly_score * 100).toFixed(1)),
      freq: r.frequency_hz,
      pres: r.pressure_bar,
      flow: r.flow_lpm,
    })), [readings]);

  const zoneData = useMemo(() => {
    const z: Record<string, { leaks: number; total: number }> = {};
    readings.forEach(r => {
      if (!z[r.zone_id]) z[r.zone_id] = { leaks: 0, total: 0 };
      z[r.zone_id].total++;
      if (r.leak) z[r.zone_id].leaks++;
    });
    return Object.entries(z).map(([zone, d]) => ({ zone, rate: Math.round((d.leaks / d.total) * 100), total: d.total }));
  }, [readings]);

  if (loading) return <PageLoader />;
  const latest = readings[0];

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-base font-semibold text-gray-900 dark:text-gray-100">Dashboard</h1>
          <p className="text-sm text-gray-500 mt-0.5">
            {readings.length} readings · {activeCount > 0 ? `${activeCount} active alert${activeCount > 1 ? "s" : ""}` : "all clear"}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {mlStatus?.models_loaded && (
            <span className="text-xs text-green-600 bg-green-50 dark:bg-green-950 border border-green-200 dark:border-green-900 px-2.5 py-1 rounded-lg font-medium flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
              ML v{mlStatus.cnn_model_version}
            </span>
          )}
          {activeCount > 0 && (
            <span className="text-xs text-red-600 bg-red-50 dark:bg-red-950 border border-red-200 dark:border-red-900 px-2.5 py-1 rounded-lg font-medium flex items-center gap-1.5">
              <AlertTriangle className="w-3.5 h-3.5" /> {activeCount} Alert{activeCount > 1 ? "s" : ""}
            </span>
          )}
        </div>
      </div>

      {/* KPI row */}
      {stats && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { label: "Leak Rate",    value: `${stats.leakRate}%`,                  color: stats.leakRate > 20 ? "#ef4444" : "#22c55e", icon: Droplets },
            { label: "Avg Pressure", value: formatPressure(stats.avgPressure),     color: "#6366f1", icon: Gauge },
            { label: "Avg Flow",     value: formatFlow(stats.avgFlow),             color: "#06b6d4", icon: Activity },
            { label: "Peak Freq",    value: formatFrequency(stats.maxFreq),        color: "#8b5cf6", icon: Zap },
          ].map((k) => (
            <div key={k.label} className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-4">
              <div className="flex items-center justify-between mb-2">
                <p className="text-xs text-gray-500">{k.label}</p>
                <k.icon className="w-4 h-4" style={{ color: k.color }} />
              </div>
              <p className="text-xl font-semibold tracking-tight" style={{ color: k.color }}>{k.value}</p>
            </div>
          ))}
        </div>
      )}

      {/* Active alert banner */}
      {activeCount > 0 && alerts[0] && (
        <div className="rounded-xl border border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-950/40 p-4 flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-red-800 dark:text-red-200">{alerts[0].message}</p>
            <p className="text-xs text-red-600 dark:text-red-400 mt-0.5">
              Pipe {alerts[0].pipe_id} · Zone {alerts[0].zone_id} · Severity {alerts[0].severity_pct}%
            </p>
          </div>
          <a href="/alerts" className="text-xs font-medium text-red-600 hover:text-red-700 flex-shrink-0 px-3 py-1.5 rounded-lg border border-red-200 dark:border-red-800 transition-colors">
            View
          </a>
        </div>
      )}

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Severity trend */}
        <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 overflow-hidden">
          <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100 dark:border-gray-800">
            <p className="text-sm font-medium text-gray-900 dark:text-gray-100">Severity Trend</p>
            <span className="text-xs text-gray-400">last 20 readings</span>
          </div>
          <div className="p-4">
            <ResponsiveContainer width="100%" height={160}>
              <AreaChart data={chartData} margin={{ top: 4, right: 4, left: -28, bottom: 0 }}>
                <defs>
                  <linearGradient id="sg" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%"  stopColor="#6366f1" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0}   />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="2 4" stroke="rgba(0,0,0,0.04)" />
                <XAxis dataKey="t" tick={{ fontSize: 9, fill: "#9ca3af" }} tickLine={false} axisLine={false} interval="preserveStartEnd" />
                <YAxis tick={{ fontSize: 9, fill: "#9ca3af" }} tickLine={false} axisLine={false} domain={[0, 100]} tickFormatter={v => `${v}%`} />
                <Tooltip contentStyle={{ fontSize: 11, borderRadius: 8, border: "1px solid #e5e7eb" }} formatter={(v: number) => [`${v}%`, "severity"]} />
                <Area type="monotone" dataKey="sev" stroke="#6366f1" strokeWidth={2} fill="url(#sg)" dot={false} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Frequency */}
        <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 overflow-hidden">
          <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100 dark:border-gray-800">
            <p className="text-sm font-medium text-gray-900 dark:text-gray-100">FFT Frequency</p>
            <span className="text-xs text-gray-400 font-mono">{latest ? `${latest.frequency_hz.toFixed(1)} Hz` : "—"}</span>
          </div>
          <div className="p-4">
            <ResponsiveContainer width="100%" height={160}>
              <LineChart data={chartData} margin={{ top: 4, right: 4, left: -28, bottom: 0 }}>
                <CartesianGrid strokeDasharray="2 4" stroke="rgba(0,0,0,0.04)" />
                <XAxis dataKey="t" tick={{ fontSize: 9, fill: "#9ca3af" }} tickLine={false} axisLine={false} interval="preserveStartEnd" />
                <YAxis tick={{ fontSize: 9, fill: "#9ca3af" }} tickLine={false} axisLine={false} tickFormatter={v => `${v}Hz`} />
                <Tooltip contentStyle={{ fontSize: 11, borderRadius: 8, border: "1px solid #e5e7eb" }} formatter={(v: number) => [`${v} Hz`, "frequency"]} />
                <Line type="monotone" dataKey="freq" stroke="#8b5cf6" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Zone leak rates */}
      {zoneData.length > 0 && (
        <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 overflow-hidden">
          <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100 dark:border-gray-800">
            <p className="text-sm font-medium text-gray-900 dark:text-gray-100">Zone Leak Rates</p>
            <span className="text-xs text-gray-400">{zoneData.length} zones</span>
          </div>
          <div className="p-4">
            <ResponsiveContainer width="100%" height={120}>
              <BarChart data={zoneData} margin={{ top: 4, right: 4, left: -28, bottom: 0 }}>
                <CartesianGrid strokeDasharray="2 4" stroke="rgba(0,0,0,0.04)" />
                <XAxis dataKey="zone" tick={{ fontSize: 10, fill: "#9ca3af" }} tickLine={false} axisLine={false} />
                <YAxis tick={{ fontSize: 9, fill: "#9ca3af" }} tickLine={false} axisLine={false} tickFormatter={v => `${v}%`} />
                <Tooltip contentStyle={{ fontSize: 11, borderRadius: 8, border: "1px solid #e5e7eb" }} formatter={(v: number) => [`${v}%`, "leak rate"]} />
                <Bar dataKey="rate" fill="#6366f1" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Recent readings table */}
      <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 overflow-hidden">
        <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100 dark:border-gray-800">
          <p className="text-sm font-medium text-gray-900 dark:text-gray-100">Recent Readings</p>
          <span className="text-xs text-gray-400">{readings.length} records</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr style={{ borderBottom: "1px solid rgb(var(--border))" }}>
                {["Time", "Pipe", "Zone", "Freq", "Pressure", "Anomaly", "Status"].map(h => (
                  <th key={h} className="px-4 py-2.5 text-left font-medium text-gray-500 whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {readings.slice(0, 8).map(r => (
                <tr key={r.id} className={cn("border-b border-gray-50 dark:border-gray-800/50 hover:bg-gray-50 dark:hover:bg-gray-800/30 transition-colors", r.leak && "bg-red-50/30 dark:bg-red-950/20")}>
                  <td className="px-4 py-2.5 font-mono text-gray-500">{r.reading_time.slice(0,5)}</td>
                  <td className="px-4 py-2.5 font-medium text-gray-900 dark:text-gray-100">{r.pipe_id}</td>
                  <td className="px-4 py-2.5 text-gray-500">{r.zone_id}</td>
                  <td className="px-4 py-2.5 font-mono text-purple-600">{r.frequency_hz.toFixed(1)}</td>
                  <td className="px-4 py-2.5 font-mono text-gray-600 dark:text-gray-400">{r.pressure_bar}</td>
                  <td className="px-4 py-2.5">
                    <div className="flex items-center gap-1.5">
                      <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: r.anomaly_score > 0.7 ? "#ef4444" : r.anomaly_score > 0.4 ? "#f59e0b" : "#22c55e" }} />
                      <span className="font-mono">{r.anomaly_score.toFixed(2)}</span>
                    </div>
                  </td>
                  <td className="px-4 py-2.5"><SeverityBadge severity={r.severity_pct} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}