import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/rbac";
import { getMonthRange } from "@/lib/utils";

export async function GET(req: NextRequest) {
  const { session, error, status } = await requireAuth();
  if (error) return NextResponse.json({ error }, { status });

  const { searchParams } = new URL(req.url);
  const month = parseInt(searchParams.get("month") || String(new Date().getMonth() + 1));
  const year = parseInt(searchParams.get("year") || String(new Date().getFullYear()));
  const userId = searchParams.get("userId") || session!.user.id;

  const { start, end } = getMonthRange(year, month);

  const where: Record<string, unknown> = {
    date: { gte: start, lte: end },
  };

  // Role-based filtering
  if (session!.user.role === "ICR") {
    where.userId = session!.user.id;
  } else if (session!.user.role !== "EXEC_MANAGER") {
    where.userId = userId;
  }

  const activities = await prisma.activity.findMany({
    where,
    select: { date: true, status: true, type: true, id: true },
    orderBy: { date: "asc" },
  });

  // Group by date string
  const calendar: Record<string, { count: number; statuses: string[]; types: string[] }> = {};
  for (const act of activities) {
    const key = act.date.toISOString().split("T")[0];
    if (!calendar[key]) calendar[key] = { count: 0, statuses: [], types: [] };
    calendar[key].count++;
    calendar[key].statuses.push(act.status);
    calendar[key].types.push(act.type);
  }

  return NextResponse.json({ calendar });
}
