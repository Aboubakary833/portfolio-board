import * as zod from "zod";

export type FormState =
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
