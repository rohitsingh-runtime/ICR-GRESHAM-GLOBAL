"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Plus, Search, UserPlus, Edit3, ShieldCheck, ShieldOff, X, Save, Building2, Users } from "lucide-react";

interface University { id: string; name: string; }
interface Team { id: string; name: string; university: { name: string }; }
interface User {
  id: string; name: string; email: string; role: string;
  active: boolean; createdAt: string;
  university?: { id: string; name: string } | null;
  team?: { id: string; name: string } | null;
}

const ROLES = [
  { value: "ICR", label: "In-Country Rep", color: "#2563eb" },
  { value: "TEAM_MANAGER", label: "Team Manager", color: "#8b5cf6" },
  { value: "EXEC_MANAGER", label: "Executive Manager", color: "#e32636" },
  { value: "UNIVERSITY_COUNTERPART", label: "University Counterpart", color: "#059669" },
];

const roleLabel = (role: string) => ROLES.find((r) => r.value === role)?.label || role;
const roleColor = (role: string) => ROLES.find((r) => r.value === role)?.color || "#606161";

export default function UserManagementPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [universities, setUniversities] = useState<University[]>([]);
  const [teams, setTeams] = useState<Team[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [showModal, setShowModal] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Form state
  const [formName, setFormName] = useState("");
  const [formEmail, setFormEmail] = useState("");
  const [formPassword, setFormPassword] = useState("");
  const [formRole, setFormRole] = useState("ICR");
  const [formUniId, setFormUniId] = useState("");
  const [formTeamId, setFormTeamId] = useState("");

  const fetchUsers = async () => {
    setLoading(true);
    const res = await fetch("/api/users");
    const data = await res.json();
    setUsers(data.users || []);
    setUniversities(data.universities || []);
    setTeams(data.teams || []);
    setLoading(false);
  };

  useEffect(() => { fetchUsers(); }, []);

  const openCreateModal = () => {
    setEditingUser(null);
    setFormName(""); setFormEmail(""); setFormPassword("password123");
    setFormRole("ICR"); setFormUniId(""); setFormTeamId("");
    setError(""); setSuccess("");
    setShowModal(true);
  };

  const openEditModal = (user: User) => {
    setEditingUser(user);
    setFormName(user.name); setFormEmail(user.email); setFormPassword("");
    setFormRole(user.role); setFormUniId(user.university?.id || ""); setFormTeamId(user.team?.id || "");
    setError(""); setSuccess("");
    setShowModal(true);
  };

  const handleSave = async () => {
    if (!formName || !formEmail || (!editingUser && !formPassword)) {
      setError("Name, email, and password are required.");
      return;
    }
    setSaving(true); setError("");

    const body: Record<string, unknown> = {
      name: formName, email: formEmail, role: formRole,
      universityId: formUniId || null, teamId: formTeamId || null,
    };
    if (editingUser) body.id = editingUser.id;
    if (formPassword) body.password = formPassword;

    const res = await fetch("/api/users", {
      method: editingUser ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    const data = await res.json();
    setSaving(false);

    if (!res.ok) {
      setError(data.error || "Failed to save user.");
      return;
    }

    setSuccess(editingUser ? "User updated!" : "User created!");
    setShowModal(false);
    fetchUsers();
    setTimeout(() => setSuccess(""), 3000);
  };

  const toggleActive = async (user: User) => {
    await fetch("/api/users", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: user.id, active: !user.active }),
    });
    fetchUsers();
  };

  // Filters
  const filtered = users.filter((u) => {
    const matchSearch = u.name.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase());
    const matchRole = roleFilter === "all" || u.role === roleFilter;
    return matchSearch && matchRole;
  });

  const activeCount = users.filter((u) => u.active).length;
  const roleCounts = ROLES.map((r) => ({
    ...r,
    count: users.filter((u) => u.role === r.value).length,
  }));

  return (
    <div className="max-w-6xl mx-auto space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link href="/executive" className="btn-secondary px-3 py-2"><ArrowLeft size={16} /></Link>
          <div>
            <h1 className="text-2xl font-bold" style={{ color: "#000000" }}>User Management</h1>
            <p className="text-sm" style={{ color: "var(--text-secondary)" }}>
              Manage all users across universities and roles
            </p>
          </div>
        </div>
        <button onClick={openCreateModal} className="btn-primary whitespace-nowrap">
          <UserPlus size={15} /> Add New User
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        <div className="glass-card px-4 py-3 text-center">
          <div className="text-2xl font-bold" style={{ color: "var(--gresham-primary)" }}>{users.length}</div>
          <div className="text-xs mt-0.5" style={{ color: "var(--text-muted)" }}>Total Users</div>
        </div>
        {roleCounts.map((r) => (
          <div key={r.value} className="glass-card px-4 py-3 text-center">
            <div className="text-2xl font-bold" style={{ color: r.color }}>{r.count}</div>
            <div className="text-xs mt-0.5" style={{ color: "var(--text-muted)" }}>{r.label}s</div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="glass-card p-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: "var(--text-muted)" }} />
            <input
              type="text"
              placeholder="Search by name or email..."
              className="form-input pl-9 w-full"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <select
            className="form-input w-full sm:w-48"
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
          >
            <option value="all">All Roles</option>
            {ROLES.map((r) => (
              <option key={r.value} value={r.value}>{r.label}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Success message */}
      {success && (
        <div className="text-sm px-4 py-3 rounded-lg" style={{ background: "#ecfdf5", color: "#059669", border: "1px solid #d1fae5" }}>
          ✓ {success}
        </div>
      )}

      {/* Users Table */}
      <div className="glass-card overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center h-40"><div className="spinner" /></div>
        ) : filtered.length === 0 ? (
          <div className="p-12 text-center">
            <p className="font-semibold" style={{ color: "#000" }}>No users found</p>
            <p className="text-sm mt-1" style={{ color: "var(--text-secondary)" }}>Try adjusting your search or filters.</p>
          </div>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
                <th>University</th>
                <th>Team</th>
                <th>Status</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((user) => (
                <tr key={user.id} style={{ opacity: user.active ? 1 : 0.5 }}>
                  <td>
                    <div className="font-semibold" style={{ color: "#000" }}>{user.name}</div>
                  </td>
                  <td>
                    <span className="text-sm" style={{ color: "var(--text-secondary)" }}>{user.email}</span>
                  </td>
                  <td>
                    <span
                      className="text-xs font-semibold px-2 py-1 rounded-full"
                      style={{
                        background: `${roleColor(user.role)}10`,
                        color: roleColor(user.role),
                        border: `1px solid ${roleColor(user.role)}30`,
                      }}
                    >
                      {roleLabel(user.role)}
                    </span>
                  </td>
                  <td>
                    <span className="text-sm" style={{ color: "var(--text-secondary)" }}>
                      {user.university?.name || "—"}
                    </span>
                  </td>
                  <td>
                    <span className="text-sm" style={{ color: "var(--text-secondary)" }}>
                      {user.team?.name || "—"}
                    </span>
                  </td>
                  <td>
                    <span
                      className="text-xs font-semibold px-2 py-1 rounded-full"
                      style={{
                        background: user.active ? "#ecfdf5" : "#fef2f2",
                        color: user.active ? "#059669" : "#dc2626",
                      }}
                    >
                      {user.active ? "Active" : "Disabled"}
                    </span>
                  </td>
                  <td className="text-right">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        onClick={() => openEditModal(user)}
                        className="p-2 rounded-lg transition-colors"
                        style={{ background: "#f5f5f5", color: "var(--text-secondary)" }}
                        title="Edit"
                      >
                        <Edit3 size={14} />
                      </button>
                      <button
                        onClick={() => toggleActive(user)}
                        className="p-2 rounded-lg transition-colors"
                        style={{
                          background: user.active ? "#fef2f2" : "#ecfdf5",
                          color: user.active ? "#dc2626" : "#059669",
                        }}
                        title={user.active ? "Deactivate" : "Activate"}
                      >
                        {user.active ? <ShieldOff size={14} /> : <ShieldCheck size={14} />}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Modal */}
      {showModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center"
          style={{ background: "rgba(0,0,0,0.4)" }}
          onClick={() => setShowModal(false)}
        >
          <div
            className="w-full max-w-lg mx-4 rounded-2xl p-6 space-y-4 animate-fade-in-up"
            style={{ background: "#ffffff", border: "1px solid var(--border)", boxShadow: "0 25px 50px rgba(0,0,0,0.15)" }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold" style={{ color: "#000" }}>
                {editingUser ? "Edit User" : "Add New User"}
              </h2>
              <button onClick={() => setShowModal(false)} className="p-1 rounded-lg" style={{ color: "var(--text-muted)" }}>
                <X size={18} />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="form-label">Full Name</label>
                <input className="form-input" value={formName} onChange={(e) => setFormName(e.target.value)} placeholder="e.g. Sneha Patil" />
              </div>
              <div>
                <label className="form-label">Email Address</label>
                <input className="form-input" type="email" value={formEmail} onChange={(e) => setFormEmail(e.target.value)} placeholder="e.g. user@gresham.com" />
              </div>
              <div>
                <label className="form-label">
                  Password {editingUser && <span className="text-xs" style={{ color: "var(--text-muted)" }}>(leave blank to keep current)</span>}
                </label>
                <input className="form-input" type="password" value={formPassword} onChange={(e) => setFormPassword(e.target.value)} placeholder={editingUser ? "••••••" : "password123"} />
              </div>
              <div>
                <label className="form-label">Role</label>
                <select className="form-input" value={formRole} onChange={(e) => setFormRole(e.target.value)}>
                  {ROLES.map((r) => (
                    <option key={r.value} value={r.value}>{r.label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="form-label flex items-center gap-1"><Building2 size={12} /> University</label>
                <select className="form-input" value={formUniId} onChange={(e) => setFormUniId(e.target.value)}>
                  <option value="">— None —</option>
                  {universities.map((u) => (
                    <option key={u.id} value={u.id}>{u.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="form-label flex items-center gap-1"><Users size={12} /> Team</label>
                <select className="form-input" value={formTeamId} onChange={(e) => setFormTeamId(e.target.value)}>
                  <option value="">— None —</option>
                  {teams.map((t) => (
                    <option key={t.id} value={t.id}>{t.name} ({t.university.name})</option>
                  ))}
                </select>
              </div>
            </div>

            {error && (
              <div className="text-sm px-4 py-3 rounded-lg" style={{ background: "#fef2f2", color: "#dc2626", border: "1px solid #fecaca" }}>
                {error}
              </div>
            )}

            <div className="flex gap-3 pt-2">
              <button onClick={() => setShowModal(false)} className="btn-secondary flex-1 justify-center">Cancel</button>
              <button onClick={handleSave} disabled={saving} className="btn-primary flex-1 justify-center">
                {saving ? (
                  <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
                  </svg>
                ) : <Save size={15} />}
                {editingUser ? "Update User" : "Create User"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
