import { redirect, RedirectType } from "next/navigation";
import { expect, test, vi } from "vitest";
import { updateUserPassword } from "~/app/(auth)/new_password/action";
import { invalidRequestToast, keysPrefixes, redisStore, successPasswordUpdateToast } from "~/constants/server";
import { storeToastCookie } from "~/lib/storage";
import * as jwtLib from "~/lib/jwt";
import { eq } from "drizzle-orm";
import { users } from "~/server/db/schema";
import { db } from "~/server/db";

const token = "VVrwIvqKWN6FExmLjiiGGtJ48icwO21GW0N4A2tZ8d7ZvkkGsjRpf65Uvhi48JjwsZ2T1fcwdRvNxVJlCtbZ2qQmeazAmeTR"
const email = "example@gmail.com";
const password = "X9oz4zDbTMiLqjiw@";
const sqlWhere = eq(users.email, email);
const findFirstArgs = {
  where: sqlWhere,
  columns: {
    id: true,
  },
};

vi.mock("~/lib/storage", () => ({
  storeToastCookie: vi.fn(() => Promise.resolve()),
}));

test("action should return validation errors", async () => {
  const formData = new FormData();

  formData.append("token", token);
  formData.append("password", password);
  formData.append("password_confirmation", "x8djshz");

  const state = await updateUserPassword(undefined, formData);

  expect(state.errors).toBeDefined();
  expect(state.errors!.password_confirmation).toBeDefined();
  expect(state.errors!.password_confirmation![0]).toBe("Password and password confirmation fields do not match.");
});

test("action should redirect password_reset page when token is null or undefined", async () => {
  const formData = new FormData();

  formData.append("password", password);
  formData.append("password_confirmation", password);

  await expect(async() => {
    await updateUserPassword(undefined, formData);

    expect(storeToastCookie).toHaveBeenCalledWith(invalidRequestToast);
  }).rejects.toThrow("NEXT_REDIRECT");
  expect(redirect).toHaveBeenCalledWith("/password_reset", RedirectType.replace);
})

test("action should redirect to login page when token decryption failed", async() => {
  const wrongToken = "wrong-token";
  const formData = new FormData();

  formData.append("token", wrongToken);
  formData.append("password", password);
  formData.append("password_confirmation", password);

  const decryptSpy = vi.spyOn(jwtLib, "decrypt").mockResolvedValue(undefined);

  await expect(async() => {
    await updateUserPassword(undefined, formData);

    expect(decryptSpy).toHaveBeenCalledWith(wrongToken);
    expect(decryptSpy).toHaveResolvedWith(undefined);
  }).rejects.toThrow("NEXT_REDIRECT");
  expect(redirect).toHaveBeenCalledWith("/login", RedirectType.replace);
})


test("action should return expired token message", async () => {
  const formData = new FormData();

  formData.append("token", token);
  formData.append("password", password);
  formData.append("password_confirmation", password);

  const decryptSpy = vi.spyOn(jwtLib, "decrypt").mockResolvedValue({ email });
  vi.spyOn(redisStore, "get").mockResolvedValue(null);

  const state = await updateUserPassword(undefined, formData);

  expect(decryptSpy).toHaveBeenCalledWith(token);
  expect(decryptSpy).toHaveResolvedWith({ email });
  expect(redisStore.get).toHaveBeenCalledWith(`${keysPrefixes.resetToken}:${email}`);
  expect(redisStore.get).toHaveResolvedWith(null);
  expect(state.message).toBeDefined();
  expect(state.message).toBe("Reset token expired.")
})

test("action should return invalid token message", async () => {
  const wrongCachedToken = "J48icwO21GW0N4A2tZ8d7ZvkkGsjRpf65Uvhi48JjwsZ2T1fcwdRvNxVJlCtbZ2qQmeazAmeTR";
  const formData = new FormData();

  formData.append("token", token);
  formData.append("password", password);
  formData.append("password_confirmation", password);

  const decryptSpy = vi.spyOn(jwtLib, "decrypt").mockResolvedValue({ email });
  vi.spyOn(redisStore, "get").mockResolvedValue(wrongCachedToken);

  const state = await updateUserPassword(undefined, formData);

  expect(decryptSpy).toHaveBeenCalledWith(token);
  expect(decryptSpy).toHaveResolvedWith({ email });
  expect(redisStore.get).toHaveBeenCalledWith(`${keysPrefixes.resetToken}:${email}`);
  expect(redisStore.get).toHaveResolvedWith(wrongCachedToken);
  expect(state.message).toBeDefined();
  expect(state.message).toBe("Invalid reset token.")
})

test("action should redirect to login when user is not found", async () => {
    const formData = new FormData();

    formData.append("token", token);
    formData.append("password", password);
    formData.append("password_confirmation", password);

    const decryptSpy = vi.spyOn(jwtLib, "decrypt").mockResolvedValue({ email });
    const findFirstQuerySpy = vi.spyOn(db.query.users, "findFirst").mockResolvedValue(undefined);
    vi.spyOn(redisStore, "get").mockResolvedValue(token);

    await expect(async() => {
      await updateUserPassword(undefined, formData);

      expect(decryptSpy).toHaveBeenCalledWith(token);
      expect(decryptSpy).toHaveResolvedWith({ email });
      expect(redisStore.get).toHaveBeenCalledWith(`${keysPrefixes.resetToken}:${email}`);
      expect(redisStore.get).toHaveResolvedWith(token);
      expect(findFirstQuerySpy).toHaveBeenCalledWith(findFirstArgs);
      expect(findFirstQuerySpy).toHaveResolvedWith(undefined);
    }).rejects.toThrow("NEXT_REDIRECT");
    expect(redirect).toHaveBeenCalledWith("/login", RedirectType.replace);

});

test("action should update user password in database and redirect to login", async() => {
    const formData = new FormData();

    formData.append("token", token);
    formData.append("password", password);
    formData.append("password_confirmation", password);

    const decryptSpy = vi.spyOn(jwtLib, "decrypt").mockResolvedValue({ email });

    vi.spyOn(redisStore, "get").mockResolvedValue(token);
    vi.mock("~/server/db", async (importOriginal) => ({
      ...await importOriginal<typeof import("~/server/db")>(),
      findFirst: vi.fn().mockResolvedValue({ id: crypto.randomUUID() }),
      update: vi.fn(() => ({
        set: vi.fn(() => ({
          where: vi.fn(),
        })),
      })),
    }))

    await expect(async() => {
      await updateUserPassword(undefined, formData);

      expect(decryptSpy).toHaveBeenCalledWith(token);
      expect(decryptSpy).toHaveResolvedWith({ email });
      expect(redisStore.get).toHaveBeenCalledWith(`${keysPrefixes.resetToken}:${email}`);
      expect(redisStore.get).toHaveResolvedWith(token);
      expect(storeToastCookie).toHaveBeenCalledWith(successPasswordUpdateToast);
    }).rejects.toThrow("NEXT_REDIRECT");
    expect(redirect).toHaveBeenCalledWith("/login", RedirectType.replace);
})
