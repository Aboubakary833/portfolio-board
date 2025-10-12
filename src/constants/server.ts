import { Redis } from "@upstash/redis";
import type { ToastProps } from "~/components/toast";
import { env } from "~/env";

export const redisStore = new Redis({
  url: env.UPSTASH_REDIS_URL,
  token: env.UPSTASH_REDIS_TOKEN,
});

export const keysPrefixes = {
  loginAttempt: "login_attempt",
  passwordReset: "password_reset",
  resendAttempt: "resend_otp_attempt",
  resetToken: "reset_token",
}

export const expirations = {
  verifyCookie: new Date(Date.now() + 60 * 60 * 1000),
  sessionCookie: new Date(
    Date.now() + 7 * 24 * 60 * 60 * 1000,
  ), // 7days
}

export const otpExpiredAt = 15 * 60;

export const invalidRequestToast: ToastProps = {
  type: "error",
  message: "Invalid request. Please retry.",
};

export const notAllowedAction = {
  type: "error",
  message: "You are not allowed to perform this action.",
} as ToastProps;

export const successPasswordUpdateToast = {
  type: "success",
  message:
    "Your password has been change. You can login using the new password now.",
} as ToastProps;
