"use client";

import { useForm } from "react-hook-form";
import type * as zod from "zod";
import { loginAction } from "./action";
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
import type { LoginFormSchema } from "./definition";
import { LoaderCircle, LoaderPinwheel } from "lucide-react";

export default function LoginForm() {
  const form = useForm<zod.infer<typeof LoginFormSchema>>({
    defaultValues: {
      email: "",
      password: "",
    },
    mode: "onChange",
  });
  const [state, login, pending] = useActionState(loginAction, undefined);

  useEffect(() => {
    if (!state) return;

    if (state.errors) {
      setValidationError(form, state.errors);
      return;
    }

    if (state.message) {
      toast({ type: "error", message: state.message });
    }
  }, [state]);

  return (
    <Form {...form}>
      <form action={login}>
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
