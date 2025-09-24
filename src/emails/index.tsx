import { pretty, render } from "@react-email/components";
import LoginVerify from "./templates/login-verify";
import ResetPassword from "./templates/reset-password";

type OtpMailComponent = React.FC<{ otp: string }>;

async function getOtpMailContent(Component: OtpMailComponent, otp: string) {
  const html = await pretty(await render(<Component otp={otp} />));

  return html;
}

export { LoginVerify, ResetPassword, getOtpMailContent };
