"use client";

import { useState } from "react";
import type { OtpType } from "~/lib/auth";
import Countdown from "../countdown";
import { Button } from "../ui/button";
import { resendOtp } from "./action";
import { toast } from "../toast";

type ResendOtpProps = {
	type: OtpType;
};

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
		<div className="space-y-4">
			{done ? (
				<>
					<p className="text-sm">Did&apos;nt receive the OTP code yet?</p>
					<Button size="sm" variant="outline" onClick={handleClick}>Click here to resend it.</Button>	
				</>
			) : (
				<Countdown duration={15 * 60} onEnd={() => setDone(true)} />
			)}
		</div>
	);
}

