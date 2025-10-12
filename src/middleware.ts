import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";
import { deleteSession, type SessionPayload } from "~/lib/session";
import { decrypt } from "./lib/jwt";

const publicRoutes = [
  "/login",
  "/login/verify",
  "/password_reset",
  "/password_reset/verify",
  "/new_password",
];

export const config = {
  runtime: "nodejs",
  matcher: ["/((?!api|_next/static|_next/image|.*\\.png|.*\\.svg$).*)"],
};

export default async function middleware(request: NextRequest) {
  const path = request.nextUrl.pathname;
  const isPublicRoute = publicRoutes.includes(path);
  const cookie = (await cookies()).get("user_session")?.value;
  const session = await decrypt<SessionPayload>(cookie);

  if (session === undefined && !isPublicRoute) {
     return NextResponse.redirect(new URL("/login", request.nextUrl));
  }

  if (session && session.expiresAt < new Date()) {
    await deleteSession();
    return NextResponse.redirect(new URL("/login", request.nextUrl));
  }

  if (session && isPublicRoute) {
    return NextResponse.redirect(new URL("/", request.nextUrl));
  }

  return NextResponse.next();
}
