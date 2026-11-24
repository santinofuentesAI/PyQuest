import assert from "node:assert/strict";
import { isAiCourse, trackProfile } from "../src/lib/courses";
import { useProgress } from "../src/lib/progress-store";

assert.equal(isAiCourse("agentes-ia"), true);
assert.equal(isAiCourse("python-ia"), false);
assert.equal(isAiCourse("python-datos"), false);
assert.equal(isAiCourse(undefined), false);

const ai = trackProfile("agentes-ia");
assert.equal(ai.mode, "ai");
assert.equal(ai.preloadPyodide, false);
assert.doesNotMatch(`${ai.shortLabel} ${ai.learnSubtitle} ${ai.labLabel} ${ai.labHint} ${ai.projectsLabel}`, /Python/i);

const py = trackProfile("python-ia");
assert.equal(py.mode, "python");
assert.equal(py.preloadPyodide, true);

useProgress.getState().resetProgress();
assert.equal(useProgress.getState().welcomeCompleted, false);

useProgress.getState().completeWelcome("agentes-ia", "zero");
assert.equal(useProgress.getState().welcomeCompleted, true);
assert.equal(useProgress.getState().activeCourseId, "agentes-ia");
assert.equal(useProgress.getState().experienceLevel, "zero");

const saved = useProgress.getState().completeAiProject("p1", "Prompt claro", "Resumen", "Rol: analista\nTarea: resumir");
assert.equal(saved, true);
assert.ok((useProgress.getState().aiProjectsCompleted ?? []).includes("p1"));
assert.equal(useProgress.getState().xp, 30);

// Completing the same AI project again updates portfolio without double rewards.
useProgress.getState().completeAiProject("p1", "Prompt claro", "Resumen", "Rol: analista v2");
assert.equal(useProgress.getState().xp, 30);

console.log("Track profile and welcome state checks passed.");
