"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { createContext, useEffect, type ReactNode } from "react";
import { TOAST_COOKIE_NAME } from "~/constants/client";
import { toast, type ToastProps } from "../toast";

const CookieToastContext = createContext(undefined);

export default function CookieToastProvider({
  children,
}: {
  children: ReactNode;
}) {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  useEffect(() => {
    const cookieStore = window.cookieStore;

    cookieStore
      .get(TOAST_COOKIE_NAME)
      .then((item) => {
        let value = item?.value;
        if (value === undefined) return;
        value = decodeURIComponent(value);

        try {
          const toastPayload = JSON.parse(value) as ToastProps;
          toast({
            type: toastPayload.type ?? "error",
            message: toastPayload.message ?? "Something goes wrong.",
          });

          cookieStore
            .delete(TOAST_COOKIE_NAME)
            .catch(() => console.log("Error while delete toast cookie."));
        } catch (error) {
          console.error("Parse error:", error);
        }
      })
      .catch(() => {
        console.error("Error while reading toast cookie.");
      });
  }, [pathname, searchParams]);

  return <CookieToastContext value={undefined}>{children}</CookieToastContext>;
}
