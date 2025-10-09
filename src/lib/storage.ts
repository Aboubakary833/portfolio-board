import "server-only";

import { cookies } from "next/headers";
import type { ToastProps } from "~/components/toast";
import { toastCookieName } from "~/constants/client";

/**
 *
 * @param args The toast object
 * @param expiresAt expiration date
 */
export async function storeToastCookie(args: ToastProps, expiresAt = new Date(Date.now() + 3 * 60 * 1000)) {
  const cookieStore = await cookies();
  cookieStore.set(toastCookieName, JSON.stringify(args), {
    expires: expiresAt,
  });
}
