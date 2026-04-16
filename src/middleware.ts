import { NextRequest, NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // Allow public paths
  if (
    pathname.startsWith("/login") ||
    pathname.startsWith("/api/auth") ||
    pathname.startsWith("/_next") ||
    pathname === "/favicon.ico"
  ) {
    return NextResponse.next();
  }

  // Decode JWT from cookie — edge-safe, no DB access
  const token = await getToken({
    req,
    secret: process.env.NEXTAUTH_SECRET || process.env.AUTH_SECRET,
  });

  if (!token) {
    return NextResponse.redirect(new URL("/login", req.url));
  }

  const role = token.role as string;

  // Role-based route protection
  if (pathname.startsWith("/icr") && role !== "ICR") {
    return NextResponse.redirect(new URL("/login", req.url));
  }
  if (pathname.startsWith("/manager") && role !== "TEAM_MANAGER") {
    return NextResponse.redirect(new URL("/login", req.url));
  }
  if (pathname.startsWith("/executive") && role !== "EXEC_MANAGER") {
    return NextResponse.redirect(new URL("/login", req.url));
  }
  if (pathname.startsWith("/university") && role !== "UNIVERSITY_COUNTERPART") {
    return NextResponse.redirect(new URL("/login", req.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|api/auth).*)"],
};
