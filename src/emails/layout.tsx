import {
  Body,
  Container,
  Font,
  Head,
  Html,
  Img,
  Section,
  Tailwind,
} from "@react-email/components";

interface LayoutProps {
  logoUrl?: string;
  children: React.ReactNode;
}

export default function Layout({
  logoUrl = "https://5owtk4h78x.ufs.sh/f/P60Ao1NuIEM9NhvUb7aORG6hIuWSTkXa93goLU8zrelCEAxQ",
  children,
}: LayoutProps) {
  return (
    <Html lang="en">
      <Head>
        <Font
          fontFamily="Inter"
          fallbackFontFamily="Verdana"
          webFont={{
            url: "https://cdn.jsdelivr.net/fontsource/fonts/inter:vf@latest/latin-wght-normal.woff2",
            format: "woff2",
          }}
          fontWeight={400}
          fontStyle="normal"
        />
      </Head>
      <Body style={{ fontFamily: "Roboto", fontSize: "14px" }}>
        <Tailwind>
          <Container className="mx-auto my-[40px] max-w-[465px] rounded border border-solid border-[#eee] p-[20px]">
            <Section>
              <Img
                src={logoUrl}
                alt="Logo Portboard"
                width={60}
                height={60}
                className="mx-auto my-0"
              />
            </Section>
            {children}
          </Container>
        </Tailwind>
      </Body>
    </Html>
  );
}
