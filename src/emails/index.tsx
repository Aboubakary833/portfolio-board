import { pretty, render } from "@react-email/components";
import LoginVerify from "./templates/login-verify";
import ResetPassword from "./templates/reset-password";

import type { ComponentProps, ComponentType } from "react";
import PasswordChanged from "./templates/password-changed";

export type OtpMailComponentProps = {
  otp: string;
  logoUrl?: string;
};
export type MailComponent<Props = object> = ComponentType<
  { logoUrl?: string } & Props
>;

async function getMailContent<Props extends object>(
  Component: MailComponent<Props>,
  props: ComponentProps<typeof Component>,
) {
  const html = await pretty(
    await render(
      <Component {...props} logoUrl="cid:logo@portboard.vercel.com" />,
    ),
  );

  return html;
}

export { LoginVerify, ResetPassword, PasswordChanged, getMailContent };
