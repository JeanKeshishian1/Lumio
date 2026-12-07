import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";

import { AchievementCelebration } from "@/components/fun/AchievementCelebration";
import { BadgeGrid } from "@/components/fun/BadgeGrid";
import { LevelCard } from "@/components/fun/LevelCard";
import { InstallCard } from "@/components/pwa/InstallCard";
import { NotificationsCard } from "@/components/pwa/NotificationsCard";
import { PageHeader } from "@/components/shell/PageHeader";
import { signOut } from "@/app/sign-in/actions";
import { getAchievements } from "@/lib/learn/achievements";
import { getVapidKeys } from "@/lib/push/config";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Me · Lumio" };

export default async function MePage() {
  // Render per request: who is signed in is only known at request time, and
  // Supabase settings are runtime env vars, absent when the app is built.
  await connection();
  const supabase = await createClient();
  const { data } = supabase ? await supabase.auth.getClaims() : { data: null };
  const email = data?.claims?.email;
  const achievements = await getAchievements();
  const vapid = getVapidKeys();

  return (
    <>
      <PageHeader title="Me">Your badges, level and settings.</PageHeader>

      {achievements ? (
        <AchievementCelebration
          level={achievements.level.level}
          badges={achievements.badges.filter((b) => b.earned)}
        />
      ) : null}

      <div className="flex flex-col gap-6 lg:grid lg:grid-cols-2 lg:items-start">
        {achievements ? (
          <div className="flex flex-col gap-6">
            <LevelCard xp={achievements.xp} level={achievements.level} />
            <BadgeGrid badges={achievements.badges} />
          </div>
        ) : null}

        <div className="flex flex-col gap-6">
          <InstallCard />
          {vapid && email ? (
            <NotificationsCard vapidPublicKey={vapid.publicKey} />
          ) : null}

          <section aria-labelledby="settings" className="flex flex-col gap-3">
            <h2 id="settings" className="text-lg font-bold">
              Settings
            </h2>
            <ul className="rounded-card bg-surface shadow-card flex flex-col p-2">
              <li>
                <Link
                  href="/me/schedule"
                  className="hover:bg-surface-sunken flex min-h-14 items-center justify-between rounded-2xl px-4"
                >
                  <span className="flex flex-col">
                    <span className="font-semibold">Study plan</span>
                    <span className="text-muted text-sm">
                      Exam dates and hours each day
                    </span>
                  </span>
                  <span aria-hidden="true" className="text-muted">
                    ›
                  </span>
                </Link>
              </li>
              <li>
                <Link
                  href="/me/reminders"
                  className="hover:bg-surface-sunken flex min-h-14 items-center justify-between rounded-2xl px-4"
                >
                  <span className="flex flex-col">
                    <span className="font-semibold">Reminders</span>
                    <span className="text-muted text-sm">
                      When Lumi may nudge you, and how often
                    </span>
                  </span>
                  <span aria-hidden="true" className="text-muted">
                    ›
                  </span>
                </Link>
              </li>
              <li>
                <Link
                  href="/me/focus"
                  className="hover:bg-surface-sunken flex min-h-14 items-center justify-between rounded-2xl px-4"
                >
                  <span className="flex flex-col">
                    <span className="font-semibold">Focus timer</span>
                    <span className="text-muted text-sm">
                      Pomodoro lengths and sound
                    </span>
                  </span>
                  <span aria-hidden="true" className="text-muted">
                    ›
                  </span>
                </Link>
              </li>
              <li>
                <Link
                  href="/me/appearance"
                  className="hover:bg-surface-sunken flex min-h-14 items-center justify-between rounded-2xl px-4"
                >
                  <span className="flex flex-col">
                    <span className="font-semibold">Appearance</span>
                    <span className="text-muted text-sm">
                      Light or dark, and your accent color
                    </span>
                  </span>
                  <span aria-hidden="true" className="text-muted">
                    ›
                  </span>
                </Link>
              </li>
            </ul>
          </section>

          {email ? (
            <section className="rounded-card bg-surface shadow-card flex flex-col gap-3 p-6">
              <p>
                Signed in as <strong className="break-all">{email}</strong>
              </p>
              <form action={signOut}>
                <button
                  type="submit"
                  className="border-border text-accent-strong min-h-11 w-full rounded-full border px-5 font-semibold"
                >
                  Sign out
                </button>
              </form>
            </section>
          ) : null}
        </div>
      </div>
    </>
  );
}
