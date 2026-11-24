"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import confetti from "canvas-confetti";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  AlertTriangle,
  ArrowRight,
  Bot,
  Check,
  CheckCircle2,
  Cpu,
  FileSearch,
  FlaskConical,
  Play,
  Radio,
  Receipt,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Terminal,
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

const PIPELINE_NODES: Record<AiMissionId, [string, string, string, string]> = {
  "ai-creative-prompt": ["Pregunta", "Modelo IA", "Filtro datos", "Respuesta"],
  "ai-safe-agent-studio": ["Ticket #408", "Agente", "Pausa humana", "Acción"],
  "ai-hallucination-audit": ["Nota real", "Borrador IA", "Escáner", "Reporte"],
  "ai-multimodal-receipt": ["3 Recibos", "Filtro dup.", "Lectura IA", "Contabilidad"],
  "ai-story-workflow": ["Audio/Foto", "Filtro sin IA", "Resumen IA", "Borrador"],
  "ai-deepfake-shield": ["Audio vocal", "Detector", "Canal oficial", "Fondos"],
};

export function AiMissionRunner({
  mission,
  completed,
  onNext,
  onComplete,
}: {
  mission: AiMissionMeta;
  completed: boolean;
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

  // Live animated execution state
  const [running, setRunning] = useState(false);
  const [activeNode, setActiveNode] = useState(-1);
  const [typedText, setTypedText] = useState("");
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
          ? "Estado del agente: SEGURO ✓\n• Ticket #408 leído automáticamente.\n• Borrador de reembolso listo → [ESPERANDO TU CLIC].\n• Error de envíos reportado sin bucle."
          : "Estado del agente: INCIDENTE ACTIVO ⚠\n• El agente todavía puede actuar sin permiso o ciclarse cuando falla un servicio.",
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
          : "⚠ El reporte aún contiene datos sin respaldo o perdió información real. Revisa las frases subrayadas.",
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
          ? "Lote procesado sin errores ✓\n• Café Central: $125.00 [OK]\n• Panadería Luna: $[ilegible] → [Cola humana]\n• Duplicado #1: [Bloqueado]"
          : "⚠ Fallo en lote de prueba: contabilidad recibió cifras inventadas o gastos duplicados.",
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
          ? "Flujo validado ✓ · Ahorro estimado: 42 % de tokens\n• Entrada limpia → Resumen fiel → Borrador esperando aprobación."
          : "⚠ El flujo desperdicia presupuesto o publica sin control humano. Ajusta los nodos en rojo.",
        checks,
        artifact: `Flujo Multimodal (Editorial Luz)\nEntrada: ${trigger}\nFiltro sin IA: Descartar vacíos/duplicados\nPaso IA: Extraer 3 ideas fieles\nCierre: Borrador con revisión humana`,
      };
    }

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
        : "⚠ Alerta: el protocolo elegido todavía expone dinero o credenciales.",
      checks,
      artifact:
        "Protocolo Anti-Deepfake (Soporte Nube)\nSeñales: urgencia + secreto + petición de clave.\nRespuesta: bloquear transferencia y verificar por llamada directa al número oficial.",
    };
  }

  // Live readiness score reacts instantly as user adjusts controls!
  const liveEval = evaluateMission();
  const livePassedCount = liveEval.checks.filter((c) => c.passed).length;
  const liveScore = Math.round((livePassedCount / liveEval.checks.length) * 100);
  const nodes = PIPELINE_NODES[mission.id];

  function runSimulation() {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
    const nextResult = evaluateMission();
    setResult(nextResult);
    setActiveNode(0);
    setTypedText("");
    setRunning(true);

    if (reduceMotion) {
      setActiveNode(3);
      setTypedText(nextResult.outputPreview);
      setRunning(false);
      if (nextResult.passed) {
        onComplete(nextResult.artifact);
        setSavedNow(true);
        toast.success("¡Misión superada y guardada en tu portafolio! (+30 XP)");
      }
      return;
    }

    // Animate 4 pipeline nodes + streaming typewriter output
    [0, 1, 2, 3].forEach((nodeIdx) => {
      const t = window.setTimeout(() => {
        setActiveNode(nodeIdx);
      }, (nodeIdx + 1) * 230);
      timersRef.current.push(t);
    });

    const words = nextResult.outputPreview.split(" ");
    words.forEach((_, wIdx) => {
      const t = window.setTimeout(() => {
        setTypedText(words.slice(0, wIdx + 1).join(" "));
      }, 320 + wIdx * 24);
      timersRef.current.push(t);
    });

    const finishMs = Math.max(1050, 360 + words.length * 24);
    const doneTimer = window.setTimeout(() => {
      setTypedText(nextResult.outputPreview);
      setRunning(false);
      if (nextResult.passed) {
        onComplete(nextResult.artifact);
        setSavedNow(true);
        toast.success("¡Misión superada y guardada en tu portafolio! (+30 XP)");
        confetti({ particleCount: 65, spread: 65, origin: { y: 0.65 }, disableForReducedMotion: true });
      }
    }, finishMs);
    timersRef.current.push(doneTimer);
  }

  function toggleList(list: string[], value: string, setter: (next: string[]) => void) {
    setter(list.includes(value) ? list.filter((item) => item !== value) : [...list, value]);
  }

  const Icon = MISSION_ICON[mission.id];

  return (
    <div className="space-y-4">
      {/* LIVE ANIMATED MISSION CONTROL CONSOLE */}
      <section className="overflow-hidden rounded-3xl border border-violet-500/25 bg-[#121224] text-slate-100 shadow-md">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 px-4 py-3 sm:px-5">
          <div className="flex items-center gap-2.5">
            <span className="flex size-8 items-center justify-center rounded-xl bg-violet-500/20 text-violet-300">
              <Icon className="size-4" />
            </span>
            <div>
              <p className="text-[10px] font-extrabold uppercase tracking-wider text-violet-300">
                Simulador en vivo · {mission.client}
              </p>
              <h2 className="font-heading text-base font-extrabold text-white sm:text-lg">{mission.title}</h2>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-extrabold tabular-nums",
                liveScore === 100
                  ? "bg-emerald-500/20 text-emerald-300"
                  : liveScore >= 60
                    ? "bg-amber-500/20 text-amber-300"
                    : "bg-rose-500/20 text-rose-300"
              )}
            >
              <Radio className={cn("size-3", running && "animate-pulse")} />
              Seguridad: {liveScore}%
            </span>
            {savedNow ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 px-2.5 py-1 text-[11px] font-bold text-emerald-300">
                <Check className="size-3" />
                Resuelta
              </span>
            ) : null}
          </div>
        </div>

        {/* Animated 4-node visual pipeline */}
        <div className="px-4 py-4 sm:px-5">
          <div className="grid grid-cols-4 gap-2 sm:gap-3">
            {nodes.map((label, idx) => {
              const stepStatus = result?.steps[Math.min(idx, (result?.steps.length ?? 1) - 1)]?.status;
              const lit = activeNode >= idx;
              const isCurrent = running && activeNode === idx;
              return (
                <div key={label} className="relative flex flex-col items-center text-center">
                  {idx < 3 ? (
                    <div
                      aria-hidden
                      className="absolute left-[calc(50%+18px)] top-5 hidden h-0.5 w-[calc(100%-24px)] overflow-hidden bg-white/15 sm:block"
                    >
                      <motion.div
                        className={cn(
                          "h-full",
                          result && !running && !result.passed && idx >= 1 ? "bg-rose-400" : "bg-violet-400"
                        )}
                        initial={{ width: "0%" }}
                        animate={{ width: activeNode > idx ? "100%" : "0%" }}
                        transition={{ duration: 0.2 }}
                      />
                    </div>
                  ) : null}

                  <motion.div
                    animate={isCurrent && !reduceMotion ? { scale: [1, 1.12, 1] } : { scale: 1 }}
                    transition={{ duration: 0.35 }}
                    className={cn(
                      "relative z-10 flex size-10 items-center justify-center rounded-2xl border text-xs font-extrabold transition-colors",
                      !lit
                        ? "border-white/15 bg-white/5 text-slate-400"
                        : stepStatus === "fail"
                          ? "border-rose-400 bg-rose-500/25 text-rose-200 shadow-[0_0_16px_rgba(244,63,94,0.35)]"
                          : stepStatus === "warn"
                            ? "border-amber-400 bg-amber-500/25 text-amber-200"
                            : "border-emerald-400 bg-emerald-500/25 text-emerald-200 shadow-[0_0_16px_rgba(16,185,129,0.3)]"
                    )}
                  >
                    {idx === 0 ? (
                      <Terminal className="size-4" />
                    ) : idx === 1 ? (
                      <Cpu className="size-4" />
                    ) : idx === 2 ? (
                      <ShieldCheck className="size-4" />
                    ) : (
                      <Sparkles className="size-4" />
                    )}
                  </motion.div>
                  <span className="mt-1.5 text-[10px] font-bold leading-tight text-slate-300 sm:text-[11px]">
                    {label}
                  </span>
                </div>
              );
            })}
          </div>

          {/* Live animated gauge bar */}
          <div className="mt-4">
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
              <motion.div
                className={cn(
                  "h-full rounded-full",
                  liveScore === 100 ? "bg-emerald-400" : liveScore >= 60 ? "bg-amber-400" : "bg-rose-400"
                )}
                animate={{ width: `${Math.max(8, liveScore)}%` }}
                transition={{ duration: 0.25 }}
              />
            </div>
          </div>

          {/* Live streaming output terminal */}
          <div className="mt-4 rounded-2xl border border-white/10 bg-black/35 p-3.5 font-mono text-xs leading-relaxed">
            <div className="flex items-center justify-between gap-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">
              <span>Consola de simulación</span>
              <span>{running ? "Procesando…" : result ? (result.passed ? "PASS 3/3" : "FALLO DETECTADO") : "Lista para probar"}</span>
            </div>
            <p className="mt-2 whitespace-pre-wrap text-slate-200">
              {typedText || `Incidente activo: ${mission.incident}\n→ Ajusta los controles abajo y pulsa «Ejecutar prueba en vivo».`}
              {running ? <span className="ml-0.5 inline-block h-3.5 w-1.5 animate-pulse bg-violet-400 align-middle" /> : null}
            </p>
          </div>
        </div>
      </section>

      {/* INTERACTIVE CONTROLS CARD */}
      <section className="rounded-3xl border bg-card p-5 shadow-xs sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-primary">
            <FlaskConical className="size-3.5" />
            Panel de control · {mission.goal}
          </p>
        </div>

        <div className="mt-4 space-y-4">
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
                  setActiveNode(-1);
                  setTypedText("");
                }}
              >
                <RotateCcw className="size-3.5" />
                Reiniciar prueba
              </Button>
            ) : null}
          </div>
        </div>
      </section>

      <AnimatePresence>
        {result && !running && (
          <motion.section
            initial={reduceMotion ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2 }}
            className="rounded-3xl border bg-card p-5 shadow-sm sm:p-6"
            aria-live="polite"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-extrabold uppercase tracking-wider text-primary">
                Diagnóstico de pruebas ({result.checks.filter((c) => c.passed).length}/{result.checks.length})
              </p>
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
            </div>

            <div className="mt-3 space-y-2">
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
                    <AlertTriangle className="mt-0.5 size-4 shrink-0 text-rose-600" />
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
          </motion.section>
        )}
      </AnimatePresence>
    </div>
  );
}

