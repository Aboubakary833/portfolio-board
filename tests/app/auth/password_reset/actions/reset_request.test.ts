import { expect, test, vi } from "vitest";
import { OtpType } from "~/constants/client";
import * as authLib from "~/lib/auth";
import { db } from "~/server/db";
import { users } from "~/server/db/schema";
import { sendPasswordResetOtpMail } from "~/lib/mails";
import { eq } from "drizzle-orm";
import { redirect, RedirectType } from "next/navigation";
import { sendResetRequestOTP } from "~/app/(auth)/password_reset/action";

const email = "example@gmail.com";

test("action return validation message", async () => {
  const formData = new FormData();
  formData.append("email", "exemple");

  const state = await sendResetRequestOTP(undefined, formData);

  expect(state.message).toBeDefined();
  expect(state.message).toBe("Entered email is invalid.");
});

test("action send otp and redirect to reset verification page", async () => {
  const otp = "983740";
  const findFirstArgs = {
    where: eq(users.email, email),
    columns: {
      id: true,
    },
  };
  const data = { id: crypto.randomUUID() } as typeof users.$inferSelect;
  const formData = new FormData();
  formData.append("email", email);

  const findFirstQuerySpy = vi.spyOn(db.query.users, "findFirst");
  findFirstQuerySpy.mockResolvedValue(data);
  vi.spyOn(authLib, "createUserOTP").mockResolvedValue(otp);

  await expect(async () => {
    await sendResetRequestOTP(undefined, formData);

    expect(findFirstQuerySpy).toHaveBeenCalledWith(findFirstArgs);
    expect(findFirstQuerySpy).toHaveResolvedWith(data);
    expect(authLib.createUserOTP).toHaveBeenCalledWith(
      email,
      OtpType.PasswordReset,
    );
    expect(authLib.createUserOTP).toHaveResolvedWith(otp);
    expect(sendPasswordResetOtpMail).toHaveBeenCalledWith(email, otp);
  }).rejects.toThrowError("NEXT_REDIRECT");
  expect(redirect).toHaveBeenCalledWith(
    "/password_reset/verify",
    RedirectType.replace,
  );
});
