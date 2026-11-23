# PyQuest 50 % Python / 50 % IA + Onboarding Estilo Duolingo Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Transformar PyQuest en una plataforma equilibrada **50 % Python / 50 % Inteligencia Artificial** con onboarding interactivo estilo Duolingo para nuevos usuarios, aislamiento completo entre rutas (cero Python al estudiar IA) y un currículo de IA desde cero basado en simuladores visuales animados de cómo funciona un LLM.

**Architecture:** Se introduce un flujo guiado de bienvenida (`WelcomeFlow`) para el primer ingreso persistido en Zustand v8 (`welcomeCompleted`), un sistema de perfil de ruta (`trackProfile(courseId)`) que adapta navegación, Laboratorio, Librería, Práctica y Proyectos según si el usuario estudia IA o Python, un currículo de IA reescrito desde fundamentos de LLMs hasta agentes en `scripts/generate_tracks.py`, y 5 simuladores interactivos animados (`src/components/ai-labs/`) que reemplazan el esquema rígido de diapositivas de texto en las lecciones de IA.

**Tech Stack:** Next.js 16.3 (App Router), React 19, TypeScript 5, Tailwind CSS 4, Framer Motion, Zustand (persist v8), Pyodide 0.27.5 (cargado solo en rutas Python), Python 3.12 (generación y auditoría de currículo), Playwright + `tsx`.

## Global Constraints

- Todo el copy visible para el usuario está en **español claro, directo y sin jerga opaca** (legible incluso para principiantes absolutos o jóvenes).
- En la ruta **Inteligencia Artificial (`agentes-ia`)**, **cero menciones a Python** (`print`, `def`, `import`, `script.py`, Pyodide) en lecciones, briefing, Práctica, Librería, Taller ni Proyectos; tampoco precargar Pyodide WASM mientras la ruta activa sea IA.
- Mantener **100 % de compatibilidad** con progreso existente en `localStorage` (`pyquest-progress-v1`, migración a `version: 8`).
- Todas las animaciones respetan `prefers-reduced-motion`, usan solo `transform`/`opacity` (compositor-only), y mantienen cero desbordamiento horizontal desde `320px` hasta `1440px`.
- Regenerar currículo con `npm run curriculum` debe dejar **cero diff** en `src/content/{curriculum,datos-curriculum,agentes-curriculum}.json`.

## Review Focus

1. **Usuario existente con progreso previo (`completedLessons` no vacío) visitando `/`:** no debe quedar atrapado en el wizard de primera vez; debe ver acceso directo a retomar su clase o cambiar entre Python e IA.
2. **Cambio de ruta en vivo (`IA` ⇄ `Python`) desde el header o `/learn`:** al alternar de IA a Python y viceversa, `BottomNav`, `/playground`, `/library`, `/projects` y `/practice` deben actualizarse inmediatamente sin recargar y sin dejar estado huérfano (ej. filtros vacíos o Pyodide cargando en IA).
3. **Usuario con `prefers-reduced-motion: reduce` en los simuladores de LLM:** los simuladores (`NextTokenSim`, `TemperatureSim`, `ContextWindowSim`, `AgentLoopSim`) deben seguir siendo 100 % interactivos y legibles con transiciones inmediatas sin animaciones de desplazamiento.
4. **Teclado y móvil pequeño (`320px` y `390px`) en onboarding y simuladores:** el slider de temperatura, los tokens y las tarjetas 50/50 deben ser operables con `Tab`/flechas y nunca producir scroll horizontal.
5. **Progreso guardado con IDs antiguos de lecciones `ag1-*`:** usuarios que tenían `ag1-4d` completado en `localStorage` no deben sufrir crashes en `getLesson` / `SkillTree` / `continueLessonId` tras renovar los IDs o títulos del currículo de IA.

---

## File Structure

