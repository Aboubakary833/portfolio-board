import { createEnv } from "@t3-oss/env-nextjs";
import { z } from "zod";

export const env = createEnv({
  /**
   * Specify your server-side environment variables schema here. This way you can ensure the app
   * isn't built with invalid env vars.
   */
  server: {
    APP_KEY: z.string(),
    DATABASE_URL: z.url(),
    NODE_ENV: z
      .enum(["development", "test", "production"])
      .default("development"),

    /**
     * Upstash Redis
     */
    UPSTASH_REDIS_URL: z.url(),
    UPSTASH_REDIS_TOKEN: z.string(),

    /**
     * Zoho mail config
     */
    ZOHO_SMTP_HOST: z.string(),
    ZOHO_SMTP_PORT: z
      .string()
      .regex(/\d+/)
      .refine((value) => Number(value)),
    ZOHO_USER_EMAIL: z.email(),
    ZOHO_USER_PASSWORD: z.string(),

    /**
     * Default user infos
     */
    DEFAULT_USER_NAME: z.string(),
    DEFAULT_USER_EMAIL: z.email(),
    DEFAULT_USER_PASSWORD: z
      .string()
      .min(8, { message: "Be at least 8 characters long" })
      .regex(/[a-zA-Z]/, { message: "Contain at least one letter." })
      .regex(/[0-9]/, { message: "Contain at least one number." })
      .regex(/[^a-zA-Z0-9]/, {
        message: "Contain at least one special character.",
      }),
  },

  /**
   * Specify your client-side environment variables schema here. This way you can ensure the app
   * isn't built with invalid env vars. To expose them to the client, prefix them with
   * `NEXT_PUBLIC_`.
   */
  client: {
    // NEXT_PUBLIC_CLIENTVAR: z.string(),
  },

  /**
   * You can't destruct `process.env` as a regular object in the Next.js edge runtimes (e.g.
   * middlewares) or client-side so we need to destruct manually.
   */
  runtimeEnv: {
    APP_KEY: process.env.APP_KEY,
    DATABASE_URL: process.env.DATABASE_URL,
    NODE_ENV: process.env.NODE_ENV,

    // Upstash Redis
    UPSTASH_REDIS_URL: process.env.UPSTASH_REDIS_URL,
    UPSTASH_REDIS_TOKEN: process.env.UPSTASH_REDIS_TOKEN,

    // Zoho
    ZOHO_SMTP_HOST: process.env.ZOHO_SMTP_HOST,
    ZOHO_SMTP_PORT: process.env.ZOHO_SMTP_PORT,
    ZOHO_USER_EMAIL: process.env.ZOHO_USER_EMAIL,
    ZOHO_USER_PASSWORD: process.env.ZOHO_USER_PASSWORD,

    // Default user infos
    DEFAULT_USER_NAME: process.env.DEFAULT_USER_NAME,
    DEFAULT_USER_EMAIL: process.env.DEFAULT_USER_EMAIL,
    DEFAULT_USER_PASSWORD: process.env.DEFAULT_USER_PASSWORD,

    // NEXT_PUBLIC_CLIENTVAR: process.env.NEXT_PUBLIC_CLIENTVAR,
  },
  /**
   * Run `build` or `dev` with `SKIP_ENV_VALIDATION` to skip env validation. This is especially
   * useful for Docker builds.
   */
  skipValidation: !!process.env.SKIP_ENV_VALIDATION,
  /**
   * Makes it so that empty strings are treated as undefined. `SOME_VAR: z.string()` and
   * `SOME_VAR=''` will throw an error.
   */
  emptyStringAsUndefined: true,
});
