import type { Metadata } from "next";
import Image from "next/image";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "~/components/ui/card";
import LoginForm from "./form";

export const metadata: Metadata = {
  title: "Login",
  description: "Sign in to start managing your portfolio",
};

export default function Page() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-6">
      <div className="mx-auto rounded-2xl p-2 dark:bg-white">
        <Image src="/logo.svg" alt="PortBoard logo" width={50} height={50} />
      </div>

      <Card>
        <CardHeader className="text-center">
          <CardTitle className="text-xl">Welcome back</CardTitle>
          <CardDescription>Login with email and password</CardDescription>
        </CardHeader>
        <CardContent>
          <LoginForm />
        </CardContent>
      </Card>
    </div>
  );
}
