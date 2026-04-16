"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, XCircle, ChevronDown, ChevronUp, Building2, Handshake, Users, GraduationCap } from "lucide-react";
import { formatDate, getActivityTypeColor } from "@/lib/utils";
import { ACTIVITY_TYPES } from "@/lib/constants";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

interface Activity {
  id: string; date: string; type: string; status: string;
  locations: string; notes?: string;
  user: { name: string; email: string };
  university: { name: string };
}

const typeIcons: Record<string, React.ElementType> = {
  COLLEGE_VISIT: Building2, AGENT_MEETING: Handshake, SEMINAR_EVENT: Users, TRAINING: GraduationCap,
};

export default function ApprovalsPage() {
  const [activities, setActivities] = useState<Activity[]>([]);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [processing, setProcessing] = useState<string | null>(null);
  const [rejectNote, setRejectNote] = useState("");

  const fetchPending = async () => {
    const res = await fetch("/api/activities?status=SUBMITTED&limit=50");
    const data = await res.json();
    setActivities(data.activities || []);
    setLoading(false);
  };

  useEffect(() => { fetchPending(); }, []);

  const handle = async (id: string, action: "approve" | "reject") => {
    setProcessing(id);
    await fetch(`/api/activities/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action, rejectedNote: rejectNote }),
    });
    setActivities(prev => prev.filter(a => a.id !== id));
    setProcessing(null);
    setExpanded(null);
    setRejectNote("");
  };

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="spinner" />
    </div>
  );

  return (
    <div className="max-w-3xl mx-auto">
      <div className="flex items-center gap-3 mb-6">
        <Link href="/manager" className="btn-secondary px-3 py-2"><ArrowLeft size={16} /></Link>
        <div>
          <h1 className="text-xl font-bold" style={{ color: "#000000" }}>Approval Queue</h1>
          <p className="text-sm" style={{ color: "var(--text-secondary)" }}>{activities.length} pending</p>
        </div>
      </div>

      {activities.length === 0 ? (
        <div className="glass-card p-12 text-center">
          <CheckCircle2 size={40} style={{ color: "#10b981", margin: "0 auto 12px" }} />
          <p className="font-semibold" style={{ color: "#000000" }}>All clear!</p>
          <p className="text-sm mt-1" style={{ color: "var(--text-secondary)" }}>No pending activities to review.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {activities.map((act) => {
            const Icon = typeIcons[act.type] || Building2;
            const isExp = expanded === act.id;
            return (
              <div key={act.id} className="glass-card overflow-hidden">
                <div
                  className="flex items-center gap-4 p-4 cursor-pointer"
                  onClick={() => setExpanded(isExp ? null : act.id)}
                >
                  <div className="w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0" style={{ background: "#f5f5f5" }}>
                    <Icon size={18} style={{ color: "var(--text-secondary)" }} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold" style={{ color: "#000000" }}>{act.user.name}</span>
                      <span className="text-xs px-2 py-0.5 rounded-full" style={{ background: "#f0f0f0", color: "var(--text-secondary)" }}>
                        {ACTIVITY_TYPES[act.type as keyof typeof ACTIVITY_TYPES]?.label}
                      </span>
                    </div>
                    <div className="text-xs mt-0.5" style={{ color: "var(--text-muted)" }}>
                      {formatDate(act.date)} · {act.university.name}
                    </div>
                  </div>
                  {isExp ? <ChevronUp size={16} style={{ color: "var(--text-muted)" }} /> : <ChevronDown size={16} style={{ color: "var(--text-muted)" }} />}
                </div>

                {isExp && (
                  <div className="px-4 pb-4 space-y-3" style={{ borderTop: "1px solid var(--border)" }}>
                    <div className="pt-3">
                      <div className="text-xs font-semibold uppercase tracking-wider mb-1" style={{ color: "var(--text-muted)" }}>Locations</div>
                      <p className="text-sm" style={{ color: "var(--text-primary)" }}>{act.locations}</p>
                    </div>
                    {act.notes && (
                      <div>
                        <div className="text-xs font-semibold uppercase tracking-wider mb-1" style={{ color: "var(--text-muted)" }}>Notes</div>
                        <p className="text-sm" style={{ color: "var(--text-secondary)" }}>{act.notes}</p>
                      </div>
                    )}
                    <div>
                      <textarea
                        className="form-input resize-none text-xs"
                        rows={2}
                        placeholder="Rejection reason (optional)..."
                        value={rejectNote}
                        onChange={e => setRejectNote(e.target.value)}
                      />
                    </div>
                    <div className="flex gap-3">
                      <button
                        onClick={() => handle(act.id, "approve")}
                        disabled={processing === act.id}
                        className="btn-success flex-1 justify-center flex items-center gap-2"
                      >
                        <CheckCircle2 size={15} /> Approve
                      </button>
                      <button
                        onClick={() => handle(act.id, "reject")}
                        disabled={processing === act.id}
                        className="btn-danger flex-1 justify-center flex items-center gap-2"
                      >
                        <XCircle size={15} /> Reject
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
