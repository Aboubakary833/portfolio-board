import { Redis } from "@upstash/redis";
import { env } from "./env";
import type { ToastProps } from "./components/toast";

export const redisStore = new Redis({
  url: env.UPSTASH_REDIS_URL,
  token: env.UPSTASH_REDIS_TOKEN,
});

export const TOAST_COOKIE_NAME = "TOAST_CONTENT";

export const ATTEMPT_KEY_PREFIX = "resend_otp_attempt";

export const INVALID_REQUEST_TOAST: ToastProps = {
  type: "error",
  message: "Invalid request. Please retry.",
};
