import { env } from "~/env";
import { Resend } from "resend";
import LoginVerify from "~/emails/templates/login-verify";

const resend = new Resend(env.RESEND_API_KEY);

export const sendLoginOtpMail = async (email: string, otp: string) => {
	const {} = await resend.emails.send({
		from: env.MAIL_FROM,
		to: email,
		subject: "2FA authentication",
    	react: LoginVerify({ otp }),
	})
}


export const sendResetOtpMail = async (email: string, otp: string) => {

}