- **Create:**
  - `src/components/welcome-flow.tsx` — Wizard interactivo de 3 pasos estilo Duolingo con Pybot animado (`¿Qué quieres aprender?` → `¿Cuál es tu nivel?` → `Tour rápido de 3 secciones`).
  - `src/components/ai-labs/next-token-sim.tsx` — Simulador animado de predicción de siguiente palabra con probabilidades.
  - `src/components/ai-labs/tokenizer-sim.tsx` — Tokenizador interactivo con piezas coloreadas y presupuesto en vivo.
  - `src/components/ai-labs/temperature-sim.tsx` — Slider interactivo de temperatura (`0.0`–`1.5`) que anima barras de probabilidad y respuesta.
  - `src/components/ai-labs/context-window-sim.tsx` — Simulador visual de ventana de contexto y por qué ocurren las alucinaciones.
  - `src/components/ai-labs/agent-loop-sim.tsx` — Simulador paso a paso del bucle de un agente con herramientas y confirmación humana.
  - `src/components/ai-labs/index.tsx` — Registro `aiLabForLesson(lessonId)` y vista unificada `<AiPlayground />` para `/playground` en ruta IA.
  - `src/content/ai-projects.ts` — 3 retos prácticos interactivos de IA (sin código Python) guardables en Portafolio.
  - `tests/welcome-and-tracks.ts` — Pruebas unitarias de `trackProfile`, aislamiento IA/Python y migración v8.
- **Modify:**
  - `src/lib/types.ts` — Añadir `welcomeCompleted?: boolean` y `experienceLevel?: "zero" | "some"` a `UserProgress`.
  - `src/lib/progress-store.ts` — Migración v7 → v8, acciones `completeWelcome(courseId, level)` y `setExperienceLevel`.
  - `src/lib/courses.ts` — Añadir `isAiCourse(courseId)` y `trackProfile(courseId)` (etiquetas, copy y visibilidad por ruta).
  - `src/app/page.tsx` — Renderizar `WelcomeFlow` para nuevos usuarios y resumen limpio 50/50 para usuarios recurrentes.
  - `src/components/top-bar.tsx` — Añadir selector rápido `IA ⇄ Python` y mantener header despejado en `/`.
  - `src/components/bottom-nav.tsx` — Adaptar etiquetas y destinos según `trackProfile(activeCourseId)` (en IA: `Taller IA` en lugar de `Laboratorio` de Python).
  - `src/components/skill-tree.tsx` — Adaptar textos, sugerencias y tarjetas al modo IA vs Python sin mezclar conceptos.
  - `src/app/playground/page.tsx` — Mostrar `<AiPlayground />` cuando la ruta activa es IA, y el Laboratorio Python cuando la ruta es Python.
  - `src/app/library/page.tsx` — Filtrar por ruta activa por defecto (en IA, mostrar solo fichas de IA con opción de ver todas).
  - `src/app/projects/page.tsx` — Mostrar retos prácticos de IA (`ai-projects.ts`) en ruta IA y encargos Python en rutas Python.
  - `src/app/practice/page.tsx` — En ruta IA, mostrar solo tipos relevantes a IA (sin botón "Código Python").
  - `scripts/generate_tracks.py`, `src/content/course-catalog.ts`, `src/lib/lesson-guides.ts`, `src/content/library-tracks.ts` — Nuevo currículo de IA desde cero (LLM → Prompts → Agentes), regenerando `src/content/agentes-curriculum.json`.
  - `src/lib/level-briefing.ts` y `src/components/lesson-player.tsx` — Reemplazar el briefing largo de texto en lecciones de IA por el simulador interactivo (`kind: "ai_sim"`) + `¡A practicar!`.
  - `tests/agentes-course.ts`, `tests/level-briefing.ts`, `tests/browser/compact-workspace.spec.ts` — Actualizar y ampliar tests E2E y unitarios.

---

### Task 1: Perfil de ruta 50/50 y estado de onboarding (v8)

**Files:**
- Modify: `src/lib/types.ts`
- Modify: `src/lib/courses.ts`
- Modify: `src/lib/progress-store.ts`
- Test: `tests/welcome-and-tracks.ts`

