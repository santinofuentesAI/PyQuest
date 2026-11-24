import { getAiLessonBrief, type AiLessonConcept } from "./ai-lesson-briefs";
import type { LessonGuide } from "./lesson-guides";
import type { Lesson, Unit } from "./types";

export type BriefSlide = {
  label: string;
  kind: "text" | "code" | "ai_intro" | "practice";
  kicker: string;
  title: string;
  body: string;
  realWorld?: string;
  concepts?: AiLessonConcept[];
  caution?: string;
};

/** Brief, interactive opening before practice: 1 screen for AI (concepts + live sim), 1-2 for Python/Data. */
export function levelBriefing(lesson: Lesson, unit: Unit, guide?: LessonGuide, showCode = false): BriefSlide[] {
  const opensModule = unit.lessons[0]?.id === lesson.id;
  const agents = unit.id.startsWith("ag");

  if (agents) {
    const brief = getAiLessonBrief(lesson.id);
    return [
      {
        label: "Conceptos y simulador",
        kind: "ai_intro",
        kicker: "Antes de practicar",
        title: lesson.title,
        body: brief?.summary ?? lesson.description,
        realWorld: brief?.realWorld,
        concepts: brief?.concepts,
        caution: brief?.caution,
      },
    ];
  }

  if (!opensModule || !guide) {
    return [
      showCode
        ? {
            label: "Ejemplo vivo",
            kind: "code",
            kicker: "En 10 segundos",
            title: "¿Qué mostrará Python?",
            body: lesson.description,
          }
        : {
            label: "A practicar",
            kind: "practice",
            kicker: "En 10 segundos",
            title: "A practicar",
            body: lesson.description,
          },
    ];
  }

  return [
    {
      label: "La idea",
      kind: "text",
      kicker: "En pocas palabras",
      title: "En pocas palabras",
      body: guide.concept,
      caution: guide.caution,
    },
    {
      label: "Pruébalo",
      kind: "code",
      kicker: "Mira el ejemplo",
      title: "¿Qué mostrará Python?",
      body: lesson.description,
    },
  ];
}
