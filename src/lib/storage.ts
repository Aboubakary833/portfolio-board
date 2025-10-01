import "server-only";

import { cookies } from "next/headers";
import type { ToastProps } from "~/components/toast";
import { TOAST_COOKIE_NAME } from "~/constants/client";

export async function storeToastCookie(args: ToastProps) {
	const cookieStore = await cookies();
	cookieStore.set(TOAST_COOKIE_NAME, JSON.stringify(args));
}
