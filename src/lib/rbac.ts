import { auth } from "@/lib/auth";
import type { Role } from "@/generated/prisma";
import { NextResponse } from "next/server";

export async function getSession() {
  return await auth();
}

export async function requireAuth(allowedRoles?: Role[]) {
  const session = await getSession();
  if (!session?.user) {
    return { error: "Unauthorized", status: 401, session: null };
  }
  if (allowedRoles && !allowedRoles.includes(session.user.role as Role)) {
    return { error: "Forbidden", status: 403, session: null };
  }
  return { error: null, status: 200, session };
}

export function canEditActivity(
  activityDate: Date,
  userId: string,
  activityUserId: string,
  role: Role
): boolean {
  if (role !== "ICR") return false;
  if (userId !== activityUserId) return false;
  const diffMs = Date.now() - activityDate.getTime();
  const diffDays = diffMs / (1000 * 60 * 60 * 24);
  return diffDays <= 7;
}

export function buildActivityFilter(session: {
  user: { id: string; role: string; teamId?: string; universityId?: string };
}) {
  const { role, id, teamId, universityId } = session.user;

  switch (role) {
    case "ICR":
      return { userId: id };
    case "TEAM_MANAGER":
      return teamId
        ? { user: { teamId } }
        : { universityId: universityId ?? undefined };
    case "EXEC_MANAGER":
      return {}; // all
    case "UNIVERSITY_COUNTERPART":
      return { universityId: universityId ?? undefined };
    default:
      return { userId: id };
  }
}

export function unauthorizedResponse() {
  return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
}

export function forbiddenResponse() {
  return NextResponse.json({ error: "Forbidden" }, { status: 403 });
}
