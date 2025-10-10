import { expect, test, vi } from "vitest";
import { login } from "~/app/(auth)/login/action";
import { OtpType } from "~/constants/client";
import * as authLib from "~/lib/auth";
import bcrypt from "bcrypt";
import { db } from "~/server/db";
import { users } from "~/server/db/schema";
import { sendLoginOtpMail } from "~/lib/mails";
import { eq } from "drizzle-orm";
import { redirect, RedirectType } from "next/navigation";

vi.mock("~/lib/mails", () => ({
  sendLoginOtpMail: vi.fn().mockResolvedValue({ succeeded: true }),
}));

const email = "example@gmail.com";
const password = "password-1234";
const findFirstArgs = {
  where: eq(users.email, email),
  columns: {
    id: true,
    password: true,
  },
};

test("action return validation errors", async () => {
  const formData = new FormData();
  formData.append("email", email);
  formData.append("password", "");

  const state = await login(undefined, formData);

  expect(state.errors).toBeDefined();
  expect(state.errors!.password).toBeDefined();
  expect(state.errors!.password![0]).toBe("Password is required.");
});

test("action return validation message", async () => {
  const spy = vi.spyOn(db.query.users, "findFirst");
  spy.mockResolvedValue(undefined);

  const formData = new FormData();
  formData.append("email", email);
  formData.append("password", password);

  const state = await login(undefined, formData);

  expect(spy).toHaveBeenCalledWith(findFirstArgs);
  expect(spy).toHaveResolved();
  expect(state.message).toBeDefined();
  expect(state.message).toBe("Invalid credentials.");
});

test("action send otp and redirect to verification page", async () => {
  const hashedPassword =
    "$2a$12$nLGngV192qiS3aYqnWIYbuZ30Pu4.GTiX45HJcsTgPvimGd8P5qbK";
  const data = {
    id: "f8a158c3-3e08-40c3-911f-f5cf01f2e1ab",
    password: hashedPassword,
  } as typeof users.$inferSelect;
  const otp = "764530";

  vi.spyOn(bcrypt, "compareSync").mockReturnValue(true);
  vi.spyOn(authLib, "createUserOTP").mockResolvedValue(otp);
  const findFirstQuerySpy = vi.spyOn(db.query.users, "findFirst");

  findFirstQuerySpy.mockResolvedValue(data);

  const formData = new FormData();
  formData.append("email", email);
  formData.append("password", password);

  await expect(async () => {
    await login(undefined, formData);

    expect(findFirstQuerySpy).toHaveBeenCalledWith(findFirstArgs);
    expect(findFirstQuerySpy).toHaveResolvedWith(data);
    expect(authLib.createUserOTP).toHaveBeenCalledWith(email, OtpType.Login);
    expect(authLib.createUserOTP).toHaveResolvedWith(otp);
    expect(sendLoginOtpMail).toHaveBeenCalledWith(email, otp);
  }).rejects.toThrowError("NEXT_REDIRECT");
  expect(redirect).toHaveBeenCalledWith("/login/verify", RedirectType.replace)
});
