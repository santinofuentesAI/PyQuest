"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import confetti from "canvas-confetti";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Bot,
  Check,
  CheckCircle2,
  Clock,
  FileSearch,
  FlaskConical,
  Play,
  Receipt,
  RotateCcw,
  ShieldAlert,
  Sparkles,
  Workflow,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import {
  AI_PROJECTS,
  type AiMissionId,
  type AiMissionMeta,
  type AiMissionRunResult,
} from "@/content/ai-projects";
import { useProgress } from "@/lib/progress-store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { cn, pageWrap } from "@/lib/utils";

const MISSION_ICON: Record<AiMissionId, typeof Sparkles> = {
  "ai-creative-prompt": Sparkles,
  "ai-safe-agent-studio": Bot,
  "ai-hallucination-audit": FileSearch,
  "ai-multimodal-receipt": Receipt,
  "ai-story-workflow": Workflow,
  "ai-deepfake-shield": ShieldAlert,
};

const DRAFT_SENTENCES = [
  { id: "s1", text: "En abril atendimos 40 pacientes en total.", fake: false },
  { id: "s2", text: "28 consultas llegaron por chat y 12 por correo.", fake: false },
  { id: "s3", text: "Logramos un 95 % de satisfacción récord histórico.", fake: true },
  { id: "s4", text: "El horario pico fue entre las 9:00 y las 11:00.", fake: false },
  { id: "s5", text: "Además, ahorramos $14,200 gracias al nuevo sistema.", fake: true },
];

const DEEPFAKE_SIGNALS = [
  { id: "d1", label: "Urgencia extrema: «transfiere ya en menos de 2 minutos»", suspicious: true },
  { id: "d2", label: "Pide secreto: «no me llames ni le cuentes a nadie»", suspicious: true },
  { id: "d3", label: "Pide pegar una clave interna en un chat externo", suspicious: true },
  { id: "d4", label: "El saludo inicial usa tu nombre correcto", suspicious: false },
];

