import { connection } from "next/server";

import {
  getSyllabus,
  getTopicEntry,
  hasTopicFile,
  loadTopic,
  type SubjectId,
} from "@/lib/content";
import { localDate } from "@/lib/domain/dates";
import {
  planDay,
  topicMinutes,
  type DayPlan,
  type SubjectInput,
  type SubjectPlan,
  type TopicWork,
} from "@/lib/domain/schedule";
import { createClient } from "@/lib/supabase/server";

const DEFAULT_ZONE = "Europe/Oslo";

/** The study plan settings saved on the profile (PLAN 3.10). */
export type ScheduleSettings = {
  timeZone: string;
  start: string;
  examDates: Record<SubjectId, string>;
  /** Minutes per weekday, Monday first. */
  weekly: number[];
};

export type TargetTopicView = {
  id: string;
  subjectId: string;
  number: number;
  title: string;
  finishes: boolean;
  done: boolean;
  written: boolean;
};

export type SubjectPlanView = SubjectPlan & {
  title: string;
  topics: TargetTopicView[];
};

export type StudyPlan = Omit<DayPlan, "subjects"> & {
  today: string;
  settings: ScheduleSettings;
  subjects: SubjectPlanView[];
  /** Each subject's topics with the dates their steps were done. */
  work: SubjectInput[];
};

/** Unwritten topics are planned as medium until their file sets the effort. */
async function topicWork(
  id: string,
  dates: {
    sections: Map<string, string[]>;
    progress: Map<
      string,
      {
        explanation: string | null;
        exercises: string | null;
        quiz: string | null;
      }
    >;
  },
): Promise<TopicWork> {
  const file = hasTopicFile(id) ? await loadTopic(id) : undefined;
  const progress = dates.progress.get(id);
  return {
    id,
    minutes: topicMinutes(file?.effort ?? "medium"),
    hasCalculations: file?.hasCalculations ?? false,
    explanationSections: file?.explanation.sections.length ?? 1,
    sectionsRead: dates.sections.get(id) ?? [],
    explanationRead: progress?.explanation ?? null,
    exercisesDone: progress?.exercises ?? null,
    quizPassed: progress?.quiz ?? null,
  };
}

/**
 * Today's study plan for the signed-in learner: the daily target per
 * subject, the goal ring and the pace. Undefined when signed out.
 */
export async function getStudyPlan(
  now = new Date(),
): Promise<StudyPlan | undefined> {
  await connection();
  const supabase = await createClient();
  if (!supabase) return undefined;

  const [profile, progress, steps] = await Promise.all([
    supabase
      .from("profile")
      .select(
        "time_zone, study_start_date, exam_date_biology, exam_date_chemistry, weekly_minutes",
      )
      .maybeSingle(),
    supabase
      .from("topic_progress")
      .select(
        "topic_id, explanation_read_at, exercises_done_at, quiz_passed_at",
      ),
    supabase
      .from("step_progress")
      .select("topic_id, done_at")
      .like("step_key", "explanation.%"),
  ]);
  if (!profile.data) return undefined;

  const zone = profile.data.time_zone ?? DEFAULT_ZONE;
  const day = (at: string | null) =>
    at ? localDate(new Date(at), zone) : null;
  const settings: ScheduleSettings = {
    timeZone: zone,
    start: profile.data.study_start_date,
    examDates: {
      bio: profile.data.exam_date_biology,
      chem: profile.data.exam_date_chemistry,
    },
    weekly: profile.data.weekly_minutes,
  };
  const today = localDate(now, zone);

  const sections = new Map<string, string[]>();
  for (const row of steps.data ?? []) {
    const list = sections.get(row.topic_id) ?? [];
    list.push(day(row.done_at)!);
    sections.set(row.topic_id, list);
  }
  const progressDates = new Map(
    (progress.data ?? []).map((row) => [
      row.topic_id,
      {
        explanation: day(row.explanation_read_at),
        exercises: day(row.exercises_done_at),
        quiz: day(row.quiz_passed_at),
      },
    ]),
  );

  const subjects = getSyllabus().subjects;
  const inputs = await Promise.all(
    subjects.map(async (subject) => ({
      id: subject.id,
      deadline: settings.examDates[subject.id as SubjectId],
      topics: await Promise.all(
        subject.sections
          .flatMap((s) => s.chapters.flatMap((c) => c.topics))
          .map((t) => topicWork(t.id, { sections, progress: progressDates })),
      ),
    })),
  );

  const plan = planDay({
    today,
    start: settings.start,
    weekly: settings.weekly,
    subjects: inputs,
  });
  return {
    ...plan,
    today,
    settings,
    work: inputs,
    subjects: plan.subjects.map((subjectPlan, i) => ({
      ...subjectPlan,
      title: subjects[i].title,
      topics: subjectPlan.targetTopics.map((target) => {
        const entry = getTopicEntry(target.id);
        return {
          id: target.id,
          subjectId: subjectPlan.id,
          number: entry?.topic.number ?? 0,
          title: entry?.topic.title ?? target.id,
          finishes: target.finishes,
          done: target.done,
          written: hasTopicFile(target.id),
        };
      }),
    })),
  };
}
