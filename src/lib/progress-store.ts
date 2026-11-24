"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { CourseId, JobProjectProgress, LeagueId, LessonResult, PortfolioItem, UniversityTrack, UserProgress } from "./types";
import { getJobProject, hintsFor, looksIncomplete, projectPayout } from "./job-projects";
import { trimImage, trimStdout, upsertJobPortfolio } from "./portfolio";
import {
  applyDailyStreak,
  applyWeeklyXp,
  HEART_REFILL_COST,
  HEART_SALARY_COST,
  FREEZE_SALARY_COST,
  STREAK_FREEZE_COST,
  MAX_HEARTS,
  regenerateHearts,
  todayKey,
  weekId,
} from "./gamification";
import { DEFAULT_COURSE_ID, getCourseIdForUnit, getUnit, getUnitByLessonId, PYTHON_IA_UNITS, UNITS, unitsForCourse } from "./curriculum";
import { normalizeCourseId, unitAccess, unitIsIncluded } from "./courses";
import { SKIP_EXAM_PASS, skipExamPassed } from "./skip-exam";
import { FULL_UNLOCK_CODE, hasFullUnlock, lookupCode } from "./redeem-codes";
import { DEFAULT_PALETTE, type PaletteId } from "./palettes";
import { DEFAULT_LMSTUDIO_BASE } from "./ai-providers";

const AI_SESSION_KEY = "pyquest-ai-session-key";

function readSessionAiKey(): string {
  if (typeof window === "undefined") return "";
  try {
    return window.sessionStorage.getItem(AI_SESSION_KEY) ?? "";
  } catch {
    return "";
  }
}

function writeSessionAiKey(value: string) {
  if (typeof window === "undefined") return;
  try {
    if (value.trim()) window.sessionStorage.setItem(AI_SESSION_KEY, value);
    else window.sessionStorage.removeItem(AI_SESSION_KEY);
  } catch {
    /* ignore storage failures */
  }
}

const defaultProgress = (): UserProgress => ({
  displayName: "Explorador",
  onboarded: true,
  placementDone: true,
  placementScore: null,
  startingUnitId: "u1",
  xp: 0,
  gems: 0,
  hearts: MAX_HEARTS,
  heartsUpdatedAt: Date.now(),
  streak: 0,
  lastPracticeDate: null,
  streakFreezes: 1,
  freezeUsedToday: false,
  weeklyXp: 0,
  weekId: weekId(),
  league: "bronze",
  completedLessons: {},
  units: {},
  badges: [],
  legendaryHighScore: 0,
  theme: "system",
  palette: DEFAULT_PALETTE,
  soundEnabled: true,
  voiceURI: null,
  redeemedCodes: [],
  unlockAll: false,
  jobUsd: 0,
  jobProjects: {},
  portfolio: [],
  activeCourseId: DEFAULT_COURSE_ID,
  welcomeCompleted: false,
  experienceLevel: "zero",
  aiProjectsCompleted: [],
  ownedCourseIds: [],
  schoolInterestAt: null,
  aiProvider: "openai",
  aiApiKey: "",
  aiBaseUrl: DEFAULT_LMSTUDIO_BASE,
  aiModel: "",
});

function emptyJobProgress(): JobProjectProgress {
  return { completed: false, hintsUsed: 0, paidUsd: 0, failCount: 0 };
}

function markUnitsKnown(progress: UserProgress, units: { id: string; lessons: { id: string; exercises: unknown[] }[] }[], nowIso: string) {
  for (const unit of units) {
    progress.units[unit.id] = {
      strength: 0.7,
      lastPracticedAt: nowIso,
      completedLessonIds: unit.lessons.map((lesson) => lesson.id),
    };
    for (const lesson of unit.lessons) {
      if (progress.completedLessons[lesson.id]) continue;
      progress.completedLessons[lesson.id] = {
        lessonId: lesson.id,
        completedAt: nowIso,
        correct: lesson.exercises.length,
        total: lesson.exercises.length,
        xp: 0,
        perfect: false,
      };
    }
  }
}

