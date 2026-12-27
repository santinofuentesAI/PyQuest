import assert from "node:assert/strict";
import fs from "node:fs";
import { AI_LESSON_BRIEFS, AI_LESSON_CONCEPTS } from "../src/lib/ai-lesson-briefs";
import { LESSON_GUIDES } from "../src/lib/lesson-guides";

type Choice = { text?: string };
type Exercise = {
  id: string;
  prompt?: string;
  explanation?: string;
  starterCode?: string;
  template?: string;
  solution?: string;
  choices?: Choice[];
};
type Lesson = { id: string; exercises: Exercise[] };
type Unit = { id: string; lessons: Lesson[] };
type Section = { units: Unit[] };
type TrackFile = { sections: Section[] };

// 1. Cumulative AI theory coverage: every core AI term asked must be introduced in the same or earlier lesson.
const ai = JSON.parse(fs.readFileSync("src/content/agentes-curriculum.json", "utf8")) as TrackFile;
const AI_TERMS = [
  "prompt",
  "token",
  "temperatura",
  "contexto",
  "alucinación",
  "few-shot",
  "zero-shot",
  "agente",
  "bucle",
  "herramienta",
  "permiso",
  "eval",
  "multimodal",
  "ocr",
  "ilegible",
  "transcripción",
  "disparador",
  "trigger",
  "automatización",
  "privacidad",
  "sesgo",
  "deepfake",
  "cita",
  "fuente",
];

let seenAiTheory = "";
let aiLessonsChecked = 0;
for (const section of ai.sections) {
  for (const unit of section.units) {
    for (const lesson of unit.lessons) {
      aiLessonsChecked += 1;
      const brief = AI_LESSON_BRIEFS[lesson.id];
      const concepts = AI_LESSON_CONCEPTS[lesson.id] ?? [];
      seenAiTheory +=
        " " +
        [
          brief?.summary,
          brief?.realWorld,
          brief?.caution,
          ...(brief?.keyPoints ?? []),
          ...concepts.flatMap((c) => [c.term, c.meaning, c.example]),
        ]
          .join(" ")
          .toLowerCase();

      const qText = lesson.exercises
        .map((e) => [e.prompt, e.explanation, ...(e.choices ?? []).map((c) => c.text)].join(" "))
        .join(" ")
        .toLowerCase();

      const unseen = AI_TERMS.filter((term) => qText.includes(term) && !seenAiTheory.includes(term));
      assert.deepEqual(unseen, [], `AI lesson ${lesson.id} asks about unseen term(s): ${unseen.join(", ")}`);
    }
  }
}

// 2. Cumulative Python fundamentals coverage (u1-u13): every keyword/function used must be taught in theory first.
const py = JSON.parse(fs.readFileSync("src/content/curriculum.json", "utf8")) as TrackFile;
const PY_TOKENS = [
  "print(",
  "input(",
  "int(",
  "float(",
  "str(",
  "bool(",
  "type(",
  "len(",
  "range(",
  "append(",
  "copy(",
  "get(",
  "elif",
  "else:",
  "for ",
  "while ",
  "def ",
  "return ",
  "try:",
  "except",
];

let seenPyTheory = "";
const coreUnits = py.sections[0].units.slice(0, 13);
for (const unit of coreUnits) {
  const g = LESSON_GUIDES[unit.id];
  assert.ok(g, `Missing guide for ${unit.id}`);
  seenPyTheory += " " + [g.concept, g.explanation, g.caution, g.code, ...g.steps].join(" ");
  const qText = unit.lessons
    .flatMap((l) => l.exercises.map((e) => [e.prompt, e.starterCode, e.template, e.solution].join(" ")))
    .join(" ");

  const unseen = PY_TOKENS.filter((tok) => qText.includes(tok) && !seenPyTheory.includes(tok.trim()));
  assert.deepEqual(unseen, [], `Python unit ${unit.id} uses untaught token(s): ${unseen.join(", ")}`);
}

console.log(`Theory coverage passed: ${aiLessonsChecked} AI lessons and ${coreUnits.length} Python units have zero unseen core terms.`);
