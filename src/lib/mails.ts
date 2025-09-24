import { env } from "~/env";
import nodemailer from "nodemailer";
import { getOtpMailContent, LoginVerify } from "~/emails";

type MailResponse = {
  succeeded: boolean;
  errorMessage?: string;
};

const mailFrom = `${env.DEFAULT_USER_NAME} <${env.ZOHO_USER_EMAIL}>`;

export const transporter = nodemailer.createTransport({
  //@ts-ignore
  host: env.ZOHO_SMTP_HOST,
  port: env.ZOHO_SMTP_PORT,
  secure: true,
  auth: {
    user: env.ZOHO_USER_EMAIL,
    pass: env.ZOHO_USER_PASSWORD,
  },
});

export const sendLoginOtpMail = async (email: string, otp: string) => {
  const html = await getOtpMailContent(LoginVerify, otp);
  let response: MailResponse = { succeeded: true };

  transporter.sendMail(
    {
      from: mailFrom,
      to: email,
      subject: "Login confirmation",
      html,
    },
    (err) => {
      if (err) {
        response = {
          succeeded: false,
          errorMessage:
            "An error happened while sending login confirmation mail.",
        };
      }
    },
  );

  return response;
};

export const sendResetOtpMail = async (email: string, otp: string) => {};
