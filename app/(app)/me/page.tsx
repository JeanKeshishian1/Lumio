import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";

import { AchievementCelebration } from "@/components/fun/AchievementCelebration";
import { BadgeGrid } from "@/components/fun/BadgeGrid";
import { LevelCard } from "@/components/fun/LevelCard";
import { Wardrobe } from "@/components/fun/Wardrobe";
import { InstallCard } from "@/components/pwa/InstallCard";
import { HallOfShame } from "@/components/savage/HallOfShame";
import { SavageSwitch } from "@/components/savage/SavageSwitch";
import { PageHeader } from "@/components/shell/PageHeader";
import { signOut } from "@/app/sign-in/actions";
import { savageLines } from "@/content/savage-lines";
import { localHour } from "@/lib/domain/dates";
import { shameEarned } from "@/lib/domain/shame";
import { getAchievements } from "@/lib/learn/achievements";
import { getStreak } from "@/lib/learn/streak";
import { learnerTimeZone } from "@/lib/supabase/review";
import { getSavageMode } from "@/lib/supabase/savage";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Me · Papatya" };

export default async function MePage() {
  // Render per request: who is signed in is only known at request time, and
  // Supabase settings are runtime env vars, absent when the app is built.
  await connection();
  const supabase = await createClient();
  const { data } = supabase ? await supabase.auth.getClaims() : { data: null };
  const email = data?.claims?.email;
  // The streak first: it closes finished days, which badges read.
  const streak = await getStreak();
  const [achievements, savage, zone] = await Promise.all([
    getAchievements(),
    getSavageMode(),
    learnerTimeZone(),
  ]);
  const shame =
    savage && achievements && streak
      ? shameEarned({
          ...achievements.shame,
          freezesLeft: streak.freezesLeft,
          todayCounted: streak.todayCounted,
          shownStreak: streak.shown,
          hourNow: localHour(new Date(), zone),
        })
      : undefined;

  return (
    <>
      <PageHeader title="Me">Your settings, level and badges.</PageHeader>

      {achievements ? (
        <AchievementCelebration
          level={achievements.level.level}
          badges={achievements.badges.filter((b) => b.earned)}
        />
      ) : null}

      <div className="flex flex-col gap-6 lg:grid lg:grid-cols-2 lg:items-start">
        <div className="flex flex-col gap-6">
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
                      Turn them on, and when Papatya may nudge you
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

          {email ? <SavageSwitch saved={savage} /> : null}

          <InstallCard />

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
        {achievements ? (
          <div className="flex flex-col gap-6">
            <LevelCard xp={achievements.xp} level={achievements.level} />
            <Wardrobe level={achievements.level.level} />
            <BadgeGrid badges={achievements.badges} />
            {shame ? (
              <HallOfShame
                achievements={savageLines.achievements}
                earned={shame}
              />
            ) : null}
          </div>
        ) : null}
      </div>
    </>
  );
}
