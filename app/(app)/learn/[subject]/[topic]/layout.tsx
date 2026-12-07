import { PomodoroTimer } from "@/components/pomodoro/PomodoroTimer";
import { getPomodoroSettings } from "@/lib/learn/pomodoro";

/** Topic pages (and their flashcards, exercises and quiz) get the focus timer. */
export default async function TopicLayout({
  children,
  params,
}: LayoutProps<"/learn/[subject]/[topic]">) {
  const [{ topic }, settings] = await Promise.all([
    params,
    getPomodoroSettings(),
  ]);
  return (
    <>
      {children}
      {settings ? (
        <PomodoroTimer
          focusMinutes={settings.focusMinutes}
          breakMinutes={settings.breakMinutes}
          sound={settings.sound}
          topicId={/^(bio|chem)\.[a-z]+\.t[0-9]{2}$/.test(topic) ? topic : null}
        />
      ) : null}
    </>
  );
}
