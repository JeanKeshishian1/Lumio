import { AchievementCelebration } from "@/components/fun/AchievementCelebration";
import { LevelCard } from "@/components/fun/LevelCard";
import { Mascot } from "@/components/fun/Mascot";
import { MyPapatya } from "@/components/fun/MyPapatya";
import { StreakCard } from "@/components/fun/StreakCard";
import { StreakFuneral } from "@/components/fun/StreakFuneral";
import { SavageCard } from "@/components/savage/SavageCard";
import { DailyGoalCard } from "@/components/today/DailyGoalCard";
import { MysteryCard } from "@/components/today/MysteryCard";
import { PaceWarningCard } from "@/components/today/PaceWarningCard";
import { RecapCard } from "@/components/today/RecapCard";
import { ReviewDueCard } from "@/components/today/ReviewDueCard";
import { UpNextCard } from "@/components/today/UpNextCard";
import { WeakSpotCard } from "@/components/today/WeakSpotCard";
import { savageLines } from "@/content/savage-lines";
import { localHour } from "@/lib/domain/dates";
import { catchUpPlan } from "@/lib/domain/pace";
import { recapCardDue } from "@/lib/domain/recap";
import { mascotMood } from "@/lib/domain/today";
import { getAchievements } from "@/lib/learn/achievements";
import { getMysteryToday } from "@/lib/learn/mystery";
import { getReviewOverview } from "@/lib/learn/review";
import { getStudyPlan } from "@/lib/learn/schedule";
import { getSubjectTrees } from "@/lib/learn/state";
import { getStreak } from "@/lib/learn/streak";
import { getTodayHeader } from "@/lib/learn/today";
import { getWeakSpotRound } from "@/lib/learn/weakspots";
import { seededRandom } from "@/lib/quiz/draw";
import { textSeed } from "@/lib/savage/lines";
import { todayRoast } from "@/lib/savage/today";
import { getSavageMode } from "@/lib/supabase/savage";

/** Today, the home screen (docs/PLAN.md 3.8). */
export default async function TodayPage() {
  // The streak first: it closes finished days, which badges read.
  const streak = await getStreak();
  const [achievements, header, trees, review, plan, weak, savage, mystery] =
    await Promise.all([
      getAchievements(),
      getTodayHeader(),
      getSubjectTrees(),
      getReviewOverview(),
      getStudyPlan(),
      getWeakSpotRound(),
      getSavageMode(),
      getMysteryToday(),
    ]);
  // Savage mode (PLAN 3.12): a new line each hour, and Papatya wilts while
  // nothing is done. Otherwise the mood follows the learner's clock and
  // day (PLAN 3.7).
  const roast =
    savage && streak
      ? todayRoast(
          savageLines,
          streak,
          seededRandom(
            textSeed(`${header.dateLabel}:${new Date().getHours()}`),
          ),
        )
      : undefined;
  const mood = mascotMood({
    hour: header.hour,
    todayCounted: streak?.todayCounted ?? false,
    yesterday: streak?.yesterday,
    streak: streak?.shown ?? 0,
    perfectQuizToday: header.perfectQuizToday,
    savageWilting: roast?.wilting,
  });

  return (
    <>
      <header className="flex items-center justify-between gap-4 pt-2">
        <div className="flex flex-col gap-1">
          <p className="text-muted text-sm font-semibold">{header.dateLabel}</p>
          <h1 className="font-serif text-3xl font-semibold">
            {header.greeting}
          </h1>
          {header.exams.length || header.nextReminder ? (
            <ul className="mt-1 flex flex-wrap gap-2">
              {header.exams.map((exam) => (
                <li
                  key={exam.subjectId}
                  className="bg-accent-soft text-accent-strong rounded-full px-3 py-1 text-xs font-semibold"
                >
                  {exam.title} exam in {exam.days} day
                  {exam.days === 1 ? "" : "s"}
                </li>
              ))}
              {header.nextReminder ? (
                <li className="bg-surface-sunken rounded-full px-3 py-1 text-xs font-semibold">
                  Next nudge around {header.nextReminder}
                </li>
              ) : null}
            </ul>
          ) : null}
        </div>
        {achievements ? (
          <MyPapatya mood={mood} level={achievements.level.level} />
        ) : (
          <Mascot mood={mood} />
        )}
      </header>

      {achievements ? (
        <AchievementCelebration
          level={achievements.level.level}
          badges={achievements.badges.filter((b) => b.earned)}
        />
      ) : null}
      <div className="flex flex-col gap-6 lg:grid lg:grid-cols-2 lg:items-start">
        {roast ? <SavageCard line={roast.line} /> : null}
        {streak?.funeral ? <StreakFuneral funeral={streak.funeral} /> : null}
        {streak ? <StreakCard streak={streak} /> : null}

        {plan &&
        recapCardDue(
          plan.today,
          localHour(new Date(), plan.settings.timeZone),
        ) ? (
          <RecapCard />
        ) : null}

        {plan ? <DailyGoalCard plan={plan} /> : null}

        {plan?.subjects.map((subject) => {
          const catchUp = catchUpPlan(
            subject,
            plan.today,
            plan.settings.weekly,
          );
          return catchUp ? (
            <PaceWarningCard
              key={subject.id}
              title={subject.title}
              deadline={subject.deadline}
              catchUp={catchUp}
            />
          ) : null;
        })}

        {trees.map((subject) => (
          <UpNextCard key={subject.id} subject={subject} />
        ))}

        <ReviewDueCard
          questions={review.dueQuestions}
          cards={review.dueCards}
        />

        {mystery.question && !mystery.answered ? <MysteryCard /> : null}

        {weak.questions.length && !weak.doneToday ? (
          <WeakSpotCard
            count={weak.questions.length}
            topics={weak.topics.map((t) => t.title)}
          />
        ) : null}

        {achievements ? (
          <LevelCard xp={achievements.xp} level={achievements.level} />
        ) : null}
      </div>
    </>
  );
}