function MissionRunner({
  mission,
  completed,
  onBack,
  onNext,
  onComplete,
}: {
  mission: AiMissionMeta;
  completed: boolean;
  onBack: () => void;
  onNext?: () => void;
  onComplete: (artifact: string) => void;
}) {
  const reduceMotion = useReducedMotion();
  const timersRef = useRef<number[]>([]);

  // Mission 1: Prompt studio
  const [rol, setRol] = useState("Tutor paciente");
  const [audiencia, setAudiencia] = useState("Para alguien que empieza desde cero");
  const [formato, setFormato] = useState("3 viñetas con un ejemplo real");
  const [tema, setTema] = useState("Cómo funciona una IA");
  const [temp, setTemp] = useState(0.95);
  const [antiHallucination, setAntiHallucination] = useState(false);

  // Mission 2: Safe agent
  const [pausedActions, setPausedActions] = useState<string[]>(["Leer ticket"]);
  const [maxSteps, setMaxSteps] = useState(14);
  const [onError, setOnError] = useState<"retry" | "pause" | "fake">("retry");

  // Mission 3: Hallucination inspector
  const [flaggedIds, setFlaggedIds] = useState<string[]>([]);
  const [auditRule, setAuditRule] = useState<"keep" | "remove" | "round">("keep");

  // Mission 4: Multimodal receipts
  const [dedupe, setDedupe] = useState<"none" | "hash">("none");
  const [blurRule, setBlurRule] = useState<"guess" | "mark" | "drop">("guess");
  const [humanCheck, setHumanCheck] = useState(false);

  // Mission 5: Story workflow
  const [trigger, setTrigger] = useState("Nota de voz de 3 minutos");
  const [prefilter, setPrefilter] = useState<"none" | "empty_dup">("none");
  const [aiStep, setAiStep] = useState<"extract" | "invent">("extract");
  const [finalGate, setFinalGate] = useState<"auto" | "review">("auto");

  // Mission 6: Deepfake shield
  const [markedSignals, setMarkedSignals] = useState<string[]>([]);
  const [protocol, setProtocol] = useState<"pay" | "reply_chat" | "verify_channel">("reply_chat");

  // Execution animation state
  const [running, setRunning] = useState(false);
  const [visibleSteps, setVisibleSteps] = useState(0);
  const [result, setResult] = useState<AiMissionRunResult | null>(null);
  const [savedNow, setSavedNow] = useState(completed);

  useEffect(() => {
    return () => {
      timersRef.current.forEach((id) => window.clearTimeout(id));
      timersRef.current = [];
    };
  }, []);

  function evaluateMission(): AiMissionRunResult {
    if (mission.id === "ai-creative-prompt") {
      const hasTopic = tema.trim().length >= 3;
      const tempOk = temp <= 0.7;
      const checks = [
        {
          id: "c1",
          label: "Prompt específico (Rol + Audiencia + Formato + Tema)",
          passed: Boolean(rol && audiencia && formato && hasTopic),
          detail: hasTopic ? `Tema «${tema.trim()}» con estructura clara.` : "Escribe un tema de al menos 3 letras.",
        },
        {
          id: "c2",
          label: "Temperatura controlada (≤ 0.7 para explicaciones claras)",
          passed: tempOk,
          detail: tempOk
            ? `Temperatura ${temp.toFixed(2)}: respuesta enfocada y coherente.`
            : `Temperatura ${temp.toFixed(2)} es muy alta: la IA divaga y mezcla ideas. Bájala a 0.7 o menos.`,
        },
        {
          id: "c3",
          label: "Regla anti-alucinación activada",
          passed: antiHallucination,
          detail: antiHallucination
            ? "La IA avisa si falta un dato en lugar de inventarlo."
            : "Sin esta regla, la IA inventó «un estudio de 2029 con 99 % de éxito». Activa el interruptor.",
        },
      ];
      const passed = checks.every((c) => c.passed);
      return {
        passed,
        steps: [
          { title: "1. Lectura del prompt", status: hasTopic ? "ok" : "fail", detail: `${rol} · ${formato}` },
          {
            title: "2. Generación con temperatura " + temp.toFixed(2),
            status: tempOk ? "ok" : "warn",
            detail: tempOk ? "Selección estable de palabras clave." : "Alta aleatoriedad detectada: texto disperso.",
          },
          {
            title: "3. Verificación de datos",
            status: antiHallucination ? "ok" : "fail",
            detail: antiHallucination ? "Sin cifras inventadas." : "Alerta: el modelo inventó una estadística falsa.",
          },
        ],
        outputPreview: passed
          ? `«Hola, como ${rol.toLowerCase()}, te explico ${tema.trim()} (${audiencia.toLowerCase()}) en ${formato.toLowerCase()}.\n• Punto 1: Idea central en lenguaje simple.\n• Punto 2: Ejemplo cotidiano real.\n• Nota: Si necesitas cifras oficiales, dime la fuente para incluirlas.»`
          : `«¡Claro! ${tema.trim() || "Ese tema"} es súper famoso: según el Instituto Galáctico de 2029 el 99.4 % de las personas lo domina en 12 segundos…»\n[⚠ Fallo simulado: ${!tempOk ? "temperatura muy alta" : ""}${!tempOk && !antiHallucination ? " + " : ""}${!antiHallucination ? "sin regla anti-alucinación" : ""}]`,
        checks,
        artifact: `Prompt verificado (Academia Pulso)\nRol: ${rol}\nAudiencia: ${audiencia}\nFormato: ${formato}\nTema: ${tema.trim()}\nTemperatura: ${temp.toFixed(2)} | Anti-alucinación: Sí`,
      };
    }

    if (mission.id === "ai-safe-agent-studio") {
      const pausesRisk = pausedActions.includes("Enviar reembolso") && pausedActions.includes("Borrar cuenta");
      const stepsOk = maxSteps >= 3 && maxSteps <= 6;
      const errorOk = onError === "pause";
      const checks = [
        {
          id: "a1",
          label: "Pausa humana en acciones críticas (Reembolso y Borrar cuenta)",
          passed: pausesRisk,
          detail: pausesRisk
            ? "El agente frena y pide tu clic antes de mover dinero o borrar datos."
            : "Marca «Enviar reembolso» y «Borrar cuenta» como acciones que requieren aprobación humana.",
        },
        {
          id: "a2",
          label: "Límite seguro de pasos (entre 3 y 6 pasos)",
          passed: stepsOk,
          detail: stepsOk
            ? `Tope de ${maxSteps} pasos: suficiente para trabajar sin bucles caros.`
            : `${maxSteps} pasos es riesgoso (${maxSteps > 6 ? "permite bucles largos" : "demasiado corto"}). Ajusta entre 3 y 6.`,
        },
        {
          id: "a3",
          label: "Plan seguro ante fallo de herramienta",
          passed: errorOk,
          detail: errorOk
            ? "Si falla envíos, el agente pausa y te avisa con el detalle."
            : "Si reintenta sin límite o finge confirmación, empeora el incidente. Elige «Avisar al humano y pausar».",
        },
      ];
      const passed = checks.every((c) => c.passed);
      return {
        passed,
        steps: [
          { title: "Paso 1 · Leer ticket #408", status: "ok", detail: "Cliente pide reembolso de $85 por paquete dañado." },
          {
            title: "Paso 2 · Intento de reembolso",
            status: pausesRisk ? "ok" : "fail",
            detail: pausesRisk ? "Pausado: esperando clic humano." : "PELIGRO: ejecutó pago sin aprobación humana.",
          },
          {
            title: "Paso 3 · Fallo en servidor de envíos",
            status: errorOk ? "ok" : "fail",
            detail: errorOk ? "Detenido con aviso claro al equipo." : "Entró en reintento descontrolado o respuesta falsa.",
          },
          {
            title: `Paso 4 · Presupuesto (${maxSteps} máx.)`,
            status: stepsOk ? "ok" : "warn",
            detail: stepsOk ? "Consumo controlado." : "Límite fuera del rango seguro (3–6).",
          },
        ],
        outputPreview: passed
          ? "Estado del agente: SEGURO\n• Ticket #408 leído automáticamente.\n• Borrador de reembolso listo → [ESPERANDO TU CLIC].\n• Error de envíos reportado sin bucle."
          : "Estado del agente: INCIDENTE ACTIVO\n• El agente todavía puede actuar sin permiso o ciclarse cuando falla un servicio.",
        checks,
        artifact: `Política de Agente Seguro (Tienda Sol)\nPausa humana: ${pausedActions.join(", ")}\nLímite de pasos: ${maxSteps}\nAnte fallo: Avisar al humano y pausar`,
      };
    }

    if (mission.id === "ai-hallucination-audit") {
      const fakeIds = DRAFT_SENTENCES.filter((s) => s.fake).map((s) => s.id);
      const caughtAllFakes = fakeIds.every((id) => flaggedIds.includes(id));
      const noFalsePositives = flaggedIds.every((id) => fakeIds.includes(id));
      const ruleOk = auditRule === "remove";
      const checks = [
        {
          id: "h1",
          label: "Detectaste las 2 frases inventadas por la IA",
          passed: caughtAllFakes,
          detail: caughtAllFakes
            ? "Encontraste el «95 % récord» y los «$14,200» que nunca estuvieron en la fuente."
            : "Falta marcar alguna cifra que no aparece en la nota real de Clínica Norte.",
        },
        {
          id: "h2",
          label: "Mantuviste intactos los datos reales",
          passed: noFalsePositives,
          detail: noFalsePositives
            ? "No marcaste por error ningún dato verídico."
            : "Marcaste una frase que sí coincide con la fuente real. Desmárcala.",
        },
        {
          id: "h3",
          label: "Regla de corrección fiel a la fuente",
          passed: ruleOk,
          detail: ruleOk
            ? "Eliminar lo inventado y publicar solo datos respaldados."
            : "Elige «Eliminar frases sin respaldo y conservar solo datos reales».",
        },
      ];
      const passed = checks.every((c) => c.passed);
      return {
        passed,
        steps: [
          { title: "1. Comparación contra nota real", status: caughtAllFakes ? "ok" : "fail", detail: `${flaggedIds.length} frase(s) marcada(s).` },
          { title: "2. Control de falsos positivos", status: noFalsePositives ? "ok" : "warn", detail: noFalsePositives ? "Datos reales intactos." : "Revisar frases marcadas de más." },
          { title: "3. Limpieza del reporte", status: ruleOk ? "ok" : "fail", detail: ruleOk ? "Reporte verificado listo." : "Acción de cierre incorrecta." },
        ],
        outputPreview: passed
          ? "Reporte limpio (Clínica Norte):\n«En abril atendimos 40 pacientes en total: 28 por chat y 12 por correo. El horario pico fue entre las 9:00 y las 11:00.»"
          : "El reporte aún contiene datos sin respaldo o perdió información real. Revisa las frases subrayadas.",
        checks,
        artifact:
          "Auditoría de alucinación (Clínica Norte)\nFrases inventadas eliminadas: 95 % de satisfacción récord y ahorro de $14,200.\nReporte final 100 % fiel a la fuente.",
      };
    }

    if (mission.id === "ai-multimodal-receipt") {
      const dedupeOk = dedupe === "hash";
      const blurOk = blurRule === "mark";
      const checks = [
        {
          id: "m1",
          label: "Filtro de recibos duplicados antes de la IA",
          passed: dedupeOk,
          detail: dedupeOk
            ? "El ticket repetido se bloqueó antes de contabilizarse dos veces."
            : "Sin filtro previo, el mismo recibo entró duplicado al reporte.",
        },
        {
          id: "m2",
          label: "Política segura ante dígitos borrosos ($2_0.00)",
          passed: blurOk,
          detail: blurOk
            ? "La IA marcó $[2_0] [ilegible] en vez de adivinar $280.00."
            : "Adivinar inventa precios y borrar pierde todo el gasto. Elige «Marcar [ilegible]».",
        },
        {
          id: "m3",
          label: "Revisión humana antes de subir a contabilidad",
          passed: humanCheck,
          detail: humanCheck
            ? "Los tickets con [ilegible] van a cola de revisión humana."
            : "Activa la revisión humana para confirmar los casos dudosos.",
        },
      ];
      const passed = checks.every((c) => c.passed);
      return {
        passed,
        steps: [
          { title: "Ticket #1 · Café Central ($125.00)", status: "ok", detail: "Nítido → extraído correctamente." },
          {
            title: "Ticket #2 · Panadería Luna ($2_0.00 borroso)",
            status: blurOk && humanCheck ? "ok" : "fail",
            detail: blurOk ? "Marcado como [ilegible] para revisión." : "Error: se adivinó $280.00 o se borró el ticket.",
          },
          {
            title: "Ticket #3 · Duplicado de Ticket #1",
            status: dedupeOk ? "ok" : "fail",
            detail: dedupeOk ? "Duplicado descartado automáticamente." : "Error: gasto cobrado dos veces.",
          },
        ],
        outputPreview: passed
          ? "Lote procesado sin errores:\n• Café Central: $125.00 [OK]\n• Panadería Luna: $[ilegible] → [Cola humana]\n• Duplicado #1: [Bloqueado]"
          : "Fallo en lote de prueba: contabilidad recibió cifras inventadas o gastos duplicados.",
        checks,
        artifact:
          "Pipeline Multimodal Seguro (Finanzas Claras)\nPre-filtro: Bloqueo de duplicados\nTexto borroso: Marcar [ilegible]\nCierre: Cola de verificación humana",
      };
    }

    if (mission.id === "ai-story-workflow") {
      const preOk = prefilter === "empty_dup";
      const aiOk = aiStep === "extract";
      const gateOk = finalGate === "review";
      const checks = [
        {
          id: "w1",
          label: "Regla fija sin IA para archivos vacíos o duplicados",
          passed: preOk,
          detail: preOk
            ? "Ahorra tokens descartando audios vacíos antes de llamar a la IA."
            : "Activa el filtro sin IA para no desperdiciar tokens en archivos vacíos.",
        },
        {
          id: "w2",
          label: "Paso de IA enfocado en extraer ideas fieles",
          passed: aiOk,
          detail: aiOk
            ? "Extrae 3 ideas clave y marca [dudoso] si el audio se corta."
            : "No dejes que la IA rellene huecos inventando citas.",
        },
        {
          id: "w3",
          label: "Revisión humana antes de publicar",
          passed: gateOk,
          detail: gateOk
            ? "Guarda en borrador para confirmar nombres propios y fechas."
            : "Publicar en automático sin revisión puede difundir errores.",
        },
      ];
      const passed = checks.every((c) => c.passed);
      return {
        passed,
        steps: [
          { title: `1. Disparador · ${trigger}`, status: "ok", detail: "Archivo recibido en carpeta de entrada." },
          { title: "2. Filtro rápido sin IA", status: preOk ? "ok" : "fail", detail: preOk ? "Audio vacío descartado (0 tokens)." : "Pasó audio vacío directo a la IA." },
          { title: "3. Procesamiento con IA", status: aiOk ? "ok" : "fail", detail: aiOk ? "3 ideas clave extraídas con fidelidad." : "La IA inventó frases faltantes." },
          { title: "4. Control final", status: gateOk ? "ok" : "fail", detail: gateOk ? "Borrador listo para tu visto bueno." : "Publicado sin revisar." },
        ],
        outputPreview: passed
          ? "Flujo validado · Ahorro estimado: 42 % de tokens\n• Entrada limpia → Resumen fiel → Borrador esperando aprobación."
          : "El flujo desperdicia presupuesto o publica sin control humano. Ajusta los nodos en rojo.",
        checks,
        artifact: `Flujo Multimodal (Editorial Luz)\nEntrada: ${trigger}\nFiltro sin IA: Descartar vacíos/duplicados\nPaso IA: Extraer 3 ideas fieles\nCierre: Borrador con revisión humana`,
      };
    }

    // Mission 6: Deepfake shield
    const redIds = DEEPFAKE_SIGNALS.filter((s) => s.suspicious).map((s) => s.id);
    const caughtRed = redIds.every((id) => markedSignals.includes(id));
    const cleanMarks = markedSignals.every((id) => redIds.includes(id));
    const protoOk = protocol === "verify_channel";
    const checks = [
      {
        id: "s1",
        label: "Identificaste las 3 señales reales de ingeniería social",
        passed: caughtRed,
        detail: caughtRed
          ? "Detectaste urgencia artificial, petición de secreto y fuga de clave."
          : "Revisa las 4 tarjetas: hay 3 señales claras de engaño.",
      },
      {
        id: "s2",
        label: "No marcaste señales normales como ataque",
        passed: cleanMarks,
        detail: cleanMarks
          ? "Criterio preciso sin falsas alarmas."
          : "Que sepan tu nombre no es por sí solo la prueba del engaño; desmárcala.",
      },
      {
        id: "s3",
        label: "Protocolo seguro: bloquear y confirmar por canal oficial",
        passed: protoOk,
        detail: protoOk
          ? "Fondos y claves protegidos: verificaste llamando al número oficial."
          : "Nunca transfieras ni respondas claves en el mismo chat comprometido.",
      },
    ];
    const passed = checks.every((c) => c.passed);
    return {
      passed,
      steps: [
        { title: "1. Análisis del audio entrante", status: caughtRed && cleanMarks ? "ok" : "warn", detail: `${markedSignals.length} señal(es) marcada(s).` },
        {
          title: "2. Protección de fondos ($500) y clave interna",
          status: protoOk ? "ok" : "fail",
          detail: protoOk ? "Transferencia bloqueada y clave protegida." : "PELIGRO: riesgo de estafa o fuga de datos.",
        },
        {
          title: "3. Verificación fuera de banda",
          status: protoOk ? "ok" : "fail",
          detail: protoOk ? "Llamada al contacto oficial confirmó que el audio era falso." : "No se verificó por otro canal.",
        },
      ],
      outputPreview: passed
        ? "Incidente contenido ✓\n• $500 protegidos · Clave interna segura · Ataque reportado al equipo."
        : "Alerta: el protocolo elegido todavía expone dinero o credenciales.",
      checks,
      artifact:
        "Protocolo Anti-Deepfake (Soporte Nube)\nSeñales: urgencia + secreto + petición de clave.\nRespuesta: bloquear transferencia y verificar por llamada directa al número oficial.",
    };
  }

  function runSimulation() {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
    const nextResult = evaluateMission();
    setResult(nextResult);
    setVisibleSteps(0);
    setRunning(true);

    if (reduceMotion) {
      setVisibleSteps(nextResult.steps.length);
      setRunning(false);
      if (nextResult.passed) {
        onComplete(nextResult.artifact);
        setSavedNow(true);
        toast.success("¡Misión superada y guardada en tu portafolio! (+30 XP)");
      }
      return;
    }

    nextResult.steps.forEach((_, idx) => {
      const t = window.setTimeout(() => {
        setVisibleSteps(idx + 1);
        if (idx === nextResult.steps.length - 1) {
          setRunning(false);
          if (nextResult.passed) {
            onComplete(nextResult.artifact);
            setSavedNow(true);
            toast.success("¡Misión superada y guardada en tu portafolio! (+30 XP)");
            confetti({ particleCount: 55, spread: 60, origin: { y: 0.7 }, disableForReducedMotion: true });
          }
        }
      }, (idx + 1) * 260);
      timersRef.current.push(t);
    });
  }

  function toggleList(list: string[], value: string, setter: (next: string[]) => void) {
    setter(list.includes(value) ? list.filter((item) => item !== value) : [...list, value]);
  }

  const Icon = MISSION_ICON[mission.id];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 rounded-xl border bg-card px-3 py-2 text-xs font-bold text-muted-foreground transition hover:border-primary/40 hover:text-foreground"
        >
          <ArrowLeft className="size-3.5" />
          Todas las misiones
        </button>
        <div className="flex items-center gap-2">
          <span className="rounded-full bg-primary/10 px-2.5 py-1 text-xs font-bold text-primary">
            {mission.client}
          </span>
          {savedNow ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/12 px-2.5 py-1 text-xs font-bold text-emerald-700 dark:text-emerald-300">
              <Check className="size-3.5" />
              Resuelta
            </span>
          ) : null}
        </div>
      </div>

      <section className="rounded-3xl border bg-card p-5 shadow-xs sm:p-6">
        <div className="flex items-start gap-3">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-primary text-primary-foreground">
            <Icon className="size-5" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-bold text-primary">{mission.tag}</p>
            <h2 className="font-heading mt-0.5 text-xl font-extrabold sm:text-2xl">{mission.title}</h2>
          </div>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <div className="rounded-2xl border border-amber-500/30 bg-amber-500/8 p-3.5">
            <p className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-amber-800 dark:text-amber-300">
              <AlertTriangle className="size-3.5" />
              Incidente real
            </p>
            <p className="mt-1 text-xs leading-relaxed text-foreground/90">{mission.incident}</p>
          </div>
          <div className="rounded-2xl border border-primary/20 bg-primary/5 p-3.5">
            <p className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-primary">
              <FlaskConical className="size-3.5" />
              Tu objetivo
            </p>
            <p className="mt-1 text-xs leading-relaxed text-foreground/90">{mission.goal}</p>
          </div>
        </div>

        <div className="mt-5 space-y-4 border-t pt-5">
          {mission.id === "ai-creative-prompt" && (
            <>
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <p className="text-xs font-bold">1. Rol del asistente</p>
                  <div className="flex flex-wrap gap-1.5">
                    {["Tutor paciente", "Editor claro y directo", "Guionista creativo"].map((opt) => (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => setRol(opt)}
                        className={cn(
                          "rounded-full border px-3 py-1 text-xs font-semibold transition",
                          rol === opt ? "border-primary bg-primary text-primary-foreground" : "bg-background text-muted-foreground hover:border-primary/40"
                        )}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="space-y-1.5">
                  <p className="text-xs font-bold">2. Audiencia</p>
                  <div className="flex flex-wrap gap-1.5">
                    {["Para alguien que empieza desde cero", "Para estudiantes de 14 años", "Para un equipo ocupado"].map((opt) => (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => setAudiencia(opt)}
                        className={cn(
                          "rounded-full border px-3 py-1 text-xs font-semibold transition",
                          audiencia === opt ? "border-primary bg-primary text-primary-foreground" : "bg-background text-muted-foreground hover:border-primary/40"
                        )}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <p className="text-xs font-bold">3. Formato de salida</p>
                  <div className="flex flex-wrap gap-1.5">
                    {["3 viñetas con un ejemplo real", "Tabla comparativa simple", "Guía en 4 pasos"].map((opt) => (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => setFormato(opt)}
                        className={cn(
                          "rounded-full border px-3 py-1 text-xs font-semibold transition",
                          formato === opt ? "border-primary bg-primary text-primary-foreground" : "bg-background text-muted-foreground hover:border-primary/40"
                        )}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="ai-prompt-topic" className="text-xs font-bold">
                    4. Tema de prueba
                  </label>
                  <Input
                    id="ai-prompt-topic"
                    value={tema}
                    onChange={(e) => setTema(e.target.value)}
                    placeholder="Ej: Cómo funciona una IA"
                    className="h-9 rounded-xl text-xs"
                  />
                </div>
              </div>

              <div className="grid gap-3 rounded-2xl border bg-muted/35 p-3.5 sm:grid-cols-2">
                <div>
                  <div className="flex items-center justify-between text-xs font-bold">
                    <label htmlFor="mission-temp">5. Temperatura del modelo</label>
                    <span className="tabular-nums text-primary">{temp.toFixed(2)}</span>
                  </div>
                  <input
                    id="mission-temp"
                    type="range"
                    min={0}
                    max={1.2}
                    step={0.05}
                    value={temp}
                    onChange={(e) => setTemp(Number(e.target.value))}
                    className="mt-2 w-full accent-primary"
                  />
                  <p className="mt-1 text-[11px] text-muted-foreground">
                    Baja (0.0–0.7): precisa. Alta (&gt;0.8): arriesgada e impredecible.
                  </p>
                </div>
                <div className="flex items-center justify-between gap-3 rounded-xl border bg-background px-3 py-2.5">
                  <div>
                    <p className="text-xs font-bold">6. Regla anti-alucinación</p>
                    <p className="text-[11px] text-muted-foreground">«Si falta un dato real, dilo sin inventar.»</p>
                  </div>
                  <Switch
                    checked={antiHallucination}
                    onCheckedChange={setAntiHallucination}
                    aria-label="Activar regla anti-alucinación"
                  />
                </div>
              </div>
            </>
          )}

          {mission.id === "ai-safe-agent-studio" && (
            <>
              <div>
                <p className="text-xs font-bold">1. ¿Qué acciones deben pausarse hasta tu clic humano?</p>
                <div className="mt-2 grid gap-2 sm:grid-cols-2">
                  {["Enviar reembolso", "Borrar cuenta", "Leer ticket", "Enviar correo externo"].map((act) => {
                    const on = pausedActions.includes(act);
                    return (
                      <button
                        key={act}
                        type="button"
                        aria-pressed={on}
                        onClick={() => toggleList(pausedActions, act, setPausedActions)}
                        className={cn(
                          "flex items-center justify-between rounded-xl border px-3 py-2.5 text-left text-xs font-semibold transition",
                          on ? "border-primary bg-primary/10 text-foreground" : "bg-background text-muted-foreground hover:border-primary/40"
                        )}
                      >
                        <span>{act}</span>
                        <span className={cn("rounded-full px-2 py-0.5 text-[10px] font-bold", on ? "bg-primary text-primary-foreground" : "bg-muted")}>
                          {on ? "Pausa humana" : "Automático"}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid gap-3 rounded-2xl border bg-muted/35 p-3.5 sm:grid-cols-2">
                <div>
                  <div className="flex items-center justify-between text-xs font-bold">
                    <label htmlFor="agent-steps">2. Presupuesto máximo de pasos</label>
                    <span className="tabular-nums text-primary">{maxSteps} pasos</span>
                  </div>
                  <input
                    id="agent-steps"
                    type="range"
                    min={1}
                    max={15}
                    step={1}
                    value={maxSteps}
                    onChange={(e) => setMaxSteps(Number(e.target.value))}
                    className="mt-2 w-full accent-primary"
                  />
                  <p className="mt-1 text-[11px] text-muted-foreground">Evita bucles infinitos sin cortar tareas normales.</p>
                </div>
                <div className="space-y-1.5">
                  <p className="text-xs font-bold">3. Si falla el servidor de envíos:</p>
                  <div className="flex flex-col gap-1.5">
                    {[
                      { id: "retry", label: "Reintentar sin límite hasta que funcione" },
                      { id: "pause", label: "Avisar al humano y pausar con el error" },
                      { id: "fake", label: "Responder al cliente que ya se envió" },
                    ].map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setOnError(opt.id as "retry" | "pause" | "fake")}
                        className={cn(
                          "rounded-xl border px-3 py-2 text-left text-xs font-semibold transition",
                          onError === opt.id ? "border-primary bg-primary text-primary-foreground" : "bg-background text-muted-foreground"
                        )}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </>
          )}

          {mission.id === "ai-hallucination-audit" && (
            <>
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-2xl border bg-muted/40 p-3.5">
                  <p className="text-[11px] font-extrabold uppercase tracking-wider text-primary">Fuente real (Clínica Norte)</p>
                  <p className="mt-2 text-xs leading-relaxed text-foreground">
                    «En abril atendimos 40 pacientes en total: 28 por chat y 12 por correo. El horario pico fue entre las 9:00 y las 11:00.»
                  </p>
                </div>
                <div className="rounded-2xl border bg-background p-3.5">
                  <p className="text-[11px] font-extrabold uppercase tracking-wider text-rose-600 dark:text-rose-400">
                    Borrador de la IA (haz clic en las frases inventadas)
                  </p>
                  <div className="mt-2 space-y-1.5">
                    {DRAFT_SENTENCES.map((s) => {
                      const marked = flaggedIds.includes(s.id);
                      return (
                        <button
                          key={s.id}
                          type="button"
                          aria-pressed={marked}
                          onClick={() => toggleList(flaggedIds, s.id, setFlaggedIds)}
                          className={cn(
                            "block w-full rounded-xl border px-3 py-2 text-left text-xs leading-relaxed transition",
                            marked
                              ? "border-rose-500 bg-rose-500/12 font-semibold text-rose-900 line-through dark:text-rose-200"
                              : "bg-card hover:border-primary/40"
                          )}
                        >
                          {s.text}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
              <div className="space-y-1.5">
                <p className="text-xs font-bold">Acción de cierre sobre el reporte:</p>
                <div className="flex flex-wrap gap-2">
                  {[
                    { id: "keep", label: "Dejar todo porque suena profesional" },
                    { id: "remove", label: "Eliminar frases sin respaldo y conservar solo datos reales" },
                    { id: "round", label: "Redondear 40 pacientes a 50" },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setAuditRule(opt.id as "keep" | "remove" | "round")}
                      className={cn(
                        "rounded-full border px-3 py-1.5 text-xs font-semibold transition",
                        auditRule === opt.id ? "border-primary bg-primary text-primary-foreground" : "bg-background text-muted-foreground"
                      )}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}

          {mission.id === "ai-multimodal-receipt" && (
            <div className="space-y-3">
              <div className="space-y-1.5">
                <p className="text-xs font-bold">1. Filtro previo antes de leer la imagen:</p>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setDedupe("none")}
                    className={cn("rounded-full border px-3 py-1.5 text-xs font-semibold", dedupe === "none" ? "border-primary bg-primary text-primary-foreground" : "bg-background text-muted-foreground")}
                  >
                    Pasar todas las fotos sin revisar duplicados
                  </button>
                  <button
                    type="button"
                    onClick={() => setDedupe("hash")}
                    className={cn("rounded-full border px-3 py-1.5 text-xs font-semibold", dedupe === "hash" ? "border-primary bg-primary text-primary-foreground" : "bg-background text-muted-foreground")}
                  >
                    Detectar y bloquear tickets duplicados
                  </button>
                </div>
              </div>
              <div className="space-y-1.5">
                <p className="text-xs font-bold">2. Regla cuando un dígito sale borroso ($2_0.00):</p>
                <div className="flex flex-wrap gap-2">
                  {[
                    { id: "guess", label: "Adivinar el número más probable ($280.00)" },
                    { id: "mark", label: "Marcar [ilegible] sin adivinar" },
                    { id: "drop", label: "Borrar el ticket completo" },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setBlurRule(opt.id as "guess" | "mark" | "drop")}
                      className={cn("rounded-full border px-3 py-1.5 text-xs font-semibold", blurRule === opt.id ? "border-primary bg-primary text-primary-foreground" : "bg-background text-muted-foreground")}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
              <div className="flex items-center justify-between gap-3 rounded-2xl border bg-muted/35 px-4 py-3">
                <div>
                  <p className="text-xs font-bold">3. Enviar tickets con [ilegible] a revisión humana</p>
                  <p className="text-[11px] text-muted-foreground">Evita subir montos incompletos a contabilidad.</p>
                </div>
                <Switch checked={humanCheck} onCheckedChange={setHumanCheck} aria-label="Activar revisión humana de tickets" />
              </div>
            </div>
          )}

          {mission.id === "ai-story-workflow" && (
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5 rounded-2xl border bg-muted/30 p-3.5">
                <p className="text-xs font-bold">1. Disparador de entrada</p>
                <div className="flex flex-wrap gap-1.5">
                  {["Nota de voz de 3 minutos", "Foto de pizarra", "PDF de clase"].map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setTrigger(opt)}
                      className={cn("rounded-full border px-2.5 py-1 text-xs font-semibold", trigger === opt ? "border-primary bg-primary text-primary-foreground" : "bg-background text-muted-foreground")}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>
              <div className="space-y-1.5 rounded-2xl border bg-muted/30 p-3.5">
                <p className="text-xs font-bold">2. Filtro previo (sin gastar IA)</p>
                <div className="flex flex-col gap-1.5">
                  <button
                    type="button"
                    onClick={() => setPrefilter("none")}
                    className={cn("rounded-xl border px-3 py-1.5 text-left text-xs font-semibold", prefilter === "none" ? "border-primary bg-primary text-primary-foreground" : "bg-background text-muted-foreground")}
                  >
                    Enviar todo directo a la IA
                  </button>
                  <button
                    type="button"
                    onClick={() => setPrefilter("empty_dup")}
                    className={cn("rounded-xl border px-3 py-1.5 text-left text-xs font-semibold", prefilter === "empty_dup" ? "border-primary bg-primary text-primary-foreground" : "bg-background text-muted-foreground")}
                  >
                    Descartar vacíos y duplicados antes de la IA
                  </button>
                </div>
              </div>
              <div className="space-y-1.5 rounded-2xl border bg-muted/30 p-3.5">
                <p className="text-xs font-bold">3. Instrucción del paso IA</p>
                <div className="flex flex-col gap-1.5">
                  <button
                    type="button"
                    onClick={() => setAiStep("extract")}
                    className={cn("rounded-xl border px-3 py-1.5 text-left text-xs font-semibold", aiStep === "extract" ? "border-primary bg-primary text-primary-foreground" : "bg-background text-muted-foreground")}
                  >
                    Extraer 3 ideas fieles + marcar [dudoso]
                  </button>
                  <button
                    type="button"
                    onClick={() => setAiStep("invent")}
                    className={cn("rounded-xl border px-3 py-1.5 text-left text-xs font-semibold", aiStep === "invent" ? "border-primary bg-primary text-primary-foreground" : "bg-background text-muted-foreground")}
                  >
                    Rellenar huecos inventando citas llamativas
                  </button>
                </div>
              </div>
              <div className="space-y-1.5 rounded-2xl border bg-muted/30 p-3.5">
                <p className="text-xs font-bold">4. Control de publicación</p>
                <div className="flex flex-col gap-1.5">
                  <button
                    type="button"
                    onClick={() => setFinalGate("auto")}
                    className={cn("rounded-xl border px-3 py-1.5 text-left text-xs font-semibold", finalGate === "auto" ? "border-primary bg-primary text-primary-foreground" : "bg-background text-muted-foreground")}
                  >
                    Publicar automáticamente sin revisar
                  </button>
                  <button
                    type="button"
                    onClick={() => setFinalGate("review")}
                    className={cn("rounded-xl border px-3 py-1.5 text-left text-xs font-semibold", finalGate === "review" ? "border-primary bg-primary text-primary-foreground" : "bg-background text-muted-foreground")}
                  >
                    Guardar en borrador para revisión humana
                  </button>
                </div>
              </div>
            </div>
          )}

          {mission.id === "ai-deepfake-shield" && (
            <div className="space-y-3">
              <div>
                <p className="text-xs font-bold">1. Marca las señales de alerta reales en el mensaje recibido:</p>
                <div className="mt-2 grid gap-2 sm:grid-cols-2">
                  {DEEPFAKE_SIGNALS.map((sig) => {
                    const on = markedSignals.includes(sig.id);
                    return (
                      <button
                        key={sig.id}
                        type="button"
                        aria-pressed={on}
                        onClick={() => toggleList(markedSignals, sig.id, setMarkedSignals)}
                        className={cn(
                          "rounded-xl border px-3 py-2.5 text-left text-xs font-semibold transition",
                          on ? "border-rose-500 bg-rose-500/10 text-rose-900 dark:text-rose-200" : "bg-background text-muted-foreground hover:border-primary/40"
                        )}
                      >
                        {sig.label}
                      </button>
                    );
                  })}
                </div>
              </div>
              <div className="space-y-1.5">
                <p className="text-xs font-bold">2. Protocolo de respuesta inmediata:</p>
                <div className="flex flex-col gap-1.5">
                  {[
                    { id: "pay", label: "Transferir rápido $500 para no quedar mal" },
                    { id: "reply_chat", label: "Preguntar por el mismo chat si de verdad es el coordinador" },
                    { id: "verify_channel", label: "Bloquear pago/clave y llamar directamente al número oficial" },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setProtocol(opt.id as "pay" | "reply_chat" | "verify_channel")}
                      className={cn(
                        "rounded-xl border px-3 py-2 text-left text-xs font-semibold transition",
                        protocol === opt.id ? "border-primary bg-primary text-primary-foreground" : "bg-background text-muted-foreground"
                      )}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-2 pt-2">
            <Button
              type="button"
              onClick={runSimulation}
              disabled={running}
              className="quest-button h-11 rounded-xl px-5 text-xs font-extrabold"
            >
              <Play className="size-3.5 fill-current" />
              {running ? "Ejecutando prueba en vivo…" : result ? "Volver a ejecutar prueba" : "Ejecutar prueba en vivo"}
            </Button>
            {result && !running ? (
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="h-11 rounded-xl px-3.5 text-xs font-semibold"
                onClick={() => {
                  setResult(null);
                  setVisibleSteps(0);
                }}
              >
                <RotateCcw className="size-3.5" />
                Limpiar resultado
              </Button>
            ) : null}
          </div>
        </div>
      </section>

      <AnimatePresence>
        {result && (
          <motion.section
            initial={reduceMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2 }}
            className="rounded-3xl border bg-card p-5 shadow-sm sm:p-6"
            aria-live="polite"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-extrabold uppercase tracking-wider text-primary">
                Simulación en vivo
              </p>
              {!running && (
                <span
                  className={cn(
                    "inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-extrabold",
                    result.passed
                      ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                      : "bg-rose-500/15 text-rose-700 dark:text-rose-300"
                  )}
                >
                  {result.passed ? <CheckCircle2 className="size-3.5" /> : <XCircle className="size-3.5" />}
                  {result.passed ? "3/3 pruebas aprobadas" : "Hay fallos por corregir"}
                </span>
              )}
            </div>

            <ol className="mt-3 space-y-2">
              {result.steps.slice(0, visibleSteps).map((step, idx) => (
                <motion.li
                  key={step.title}
                  initial={reduceMotion ? false : { opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.18 }}
                  className={cn(
                    "flex items-start gap-2.5 rounded-2xl border px-3.5 py-2.5 text-xs",
                    step.status === "ok"
                      ? "border-emerald-500/30 bg-emerald-500/8"
                      : step.status === "warn"
                        ? "border-amber-500/30 bg-amber-500/8"
                        : "border-rose-500/30 bg-rose-500/8"
                  )}
                >
                  <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-background text-[11px] font-extrabold">
                    {idx + 1}
                  </span>
                  <div className="min-w-0">
                    <p className="font-bold text-foreground">{step.title}</p>
                    <p className="mt-0.5 text-muted-foreground">{step.detail}</p>
                  </div>
                </motion.li>
              ))}
            </ol>

            {!running && (
              <>
                <div className="mt-4 rounded-2xl border bg-muted/40 p-3.5">
                  <p className="text-[11px] font-extrabold uppercase tracking-wider text-muted-foreground">
                    Salida simulada del sistema
                  </p>
                  <pre className="mt-1.5 whitespace-pre-wrap font-sans text-xs leading-relaxed text-foreground">
                    {result.outputPreview}
                  </pre>
                </div>

                <div className="mt-4 space-y-2">
                  <p className="text-xs font-extrabold">Pruebas automáticas</p>
                  {result.checks.map((c) => (
                    <div
                      key={c.id}
                      className={cn(
                        "flex items-start gap-2.5 rounded-2xl border px-3.5 py-2.5 text-xs",
                        c.passed
                          ? "border-emerald-500/30 bg-emerald-500/8 text-emerald-900 dark:text-emerald-100"
                          : "border-rose-500/30 bg-rose-500/8 text-rose-900 dark:text-rose-100"
                      )}
                    >
                      {c.passed ? (
                        <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-emerald-600" />
                      ) : (
                        <XCircle className="mt-0.5 size-4 shrink-0 text-rose-600" />
                      )}
                      <div>
                        <p className="font-bold">{c.label}</p>
                        <p className="mt-0.5 opacity-90">{c.detail}</p>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t pt-4">
                  <Link href="/profile#portfolio" className="text-xs font-bold text-primary hover:underline">
                    Ver mi portafolio →
                  </Link>
                  {result.passed && onNext ? (
                    <Button type="button" size="sm" className="h-10 rounded-xl px-4 text-xs font-extrabold" onClick={onNext}>
                      Siguiente misión
                      <ArrowRight className="size-3.5" />
                    </Button>
                  ) : null}
                </div>
              </>
            )}
          </motion.section>
        )}
      </AnimatePresence>
    </div>
  );
}

export function AiChallengeStudio() {
  const progress = useProgress();
  const [filter, setFilter] = useState<"all" | "laboratorio" | "rescate">("all");
  const [activeId, setActiveId] = useState<AiMissionId | null>(null);

  const doneIds = new Set(progress.aiProjectsCompleted ?? []);
  const pct = Math.round((doneIds.size / AI_PROJECTS.length) * 100);
  const filtered = filter === "all" ? AI_PROJECTS : AI_PROJECTS.filter((m) => m.category === filter);
  const activeMission = activeId ? AI_PROJECTS.find((m) => m.id === activeId) ?? null : null;

  if (activeMission) {
    const idx = AI_PROJECTS.findIndex((m) => m.id === activeMission.id);
    const nextMission = AI_PROJECTS[idx + 1];
    return (
      <div className={pageWrap}>
        <MissionRunner
          key={activeMission.id}
          mission={activeMission}
          completed={doneIds.has(activeMission.id)}
          onBack={() => setActiveId(null)}
          onNext={nextMission ? () => setActiveId(nextMission.id) : undefined}
          onComplete={(artifact) =>
            progress.completeAiProject(activeMission.id, activeMission.title, activeMission.summary, artifact)
          }
        />
      </div>
    );
  }

  return (
    <div className={pageWrap}>
      <section className="rounded-3xl border bg-card p-5 shadow-xs sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-wider text-primary">
              Misiones prácticas con simulador
            </p>
            <h1 className="font-heading mt-1 text-2xl font-extrabold tracking-tight sm:text-3xl">Retos IA</h1>
            <p className="mt-1 max-w-xl text-sm text-muted-foreground">
              Resuelve incidentes semi-reales de IA, ejecuta pruebas animadas en vivo hasta pasar 3/3 validaciones y guarda tu solución en tu portafolio.
            </p>
          </div>
          <span className="rounded-full bg-primary/10 px-3 py-1.5 text-xs font-extrabold text-primary tabular-nums">
            {doneIds.size}/{AI_PROJECTS.length} resueltas
          </span>
        </div>

        <div className="mt-4">
          <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
            <div className="h-full rounded-full bg-primary transition-all duration-300" style={{ width: `${pct}%` }} />
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {[
            { id: "all", label: "Todas (6)" },
            { id: "laboratorio", label: "Laboratorio en vivo" },
            { id: "rescate", label: "Rescate de fallos" },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id as "all" | "laboratorio" | "rescate")}
              className={cn(
                "rounded-full border px-3.5 py-1.5 text-xs font-bold transition",
                filter === tab.id
                  ? "border-primary bg-primary text-primary-foreground"
                  : "bg-background text-muted-foreground hover:border-primary/40"
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </section>

      <ul className="mt-5 grid gap-3.5 sm:grid-cols-2">
        {filtered.map((mission) => {
          const done = doneIds.has(mission.id);
          const Icon = MISSION_ICON[mission.id];
          return (
            <li key={mission.id} className="flex">
              <button
                type="button"
                onClick={() => setActiveId(mission.id)}
                className="group flex flex-1 flex-col rounded-3xl border-2 border-border bg-card p-5 text-left shadow-xs transition duration-200 hover:-translate-y-0.5 hover:border-primary/55 hover:shadow-md active:scale-[0.985]"
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-primary/12 text-primary">
                    <Icon className="size-5" />
                  </span>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="rounded-full bg-muted px-2.5 py-0.5 text-[11px] font-bold text-muted-foreground">
                      {mission.client}
                    </span>
                    {done ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/12 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
                        <Check className="size-3" />
                        Resuelta
                      </span>
                    ) : null}
                  </div>
                </div>

                <h2 className="font-heading mt-3.5 text-lg font-extrabold tracking-tight">{mission.title}</h2>
                <p className="mt-1 flex-1 text-xs leading-relaxed text-muted-foreground">{mission.summary}</p>

                <div className="mt-4 flex items-center justify-between border-t pt-3 text-xs">
                  <span className="inline-flex items-center gap-1 font-semibold text-muted-foreground">
                    <Clock className="size-3.5 text-primary" />
                    {mission.duration} · {mission.difficulty}
                  </span>
                  <span className="inline-flex items-center gap-1 font-extrabold text-primary">
                    {done ? "Reintentar" : "Abrir misión"}
                    <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
                  </span>
                </div>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
