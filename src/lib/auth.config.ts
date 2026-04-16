import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import type { Role } from "@/generated/prisma";

// Lightweight auth config — NO prisma import (edge-safe)
// The actual DB lookup happens in the Credentials authorize function which runs on Node.js 
export const authConfig = {
  providers: [],
  callbacks: {
    async jwt({ token, user }: { token: Record<string, unknown>; user?: Record<string, unknown> }) {
      if (user) {
        token.id = user.id;
        token.role = user.role;
        token.universityId = user.universityId;
        token.teamId = user.teamId;
        token.universityName = user.universityName;
      }
      return token;
    },
    async session({ session, token }: { session: Record<string, unknown>; token: Record<string, unknown> }) {
      if (token && session.user) {
        (session.user as Record<string, unknown>).id = token.id;
        (session.user as Record<string, unknown>).role = token.role;
        (session.user as Record<string, unknown>).universityId = token.universityId;
        (session.user as Record<string, unknown>).teamId = token.teamId;
        (session.user as Record<string, unknown>).universityName = token.universityName;
      }
      return session;
    },
  },
  pages: { signIn: "/login" },
  session: { strategy: "jwt" as const },
  secret: process.env.NEXTAUTH_SECRET,
};
