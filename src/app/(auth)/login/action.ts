"use server"

import bcrypt from "bcrypt";
import { eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import * as zod from "zod";
import { db } from "~/server/db";
import { users } from "~/server/db/schema";
import { LoginFormSchema, type FormState } from "./definition";
import { generateOTP } from "~/lib/auth";
import { redisStore } from "~/constants";
import { sendLoginOtpMail } from "~/lib/mails";

const INVALID_CREDENTIALS_MESSAGE = "Invalid credentials.";


export async function loginAction(_: FormState, formData: FormData) {
  const validation = LoginFormSchema.safeParse({
    email: formData.get('email'),
    password: formData.get('password'),
  });

  if (!validation.success) {
     return {
      errors: zod.flattenError(validation.error).fieldErrors,
    }
  }
  
  const { email, password } = validation.data;
  const user = await db.query.users.findFirst({
    where: eq(users.email, email),
    columns: {
      id: true,
      password: true,
    },
  });

  if (!user) {
    return {
      message: INVALID_CREDENTIALS_MESSAGE,
    }
  }
  const hashedPassword = await bcrypt.hash(password, 10);

  if (user.password !== hashedPassword) {
    return {
      message: INVALID_CREDENTIALS_MESSAGE,
    }
  }

  const otp = generateOTP();
  redisStore.set(`login_opt:${email}`, otp, {ex: 15 * 60}); // Store Login OTP with an expiration time of 15 minutes

  await sendLoginOtpMail(email, otp);

  redirect("/login_verify");
}
