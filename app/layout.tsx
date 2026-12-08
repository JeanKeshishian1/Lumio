import type { Metadata, Viewport } from "next";
import { Fraunces, Nunito } from "next/font/google";
import { RegisterServiceWorker } from "@/components/pwa/RegisterServiceWorker";
import { APP_COLORS } from "@/lib/theme/app-colors";
import { DEFAULT_THEME_PREFS, THEME_INIT_SCRIPT } from "@/lib/theme/prefs";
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
  title: "Papatya",
  description: "Learn, review and keep your streak glowing.",
  applicationName: "Papatya",
  // Home Screen app on iPhone: full screen and named Papatya. Its icon is
  // app/apple-icon.png; the favicon is app/icon.svg.
  appleWebApp: { capable: true, title: "Papatya", statusBarStyle: "default" },
};

// viewport-fit=cover lets the app draw under a phone's notch and home bar;
// the shell pads itself with env(safe-area-inset-*) to stay clear of them.
export const viewport: Viewport = {
  viewportFit: "cover",
  // Tints the browser bar and the installed app's title bar to match the
  // background in each mode.
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: APP_COLORS.light },
    { media: "(prefers-color-scheme: dark)", color: APP_COLORS.dark },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // The theme script below may set data-theme and --accent-h before React
    // hydrates, so <html> is allowed to differ from the server render.
    <html
      lang="en"
      data-theme={DEFAULT_THEME_PREFS.mode}
      className={`${nunito.variable} ${fraunces.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="bg-bg text-text flex min-h-full flex-col">
        {children}
        <RegisterServiceWorker />
      </body>
    </html>
  );
}
