import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth, canEditActivity } from "@/lib/rbac";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { session, error, status } = await requireAuth();
  if (error) return NextResponse.json({ error }, { status });
  const { id } = await params;

  const activity = await prisma.activity.findUnique({
    where: { id },
    include: {
      user: { select: { id: true, name: true, email: true } },
      university: { select: { id: true, name: true } },
      files: true,
    },
  });

  if (!activity) return NextResponse.json({ error: "Not found" }, { status: 404 });

  // Access control
  const role = session!.user.role;
  if (role === "ICR" && activity.userId !== session!.user.id) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  if (role === "UNIVERSITY_COUNTERPART" && activity.universityId !== session!.user.universityId) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  return NextResponse.json({ activity });
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { session, error, status } = await requireAuth(["ICR"]);
  if (error) return NextResponse.json({ error }, { status });
  const { id } = await params;

  const activity = await prisma.activity.findUnique({ where: { id } });
  if (!activity) return NextResponse.json({ error: "Not found" }, { status: 404 });

  if (!canEditActivity(activity.date, session!.user.id, activity.userId, session!.user.role as "ICR")) {
    return NextResponse.json(
      { error: "Cannot edit activity older than 7 days" },
      { status: 403 }
    );
  }

  const body = await req.json();
  const { type, locations, notes, activityStatus } = body;

  const updated = await prisma.activity.update({
    where: { id },
    data: {
      type: type || activity.type,
      locations: locations || activity.locations,
      notes: notes !== undefined ? notes : activity.notes,
      status: activityStatus || activity.status,
    },
    include: {
      user: { select: { id: true, name: true } },
      university: { select: { id: true, name: true } },
      files: true,
    },
  });

  return NextResponse.json({ activity: updated });
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { session, error, status } = await requireAuth(["TEAM_MANAGER", "EXEC_MANAGER"]);
  if (error) return NextResponse.json({ error }, { status });
  const { id } = await params;

  const body = await req.json();
  const { action, rejectedNote } = body; // action: "approve" | "reject"

  const activity = await prisma.activity.findUnique({
    where: { id },
    include: { user: true },
  });
  if (!activity) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const newStatus = action === "approve" ? "APPROVED" : "REJECTED";

  const updated = await prisma.activity.update({
    where: { id },
    data: {
      status: newStatus,
      rejectedNote: action === "reject" ? (rejectedNote || "Activity rejected.") : null,
    },
  });

  // Notify ICR
  await prisma.notification.create({
    data: {
      userId: activity.userId,
      title: `Activity ${newStatus === "APPROVED" ? "Approved" : "Rejected"}`,
      message:
        newStatus === "APPROVED"
          ? `Your ${activity.type.replace(/_/g, " ")} on ${activity.date.toDateString()} was approved.`
          : `Your ${activity.type.replace(/_/g, " ")} on ${activity.date.toDateString()} was rejected. ${rejectedNote || ""}`,
      type: "STATUS_UPDATE",
    },
  });

  return NextResponse.json({ activity: updated });
}
