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
import { toast } from "~/components/toast";
import { verifyResetPasswordOTP } from "./action";
import ResendOtp from "~/components/resend-otp";
import { OtpType } from "~/lib/auth";

export default function VerificationForm() {
  const [state, verifyAction, pending] = useActionState(
    verifyResetPasswordOTP,
    undefined,
  );

  useEffect(() => {
    if (!state) return;
    const { message } = state;
    toast({ type: "error", message });
  }, [state]);

  return (
    <>
      <form action={verifyAction}>
        <InputOTP
          name="reset_otp"
          autoFocus
          pattern={REGEXP_ONLY_DIGITS}
          maxLength={6}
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

      <ResendOtp type={OtpType.PasswordReset} />
    </>
  );
}
