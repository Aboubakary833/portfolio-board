"use server";

import { eq } from "drizzle-orm";
import { redirect, RedirectType } from "next/navigation";
import { OtpType } from "~/constants/client";
import { ResetFormSchema } from "~/definitions/auth";
import { createUserOTP } from "~/lib/auth";
import { sendPasswordResetOtpMail } from "~/lib/mails";
import { db } from "~/server/db";
import { users } from "~/server/db/schema";

type FormState = { message: string } | undefined;

export async function sendResetRequestOTP(_: FormState, formData: FormData) {
  const validation = ResetFormSchema.safeParse({
    email: formData.get("email"),
  });
  if (!validation.success) {
    return {
      message: validation.error.message,
    };
  }

  const { email } = validation.data;
  const user = await db.query.users.findFirst({
    where: eq(users.email, email),
    columns: { id: true },
  });

  if (user) {
    const otp = await createUserOTP(email, OtpType.PasswordReset);
    const response = await sendPasswordResetOtpMail(email, otp);

    if (!response.succeeded) {
      return {
        message: response.errorMessage!,
      };
    }
  }

  redirect("/password_reset/verify", RedirectType.replace);
}
