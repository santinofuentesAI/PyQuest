"use client";

import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ShieldCheck, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

function AiMiniBot({ mood, x = 328, y = 108 }: { mood: "happy" | "think" | "alert"; x?: number; y?: number }) {
  const eyeColor = mood === "alert" ? "#fb7185" : mood === "think" ? "#fbbf24" : "#38bdf8";
  return (
    <g transform={`translate(${x}, ${y})`}>
      <line x1="18" y1="-6" x2="18" y2="2" stroke="#94a3b8" strokeWidth="2.5" strokeLinecap="round" />
      <circle cx="18" cy="-8" r="3" fill={eyeColor} />
      <rect x="0" y="2" width="36" height="28" rx="10" fill="#e2e8f0" stroke="#94a3b8" strokeWidth="1.5" />
      <rect x="4" y="6" width="28" height="20" rx="7" fill="#0f172a" />
      {mood === "alert" ? (
        <>
          <text x="12" y="19" textAnchor="middle" fill={eyeColor} fontSize="10" fontWeight="900">!</text>
          <text x="24" y="19" textAnchor="middle" fill={eyeColor} fontSize="10" fontWeight="900">!</text>
        </>
      ) : (
        <>
          <circle cx="12" cy="15" r="2.7" fill={eyeColor} />
          <circle cx="24" cy="15" r="2.7" fill={eyeColor} />
        </>
      )}
      {mood === "happy" && (
        <path d="M13 20 Q18 24 23 20" stroke="#34d399" strokeWidth="2" fill="none" strokeLinecap="round" />
      )}
      {mood === "think" && (
        <line x1="13" y1="21" x2="23" y2="21" stroke="#fbbf24" strokeWidth="2" strokeLinecap="round" />
      )}
      {mood === "alert" && (
        <path d="M13 22 Q18 18 23 22" stroke="#fb7185" strokeWidth="2" fill="none" strokeLinecap="round" />
      )}
    </g>
  );
}

function moduleForLesson(lessonId: string): "ag1" | "ag2" | "ag3" | "ag4" | "ag5" | "ag6" {
  if (lessonId.startsWith("ag2")) return "ag2";
  if (lessonId.startsWith("ag3")) return "ag3";
  if (lessonId.startsWith("ag4")) return "ag4";
  if (lessonId.startsWith("ag5")) return "ag5";
  if (lessonId.startsWith("ag6")) return "ag6";
  return "ag1";
}

