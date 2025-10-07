"use client";

import type * as zod from "zod";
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
import { useForm } from "react-hook-form";
import type { NewPasswordFormSchema } from "~/definitions/auth";
import { useSearchParams } from "next/navigation";
import { useActionState, useEffect } from "react";
import { updateUserPassword } from "./action";
import { LoaderCircle } from "lucide-react";
import { setValidationError } from "~/lib/forms";
import { toast } from "~/components/toast";

export default function NewPasswordForm() {
  const searchParams = useSearchParams();
  const form = useForm<zod.infer<typeof NewPasswordFormSchema>>({
    defaultValues: {
      token: searchParams.get("token") ?? undefined,
      password: "",
      password_confirmation: "",
    },
  });
  const [state, updateAction, pending] = useActionState(
    updateUserPassword,
    undefined,
  );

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
      <form action={updateAction}>
        <FormField
          control={form.control}
          name="token"
          render={({ field }) => (
            <FormItem className="hidden">
              <FormControl>
                <Input type="hidden" {...field} />
              </FormControl>
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="password"
          render={({ field }) => (
            <FormItem>
              <FormLabel>New password</FormLabel>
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
        <FormField
          control={form.control}
          name="password_confirmation"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Confirm your new password</FormLabel>
              <FormControl>
                <Input
                  type="password"
                  placeholder="Re-enter your password"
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
