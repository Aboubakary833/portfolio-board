import "server-only";
import { env } from "~/env";
import nodemailer from "nodemailer";
import {
  getMailContent,
  LoginVerify,
  PasswordChanged,
  ResetPassword,
} from "~/emails";
import type SMTPPool from "nodemailer/lib/smtp-pool";
import type Mail from "nodemailer/lib/mailer";
import logger from "logs";

type MailResponse = {
  succeeded: boolean;
  errorMessage?: string;
};

const mailFrom = `${env.DEFAULT_USER_NAME} <${env.ZOHO_USER_EMAIL}>`;

const attachments: Mail.Attachment[] = [
  {
    filename: "logo.svg",
    path: "https://5owtk4h78x.ufs.sh/f/P60Ao1NuIEM95eEfgciqKb74vhIRZuWonTSx6y80dXgerMzA",
    cid: "logo@portboard.vercel.com", // If you modify this, don't forget to do the same in the getMailContent function
  },
];

export const transporter = nodemailer.createTransport({
  host: env.ZOHO_SMTP_HOST,
  port: env.ZOHO_SMTP_PORT,
  secure: true,
  auth: {
    user: env.ZOHO_USER_EMAIL,
    pass: env.ZOHO_USER_PASSWORD,
  },
} as SMTPPool.MailOptions);

export async function sendLoginOtpMail(email: string, otp: string) {
  const html = await getMailContent(LoginVerify, { otp });
  let response: MailResponse = { succeeded: true };

  transporter.sendMail(
    {
      from: mailFrom,
      to: email,
      subject: "Login confirmation",
      html,
      attachments,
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
}

export async function sendPasswordResetOtpMail(email: string, otp: string) {
  const html = await getMailContent(ResetPassword, { otp });
  let response: MailResponse = { succeeded: true };

  transporter.sendMail(
    {
      from: mailFrom,
      to: email,
      subject: "Password reset confirmation",
      html,
      attachments,
    },
    (err) => {
      if (err) {
        response = {
          succeeded: false,
          errorMessage:
            "An error happened while sending password reset confirmation mail.",
        };
      }
    },
  );

  return response;
}

export async function sendPasswordChangedMail(email: string) {
  const html = await getMailContent(PasswordChanged, {});

  transporter.sendMail(
    {
      from: mailFrom,
      to: email,
      subject: "Password changed",
      html,
      attachments,
    },
    (err) => {
      if (err) {
        logger.error("Nodemailer", { trace: err.stack });
      }
    },
  );
}
