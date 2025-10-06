"use server";

import { hash } from "bcrypt";
import { cookies } from "next/headers";
import { randomBytes, createHash } from "node:crypto";
import { type JWTPayload } from "jose";
import {
  LOGIN_ATTEMPT_KEY_PREFIX,
  OTP_EXPIRED_AT,
  PASSWORD_RESET_KEY_PREFIX,
  redisStore,
  SESSION_COOKIE_EXPIRATION,
  VERIFY_COOKIE_EXPIRATION,
} from "~/constants/server";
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
  const expiresAt = SESSION_COOKIE_EXPIRATION;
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

export async function generateOTP(length = 6) {
  const buffer = randomBytes(64);
  const otp = (
    Number.parseInt(createHash("sha256").update(buffer).digest("hex"), 16) %
    1_000_000
  )
    .toString()
    .slice(0, length);

  return otp.padStart(length, "0");
}

export async function storeUserOTP(otp: string, email: string, type: OtpType) {
  const id = crypto.randomUUID();
  const [hashedOTP, otpInfoToken, cookieStore] = await Promise.all([
    hash(otp, 10),
    encrypt({ id, email }),
    cookies(),
  ]);

  const payload = { otp: hashedOTP, email };

  if (type === OtpType.Login) {
    await redisStore.set(`${LOGIN_ATTEMPT_KEY_PREFIX}:${id}`, payload, {
      ex: OTP_EXPIRED_AT,
    });
    cookieStore.set(AuthCookieType.Login, otpInfoToken, {
      expires: VERIFY_COOKIE_EXPIRATION,
    });
    return;
  }
  cookieStore.set(AuthCookieType.PasswordReset, otpInfoToken, {
    expires: VERIFY_COOKIE_EXPIRATION,
  });
  await redisStore.set(`${PASSWORD_RESET_KEY_PREFIX}:${id}`, payload, {
    ex: OTP_EXPIRED_AT,
  });
}

export async function createUserOTP(email: string, type: OtpType) {
  const otp = await generateOTP();
  await storeUserOTP(otp, email, type);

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
    });
  };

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
  const key =
    type === OtpType.Login
      ? `${LOGIN_ATTEMPT_KEY_PREFIX}:${id}`
      : `${PASSWORD_RESET_KEY_PREFIX}:${id}`;
  await redisStore.del(key);
}

export async function getOtpValidationError(
  error: zod.ZodError<{ otp: string }>,
) {
  const defaultErrorMessage = "OTP code validation failed.";
  const properties = zod.treeifyError(error).properties;

  if (!properties?.otp) return defaultErrorMessage;
  return properties.otp.errors[0] ?? defaultErrorMessage;
}
