import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/rbac";

export async function GET(req: NextRequest) {
  const { session, error, status } = await requireAuth(["TEAM_MANAGER", "EXEC_MANAGER"]);
  if (error) return NextResponse.json({ error }, { status });

  const { searchParams } = new URL(req.url);
  const month = parseInt(searchParams.get("month") || String(new Date().getMonth() + 1));
  const year = parseInt(searchParams.get("year") || String(new Date().getFullYear()));
  const teamId = searchParams.get("teamId") || session!.user.teamId;

  const targets = await prisma.target.findMany({
    where: {
      month,
      year,
      ...(teamId ? { teamId } : {}),
    },
    include: {
      team: { select: { id: true, name: true } },
      university: { select: { id: true, name: true } },
    },
  });

  return NextResponse.json({ targets });
}

export async function POST(req: NextRequest) {
  const { session, error, status } = await requireAuth(["TEAM_MANAGER", "EXEC_MANAGER"]);
  if (error) return NextResponse.json({ error }, { status });

  const body = await req.json();
  const { teamId, universityId, month, year, collegeVisits, agentMeetings, seminars, trainings } = body;

  const tid = teamId || session!.user.teamId;
  const uid = universityId || session!.user.universityId;

  if (!tid || !uid) return NextResponse.json({ error: "Missing team or university" }, { status: 400 });

  const target = await prisma.target.upsert({
    where: { teamId_month_year: { teamId: tid, month, year } },
    update: { collegeVisits, agentMeetings, seminars, trainings },
    create: { teamId: tid, universityId: uid, month, year, collegeVisits, agentMeetings, seminars, trainings },
  });

  return NextResponse.json({ target }, { status: 201 });
}
