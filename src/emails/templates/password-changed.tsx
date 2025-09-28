import { Heading, Text } from "@react-email/components";
import Layout from "../layout";

export default function PasswordChanged({ logoUrl }: { logoUrl?: string }) {
  return (
    <Layout logoUrl={logoUrl}>
      <Heading className="mx-0 my-[20px] p-0 text-center text-[24px] font-bold text-black">
        Password reset successfully
      </Heading>

      <div>
        <Text>Hello, </Text>
        <Text>Your password has been changed.</Text>
        <Text>
          We wanted to let you know that your account password was successfully
          updated.
        </Text>
        <Text>
          If you made this change, no further action is required. If you did not
          request this change, please reset your password immediately.
        </Text>
      </div>

      <div className="my-[20px]">
        <Text className="text-[24px] font-black">Best regards</Text>
      </div>
    </Layout>
  );
}
