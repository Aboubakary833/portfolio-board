"use server";

import * as zod from "zod";
import { redirect, RedirectType } from "next/navigation";
import { invalidRequestToast, keysPrefixes, redisStore } from "~/constants/server";
import { NewPasswordFormSchema } from "~/definitions/auth";
import { decrypt } from "~/lib/jwt";
import { db } from "~/server/db";
import { eq } from "drizzle-orm";
import { users } from "~/server/db/schema";
import { hash } from "bcrypt";
import { storeToastCookie } from "~/lib/storage";
import type { ToastProps } from "~/components/toast";
import { sendPasswordChangedMail } from "~/lib/mails";

type FormState =
  | {
      errors?: {
        token?: string[];
        password?: string[];
        password_confirmation?: string[];
      };
      message?: string;
    }
  | undefined;

export const successUpdateToast = {
  type: "success",
  message:
    "Your password has been change. You can login using the new password now.",
} as ToastProps;

export async function updateUserPassword(_: FormState, formData: FormData) {
  const data = Object.fromEntries(formData);
  const validation = NewPasswordFormSchema.safeParse(data);

  if (!validation.success) {
    return {
      errors: zod.flattenError(validation.error).fieldErrors,
    };
  }
  const { token, password } = validation.data;
  if (!token) {
    await storeToastCookie(invalidRequestToast);
    redirect("/password_reset", RedirectType.replace);
  }

  const payload = await decrypt<{ email: string }>(token);
  if (!payload) redirect("/login", RedirectType.replace);

  const cachedToken = await redisStore.get<string>(`${keysPrefixes.resetToken}:${payload.email}`);
  if (!cachedToken) {
    return {
      message: "Reset token expired.",
    };
  }

  if (token !== cachedToken) {
    return {
      message: "Invalid reset token.",
    };
  }

  const user = await db.query.users.findFirst({
    where: eq(users.email, payload.email),
    columns: {
      id: true,
    },
  });
  if (!user) redirect("/login", RedirectType.replace);
  const hashedPassword = await hash(password, 10);

  await Promise.all([
    db
      .update(users)
      .set({ password: hashedPassword })
      .where(eq(users.email, payload.email)),
    sendPasswordChangedMail(payload.email),
    storeToastCookie(successUpdateToast),
  ]);

  redirect("/login", RedirectType.replace);
}
