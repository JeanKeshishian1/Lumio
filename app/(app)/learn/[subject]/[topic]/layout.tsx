import { Suspense } from "react";

import { PomodoroTimer } from "@/components/pomodoro/PomodoroTimer";
import { getPomodoroSettings } from "@/lib/learn/pomodoro";

const TOPIC_ID = /^(bio|chem)\.[a-z]+\.t[0-9]{2}$/;

/** The focus timer, once the learner's settings have loaded. */
async function TopicTimer({ topic }: { topic: Promise<string> }) {
  const [id, settings] = await Promise.all([topic, getPomodoroSettings()]);
  if (!settings) return null;
  return (
    <PomodoroTimer
      focusMinutes={settings.focusMinutes}
      breakMinutes={settings.breakMinutes}
      sound={settings.sound}
      topicId={TOPIC_ID.test(id) ? id : null}
    />
  );
}

/**
 * Topic pages (and their flashcards, exercises and quiz) get the focus
 * timer. It loads in its own Suspense boundary, so this layout never holds
 * up navigation and the page's loading skeleton shows at once.
 */
export default function TopicLayout({
  children,
  params,
}: LayoutProps<"/learn/[subject]/[topic]">) {
  return (
    <>
      {children}
      <Suspense fallback={null}>
        <TopicTimer topic={params.then((p) => p.topic)} />
      </Suspense>
    </>
  );
}
