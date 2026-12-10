import { connection } from "next/server";

import { localDate, localHour } from "@/lib/domain/dates";
import { daysUntil, greeting } from "@/lib/domain/today";
import { createClient } from "@/lib/supabase/server";

const DEFAULT_ZONE = "Europe/Oslo";

export type ExamCountdown = {
  subjectId: "bio" | "chem";
  title: string;
  date: string;
  days: number;
};

/**
 * The top of the Today screen (PLAN 3.8): the learner's date and a
 * greeting on their clock, and how far each exam is.
 */
export async function getTodayHeader(now = new Date()) {
  await connection();
  const supabase = await createClient();
  const { data } = supabase
    ? await supabase
        .from("profile")
        .select("time_zone, exam_date_biology, exam_date_chemistry")
        .maybeSingle()
    : { data: null };
  const zone = data?.time_zone ?? DEFAULT_ZONE;
  const today = localDate(now, zone);

  // The next reminder still to come today (PLAN 3.8), if any are planned.
  const { data: next } = supabase
    ? await supabase
        .from("reminders")
        .select("send_at")
        .eq("local_date", today)
        .is("sent_at", null)
        .is("skipped_at", null)
        .gt("send_at", now.toISOString())
        .order("send_at", { ascending: true })
        .limit(1)
        .maybeSingle()
    : { data: null };

  // A perfect quiz today puts Papatya's sunglasses on (PLAN 3.7). One-question
  // reminders don't count; a day back in UTC covers every zone.
  const { data: perfect } = supabase
    ? await supabase
        .from("quiz_attempts")
        .select("finished_at")
        .neq("kind", "quick")
        .gte("score", 1)
        .gte("finished_at", new Date(now.getTime() - 86_400_000).toISOString())
    : { data: null };
  const perfectQuizToday = (perfect ?? []).some(
    (row) => localDate(new Date(row.finished_at), zone) === today,
  );

  const exams: ExamCountdown[] = data
    ? [
        {
          subjectId: "chem" as const,
          title: "Chemistry",
          date: data.exam_date_chemistry,
          days: daysUntil(today, data.exam_date_chemistry),
        },
        {
          subjectId: "bio" as const,
          title: "Biology",
          date: data.exam_date_biology,
          days: daysUntil(today, data.exam_date_biology),
        },
      ].filter((exam) => exam.days >= 0)
    : [];

  const hour = localHour(now, zone);
  return {
    greeting: greeting(hour),
    /** The hour on the learner's clock. */
    hour,
    perfectQuizToday,
    dateLabel: new Intl.DateTimeFormat("en-GB", {
      timeZone: zone,
      weekday: "long",
      day: "numeric",
      month: "long",
    }).format(now),
    exams,
    nextReminder: next
      ? new Intl.DateTimeFormat("en-GB", {
          timeZone: zone,
          hour: "2-digit",
          minute: "2-digit",
          hourCycle: "h23",
        }).format(new Date(next.send_at))
      : undefined,
  };
}
