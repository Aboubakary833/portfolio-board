import bcrypt from "bcrypt";
import { eq } from "drizzle-orm";
import { cookies } from "next/headers";
import { redirect, RedirectType } from "next/navigation";
import { redisStore } from "~/constants";
import { OtpFormSchema } from "~/definitions/auth";
import { AuthCookieType, getOtpInfoFromCookies, type OtpInfos } from "~/lib/auth";
import { encrypt } from "~/lib/jwt";
import { db } from "~/server/db";
import { users } from "~/server/db/schema";

type FormState = { message: string } | undefined;


export async function verifyResetPasswordOTP(_: FormState, formData: FormData) {
  const validation = OtpFormSchema.safeParse({ otp: formData.get("reset_otp") });
  const cookieStore = await cookies();

  if (!validation.success) {
	return {
	  message: validation.error.message,
	};
  }
  const { otp } = validation.data;
  const twoFactorPayload = await getOtpInfoFromCookies(AuthCookieType.Login);
  const key = `password_reset:${twoFactorPayload.id}`;
  const otpInfos = await redisStore.get<OtpInfos>(key);

  if (!otpInfos) {
	return {
	  message: "Provided OTP has expired.",
	};
  }

  if (twoFactorPayload.email !== otpInfos.email) {
	await redisStore.del(key);
	cookieStore.delete(AuthCookieType.PasswordReset)

	return {
	  message: "Invalid request. Go to the password reset page an try again.",
	};
  }

  if (!bcrypt.compareSync(otp, otpInfos.otp)) {
	await redisStore.del(key);
	return {
	  message: "Provided OTP is invalid.",
	};
  }

  const user = await db.query.users.findFirst({
	where: eq(users.email, otpInfos.email),
	columns: {
	  id: true,
	  email: true,
	},
  });

  if (!user) {
	await redisStore.del(key);
	cookieStore.delete(AuthCookieType.PasswordReset);
	redirect("/password_reset", RedirectType.replace);
  }

  const resetToken = await encrypt({ email: user.email });
  cookieStore.set(AuthCookieType.NewPassword, resetToken);

  await redisStore.del(key);
  cookieStore.delete(AuthCookieType.PasswordReset);
  
  redirect("/new_password", RedirectType.replace);
}
