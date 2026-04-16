"use client";

import { useSession } from "next-auth/react";
import { Bell } from "lucide-react";
import { useEffect, useState } from "react";
import { formatDateTime } from "@/lib/utils";

interface Notification {
  id: string;
  title: string;
  message: string;
  type: string;
  read: boolean;
  createdAt: string;
}

export function Header({ title }: { title?: string }) {
  const { data: session } = useSession();
  const [notifs, setNotifs] = useState<Notification[]>([]);
  const [showNotifs, setShowNotifs] = useState(false);

  useEffect(() => {
    fetch("/api/notifications")
      .then((r) => r.json())
      .then((d) => setNotifs(d.notifications || []))
      .catch(() => {});
  }, []);

  const unread = notifs.filter((n) => !n.read).length;

  const markRead = async (id: string) => {
    await fetch(`/api/notifications?id=${id}`, { method: "PATCH" });
    setNotifs((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  };

  const typeIcon: Record<string, string> = {
    REMINDER: "⏰",
    APPROVAL_REQUEST: "📋",
    STATUS_UPDATE: "✅",
    WEEKLY_SUMMARY: "📊",
  };

  return (
    <header
      className="fixed top-0 right-0 left-0 lg:left-64 z-20 h-16 flex items-center justify-between px-6"
      style={{
        background: "rgba(255,255,255,0.92)",
        backdropFilter: "blur(14px)",
        borderBottom: "1px solid var(--border)",
      }}
    >
      <div className="flex items-center gap-4">
        <div className="w-8 lg:hidden" />
        {title && (
          <h1 className="text-base font-semibold" style={{ color: "#000000" }}>{title}</h1>
        )}
      </div>

      <div className="flex items-center gap-3">
        {/* Notifications */}
        <div className="relative">
          <button
            className="relative p-2 rounded-lg transition-all"
            style={{
              color: "var(--text-secondary)",
              background: "#f5f5f5",
              border: "1px solid var(--border)",
            }}
            onClick={() => setShowNotifs(!showNotifs)}
          >
            <Bell size={17} />
            {unread > 0 && (
              <span
                className="absolute top-1 right-1 w-4 h-4 rounded-full flex items-center justify-center text-white"
                style={{
                  background: "var(--gresham-primary)",
                  fontSize: "9px",
                  fontWeight: "700",
                }}
              >
                {unread > 9 ? "9+" : unread}
              </span>
            )}
          </button>

          {showNotifs && (
            <>
              <div className="fixed inset-0 z-40" onClick={() => setShowNotifs(false)} />
              <div
                className="absolute right-0 top-12 w-80 z-50 rounded-xl overflow-hidden"
                style={{
                  background: "#ffffff",
                  border: "1px solid var(--border)",
                  boxShadow: "0 12px 40px rgba(0,0,0,0.12)",
                }}
              >
                <div className="px-4 py-3" style={{ borderBottom: "1px solid var(--border)" }}>
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-sm" style={{ color: "#000000" }}>Notifications</span>
                    {unread > 0 && (
                      <span
                        className="text-xs px-2 py-0.5 rounded-full"
                        style={{ background: "var(--gresham-red-subtle)", color: "var(--gresham-primary)" }}
                      >
                        {unread} new
                      </span>
                    )}
                  </div>
                </div>
                <div className="max-h-80 overflow-y-auto">
                  {notifs.length === 0 ? (
                    <div className="p-6 text-center text-sm" style={{ color: "var(--text-muted)" }}>
                      No notifications yet
                    </div>
                  ) : (
                    notifs.slice(0, 8).map((n) => (
                      <div
                        key={n.id}
                        className="px-4 py-3 cursor-pointer transition-colors"
                        style={{
                          background: n.read ? "transparent" : "var(--gresham-red-subtle)",
                          borderBottom: "1px solid #f5f5f5",
                        }}
                        onClick={() => markRead(n.id)}
                      >
                        <div className="flex gap-3">
                          <span className="text-lg flex-shrink-0">{typeIcon[n.type] || "🔔"}</span>
                          <div className="flex-1 min-w-0">
                            <div className="text-sm font-medium flex items-center gap-2" style={{ color: "#000000" }}>
                              {n.title}
                              {!n.read && (
                                <span
                                  className="w-1.5 h-1.5 rounded-full flex-shrink-0"
                                  style={{ background: "var(--gresham-primary)" }}
                                />
                              )}
                            </div>
                            <div className="text-xs mt-0.5 leading-relaxed" style={{ color: "var(--text-secondary)" }}>
                              {n.message}
                            </div>
                            <div className="text-xs mt-1" style={{ color: "var(--text-muted)" }}>
                              {formatDateTime(n.createdAt)}
                            </div>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </>
          )}
        </div>

        {/* User avatar */}
        <div className="flex items-center gap-2">
          <div
            className="w-8 h-8 rounded-full flex items-center justify-center text-white font-bold text-xs"
            style={{ background: "var(--gresham-primary)" }}
          >
            {session?.user?.name?.charAt(0) || "U"}
          </div>
          <div className="hidden sm:block">
            <div className="text-xs font-semibold leading-none" style={{ color: "#000000" }}>{session?.user?.name}</div>
            <div className="text-xs mt-0.5" style={{ color: "var(--text-muted)" }}>
              {session?.user?.universityName || session?.user?.role?.replace(/_/g, " ")}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
