import type { Metadata } from "next";
import "./globals.css";
import { ThemeProvider } from "@/components/User/Theme-provider";
import Providers from "@/providers";
import { Toaster } from "react-hot-toast";
import { AIServiceAssistant } from "@/components/Common/AIServiceAssistant";


export const metadata: Metadata = {
  title: "ServiceHub",
  description: "Trusted home services, on demand.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    // suppressHydrationWarning: next-themes sets the "dark" class on <html>
    // before React hydrates, which would otherwise trigger a mismatch warning.
    <html lang="en" suppressHydrationWarning>
      <body className="bg-white text-neutral-900 dark:bg-neutral-950 dark:text-neutral-50">
        <Providers>
          <Toaster position="top-left"/>
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          {children}
          <AIServiceAssistant />
        </ThemeProvider>
        </Providers>
      </body>
    </html>
  );
}