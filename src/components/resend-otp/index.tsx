"use client";

import { useState } from "react";
import type { OtpType } from "~/constants/client";
import Countdown, { type CountdownRenderProps } from "../countdown";
import { Button } from "../ui/button";
import { resendOtp } from "./action";
import { toast } from "../toast";

type ResendOtpProps = {
  type: OtpType;
};

function CountdownElement({ minutes, seconds }: CountdownRenderProps) {
  return (
    <div className="mx-auto text-sm">
      <span>You can request a new verification email in: </span>
      <span>
        {minutes}:{seconds}
      </span>
    </div>
  );
}

export default function ResendOtp({ type }: ResendOtpProps) {
  const [done, setDone] = useState(false);

  async function handleClick() {
    const { succeeded, message } = await resendOtp(type);
    if (succeeded) {
      toast({ type: "success", message });
    } else {
      toast({ type: "error", message });
    }

    setDone(false);
  }

  return (
    <div className="space-y-3">
      {done ? (
        <>
          <p className="text-sm">Did not receive the OTP code yet?</p>
          <Button
            size="sm"
            variant="outline"
            className="w-full"
            onClick={handleClick}
          >
            Click here to resend it.
          </Button>
        </>
      ) : (
        <Countdown
          duration={30}
          onEnd={() => setDone(true)}
          render={(minutes, seconds) => (
            <CountdownElement minutes={minutes} seconds={seconds} />
          )}
        />
      )}
    </div>
  );
}
