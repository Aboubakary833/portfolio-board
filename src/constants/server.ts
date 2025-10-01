
import { Redis } from "@upstash/redis";
import type { ToastProps } from "~/components/toast";
import { env } from "~/env";

export const redisStore = new Redis({
  url: env.UPSTASH_REDIS_URL,
  token: env.UPSTASH_REDIS_TOKEN,
});

export const ATTEMPT_KEY_PREFIX = "resend_otp_attempt";

export const INVALID_REQUEST_TOAST: ToastProps = {
  type: "error",
  message: "Invalid request. Please retry.",
};
