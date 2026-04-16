"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { CheckSquare, Target, Building2, Handshake, Users, GraduationCap, TrendingUp, Clock, Award } from "lucide-react";

interface TeamMember {
  id: string; name: string;
  activities: Record<string, number>;
}

interface DashboardData {
  pending: number;
  approvedMonth: number;
  teamMembers: TeamMember[];
  typeCounts: Record<string, number>;
  targets: { collegeVisits: number; agentMeetings: number; seminars: number; trainings: number } | null;
}

const typeConfig = [
  { key: "COLLEGE_VISIT", label: "College Visits", icon: Building2, color: "#2563eb", bg: "rgba(37,99,235,0.08)", targetKey: "collegeVisits" as const },
  { key: "AGENT_MEETING", label: "Agent Meetings", icon: Handshake, color: "#7c3aed", bg: "rgba(124,58,237,0.08)", targetKey: "agentMeetings" as const },
  { key: "SEMINAR_EVENT", label: "Seminars", icon: Users, color: "#059669", bg: "rgba(5,150,105,0.08)", targetKey: "seminars" as const },
  { key: "TRAINING", label: "Trainings", icon: GraduationCap, color: "#d97706", bg: "rgba(217,119,6,0.08)", targetKey: "trainings" as const },
];

export default function ManagerDashboard() {
  const { data: session } = useSession();
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/dashboard").then(r => r.json()).then(d => { setData(d); setLoading(false); });
  }, []);

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="spinner" />
    </div>
  );

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold" style={{ color: "#000000" }}>Team Dashboard</h1>
          <p className="text-sm mt-1" style={{ color: "var(--text-secondary)" }}>
            {session?.user?.universityName} — {new Date().toLocaleDateString("en-IN", { month: "long", year: "numeric" })}
          </p>
        </div>
        <div className="flex gap-3">
          <Link href="/manager/approvals" className="btn-primary">
            <CheckSquare size={15} /> Approvals
            {data?.pending ? (
              <span className="ml-1 px-1.5 py-0.5 rounded-full text-xs font-bold" style={{ background: "rgba(255,255,255,0.2)" }}>
                {data.pending}
              </span>
            ) : null}
          </Link>
          <Link href="/manager/targets" className="btn-secondary">
            <Target size={15} /> Targets
          </Link>
        </div>
      </div>

      {(data?.pending || 0) > 0 && (
        <div className="flex items-center gap-4 px-5 py-4 rounded-xl" style={{ background: "#fffbeb", border: "1px solid #fef3c7" }}>
          <Clock size={20} style={{ color: "#d97706" }} />
          <div className="flex-1">
            <p className="text-sm font-medium" style={{ color: "#92400e" }}>
              {data?.pending} activities pending your approval
            </p>
          </div>
          <Link href="/manager/approvals" className="btn-primary text-xs px-3 py-2">Review Now</Link>
        </div>
      )}

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {typeConfig.map((tc) => {
          const actual = data?.typeCounts?.[tc.key] || 0;
          const target = data?.targets?.[tc.targetKey] || 0;
          const pct = target > 0 ? Math.min(100, Math.round((actual / target) * 100)) : 0;
          const Icon = tc.icon;
          return (
            <div key={tc.key} className="stat-card">
              <div className="flex items-center justify-between mb-3">
                <div className="w-9 h-9 rounded-lg flex items-center justify-center" style={{ background: tc.bg }}>
                  <Icon size={18} style={{ color: tc.color }} />
                </div>
                {target > 0 && (
                  <span className="text-xs font-semibold" style={{ color: pct >= 80 ? "#059669" : pct >= 50 ? "#d97706" : "#dc2626" }}>
                    {pct}%
                  </span>
                )}
              </div>
              <div className="text-2xl font-bold" style={{ color: "#000000" }}>{actual}</div>
              <div className="text-xs mt-0.5" style={{ color: "var(--text-secondary)" }}>{tc.label}</div>
              {target > 0 && (
                <div className="mt-2">
                  <div className="progress-bar">
                    <div
                      className="progress-fill"
                      style={{ width: `${pct}%`, background: pct >= 80 ? "#059669" : pct >= 50 ? "#d97706" : "#dc2626" }}
                    />
                  </div>
                  <div className="text-xs mt-1" style={{ color: "var(--text-muted)" }}>Target: {target}</div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="glass-card p-5">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Award size={16} style={{ color: "var(--gresham-primary)" }} />
            <h3 className="text-sm font-semibold" style={{ color: "#000000" }}>Team Performance This Month</h3>
          </div>
          <span className="text-xs" style={{ color: "var(--text-muted)" }}>{data?.teamMembers?.length || 0} ICRs</span>
        </div>
        <div className="overflow-x-auto">
          <table className="data-table">
            <thead>
              <tr>
                <th>ICR Name</th>
                <th className="text-center">College Visits</th>
                <th className="text-center">Agent Meetings</th>
                <th className="text-center">Seminars</th>
                <th className="text-center">Trainings</th>
                <th className="text-center">Total</th>
              </tr>
            </thead>
            <tbody>
              {data?.teamMembers?.map((m) => {
                const total = Object.values(m.activities).reduce((s, v) => s + v, 0);
                return (
                  <tr key={m.id}>
                    <td>
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-full flex items-center justify-center text-white text-xs font-bold" style={{ background: "var(--gresham-primary)" }}>
                          {m.name.charAt(0)}
                        </div>
                        {m.name}
                      </div>
                    </td>
                    <td className="text-center">{m.activities.COLLEGE_VISIT || 0}</td>
                    <td className="text-center">{m.activities.AGENT_MEETING || 0}</td>
                    <td className="text-center">{m.activities.SEMINAR_EVENT || 0}</td>
                    <td className="text-center">{m.activities.TRAINING || 0}</td>
                    <td className="text-center">
                      <span className="font-bold" style={{ color: "var(--gresham-primary)" }}>{total}</span>
                    </td>
                  </tr>
                );
              })}
              {!data?.teamMembers?.length && (
                <tr><td colSpan={6} className="text-center py-8" style={{ color: "var(--text-muted)" }}>No team data available</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