**Interfaces:**
- Produces:
  - `isAiCourse(courseId: CourseId | undefined | null): boolean` in `src/lib/courses.ts`
  - `trackProfile(courseId: CourseId | undefined | null): { mode: "ai" | "python"; label: string; labLabel: string; labHint: string; projectsLabel: string; preloadPyodide: boolean }` in `src/lib/courses.ts`
  - `completeWelcome: (courseId: CourseId, level: "zero" | "some") => void` in `useProgress` (`src/lib/progress-store.ts`)

- [ ] **Step 1: Write failing unit tests in `tests/welcome-and-tracks.ts`**
  Assert:
  - `isAiCourse("agentes-ia") === true`, `isAiCourse("python-ia") === false`, `isAiCourse("python-datos") === false`.
  - `trackProfile("agentes-ia")` returns `mode: "ai"`, `preloadPyodide: false`, and labels without the word `Python`.
  - `trackProfile("python-ia")` returns `mode: "python"`, `preloadPyodide: true`.
  - Migration v8 marks `welcomeCompleted: true` automatically for existing users who already have completed lessons, and `false` for brand-new state.
- [ ] **Step 2: Run test to verify it fails**
  Run: `node --import tsx tests/welcome-and-tracks.ts`
  Expected: FAIL (`isAiCourse` / `trackProfile` not exported).
- [ ] **Step 3: Implement `isAiCourse`, `trackProfile`, `UserProgress` fields, and Zustand persist v8 migration**
  Update `src/lib/types.ts`, `src/lib/courses.ts`, and `src/lib/progress-store.ts` (including graceful handling of any legacy `ag1-*` lesson IDs inside `continueLessonId`).
- [ ] **Step 4: Run test to verify it passes**
  Run: `node --import tsx tests/welcome-and-tracks.ts && npm test`
  Expected: PASS.
- [ ] **Step 5: Commit**
  `git commit -m "feat: add 50/50 track profile helpers and v8 welcome state"`

---

### Task 2: Onboarding interactivo estilo Duolingo en `/`

**Files:**
- Create: `src/components/welcome-flow.tsx`
- Modify: `src/app/page.tsx`
- Modify: `src/components/top-bar.tsx`
- Test: `tests/browser/compact-workspace.spec.ts`

**Interfaces:**
- Consumes: `useProgress().completeWelcome`, `trackProfile`, `<Pybot />`.
- Produces: `<WelcomeFlow />` rendered on `/` for first-time visitors (`!progress.welcomeCompleted`).

- [ ] **Step 1: Write failing Playwright test in `tests/browser/compact-workspace.spec.ts`**
  Test first-time flow at `390px` and `1440px`:
  - Visiting `/` shows Pybot greeting *"¿Qué te gustaría aprender primero?"* with two primary choices: **Inteligencia Artificial** and **Python**.
  - Selecting **Inteligencia Artificial** advances to step 2 (*"¿Cuánto sabes?"*), selecting *"Empiezo desde cero"* advances to step 3 (visual 3-card explanation of what each section does in AI mode, zero mention of Python), clicking **"¡Empezar mi primera clase!"** saves `welcomeCompleted: true`, sets `activeCourseId: "agentes-ia"`, and navigates straight into the first AI lesson or `/learn`.
  - Zero horizontal overflow at both viewports.
- [ ] **Step 2: Build `src/components/welcome-flow.tsx` and integrate into `src/app/page.tsx`**
  - Smooth Framer Motion `AnimatePresence` transitions (`transform`/`opacity` only, respects `useReducedMotion()`).
  - Top progress bar showing step 1 / 2 / 3 just like Duolingo.
  - Step 1: 2 big playful tactile cards (`50% IA sin código` / `50% Python`) + subtle button for `Análisis de datos`.
  - Step 2: 2 friendly options (`Empiezo desde cero` / `Ya conozco lo básico`).
  - Step 3: Interactive visual explanation of the app's sections customized to the chosen track + giant CTA **"¡Empezar mi primera clase!"**.
  - Returning users (`welcomeCompleted === true`) see a crisp 2-button hub (*Continuar tu ruta* + quick switch `IA ⇄ Python`).
