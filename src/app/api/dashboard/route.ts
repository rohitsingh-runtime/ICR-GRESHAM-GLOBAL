import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/rbac";
import { getMonthRange } from "@/lib/utils";

export async function GET(req: NextRequest) {
  const { session, error, status } = await requireAuth();
  if (error) return NextResponse.json({ error }, { status });

  const now = new Date();
  const { start: monthStart, end: monthEnd } = getMonthRange(now.getFullYear(), now.getMonth() + 1);
  const { start: weekStart } = getMonthRange(now.getFullYear(), now.getMonth() + 1);
  weekStart.setDate(now.getDate() - 6);

  const role = session!.user.role;

  if (role === "ICR") {
    const where = { userId: session!.user.id };
    const [monthTotal, typeCounts, pending, weekActivities] = await Promise.all([
      prisma.activity.count({ where: { ...where, date: { gte: monthStart, lte: monthEnd } } }),
      prisma.activity.groupBy({ by: ["type"], where: { ...where, date: { gte: monthStart, lte: monthEnd } }, _count: true }),
      prisma.activity.count({ where: { ...where, status: "SUBMITTED" } }),
      prisma.activity.findMany({ where: { ...where, date: { gte: weekStart, lte: monthEnd } }, orderBy: { date: "desc" }, take: 10, include: { university: { select: { name: true } } } }),
    ]);
    const counts = Object.fromEntries(typeCounts.map((t) => [t.type, t._count]));
    return NextResponse.json({ role, monthTotal, counts, pending, weekActivities });
  }

  if (role === "TEAM_MANAGER") {
    const teamId = session!.user.teamId;
    const [teamMembers, pending, approvedMonth, typeCounts] = await Promise.all([
      prisma.user.findMany({ where: { teamId: teamId!, role: "ICR" }, select: { id: true, name: true } }),
      prisma.activity.count({ where: { user: { teamId: teamId! }, status: "SUBMITTED" } }),
      prisma.activity.count({ where: { user: { teamId: teamId! }, status: "APPROVED", date: { gte: monthStart, lte: monthEnd } } }),
      prisma.activity.groupBy({ by: ["type"], where: { user: { teamId: teamId! }, date: { gte: monthStart, lte: monthEnd } }, _count: true }),
    ]);
    const perICR = await Promise.all(
      teamMembers.map(async (m) => {
        const acts = await prisma.activity.groupBy({ by: ["type"], where: { userId: m.id, date: { gte: monthStart, lte: monthEnd } }, _count: true });
        return { ...m, activities: Object.fromEntries(acts.map((a) => [a.type, a._count])) };
      })
    );
    const targets = await prisma.target.findFirst({ where: { teamId: teamId!, month: now.getMonth() + 1, year: now.getFullYear() } });
    return NextResponse.json({ role, pending, approvedMonth, teamMembers: perICR, typeCounts: Object.fromEntries(typeCounts.map((t) => [t.type, t._count])), targets });
  }

  if (role === "EXEC_MANAGER") {
    const universities = await prisma.university.findMany({ where: { active: true } });
    const uniStats = await Promise.all(
      universities.map(async (u) => {
        const acts = await prisma.activity.groupBy({ by: ["type"], where: { universityId: u.id, date: { gte: monthStart, lte: monthEnd } }, _count: true });
        const total = await prisma.activity.count({ where: { universityId: u.id, date: { gte: monthStart, lte: monthEnd } } });
        const icrs = await prisma.user.count({ where: { universityId: u.id, role: "ICR" } });
        return { id: u.id, name: u.name, region: u.region, total, icrs, types: Object.fromEntries(acts.map((a) => [a.type, a._count])) };
      })
    );
    const totalAll = uniStats.reduce((s, u) => s + u.total, 0);
    // Monthly trend (last 6 months)
    const trend = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const { start, end } = getMonthRange(d.getFullYear(), d.getMonth() + 1);
      const count = await prisma.activity.count({ where: { date: { gte: start, lte: end } } });
      trend.push({ month: start.toLocaleDateString("en", { month: "short", year: "2-digit" }), count });
    }
    return NextResponse.json({ role, uniStats, totalAll, trend });
  }

  if (role === "UNIVERSITY_COUNTERPART") {
    const uniId = session!.user.universityId;
    const [total, typeCounts, trend] = await Promise.all([
      prisma.activity.count({ where: { universityId: uniId!, date: { gte: monthStart, lte: monthEnd } } }),
      prisma.activity.groupBy({ by: ["type"], where: { universityId: uniId!, date: { gte: monthStart, lte: monthEnd } }, _count: true }),
      (async () => {
        const arr = [];
        for (let i = 5; i >= 0; i--) {
          const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
          const { start, end } = getMonthRange(d.getFullYear(), d.getMonth() + 1);
          const count = await prisma.activity.count({ where: { universityId: uniId!, date: { gte: start, lte: end } } });
          arr.push({ month: start.toLocaleDateString("en", { month: "short", year: "2-digit" }), count });
        }
        return arr;
      })(),
    ]);
    return NextResponse.json({ role, total, typeCounts: Object.fromEntries(typeCounts.map((t) => [t.type, t._count])), trend });
  }

  return NextResponse.json({ error: "Unsupported role" }, { status: 400 });
}
