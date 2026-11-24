"use client";

import { useState, useSyncExternalStore } from "react";
import confetti from "canvas-confetti";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { CheckCircle2, ChevronDown, Sparkles, Zap } from "lucide-react";
import { toast } from "sonner";
import { useProgress } from "@/lib/progress-store";
import { cn } from "@/lib/utils";

type SparkQuestion = {
  tag: string;
  question: string;
  choices: { id: string; label: string }[];
  correctId: string;
  explanation: string;
};

const AI_SPARKS: SparkQuestion[] = [
  {
    tag: "Alucinación · 30 seg",
    question: "Le pides a una IA el resumen de una nota que dice «30 ventas». La IA escribe «30 ventas y récord de 98 % de satisfacción». ¿Qué haces?",
    choices: [
      { id: "a", label: "Borrar el 98 % porque no existe en la nota original" },
      { id: "b", label: "Dejarlo porque suena muy profesional" },
      { id: "c", label: "Preguntarle «¿estás segura?» y confiar si dice sí" },
    ],
    correctId: "a",
    explanation: "La IA rellenó un hueco con una cifra convincente pero inventada. Siempre manda la fuente real.",
  },
  {
    tag: "Temperatura · 30 seg",
    question: "Necesitas extraer fechas y precios exactos de 10 facturas sin creatividad extra. ¿Qué temperatura eliges?",
    choices: [
      { id: "a", label: "Baja (0.0 – 0.2)" },
      { id: "b", label: "Alta (1.1 – 1.4)" },
    ],
    correctId: "a",
    explanation: "Temperatura baja prioriza las palabras más probables y estables: ideal para datos exactos.",
  },
  {
    tag: "Privacidad · 30 seg",
    question: "Antes de pegar un correo de un cliente en un chat público de IA, ¿qué es lo más seguro?",
    choices: [
      { id: "a", label: "Cambiar nombres, correos y claves por «Cliente A»" },
      { id: "b", label: "Pegarlo completo y pedirle al chat que no se lo diga a nadie" },
    ],
    correctId: "a",
    explanation: "Anonimizar antes de enviar protege datos privados sin perder el contexto útil.",
  },
  {
    tag: "Agentes · 30 seg",
    question: "Diseñas un asistente para tu correo. ¿Qué acción debería exigir siempre tu clic humano?",
    choices: [
      { id: "a", label: "Enviar un reembolso o borrar mensajes" },
      { id: "b", label: "Leer los asuntos de la bandeja para resumirlos" },
    ],
    correctId: "a",
    explanation: "Leer es seguro; mover dinero o borrar información es irreversible y necesita pausa humana.",
  },
];

const PYTHON_SPARKS: SparkQuestion[] = [
  {
    tag: "Lectura rápida · 30 seg",
    question: "¿Qué muestra print(2 + 3 * 2) en pantalla?",
    choices: [
      { id: "a", label: "8" },
      { id: "b", label: "10" },
      { id: "c", label: "232" },
    ],
    correctId: "a",
    explanation: "Primero se multiplica 3 * 2 (= 6) y luego se suma 2 (= 8).",
  },
  {
    tag: "Listas · 30 seg",
    question: "Si frutas = ['sol', 'luna', 'mar'], ¿qué devuelve frutas[0]?",
    choices: [
      { id: "a", label: "'sol'" },
      { id: "b", label: "'luna'" },
      { id: "c", label: "Error" },
    ],
    correctId: "a",
    explanation: "Las listas empiezan a contar desde el índice 0.",
  },
  {
    tag: "Texto · 30 seg",
    question: "¿Qué devuelve len('PyQuest')?",
    choices: [
      { id: "a", label: "7" },
      { id: "b", label: "6" },
      { id: "c", label: "8" },
    ],
    correctId: "a",
    explanation: "'PyQuest' tiene exactamente 7 letras.",
  },
];

const STORAGE_KEY = "pyquest-daily-spark-v1";

function todayKey() {
  const now = new Date();
  return `${now.getFullYear()}-${now.getMonth() + 1}-${now.getDate()}`;
}