type ProgressState = UserProgress & {
  hydrated: boolean;
  setHydrated: () => void;
  refresh: () => void;
  setName: (name: string) => void;
  completeOnboarding: () => void;
  setTheme: (theme: UserProgress["theme"]) => void;
  setPalette: (palette: PaletteId) => void;
  loseHeart: () => boolean;
  refillHearts: () => boolean;
  buyHeartWithSalary: () => boolean;
  buyFreeze: () => boolean;
  buyFreezeWithSalary: () => boolean;
  completeLesson: (result: LessonResult) => string[];
  applyPlacement: (score: number, total: number) => string;
  applySkipExam: (unitId: string, score: number, total: number) => { passed: boolean; unitId: string; score: number; needed: number };
  unlockPracticeHearts: () => void;
  addLegendaryScore: (xp: number) => void;
  setSound: (on: boolean) => void;
  setVoice: (voiceURI: string | null) => void;
  setAi: (patch: Partial<Pick<UserProgress, "aiProvider" | "aiApiKey" | "aiBaseUrl" | "aiModel">>) => void;
  restoreHeart: () => void;
  boostUnit: (unitId: string) => void;
  resetProgress: () => void;
  resetEverything: () => void;
  redeemCode: (raw: string) => { ok: boolean; message: string; openMap?: boolean };
  saveJobDraft: (projectId: string, code: string) => void;
  saveLabDraft: (code: string) => void;
  useJobHint: (projectId: string) => {
    ok: boolean;
    hint: string | null;
    charged: number;
    reason: "job" | "wallet" | "free" | "money" | "empty" | "missing";
  };
  completeJobProject: (
    projectId: string,
    artifact?: { code: string; stdout?: string; image?: string }
  ) => { ok: boolean; paid: number };
  recordJobFail: (projectId: string) => number;
  resetJobProject: (projectId: string) => void;
  addLabPortfolio: (item: { title: string; description: string; code: string; stdout?: string; image?: string }) => boolean;
  removePortfolioItem: (id: string) => void;
  setActiveCourse: (courseId: CourseId) => void;
  completeWelcome: (courseId: CourseId, level?: "zero" | "some") => void;
  setUniversity: (name: string, track: UniversityTrack) => void;
  resetWelcome: () => void;
  completeAiProject: (projectId: string, title: string, description: string, artifactText: string) => boolean;
  unlockCourse: (courseId: CourseId) => boolean;
  registerSchoolInterest: () => void;
};

function awardBadges(p: UserProgress): string[] {
  const newly: string[] = [];
  const has = new Set(p.badges);
  const earn = (id: string) => {
    if (!has.has(id)) {
      has.add(id);
      newly.push(id);
    }
  };

  if (p.placementDone) earn("first-steps");
  if (p.streak >= 3) earn("streak-3");
  if (p.streak >= 7) earn("streak-7");
  if (p.streak >= 30) earn("streak-30");
  if (p.xp >= 500) earn("xp-500");
  if (p.xp >= 2000) earn("xp-2000");
  if (Object.values(p.completedLessons).some((l) => l.perfect)) earn("perfect-lesson");

  const completedUnits = UNITS.filter((u) => {
    const prog = p.units[u.id];
    if (!prog) return false;
    return u.lessons.every((l) => prog.completedLessonIds.includes(l.id));
  }).map((u) => u.id);

  if (completedUnits.includes("u1")) earn("hello-python");
  if (completedUnits.includes("u14")) earn("numpy-ninja");
  if (completedUnits.includes("u19")) earn("viz-storyteller");
  if (completedUnits.includes("u23")) earn("pandas-master");
  if (completedUnits.includes("u28")) earn("stats-sage");
  if (completedUnits.includes("u32")) earn("ml-tamer");
  if (completedUnits.includes("u39")) earn("neural-spark");

  p.badges = Array.from(has);
  return newly;
}

