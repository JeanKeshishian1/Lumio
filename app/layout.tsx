import type { Metadata } from "next";
import { Fraunces, Nunito } from "next/font/google";
import "./globals.css";

/** Friendly rounded sans for the UI. */
const nunito = Nunito({
  variable: "--font-nunito",
  subsets: ["latin"],
});

/** Soft serif for big headings and numbers. */
const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  axes: ["SOFT", "opsz"],
});

export const metadata: Metadata = {
  title: "Lumio",
  description: "Learn, review and keep your streak glowing.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${nunito.variable} ${fraunces.variable} h-full antialiased`}
    >
      <body className="bg-bg text-text flex min-h-full flex-col">
        {children}
      </body>
    </html>
  );
}
