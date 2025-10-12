import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";
import { type SessionPayload } from "~/lib/session";
import { decrypt } from "./lib/jwt";

const publicRoutes = ["/login", "/password_reset", "/new_password"];

export const config = {
  runtime: "nodejs",
  matcher: ["/((?!api|_next/static|_next/image|.*\\.png|.*\\.svg$).*)"],
};

export default async function middleware(request: NextRequest) {
  const path = request.nextUrl.pathname;
  const isPublicRoute = publicRoutes.includes(path);
  const cookie = (await cookies()).get("user_token")?.value;
  const session = await decrypt<SessionPayload>(cookie);

  if (
    (!session && !isPublicRoute) ||
    (session && session.expiresAt < new Date())
  ) {
    return NextResponse.redirect(new URL("/login", request.nextUrl));
  }

  if (isPublicRoute) {
	return NextResponse.redirect(new URL("/", request.nextUrl));
  }

  return NextResponse.next();
}
