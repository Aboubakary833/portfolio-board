"use client";

import { useForm } from "react-hook-form";
import type * as zod from "zod";
import { login } from "./action";
import { useActionState, useEffect } from "react";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "~/components/ui/form";
import { Input } from "~/components/ui/input";
import { Button } from "~/components/ui/button";
import { setValidationError } from "~/lib/forms";
import { toast } from "~/components/toast";
import { LoaderCircle } from "lucide-react";
import type { LoginFormSchema } from "~/definitions/auth";

export default function LoginForm() {
  const form = useForm<zod.infer<typeof LoginFormSchema>>({
    defaultValues: {
      email: "",
      password: "",
    },
    mode: "onChange",
  });
  const [state, loginAction, pending] = useActionState(login, undefined);

  useEffect(() => {
    if (!state) return;

    if (state.errors) {
      setValidationError(form, state.errors);
      return;
    }

    if (state.message) {
      toast({ type: "error", message: state.message });
    }
  }, [state, form]);

  return (
    <Form {...form}>
      <form action={loginAction}>
        <FormField
          control={form.control}
          name="email"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Email address</FormLabel>
              <FormControl>
                <Input
                  type="email"
                  placeholder="ex: exemple@gmail.com"
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="password"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Password</FormLabel>
              <FormControl>
                <Input
                  type="password"
                  placeholder="Enter your password"
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="mt-8">
          <Button type="submit" size="sm" className="w-full" disabled={pending}>
            {pending ? (
              <>
                <LoaderCircle className="h-4 w-5 animate-spin" />
                <span className="ml-2">Submitting</span>
              </>
            ) : (
              "Submit"
            )}
          </Button>
        </div>

      </form>
    </Form>
  );
}
