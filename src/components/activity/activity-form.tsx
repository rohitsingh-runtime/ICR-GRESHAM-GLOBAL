"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { Save, Send, Plus, Trash2, MapPin, FileText, Calendar, Building2 } from "lucide-react";
import { ACTIVITY_TYPES } from "@/lib/constants";

interface ActivityFormProps {
  mode?: "create" | "edit";
  initialData?: {
    id?: string; date?: string; type?: string; locations?: string;
    notes?: string; status?: string;
  };
}

export default function ActivityForm({ mode = "create", initialData }: ActivityFormProps) {
  const { data: session } = useSession();
  const router = useRouter();

  const today = new Date().toISOString().split("T")[0];
  const [date, setDate] = useState(initialData?.date?.split("T")[0] || today);
  const [type, setType] = useState(initialData?.type || "COLLEGE_VISIT");
  const [locations, setLocations] = useState<string[]>(
    initialData?.locations ? initialData.locations.split(",").map((s) => s.trim()) : [""]
  );
  const [notes, setNotes] = useState(initialData?.notes || "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const addLocation = () => setLocations((prev) => [...prev, ""]);
  const removeLocation = (i: number) => setLocations((prev) => prev.filter((_, idx) => idx !== i));
  const updateLocation = (i: number, val: string) =>
    setLocations((prev) => prev.map((l, idx) => (idx === i ? val : l)));

  const submit = async (submitStatus: "DRAFT" | "SUBMITTED") => {
    const locStr = locations.filter((l) => l.trim()).join(", ");
    if (!locStr) { setError("Please add at least one location."); return; }

    setSaving(true);
    setError("");

    const url = mode === "edit" ? `/api/activities/${initialData?.id}` : "/api/activities";
    const method = mode === "edit" ? "PUT" : "POST";

    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ date, type, locations: locStr, notes, activityStatus: submitStatus }),
    });

    if (!res.ok) {
      const d = await res.json();
      setError(d.error || "Something went wrong");
      setSaving(false);
      return;
    }

    router.push("/icr");
    router.refresh();
  };

  const actTypeList = Object.entries(ACTIVITY_TYPES);

  return (
    <div className="max-w-2xl mx-auto">
      <div className="glass-card p-6 space-y-6">
        {/* Date */}
        <div>
          <label className="form-label flex items-center gap-2">
            <Calendar size={12} /> Date
          </label>
          <input
            type="date"
            className="form-input"
            value={date}
            max={today}
            onChange={(e) => setDate(e.target.value)}
            disabled={mode === "edit"}
          />
          {mode === "edit" && (
            <p className="text-xs mt-1" style={{ color: "var(--text-muted)" }}>Date cannot be changed when editing</p>
          )}
        </div>

        {/* University (read-only) */}
        <div>
          <label className="form-label flex items-center gap-2">
            <Building2 size={12} /> University
          </label>
          <div
            className="form-input flex items-center gap-2"
            style={{ opacity: 0.7, cursor: "not-allowed" }}
          >
            <span>{session?.user?.universityName || "Auto-assigned"}</span>
          </div>
        </div>

        {/* Activity Type */}
        <div>
          <label className="form-label">Activity Type</label>
          <div className="grid grid-cols-2 gap-2">
            {actTypeList.map(([key, val]) => (
              <button
                key={key}
                type="button"
                onClick={() => setType(key)}
                className="flex flex-col items-start p-3 rounded-xl text-left transition-all"
                style={{
                  background: type === key ? "rgba(227,38,54,0.06)" : "#f9f9f9",
                  border: `1px solid ${type === key ? "rgba(227,38,54,0.3)" : "var(--border)"}`,
                  color: type === key ? "var(--gresham-primary)" : "var(--text-secondary)",
                }}
              >
                <span className="text-sm font-semibold">{val.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Locations */}
        <div>
          <label className="form-label flex items-center gap-2">
            <MapPin size={12} /> Locations Visited
          </label>
          <div className="space-y-2">
            {locations.map((loc, i) => (
              <div key={i} className="flex gap-2">
                <input
                  type="text"
                  className="form-input flex-1"
                  placeholder={`e.g. DY Patil College, Pune`}
                  value={loc}
                  onChange={(e) => updateLocation(i, e.target.value)}
                />
                {locations.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeLocation(i)}
                    className="p-2 rounded-lg flex-shrink-0 transition-colors"
                    style={{ background: "#fef2f2", color: "#dc2626" }}
                  >
                    <Trash2 size={16} />
                  </button>
                )}
              </div>
            ))}
            <button
              type="button"
              onClick={addLocation}
              className="flex items-center gap-2 text-xs px-3 py-2 rounded-lg transition-colors"
              style={{ background: "#f9f9f9", color: "var(--text-secondary)", border: "1px dashed #d0d0d0" }}
            >
              <Plus size={14} />
              Add Location
            </button>
          </div>
        </div>

        {/* Notes */}
        <div>
          <label className="form-label flex items-center gap-2">
            <FileText size={12} /> Notes / Summary <span style={{ color: "var(--text-muted)", fontSize: "10px" }}>(optional)</span>
          </label>
          <textarea
            className="form-input resize-none"
            rows={4}
            placeholder="Brief summary of activities, outcomes, and next steps..."
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />
        </div>

        {error && (
          <div
            className="text-sm px-4 py-3 rounded-lg"
            style={{ background: "#fef2f2", color: "#dc2626", border: "1px solid #fecaca" }}
          >
            {error}
          </div>
        )}

        {/* Actions */}
        <div className="flex gap-3 pt-2">
          <button
            type="button"
            onClick={() => submit("DRAFT")}
            disabled={saving}
            className="btn-secondary flex-1 justify-center"
          >
            <Save size={15} />
            Save Draft
          </button>
          <button
            type="button"
            onClick={() => submit("SUBMITTED")}
            disabled={saving}
            className="btn-primary flex-1 justify-center"
          >
            {saving ? (
              <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
              </svg>
            ) : (
              <Send size={15} />
            )}
            Submit for Approval
          </button>
        </div>
      </div>
    </div>
  );
}
