import { OfflineBanner } from "@/components/pwa/OfflineBanner";
import { AppNav } from "@/components/shell/AppNav";

/**
 * The app shell around every signed-in screen: the page in the middle and
 * the main navigation (bottom tab bar on phones, side rail on wide screens).
 * Sign-in pages sit outside this group, so they show no navigation.
 */
export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="flex min-h-dvh flex-1 flex-col md:flex-row">
      <a
        href="#main"
        className="bg-accent text-accent-contrast sr-only z-30 rounded-full px-5 py-3 font-bold focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Skip to content
      </a>
      <main
        id="main"
        tabIndex={-1}
        className="mx-auto flex w-full max-w-md flex-1 flex-col gap-6 px-5 pt-[calc(2rem+env(safe-area-inset-top))] pb-[calc(6rem+env(safe-area-inset-bottom))] focus:outline-none md:max-w-2xl md:px-8 md:pt-10 md:pb-10"
      >
        {children}
      </main>
      <AppNav />
      <OfflineBanner />
    </div>
  );
}