export function AiInteractiveSvg({ lessonId }: { lessonId: string }) {
  const reduce = useReducedMotion();
  const mod = moduleForLesson(lessonId);

  // ag1 state: temperature slider
  const [temp, setTemp] = useState(0.2);

  // ag2 state: prompt parts toggles
  const [parts, setParts] = useState({ rol: true, tarea: true, evidencia: false, formato: false });
  const activePartCount = Object.values(parts).filter(Boolean).length;
  const promptScore = activePartCount * 25;

  // ag3 state: active agent step
  const [agentStep, setAgentStep] = useState(0);
  const agentSteps = [
    { label: "Pensar", detail: "Analiza la meta y decide si necesita ayuda." },
    { label: "Herramienta", detail: "Llama a una acción (buscar, leer agenda)." },
    { label: "Resultado", detail: "Lee el dato real antes de responder." },
    { label: "Permiso", detail: "Pide confirmación humana antes de enviar." },
  ];

  // ag4 state: multimodal input
  const [modality, setModality] = useState<"foto" | "pdf" | "audio">("foto");
  const modalityInfo = {
    foto: { title: "Foto → Píxeles", note: "Detecta objetos y texto visible; puede fallar con detalles borrosos." },
    pdf: { title: "PDF → Páginas", note: "Extrae tablas y cláusulas; siempre conviene verificar cifras clave." },
    audio: { title: "Audio → Onda", note: "Transcribe voz a texto; puede confundir acentos o ruido de fondo." },
  }[modality];

  // ag5 state: simulate error fallback
  const [simError, setSimError] = useState(false);

  // ag6 state: security shields
  const [hidePii, setHidePii] = useState(false);
  const [blockInject, setBlockInject] = useState(false);
  const safeScore = (hidePii ? 50 : 0) + (blockInject ? 50 : 0);

  // ag1 probabilities based on temperature
  const probs =
    temp < 0.4
      ? [
          { word: "capital", pct: 86 },
          { word: "ciudad", pct: 10 },
          { word: "historia", pct: 4 },
        ]
      : temp < 0.85
        ? [
            { word: "capital", pct: 58 },
            { word: "ciudad", pct: 28 },
            { word: "historia", pct: 14 },
          ]
        : [
            { word: "capital", pct: 34 },
            { word: "ciudad", pct: 35 },
            { word: "historia", pct: 31 },
          ];

  return (
    <div className="space-y-2.5 rounded-2xl border border-primary/20 bg-primary/[0.03] p-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-primary">
          <Sparkles className="size-3.5" />
          Animación interactiva
        </p>
        <span className="text-[11px] font-bold text-muted-foreground">
          {mod === "ag1" && `Temperatura: ${temp.toFixed(1)}`}
          {mod === "ag2" && `Calidad del prompt: ${promptScore}%`}
          {mod === "ag3" && `Paso ${agentStep + 1}/4: ${agentSteps[agentStep].label}`}
          {mod === "ag4" && modalityInfo.title}
          {mod === "ag5" && (simError ? "Modo: Ruta de respaldo" : "Modo: Flujo normal")}
          {mod === "ag6" && `Escudo activo: ${safeScore}%`}
        </span>
      </div>

      <div className="overflow-hidden rounded-2xl border border-primary/15 bg-[#0f1024] p-2 shadow-inner">
        <svg
          viewBox="0 0 380 148"
          className="mx-auto block h-auto w-full max-w-[30rem]"
          role="img"
          aria-label="Diagrama animado interactivo de inteligencia artificial"
        >
          <defs>
            <linearGradient id="ai-purple" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#8b5cf6" />
              <stop offset="100%" stopColor="#6366f1" />
            </linearGradient>
            <linearGradient id="ai-green" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#10b981" />
              <stop offset="100%" stopColor="#34d399" />
            </linearGradient>
            <pattern id="ai-dots" width="18" height="18" patternUnits="userSpaceOnUse">
              <circle cx="2" cy="2" r="0.9" fill="#334155" opacity="0.45" />
            </pattern>
          </defs>

          <rect x="0" y="0" width="380" height="148" rx="14" fill="url(#ai-dots)" />

          {/* ag1: Next token + temperature */}
          {mod === "ag1" && (
            <g>
              <text x="16" y="22" fill="#a78bfa" fontSize="10" fontWeight="800" letterSpacing="0.7">
                {temp < 0.4 ? "PRECISO: SIEMPRE ELIGE LA MÁS PROBABLE" : temp < 0.85 ? "EQUILIBRADO: VARÍA UN POCO" : "CREATIVO: ARRIÉSGATE CON OTRAS"}
              </text>
              <rect x="16" y="42" width="126" height="44" rx="12" fill="#1e1b4b" stroke="#8b5cf6" strokeWidth="2" />
              <text x="79" y="61" textAnchor="middle" fill="#c4b5fd" fontSize="9" fontWeight="700">frase</text>
              <text x="79" y="76" textAnchor="middle" fill="#fff" fontSize="11" fontWeight="800" fontFamily="monospace">
                &quot;La ___ de&quot;
              </text>

              <motion.line
                x1="146"
                y1="64"
                x2="178"
                y2="64"
                stroke="#34d399"
                strokeWidth="3"
                strokeDasharray="5 5"
                animate={reduce ? undefined : { strokeDashoffset: [0, -20] }}
                transition={{ duration: 0.9, repeat: Infinity, ease: "linear" }}
              />

              {probs.map((item, idx) => {
                const y = 38 + idx * 32;
                const barW = Math.max(8, (item.pct / 100) * 110);
                return (
                  <g key={item.word}>
                    <text x="184" y={y + 14} fill="#e2e8f0" fontSize="10.5" fontWeight="700" fontFamily="monospace">
                      {item.word}
                    </text>
                    <rect x="242" y={y + 3} width="110" height="14" rx="7" fill="#1e293b" />
                    <motion.rect
                      x="242"
                      y={y + 3}
                      height="14"
                      rx="7"
                      fill={idx === 0 ? "#8b5cf6" : idx === 1 ? "#38bdf8" : "#34d399"}
                      initial={false}
                      animate={{ width: barW }}
                      transition={{ type: "spring", stiffness: 200, damping: 22 }}
                    />
                    <text x="358" y={y + 14} fill="#94a3b8" fontSize="9.5" fontWeight="800" fontFamily="monospace">
                      {item.pct}%
                    </text>
                  </g>
                );
              })}

              <text x="16" y="126" fill="#34d399" fontSize="10" fontWeight="700">
                La IA no busca respuestas: calcula probabilidades.
              </text>
              <AiMiniBot mood={temp > 0.8 ? "think" : "happy"} x={332} y={108} />
            </g>
          )}

          {/* ag2: 4-part prompt builder */}
          {mod === "ag2" && (
            <g>
              <text x="16" y="22" fill="#a78bfa" fontSize="10" fontWeight="800" letterSpacing="0.7">
                ARMO UN PROMPT: ACTIVA LAS 4 PIEZAS
              </text>
              {[
                { key: "rol" as const, label: "Rol", x: 16, y: 38 },
                { key: "tarea" as const, label: "Tarea", x: 96, y: 38 },
                { key: "evidencia" as const, label: "Evidencia", x: 16, y: 78 },
                { key: "formato" as const, label: "Formato", x: 96, y: 78 },
              ].map((b) => {
                const on = parts[b.key];
                return (
                  <g
                    key={b.key}
                    onClick={() => setParts((prev) => ({ ...prev, [b.key]: !prev[b.key] }))}
                    style={{ cursor: "pointer" }}
                  >
                    <rect
                      x={b.x}
                      y={b.y}
                      width="74"
                      height="32"
                      rx="10"
                      fill={on ? "#4c1d95" : "#1e293b"}
                      stroke={on ? "#c4b5fd" : "#475569"}
                      strokeWidth="2"
                    />
                    <text
                      x={b.x + 37}
                      y={b.y + 20}
                      textAnchor="middle"
                      fill={on ? "#fff" : "#94a3b8"}
                      fontSize="10.5"
                      fontWeight="800"
                    >
                      {on ? "✓ " : ""}{b.label}
                    </text>
                  </g>
                );
              })}

              <motion.line
                x1="176"
                y1="74"
                x2="218"
                y2="74"
                stroke={promptScore >= 75 ? "#34d399" : "#fbbf24"}
                strokeWidth="3"
                strokeDasharray="6 5"
                animate={reduce ? undefined : { strokeDashoffset: [0, -22] }}
                transition={{ duration: 0.9, repeat: Infinity, ease: "linear" }}
              />

              <rect
                x="222"
                y="38"
                width="140"
                height="70"
                rx="14"
                fill={promptScore === 100 ? "#064e3b" : "#1e293b"}
                stroke={promptScore === 100 ? "#34d399" : promptScore >= 50 ? "#fbbf24" : "#fb7185"}
                strokeWidth="2"
              />
              <text x="292" y="59" textAnchor="middle" fill="#e2e8f0" fontSize="10" fontWeight="800">
                Calidad: {promptScore}%
              </text>
              <rect x="236" y="68" width="112" height="10" rx="5" fill="#0f172a" />
              <motion.rect
                x="236"
                y="68"
                height="10"
                rx="5"
                fill={promptScore === 100 ? "#34d399" : promptScore >= 50 ? "#fbbf24" : "#fb7185"}
                initial={false}
                animate={{ width: Math.max(8, (promptScore / 100) * 112) }}
              />
              <text x="292" y="96" textAnchor="middle" fill="#cbd5e1" fontSize="9.5" fontWeight="700">
                {promptScore === 100 ? "Claro, exacto y verificable" : promptScore >= 50 ? "Útil, falta contexto o formato" : "Respuesta vaga o genérica"}
              </text>
              <AiMiniBot mood={promptScore >= 75 ? "happy" : promptScore >= 50 ? "think" : "alert"} x={332} y={108} />
            </g>
          )}

          {/* ag3: Agent loop */}
          {mod === "ag3" && (
            <g>
              <text x="16" y="22" fill="#a78bfa" fontSize="10" fontWeight="800" letterSpacing="0.7">
                BUCLE DE UN AGENTE · TOCA CADA PASO
              </text>
              {agentSteps.map((s, idx) => {
                const cx = 56 + idx * 82;
                const active = idx === agentStep;
                return (
                  <g
                    key={s.label}
                    onClick={() => setAgentStep(idx)}
                    style={{ cursor: "pointer" }}
                  >
                    {idx < 3 && (
                      <line x1={cx + 28} y1="68" x2={cx + 54} y2="68" stroke={idx < agentStep ? "#34d399" : "#475569"} strokeWidth="2.5" />
                    )}
                    <motion.circle
                      cx={cx}
                      cy="68"
                      r={active ? 26 : 22}
                      fill={active ? "url(#ai-purple)" : idx < agentStep ? "#064e3b" : "#1e293b"}
                      stroke={active ? "#c4b5fd" : idx < agentStep ? "#34d399" : "#475569"}
                      strokeWidth="2.5"
                      animate={active && !reduce ? { scale: [1, 1.07, 1] } : undefined}
                      transition={{ duration: 1.6, repeat: Infinity }}
                      style={{ transformOrigin: `${cx}px 68px` }}
                    />
                    <text x={cx} y="65" textAnchor="middle" fill="#fff" fontSize="10" fontWeight="900">
                      {idx + 1}
                    </text>
                    <text x={cx} y="76" textAnchor="middle" fill="#e2e8f0" fontSize="7.8" fontWeight="700">
                      {s.label}
                    </text>
                  </g>
                );
              })}
              <rect x="16" y="106" width="308" height="30" rx="10" fill="#1e1b4b" stroke="#8b5cf6" strokeWidth="1.5" />
              <text x="170" y="125" textAnchor="middle" fill="#e9d5ff" fontSize="10.5" fontWeight="700">
                {agentSteps[agentStep].detail}
              </text>
              <AiMiniBot mood={agentStep === 3 ? "think" : "happy"} x={332} y={108} />
            </g>
          )}

          {/* ag4: Multimodal */}
          {mod === "ag4" && (
            <g>
              <text x="16" y="22" fill="#a78bfa" fontSize="10" fontWeight="800" letterSpacing="0.7">
                MULTIMODAL: TODO SE CONVIERTE EN PATRONES
              </text>
              {[
                { id: "foto" as const, label: "Foto", y: 38 },
                { id: "pdf" as const, label: "PDF", y: 74 },
                { id: "audio" as const, label: "Audio", y: 110 },
              ].map((m) => {
                const on = modality === m.id;
                return (
                  <g key={m.id} onClick={() => setModality(m.id)} style={{ cursor: "pointer" }}>
                    <rect
                      x="18"
                      y={m.y - 12}
                      width="84"
                      height="26"
                      rx="9"
                      fill={on ? "#4c1d95" : "#1e293b"}
                      stroke={on ? "#c4b5fd" : "#475569"}
                      strokeWidth="2"
                    />
                    <text x="60" y={m.y + 5} textAnchor="middle" fill="#fff" fontSize="10.5" fontWeight="800">
                      {m.label}
                    </text>
                    <motion.path
                      d={`M 104 ${m.y} C 145 ${m.y}, 145 74, 186 74`}
                      fill="none"
                      stroke={on ? "#34d399" : "#334155"}
                      strokeWidth={on ? 3 : 1.8}
                      strokeDasharray={on ? "5 5" : undefined}
                      animate={on && !reduce ? { strokeDashoffset: [0, -20] } : undefined}
                      transition={{ duration: 0.9, repeat: Infinity, ease: "linear" }}
                    />
                  </g>
                );
              })}
              <rect x="190" y="42" width="132" height="64" rx="16" fill="url(#ai-purple)" stroke="#c4b5fd" strokeWidth="2" />
              <text x="256" y="66" textAnchor="middle" fill="#fff" fontSize="11.5" fontWeight="900">
                {modalityInfo.title}
              </text>
              <text x="256" y="85" textAnchor="middle" fill="#ede9fe" fontSize="8.8" fontWeight="600">
                {modality === "foto" ? "objetos y texto visible" : modality === "pdf" ? "tablas y cláusulas" : "voz a texto"}
              </text>
              <AiMiniBot mood="happy" x={332} y={108} />
            </g>
          )}

          {/* ag5: Workflow + error fallback */}
          {mod === "ag5" && (
            <g>
              <text x="16" y="22" fill="#a78bfa" fontSize="10" fontWeight="800" letterSpacing="0.7">
                {simError ? "ERROR DETECTADO → PASA A REVISIÓN HUMANA" : "FLUJO AUTOMÁTICO: PASO A PASO"}
              </text>
              {[
                { label: "Disparo", x: 18, active: true },
                { label: "Regla", x: 100, active: true },
                { label: "IA", x: 182, active: !simError },
                { label: "Listo", x: 264, active: !simError },
              ].map((node, i) => (
                <g key={node.label}>
                  <rect
                    x={node.x}
                    y="44"
                    width="68"
                    height="36"
                    rx="11"
                    fill={node.active ? "#1e1b4b" : "#3f1d2e"}
                    stroke={node.active ? "#8b5cf6" : "#fb7185"}
                    strokeWidth="2"
                  />
                  <text x={node.x + 34} y="66" textAnchor="middle" fill="#fff" fontSize="10.5" fontWeight="800">
                    {node.label}
                  </text>
                  {i < 3 && (
                    <line
                      x1={node.x + 68}
                      y1="62"
                      x2={node.x + 82}
                      y2="62"
                      stroke={node.active && !simError ? "#34d399" : "#fb7185"}
                      strokeWidth="2.5"
                    />
                  )}
                </g>
              ))}

              <motion.path
                d="M 134 80 L 134 114 L 182 114"
                fill="none"
                stroke={simError ? "#fbbf24" : "#334155"}
                strokeWidth={simError ? 3 : 1.5}
                strokeDasharray="5 4"
                animate={simError && !reduce ? { strokeDashoffset: [0, -18] } : undefined}
                transition={{ duration: 0.9, repeat: Infinity, ease: "linear" }}
              />
              <rect
                x="184"
                y="98"
                width="136"
                height="32"
                rx="10"
                fill={simError ? "#451a03" : "#1e293b"}
                stroke={simError ? "#fbbf24" : "#475569"}
                strokeWidth="2"
              />
              <text x="252" y="118" textAnchor="middle" fill={simError ? "#fde68a" : "#64748b"} fontSize="10" fontWeight="800">
                Revisión humana
              </text>
              <AiMiniBot mood={simError ? "think" : "happy"} x={332} y={108} />
            </g>
          )}

          {/* ag6: Safety shields */}
          {mod === "ag6" && (
            <g>
              <text x="16" y="22" fill="#a78bfa" fontSize="10" fontWeight="800" letterSpacing="0.7">
                {safeScore === 100 ? "PROTEGIDO: DATOS Y ÓRDENES FILTRADOS" : "ACTIVA LOS ESCUDOS ANTES DE ENVIAR"}
              </text>
              <rect x="18" y="42" width="110" height="58" rx="14" fill={safeScore === 100 ? "#1e293b" : "#3f1d2e"} stroke={safeScore === 100 ? "#475569" : "#fb7185"} strokeWidth="2" />
              <text x="73" y="64" textAnchor="middle" fill="#fda4af" fontSize="9.5" fontWeight="800">Entrada riesgosa</text>
              <text x="73" y="82" textAnchor="middle" fill="#fff" fontSize="9.5" fontWeight="700" fontFamily="monospace">
                {hidePii ? "[REDACTADO]" : "ID + clave"}
              </text>

              <motion.line
                x1="130"
                y1="71"
                x2="180"
                y2="71"
                stroke={safeScore === 100 ? "#34d399" : "#fb7185"}
                strokeWidth="3"
                strokeDasharray="6 5"
                animate={reduce ? undefined : { strokeDashoffset: [0, -22] }}
                transition={{ duration: 0.9, repeat: Infinity, ease: "linear" }}
              />

              <rect
                x="184"
                y="38"
                width="136"
                height="66"
                rx="16"
                fill={safeScore === 100 ? "url(#ai-green)" : "#1e1b4b"}
                stroke={safeScore === 100 ? "#a7f3d0" : "#8b5cf6"}
                strokeWidth="2"
              />
              <text x="252" y="65" textAnchor="middle" fill={safeScore === 100 ? "#052e16" : "#fff"} fontSize="11.5" fontWeight="900">
                {safeScore === 100 ? "Escudo 100%" : `Escudo ${safeScore}%`}
              </text>
              <text x="252" y="84" textAnchor="middle" fill={safeScore === 100 ? "#064e3b" : "#c4b5fd"} fontSize="9.5" fontWeight="700">
                {blockInject ? "Trampas bloqueadas" : "Órdenes sin filtrar"}
              </text>
              <AiMiniBot mood={safeScore === 100 ? "happy" : "alert"} x={332} y={108} />
            </g>
          )}
        </svg>
      </div>

      {/* Controls right below the animated SVG */}
      {mod === "ag1" && (
        <div className="flex items-center gap-3 px-1">
          <span className="text-[11px] font-bold text-muted-foreground">Preciso</span>
          <input
            type="range"
            min={0}
            max={1.2}
            step={0.1}
            value={temp}
            onChange={(e) => setTemp(Number(e.target.value))}
            className="h-2 flex-1 cursor-pointer accent-primary"
          />
          <span className="text-[11px] font-bold text-muted-foreground">Creativo</span>
        </div>
      )}

      {mod === "ag2" && (
        <div className="flex flex-wrap gap-1.5 px-1">
          {(["rol", "tarea", "evidencia", "formato"] as const).map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => setParts((prev) => ({ ...prev, [k]: !prev[k] }))}
              className={cn(
                "rounded-full border px-3 py-1 text-[11px] font-bold capitalize transition active:scale-95",
                parts[k]
                  ? "border-primary bg-primary text-primary-foreground"
                  : "bg-background text-muted-foreground hover:border-primary/40"
              )}
            >
              {parts[k] ? "✓ " : "+ "}{k}
            </button>
          ))}
        </div>
      )}

      {mod === "ag3" && (
        <div className="flex flex-wrap gap-1.5 px-1">
          {agentSteps.map((s, idx) => (
            <button
              key={s.label}
              type="button"
              onClick={() => setAgentStep(idx)}
              className={cn(
                "rounded-full border px-3 py-1 text-[11px] font-bold transition active:scale-95",
                agentStep === idx
                  ? "border-primary bg-primary text-primary-foreground"
                  : "bg-background text-muted-foreground hover:border-primary/40"
              )}
            >
              {idx + 1}. {s.label}
            </button>
          ))}
        </div>
      )}

      {mod === "ag4" && (
        <div className="space-y-1.5 px-1">
          <div className="flex flex-wrap gap-1.5">
            {(["foto", "pdf", "audio"] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setModality(m)}
                className={cn(
                  "rounded-full border px-3 py-1 text-[11px] font-bold uppercase transition active:scale-95",
                  modality === m
                    ? "border-primary bg-primary text-primary-foreground"
                    : "bg-background text-muted-foreground hover:border-primary/40"
                )}
              >
                {m}
              </button>
            ))}
          </div>
          <p className="text-[11px] text-muted-foreground">{modalityInfo.note}</p>
        </div>
      )}

      {mod === "ag5" && (
        <div className="flex flex-wrap items-center gap-2 px-1">
          <button
            type="button"
            onClick={() => setSimError((v) => !v)}
            className={cn(
              "rounded-full border px-3 py-1 text-[11px] font-bold transition active:scale-95",
              simError
                ? "border-amber-500 bg-amber-500/15 text-amber-800 dark:text-amber-200"
                : "border-primary bg-primary text-primary-foreground"
            )}
          >
            {simError ? "Volver al flujo normal" : "Simular un fallo"}
          </button>
          <span className="text-[11px] text-muted-foreground">
            {simError ? "La automatización se detiene y pide revisión." : "Todo avanza sin frenar."}
          </span>
        </div>
      )}

      {mod === "ag6" && (
        <div className="flex flex-wrap gap-2 px-1">
          <button
            type="button"
            onClick={() => setHidePii((v) => !v)}
            className={cn(
              "inline-flex items-center gap-1 rounded-full border px-3 py-1 text-[11px] font-bold transition active:scale-95",
              hidePii ? "border-emerald-500 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300" : "bg-background text-muted-foreground"
            )}
          >
            <ShieldCheck className="size-3.5" />
            {hidePii ? "Datos sensibles ocultos" : "Ocultar datos sensibles"}
          </button>
          <button
            type="button"
            onClick={() => setBlockInject((v) => !v)}
            className={cn(
              "inline-flex items-center gap-1 rounded-full border px-3 py-1 text-[11px] font-bold transition active:scale-95",
              blockInject ? "border-emerald-500 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300" : "bg-background text-muted-foreground"
            )}
          >
            <ShieldCheck className="size-3.5" />
            {blockInject ? "Trampas bloqueadas" : "Filtrar órdenes ocultas"}
          </button>
        </div>
      )}
    </div>
  );
}
