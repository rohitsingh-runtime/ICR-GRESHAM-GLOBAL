"use client";

import { useEffect, useState, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, Building2, Handshake, Users, GraduationCap, MapPin, Plus } from "lucide-react";
import Link from "next/link";
import { formatDate } from "@/lib/utils";
import { ACTIVITY_TYPES } from "@/lib/constants";

const typeIcons: Record<string, React.ElementType> = {
  COLLEGE_VISIT: Building2, AGENT_MEETING: Handshake, SEMINAR_EVENT: Users, TRAINING: GraduationCap,
};

interface Activity {
  id: string; date: string; type: string; status: string;
  locations: string; notes?: string;
  user: { name: string }; university: { name: string };
}

export default function DateActivitiesPage() {
  const { date } = useParams<{ date: string }>();
  const router = useRouter();
  const [activities, setActivities] = useState<Activity[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!date) return;
    // Fetch activities for this specific date
    fetch(`/api/activities?from=${date}&to=${date}&limit=50`)
      .then((r) => r.json())
      .then((d) => {
        setActivities(d.activities || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [date]);

  // Format the date nicely
  const displayDate = date ? formatDate(date) : "";

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="spinner" />
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <Link href="/icr/calendar" className="btn-secondary px-3 py-2"><ArrowLeft size={16} /></Link>
        <div className="flex-1">
          <h1 className="text-xl font-bold" style={{ color: "#000000" }}>Activities on {displayDate}</h1>
          <p className="text-sm" style={{ color: "var(--text-secondary)" }}>
            {activities.length} {activities.length === 1 ? "activity" : "activities"} logged
          </p>
        </div>
        <Link href="/icr/activity/new" className="btn-primary text-xs px-3 py-2">
          <Plus size={14} /> Log New
        </Link>
      </div>

      {/* Activities list */}
      {activities.length === 0 ? (
        <div className="glass-card p-12 text-center">
          <div className="text-4xl mb-3">📅</div>
          <p className="font-semibold" style={{ color: "#000000" }}>No activities found</p>
          <p className="text-sm mt-1" style={{ color: "var(--text-secondary)" }}>
            No activities were logged on this date.
          </p>
          <Link href="/icr/activity/new" className="btn-primary mt-4 inline-flex">
            <Plus size={15} /> Log Activity
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {activities.map((act) => {
            const Icon = typeIcons[act.type] || Building2;
            return (
              <div
                key={act.id}
                className="glass-card p-5 cursor-pointer transition-all hover:shadow-md"
                onClick={() => router.push(`/icr/activity/${act.id}`)}
                style={{ borderLeft: `3px solid ${
                  act.status === "APPROVED" ? "#059669" :
                  act.status === "SUBMITTED" ? "#2563eb" :
                  act.status === "REJECTED" ? "#dc2626" :
                  "#9a9a9a"
                }`}}
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div
                      className="w-10 h-10 rounded-xl flex items-center justify-center"
                      style={{ background: "#f5f5f5" }}
                    >
                      <Icon size={20} style={{ color: "var(--text-secondary)" }} />
                    </div>
                    <div>
                      <div className="font-semibold text-sm" style={{ color: "#000000" }}>
                        {ACTIVITY_TYPES[act.type as keyof typeof ACTIVITY_TYPES]?.label}
                      </div>
                      <div className="text-xs mt-0.5" style={{ color: "var(--text-muted)" }}>
                        {act.university.name}
                      </div>
                    </div>
                  </div>
                  <span className={`badge badge-${act.status.toLowerCase()}`}>{act.status}</span>
                </div>

                {/* Locations */}
                <div className="mt-3 flex items-start gap-2">
                  <MapPin size={13} style={{ color: "var(--text-muted)", marginTop: 2, flexShrink: 0 }} />
                  <p className="text-sm" style={{ color: "var(--text-secondary)" }}>
                    {act.locations}
                  </p>
                </div>

                {act.notes && (
                  <p className="text-xs mt-2 leading-relaxed" style={{ color: "var(--text-muted)" }}>
                    {act.notes.length > 120 ? act.notes.substring(0, 120) + "..." : act.notes}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
