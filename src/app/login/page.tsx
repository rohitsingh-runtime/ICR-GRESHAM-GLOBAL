"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, LogIn, Globe, Shield } from "lucide-react";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    const result = await signIn("credentials", {
      email,
      password,
      redirect: false,
    });

    if (result?.error) {
      setError("Invalid email or password. Please try again.");
      setLoading(false);
      return;
    }

    // fetch session to get role
    const res = await fetch("/api/auth/session");
    const session = await res.json();
    const role = session?.user?.role;

    if (role === "ICR") router.push("/icr");
    else if (role === "TEAM_MANAGER") router.push("/manager");
    else if (role === "EXEC_MANAGER") router.push("/executive");
    else if (role === "UNIVERSITY_COUNTERPART") router.push("/university");
    else router.push("/");
  };

  const demoAccounts = [
    { label: "ICR", email: "icr1@gresham.com" },
    { label: "Manager", email: "tm.birmingham@gresham.com" },
    { label: "Executive", email: "em@gresham.com" },
    { label: "University", email: "uc.birmingham@gresham.com" },
  ];

  return (
    <div className="min-h-screen flex" style={{ background: "#ffffff" }}>
      {/* Left panel - branding */}
      <div
        className="hidden lg:flex flex-col justify-between w-[480px] p-12 relative overflow-hidden"
        style={{ background: "#000000" }}
      >
        {/* Decorative shapes */}
        <div
          className="absolute top-[-100px] left-[-100px] w-[360px] h-[360px] rounded-full opacity-15"
          style={{ background: "radial-gradient(circle, #e32636, transparent)" }}
        />
        <div
          className="absolute bottom-[-80px] right-[-80px] w-[280px] h-[280px] rounded-full opacity-10"
          style={{ background: "radial-gradient(circle, #e32636, transparent)" }}
        />

        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-12">
            <div
              className="w-11 h-11 rounded-xl flex items-center justify-center"
              style={{ background: "#e32636" }}
            >
              <Globe size={22} color="white" />
            </div>
            <div>
              <div className="text-white font-bold text-lg leading-none">Gresham Global</div>
              <div className="text-xs mt-0.5" style={{ color: "#606161" }}>Field Tracker</div>
            </div>
          </div>

          <h1 className="text-4xl font-bold text-white leading-tight mb-4">
            Track. Report.
            <br />
            <span style={{ color: "#e32636" }}>Perform.</span>
          </h1>
          <p className="text-base leading-relaxed" style={{ color: "#9a9a9a" }}>
            A structured, respectful platform for ICRs to log daily activities
            and for managers to monitor performance — without the micromanagement.
          </p>
        </div>

        <div className="relative z-10 space-y-4">
          {[
            { icon: "📅", text: "Calendar-first activity logging" },
            { icon: "📊", text: "Real-time performance dashboards" },
            { icon: "🔒", text: "Role-based secure access" },
          ].map((f) => (
            <div key={f.text} className="flex items-center gap-3">
              <span className="text-xl">{f.icon}</span>
              <span className="text-sm" style={{ color: "#9a9a9a" }}>{f.text}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Right panel - login form */}
      <div className="flex-1 flex items-center justify-center p-6" style={{ background: "#f9f9f9" }}>
        <div className="w-full max-w-md">
          {/* Mobile logo */}
          <div className="flex items-center gap-3 mb-8 lg:hidden">
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center"
              style={{ background: "#e32636" }}
            >
              <Globe size={20} color="white" />
            </div>
            <div>
              <div style={{ color: "#000000", fontWeight: 700, fontSize: "1.1rem" }}>Gresham Global</div>
              <div style={{ color: "var(--text-muted)", fontSize: "0.75rem" }}>Field Tracker</div>
            </div>
          </div>

          <div className="glass-card p-8">
            <div className="mb-6">
              <h2 className="text-2xl font-bold mb-1" style={{ color: "#000000" }}>Welcome back</h2>
              <p className="text-sm" style={{ color: "var(--text-secondary)" }}>Sign in to your account</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="form-label">Email Address</label>
                <input
                  type="email"
                  className="form-input"
                  placeholder="you@gresham.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  autoComplete="email"
                />
              </div>

              <div>
                <label className="form-label">Password</label>
                <div className="relative">
                  <input
                    type={showPass ? "text" : "password"}
                    className="form-input pr-10"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    autoComplete="current-password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass(!showPass)}
                    className="absolute right-3 top-1/2 -translate-y-1/2"
                    style={{ color: "var(--text-muted)" }}
                  >
                    {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              {error && (
                <div
                  className="text-sm px-4 py-3 rounded-lg"
                  style={{ background: "#fef2f2", color: "#dc2626", border: "1px solid #fecaca" }}
                >
                  {error}
                </div>
              )}

              <button
                type="submit"
                className="btn-primary w-full justify-center py-3"
                disabled={loading}
              >
                {loading ? (
                  <span className="flex items-center gap-2">
                    <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
                    </svg>
                    Signing in...
                  </span>
                ) : (
                  <>
                    <LogIn size={16} />
                    Sign In
                  </>
                )}
              </button>
            </form>

            {/* Demo accounts */}
            <div className="mt-8 pt-6" style={{ borderTop: "1px solid var(--border)" }}>
              <div className="flex items-center gap-2 mb-3">
                <Shield size={12} style={{ color: "var(--text-muted)" }} />
                <span className="text-xs font-semibold uppercase tracking-widest" style={{ color: "var(--text-muted)" }}>
                  Demo Accounts
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {demoAccounts.map((acc) => (
                  <button
                    key={acc.label}
                    type="button"
                    onClick={() => { setEmail(acc.email); setPassword("password123"); }}
                    className="text-left px-3 py-2 rounded-lg text-xs transition-all"
                    style={{
                      background: "#f5f5f5",
                      border: "1px solid var(--border)",
                      color: "var(--text-secondary)",
                    }}
                  >
                    <div style={{ fontWeight: 600, color: "#000000" }}>{acc.label}</div>
                    <div className="truncate opacity-70">{acc.email}</div>
                  </button>
                ))}
              </div>
              <p className="text-xs mt-2 text-center" style={{ color: "var(--text-muted)" }}>
                All passwords: <code className="text-xs px-1 rounded" style={{ background: "#f0f0f0" }}>password123</code>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
