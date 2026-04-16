"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { ArrowLeft, Target, Save } from "lucide-react";
import { MONTHS } from "@/lib/constants";

interface TargetData {
  collegeVisits: number; agentMeetings: number; seminars: number; trainings: number;
}

export default function TargetsPage() {
  const { data: session } = useSession();
  const now = new Date();
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [year, setYear] = useState(now.getFullYear());
  const [targets, setTargets] = useState<TargetData>({ collegeVisits: 0, agentMeetings: 0, seminars: 0, trainings: 0 });
  const [actuals, setActuals] = useState<TargetData>({ collegeVisits: 0, agentMeetings: 0, seminars: 0, trainings: 0 });
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    fetch(`/api/targets?month=${month}&year=${year}`)
      .then(r => r.json())
      .then(d => {
        const t = d.targets?.[0];
        if (t) setTargets({ collegeVisits: t.collegeVisits, agentMeetings: t.agentMeetings, seminars: t.seminars, trainings: t.trainings });
        else setTargets({ collegeVisits: 0, agentMeetings: 0, seminars: 0, trainings: 0 });
      });
  }, [month, year]);

  const save = async () => {
    setSaving(true);
    await fetch("/api/targets", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        teamId: session?.user?.teamId,
        universityId: session?.user?.universityId,
        month, year, ...targets,
      }),
    });
    setSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  const fields = [
    { key: "collegeVisits" as const, label: "College Visits", color: "#3b82f6" },
    { key: "agentMeetings" as const, label: "Agent Meetings", color: "#8b5cf6" },
    { key: "seminars" as const, label: "Seminars / Events", color: "#10b981" },
    { key: "trainings" as const, label: "Trainings", color: "#f59e0b" },
  ];

  return (
    <div className="max-w-2xl mx-auto">
      <div className="flex items-center gap-3 mb-6">
        <Link href="/manager" className="btn-secondary px-3 py-2"><ArrowLeft size={16} /></Link>
        <div>
          <h1 className="text-xl font-bold" style={{ color: "#000000" }}>Set Monthly Targets</h1>
          <p className="text-sm" style={{ color: "var(--text-secondary)" }}>Define performance targets for your team</p>
        </div>
      </div>

      <div className="glass-card p-6 space-y-5">
        {/* Month/Year selector */}
        <div className="flex gap-3">
          <div className="flex-1">
            <label className="form-label">Month</label>
            <select className="form-input" value={month} onChange={e => setMonth(Number(e.target.value))}>
              {MONTHS.map((m, i) => <option key={m} value={i + 1}>{m}</option>)}
            </select>
          </div>
          <div className="flex-1">
            <label className="form-label">Year</label>
            <select className="form-input" value={year} onChange={e => setYear(Number(e.target.value))}>
              {[now.getFullYear() - 1, now.getFullYear(), now.getFullYear() + 1].map(y => (
                <option key={y} value={y}>{y}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="h-px" style={{ background: "var(--border)" }} />

        {/* Target fields */}
        {fields.map((f) => (
          <div key={f.key}>
            <label className="form-label" style={{ color: f.color }}>{f.label}</label>
            <input
              type="number"
              min={0}
              max={999}
              className="form-input"
              value={targets[f.key]}
              onChange={e => setTargets(prev => ({ ...prev, [f.key]: Number(e.target.value) }))}
            />
          </div>
        ))}

        {saved && (
          <div className="text-sm px-4 py-3 rounded-lg" style={{ background: "#ecfdf5", color: "#059669", border: "1px solid #d1fae5" }}>
            ✓ Targets saved successfully!
          </div>
        )}

        <button onClick={save} disabled={saving} className="btn-primary w-full justify-center">
          {saving ? (
            <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" /></svg>
          ) : <Save size={15} />}
          Save Targets
        </button>
      </div>
    </div>
  );
}
