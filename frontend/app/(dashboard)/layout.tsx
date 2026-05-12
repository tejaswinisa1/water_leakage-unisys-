"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { UserButton, useUser } from "@clerk/nextjs";
import {
  LayoutDashboard,
  AlertTriangle,
  GitBranch,
  BarChart3,
  Settings,
  Menu,
  X,
  Droplets,
  Bell,
  ChevronRight,
  Brain,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useRealTimeAlerts } from "@/hooks/useRealTimeAlerts";
import { ThemeToggle } from "@/components/ui/ThemeToggle";

const navItems = [
  { href: "/dashboard",   label: "Dashboard",    icon: LayoutDashboard },
  { href: "/ai-monitor",  label: "AI Monitor",   icon: Brain, badge: false },
  { href: "/alerts",      label: "Leak Alerts",  icon: AlertTriangle, badge: true },
  { href: "/pipes",       label: "Pipe Monitor", icon: GitBranch },
  { href: "/analytics",   label: "Analytics",    icon: BarChart3 },
  { href: "/settings",    label: "Settings",     icon: Settings },
];

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const pathname = usePathname();
  const { user } = useUser();
  const { activeCount } = useRealTimeAlerts(true);

  return (
    <div className="min-h-screen flex" style={{ backgroundColor: "rgb(var(--bg-secondary))" }}>

      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* ── Sidebar ─────────────────────────────────────────────────────────── */}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 w-64 flex flex-col border-r transition-transform duration-300",
          "lg:translate-x-0 lg:static lg:z-auto",
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        )}
        style={{
          backgroundColor: "rgb(var(--sidebar-bg))",
          borderColor: "rgb(var(--border))",
        }}
      >
        {/* Logo */}
        <div
          className="flex items-center gap-3 px-4 py-4 border-b"
          style={{ borderColor: "rgb(var(--border-subtle))" }}
        >
          <div className="w-9 h-9 bg-brand-600 rounded-xl flex items-center justify-center flex-shrink-0">
            <Droplets className="w-5 h-5 text-white" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-bold truncate" style={{ color: "rgb(var(--text-primary))" }}>
              Digital Stethoscope
            </p>
            <p className="text-xs" style={{ color: "rgb(var(--text-muted))" }}>
              Leak Detection AI
            </p>
          </div>
          <button
            className="ml-auto lg:hidden"
            style={{ color: "rgb(var(--text-muted))" }}
            onClick={() => setSidebarOpen(false)}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Live indicator */}
        <div
          className="mx-4 mt-3 mb-1 px-3 py-2 rounded-lg flex items-center gap-2"
          style={{ backgroundColor: "rgb(var(--bg-tertiary))" }}
        >
          <span className="live-dot" />
          <span className="text-xs font-medium text-success-600 dark:text-success-500">
            System Online
          </span>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 py-2 space-y-0.5 overflow-y-auto scrollbar-thin">
          {navItems.map((item) => {
            const isActive =
              pathname === item.href ||
              (item.href !== "/dashboard" && pathname.startsWith(item.href));

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setSidebarOpen(false)}
                className={cn(
                  "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all group relative",
                  isActive
                    ? "bg-brand-600/10 text-brand-600 dark:bg-brand-500/15 dark:text-brand-400 font-medium"
                    : "hover:bg-[rgb(var(--bg-tertiary))]"
                )}
                style={!isActive ? { color: "rgb(var(--text-secondary))" } : undefined}
              >
                <item.icon
                  size={18}
                  className={cn(
                    "flex-shrink-0 transition-colors",
                    isActive
                      ? "text-brand-600 dark:text-brand-400"
                      : "text-[rgb(var(--text-muted))]"
                  )}
                />
                <span className="flex-1">{item.label}</span>

                {/* Alert badge */}
                {item.badge && activeCount > 0 && (
                  <span className="w-5 h-5 bg-danger-500 text-white text-xs font-bold rounded-full flex items-center justify-center">
                    {activeCount > 9 ? "9+" : activeCount}
                  </span>
                )}
                {isActive && !item.badge && (
                  <ChevronRight className="w-3.5 h-3.5 text-brand-400" />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Theme toggle + user */}
        <div
          className="px-4 py-3 border-t space-y-3"
          style={{ borderColor: "rgb(var(--border-subtle))" }}
        >
          {/* 3-way theme switcher */}
          <ThemeToggle variant="segmented" className="w-full" />

          {/* User row */}
          <div className="flex items-center gap-3">
            <UserButton
              afterSignOutUrl="/sign-in"
              appearance={{ elements: { avatarBox: "w-8 h-8" } }}
            />
            <div className="min-w-0 flex-1">
              <p
                className="text-xs font-medium truncate"
                style={{ color: "rgb(var(--text-primary))" }}
              >
                {user?.fullName ?? user?.emailAddresses[0]?.emailAddress ?? "User"}
              </p>
              <p className="text-xs truncate" style={{ color: "rgb(var(--text-muted))" }}>
                {user?.emailAddresses[0]?.emailAddress}
              </p>
            </div>
          </div>
        </div>
      </aside>

      {/* ── Main ────────────────────────────────────────────────────────────── */}
      <div className="flex-1 flex flex-col min-w-0">

        {/* Top bar */}
        <header
          className="sticky top-0 z-30 px-4 py-3 flex items-center gap-3 border-b"
          style={{
            backgroundColor: "rgb(var(--header-bg))",
            borderColor: "rgb(var(--border))",
          }}
        >
          <button
            className="lg:hidden p-1.5 rounded-lg transition-colors hover:bg-[rgb(var(--bg-tertiary))]"
            style={{ color: "rgb(var(--text-muted))" }}
            onClick={() => setSidebarOpen(true)}
          >
            <Menu className="w-5 h-5" />
          </button>

          <div className="flex-1 min-w-0">
            <h1
              className="text-sm font-semibold truncate"
              style={{ color: "rgb(var(--text-primary))" }}
            >
              {navItems.find(
                (n) =>
                  pathname === n.href ||
                  (n.href !== "/dashboard" && pathname.startsWith(n.href))
              )?.label ?? "Dashboard"}
            </h1>
          </div>

          <div className="flex items-center gap-1">
            {/* Icon theme toggle for header (mobile-friendly) */}
            <ThemeToggle variant="icon" />

            {/* Alert bell */}
            <Link
              href="/alerts"
              className="relative p-2 rounded-lg transition-colors hover:bg-[rgb(var(--bg-tertiary))]"
              style={{ color: "rgb(var(--text-muted))" }}
            >
              <Bell className="w-5 h-5" />
              {activeCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-danger-500 text-white text-xs font-bold rounded-full flex items-center justify-center">
                  {activeCount > 9 ? "9+" : activeCount}
                </span>
              )}
            </Link>

            {/* Clerk user button (desktop only — sidebar has it too) */}
            <div className="hidden lg:block ml-1">
              <UserButton
                afterSignOutUrl="/sign-in"
                appearance={{ elements: { avatarBox: "w-8 h-8" } }}
              />
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-auto">
          <div className="max-w-7xl mx-auto p-4 lg:p-6 animate-fade-in">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