function readDoneToday(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return window.localStorage.getItem(STORAGE_KEY) === todayKey();
  } catch {
    return false;
  }
}

const emptySubscribe = () => () => {};

export function DailySpark({ aiMode }: { aiMode: boolean }) {
  const reduceMotion = useReducedMotion();
  const addXp = useProgress((s) => s.addLegendaryScore);
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  const [open, setOpen] = useState(false);
  const [picked, setPicked] = useState<string | null>(null);
  const [claimedNow, setClaimedNow] = useState(false);

  const doneToday = claimedNow || (mounted && readDoneToday());
  const pool = aiMode ? AI_SPARKS : PYTHON_SPARKS;
  const dayIndex = mounted ? new Date().getDate() % pool.length : 0;
  const spark = pool[dayIndex];

  function handlePick(choiceId: string) {
    setPicked(choiceId);
    if (choiceId === spark.correctId && !doneToday) {
      try {
        window.localStorage.setItem(STORAGE_KEY, todayKey());
      } catch {
        // Ignore storage restrictions.
      }
      setClaimedNow(true);
      addXp(20);
      toast.success("¡Reto relámpago superado! +20 XP");
      if (!reduceMotion) {
        confetti({ particleCount: 45, spread: 55, origin: { y: 0.7 }, disableForReducedMotion: true });
      }
    }
  }

  return (
    <div className="mb-3 overflow-hidden rounded-2xl border bg-card shadow-xs">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="flex min-h-11 w-full items-center gap-3 px-4 py-2.5 text-left transition hover:bg-muted/35"
      >
        <span
          className={cn(
            "flex size-8 shrink-0 items-center justify-center rounded-xl",
            doneToday ? "bg-emerald-500/15 text-emerald-600" : "bg-primary/12 text-primary"
          )}
        >
          {doneToday ? <CheckCircle2 className="size-4" /> : <Zap className="size-4" />}
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-xs font-extrabold sm:text-sm">
            {doneToday ? "Reto relámpago de hoy completado" : "Reto relámpago del día · +20 XP"}
          </p>
          <p className="truncate text-[11px] text-muted-foreground">
            {doneToday ? "¡Bien hecho! Mañana tendrás uno nuevo." : `${spark.tag} · resuélvelo en 1 toque`}
          </p>
        </div>
        <ChevronDown className={cn("size-4 shrink-0 text-muted-foreground transition-transform", open && "rotate-180")} />
      </button>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={reduceMotion ? false : { height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="overflow-hidden border-t"
          >
            <div className="space-y-3 p-4">
              <p className="text-xs font-bold leading-relaxed text-foreground sm:text-sm">{spark.question}</p>
              <div className="space-y-2">
                {spark.choices.map((c) => {
                  const selected = picked === c.id;
                  const right = c.id === spark.correctId;
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => handlePick(c.id)}
                      className={cn(
                        "flex w-full items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-left text-xs font-semibold transition active:scale-[0.99]",
                        selected && right
                          ? "border-emerald-500 bg-emerald-500/12 text-emerald-900 dark:text-emerald-100"
                          : selected && !right
                            ? "border-rose-500 bg-rose-500/10 text-rose-900 dark:text-rose-100"
                            : "bg-background hover:border-primary/45"
                      )}
                    >
                      <span>{c.label}</span>
                      {selected && right ? <Sparkles className="size-3.5 shrink-0 text-emerald-600" /> : null}
                    </button>
                  );
                })}
              </div>
              {picked && (
                <p
                  className={cn(
                    "rounded-xl border px-3 py-2 text-xs leading-relaxed",
                    picked === spark.correctId
                      ? "border-emerald-500/30 bg-emerald-500/8 text-emerald-900 dark:text-emerald-100"
                      : "border-amber-500/30 bg-amber-500/8 text-amber-900 dark:text-amber-100"
                  )}
                >
                  <strong>{picked === spark.correctId ? "¡Exacto! " : "Pista: "}</strong>
                  {spark.explanation}
                </p>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
