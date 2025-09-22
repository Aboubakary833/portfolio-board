import "server-only";

import { cookies } from "next/headers";
import { env } from "~/env";
import { randomBytes, createHash } from "node:crypto";
import { SignJWT, jwtVerify, type JWTPayload } from "jose";
import { redisStore } from "~/constants";

type MailableOtpType = "login" | "passwordReset";
type MailableOtpResult = {
  id: string;
  otp: string;
};

interface SessionPayload extends JWTPayload {
  id: string;
  expiresAt: Date;
}

const secretKey = env.SESSION_SECRET;
const encodedKey = new TextEncoder().encode(secretKey);

export async function encrypt(payload: SessionPayload) {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(encodedKey);
}

export async function decrypt(session: string = "") {
  try {
    const { payload } = await jwtVerify(session, encodedKey, {
      algorithms: ["HS256"],
    });

    return payload as SessionPayload;
  } catch (error) {
    console.log("Failed to verify session");
  }
}

export async function createSession(id: string) {
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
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

export const generateOTP = (length: number = 6): string => {
  const buffer = randomBytes(64);
  const otp = (
    Number.parseInt(createHash("sha256").update(buffer).digest("hex"), 16) %
    1_000_000
  )
    .toString()
    .slice(0, length);

  return otp.padStart(length, "0");
};

export const createMailableOTP = async (
  email: string,
  type: MailableOtpType,
): Promise<MailableOtpResult> => {
  const id = crypto.randomUUID();
  const otp = generateOTP();
  const expiresAt = 15 * 60;

  if (type === "login") {
    redisStore.set(`login_attempt:${id}`, { otp, email }, { ex: expiresAt });
    return { id, otp };
  }

  redisStore.set(`password_reset:${id}`, { otp, email }, { ex: expiresAt });
  return { id, otp };
};
