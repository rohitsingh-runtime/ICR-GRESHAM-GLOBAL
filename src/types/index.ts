import type { DefaultSession } from "next-auth";
import type { Role } from "@/generated/prisma";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      role: Role;
      universityId?: string;
      teamId?: string;
      universityName?: string;
    } & DefaultSession["user"];
  }

  interface User {
    role: Role;
    universityId?: string;
    teamId?: string;
    universityName?: string;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    role: Role;
    universityId?: string;
    teamId?: string;
    universityName?: string;
  }
}

export interface ActivityWithRelations {
  id: string;
  userId: string;
  universityId: string;
  date: Date;
  type: string;
  status: string;
  locations: string;
  notes?: string | null;
  rejectedNote?: string | null;
  createdAt: Date;
  updatedAt: Date;
  user: {
    id: string;
    name: string;
    email: string;
  };
  university: {
    id: string;
    name: string;
  };
  files: {
    id: string;
    filename: string;
    url: string;
    mimetype: string;
  }[];
}

export interface DashboardStats {
  totalActivities: number;
  collegeVisits: number;
  agentMeetings: number;
  seminars: number;
  trainings: number;
  pendingApprovals?: number;
  approvedActivities?: number;
  draftActivities?: number;
}

export interface CalendarDay {
  date: Date;
  currentMonth: boolean;
  activityCount?: number;
  hasSubmitted?: boolean;
  hasDraft?: boolean;
}

export interface UniversityStats {
  id: string;
  name: string;
  totalActivities: number;
  collegeVisits: number;
  agentMeetings: number;
  seminars: number;
  trainings: number;
  activeICRs: number;
}
