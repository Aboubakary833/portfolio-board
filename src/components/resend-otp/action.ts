"use server";

import { eq } from "drizzle-orm";
import { redirect, RedirectType } from "next/navigation";
import { OtpType } from "~/constants/client";
import {
  RESEND_ATTEMPT_KEY_PREFIX,
  INVALID_REQUEST_TOAST,
  redisStore,
} from "~/constants/server";
import {
  AuthCookieType,
  createUserOTP,
  deleteOtpCache,
  getOtpInfoFromCookies,
} from "~/lib/auth";
import { sendLoginOtpMail, sendPasswordResetOtpMail } from "~/lib/mails";
import { storeToastCookie } from "~/lib/storage";
import { db } from "~/server/db";
import { users } from "~/server/db/schema";

const SUCCESS_RESULT = {
  succeeded: true,
  message: "A new OTP has been sent to your mailbox.",
};

async function getResendOtpAttempt(id: string) {
  const key = `${RESEND_ATTEMPT_KEY_PREFIX}:${id}`;
  const attempt = await redisStore.get<number>(key);
  if (!attempt) {
    await redisStore.set(key, 0, { ex: 60 * 60 });
    return 0;
  }
  return attempt;
}

export async function resendOtp(type: OtpType) {
  const cookieType =
    type === OtpType.Login
      ? AuthCookieType.Login
      : AuthCookieType.PasswordReset;
  const { id, email } = await getOtpInfoFromCookies(cookieType);
  const user = await db.query.users.findFirst({
    where: eq(users.email, email),
    columns: {
      id: true,
    },
  });

  if (!user) {
    await storeToastCookie(INVALID_REQUEST_TOAST);
    redirect(`/${type}`, RedirectType.replace);
  }
  const attempt = await getResendOtpAttempt(id);

  if (attempt >= 5) {
    return {
      succeeded: false,
      message: "Total attempt(5) reached. Wait about an hour and retry.",
    };
  }
  await Promise.all([
    deleteOtpCache(id, type),
    redisStore.incr(`${RESEND_ATTEMPT_KEY_PREFIX}:${id}`),
  ]);

  const otp = await createUserOTP(email, type);

  if (type === OtpType.Login) {
    await sendLoginOtpMail(email, otp);
    return SUCCESS_RESULT;
  }
  await sendPasswordResetOtpMail(email, otp);
  return SUCCESS_RESULT;
}
