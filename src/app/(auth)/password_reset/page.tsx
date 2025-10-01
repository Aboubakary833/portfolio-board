import type { Metadata } from "next";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "~/components/ui/card";
import PasswordResetForm from "./form";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Password reset",
  description: "Enter your email address.",
};

export default function Page() {
  return (
    <div className="space-y-4">
      <Card>
        <CardHeader className="text-center">
          <CardTitle className="text-xl">Reset password</CardTitle>
          <CardDescription className="text-left">
            Enter your email address to receive the reset confirmation code.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <PasswordResetForm />
        </CardContent>
      </Card>

      <div>
        <p className="text-sm">
          Do you remember your password?{" "}
          <Link href="/login" className="underlined-link">
            Go to login
          </Link>
        </p>
      </div>
    </div>
  );
}
