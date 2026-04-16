"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { Building2, Users, GraduationCap, Handshake, Plus, Clock, AlertCircle, CheckCircle2, TrendingUp } from "lucide-react";
import { formatDate } from "@/lib/utils";
import { ACTIVITY_TYPES } from "@/lib/constants";

interface DashboardData {
  monthTotal: number;
  counts: Record<string, number>;
  pending: number;
  weekActivities: Array<{
    id: string; date: string; type: string; status: string;
    locations: string; university: { name: string };
  }>;
}

const typeIcons: Record<string, React.ElementType> = {
  COLLEGE_VISIT: Building2,
  AGENT_MEETING: Handshake,
  SEMINAR_EVENT: Users,
  TRAINING: GraduationCap,
};

export default function ICRDashboard() {
  const { data: session } = useSession();
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/dashboard")
      .then((r) => r.json())
      .then((d) => { setData(d); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  const today = new Date().toISOString().split("T")[0];
  const todayActivity = data?.weekActivities?.find(
    (a) => a.date.split("T")[0] === today
  );

  const statCards = [
    { label: "College Visits", key: "COLLEGE_VISIT", icon: Building2, color: "#2563eb", bg: "rgba(37,99,235,0.08)" },
    { label: "Agent Meetings", key: "AGENT_MEETING", icon: Handshake, color: "#7c3aed", bg: "rgba(124,58,237,0.08)" },
    { label: "Seminars / Events", key: "SEMINAR_EVENT", icon: Users, color: "#059669", bg: "rgba(5,150,105,0.08)" },
    { label: "Trainings", key: "TRAINING", icon: GraduationCap, color: "#d97706", bg: "rgba(217,119,6,0.08)" },
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="spinner" />
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Welcome + CTA */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold" style={{ color: "#000000" }}>
            Good {new Date().getHours() < 12 ? "morning" : new Date().getHours() < 17 ? "afternoon" : "evening"},{" "}
            <span className="gradient-text">{session?.user?.name?.split(" ")[0]}</span> 👋
          </h1>
          <p className="text-sm mt-1" style={{ color: "var(--text-secondary)" }}>
            {new Date().toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
          </p>
        </div>
        <Link href="/icr/activity/new" className="btn-primary whitespace-nowrap">
          <Plus size={16} />
          Log Today&apos;s Activity
        </Link>
      </div>

      {/* Today banner */}
      {!todayActivity ? (
        <div
          className="flex items-center gap-4 px-5 py-4 rounded-xl"
          style={{ background: "#fffbeb", border: "1px solid #fef3c7" }}
        >
          <AlertCircle size={20} style={{ color: "#d97706", flexShrink: 0 }} />
          <div className="flex-1">
            <p className="text-sm font-medium" style={{ color: "#92400e" }}>No activity logged today</p>
            <p className="text-xs mt-0.5" style={{ color: "var(--text-secondary)" }}>
              Don&apos;t forget to log your activities before end of day.
            </p>
          </div>
          <Link href="/icr/activity/new" className="btn-primary text-xs px-3 py-2">Log Now</Link>
        </div>
      ) : (
        <div
          className="flex items-center gap-4 px-5 py-4 rounded-xl"
          style={{ background: "#ecfdf5", border: "1px solid #d1fae5" }}
        >
          <CheckCircle2 size={20} style={{ color: "#059669", flexShrink: 0 }} />
          <div>
            <p className="text-sm font-medium" style={{ color: "#065f46" }}>Today&apos;s activity logged ✓</p>
            <p className="text-xs mt-0.5" style={{ color: "var(--text-secondary)" }}>
              {ACTIVITY_TYPES[todayActivity.type as keyof typeof ACTIVITY_TYPES]?.label} — Status: {todayActivity.status}
            </p>
          </div>
        </div>
      )}

      {/* Stats */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-semibold uppercase tracking-wider" style={{ color: "var(--text-muted)" }}>
            This Month
          </h2>
          <span className="text-xs px-2 py-1 rounded-full" style={{ background: "var(--gresham-red-subtle)", color: "var(--gresham-primary)" }}>
            {data?.monthTotal || 0} total activities
          </span>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {statCards.map((card) => {
            const Icon = card.icon;
            const count = data?.counts?.[card.key] || 0;
            return (
              <div key={card.key} className="stat-card">
                <div className="flex items-center justify-between mb-3">
                  <div
                    className="w-9 h-9 rounded-lg flex items-center justify-center"
                    style={{ background: card.bg }}
                  >
                    <Icon size={18} style={{ color: card.color }} />
                  </div>
                  <TrendingUp size={14} style={{ color: "var(--text-muted)" }} />
                </div>
                <div className="text-2xl font-bold" style={{ color: "#000000" }}>{count}</div>
                <div className="text-xs mt-1" style={{ color: "var(--text-secondary)" }}>{card.label}</div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Pending + Recent side by side */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Pending */}
        <div className="glass-card p-5">
          <div className="flex items-center gap-2 mb-4">
            <Clock size={16} style={{ color: "#d97706" }} />
            <h3 className="text-sm font-semibold" style={{ color: "#000000" }}>Pending Approval</h3>
            {data?.pending ? (
              <span
                className="ml-auto text-xs px-2 py-0.5 rounded-full font-bold"
                style={{ background: "#fffbeb", color: "#d97706" }}
              >
                {data.pending}
              </span>
            ) : null}
          </div>
          {data?.pending === 0 ? (
            <p className="text-sm text-center py-6" style={{ color: "var(--text-muted)" }}>
              All caught up! ✓
            </p>
          ) : (
            <p className="text-sm" style={{ color: "var(--text-secondary)" }}>
              You have <span style={{ color: "#000000", fontWeight: 600 }}>{data?.pending}</span> submitted activities awaiting manager approval.
            </p>
          )}
          <Link href="/icr/calendar" className="btn-secondary w-full justify-center mt-4 text-xs">
            View Calendar
          </Link>
        </div>

        {/* Recent activities */}
        <div className="glass-card p-5 lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold" style={{ color: "#000000" }}>Recent Activities</h3>
            <Link href="/icr/calendar" className="text-xs" style={{ color: "var(--gresham-primary)" }}>View all →</Link>
          </div>
          {!data?.weekActivities?.length ? (
            <p className="text-sm text-center py-6" style={{ color: "var(--text-muted)" }}>No recent activities found</p>
          ) : (
            <div className="space-y-2">
              {data.weekActivities.slice(0, 5).map((act) => (
                <Link
                  key={act.id}
                  href={`/icr/activity/${act.id}`}
                  className="flex items-center justify-between p-3 rounded-lg transition-colors group"
                  style={{ background: "#fafafa", border: "1px solid #f0f0f0" }}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className="w-8 h-8 rounded-lg flex items-center justify-center"
                      style={{ background: "#f0f0f0" }}
                    >
                      {(() => { const Icon = typeIcons[act.type] || Building2; return <Icon size={14} style={{ color: "var(--text-secondary)" }} />; })()}
                    </div>
                    <div>
                      <div className="text-xs font-medium" style={{ color: "#000000" }}>
                        {ACTIVITY_TYPES[act.type as keyof typeof ACTIVITY_TYPES]?.label}
                      </div>
                      <div className="text-xs mt-0.5" style={{ color: "var(--text-muted)" }}>
                        {formatDate(act.date)}
                      </div>
                    </div>
                  </div>
                  <span className={`badge badge-${act.status.toLowerCase()}`}>{act.status}</span>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
