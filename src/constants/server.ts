import { Redis } from "@upstash/redis";
import type { ToastProps } from "~/components/toast";
import { env } from "~/env";

export const redisStore = new Redis({
  url: env.UPSTASH_REDIS_URL,
  token: env.UPSTASH_REDIS_TOKEN,
});

export const LOGIN_ATTEMPT_KEY_PREFIX = "login_attempt";
export const PASSWORD_RESET_KEY_PREFIX = "password_reset";
export const RESEND_ATTEMPT_KEY_PREFIX = "resend_otp_attempt";
export const SESSION_COOKIE_EXPIRATION = new Date(
  Date.now() + 7 * 24 * 60 * 60 * 1000,
); // 7days
export const VERIFY_COOKIE_EXPIRATION = new Date(Date.now() + 60 * 60 * 1000); // 1 hour
export const OTP_EXPIRED_AT = 15 * 60;

export const INVALID_REQUEST_TOAST: ToastProps = {
  type: "error",
  message: "Invalid request. Please retry.",
};

export const NOT_ALLOWED_ACTION = {
  type: "error",
  message: "You are not allowed to perform this action.",
} as ToastProps;
