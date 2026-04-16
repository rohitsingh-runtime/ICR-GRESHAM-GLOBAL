"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession, signOut } from "next-auth/react";
import {
  LayoutDashboard, Calendar, Plus, CheckSquare, Target,
  BarChart3, FileText, University, LogOut, Globe, Users,
  ChevronRight, X, Menu,
} from "lucide-react";
import { useState } from "react";

const navConfig = {
  ICR: [
    { href: "/icr", label: "Dashboard", icon: LayoutDashboard },
    { href: "/icr/calendar", label: "Calendar", icon: Calendar },
    { href: "/icr/activity/new", label: "Log Activity", icon: Plus },
  ],
  TEAM_MANAGER: [
    { href: "/manager", label: "Dashboard", icon: LayoutDashboard },
    { href: "/manager/approvals", label: "Approvals", icon: CheckSquare },
    { href: "/manager/targets", label: "Targets", icon: Target },
  ],
  EXEC_MANAGER: [
    { href: "/executive", label: "Dashboard", icon: LayoutDashboard },
    { href: "/executive/users", label: "User Management", icon: Users },
    { href: "/executive/reports", label: "Reports", icon: FileText },
  ],
  UNIVERSITY_COUNTERPART: [
    { href: "/university", label: "Dashboard", icon: LayoutDashboard },
  ],
};

const roleLabels: Record<string, string> = {
  ICR: "In-Country Rep",
  TEAM_MANAGER: "Team Manager",
  EXEC_MANAGER: "Exec Manager",
  UNIVERSITY_COUNTERPART: "University",
};

export function Sidebar() {
  const { data: session } = useSession();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const role = session?.user?.role as keyof typeof navConfig;
  const navItems = navConfig[role] || [];

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className="p-5 mb-1" style={{ borderBottom: "1px solid var(--border)" }}>
        <div className="flex items-center gap-3">
          <div
            className="w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0"
            style={{
              background: "var(--gresham-primary)",
              boxShadow: "0 2px 8px rgba(227,38,54,0.25)",
            }}
          >
            <Globe size={17} color="white" />
          </div>
          <div className="hide-mobile">
            <div style={{ color: "#000000", fontWeight: 700, fontSize: "0.875rem", lineHeight: 1 }}>Gresham Global</div>
            <div style={{ color: "var(--gresham-primary)", fontSize: "0.7rem", fontWeight: 600, letterSpacing: "0.08em", marginTop: 2 }}>
              FIELD TRACKER
            </div>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 p-3 space-y-0.5">
        <div className="hide-mobile text-xs font-semibold uppercase tracking-widest mb-3 px-3" style={{ color: "var(--text-muted)" }}>
          Navigation
        </div>
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive =
            pathname === item.href ||
            (item.href !== "/" && pathname.startsWith(item.href) && item.href.length > 4);
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setOpen(false)}
              className={`sidebar-link ${isActive ? "active" : ""}`}
            >
              <Icon size={17} />
              <span>{item.label}</span>
              {isActive && <ChevronRight size={13} className="ml-auto opacity-50" />}
            </Link>
          );
        })}
      </nav>

      {/* User info */}
      <div className="p-3" style={{ borderTop: "1px solid var(--border)" }}>
        <div
          className="flex items-center gap-3 px-3 py-2 rounded-lg"
          style={{ background: "#f9f9f9" }}
        >
          <div
            className="w-8 h-8 rounded-full flex items-center justify-center text-white font-bold text-xs flex-shrink-0"
            style={{ background: "var(--gresham-primary)" }}
          >
            {session?.user?.name?.charAt(0) || "U"}
          </div>
          <div className="flex-1 min-w-0 hide-mobile">
            <div style={{ color: "#000000", fontSize: "0.75rem", fontWeight: 600 }} className="truncate">{session?.user?.name}</div>
            <div
              style={{ color: "var(--text-muted)", fontSize: "0.65rem", fontWeight: 500, marginTop: 1 }}
            >
              {roleLabels[role] || role}
            </div>
          </div>
          <button
            onClick={() => signOut({ callbackUrl: "/login" })}
            className="flex-shrink-0 p-1.5 rounded-lg transition-colors"
            style={{ color: "var(--text-muted)" }}
            title="Sign out"
          >
            <LogOut size={14} />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile toggle */}
      <button
        className="lg:hidden fixed top-4 left-4 z-50 p-2 rounded-lg"
        style={{ background: "#ffffff", border: "1px solid var(--border)", boxShadow: "0 2px 8px rgba(0,0,0,0.08)" }}
        onClick={() => setOpen(true)}
      >
        <Menu size={20} color="#000000" />
      </button>

      {/* Mobile overlay */}
      {open && (
        <div
          className="lg:hidden fixed inset-0 z-40"
          style={{ background: "rgba(0,0,0,0.3)", backdropFilter: "blur(4px)" }}
          onClick={() => setOpen(false)}
        />
      )}

      {/* Mobile drawer */}
      <div
        className={`lg:hidden fixed top-0 left-0 h-full z-50 w-72 transition-transform duration-300 ${open ? "translate-x-0" : "-translate-x-full"}`}
        style={{ background: "#ffffff", borderRight: "1px solid var(--border)", boxShadow: "4px 0 24px rgba(0,0,0,0.08)" }}
      >
        <button
          className="absolute top-4 right-4 p-1.5 rounded-lg"
          style={{ color: "var(--text-muted)" }}
          onClick={() => setOpen(false)}
        >
          <X size={18} />
        </button>
        <SidebarContent />
      </div>

      {/* Desktop sidebar */}
      <aside
        className="hidden lg:flex flex-col w-64 fixed top-0 left-0 h-full z-30"
        style={{ background: "#ffffff", borderRight: "1px solid var(--border)" }}
      >
        <SidebarContent />
      </aside>
    </>
  );
}
