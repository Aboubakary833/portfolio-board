import type { Metadata } from "next";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "~/components/ui/card";
import VerificationForm from "./form";

export const metadata: Metadata = {
  title: "Password reset verification",
  description: "Enter the OTP code sent to your email address.",
};

export default function Page() {
  return (
    <Card>
      <CardHeader className="text-center">
        <CardTitle className="text-xl">Email Verification</CardTitle>
        <CardDescription>
          Please, enter the six digits code sent to your email.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <VerificationForm />
      </CardContent>
    </Card>
  );
}
