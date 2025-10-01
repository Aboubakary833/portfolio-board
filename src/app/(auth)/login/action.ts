"use server";

import bcrypt from "bcrypt";
import { eq } from "drizzle-orm";
import { redirect, RedirectType } from "next/navigation";
import * as zod from "zod";
import { db } from "~/server/db";
import { users } from "~/server/db/schema";
import { createUserOTP } from "~/lib/auth";
import { sendLoginOtpMail } from "~/lib/mails";
import { LoginFormSchema } from "~/definitions/auth";
import { OtpType } from "~/constants/client";


type FormState =
  | {
      errors?: {
        email?: string[];
        password?: string[];
      };
      message?: string;
    }
  | undefined;

export async function login(_: FormState, formData: FormData) {
  const validation = LoginFormSchema.safeParse(Object.fromEntries(formData));

  if (!validation.success) {
    return {
      errors: zod.flattenError(validation.error).fieldErrors,
    };
  }

  const { email, password } = validation.data;
  const user = await db.query.users.findFirst({
    where: eq(users.email, email),
    columns: {
      id: true,
      password: true,
    },
  });

  if (!user || !bcrypt.compareSync(password, user.password)) {
    return {
      message: "Invalid credentials.",
    };
  }

  const otp = await createUserOTP(email, OtpType.Login);
  const { succeeded, errorMessage } = await sendLoginOtpMail(email, otp);

  if (!succeeded) {
    return {
      message: errorMessage,
    };
  }

  redirect("/login/verify", RedirectType.replace);
}
