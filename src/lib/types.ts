export type ExerciseType =
  | "multiple_choice"
  | "fill_blank"
  | "code"
  | "reorder"
  | "find_error"
  | "predict_output"
  | "data"
  | "matching"
  | "token_order"
  | "trace"
  | "ai_interpret";

export type Difficulty = 1 | 2 | 3 | 4 | 5;

export type CourseId = "python-ia" | "python-datos" | "agentes-ia" | "universidad";
export type UniversityTrack = "ti" | "programacion";

export type AiProviderId = "openai" | "deepseek" | "gemini" | "openrouter" | "lmstudio";

export type Choice = {
  id: string;
  text: string;
};

export type CodeTest = {
  setup?: string;
  assert: string;
  message?: string;
};

export type Exercise = {
  id: string;
  type: ExerciseType;
  prompt: string;
  difficulty: Difficulty;
  xp: number;
  hint?: string;
  explanation: string;
  /** Reference solution shown after a failed attempt or in review. */
  solution: string;
  /** Multiple choice / find-error options. */
  choices?: Choice[];
  correctChoiceId?: string;
  /** Fill-in-the-blank: code with ___ placeholders. */
  template?: string;
  blanks?: { accepted: string[] }[];
  /** Code-from-scratch / data / find-error (fix) starter. */
  starterCode?: string;
  tests?: CodeTest[];
  expectedStdout?: string;
  /** Hidden files mounted into the Pyodide FS (e.g. CSVs). */
  files?: Record<string, string>;
  /** Reorder blocks. */
  blocks?: { id: string; code: string }[];
  correctOrder?: string[];
  /** Matching pairs. */
  left?: { id: string; text: string }[];
  right?: { id: string; text: string }[];
  pairs?: Record<string, string>;
  /** Predict-output accepted answers (normalized). */
  acceptedOutputs?: string[];
  /** Optional packages to micropip-install before running. */
  packages?: string[];
  /** If true, matplotlib figures are captured. */
  capturePlots?: boolean;
  /** Numeric comparison is opt-in; text output remains exact. */
  outputComparison?: "exact" | "numeric";
  /** Distractors for the optional word bank; accepted answers are included by the UI. */
  wordBank?: string[];
  /** Header on the streamed artifact. Defaults to code written by an AI. */
  aiLabel?: string;
  /** Questions about an artifact an AI just wrote. Four choices each. */
  aiQuestions?: {
    prompt: string;
    choices: Choice[];
    correctChoiceId: string;
    explanation: string;
    /** Inclusive 1-based line range framed like a screenshot. */
    focusLines?: [number, number];
  }[];
  /** Trace a program through authored, independently checked checkpoints. */
  traceSteps?: {
    line: number;
    question: string;
    choices: Choice[];
    correctChoiceId: string;
    explanation: string;
    /** Assertion used to verify this checkpoint against starterCode. */
    assert: string;
  }[];
};

export type Lesson = {
  id: string;
  title: string;
  description: string;
  xp: number;
  exercises: Exercise[];
  /** 1 = camino principal. 2–4 = niveles extra para afianzar el tema. */
  level?: 1 | 2 | 3 | 4 | 5;
};

export type Unit = {
  id: string;
  index: number;
  title: string;
  description: string;
  icon: string;
  isProject?: boolean;
  isTemplate?: boolean;
  lessons: Lesson[];
};

export type Section = {
  id: string;
  index: number;
  title: string;
  subtitle: string;
  color: string;
  accent: string;
  units: Unit[];
};

export type BadgeDef = {
  id: string;
  title: string;
  description: string;
  icon: string;
  check: "unit" | "streak" | "xp" | "section" | "placement" | "perfect";
  value: string | number;
};

export type Curriculum = {
  sections: Section[];
  badges: BadgeDef[];
  placementLessonId: string;
};

export type LeagueId =
  | "bronze"
  | "silver"
  | "gold"
  | "sapphire"
  | "ruby"
  | "diamond";

export type LessonResult = {
  lessonId: string;
  completedAt: string;
  correct: number;
  total: number;
  xp: number;
  perfect: boolean;
};

export type UnitProgress = {
  strength: number;
  lastPracticedAt: string | null;
  completedLessonIds: string[];
};

export type PortfolioItem = {
  id: string;
  source: "job" | "lab";
  title: string;
  description: string;
  code: string;
  stdout?: string;
  image?: string;
  company?: string;
  jobId?: string;
  createdAt: number;
};

export type JobProjectProgress = {
  completed: boolean;
  hintsUsed: number;
  /** Hints paid from the career wallet, so they do not also cut this job's pay. */
  walletHints?: number;
  paidUsd: number;
  draftCode?: string;
  introSeen?: boolean;
  /** Failed deliveries to the boss. 3 = fired. */
  failCount?: number;
};

export type UserProgress = {
  displayName: string;
  onboarded: boolean;
  placementDone: boolean;
  placementScore: number | null;
  startingUnitId: string;
  xp: number;
  gems: number;
  hearts: number;
  heartsUpdatedAt: number;
  streak: number;
  lastPracticeDate: string | null;
  streakFreezes: number;
  freezeUsedToday: boolean;
  weeklyXp: number;
  weekId: string;
  league: LeagueId;
  completedLessons: Record<string, LessonResult>;
  units: Record<string, UnitProgress>;
  badges: string[];
  legendaryHighScore: number;
  theme: "light" | "dark" | "system";
  /** Full-app color pack. Independent of OS light/dark. */
  palette: import("./palettes").PaletteId;
  soundEnabled: boolean;
  /** speechSynthesis voiceURI. Empty means the first Latin American Spanish voice. */
  voiceURI?: string | null;
  redeemedCodes: string[];
  /** Every unit, lesson and office job is playable. */
  unlockAll: boolean;
  /** Fictional career pay from office jobs. */
  jobUsd: number;
  jobProjects: Record<string, JobProjectProgress>;
  portfolio: PortfolioItem[];
  labDraft?: string;
  /** Which learning path the map, practice and library follow. */
  activeCourseId: CourseId;
  /** Whether the learner completed the first-time Duolingo-style welcome flow. */
  welcomeCompleted?: boolean;
  /** Self-reported starting experience picked during welcome. */
  experienceLevel?: "zero" | "some";
  /** University mode metadata (demo). */
  universityName?: string;
  universityTrack?: UniversityTrack;
  /** Completed interactive AI track projects. */
  aiProjectsCompleted?: string[];
  /** One-time unlocks. The first units of each course stay free. */
  ownedCourseIds: CourseId[];
  /** Local interest flag for school/bootcamp licensing — not a charge. */
  schoolInterestAt?: number | null;
  /** Which model host Pybot talks to. The key stays in this browser. */
  aiProvider?: AiProviderId;
  aiApiKey?: string;
  aiBaseUrl?: string;
  aiModel?: string;
};

export type PythonRunResult = {
  ok: boolean;
  stdout: string;
  stderr: string;
  error: string | null;
  images: string[];
  timedOut?: boolean;
};

export type CheckResult = {
  correct: boolean;
  feedback: string;
  stdout?: string;
  stderr?: string;
  images?: string[];
  error?: string | null;
  /** Runtime/network failure: retry without spending hearts or affecting the score. */
  retryable?: boolean;
};