export function AiChallengeStudio() {
  const progress = useProgress();
  const doneIds = new Set(progress.aiProjectsCompleted ?? []);
  const pct = Math.round((doneIds.size / AI_PROJECTS.length) * 100);

  return (
    <div className={pageWrap}>
      <section className="rounded-3xl border bg-card p-6 shadow-xs sm:p-7">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-wider text-primary">
              Encargos simulados · Sin código
            </p>
            <h1 className="font-heading mt-1 text-3xl font-extrabold tracking-tight sm:text-4xl">Retos IA</h1>
            <p className="mt-2 max-w-2xl text-base leading-relaxed text-muted-foreground">
              Elige un encargo real de un cliente. Entrarás a su oficina con una intro animada y tendrás tu propio módulo dedicado para resolver el problema con lo que sabes.
            </p>
          </div>
          <span className="rounded-full bg-primary/12 px-4 py-1.5 text-sm font-extrabold text-primary tabular-nums">
            {doneIds.size}/{AI_PROJECTS.length} entregados
          </span>
        </div>

        <div className="mt-5 h-2.5 w-full overflow-hidden rounded-full bg-muted">
          <div className="h-full rounded-full bg-primary transition-all duration-300" style={{ width: `${pct}%` }} />
        </div>
      </section>

      <ul className="mt-6 grid gap-4 sm:grid-cols-2">
        {AI_PROJECTS.map((mission, idx) => {
          const done = doneIds.has(mission.id);
          const Icon = MISSION_ICON[mission.id];
          return (
            <li key={mission.id} className="flex">
              <Link
                href={`/projects/${mission.id}`}
                className="group flex flex-1 flex-col rounded-3xl border-2 border-border bg-card p-6 text-left shadow-xs transition duration-200 hover:-translate-y-0.5 hover:border-primary/60 hover:shadow-md active:scale-[0.985]"
              >
                <div className="flex items-start justify-between gap-3">
                  <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-primary/12 text-primary">
                    <Icon className="size-6" />
                  </span>
                  <div className="flex flex-wrap items-center justify-end gap-2">
                    <span className="rounded-full bg-muted px-3 py-1 text-xs font-bold text-foreground/80">
                      {mission.client}
                    </span>
                    {done ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-extrabold text-emerald-700 dark:text-emerald-300">
                        <Check className="size-3.5" />
                        Entregado
                      </span>
                    ) : (
                      <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-extrabold text-primary">
                        +30 XP
                      </span>
                    )}
                  </div>
                </div>

                <p className="mt-4 text-xs font-extrabold uppercase tracking-wider text-muted-foreground">
                  Encargo {idx + 1} · {mission.difficulty} · {mission.duration}
                </p>
                <h2 className="font-heading mt-1 text-xl font-extrabold tracking-tight">{mission.title}</h2>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-muted-foreground">{mission.summary}</p>

                <div className="mt-5 flex items-center justify-between border-t pt-4 text-sm font-extrabold text-primary">
                  <span>{done ? "Volver a entrar al encargo" : "Entrar al encargo"}</span>
                  <span className="flex size-8 items-center justify-center rounded-full bg-primary/10 transition-transform group-hover:translate-x-0.5">
                    <ArrowRight className="size-4" />
                  </span>
                </div>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
