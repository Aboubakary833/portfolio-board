import "server-only";

import { cookies } from "next/headers";
import type { ToastProps } from "~/components/toast";
import { TOAST_COOKIE_NAME } from "~/constants/client";

/**
 *
 * @param args The toast object
 * @param expiresAt expiration time(in seconds)
 */
export async function storeToastCookie(args: ToastProps, expiresAt = 3 * 60) {
  const cookieStore = await cookies();
  cookieStore.set(TOAST_COOKIE_NAME, JSON.stringify(args), {
    expires: new Date(Date.now() + expiresAt * 1000),
  });
}
