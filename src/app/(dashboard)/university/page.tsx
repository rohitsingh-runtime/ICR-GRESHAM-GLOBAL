"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { Shield, TrendingUp, BarChart3, Info } from "lucide-react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

interface DashboardData {
  total: number;
  typeCounts: Record<string, number>;
  trend: { month: string; count: number }[];
}

export default function UniversityDashboard() {
  const { data: session } = useSession();
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/dashboard").then(r => r.json()).then(d => { setData(d); setLoading(false); });
  }, []);

  const CustomTooltipStyle = {
    contentStyle: { background: "#ffffff", border: "1px solid #e5e5e5", borderRadius: "8px", color: "#000000", fontSize: "12px" },
    labelStyle: { color: "#606161" },
  };

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="spinner" />
    </div>
  );

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold" style={{ color: "#000000" }}>{session?.user?.universityName}</h1>
          <p className="text-sm mt-1" style={{ color: "var(--text-secondary)" }}>
            Partner University Performance — {new Date().toLocaleDateString("en-IN", { month: "long", year: "numeric" })}
          </p>
        </div>
        <div
          className="flex items-center gap-2 px-3 py-2 rounded-lg text-xs"
          style={{ background: "rgba(16,185,129,0.1)", color: "#6ee7b7", border: "1px solid rgba(16,185,129,0.2)" }}
        >
          <Shield size={13} /> Read Only
        </div>
      </div>

      {/* Privacy notice */}
      <div
        className="flex items-start gap-3 px-4 py-3 rounded-lg text-sm"
        style={{ background: "#eff6ff", border: "1px solid #dbeafe", color: "var(--text-secondary)" }}
      >
        <Info size={16} style={{ color: "#2563eb", flexShrink: 0, marginTop: 1 }} />
        <span>This dashboard shows aggregated activity data for your university. Individual ICR details are not shared.</span>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Total Activities", value: data?.total || 0, color: "var(--gresham-primary)", bg: "var(--gresham-red-subtle)" },
          { label: "College Visits", value: data?.typeCounts?.COLLEGE_VISIT || 0, color: "#2563eb", bg: "rgba(37,99,235,0.08)" },
          { label: "Seminars / Events", value: data?.typeCounts?.SEMINAR_EVENT || 0, color: "#059669", bg: "rgba(5,150,105,0.08)" },
          { label: "Trainings", value: data?.typeCounts?.TRAINING || 0, color: "#d97706", bg: "rgba(217,119,6,0.08)" },
        ].map((s) => (
          <div key={s.label} className="stat-card">
            <div className="text-2xl font-bold mb-1" style={{ color: s.color }}>{s.value}</div>
            <div className="text-xs" style={{ color: "var(--text-secondary)" }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Trend */}
      <div className="glass-card p-5">
        <h3 className="text-sm font-semibold mb-4 flex items-center gap-2" style={{ color: "#000000" }}>
          <TrendingUp size={15} style={{ color: "var(--gresham-primary)" }} /> 6-Month Activity Trend
        </h3>
        <ResponsiveContainer width="100%" height={220}>
          <LineChart data={data?.trend || []}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis dataKey="month" tick={{ fill: "#606161", fontSize: 11 }} axisLine={{ stroke: "#e5e5e5" }} />
            <YAxis tick={{ fill: "#606161", fontSize: 11 }} axisLine={{ stroke: "#e5e5e5" }} />
            <Tooltip {...CustomTooltipStyle} />
            <Line type="monotone" dataKey="count" stroke="var(--gresham-primary)" strokeWidth={2} dot={{ fill: "var(--gresham-primary)", r: 3 }} name="Activities" />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Activity breakdown */}
      <div className="glass-card p-5">
        <h3 className="text-sm font-semibold mb-4 flex items-center gap-2" style={{ color: "#000000" }}>
          <BarChart3 size={15} style={{ color: "#7c3aed" }} /> Activity Breakdown This Month
        </h3>
        <div className="space-y-3">
          {[
            { label: "College Visits", key: "COLLEGE_VISIT", color: "#3b82f6" },
            { label: "Agent Meetings", key: "AGENT_MEETING", color: "#8b5cf6" },
            { label: "Seminars / Events", key: "SEMINAR_EVENT", color: "#10b981" },
            { label: "Trainings", key: "TRAINING", color: "#f59e0b" },
          ].map((t) => {
            const count = data?.typeCounts?.[t.key] || 0;
            const total = data?.total || 1;
            const pct = Math.round((count / total) * 100);
            return (
              <div key={t.key} className="flex items-center gap-4">
                <span className="text-sm w-36 flex-shrink-0" style={{ color: "var(--text-secondary)" }}>{t.label}</span>
                <div className="flex-1 progress-bar">
                  <div className="progress-fill" style={{ width: `${pct}%`, background: t.color }} />
                </div>
                <span className="text-sm font-semibold w-8 text-right" style={{ color: t.color }}>{count}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
