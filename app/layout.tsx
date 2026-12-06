import type { Metadata, Viewport } from "next";
import { Fraunces, Nunito } from "next/font/google";
import { THEME_INIT_SCRIPT } from "@/lib/theme/prefs";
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

// viewport-fit=cover lets the app draw under a phone's notch and home bar;
// the shell pads itself with env(safe-area-inset-*) to stay clear of them.
export const viewport: Viewport = {
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // The theme script below may set data-theme and --accent-h before React
    // hydrates, so <html> is allowed to differ from the server render.
    <html
      lang="en"
      className={`${nunito.variable} ${fraunces.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="bg-bg text-text flex min-h-full flex-col">
        {children}
      </body>
    </html>
  );
}
