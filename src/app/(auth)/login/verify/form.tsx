"use client";

import { REGEXP_ONLY_DIGITS } from "input-otp";
import { LoaderCircle } from "lucide-react";
import { useActionState, useEffect } from "react";
import { Button } from "~/components/ui/button";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSeparator,
  InputOTPSlot,
} from "~/components/ui/input-otp";
import { verifyLoginOTP } from "./action";
import { toast } from "~/components/toast";
import { OtpType } from "~/constants/client";
import ResendOtp from "~/components/resend-otp";

export default function VerificationForm() {
  const [state, verifyAction, pending] = useActionState(
    verifyLoginOTP,
    undefined,
  );

  useEffect(() => {
    if (!state) return;
    const { message } = state;
    toast({ type: "error", message });
  }, [state]);

  return (
    <div className="space-y-5">
      <form action={verifyAction}>
        <div className="mx-auto w-fit">
          <InputOTP
            name="login_otp"
            autoFocus
            pattern={REGEXP_ONLY_DIGITS}
            maxLength={6}
            className="mx-auto"
          >
            <InputOTPGroup>
              <InputOTPSlot index={0} />
              <InputOTPSlot index={1} />
              <InputOTPSlot index={2} />
            </InputOTPGroup>
            <InputOTPSeparator />
            <InputOTPGroup>
              <InputOTPSlot index={3} />
              <InputOTPSlot index={4} />
              <InputOTPSlot index={5} />
            </InputOTPGroup>
          </InputOTP>
        </div>

        <div className="mt-8">
          <Button type="submit" size="sm" className="w-full" disabled={pending}>
            {pending ? (
              <>
                <LoaderCircle className="h-4 w-5 animate-spin" />
                <span className="ml-2">Verifying...</span>
              </>
            ) : (
              "Verify"
            )}
          </Button>
        </div>
      </form>
      <ResendOtp type={OtpType.Login} />
    </div>
  );
}
