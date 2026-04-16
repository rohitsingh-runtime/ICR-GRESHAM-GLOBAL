import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import { differenceInDays, format, parseISO, startOfDay } from "date-fns";
import { EDIT_WINDOW_DAYS } from "./constants";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(date: Date | string): string {
  const d = typeof date === "string" ? parseISO(date) : date;
  return format(d, "dd MMM yyyy");
}

export function formatDateTime(date: Date | string): string {
  const d = typeof date === "string" ? parseISO(date) : date;
  return format(d, "dd MMM yyyy, HH:mm");
}

export function isEditable(activityDate: Date | string): boolean {
  const d = typeof activityDate === "string" ? parseISO(activityDate) : activityDate;
  const diff = differenceInDays(startOfDay(new Date()), startOfDay(d));
  return diff <= EDIT_WINDOW_DAYS;
}

export function getMonthRange(year: number, month: number) {
  const start = new Date(year, month - 1, 1);
  const end = new Date(year, month, 0, 23, 59, 59);
  return { start, end };
}

export function generateCalendarDays(year: number, month: number) {
  const firstDay = new Date(year, month - 1, 1);
  const lastDay = new Date(year, month, 0);
  const days = [];

  // Pad start with previous month days (startPad = day-of-week of first day, 0=Sun)
  const startPad = firstDay.getDay();
  for (let i = 0; i < startPad; i++) {
    // Go back from the first day: first padding cell is (startPad - i) days before
    const d = new Date(year, month - 1, 1 - (startPad - i));
    days.push({ date: d, currentMonth: false });
  }

  // Current month days
  for (let d = 1; d <= lastDay.getDate(); d++) {
    days.push({ date: new Date(year, month - 1, d), currentMonth: true });
  }

  // Pad end to fill last row
  const endPad = 6 - lastDay.getDay();
  for (let i = 1; i <= endPad; i++) {
    days.push({ date: new Date(year, month, i), currentMonth: false });
  }

  return days;
}

export function getActivityTypeColor(type: string): string {
  const colors: Record<string, string> = {
    COLLEGE_VISIT: "bg-blue-500/20 text-blue-300 border-blue-500/30",
    AGENT_MEETING: "bg-purple-500/20 text-purple-300 border-purple-500/30",
    SEMINAR_EVENT: "bg-emerald-500/20 text-emerald-300 border-emerald-500/30",
    TRAINING: "bg-amber-500/20 text-amber-300 border-amber-500/30",
  };
  return colors[type] || "bg-slate-500/20 text-slate-300 border-slate-500/30";
}

export function getStatusColor(status: string): string {
  const colors: Record<string, string> = {
    DRAFT: "bg-slate-500/20 text-slate-300 border-slate-500/30",
    SUBMITTED: "bg-blue-500/20 text-blue-300 border-blue-500/30",
    APPROVED: "bg-emerald-500/20 text-emerald-300 border-emerald-500/30",
    REJECTED: "bg-red-500/20 text-red-300 border-red-500/30",
  };
  return colors[status] || "bg-slate-500/20 text-slate-300 border-slate-500/30";
}