- [ ] **Step 3: Add quick track switcher `IA ⇄ Python` in `src/components/top-bar.tsx`**
  Compact segmented pill on app pages so learners can switch tracks in 1 click at any time without digging through menus.
- [ ] **Step 4: Run build & Playwright verification**
  Run: `npm run check && npm run test:browser -- tests/browser/compact-workspace.spec.ts`
  Expected: PASS.
- [ ] **Step 5: Commit**
  `git commit -m "feat: add Duolingo-style first-time onboarding flow and 50/50 track switcher"`

---

### Task 3: Rediseño completo del currículo de IA (de cómo funciona un LLM a Agentes, sin 4D al inicio)

**Files:**
- Modify: `scripts/generate_tracks.py`
- Modify: `src/content/course-catalog.ts`
- Modify: `src/lib/lesson-guides.ts`
- Modify: `src/content/library-tracks.ts`
- Regenerate: `src/content/agentes-curriculum.json`
- Modify: `tests/agentes-course.ts`

**Interfaces:**
- Produces:
  - Updated `agentes-curriculum.json` with 3 units (`ag1`: *¿Cómo funciona una IA por dentro?*, `ag2`: *Prompts que sí funcionan*, `ag3`: *Agentes de IA: cuando la IA actúa*), 5 progressive lessons per unit, 100 % free of Python jargon and starting with intuitive LLM concepts instead of "Anthropic's 4Ds".
  - Lesson IDs mapped cleanly to interactive simulators: `ag1-llm`, `ag1-tokens`, `ag1-temperatura`, `ag1-contexto`, `ag1-criterio`, `ag2-rol`, `ag2-ejemplos`, `ag2-evidencia`, `ag3-bucle`, `ag3-permisos`.

- [ ] **Step 1: Update `tests/agentes-course.ts` with assertions for the new beginner-friendly AI curriculum**
  Assert:
  - Unit 1 opens with `["ag1-llm", "ag1-tokens", "ag1-temperatura", "ag1-contexto", "ag1-criterio"]`.
  - Zero occurrences of Python syntax/keywords (`PYTHON_TEXT`) and zero jargon `"4D"` in Unit 1 title/first lesson.
  - All 3 units pass structural audit and skip-exam generation.
- [ ] **Step 2: Rewrite `agentes_course()` in `scripts/generate_tracks.py`, update `course-catalog.ts`, `lesson-guides.ts`, and `library-tracks.ts`**
  Make every exercise concrete, everyday, visual, and immediately understandable by someone who has only ever used a chat or never used AI before.
- [ ] **Step 3: Regenerate and audit**
  Run: `npm run curriculum && npm run audit:curriculum && node --import tsx tests/agentes-course.ts && node --import tsx tests/lesson-guides.ts && node --import tsx tests/skip-exam.ts`
  Expected: PASS with 0 errors and deterministic JSON output.
- [ ] **Step 4: Commit**
  `git commit -m "feat: redesign AI track curriculum from LLM intuition to prompts and agents"`

---

### Task 4: Simuladores interactivos animados de IA + Briefing visual en lecciones

**Files:**
- Create: `src/components/ai-labs/next-token-sim.tsx`
- Create: `src/components/ai-labs/tokenizer-sim.tsx`
- Create: `src/components/ai-labs/temperature-sim.tsx`
- Create: `src/components/ai-labs/context-window-sim.tsx`
- Create: `src/components/ai-labs/agent-loop-sim.tsx`
- Create: `src/components/ai-labs/index.tsx`
- Modify: `src/lib/level-briefing.ts`
- Modify: `src/components/lesson-player.tsx`
- Test: `tests/level-briefing.ts`, `tests/browser/pybot.spec.ts`

**Interfaces:**
- Produces:
  - `aiLabForLesson(lessonId: string): AiLabId | null`
  - `<AiLabScene id={AiLabId} />` — renders the matching interactive animated widget.
  - `<AiPlayground />` — tabbed interactive AI sandbox containing all 5 simulators (used by `/playground` in AI mode).
  - `BriefSlide["kind"]` extended with `"ai_sim"` so AI lessons open with a concise **2-step visual flow** (Interactive Simulator → Practice) instead of 7 text-heavy Python-style slides.

