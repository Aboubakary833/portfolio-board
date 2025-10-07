import { cookies } from "next/headers";
import { cookieStore } from "tests/mocks/next";
import { expect, test, vi } from "vitest";
import { TOAST_COOKIE_NAME } from "~/constants/client";
import { INVALID_REQUEST_TOAST } from "~/constants/server";
import { storeToastCookie } from "~/lib/storage";

test("storeToastCookie should serialize and store toast props in cookie", async () => {
  vi.spyOn(cookieStore, "set");

  const expiresAt = 120;
  const expiresAtDate = new Date(Date.now() + expiresAt * 1000);

  await storeToastCookie(INVALID_REQUEST_TOAST, expiresAt);

  expect(cookies).toHaveResolved();
  expect(cookieStore.set).toHaveBeenCalledWith(
    TOAST_COOKIE_NAME,
    JSON.stringify(INVALID_REQUEST_TOAST),
    { expires: expiresAtDate },
  );
});
