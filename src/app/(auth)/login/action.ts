"use server";

import bcrypt from "bcrypt";
import { eq } from "drizzle-orm";
import { redirect, RedirectType } from "next/navigation";
import * as zod from "zod";
import { db } from "~/server/db";
import { users } from "~/server/db/schema";
import { LoginFormSchema, type FormState } from "./definition";
import { createUserOTP } from "~/lib/auth";
import { sendLoginOtpMail } from "~/lib/mails";

const INVALID_CREDENTIALS_MESSAGE = "Invalid credentials.";

export async function loginAction(_: FormState, formData: FormData) {
  const validation = LoginFormSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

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
      message: INVALID_CREDENTIALS_MESSAGE,
    };
  }

  const otp = await createUserOTP(email, "login");
  const { succeeded, errorMessage } = await sendLoginOtpMail(email, otp);

  if (!succeeded) {
    return {
      message: errorMessage,
    };
  }

  redirect("/login_verify", RedirectType.replace);
}
