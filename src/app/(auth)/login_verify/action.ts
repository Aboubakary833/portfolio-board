import bcrypt from "bcrypt";
import { eq } from "drizzle-orm";
import type { ReadonlyRequestCookies } from "next/dist/server/web/spec-extension/adapters/request-cookies";
import { cookies } from "next/headers";
import { redirect, RedirectType } from "next/navigation";
import * as zod from "zod";
import { redisStore } from "~/constants";
import {
  AuthCookieType,
  createSession,
  decryptOtpInfo,
  type OtpInfos,
} from "~/lib/auth";
import { db } from "~/server/db";
import { users } from "~/server/db/schema";

type FormState = { message: string } | undefined;

const OtpSchema = zod.object({
  otp: zod
    .string()
    .length(6, { error: "OTP must be 6 digits long" })
    .regex(/^\d+$/, { error: "OTP must contain only digits" }),
});

async function getTwoFactorPayloadFromCookies(store: ReadonlyRequestCookies) {
  const otpCookie = store.get(AuthCookieType.Login);

  if (!otpCookie) redirect("/login", RedirectType.replace);
  const twoFactorPayload = await decryptOtpInfo(otpCookie.value);

  if (!twoFactorPayload) {
    store.delete(AuthCookieType.Login);
    redirect("/login", RedirectType.replace);
  }

  return twoFactorPayload;
}

export async function verify(_: FormState, formData: FormData) {
  const validation = OtpSchema.safeParse({ otp: formData.get("otp") });
  const cookieStore = await cookies();

  if (!validation.success) {
    return {
      message: validation.error.name,
    };
  }
  const { otp } = validation.data;
  const twoFactorPayload = await getTwoFactorPayloadFromCookies(cookieStore);
  const otpInfos = await redisStore.get<OtpInfos>(twoFactorPayload.id);

  if (!otpInfos) {
    return {
      message: "Provided OTP has expired.",
    };
  }

  if (twoFactorPayload.email !== otpInfos.email) {
    return {
      message: "Invalid request. Go to the login page an try again.",
    };
  }

  if (!bcrypt.compareSync(otp, otpInfos.otp)) {
    return {
      message: "Provided OTP is invalid.",
    };
  }

  const user = await db.query.users.findFirst({
    where: eq(users.email, otpInfos.email),
    columns: {
      id: true,
    },
  });

  if (!user) {
    cookieStore.delete(AuthCookieType.Login);
    redirect("/login", RedirectType.replace);
  }

  await createSession(user.id);

  redirect("/", RedirectType.replace);
}
