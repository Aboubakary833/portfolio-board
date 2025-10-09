import { cookies } from "next/headers";
import { cookieStore } from "tests/mocks/next";
import { expect, test, vi } from "vitest";
import { toastCookieName } from "~/constants/client";
import { invalidRequestToast } from "~/constants/server";
import { storeToastCookie } from "~/lib/storage";

test("storeToastCookie should serialize and store toast props in cookie", async () => {
  vi.spyOn(cookieStore, "set");
  const expiresAtDate = new Date(Date.now() + 120 * 1000);

  await storeToastCookie(invalidRequestToast, expiresAtDate);

  expect(cookies).toHaveResolved();
  expect(cookieStore.set).toHaveBeenCalledWith(
    toastCookieName,
    JSON.stringify(invalidRequestToast),
    { expires: expiresAtDate },
  );
});
