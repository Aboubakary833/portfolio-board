import "server-only";

import bcrypt from "bcrypt";
import { cookies } from "next/headers";
import { env } from "~/env";
import { randomBytes, createHash } from "node:crypto";
import { SignJWT, jwtVerify, type JWTPayload } from "jose";
import { redisStore } from "~/constants";

type MailableOtpType = "login" | "passwordReset";

type SessionPayload = JWTPayload & {
  id: string;
  expiresAt: Date;
};

type TwoFactorPayload = JWTPayload & {
  id: string;
  email: string;
};

export type OtpInfos = {
  otp: string;
  email: string;
};

export enum AuthCookieType {
  Login = "LOGIN_ATTEMPT",
  PasswordReset = "PASSWORD_RESET_REQUEST",
}

const appKey = env.APP_KEY;
const encodedKey = new TextEncoder().encode(appKey);

export async function encryptSession(payload: SessionPayload) {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(encodedKey);
}

export async function decryptSession(session = "") {
  try {
    const { payload } = await jwtVerify(session, encodedKey, {
      algorithms: ["HS256"],
    });

    return payload as SessionPayload;
  } catch (error) {
    console.log("Session verification failed:", error);
  }
}

export async function createSession(id: string) {
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
  const session = await encryptSession({ id, expiresAt });
  const cookieStore = await cookies();

  cookieStore.set("user_session", session, {
    httpOnly: true,
    secure: true,
    expires: expiresAt,
    sameSite: "strict",
    path: "/",
  });
}

export const generateOTP = (length = 6): string => {
  const buffer = randomBytes(64);
  const otp = (
    Number.parseInt(createHash("sha256").update(buffer).digest("hex"), 16) %
    1_000_000
  )
    .toString()
    .slice(0, length);

  return otp.padStart(length, "0");
};

export async function encryptOtpInfo(payload: TwoFactorPayload) {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("16min")
    .sign(encodedKey);
}

export async function decryptOtpInfo(id: string) {
  try {
    const { payload } = await jwtVerify(id, encodedKey, {
      algorithms: ["HS256"],
    });

    return payload as TwoFactorPayload;
  } catch (error) {
    console.log("Failed to decrypt otp:", error);
  }
}

export async function createUserOTP(email: string, type: MailableOtpType) {
  const id = crypto.randomUUID();
  const otp = generateOTP();
  const expiresAt = 15 * 60;
  const [hashedOTP, otpInfoToken, cookieStore] = await Promise.all([
    bcrypt.hash(otp, 10),
    encryptOtpInfo({ id, email }),
    cookies(),
  ]);

  if (type === "login") {
    await redisStore.set(
      `login_attempt:${id}`,
      { otp: hashedOTP, email },
      { ex: expiresAt },
    );
    cookieStore.set(AuthCookieType.Login, otpInfoToken);

    return otp;
  }
  cookieStore.set(AuthCookieType.PasswordReset, otpInfoToken);
  await redisStore.set(
    `password_reset:${id}`,
    { otp: hashedOTP, email },
    { ex: expiresAt },
  );

  return otp;
}
