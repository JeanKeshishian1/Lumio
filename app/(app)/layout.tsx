import { OpeningSong } from "@/components/feel/OpeningSong";
import { AprilFlip } from "@/components/fun/AprilFlip";
import { DaisyDay } from "@/components/fun/DaisyDay";
import { OfflineBanner } from "@/components/pwa/OfflineBanner";
import { AppNav } from "@/components/shell/AppNav";
import { Main } from "@/components/shell/Main";

/**
 * The app shell around every signed-in screen: the page in the middle and
 * the main navigation (bottom tab bar on phones, side rail on wide screens).
 * Sign-in pages sit outside this group, so they show no navigation.
 */
export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <div className="app-flip flex min-h-dvh flex-1 flex-col md:flex-row">
        <a
          href="#main"
          className="bg-accent text-accent-contrast sr-only z-30 rounded-full px-5 py-3 font-bold focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
        >
          Skip to content
        </a>
        <Main>{children}</Main>
        <AppNav />
        <OfflineBanner />
        <OpeningSong />
        <DaisyDay />
      </div>
      {/* Outside the flipped page, so its button stays upright. */}
      <AprilFlip />
    </>
  );
}
