"use client";

import { useActionState, useEffect } from "react";
import { useForm } from "react-hook-form";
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
import { type ResetFormSchema } from "~/definitions/auth";
import { sendResetRequestOTP } from "./action";
import { LoaderCircle } from "lucide-react";
import { Button } from "~/components/ui/button";
import { toast } from "~/components/toast";

function PasswordResetForm() {
  const form = useForm<zod.infer<typeof ResetFormSchema>>({
    defaultValues: {
      email: "",
    },
  });
  const [state, resetAction, pending] = useActionState(
    sendResetRequestOTP,
    undefined,
  );

  useEffect(() => {
    if (state) {
      const { message } = state;
      toast({ type: "error", message });
    }
  }, [state]);

  return (
    <Form {...form}>
      <form action={resetAction}>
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

export default PasswordResetForm;
