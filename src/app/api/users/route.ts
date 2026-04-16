import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/rbac";
import bcrypt from "bcryptjs";

export async function GET() {
  const { error, status } = await requireAuth(["EXEC_MANAGER"]);
  if (error) return NextResponse.json({ error }, { status });

  const users = await prisma.user.findMany({
    include: {
      university: { select: { id: true, name: true } },
      team: { select: { id: true, name: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  const universities = await prisma.university.findMany({
    orderBy: { name: "asc" },
  });

  const teams = await prisma.team.findMany({
    include: { university: { select: { name: true } } },
    orderBy: { name: "asc" },
  });

  return NextResponse.json({ users, universities, teams });
}

export async function POST(req: NextRequest) {
  const { error, status } = await requireAuth(["EXEC_MANAGER"]);
  if (error) return NextResponse.json({ error }, { status });

  const body = await req.json();
  const { name, email, password, role, universityId, teamId } = body;

  if (!name || !email || !password || !role) {
    return NextResponse.json({ error: "Name, email, password, and role are required" }, { status: 400 });
  }

  // Check if email already exists
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    return NextResponse.json({ error: "Email already exists" }, { status: 409 });
  }

  const passwordHash = await bcrypt.hash(password, 10);

  const user = await prisma.user.create({
    data: {
      name,
      email,
      passwordHash,
      role,
      universityId: universityId || null,
      teamId: teamId || null,
    },
    include: {
      university: { select: { id: true, name: true } },
      team: { select: { id: true, name: true } },
    },
  });

  return NextResponse.json({ user }, { status: 201 });
}

export async function PUT(req: NextRequest) {
  const { error, status } = await requireAuth(["EXEC_MANAGER"]);
  if (error) return NextResponse.json({ error }, { status });

  const body = await req.json();
  const { id, name, email, role, universityId, teamId, active, password } = body;

  if (!id) {
    return NextResponse.json({ error: "User ID is required" }, { status: 400 });
  }

  const updateData: Record<string, unknown> = {};
  if (name) updateData.name = name;
  if (email) updateData.email = email;
  if (role) updateData.role = role;
  if (universityId !== undefined) updateData.universityId = universityId || null;
  if (teamId !== undefined) updateData.teamId = teamId || null;
  if (active !== undefined) updateData.active = active;
  if (password) updateData.passwordHash = await bcrypt.hash(password, 10);

  const user = await prisma.user.update({
    where: { id },
    data: updateData,
    include: {
      university: { select: { id: true, name: true } },
      team: { select: { id: true, name: true } },
    },
  });

  return NextResponse.json({ user });
}

export async function DELETE(req: NextRequest) {
  const { error, status } = await requireAuth(["EXEC_MANAGER"]);
  if (error) return NextResponse.json({ error }, { status });

  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");

  if (!id) {
    return NextResponse.json({ error: "User ID is required" }, { status: 400 });
  }

  // Soft delete - deactivate instead of hard delete
  await prisma.user.update({
    where: { id },
    data: { active: false },
  });

  return NextResponse.json({ success: true });
}
