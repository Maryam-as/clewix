import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";

import ThemeProvider from "@/components/theme/theme-provider";
import ThemeSwitcher from "@/components/theme/theme-switcher";
import { Toaster } from "@/components/ui/sonner";

import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "Clewix",
    template: "%s | Clewix",
  },
  description: "The clear path from idea to shipped work.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="flex min-h-full flex-col">
        <ThemeProvider>
          <nav className="flex items-center justify-end border-b border-border bg-surface px-4 py-3">
            <ThemeSwitcher />
          </nav>
          {children}
          <Toaster position="bottom-right" duration={4000} />
        </ThemeProvider>
      </body>
    </html>
  );
}
