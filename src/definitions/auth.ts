import "server-only";
import * as zod from "zod";

export type LoginFormState =
  | {
      errors?: {
        email?: string[];
        password?: string[];
      };
      message?: string;
    }
  | undefined;

export const LoginFormSchema = zod.object({
  email: zod.email({ error: "Entered email is invalid." }),
  password: zod.string().nonempty({ error: "Password is required." }),
});

export const OtpFormSchema = zod.object({
  otp: zod
	.string()
	.length(6, { error: "OTP must be 6 digits long" })
	.regex(/^\d+$/, { error: "OTP must contain only digits" }),
});

export const ResetFormSchema = zod.object({
	email: zod.email({ error: "Entered email is invalid." }),
});

export const NewPasswordFormSchema = zod.object({
	password: zod.string()
	.min(8, { error: "Password must be at least 8 characters long." })
	.max(20, { error: "Password must not be more than 20 characters long."})
	.regex(/[a-zA-Z]/, { message: 'Password must contain at least one letter.' })
    .regex(/[0-9]/, { message: 'Password must contain at least one number.' })
    .regex(/[^a-zA-Z0-9]/, {
      message: 'Password must contain at least one special character(eg: @#*_~).',
    })
    .trim(),
	password_confirmation: zod.string(),
}).refine(({ password, password_confirmation }) => password === password_confirmation, {
	error: "Password and password confirmation fields do not match.",
	path: ["password_confirmation"],
})
