"use server";

import { eq } from "drizzle-orm";
import { redirect, RedirectType } from "next/navigation";
import { OtpType } from "~/constants/client";
import { ResetFormSchema } from "~/definitions/auth";
import { createUserOTP } from "~/lib/auth";
import { sendPasswordResetOtpMail } from "~/lib/mails";
import { db } from "~/server/db";
import { users } from "~/server/db/schema";
import * as zod from "zod";

type FormState = { message: string } | undefined;

function getValidationErrorMessage(error: zod.ZodError<{ email: string }>) {
  const defaultErrorMessage = "There is an issue with the provided email.";
    const properties = zod.treeifyError(error).properties;
  
    if (!properties?.email) return defaultErrorMessage;
    return properties.email.errors[0] ?? defaultErrorMessage;
}

export async function sendResetRequestOTP(_: FormState, formData: FormData) {
  const validation = ResetFormSchema.safeParse({
    email: formData.get("email"),
  });
  if (!validation.success) {
    const message = getValidationErrorMessage(validation.error);
    return { message };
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
