"use client";

import { useEffect, useState } from "react";
import { MONTHS } from "@/lib/constants";
import { Download, FileText, Table } from "lucide-react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

interface University { id: string; name: string; }

export default function ReportsPage() {
  const [universities, setUniversities] = useState<University[]>([]);
  const [selectedUni, setSelectedUni] = useState("all");
  const now = new Date();
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [year, setYear] = useState(now.getFullYear());
  const [reportData, setReportData] = useState<{
    summary: { total: number; collegeVisits: number; agentMeetings: number; seminars: number; trainings: number };
    trend: { date: string; count: number }[];
    byICR?: { name: string; total: number }[];
  } | null>(null);
  const [loading, setLoading] = useState(false);
  const [generating, setGenerating] = useState(false);

  useEffect(() => {
    fetch("/api/activities?limit=1")
      .then(r => r.json())
      .then(() => {
        // Fetch universities list
        fetch("/api/dashboard").then(r => r.json()).then(d => {
          if (d.uniStats) setUniversities(d.uniStats.map((u: { id: string; name: string }) => ({ id: u.id, name: u.name })));
        });
      });
  }, []);

  const generateReport = async () => {
    setGenerating(true);
    const params = new URLSearchParams({ month: String(month), year: String(year) });
    if (selectedUni !== "all") params.set("universityId", selectedUni);

    const from = new Date(year, month - 1, 1).toISOString();
    const to = new Date(year, month, 0, 23, 59, 59).toISOString();
    const res = await fetch(`/api/activities?from=${from}&to=${to}&limit=500${selectedUni !== "all" ? `&universityId=${selectedUni}` : ""}`);
    const data = await res.json();
    const acts = data.activities || [];

    const summary = {
      total: acts.length,
      collegeVisits: acts.filter((a: { type: string }) => a.type === "COLLEGE_VISIT").length,
      agentMeetings: acts.filter((a: { type: string }) => a.type === "AGENT_MEETING").length,
      seminars: acts.filter((a: { type: string }) => a.type === "SEMINAR_EVENT").length,
      trainings: acts.filter((a: { type: string }) => a.type === "TRAINING").length,
    };

    // By day trend
    const byDay: Record<string, number> = {};
    for (const a of acts) {
      const d = a.date.split("T")[0];
      byDay[d] = (byDay[d] || 0) + 1;
    }
    const trend = Object.entries(byDay).sort(([a], [b]) => a.localeCompare(b)).map(([date, count]) => ({ date: date.slice(5), count }));

    // By ICR
    const byICR: Record<string, number> = {};
    for (const a of acts) {
      byICR[a.user.name] = (byICR[a.user.name] || 0) + 1;
    }
    const byICRArr = Object.entries(byICR).map(([name, total]) => ({ name, total })).sort((a, b) => b.total - a.total);

    setReportData({ summary, trend, byICR: byICRArr });
    setGenerating(false);
  };

  const downloadCSV = () => {
    if (!reportData) return;
    const rows = [
      ["Metric", "Value"],
      ["Total Activities", reportData.summary.total],
      ["College Visits", reportData.summary.collegeVisits],
      ["Agent Meetings", reportData.summary.agentMeetings],
      ["Seminars / Events", reportData.summary.seminars],
      ["Trainings", reportData.summary.trainings],
    ];
    const csv = rows.map(r => r.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `gresham-report-${MONTHS[month - 1]}-${year}.csv`;
    a.click();
  };

  const CustomTooltipStyle = {
    contentStyle: { background: "#ffffff", border: "1px solid #e5e5e5", borderRadius: "8px", color: "#000000", fontSize: "12px" },
    labelStyle: { color: "#606161" },
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center gap-3 mb-6">
        <Link href="/executive" className="btn-secondary px-3 py-2"><ArrowLeft size={16} /></Link>
        <div>
          <h1 className="text-xl font-bold" style={{ color: "#000000" }}>Generate Report</h1>
          <p className="text-sm" style={{ color: "var(--text-secondary)" }}>Monthly performance reports by university</p>
        </div>
      </div>

      {/* Config */}
      <div className="glass-card p-5">
        <h3 className="text-sm font-semibold mb-4" style={{ color: "#000000" }}>Report Configuration</h3>
        <div className="grid sm:grid-cols-3 gap-4">
          <div>
            <label className="form-label">University</label>
            <select className="form-input" value={selectedUni} onChange={e => setSelectedUni(e.target.value)}>
              <option value="all">All Universities</option>
              {universities.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
            </select>
          </div>
          <div>
            <label className="form-label">Month</label>
            <select className="form-input" value={month} onChange={e => setMonth(Number(e.target.value))}>
              {MONTHS.map((m, i) => <option key={m} value={i + 1}>{m}</option>)}
            </select>
          </div>
          <div>
            <label className="form-label">Year</label>
            <select className="form-input" value={year} onChange={e => setYear(Number(e.target.value))}>
              {[now.getFullYear() - 1, now.getFullYear()].map(y => <option key={y} value={y}>{y}</option>)}
            </select>
          </div>
        </div>
        <button onClick={generateReport} disabled={generating} className="btn-primary mt-4">
          {generating ? (
            <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" /></svg>
          ) : <FileText size={15} />}
          Generate Report
        </button>
      </div>

      {/* Report output */}
      {reportData && (
        <div className="space-y-4 animate-fade-in-up">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold" style={{ color: "#000000" }}>
              Report: {MONTHS[month - 1]} {year}
              {selectedUni !== "all" && ` — ${universities.find(u => u.id === selectedUni)?.name}`}
            </h3>
            <button onClick={downloadCSV} className="btn-secondary text-xs">
              <Download size={14} /> Export CSV
            </button>
          </div>

          {/* Summary */}
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            {[
              { label: "Total", value: reportData.summary.total, color: "var(--gresham-primary)" },
              { label: "College Visits", value: reportData.summary.collegeVisits, color: "#3b82f6" },
              { label: "Agent Meetings", value: reportData.summary.agentMeetings, color: "#8b5cf6" },
              { label: "Seminars", value: reportData.summary.seminars, color: "#10b981" },
              { label: "Trainings", value: reportData.summary.trainings, color: "#f59e0b" },
            ].map((s) => (
              <div key={s.label} className="stat-card text-center">
                <div className="text-2xl font-bold" style={{ color: s.color }}>{s.value}</div>
                <div className="text-xs mt-1" style={{ color: "var(--text-secondary)" }}>{s.label}</div>
              </div>
            ))}
          </div>

          {/* Trend chart */}
          <div className="glass-card p-5">
            <h4 className="text-xs font-semibold uppercase tracking-wider mb-4" style={{ color: "var(--text-muted)" }}>Daily Activity Trend</h4>
            <ResponsiveContainer width="100%" height={180}>
              <LineChart data={reportData.trend}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="date" tick={{ fill: "#606161", fontSize: 10 }} axisLine={{ stroke: "#e5e5e5" }} />
                <YAxis tick={{ fill: "#606161", fontSize: 10 }} axisLine={{ stroke: "#e5e5e5" }} />
                <Tooltip {...CustomTooltipStyle} />
                <Line type="monotone" dataKey="count" stroke="var(--gresham-primary)" strokeWidth={2} dot={{ fill: "var(--gresham-primary)", r: 2 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* ICR breakdown */}
          {reportData.byICR && reportData.byICR.length > 0 && (
            <div className="glass-card p-5">
              <h4 className="text-xs font-semibold uppercase tracking-wider mb-4" style={{ color: "var(--text-muted)" }}>ICR Breakdown</h4>
              <table className="data-table">
                <thead>
                  <tr><th>ICR Name</th><th className="text-right">Total Activities</th></tr>
                </thead>
                <tbody>
                  {reportData.byICR.map((icr) => (
                    <tr key={icr.name}>
                      <td>{icr.name}</td>
                      <td className="text-right font-bold" style={{ color: "var(--gresham-primary)" }}>{icr.total}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
