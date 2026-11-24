import type { CourseId } from "@/lib/types";

export type CourseCatalogEntry = {
  id: CourseId;
  title: string;
  kicker: string;
  tagline: string;
  description: string;
  audience: string;
  includes: string[];
  comingSoon: string;
  /** First N units of the course are playable without paying. */
  freeUnitCount: number;
  priceUsd: number;
  accent: string;
  icon: string;
};

/** Consumer one-time price per course. Schools and bootcamps are a separate seat quote. */
export const COURSE_PRICE_USD = 25;

export const COURSE_CATALOG: CourseCatalogEntry[] = [
  {
    id: "python-ia",
    title: "Python para IA",
    kicker: "Camino completo",
    tagline: "De print() a un modelo, con NumPy, Pandas y las librerías en el navegador.",
    description:
      "El trayecto original de PyQuest: fundamentos, datos, visualización, estadística, machine learning y deep learning, con proyectos semi-reales y Python ejecutado aquí mismo.",
    audience: "Quien quiere programar para datos e inteligencia artificial, desde cero o con test de nivel.",
    includes: [
      "53 temas con lecciones interactivas",
      "NumPy, Pandas, Matplotlib y scikit-learn en el laboratorio",
      "Encargos tipo oficina y portafolio",
    ],
    comingSoon: "Collabs y laboratorios con partners de industria.",
    freeUnitCount: 3,
    priceUsd: COURSE_PRICE_USD,
    accent: "#7c3aed",
    icon: "brain",
  },
  {
    id: "python-datos",
    title: "Python para análisis de datos",
    kicker: "Nuevo",
    tagline: "Preguntar, limpiar y comunicar hallazgos con evidencia (n, recorte, unidad).",
    description:
      "Énfasis en el oficio del analista: una pregunta, una tabla, un KPI con denominador, limpieza que no esconde nulos y un informe que se puede auditar. Los primeros tres temas ya están listos.",
    audience: "Quien viene de hojas de cálculo o quiere el hábito de un analista, no solo la sintaxis.",
    includes: [
      "3 temas de cero a un insight de dos semanas",
      "CSV, pandas y gráficos con títulos honestos",
      "Guías paso a paso distintas de los ejercicios calificados",
    ],
    comingSoon: "Más unidades: cohortes, métricas de producto y collabs con datasets reales.",
    freeUnitCount: 1,
    priceUsd: COURSE_PRICE_USD,
    accent: "#0f766e",
    icon: "table",
  },
  {
    id: "agentes-ia",
    title: "IA desde 0",
    kicker: "Sin código",
    tagline: "Entiende cómo funciona un LLM, domina los prompts y diseña agentes con simuladores interactivos.",
    description:
      "Empieza desde cero y sin programar: mira cómo una IA predice palabras, cuenta tokens y usa creatividad; luego aprende a escribir prompts claros y a diseñar agentes seguros con herramientas.",
    audience: "Cualquier persona que quiera entender y dominar la Inteligencia Artificial desde cero.",
    includes: [
      "6 módulos completos: LLMs, prompts, agentes, multimodalidad, flujos y verificación",
      "Simuladores interactivos animados y resumen realista antes de cada clase",
      "6 retos creativos sin código guardables en tu portafolio",
    ],
    comingSoon: "Más casos de estudio reales y retos creativos por industria.",
    freeUnitCount: 1,
    priceUsd: COURSE_PRICE_USD,
    accent: "#7c3aed",
    icon: "sparkles",
  },
];

export const UNIVERSITY_ENTRY: CourseCatalogEntry = {
  id: "universidad",
  title: "Modo Universidad",
  kicker: "Demo institucional",
  tagline: "Módulos adaptados a tu universidad para cursos de TI y Programación.",
  description:
    "Vista previa del programa universitario de PyQuest para facultades de TI y Programación con seguimiento por curso.",
  audience: "Estudiantes que llegan desde una universidad o instituto.",
  includes: [
    "Módulo 1 (Demo bloqueada)",
    "Módulo 2 (Demo bloqueada)",
    "Rutas específicas para TI y Programación",
  ],
  comingSoon: "Activación por convenio universitario y código de cátedra.",
  freeUnitCount: 0,
  priceUsd: 0,
  accent: "#4f46e5",
  icon: "graduation",
};

export function getCourseEntry(id: CourseId) {
  if (id === "universidad") return UNIVERSITY_ENTRY;
  return COURSE_CATALOG.find((c) => c.id === id) ?? COURSE_CATALOG[0];
}
