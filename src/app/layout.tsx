import "~/styles/globals.css";

import { type Metadata } from "next";
import { Geist } from "next/font/google";
import { ThemeProvider } from "~/components/providers/theme";
import { Toaster } from "~/components/ui/sonner";
import CookieToastProvider from "~/components/providers/cookie-toast";

export const metadata: Metadata = {
  title: "Portboard",
  description: "BFF(Backend For Frontend) for portfolios",
  icons: [{ rel: "icon", url: "/favicon.ico" }],
};

const geist = Geist({
  subsets: ["latin"],
  variable: "--font-geist-sans",
});

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${geist.variable}`} suppressHydrationWarning>
      <head />
      <body>
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <CookieToastProvider>{children}</CookieToastProvider>
          <Toaster />
        </ThemeProvider>
      </body>
    </html>
  );
}
