"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { FileText, Globe, TrendingUp, Building2, Handshake, Users, GraduationCap, BarChart3 } from "lucide-react";
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, Legend,
} from "recharts";

interface UniStat {
  id: string; name: string; region: string; total: number; icrs: number;
  types: Record<string, number>;
}

interface DashboardData {
  uniStats: UniStat[];
  totalAll: number;
  trend: { month: string; count: number }[];
}

const COLORS = ["#3b82f6", "#8b5cf6", "#10b981", "#f59e0b"];

export default function ExecutiveDashboard() {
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

  const barData = data?.uniStats?.map(u => ({
    name: u.name.replace("University of ", "").replace("University ", ""),
    "College Visits": u.types.COLLEGE_VISIT || 0,
    "Agent Meetings": u.types.AGENT_MEETING || 0,
    "Seminars": u.types.SEMINAR_EVENT || 0,
    "Trainings": u.types.TRAINING || 0,
  })) || [];

  const CustomTooltipStyle = {
    contentStyle: { background: "#ffffff", border: "1px solid #e5e5e5", borderRadius: "8px", color: "#000000", fontSize: "12px" },
    labelStyle: { color: "#606161" },
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold" style={{ color: "#000000" }}>Executive Dashboard</h1>
          <p className="text-sm mt-1" style={{ color: "var(--text-secondary)" }}>
            Performance across all universities — {new Date().toLocaleDateString("en-IN", { month: "long", year: "numeric" })}
          </p>
        </div>
        <Link href="/executive/reports" className="btn-primary">
          <FileText size={15} /> Generate Report
        </Link>
      </div>

      {/* Top KPI */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Total Activities (Month)", value: data?.totalAll || 0, icon: BarChart3, color: "var(--gresham-primary)", bg: "var(--gresham-red-subtle)" },
          { label: "Universities", value: data?.uniStats?.length || 0, icon: Globe, color: "#7c3aed", bg: "rgba(124,58,237,0.08)" },
          { label: "Active ICRs", value: data?.uniStats?.reduce((s, u) => s + u.icrs, 0) || 0, icon: Users, color: "#059669", bg: "rgba(5,150,105,0.08)" },
          { label: "Avg/University", value: data?.uniStats?.length ? Math.round((data.totalAll) / data.uniStats.length) : 0, icon: TrendingUp, color: "#d97706", bg: "rgba(217,119,6,0.08)" },
        ].map((s) => {
          const Icon = s.icon;
          return (
            <div key={s.label} className="stat-card">
              <div className="flex items-center justify-between mb-3">
                <div className="w-9 h-9 rounded-lg flex items-center justify-center" style={{ background: s.bg }}>
                  <Icon size={18} style={{ color: s.color }} />
                </div>
              </div>
              <div className="text-2xl font-bold" style={{ color: "#000000" }}>{s.value}</div>
              <div className="text-xs mt-1" style={{ color: "var(--text-secondary)" }}>{s.label}</div>
            </div>
          );
        })}
      </div>

      {/* Charts row */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Trend line */}
        <div className="glass-card p-5">
          <h3 className="text-sm font-semibold mb-4 flex items-center gap-2" style={{ color: "#000000" }}>
            <TrendingUp size={15} style={{ color: "var(--gresham-primary)" }} /> 6-Month Activity Trend
          </h3>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={data?.trend || []}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="month" tick={{ fill: "#606161", fontSize: 11 }} axisLine={{ stroke: "#e5e5e5" }} />
              <YAxis tick={{ fill: "#606161", fontSize: 11 }} axisLine={{ stroke: "#e5e5e5" }} />
              <Tooltip {...CustomTooltipStyle} />
              <Line type="monotone" dataKey="count" stroke="var(--gresham-primary)" strokeWidth={2} dot={{ fill: "var(--gresham-primary)", r: 3 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* University comparison bar chart */}
        <div className="glass-card p-5">
          <h3 className="text-sm font-semibold mb-4 flex items-center gap-2" style={{ color: "#000000" }}>
            <BarChart3 size={15} style={{ color: "#7c3aed" }} /> University Comparison
          </h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={barData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="name" tick={{ fill: "#606161", fontSize: 10 }} axisLine={{ stroke: "#e5e5e5" }} />
              <YAxis tick={{ fill: "#606161", fontSize: 11 }} axisLine={{ stroke: "#e5e5e5" }} />
              <Tooltip {...CustomTooltipStyle} />
              <Legend wrapperStyle={{ fontSize: "11px", color: "#606161" }} />
              <Bar dataKey="College Visits" fill="#3b82f6" radius={[3, 3, 0, 0]} />
              <Bar dataKey="Seminars" fill="#10b981" radius={[3, 3, 0, 0]} />
              <Bar dataKey="Trainings" fill="#f59e0b" radius={[3, 3, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* University cards */}
      <div>
        <h3 className="text-sm font-semibold uppercase tracking-wider mb-4" style={{ color: "var(--text-muted)" }}>
          University Performance — This Month
        </h3>
        <div className="grid lg:grid-cols-2 gap-4">
          {data?.uniStats?.map((u, i) => (
            <div key={u.id} className="glass-card p-5">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div
                    className="w-9 h-9 rounded-lg flex items-center justify-center text-white font-bold text-sm"
                    style={{ background: `linear-gradient(135deg, ${COLORS[i % 4]}, ${COLORS[(i + 1) % 4]})` }}
                  >
                    {u.name.charAt(0)}
                  </div>
                  <div>
                    <div className="text-sm font-semibold" style={{ color: "#000000" }}>{u.name}</div>
                    <div className="text-xs" style={{ color: "var(--text-muted)" }}>{u.region} · {u.icrs} ICRs</div>
                  </div>
                </div>
                <span className="text-xl font-bold" style={{ color: COLORS[i % 4] }}>{u.total}</span>
              </div>
              <div className="grid grid-cols-4 gap-2">
                {[
                  { label: "Visits", key: "COLLEGE_VISIT", color: "#3b82f6" },
                  { label: "Meetings", key: "AGENT_MEETING", color: "#8b5cf6" },
                  { label: "Seminars", key: "SEMINAR_EVENT", color: "#10b981" },
                  { label: "Trainings", key: "TRAINING", color: "#f59e0b" },
                ].map((t) => (
                  <div key={t.key} className="text-center px-2 py-2 rounded-lg" style={{ background: "#f9f9f9" }}>
                    <div className="text-base font-bold" style={{ color: t.color }}>{u.types[t.key] || 0}</div>
                    <div className="text-xs" style={{ color: "var(--text-muted)", fontSize: "9px" }}>{t.label}</div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
