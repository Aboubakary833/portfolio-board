"use client";

import { useTheme } from "next-themes";
import { useEffect } from "react";
import { Toaster as Sonner, type ToasterProps } from "sonner";
import { toast, type ToastProps } from "../toast";
import { TOAST_COOKIE_NAME } from "~/constants/client";

const Toaster = ({ ...props }: ToasterProps) => {
  const { theme = "system" } = useTheme();
  useEffect(() => {
    const cookieStore = window.cookieStore;
    const listener = function () {
      cookieStore
        .get(TOAST_COOKIE_NAME)
        .then((item) => {
          const value = item?.value;
          if (value === undefined) return;

          try {
            const toastPayload = JSON.parse(value) as ToastProps;
            toast({
              type: toastPayload.type ?? "error",
              message: toastPayload.message ?? "Something goes wrong.",
            });
          } catch (error) {
            console.error("Parse error:", error);
          }
        })
        .catch(() => {
          console.error("Error while reading Toast cookie.");
        });
    };
    cookieStore.addEventListener("change", listener);

    return () => {
      cookieStore.removeEventListener("change", listener);
    };
  }, []);

  return (
    <Sonner
      theme={theme as ToasterProps["theme"]}
      className="toaster group"
      style={
        {
          "--normal-bg": "var(--popover)",
          "--normal-text": "var(--popover-foreground)",
          "--normal-border": "var(--border)",
        } as React.CSSProperties
      }
      {...props}
    />
  );
};

export { Toaster };
