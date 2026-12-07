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

  return {
    greeting: greeting(localHour(now, zone)),
    dateLabel: new Intl.DateTimeFormat("en-GB", {
      timeZone: zone,
      weekday: "long",
      day: "numeric",
      month: "long",
    }).format(now),
    exams,
  };
}
