"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, Lock, Pencil, Building2, Handshake, Users, GraduationCap, MapPin, FileText } from "lucide-react";
import Link from "next/link";
import { formatDate, isEditable, getActivityTypeColor, getStatusColor } from "@/lib/utils";
import { ACTIVITY_TYPES, ACTIVITY_STATUS } from "@/lib/constants";
import ActivityForm from "@/components/activity/activity-form";

const typeIcons: Record<string, React.ElementType> = {
  COLLEGE_VISIT: Building2, AGENT_MEETING: Handshake, SEMINAR_EVENT: Users, TRAINING: GraduationCap,
};

interface Activity {
  id: string; date: string; type: string; status: string;
  locations: string; notes?: string; rejectedNote?: string;
  user: { name: string }; university: { name: string };
  files: { id: string; url: string; filename: string }[];
}

export default function ActivityDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [activity, setActivity] = useState<Activity | null>(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);

  useEffect(() => {
    fetch(`/api/activities/${id}`)
      .then((r) => r.json())
      .then((d) => { setActivity(d.activity); setLoading(false); });
  }, [id]);

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="spinner" />
    </div>
  );

  if (!activity) return (
    <div className="text-center py-16" style={{ color: "var(--text-secondary)" }}>Activity not found.</div>
  );

  const editable = isEditable(activity.date);
  const Icon = typeIcons[activity.type] || Building2;

  if (editing && editable) {
    return (
      <div className="max-w-2xl mx-auto">
        <div className="flex items-center gap-3 mb-6">
          <button onClick={() => setEditing(false)} className="btn-secondary px-3 py-2"><ArrowLeft size={16} /></button>
          <h1 className="text-xl font-bold" style={{ color: "#000000" }}>Edit Activity</h1>
        </div>
        <ActivityForm mode="edit" initialData={{ ...activity, date: activity.date }} />
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto">
      <div className="flex items-center gap-3 mb-6">
        <Link href="/icr/calendar" className="btn-secondary px-3 py-2"><ArrowLeft size={16} /></Link>
        <div className="flex-1">
          <h1 className="text-xl font-bold" style={{ color: "#000000" }}>Activity Detail</h1>
          <p className="text-sm" style={{ color: "var(--text-secondary)" }}>{formatDate(activity.date)}</p>
        </div>
        {editable ? (
          <button onClick={() => setEditing(true)} className="btn-secondary">
            <Pencil size={15} /> Edit
          </button>
        ) : (
          <div className="flex items-center gap-2 text-xs px-3 py-2 rounded-lg" style={{ background: "#f5f5f5", color: "var(--text-muted)" }}>
            <Lock size={13} /> Locked
          </div>
        )}
      </div>

      <div className="glass-card p-6 space-y-5">
        {/* Status banner */}
        {activity.status === "REJECTED" && activity.rejectedNote && (
          <div className="px-4 py-3 rounded-lg" style={{ background: "#fef2f2", border: "1px solid #fecaca" }}>
            <p className="text-sm font-semibold" style={{ color: "#dc2626" }}>Rejected</p>
            <p className="text-xs mt-1" style={{ color: "var(--text-secondary)" }}>{activity.rejectedNote}</p>
          </div>
        )}

        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: "#f5f5f5" }}>
              <Icon size={20} style={{ color: "var(--text-secondary)" }} />
            </div>
            <div>
              <div className="font-semibold" style={{ color: "#000000" }}>{ACTIVITY_TYPES[activity.type as keyof typeof ACTIVITY_TYPES]?.label}</div>
              <div className="text-xs mt-0.5" style={{ color: "var(--text-muted)" }}>{activity.university.name}</div>
            </div>
          </div>
          <span className={`badge badge-${activity.status.toLowerCase()}`}>{activity.status}</span>
        </div>

        <div className="h-px" style={{ background: "var(--border)" }} />

        <div className="space-y-4">
          <div>
            <div className="form-label flex items-center gap-2"><MapPin size={11} /> Locations Visited</div>
            <div className="space-y-1">
              {activity.locations.split(",").map((loc, i) => (
                <div key={i} className="text-sm px-3 py-2 rounded-lg" style={{ background: "#f9f9f9", color: "var(--text-primary)" }}>
                  {loc.trim()}
                </div>
              ))}
            </div>
          </div>

          {activity.notes && (
            <div>
              <div className="form-label flex items-center gap-2"><FileText size={11} /> Notes</div>
              <p className="text-sm leading-relaxed" style={{ color: "var(--text-secondary)" }}>{activity.notes}</p>
            </div>
          )}
        </div>

        {!editable && (
          <div className="flex items-center gap-2 text-xs px-3 py-2 rounded-lg mt-2" style={{ background: "#f5f5f5", color: "var(--text-muted)" }}>
            <Lock size={12} />
            This activity is locked (older than 7 days) and cannot be edited.
          </div>
        )}
      </div>
    </div>
  );
}