- [ ] **Step 1: Update `tests/level-briefing.ts` to assert concise interactive AI briefings (`kind: "ai_sim"`) while preserving Python briefings**
- [ ] **Step 2: Implement the 5 animated simulators under `src/components/ai-labs/`**
  - `NextTokenSim`: animated probability bars + click-to-generate next word step-by-step.
  - `TokenizerSim`: live colored token chips + interactive input + token budget meter.
  - `TemperatureSim`: accessible range slider (`0.0`–`1.5`) smoothly reshaping bar widths and output text.
  - `ContextWindowSim`: animated chat stream showing oldest messages fading out when window fills up + hallucination cue.
  - `AgentLoopSim`: interactive step-by-step animation (*Pensar → Herramienta → Resultado → Respuesta*) with safety confirmation toggle.
  - Respect `useReducedMotion()` in every simulator.
- [ ] **Step 3: Wire `ai_sim` into `src/lib/level-briefing.ts` and `src/components/lesson-player.tsx`**
  Also guard `preloadPython()` in `LessonPlayer` so Pyodide is never loaded during AI lessons.
- [ ] **Step 4: Run tests**
  Run: `npm run check`
  Expected: PASS.
- [ ] **Step 5: Commit**
  `git commit -m "feat: add interactive animated LLM simulators for AI lessons and AI playground"`

---

### Task 5: Aislamiento total de vistas en ruta IA (Navegación, Taller, Librería, Práctica, Proyectos) + E2E

**Files:**
- Create: `src/content/ai-projects.ts`
- Modify: `src/components/bottom-nav.tsx`
- Modify: `src/app/playground/page.tsx`
- Modify: `src/app/library/page.tsx`
- Modify: `src/app/projects/page.tsx`
- Modify: `src/app/practice/page.tsx`
- Modify: `src/components/skill-tree.tsx`
- Modify: `tests/browser/compact-workspace.spec.ts`

**Interfaces:**
- Consumes: `isAiCourse`, `trackProfile`, `<AiPlayground />`, `AI_PROJECTS`.

- [ ] **Step 1: Create `src/content/ai-projects.ts`**
  3 hands-on AI mini-projects (no Python): *Detector de alucinaciones*, *Constructor de prompt de soporte*, *Diseñador de flujo de agente seguro*, saveable to user portfolio.
- [ ] **Step 2: Make `BottomNav`, `PlaygroundPage`, `LibraryPage`, `ProjectsPage`, `PracticePage`, and `SkillTree` track-aware**
  - When `isAiCourse(activeCourseId)` is true:
    - `BottomNav` shows `"Taller IA"` instead of `"Laboratorio"` (or keeps clean icon/label adapted to AI).
    - `/playground` renders `<AiPlayground />` (no `script.py`, no Pyodide).
    - `/library` shows AI guides first and hides Python sections behind an optional toggle *"Ver también apuntes de Python"*.
    - `/projects` shows `AI_PROJECTS` instead of the 16 Python office briefs.
    - `/practice` hides `"Código"` (Python) filter and defaults to AI exercises.
    - `SkillTree` shows clean AI visual progress without Python mentions.
- [ ] **Step 3: Add Playwright E2E test verifying zero Python leakage across all tabs in AI track**
  Switch to AI track, visit `/learn`, `/practice`, `/projects`, `/library`, `/playground`, assert visible text contains no `script.py` / `NumPy` / `Pandas`, verify interactive `NextTokenSim` & `TemperatureSim` work, and assert zero horizontal overflow at `390px` and `1440px`.
- [ ] **Step 4: Run full verification suite**
  Run: `npm run curriculum && git diff --exit-code -- src/content/curriculum.json src/content/datos-curriculum.json src/content/agentes-curriculum.json && npm run check && npm run test:jobs && npm run test:browser`
  Expected: ALL PASS.
- [ ] **Step 5: Commit & Push to `main` (auto-deploys to Vercel)**
  `git push origin main`
