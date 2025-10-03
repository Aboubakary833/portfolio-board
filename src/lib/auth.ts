"use server";

import bcrypt from "bcrypt";
import { cookies } from "next/headers";
import { randomBytes, createHash } from "node:crypto";
import { type JWTPayload } from "jose";
import { redisStore } from "~/constants/server";
import { redirect, RedirectType } from "next/navigation";
import { decrypt, encrypt } from "./jwt";
import { OtpType } from "~/constants/client";
import * as zod from "zod";
import { storeToastCookie } from "./storage";

export type SessionPayload = JWTPayload & {
  id: string;
  expiresAt: Date;
};

export type OtpInfoPayload = JWTPayload & {
  id: string;
  email: string;
};

export type PasswordResetPayload = JWTPayload & { email: string };

export type OtpInfos = {
  otp: string;
  email: string;
};

export enum AuthCookieType {
  Login = "LOGIN_ATTEMPT",
  PasswordReset = "PASSWORD_RESET_REQUEST",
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

export async function generateOTP (length = 6) {
  const buffer = randomBytes(64);
  const otp = (
    Number.parseInt(createHash("sha256").update(buffer).digest("hex"), 16) %
    1_000_000
  )
    .toString()
    .slice(0, length);

  return otp.padStart(length, "0");
};

export async function createUserOTP(email: string, type: OtpType) {
  const id = crypto.randomUUID();
  const otp = await generateOTP();
  const expiresAt = 15 * 60;
  const [hashedOTP, otpInfoToken, cookieStore] = await Promise.all([
    bcrypt.hash(otp, 10),
    encrypt({ id, email }),
    cookies(),
  ]);
  const payload = { otp: hashedOTP, email };

  if (type === OtpType.Login) {
    await redisStore.set(`login_attempt:${id}`, payload, { ex: expiresAt });
    cookieStore.set(AuthCookieType.Login, otpInfoToken);

    return otp;
  }
  cookieStore.set(AuthCookieType.PasswordReset, otpInfoToken);
  await redisStore.set(`password_reset:${id}`, payload, { ex: expiresAt });

  return otp;
}

export async function getOtpInfoFromCookies(type: AuthCookieType) {
  const cookieStore = await cookies();
  const redirectTo =
    type === AuthCookieType.Login ? "/login" : "/password_reset";
  const info = cookieStore.get(type);
  const toastNotAllowedAction = async () => {
    await storeToastCookie({
      type: "error",
      message: "You are not allowed to perform this action.",
    })
  }

  if (!info) {
    await toastNotAllowedAction();
    redirect(redirectTo, RedirectType.replace);
  }
  const otpInfoPayload = await decrypt<OtpInfoPayload>(info.value);

  if (!otpInfoPayload) {
    await toastNotAllowedAction();
    cookieStore.delete(AuthCookieType.Login);
    redirect(redirectTo, RedirectType.replace);
  }

  return otpInfoPayload;
}

export async function deleteOtpCache(id: string, type: OtpType) {
  const key = type === OtpType.Login ? `login_attempt:${id}` : `password_reset:${id}`;
  await redisStore.del(key);
}

export async function getOtpValidationError(error: zod.ZodError<{otp: string}>) {
  const defaultErrorMessage = "OTP code validation failed.";
  const properties = zod.treeifyError(error).properties;
  
  if (!properties?.otp) return defaultErrorMessage;
  return properties.otp.errors[0] ?? defaultErrorMessage;
}
