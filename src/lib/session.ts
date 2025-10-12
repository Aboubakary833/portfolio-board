import type { JWTPayload } from "jose";
import { expirations } from "~/constants/server";
import { encrypt } from "./jwt";
import { cookies } from "next/headers";

export type SessionPayload = JWTPayload & {
  id: string;
  expiresAt: Date;
};


export async function createSession(id: string) {
  const expiresAt = expirations.sessionCookie;
  const session = await encrypt({ id, expiresAt });
  const cookieStore = await cookies();

  cookieStore.set("user_session", session, {
	httpOnly: true,
	secure: true,
	expires: expiresAt,
	sameSite: "strict",
	path: "/",
  });
}

export async function deleteSession() {
	const cookieStore = await cookies();
	cookieStore.delete("user_session");
}
