import assert from "node:assert/strict";
import { getUnit } from "../src/lib/curriculum";
import { getLessonGuide } from "../src/lib/lesson-guides";
import { levelBriefing } from "../src/lib/level-briefing";

const unit = getUnit("u1");
assert.ok(unit);
const [first, second] = unit.lessons;
const guide = getLessonGuide("u1");
const opening = levelBriefing(first, unit, guide);
assert.equal(opening.length, 2, "The opening level stays brief with concept + interactive example");
assert.equal(opening[0].kind, "text");
assert.equal(opening[1].kind, "code");

const later = levelBriefing(second, unit, guide);
assert.equal(later.length, 1);
assert.equal(later[0].body, second.description);
assert.equal(later.some((slide) => slide.kind === "code"), false);

const agents = getUnit("ag1");
assert.ok(agents);
const agentSlides = levelBriefing(agents.lessons[0], agents, getLessonGuide("ag1"), true);
assert.equal(agentSlides.length, 1);
assert.equal(agentSlides[0].kind, "ai_intro");
assert.ok(agentSlides[0].realWorld);
assert.ok((agentSlides[0].concepts?.length ?? 0) >= 3);
assert.equal(agentSlides[0].concepts?.[0].term, "Prompt");
assert.doesNotMatch(agentSlides.map((s) => `${s.title} ${s.kicker} ${s.body}`).join(" "), /Python/i);

console.log("Level briefing stays brief and interactive on every lesson.");
