"use server";

import bcrypt from "bcrypt";
import { eq } from "drizzle-orm";
import type { ReadonlyRequestCookies } from "next/dist/server/web/spec-extension/adapters/request-cookies";
import { cookies } from "next/headers";
import { redirect, RedirectType } from "next/navigation";
import { OtpType } from "~/constants/client";
import { invalidRequestToast, keysPrefixes, redisStore } from "~/constants/server";
import { OtpFormSchema } from "~/definitions/auth";
import {
  AuthCookieType,
  deleteOtpCache,
  getOtpInfoFromCookies,
  getOtpValidationError,
  type OtpInfos,
} from "~/lib/auth";
import { createSession } from "~/lib/session";
import { storeToastCookie } from "~/lib/storage";
import { db } from "~/server/db";
import { users } from "~/server/db/schema";

type FormState = { message?: string } | undefined;

let cookieStore: ReadonlyRequestCookies;

async function deleteOtpCacheAndCookie(id: string) {
  await deleteOtpCache(id, OtpType.Login);
  cookieStore.delete(AuthCookieType.Login);
}

async function clearAllAndGoToLoginPage(otpId: string) {
  await Promise.all([
    storeToastCookie(invalidRequestToast),
    deleteOtpCacheAndCookie(otpId),
  ]);

  redirect("/login", RedirectType.replace);
}

export async function verifyLoginOTP(_: FormState, formData: FormData) {
  const validation = OtpFormSchema.safeParse({
    otp: formData.get("login_otp"),
  });
  cookieStore = await cookies();

  if (!validation.success) {
    const message = getOtpValidationError(validation.error);
    return { message };
  }
  const { otp } = validation.data;
  const { id, email } = await getOtpInfoFromCookies(AuthCookieType.Login);
  const otpInfos = await redisStore.get<OtpInfos>(`${keysPrefixes.loginAttempt}:${id}`);

  if (!otpInfos) {
    return {
      message: "Provided OTP has expired.",
    };
  }

  if (email !== otpInfos.email) {
    await clearAllAndGoToLoginPage(id);
  }

  if (!bcrypt.compareSync(otp, otpInfos.otp)) {
    return {
      message: "Provided OTP is invalid.",
    };
  }

  const user = await db.query.users.findFirst({
    where: eq(users.email, email),
    columns: {
      id: true,
    },
  });

  if (!user) {
    await clearAllAndGoToLoginPage(id);
  }

  await Promise.all([createSession(user!.id), deleteOtpCacheAndCookie(id)]);

  redirect("/", RedirectType.replace);
}
