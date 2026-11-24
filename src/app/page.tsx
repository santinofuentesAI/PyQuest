"use client";

import { ReturningHome, WelcomeFlow } from "@/components/welcome-flow";
import { Pybot } from "@/components/pybot";
import { useProgress } from "@/lib/progress-store";

export default function HomePage() {
  const hydrated = useProgress((s) => s.hydrated);
  const welcomeCompleted = useProgress((s) => s.welcomeCompleted);
  const hasLessons = useProgress((s) => Object.keys(s.completedLessons).length > 0);

  if (!hydrated) {
    return (
      <div role="status" className="mx-auto flex min-h-[60dvh] max-w-md flex-col items-center justify-center px-6">
        <Pybot size="md" mood="thinking" />
        <p className="mt-3 text-sm text-muted-foreground">Preparando PyQuest…</p>
      </div>
    );
  }

  return welcomeCompleted || hasLessons ? <ReturningHome /> : <WelcomeFlow />;
}
