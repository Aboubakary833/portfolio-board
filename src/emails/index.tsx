import { pretty, render } from "@react-email/components";
import LoginVerify from "./templates/login-verify";
import ResetPassword from "./templates/reset-password";

export type OtpMailComponentProps = {
  otp: string;
  logoUrl?: string;
};
export type OtpMailComponent = React.FC<OtpMailComponentProps>;

async function getOtpMailContent(Component: OtpMailComponent, otp: string) {
  const html = await pretty(
    await render(
      <Component otp={otp} logoUrl="cid:logo@portboard.vercel.com" />,
    ),
  );

  return html;
}

export { LoginVerify, ResetPassword, getOtpMailContent };
