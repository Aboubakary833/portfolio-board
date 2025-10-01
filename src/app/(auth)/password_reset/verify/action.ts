"use server";

import bcrypt from "bcrypt";
import { eq } from "drizzle-orm";
import type { ReadonlyRequestCookies } from "next/dist/server/web/spec-extension/adapters/request-cookies";
import { cookies } from "next/headers";
import { redirect, RedirectType } from "next/navigation";
import { OtpType } from "~/constants/client";
import { ATTEMPT_KEY_PREFIX } from "~/constants/server";
import { INVALID_REQUEST_TOAST, redisStore } from "~/constants/server";
import { OtpFormSchema } from "~/definitions/auth";
import {
  AuthCookieType,
  deleteOtpCache,
  getOtpInfoFromCookies,
  getOtpValidationError,
  type OtpInfos,
} from "~/lib/auth";
import { encrypt } from "~/lib/jwt";
import { storeToastCookie } from "~/lib/storage";
import { db } from "~/server/db";
import { users } from "~/server/db/schema";

type FormState = { message: string } | undefined;

const OTP_INFO_KEY_PREFIX = "password_reset";
const RESET_TOKEN_KEY_PREFIX = "reset_token";

let cookieStore: ReadonlyRequestCookies;

async function deleteOtpCacheAndCookie(id: string) {
    await Promise.all([
      deleteOtpCache(id, OtpType.PasswordReset),
      redisStore.del(`${ATTEMPT_KEY_PREFIX}:${id}`),
    ]);
    cookieStore.delete(AuthCookieType.PasswordReset);
  }

  async function clearAllAndGoToResetPage(cacheId: string) {
    await Promise.all([
      deleteOtpCacheAndCookie(cacheId),
      storeToastCookie(INVALID_REQUEST_TOAST),
    ]);

    redirect("/password_reset", RedirectType.replace);
  }

export async function verifyResetPasswordOTP(_: FormState, formData: FormData) {
  cookieStore = await cookies();
  const validation = OtpFormSchema.safeParse({
    otp: formData.get("reset_otp"),
  });

  if (!validation.success) {
    const message = await getOtpValidationError(validation.error);
    return { message };
  }

  const { otp } = validation.data;
  const { id, email } = await getOtpInfoFromCookies(AuthCookieType.PasswordReset);
  const otpCacheInfos = await redisStore.get<OtpInfos>(`${OTP_INFO_KEY_PREFIX}:${id}`);

  if (!otpCacheInfos) {
    return {
      message: "Provided OTP has expired.",
    };
  }

  if (email !== otpCacheInfos.email) {
    await clearAllAndGoToResetPage(id);
  }

  if (!bcrypt.compareSync(otp, otpCacheInfos.otp)) {
    return {
      message: "Provided OTP is invalid.",
    };
  }
  const user = await db.query.users.findFirst({
      where: eq(users.email, email),
      columns: {
        id: true,
        email: true,
      },
    });

  if (!user) {
    await clearAllAndGoToResetPage(id);
  }

  const resetToken = await encrypt({ email });
  await Promise.all([
    redisStore.set(`${RESET_TOKEN_KEY_PREFIX}:${email}`, resetToken),
    deleteOtpCacheAndCookie(id),
  ]);

  redirect(`/new_password?token=${resetToken}`, RedirectType.replace);
}