export const useProgress = create<ProgressState>()(
  persist(
    (set, get) => ({
      ...defaultProgress(),
      hydrated: false,
      setHydrated: () => set({ hydrated: true }),
      refresh: () => set(regenerateHearts(get())),
      setName: (displayName) => set({ displayName }),
      completeOnboarding: () => set({ onboarded: true, placementDone: true }),
      setTheme: (theme) => set({ theme }),
      setPalette: (palette) => set({ palette }),
      loseHeart: () => {
        const current = regenerateHearts(get());
        if (current.hearts <= 0) {
          set(current);
          return false;
        }
        set({
          ...current,
          hearts: current.hearts - 1,
          heartsUpdatedAt: Date.now(),
        });
        return true;
      },
      refillHearts: () => {
        const p = get();
        if (p.hearts >= MAX_HEARTS) return false;
        if (p.gems < HEART_REFILL_COST) return false;
        set({ gems: p.gems - HEART_REFILL_COST, hearts: MAX_HEARTS, heartsUpdatedAt: Date.now() });
        return true;
      },
      buyHeartWithSalary: () => {
        const p = regenerateHearts(get());
        if (p.hearts >= MAX_HEARTS) return false;
        if ((p.jobUsd ?? 0) < HEART_SALARY_COST) return false;
        set({
          ...p,
          jobUsd: (p.jobUsd ?? 0) - HEART_SALARY_COST,
          hearts: p.hearts + 1,
          heartsUpdatedAt: Date.now(),
        });
        return true;
      },
      buyFreeze: () => {
        const p = get();
        if (p.gems < STREAK_FREEZE_COST) return false;
        set({ gems: p.gems - STREAK_FREEZE_COST, streakFreezes: p.streakFreezes + 1 });
        return true;
      },
      buyFreezeWithSalary: () => {
        const p = get();
        if ((p.jobUsd ?? 0) < FREEZE_SALARY_COST) return false;
        set({
          jobUsd: (p.jobUsd ?? 0) - FREEZE_SALARY_COST,
          streakFreezes: p.streakFreezes + 1,
        });
        return true;
      },
      completeLesson: (result) => {
        let p: UserProgress = regenerateHearts(get());
        p = applyDailyStreak(p);
        p = applyWeeklyXp(p, result.xp);
        const prev = p.completedLessons[result.lessonId];
        const firstTime = !prev;
        const xpGain = firstTime ? result.xp : Math.round(result.xp * 0.25);
        const gemGain = firstTime ? (result.perfect ? 8 : 4) : 1;
        p = {
          ...p,
          xp: p.xp + xpGain,
          gems: p.gems + gemGain,
          completedLessons: { ...p.completedLessons, [result.lessonId]: result },
        };
        const unit = getUnitByLessonId(result.lessonId);
        if (unit) {
          const current = p.units[unit.id] ?? {
            strength: 0.4,
            lastPracticedAt: null,
            completedLessonIds: [],
          };
          const completedLessonIds = Array.from(
            new Set([...current.completedLessonIds, result.lessonId])
          );
          p = {
            ...p,
            units: {
              ...p.units,
              [unit.id]: {
                strength: Math.min(1, 0.55 + completedLessonIds.length * 0.2),
                lastPracticedAt: new Date().toISOString(),
                completedLessonIds,
              },
            },
          };
        }
        const newly = awardBadges(p);
        set(p);
        return newly;
      },
      applyPlacement: (score, total) => {
        const ratio = total ? score / total : 0;
        let startingUnitId = "u1";
        if (ratio >= 0.85) startingUnitId = "u23";
        else if (ratio >= 0.7) startingUnitId = "u14";
        else if (ratio >= 0.5) startingUnitId = "u8";
        else if (ratio >= 0.3) startingUnitId = "u4";
        const nowIso = new Date().toISOString();
        const owned = new Set(get().ownedCourseIds ?? []);
        owned.add("python-ia");
        const p: UserProgress = {
          ...get(),
          placementDone: true,
          placementScore: score,
          startingUnitId,
          onboarded: true,
          activeCourseId: "python-ia",
          ownedCourseIds: [...owned],
          completedLessons: { ...get().completedLessons },
          units: { ...get().units },
        };
        const unitIndex = PYTHON_IA_UNITS.find((u) => u.id === startingUnitId)?.index ?? 1;
        markUnitsKnown(p, PYTHON_IA_UNITS.filter((u) => u.index < unitIndex), nowIso);
        awardBadges(p);
        set(p);
        return startingUnitId;
      },
      applySkipExam: (unitId, score, total) => {
        const needed = SKIP_EXAM_PASS;
        const target = getUnit(unitId);
        const result = { passed: false, unitId, score, needed };
        const courseId = getCourseIdForUnit(unitId);
        const units = courseId ? unitsForCourse(courseId) : [];
        const index = units.findIndex((unit) => unit.id === unitId);
        if (!target || !courseId || index <= 0 || !skipExamPassed(score, total)) return result;
        if (!unitIsIncluded(courseId, index, get())) return result;
        const nowIso = new Date().toISOString();
        const p: UserProgress = {
          ...get(),
          xp: get().xp + 50,
          gems: get().gems + 4,
          completedLessons: { ...get().completedLessons },
          units: { ...get().units },
        };
        markUnitsKnown(p, units.filter((unit) => unit.index < target.index), nowIso);
        if (courseId === "python-ia") {
          const currentStart = PYTHON_IA_UNITS.find((unit) => unit.id === p.startingUnitId)?.index ?? 1;
          if (target.index > currentStart) p.startingUnitId = unitId;
        }
        awardBadges(p);
        set(p);
        return { ...result, passed: true };
      },
      unlockPracticeHearts: () => {},
      addLegendaryScore: (xp) => {
        let p: UserProgress = regenerateHearts(get());
        p = applyDailyStreak(p);
        p = applyWeeklyXp(p, xp);
        p = {
          ...p,
          xp: p.xp + xp,
          gems: p.gems + 2,
          legendaryHighScore: Math.max(p.legendaryHighScore, xp),
        };
        awardBadges(p);
        set(p);
      },
      setSound: (on) => set({ soundEnabled: on }),
      setVoice: (voiceURI) => set({ voiceURI }),
      setAi: (patch) => {
        const nextKey = patch.aiApiKey ?? get().aiApiKey ?? "";
        if (patch.aiApiKey !== undefined) writeSessionAiKey(nextKey);
        set({
          aiProvider: patch.aiProvider ?? get().aiProvider ?? "openai",
          aiApiKey: nextKey,
          aiBaseUrl: patch.aiBaseUrl ?? get().aiBaseUrl ?? DEFAULT_LMSTUDIO_BASE,
          aiModel: patch.aiModel ?? get().aiModel ?? "",
        });
      },
      restoreHeart: () => {
        const current = regenerateHearts(get());
        const hearts =
          current.hearts >= MAX_HEARTS ? current.hearts : Math.min(MAX_HEARTS, current.hearts + 1);
        set({
          ...current,
          hearts,
          heartsUpdatedAt: Date.now(),
        });
      },
      redeemCode: (raw) => {
        const { code, def } = lookupCode(raw);
        if (!code) return { ok: false, message: "Escribe un código." };
        const current = regenerateHearts(get());
        if (!def) return { ok: false, message: "Ese código no existe." };
        if (def.kind === "unlockAll") {
          const last = unitsForCourse(current.activeCourseId ?? DEFAULT_COURSE_ID).at(-1);
          const codes = current.redeemedCodes ?? [];
          set({
            unlockAll: true,
            startingUnitId: last?.id ?? current.startingUnitId,
            ownedCourseIds: ["python-ia", "python-datos", "agentes-ia"],
            redeemedCodes: codes.includes(code) ? codes : [...codes, code],
          });
          return {
            ok: true,
            openMap: true,
            message: codes.includes(code)
              ? "El mapa ya estaba abierto. Te llevo a todas las unidades."
              : `Código ${code}: ${def.label}.`,
          };
        }
        if (def.kind === "course") {
          const codes = current.redeemedCodes ?? [];
          const owned = new Set(current.ownedCourseIds ?? []);
          owned.add(def.courseId);
          set({
            ownedCourseIds: [...owned],
            activeCourseId: def.courseId,
            redeemedCodes: codes.includes(code) ? codes : [...codes, code],
          });
          return {
            ok: true,
            openMap: true,
            message: codes.includes(code)
              ? `${def.label}. Te llevo al mapa.`
              : `Código ${code}: ${def.label}.`,
          };
        }
        if ((current.redeemedCodes ?? []).includes(code)) {
          return { ok: false, message: "Ese código ya lo canjeaste en este dispositivo." };
        }
        set({
          hearts: def.hearts,
          heartsUpdatedAt: Date.now(),
          redeemedCodes: [...(current.redeemedCodes ?? []), code],
        });
        return { ok: true, message: `Código ${code}: tienes ${def.label}.` };
      },
      boostUnit: (unitId) => {
        const p = get();
        const current = p.units[unitId] ?? {
          strength: 0.4,
          lastPracticedAt: null,
          completedLessonIds: [],
        };
        set({
          units: {
            ...p.units,
            [unitId]: {
              ...current,
              strength: 1,
              lastPracticedAt: new Date().toISOString(),
            },
          },
        });
      },
      resetProgress: () => {
        writeSessionAiKey("");
        const name = get().displayName;
        const palette = get().palette;
        const theme = get().theme;
        const soundEnabled = get().soundEnabled;
        set({
          ...defaultProgress(),
          displayName: name,
          palette,
          theme,
          soundEnabled,
          hydrated: true,
        });
      },
      resetEverything: () => {
        writeSessionAiKey("");
        try {
          if (typeof window !== "undefined") {
            window.localStorage.removeItem("pyquest-progress-v1");
          }
        } catch {
          // Ignore storage restrictions in private browsing.
        }
        set({
          ...defaultProgress(),
          hydrated: true,
        });
      },
      saveJobDraft: (projectId, code) => {
        const current = get().jobProjects ?? {};
        const prev = current[projectId] ?? emptyJobProgress();
        set({
          jobProjects: {
            ...current,
            [projectId]: { ...prev, draftCode: code, introSeen: true },
          },
        });
      },
      saveLabDraft: (labDraft) => set({ labDraft }),
      useJobHint: (projectId) => {
        const project = getJobProject(projectId);
        if (!project) return { ok: false, hint: null, charged: 0, reason: "missing" };
        const hints = hintsFor(project);
        const current = get().jobProjects ?? {};
        const prev = current[projectId] ?? emptyJobProgress();
        if (prev.hintsUsed >= hints.length) {
          return { ok: false, hint: hints[hints.length - 1] ?? null, charged: 0, reason: "empty" };
        }
        const wallet = get().jobUsd ?? 0;
        const fromJob = projectPayout(project, prev.hintsUsed, prev.walletHints ?? 0);
        const cost = project.hintCostUsd;
        const payFrom: "job" | "wallet" | "free" | null = prev.completed
          ? "free"
          : fromJob >= cost
            ? "job"
            : wallet >= cost
              ? "wallet"
              : null;
        if (!payFrom) return { ok: false, hint: null, charged: 0, reason: "money" };
        const hint = hints[prev.hintsUsed] ?? null;
        const charged = payFrom === "free" ? 0 : cost;
        set({
          jobUsd: payFrom === "wallet" ? wallet - cost : wallet,
          jobProjects: {
            ...current,
            [projectId]: {
              ...prev,
              hintsUsed: prev.hintsUsed + 1,
              walletHints: (prev.walletHints ?? 0) + (payFrom === "wallet" ? 1 : 0),
              introSeen: true,
            },
          },
        });
        return { ok: true, hint, charged, reason: payFrom };
      },
      completeJobProject: (projectId, artifact) => {
        const project = getJobProject(projectId);
        if (!project) return { ok: false, paid: 0 };
        const current = get().jobProjects ?? {};
        const prev = current[projectId] ?? emptyJobProgress();
        const paid = prev.completed ? prev.paidUsd : projectPayout(project, prev.hintsUsed, prev.walletHints ?? 0);
        const code = artifact?.code || prev.draftCode || project.starterCode;
        if (!prev.completed && looksIncomplete(code, project.starterCode)) {
          return { ok: false, paid: 0 };
        }
        const entry: PortfolioItem = {
          id: `job-${project.id}`,
          source: "job",
          title: project.title,
          description: project.summary,
          code,
          stdout: trimStdout(artifact?.stdout),
          image: trimImage(artifact?.image),
          company: project.company,
          jobId: project.id,
          createdAt: Date.now(),
        };
        const portfolio = upsertJobPortfolio(get().portfolio ?? [], entry);
        if (prev.completed) {
          set({ portfolio });
          return { ok: true, paid: prev.paidUsd };
        }
        set({
          jobUsd: (get().jobUsd ?? 0) + paid,
          xp: get().xp + 40,
          jobProjects: {
            ...current,
            [projectId]: {
              ...prev,
              completed: true,
              paidUsd: paid,
              draftCode: code,
              introSeen: true,
              failCount: 0,
            },
          },
          portfolio,
        });
        return { ok: true, paid };
      },
      addLabPortfolio: ({ title, description, code, stdout, image }) => {
        const name = title.trim();
        const body = code.trim();
        if (!name || !body) return false;
        const item: PortfolioItem = {
          id: `lab-${Date.now()}`,
          source: "lab",
          title: name,
          description: description.trim() || "Pieza del laboratorio",
          code: body,
          stdout: trimStdout(stdout),
          image: trimImage(image),
          createdAt: Date.now(),
        };
        set({ portfolio: [item, ...(get().portfolio ?? [])] });
        return true;
      },
      removePortfolioItem: (id) => {
        set({ portfolio: (get().portfolio ?? []).filter((i) => i.id !== id) });
      },
      setActiveCourse: (courseId) => set({ activeCourseId: normalizeCourseId(courseId) }),
      completeWelcome: (courseId, level = "zero") =>
        set({
          activeCourseId: normalizeCourseId(courseId),
          welcomeCompleted: true,
          experienceLevel: level,
          onboarded: true,
          placementDone: true,
        }),
      setUniversity: (name, track) =>
        set({
          activeCourseId: "universidad",
          universityName: name.trim() || "Mi Universidad",
          universityTrack: track,
          welcomeCompleted: true,
          onboarded: true,
          placementDone: true,
        }),
      resetWelcome: () => set({ welcomeCompleted: false }),
      completeAiProject: (projectId, title, description, artifactText) => {
        const body = artifactText.trim();
        if (!body) return false;
        const done = new Set(get().aiProjectsCompleted ?? []);
        const isNew = !done.has(projectId);
        done.add(projectId);
        const entry: PortfolioItem = {
          id: `ai-${projectId}`,
          source: "lab",
          title,
          description,
          code: body,
          createdAt: Date.now(),
        };
        const rest = (get().portfolio ?? []).filter((item) => item.id !== entry.id);
        set({
          aiProjectsCompleted: [...done],
          portfolio: [entry, ...rest],
          xp: isNew ? get().xp + 30 : get().xp,
          gems: isNew ? get().gems + 5 : get().gems,
        });
        return true;
      },
      unlockCourse: (courseId) => {
        const id = normalizeCourseId(courseId);
        const owned = new Set(get().ownedCourseIds ?? []);
        if (owned.has(id) && !hasFullUnlock(get())) {
          set({ activeCourseId: id });
          return false;
        }
        owned.add(id);
        set({ ownedCourseIds: [...owned], activeCourseId: id });
        return true;
      },
      registerSchoolInterest: () => set({ schoolInterestAt: Date.now() }),
      recordJobFail: (projectId) => {
        const current = get().jobProjects ?? {};
        const prev = current[projectId] ?? emptyJobProgress();
        const failCount = (prev.failCount ?? 0) + 1;
        set({
          jobProjects: {
            ...current,
            [projectId]: { ...prev, failCount, introSeen: true },
          },
        });
        return failCount;
      },
      resetJobProject: (projectId) => {
        const current = get().jobProjects ?? {};
        if (!(projectId in current)) return;
        // Retrying clears warnings, not a previous payment or purchased hints.
        set({ jobProjects: { ...current, [projectId]: { ...current[projectId], failCount: 0 } } });
      },
    }),
    {
      name: "pyquest-progress-v1",
      partialize: (state) => {
        const skip = new Set([
          "hydrated",
          "setHydrated",
          "refresh",
          "setName",
          "completeOnboarding",
          "setTheme",
          "setPalette",
          "loseHeart",
          "refillHearts",
          "buyHeartWithSalary",
          "buyFreeze",
          "buyFreezeWithSalary",
          "completeLesson",
          "applyPlacement",
          "applySkipExam",
          "unlockPracticeHearts",
          "addLegendaryScore",
          "setSound",
          "setVoice",
          "setAi",
          "aiApiKey",
          "restoreHeart",
          "boostUnit",
          "resetProgress",
          "resetEverything",
          "redeemCode",
          "saveJobDraft",
          "saveLabDraft",
          "useJobHint",
          "completeJobProject",
          "recordJobFail",
          "resetJobProject",
          "addLabPortfolio",
          "removePortfolioItem",
          "setActiveCourse",
          "completeWelcome",
          "setUniversity",
          "resetWelcome",
          "completeAiProject",
          "unlockCourse",
          "registerSchoolInterest",
        ]);
        return Object.fromEntries(
          Object.entries(state).filter(([key]) => !skip.has(key))
        ) as UserProgress;
      },
      version: 8,
      migrate: (persisted, version) => {
        const p = (persisted ?? {}) as UserProgress;
        const hadProgress =
          Object.keys(p.completedLessons ?? {}).length > 0 || Object.keys(p.units ?? {}).length > 0;
        const base: UserProgress = {
          ...p,
          palette: p.palette ?? (p.theme === "dark" ? "night" : DEFAULT_PALETTE),
          jobUsd: p.jobUsd ?? 0,
          jobProjects: p.jobProjects ?? {},
          portfolio: p.portfolio ?? [],
          unlockAll: Boolean(p.unlockAll) || (p.redeemedCodes ?? []).includes(FULL_UNLOCK_CODE),
          redeemedCodes: p.redeemedCodes ?? [],
          activeCourseId: normalizeCourseId(p.activeCourseId),
          welcomeCompleted: typeof p.welcomeCompleted === "boolean" ? p.welcomeCompleted : hadProgress,
          experienceLevel: p.experienceLevel === "some" ? "some" : "zero",
          aiProjectsCompleted: Array.isArray(p.aiProjectsCompleted) ? p.aiProjectsCompleted : [],
          ownedCourseIds:
            p.ownedCourseIds ??
            (hadProgress || Boolean(p.unlockAll) ? [DEFAULT_COURSE_ID] : []),
          schoolInterestAt: p.schoolInterestAt ?? null,
          aiProvider: p.aiProvider ?? "openai",
          aiApiKey: p.aiApiKey ?? "",
          aiBaseUrl: p.aiBaseUrl ?? DEFAULT_LMSTUDIO_BASE,
          aiModel: p.aiModel ?? "",
        };
        if (version < 2) {
          return { ...base, onboarded: true, placementDone: true };
        }
        return base;
      },
      onRehydrateStorage: () => (state) => {
        if (state && !Array.isArray(state.redeemedCodes)) state.redeemedCodes = [];
        if (state && !state.palette) state.palette = DEFAULT_PALETTE;
        if (state && typeof state.jobUsd !== "number") state.jobUsd = 0;
        if (state && (!state.jobProjects || typeof state.jobProjects !== "object")) {
          state.jobProjects = {};
        }
        if (state && !Array.isArray(state.portfolio)) state.portfolio = [];
        if (state && (state.unlockAll || (state.redeemedCodes ?? []).includes(FULL_UNLOCK_CODE))) {
          state.unlockAll = true;
          const last = PYTHON_IA_UNITS[PYTHON_IA_UNITS.length - 1];
          if (last) state.startingUnitId = last.id;
        } else         if (state && typeof state.unlockAll !== "boolean") {
          state.unlockAll = false;
        }
        if (state) {
          state.activeCourseId = normalizeCourseId(state.activeCourseId);
          if (!Array.isArray(state.ownedCourseIds)) {
            const hadProgress =
              Object.keys(state.completedLessons ?? {}).length > 0 ||
              Object.keys(state.units ?? {}).length > 0;
            state.ownedCourseIds = hadProgress || state.unlockAll ? [DEFAULT_COURSE_ID] : [];
          }
        }
        if (state) {
          if (!state.aiProvider) state.aiProvider = "openai";
          const sessionKey = readSessionAiKey();
          state.aiApiKey = sessionKey || (typeof state.aiApiKey === "string" ? state.aiApiKey : "");
          if (state.aiApiKey && !sessionKey) writeSessionAiKey(state.aiApiKey);
          if (typeof state.aiBaseUrl !== "string") state.aiBaseUrl = DEFAULT_LMSTUDIO_BASE;
          if (typeof state.aiModel !== "string") state.aiModel = "";
          state.onboarded = true;
          state.placementDone = true;
          const have = new Set((state.portfolio ?? []).filter((i) => i.jobId).map((i) => i.jobId));
          for (const [id, job] of Object.entries(state.jobProjects ?? {})) {
            if (!job.completed || have.has(id)) continue;
            const project = getJobProject(id);
            if (!project) continue;
            state.portfolio = [
              {
                id: `job-${id}`,
                source: "job",
                title: project.title,
                description: project.summary,
                code: job.draftCode || project.starterCode,
                company: project.company,
                jobId: id,
                createdAt: Date.now(),
              },
              ...(state.portfolio ?? []),
            ];
          }
        }
        state?.setHydrated();
        state?.refresh();
      },
    }
  )
);

