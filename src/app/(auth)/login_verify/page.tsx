import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Login verification",
  description: "Enter the OTP code sent to your email address.",
};

export default function Page() {
  return <div>Hello, this is the login verify page</div>;
}
