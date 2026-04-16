"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { ChevronLeft, ChevronRight, Plus } from "lucide-react";
import { generateCalendarDays } from "@/lib/utils";
import { MONTHS } from "@/lib/constants";
import Link from "next/link";

interface CalendarData {
  [dateKey: string]: { count: number; statuses: string[]; types: string[] };
}

const getDotColor = (statuses: string[]) => {
  if (statuses.includes("APPROVED")) return "#059669";
  if (statuses.includes("SUBMITTED")) return "#2563eb";
  if (statuses.includes("DRAFT")) return "#d97706";
  return "#9a9a9a";
};

export default function CalendarPage() {
  const router = useRouter();
  const now = new Date();
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [year, setYear] = useState(now.getFullYear());
  const [calendar, setCalendar] = useState<CalendarData>({});
  const [loading, setLoading] = useState(false);
  const [hoveredDay, setHoveredDay] = useState<string | null>(null);

  const fetchCalendar = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/calendar?month=${month}&year=${year}`);
      const data = await res.json();
      setCalendar(data.calendar || {});
    } catch {
      setCalendar({});
    }
    setLoading(false);
  }, [month, year]);

  useEffect(() => { fetchCalendar(); }, [fetchCalendar]);

  const prevMonth = () => {
    if (month === 1) { setMonth(12); setYear(y => y - 1); }
    else setMonth(m => m - 1);
  };

  const nextMonth = () => {
    const n = new Date();
    if (year === n.getFullYear() && month === n.getMonth() + 1) return;
    if (month === 12) { setMonth(1); setYear(y => y + 1); }
    else setMonth(m => m + 1);
  };

  // Use local date format to avoid UTC date-shift issues
  const toDateKey = (d: Date) => {
    const yy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    const dd = String(d.getDate()).padStart(2, "0");
    return `${yy}-${mm}-${dd}`;
  };

  const isCurrentMonth = year === now.getFullYear() && month === now.getMonth() + 1;
  const days = generateCalendarDays(year, month);
  const today = toDateKey(now);

  const isToday = (date: Date) => toDateKey(date) === today;
  const isFuture = (date: Date) => {
    const d = new Date(date); d.setHours(0, 0, 0, 0);
    const t = new Date(); t.setHours(0, 0, 0, 0);
    return d > t;
  };

  const totalActivities = Object.values(calendar).reduce((s, v) => s + v.count, 0);
  const approvedCount = Object.values(calendar).filter(v => v.statuses.includes("APPROVED")).length;
  const DAYS_OF_WEEK = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  return (
    <div className="max-w-5xl mx-auto space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold" style={{ color: "#000000" }}>Activity Calendar</h1>
          <p className="text-sm mt-0.5" style={{ color: "var(--text-secondary)" }}>
            Track your field activities across the month
          </p>
        </div>
        <Link href="/icr/activity/new" className="btn-primary whitespace-nowrap">
          <Plus size={15} /> Log Activity
        </Link>
      </div>

      {/* Stats Strip */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { label: "Total Activities", value: totalActivities, color: "var(--gresham-primary)" },
          { label: "Days with Activity", value: Object.keys(calendar).length, color: "#2563eb" },
          { label: "Approved Days", value: approvedCount, color: "#059669" },
        ].map((s) => (
          <div key={s.label} className="glass-card px-4 py-3 text-center">
            <div className="text-2xl font-bold" style={{ color: s.color }}>{s.value}</div>
            <div className="text-xs mt-0.5" style={{ color: "var(--text-muted)" }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Calendar Card */}
      <div className="glass-card overflow-hidden">
        {/* Month Nav */}
        <div
          className="flex items-center justify-between px-6 py-4"
          style={{ borderBottom: "1px solid var(--border)" }}
        >
          <button
            onClick={prevMonth}
            className="w-9 h-9 rounded-lg flex items-center justify-center transition-all"
            style={{ background: "#f5f5f5", border: "1px solid var(--border)", color: "var(--text-secondary)" }}
          >
            <ChevronLeft size={16} />
          </button>

          <div className="text-center">
            <h2 className="text-lg font-bold" style={{ color: "#000000" }}>{MONTHS[month - 1]} {year}</h2>
            <div className="flex items-center justify-center gap-3 mt-1">
              {[
                { color: "#059669", label: "Approved" },
                { color: "#2563eb", label: "Submitted" },
                { color: "#d97706", label: "Draft" },
              ].map((l) => (
                <div key={l.label} className="flex items-center gap-1">
                  <div className="w-2 h-2 rounded-full" style={{ background: l.color }} />
                  <span className="text-xs" style={{ color: "var(--text-muted)" }}>{l.label}</span>
                </div>
              ))}
            </div>
          </div>

          <button
            onClick={nextMonth}
            disabled={isCurrentMonth}
            className="w-9 h-9 rounded-lg flex items-center justify-center transition-all"
            style={{
              background: "#f5f5f5",
              border: "1px solid var(--border)",
              color: isCurrentMonth ? "var(--text-muted)" : "var(--text-secondary)",
              opacity: isCurrentMonth ? 0.4 : 1,
            }}
          >
            <ChevronRight size={16} />
          </button>
        </div>

        {/* Day headers */}
        <div className="grid grid-cols-7 px-4 pt-4">
          {DAYS_OF_WEEK.map((d) => (
            <div key={d} className="text-center text-xs font-semibold py-2" style={{ color: "var(--text-muted)" }}>
              {d}
            </div>
          ))}
        </div>

        {/* Calendar grid */}
        <div className="px-4 pb-4">
          {loading ? (
            <div className="flex items-center justify-center h-64">
              <div className="spinner" />
            </div>
          ) : (
            <div className="grid grid-cols-7 gap-1">
              {days.map(({ date, currentMonth }, idx) => {
                const key = toDateKey(date);
                const dayData = calendar[key];
                const _isToday = isToday(date);
                const _isFuture = isFuture(date);
                const isHovered = hoveredDay === key;
                const isDimmed = !currentMonth;
                const isClickable = !_isFuture && currentMonth;

                return (
                  <div
                    key={idx}
                    className={`calendar-day
                      ${_isToday ? "today" : ""}
                      ${dayData ? "has-activity" : ""}
                      ${isDimmed ? "other-month" : ""}
                      ${_isFuture ? "future-day" : ""}
                    `}
                    onMouseEnter={() => setHoveredDay(key)}
                    onMouseLeave={() => setHoveredDay(null)}
                    onClick={() => {
                      if (isClickable) {
                        router.push(`/icr/calendar/${key}`);
                      }
                    }}
                    style={{
                      cursor: isClickable ? "pointer" : "default",
                      boxShadow: isHovered && isClickable ? "0 0 0 1px rgba(227,38,54,0.2)" : undefined,
                    }}
                  >
                    <span className="calendar-day-number">
                      {date.getDate()}
                    </span>

                    {dayData && (
                      <div className="flex items-center gap-1 mt-1 flex-wrap">
                        <div
                          className="w-2 h-2 rounded-full flex-shrink-0"
                          style={{ background: getDotColor(dayData.statuses) }}
                        />
                        <span
                          className="leading-none font-semibold"
                          style={{ fontSize: "10px", color: "var(--text-muted)" }}
                        >
                          {dayData.count}
                        </span>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      <p className="text-xs text-center" style={{ color: "var(--text-muted)" }}>
        Click on any day to view activities &nbsp;·&nbsp; Days with dots indicate logged activities
      </p>
    </div>
  );
}
