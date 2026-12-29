"use client";

import { motion, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";

export type ConceptVisualId =
  | "variables"
  | "operators"
  | "indexed"
  | "dict"
  | "branching"
  | "loop"
  | "function"
  | "pipeline"
  | "llm_flow"
  | "prompt_parts"
  | "agent_loop"
  | "multimodal"
  | "workflow"
  | "safety";

export function conceptVisualForUnit(unitId: string): ConceptVisualId {
  if (unitId === "u1" || unitId === "u2" || unitId === "da1") return "variables";
  if (unitId === "u3") return "operators";
  if (unitId === "u4" || unitId === "u5" || unitId === "u6") return "indexed";
  if (unitId === "u7") return "dict";
  if (unitId === "u8") return "branching";
  if (unitId === "u9") return "loop";
  if (unitId === "u10") return "function";
  if (unitId === "ag1") return "llm_flow";
  if (unitId === "ag2") return "prompt_parts";
  if (unitId === "ag3") return "agent_loop";
  if (unitId === "ag4") return "multimodal";
  if (unitId === "ag5") return "workflow";
  if (unitId === "ag6") return "safety";
  return "pipeline";
}

export function ConceptSvg({
  unitId,
  className,
}: {
  unitId: string;
  className?: string;
}) {
  const reduce = useReducedMotion();
  const kind = conceptVisualForUnit(unitId);

  const pulse = (delay = 0) =>
    reduce
      ? {}
      : {
          animate: { opacity: [0.65, 1, 0.65], scale: [0.97, 1.03, 0.97] },
          transition: { duration: 2.2, delay, repeat: Infinity, ease: "easeInOut" as const },
        };

  return (
    <div
      className={cn(
        "overflow-hidden rounded-2xl border border-primary/15 bg-[#121224] px-3 py-2.5 text-white shadow-inner",
        className
      )}
    >
      <svg
        viewBox="0 0 360 112"
        className="mx-auto block h-auto w-full max-w-[26rem]"
        role="img"
        aria-label="Diagrama animado del concepto"
      >
        {kind === "variables" && (
          <g>
            <text x="180" y="20" textAnchor="middle" fill="#a78bfa" fontSize="10" fontWeight="800">
              VARIABLE = NOMBRE → DATO GUARDADO
            </text>
            <rect x="24" y="38" width="96" height="44" rx="12" fill="#1e1b4b" stroke="#8b5cf6" strokeWidth="2" />
            <text x="72" y="57" textAnchor="middle" fill="#c4b5fd" fontSize="10" fontWeight="700">etiqueta</text>
            <text x="72" y="72" textAnchor="middle" fill="#fff" fontSize="13" fontWeight="800" fontFamily="monospace">saludo</text>

            <motion.line
              x1="126"
              y1="60"
              x2="210"
              y2="60"
              stroke="#34d399"
              strokeWidth="3"
              strokeDasharray="6 5"
              animate={reduce ? undefined : { strokeDashoffset: [0, -22] }}
              transition={{ duration: 1.2, repeat: Infinity, ease: "linear" }}
            />
            <polygon points="210,54 222,60 210,66" fill="#34d399" />

            <motion.g {...pulse(0.2)} style={{ transformOrigin: "278px 60px" }}>
              <rect x="228" y="34" width="108" height="52" rx="14" fill="#064e3b" stroke="#34d399" strokeWidth="2" />
              <text x="282" y="54" textAnchor="middle" fill="#a7f3d0" fontSize="10" fontWeight="700">valor (texto)</text>
              <text x="282" y="72" textAnchor="middle" fill="#ecfdf5" fontSize="15" fontWeight="800" fontFamily="monospace">&quot;Hola&quot;</text>
            </motion.g>
          </g>
        )}

        {kind === "operators" && (
          <g>
            <text x="180" y="20" textAnchor="middle" fill="#a78bfa" fontSize="10" fontWeight="800">
              ORDEN: * y / ANTES QUE + y -
            </text>
            <motion.g {...pulse(0)} style={{ transformOrigin: "72px 60px" }}>
              <rect x="22" y="38" width="100" height="44" rx="12" fill="#1e1b4b" stroke="#8b5cf6" strokeWidth="2" />
              <text x="72" y="57" textAnchor="middle" fill="#c4b5fd" fontSize="9" fontWeight="700">1. primero</text>
              <text x="72" y="72" textAnchor="middle" fill="#fff" fontSize="13" fontWeight="800" fontFamily="monospace">12 * 2 = 24</text>
            </motion.g>
            <text x="135" y="65" textAnchor="middle" fill="#34d399" fontSize="16" fontWeight="800">→</text>
            <motion.g {...pulse(0.45)} style={{ transformOrigin: "194px 60px" }}>
              <rect x="148" y="38" width="92" height="44" rx="12" fill="#1e293b" stroke="#38bdf8" strokeWidth="2" />
              <text x="194" y="57" textAnchor="middle" fill="#bae6fd" fontSize="9" fontWeight="700">2. luego</text>
              <text x="194" y="72" textAnchor="middle" fill="#fff" fontSize="13" fontWeight="800" fontFamily="monospace">24 + 3</text>
            </motion.g>
            <text x="255" y="65" textAnchor="middle" fill="#34d399" fontSize="16" fontWeight="800">→</text>
            <motion.g {...pulse(0.9)} style={{ transformOrigin: "306px 60px" }}>
              <rect x="268" y="38" width="70" height="44" rx="12" fill="#064e3b" stroke="#34d399" strokeWidth="2" />
              <text x="303" y="57" textAnchor="middle" fill="#a7f3d0" fontSize="9" fontWeight="700">resultado</text>
              <text x="303" y="73" textAnchor="middle" fill="#ecfdf5" fontSize="16" fontWeight="800" fontFamily="monospace">27</text>
            </motion.g>
          </g>
        )}

        {kind === "indexed" && (
          <g>
            <text x="180" y="20" textAnchor="middle" fill="#a78bfa" fontSize="10" fontWeight="800">
              LOS ÍNDICES EMPIEZAN EN 0
            </text>
            {["P", "y", "Q", "u", "e", "s", "t"].map((ch, idx) => (
              <g key={idx}>
                <motion.rect
                  x={28 + idx * 44}
                  y="36"
                  width="38"
                  height="42"
                  rx="10"
                  fill={idx === 0 ? "#4c1d95" : "#1e293b"}
                  stroke={idx === 0 ? "#a78bfa" : "#475569"}
                  strokeWidth="2"
                  animate={reduce ? undefined : { fill: idx === 0 ? ["#4c1d95", "#6d28d9", "#4c1d95"] : "#1e293b" }}
                  transition={{ duration: 2, repeat: Infinity }}
                />
                <text x={47 + idx * 44} y="62" textAnchor="middle" fill="#fff" fontSize="15" fontWeight="800" fontFamily="monospace">
                  {ch}
                </text>
                <text x={47 + idx * 44} y="95" textAnchor="middle" fill="#94a3b8" fontSize="10" fontWeight="700" fontFamily="monospace">
                  [{idx}]
                </text>
              </g>
            ))}
          </g>
        )}

        {kind === "dict" && (
          <g>
            <text x="180" y="20" textAnchor="middle" fill="#a78bfa" fontSize="10" fontWeight="800">
              DICCIONARIO: CLAVE → VALOR
            </text>
            {[
              { key: "'nombre'", val: "'Lía'", y: 38 },
              { key: "'edad'", val: "20", y: 74 },
            ].map((row, idx) => (
              <g key={row.key}>
                <rect x="40" y={row.y - 10} width="106" height="28" rx="9" fill="#1e1b4b" stroke="#8b5cf6" strokeWidth="1.8" />
                <text x="93" y={row.y + 8} textAnchor="middle" fill="#ddd6fe" fontSize="11" fontWeight="800" fontFamily="monospace">{row.key}</text>
                <motion.line
                  x1="152"
                  y1={row.y + 4}
                  x2="208"
                  y2={row.y + 4}
                  stroke="#34d399"
                  strokeWidth="2.5"
                  strokeDasharray="5 4"
                  animate={reduce ? undefined : { strokeDashoffset: [0, -18] }}
                  transition={{ duration: 1.2, delay: idx * 0.25, repeat: Infinity, ease: "linear" }}
                />
                <rect x="214" y={row.y - 10} width="106" height="28" rx="9" fill="#064e3b" stroke="#34d399" strokeWidth="1.8" />
                <text x="267" y={row.y + 8} textAnchor="middle" fill="#d1fae5" fontSize="11" fontWeight="800" fontFamily="monospace">{row.val}</text>
              </g>
            ))}
          </g>
        )}

        {kind === "branching" && (
          <g>
            <text x="180" y="18" textAnchor="middle" fill="#a78bfa" fontSize="10" fontWeight="800">
              IF / ELSE: SOLO SE EJECUTA UN CAMINO
            </text>
            <polygon points="180,26 244,54 180,82 116,54" fill="#1e1b4b" stroke="#8b5cf6" strokeWidth="2" />
            <text x="180" y="57" textAnchor="middle" fill="#fff" fontSize="10" fontWeight="800" fontFamily="monospace">puntos ≥ 60?</text>

            <motion.line x1="244" y1="54" x2="294" y2="54" stroke="#34d399" strokeWidth="2.5" {...pulse(0)} />
            <rect x="296" y="38" width="56" height="32" rx="10" fill="#064e3b" stroke="#34d399" strokeWidth="1.8" />
            <text x="324" y="57" textAnchor="middle" fill="#d1fae5" fontSize="10" fontWeight="800">True ✓</text>

            <line x1="116" y1="54" x2="66" y2="54" stroke="#64748b" strokeWidth="2" strokeDasharray="4 4" />
            <rect x="8" y="38" width="56" height="32" rx="10" fill="#1e293b" stroke="#64748b" strokeWidth="1.8" />
            <text x="36" y="57" textAnchor="middle" fill="#cbd5e1" fontSize="10" fontWeight="700">False</text>
          </g>
        )}

        {kind === "loop" && (
          <g>
            <text x="180" y="20" textAnchor="middle" fill="#a78bfa" fontSize="10" fontWeight="800">
              BUCLE FOR: REPITE PASO A PASO
            </text>
            {[0, 1, 2].map((step, idx) => (
              <g key={step}>
                <motion.circle
                  cx={92 + idx * 88}
                  cy="62"
                  r="22"
                  fill="#1e1b4b"
                  stroke="#8b5cf6"
                  strokeWidth="2.5"
                  animate={reduce ? undefined : { stroke: ["#8b5cf6", "#34d399", "#8b5cf6"], scale: [1, 1.08, 1] }}
                  transition={{ duration: 2.1, delay: idx * 0.65, repeat: Infinity }}
                  style={{ transformOrigin: `${92 + idx * 88}px 62px` }}
                />
                <text x={92 + idx * 88} y="67" textAnchor="middle" fill="#fff" fontSize="14" fontWeight="800" fontFamily="monospace">
                  {step}
                </text>
                {idx < 2 ? <text x={136 + idx * 88} y="67" textAnchor="middle" fill="#34d399" fontSize="16" fontWeight="800">→</text> : null}
              </g>
            ))}
          </g>
        )}

        {kind === "function" && (
          <g>
            <text x="180" y="20" textAnchor="middle" fill="#a78bfa" fontSize="10" fontWeight="800">
              FUNCIÓN: ENTRADA → PROCESO → RETURN
            </text>
            <motion.circle cx="60" cy="60" r="20" fill="#1e293b" stroke="#38bdf8" strokeWidth="2" {...pulse(0)} style={{ transformOrigin: "60px 60px" }} />
            <text x="60" y="65" textAnchor="middle" fill="#fff" fontSize="14" fontWeight="800" fontFamily="monospace">6</text>
            <text x="102" y="65" textAnchor="middle" fill="#38bdf8" fontSize="16" fontWeight="800">→</text>
            <rect x="122" y="38" width="116" height="44" rx="14" fill="#4c1d95" stroke="#a78bfa" strokeWidth="2" />
            <text x="180" y="64" textAnchor="middle" fill="#fff" fontSize="13" fontWeight="800" fontFamily="monospace">doble(n)</text>
            <text x="258" y="65" textAnchor="middle" fill="#34d399" fontSize="16" fontWeight="800">→</text>
            <motion.circle cx="300" cy="60" r="20" fill="#064e3b" stroke="#34d399" strokeWidth="2" {...pulse(0.6)} style={{ transformOrigin: "300px 60px" }} />
            <text x="300" y="65" textAnchor="middle" fill="#ecfdf5" fontSize="14" fontWeight="800" fontFamily="monospace">12</text>
          </g>
        )}

        {kind === "pipeline" && (
          <g>
            <text x="180" y="20" textAnchor="middle" fill="#a78bfa" fontSize="10" fontWeight="800">
              FLUJO DE DATOS Y EVALUACIÓN
            </text>
            {["Datos", "Transformar", "Modelo", "Métrica"].map((lbl, idx) => (
              <g key={lbl}>
                <motion.rect
                  x={14 + idx * 88}
                  y="40"
                  width="70"
                  height="40"
                  rx="11"
                  fill={idx === 3 ? "#064e3b" : "#1e1b4b"}
                  stroke={idx === 3 ? "#34d399" : "#8b5cf6"}
                  strokeWidth="1.8"
                  {...pulse(idx * 0.35)}
                  style={{ transformOrigin: `${49 + idx * 88}px 60px` }}
                />
                <text x={49 + idx * 88} y="64" textAnchor="middle" fill="#fff" fontSize="10" fontWeight="800">
                  {lbl}
                </text>
                {idx < 3 ? <text x={93 + idx * 88} y="64" textAnchor="middle" fill="#34d399" fontSize="13" fontWeight="800">→</text> : null}
              </g>
            ))}
          </g>
        )}

        {(kind === "llm_flow" || kind === "prompt_parts" || kind === "agent_loop" || kind === "multimodal" || kind === "workflow" || kind === "safety") && (
          <g>
            <text x="180" y="20" textAnchor="middle" fill="#c4b5fd" fontSize="10" fontWeight="800">
              {kind === "llm_flow"
                ? "CÓMO RESPONDE UNA IA PASO A PASO"
                : kind === "prompt_parts"
                  ? "RECETA DE UN BUEN PROMPT"
                  : kind === "agent_loop"
                    ? "CICLO SEGURO DE UN AGENTE"
                    : kind === "multimodal"
                      ? "ENTRADA MULTIMODAL → RESULTADO"
                      : kind === "workflow"
                        ? "AUTOMATIZACIÓN INTELIGENTE"
                        : "FILTRO DE SEGURIDAD Y VERIFICACIÓN"}
            </text>
            <motion.line
              x1="49"
              y1="61"
              x2="313"
              y2="61"
              stroke="#34d399"
              strokeWidth="2.5"
              strokeDasharray="6 6"
              opacity="0.55"
              animate={reduce ? undefined : { strokeDashoffset: [0, -24] }}
              transition={{ duration: 1.1, repeat: Infinity, ease: "linear" }}
            />
            {(kind === "llm_flow"
              ? ["Prompt", "Tokens", "Probabilidad", "Respuesta"]
              : kind === "prompt_parts"
                ? ["Rol", "Tarea", "Formato", "Regla"]
                : kind === "agent_loop"
                  ? ["Planear", "Leer", "Pausa", "Actuar"]
                  : kind === "multimodal"
                    ? ["Foto/PDF", "Leer", "[ilegible]", "Revisar"]
                    : kind === "workflow"
                      ? ["Entrada", "Sin IA", "IA", "Borrador"]
                      : ["Mensaje", "Escudo", "Fuente", "Seguro ✓"]
            ).map((lbl, idx) => (
              <g key={lbl}>
                <motion.rect
                  x={14 + idx * 88}
                  y="40"
                  width="70"
                  height="42"
                  rx="12"
                  fill={idx === 2 || idx === 3 ? "#064e3b" : "#1e1b4b"}
                  stroke={idx === 3 ? "#34d399" : idx === 2 ? "#38bdf8" : "#8b5cf6"}
                  strokeWidth="2"
                  {...pulse(idx * 0.35)}
                  style={{ transformOrigin: `${49 + idx * 88}px 61px` }}
                />
                <text x={49 + idx * 88} y="65" textAnchor="middle" fill="#fff" fontSize="10.5" fontWeight="800">
                  {lbl}
                </text>
                {idx < 3 ? <text x={93 + idx * 88} y="65" textAnchor="middle" fill="#34d399" fontSize="14" fontWeight="800">→</text> : null}
              </g>
            ))}
          </g>
        )}
      </svg>
    </div>
  );
}
