import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { Sidebar } from "@/components/layout/sidebar";
import { Header } from "@/components/layout/header";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();
  if (!session?.user) redirect("/login");

  return (
    <div className="min-h-screen" style={{ background: "var(--bg-base)" }}>
      <Sidebar />
      <Header />
      <main
        className="lg:ml-64 pt-16 min-h-screen"
        style={{ background: "var(--bg-base)" }}
      >
        <div className="p-6 animate-fade-in-up">{children}</div>
      </main>
    </div>
  );
}
