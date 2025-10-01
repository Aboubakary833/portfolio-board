import type { Metadata } from "next";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "~/components/ui/card";
import NewPasswordForm from "./form";

export const metadata: Metadata = {
  title: "New password",
  description: "Enter your new password.",
};

export default function Page() {
  return (
    <Card>
      <CardHeader className="text-center">
        <CardTitle className="text-xl">New password</CardTitle>
        <CardDescription>
          Please, define your new password.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <NewPasswordForm />
      </CardContent>
    </Card>
  );
}
