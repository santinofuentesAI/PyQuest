import { AI_LESSON_BRIEFS } from "./ai-lesson-briefs";
import type { LessonGuide } from "./lesson-guides";
import type { Lesson, Unit } from "./types";

export type BriefSlide = {
  label: string;
  kind: "text" | "code" | "ai_summary" | "ai_sim" | "practice";
  kicker: string;
  title: string;
  body: string;
  realWorld?: string;
  keyPoints?: string[];
  caution?: string;
};

/** Opening level of a module explains the theme. AI lessons open with a realistic summary + live simulator. */
export function levelBriefing(lesson: Lesson, unit: Unit, guide?: LessonGuide, showCode = false): BriefSlide[] {
  const opensModule = unit.lessons[0]?.id === lesson.id;
  const agents = unit.id.startsWith("ag");
  const practice: BriefSlide = {
    label: "A practicar",
    kind: "practice",
    kicker: "Ahora te toca",
    title: "A practicar",
    body: agents
      ? "Pon a prueba lo que acabas de ver con retos cortos y variados. No necesitas saber código."
      : "Los retos son de este nivel. Si quieres leer más, la librería está en el menú y no hace falta para esta clase.",
  };

  if (agents) {
    const brief = AI_LESSON_BRIEFS[lesson.id];
    const summarySlide: BriefSlide = {
      label: "Resumen realista",
      kind: "ai_summary",
      kicker: "Antes de empezar",
      title: lesson.title,
      body: brief?.summary ?? lesson.description,
      realWorld: brief?.realWorld,
      keyPoints: brief?.keyPoints,
      caution: brief?.caution,
    };
    const simSlide: BriefSlide = {
      label: "Pruébalo en vivo",
      kind: "ai_sim",
      kicker: "Simulador interactivo",
      title: "Míralo en acción",
      body: lesson.description,
    };
    return [summarySlide, simSlide, practice];
  }

  const level: BriefSlide = {
    label: "Este nivel",
    kind: "text",
    kicker: "Este nivel",
    title: "Qué vas a hacer",
    body: lesson.description,
  };

  const example: BriefSlide = {
    label: "El ejemplo",
    kind: "code",
    kicker: "Mira el código",
    title: "¿Qué mostrará Python?",
    body: "Lee el ejemplo de arriba abajo. Luego lo practicas, sin pasar por la librería.",
  };

  if (!opensModule || !guide) return showCode ? [level, example, practice] : [level, practice];

  const ideas: BriefSlide[] = guide.steps.map((step, index) => ({
    label: `Idea ${index + 1}`,
    kind: "text",
    kicker: "Una idea",
    title: `Idea ${index + 1}`,
    body: step,
  }));

  return [
    level,
    {
      label: "El tema",
      kind: "text",
      kicker: "El tema",
      title: "En pocas palabras",
      body: guide.concept,
    },
    ...ideas,
    {
      label: "Ojo",
      kind: "text",
      kicker: "Ojo",
      title: "Un detalle",
      body: guide.caution,
    },
    example,
    practice,
  ];
}
