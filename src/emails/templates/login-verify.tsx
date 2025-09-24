import { Heading, Text } from "@react-email/components";
import Layout from "../layout";
import type { OtpMailComponentProps } from "..";


export default function LoginVerify({ otp, logoUrl }: OtpMailComponentProps) {
  return (
    <Layout logoUrl={logoUrl}>
      <Heading className="mx-0 my-[20px] p-0 text-center text-[24px] font-bold text-black">
        Login confirmation
      </Heading>

      <div>
        <Text>Hello, </Text>
        <Text>A new login request has been made to your user account.</Text>
        <Text>
          We want to make sure it&apos;s really you. Please provide the
          following code. If you didn&apos;t request this email, there&apos;s
          nothing to worry about, you can safely ignore it.
        </Text>
      </div>

      <div className="my-[20px] text-center">
        <Text className="text-[24px] font-black">{otp ?? "000 000"}</Text>
      </div>

      <div className="text-center">
        <Text className="text-[12px text-[#3d3d3d]">
          This code will expire 15 minutes after it is sent.
        </Text>
      </div>
    </Layout>
  );
}
