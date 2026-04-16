import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth, buildActivityFilter } from "@/lib/rbac";

export async function GET(req: NextRequest) {
  const { session, error, status } = await requireAuth();
  if (error) return NextResponse.json({ error }, { status });

  const { searchParams } = new URL(req.url);
  const page = parseInt(searchParams.get("page") || "1");
  const limit = parseInt(searchParams.get("limit") || "20");
  const statusFilter = searchParams.get("status");
  const typeFilter = searchParams.get("type");
  const universityId = searchParams.get("universityId");
  const userId = searchParams.get("userId");
  const from = searchParams.get("from");
  const to = searchParams.get("to");

  const baseFilter = buildActivityFilter(session!);

  const where: Record<string, unknown> = { ...baseFilter };
  if (statusFilter) where.status = statusFilter;
  if (typeFilter) where.type = typeFilter;
  if (universityId && ["EXEC_MANAGER", "TEAM_MANAGER"].includes(session!.user.role)) {
    where.universityId = universityId;
  }
  if (userId && session!.user.role !== "ICR") where.userId = userId;
  if (from || to) {
    where.date = {};
    if (from) (where.date as Record<string, unknown>).gte = new Date(from);
    if (to) {
      const toDate = new Date(to);
      // If 'to' is just a date (no time component), set to end of day
      if (to.length === 10) {
        toDate.setHours(23, 59, 59, 999);
      }
      (where.date as Record<string, unknown>).lte = toDate;
    }
  }

  const [activities, total] = await Promise.all([
    prisma.activity.findMany({
      where,
      include: {
        user: { select: { id: true, name: true, email: true } },
        university: { select: { id: true, name: true } },
        files: true,
      },
      orderBy: { date: "desc" },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.activity.count({ where }),
  ]);

  return NextResponse.json({ activities, total, page, limit });
}

export async function POST(req: NextRequest) {
  const { session, error, status } = await requireAuth(["ICR"]);
  if (error) return NextResponse.json({ error }, { status });

  const body = await req.json();
  const { date, type, locations, notes, activityStatus } = body;

  if (!date || !type || !locations) {
    return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
  }

  const activity = await prisma.activity.create({
    data: {
      userId: session!.user.id,
      universityId: session!.user.universityId!,
      date: new Date(date),
      type,
      status: activityStatus || "DRAFT",
      locations,
      notes: notes || null,
    },
    include: {
      user: { select: { id: true, name: true } },
      university: { select: { id: true, name: true } },
    },
  });

  // Notify TM if submitted
  if (activity.status === "SUBMITTED") {
    const team = await prisma.team.findFirst({
      where: { id: session!.user.teamId! },
    });
    if (team?.managerId) {
      await prisma.notification.create({
        data: {
          userId: team.managerId,
          title: "New Activity Pending Approval",
          message: `${session!.user.name} submitted a ${type.replace(/_/g, " ")} for review.`,
          type: "APPROVAL_REQUEST",
        },
      });
    }
  }

  return NextResponse.json({ activity }, { status: 201 });
}
