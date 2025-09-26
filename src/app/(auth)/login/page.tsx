import type { Metadata } from "next";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "~/components/ui/card";
import LoginForm from "./form";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Login",
  description: "Sign in to start managing your portfolio",
};

export default function Page() {
  return (
    <div className="space-y-4">
        <Card>
          <CardHeader className="text-center">
            <CardTitle className="text-xl">Welcome back</CardTitle>
            <CardDescription>Login with email and password</CardDescription>
          </CardHeader>
          <CardContent>
            <LoginForm />
          </CardContent>
      </Card>

      <div>
        <p className="text-sm">
          Forgotten password?{" "}
          <Link href="/password_reset" className="underlined-link">
            Reset your password
          </Link>
        </p>
      </div>
    </div>
  );
}