export function continueLessonId(progress: UserProgress): string | null {
  const courseUnits = unitsForCourse(normalizeCourseId(progress.activeCourseId));
  let startIdx = 0;
  for (let i = courseUnits.length - 1; i >= 0; i--) {
    const done = progress.units[courseUnits[i].id]?.completedLessonIds ?? [];
    if (done.length > 0) {
      startIdx = i;
      break;
    }
  }
  for (let i = startIdx; i < courseUnits.length; i++) {
    const unit = courseUnits[i];
    if (!isUnitUnlocked(unit.id, progress)) continue;
    const done = progress.units[unit.id]?.completedLessonIds ?? [];
    const next = unit.lessons.find((l) => !done.includes(l.id));
    if (next) return next.id;
  }
  return null;
}

export function continueUnitId(progress: UserProgress): string | null {
  const lessonId = continueLessonId(progress);
  if (!lessonId) return null;
  return getUnitByLessonId(lessonId)?.id ?? null;
}

export function isUnitUnlocked(unitId: string, progress: UserProgress): boolean {
  return unitAccess(unitId, progress) === "open";
}

export function nextHeartLabel(ms: number) {
  const m = Math.ceil(ms / 60000);
  return m <= 1 ? "1 min" : `${m} min`;
}

export function mockLeague(weeklyXp: number, name: string, league: LeagueId) {
  const bots = [
    { name: "Luna", xp: 42 },
    { name: "Mateo", xp: 110 },
    { name: "Sofía", xp: 175 },
    { name: "Kai", xp: 230 },
    { name: "Noa", xp: 88 },
    { name: "Ari", xp: 310 },
    { name: "Valen", xp: 64 },
    { name: "Iris", xp: 401 },
    { name: "Leo", xp: 19 },
    { name: "Mila", xp: 268 },
    { name: "Theo", xp: 145 },
    { name: "Cata", xp: 355 },
  ];
  const seed = league.length + weeklyXp;
  const rows = bots.map((b, i) => ({
    name: b.name,
    xp: Math.max(5, Math.round(b.xp * (0.6 + ((seed + i) % 7) / 10))),
    isYou: false,
  }));
  rows.push({ name, xp: weeklyXp, isYou: true });
  return rows.sort((a, b) => b.xp - a.xp);
}

export { todayKey };
