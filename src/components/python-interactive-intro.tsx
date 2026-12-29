"use client";

import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { CheckCircle2, Play, RotateCcw, Sparkles } from "lucide-react";
import { ConceptSvg } from "@/components/concept-svg";
import { PybotWorkstation } from "@/components/pybot-workstation";
import { Button } from "@/components/ui/button";
import type { LessonGuide } from "@/lib/lesson-guides";
import { cn } from "@/lib/utils";

type InteractiveSnippet = {
  kicker: string;
  variants: {
    label: string;
    code: string;
    output: string;
    note: string;
  }[];
};

const UNIT_EXPERIMENTS: Record<string, InteractiveSnippet> = {
  u1: {
    kicker: "Toca una opción y mira cómo se guarda y sale en pantalla",
    variants: [
      { label: "Saludo 'Hola'", code: "saludo = 'Hola'\nprint(saludo)", output: "Hola", note: "saludo guarda el texto 'Hola' y print() lo muestra." },
      { label: "Saludo 'PyQuest'", code: "saludo = 'PyQuest'\nprint(saludo)", output: "PyQuest", note: "Al cambiar el valor de la variable, cambia lo que sale." },
      { label: "Sin comillas (error)", code: "print(Hola)", output: "NameError: 'Hola' no está definido", note: "Sin comillas Python busca una variable llamada Hola." },
    ],
  },
  u2: {
    kicker: "Cambia el tipo de dato y mira cómo se transforma",
    variants: [
      { label: "Texto ('20' + '1')", code: "print('20' + '1')", output: "201", note: "Con comillas, + pega textos uno detrás de otro." },
      { label: "Entero (int)", code: "print(int('20') + 1)", output: "21", note: "int() convierte el texto en número entero." },
      { label: "Decimal (float)", code: "print(float('3.5') + 1.5)", output: "5.0", note: "float() permite operar con decimales." },
    ],
  },
  u3: {
    kicker: "Prueba cómo cambia el orden de evaluación",
    variants: [
      { label: "Sin paréntesis", code: "print(2 + 3 * 2)", output: "8", note: "Primero multiplica 3 * 2 (= 6) y luego suma 2." },
      { label: "Con paréntesis", code: "print((2 + 3) * 2)", output: "10", note: "Los paréntesis fuerzan a sumar primero." },
      { label: "Resto (%)", code: "print(12 % 5)", output: "2", note: "% devuelve lo que sobra al dividir 12 entre 5." },
    ],
  },
  u4: {
    kicker: "Toca una letra o un corte para leer la cadena en vivo",
    variants: [
      { label: "nombre[0]", code: "nombre = 'PyQuest'\nprint(nombre[0])", output: "P", note: "En Python siempre se empieza a contar desde 0." },
      { label: "nombre[2:5]", code: "nombre = 'PyQuest'\nprint(nombre[2:5])", output: "Que", note: "Incluye la posición 2 y se detiene antes de la 5." },
      { label: "len(nombre)", code: "nombre = 'PyQuest'\nprint(len(nombre))", output: "7", note: "len() cuenta cuántos caracteres tiene la cadena." },
    ],
  },
  u5: {
    kicker: "Modifica la lista y mira la animación de memoria",
    variants: [
      { label: "Original", code: "notas = [7, 9]\nprint(len(notas), notas)", output: "2 [7, 9]", note: "La lista empieza con 2 elementos." },
      { label: "append(10)", code: "notas = [7, 9]\nnotas.append(10)\nprint(notas)", output: "[7, 9, 10]", note: "append() añade un nuevo elemento al final." },
      { label: "copy() seguro", code: "notas = [7, 9]\ncopia = notas.copy()\nnotas.append(10)\nprint(copia)", output: "[7, 9]", note: "copy() evita que cambios posteriores afecten la copia." },
    ],
  },
  u8: {
    kicker: "Mueve los puntos o toca un caso para ver qué rama se enciende",
    variants: [
      { label: "puntos = 95", code: "puntos = 95\nif puntos >= 90:\n    print('excelente')\nelif puntos >= 60:\n    print('aprobado')\nelse:\n    print('a practicar')", output: "excelente", note: "Entra solo en la primera rama verdadera." },
      { label: "puntos = 72", code: "puntos = 72\nif puntos >= 90:\n    print('excelente')\nelif puntos >= 60:\n    print('aprobado')\nelse:\n    print('a practicar')", output: "aprobado", note: "90 falla, pero 72 >= 60 sí se cumple." },
      { label: "puntos = 40", code: "puntos = 40\nif puntos >= 90:\n    print('excelente')\nelif puntos >= 60:\n    print('aprobado')\nelse:\n    print('a practicar')", output: "a practicar", note: "Si ninguna condición se cumple, ejecuta else." },
    ],
  },
  u9: {
    kicker: "Ajusta range() y mira cuántas vueltas da el bucle",
    variants: [
      { label: "range(1, 4)", code: "total = 0\nfor n in range(1, 4):\n    total += n\nprint(total)", output: "6", note: "Recorre 1, 2 y 3 (el 4 no se incluye): 1+2+3 = 6." },
      { label: "range(1, 5)", code: "total = 0\nfor n in range(1, 5):\n    total += n\nprint(total)", output: "10", note: "Ahora incluye el 4: 1+2+3+4 = 10." },
      { label: "range(3)", code: "for n in range(3):\n    print(n)", output: "0\n1\n2", note: "Sin inicio, range(3) arranca siempre desde 0." },
    ],
  },
  u10: {
    kicker: "Cambia la entrada y mira cómo la máquina calcula return",
    variants: [
      { label: "doble(3)", code: "def doble(n):\n    return n * 2\nprint(doble(3))", output: "6", note: "3 entra como n y return devuelve 6." },
      { label: "doble(10)", code: "def doble(n):\n    return n * 2\nprint(doble(10))", output: "20", note: "La misma función sirve para cualquier número." },
      { label: "doble(len('sol'))", code: "def doble(n):\n    return n * 2\nprint(doble(len('sol')))", output: "6", note: "len('sol') es 3, que entra directo a doble()." },
    ],
  },
};

function MiniPyBot({ mood, x = 318, y = 106 }: { mood: "happy" | "error" | "think"; x?: number; y?: number }) {
  const eyeColor = mood === "error" ? "#fb7185" : mood === "think" ? "#fbbf24" : "#38bdf8";
  return (
    <g transform={`translate(${x}, ${y})`}>
      <line x1="18" y1="-6" x2="18" y2="2" stroke="#94a3b8" strokeWidth="2.5" strokeLinecap="round" />
      <circle cx="18" cy="-8" r="3" fill={eyeColor} />
      <rect x="0" y="2" width="36" height="28" rx="10" fill="#e2e8f0" stroke="#94a3b8" strokeWidth="1.5" />
      <rect x="4" y="6" width="28" height="20" rx="7" fill="#0f172a" />
      {mood === "error" ? (
        <>
          <text x="12" y="19" textAnchor="middle" fill={eyeColor} fontSize="10" fontWeight="900">×</text>
          <text x="24" y="19" textAnchor="middle" fill={eyeColor} fontSize="10" fontWeight="900">×</text>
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
      {mood === "error" && (
        <path d="M13 22 Q18 18 23 22" stroke="#fb7185" strokeWidth="2" fill="none" strokeLinecap="round" />
      )}
    </g>
  );
}

function InteractivePythonSvg({
  unitId,
  variantIdx,
  selectedChar,
  onSelectChar,
  score,
}: {
  unitId: string;
  variantIdx: number;
  selectedChar: number | null;
  onSelectChar: (idx: number) => void;
  score: number;
}) {
  const reduce = useReducedMotion();
  const isError = unitId === "u1" && variantIdx === 2;
  const word = "PyQuest".split("");

  const activeBranch = score >= 90 ? "excelente" : score >= 60 ? "aprobado" : "practicar";
  const fnInput = variantIdx === 1 ? 10 : 3;
  const fnOutput = fnInput * 2;
  const loopSteps = variantIdx === 1 ? [1, 2, 3, 4] : variantIdx === 2 ? [0, 1, 2] : [1, 2, 3];
  const loopTotal = variantIdx === 2 ? "0, 1, 2" : String(loopSteps.reduce((a, b) => a + b, 0));

  return (
    <div className="overflow-hidden rounded-2xl border border-primary/20 bg-[#0f1024] p-2.5 shadow-inner">
      <svg
        viewBox="0 0 380 148"
        className="mx-auto block h-auto w-full max-w-[30rem]"
        role="img"
        aria-label="Escena interactiva animada de Python"
      >
        <defs>
          <linearGradient id="pq-glow-purple" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#8b5cf6" />
            <stop offset="100%" stopColor="#6366f1" />
          </linearGradient>
          <linearGradient id="pq-glow-green" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#10b981" />
            <stop offset="100%" stopColor="#34d399" />
          </linearGradient>
          <pattern id="pq-dots" width="18" height="18" patternUnits="userSpaceOnUse">
            <circle cx="2" cy="2" r="0.9" fill="#334155" opacity="0.45" />
          </pattern>
        </defs>

        <rect x="0" y="0" width="380" height="148" rx="14" fill="url(#pq-dots)" />

        {/* u1: Variables & print */}
        {unitId === "u1" && (
          <g>
            <text x="16" y="22" fill="#a78bfa" fontSize="10" fontWeight="800" letterSpacing="0.8">
              {isError ? "ERROR: FALTA COMILLAS EN EL TEXTO" : "CAJA DE MEMORIA → PANTALLA"}
            </text>
            <motion.g
              key={`u1-box-${variantIdx}`}
              initial={reduce ? false : { scale: 0.94, opacity: 0.6 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: "spring", stiffness: 260, damping: 20 }}
            >
              <rect
                x="18"
                y="42"
                width="120"
                height="58"
                rx="14"
                fill={isError ? "#3f1d2e" : "#1e1b4b"}
                stroke={isError ? "#fb7185" : "#8b5cf6"}
                strokeWidth="2.5"
              />
              <text x="78" y="62" textAnchor="middle" fill={isError ? "#fda4af" : "#c4b5fd"} fontSize="10" fontWeight="700">
                {isError ? "sin definir" : "variable: saludo"}
              </text>
              <text x="78" y="84" textAnchor="middle" fill="#ffffff" fontSize="15" fontWeight="800" fontFamily="monospace">
                {variantIdx === 0 ? "'Hola'" : variantIdx === 1 ? "'PyQuest'" : "Hola?"}
              </text>
            </motion.g>

            <motion.line
              x1="142"
              y1="71"
              x2="206"
              y2="71"
              stroke={isError ? "#fb7185" : "#34d399"}
              strokeWidth="3.5"
              strokeDasharray="6 6"
              animate={reduce ? undefined : { strokeDashoffset: [0, -24] }}
              transition={{ duration: 0.9, repeat: Infinity, ease: "linear" }}
            />
            {!reduce && (
              <motion.circle
                cy="71"
                r="5"
                fill={isError ? "#fb7185" : "#34d399"}
                animate={{ cx: [144, 204] }}
                transition={{ duration: 1.2, repeat: Infinity, ease: "easeInOut" }}
              />
            )}

            <rect
              x="212"
              y="38"
              width="126"
              height="66"
              rx="14"
              fill={isError ? "#2b1220" : "#064e3b"}
              stroke={isError ? "#fb7185" : "#34d399"}
              strokeWidth="2.5"
            />
            <text x="275" y="57" textAnchor="middle" fill={isError ? "#fda4af" : "#a7f3d0"} fontSize="10" fontWeight="700">
              {isError ? "consola" : "salida print()"}
            </text>
            <motion.text
              key={`u1-out-${variantIdx}`}
              initial={reduce ? false : { y: -6, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              x="275"
              y="84"
              textAnchor="middle"
              fill={isError ? "#fecdd3" : "#ecfdf5"}
              fontSize={isError ? "12" : "18"}
              fontWeight="900"
              fontFamily="monospace"
            >
              {variantIdx === 0 ? "Hola" : variantIdx === 1 ? "PyQuest" : "NameError!"}
            </motion.text>
            <MiniPyBot mood={isError ? "error" : "happy"} x={324} y={108} />
          </g>
        )}

        {/* u2: Types */}
        {unitId === "u2" && (
          <g>
            <text x="16" y="22" fill="#a78bfa" fontSize="10" fontWeight="800" letterSpacing="0.8">
              {variantIdx === 0 ? "TEXTO + TEXTO = PEGAR" : variantIdx === 1 ? "INT() CONVIERTE Y SUMA" : "FLOAT() SUMA DECIMALES"}
            </text>
            <motion.g
              key={`u2-${variantIdx}`}
              initial={reduce ? false : { scale: 0.94, opacity: 0.7 }}
              animate={{ scale: 1, opacity: 1 }}
            >
              <rect x="20" y="46" width="84" height="48" rx="12" fill={variantIdx === 0 ? "#4c1d95" : "#1e293b"} stroke={variantIdx === 0 ? "#c084fc" : "#38bdf8"} strokeWidth="2.5" />
              <text x="62" y="75" textAnchor="middle" fill="#fff" fontSize="15" fontWeight="800" fontFamily="monospace">
                {variantIdx === 0 ? "'20'" : variantIdx === 1 ? "20" : "3.5"}
              </text>
              <text x="118" y="76" textAnchor="middle" fill="#34d399" fontSize="20" fontWeight="900">+</text>
              <rect x="132" y="46" width="66" height="48" rx="12" fill={variantIdx === 0 ? "#4c1d95" : "#1e293b"} stroke={variantIdx === 0 ? "#c084fc" : "#38bdf8"} strokeWidth="2.5" />
              <text x="165" y="75" textAnchor="middle" fill="#fff" fontSize="15" fontWeight="800" fontFamily="monospace">
                {variantIdx === 0 ? "'1'" : variantIdx === 1 ? "1" : "1.5"}
              </text>
              <text x="218" y="76" textAnchor="middle" fill="#a78bfa" fontSize="18" fontWeight="900">=</text>
              <rect x="236" y="40" width="102" height="60" rx="16" fill="url(#pq-glow-green)" />
              <text x="287" y="61" textAnchor="middle" fill="#064e3b" fontSize="10" fontWeight="800">
                {variantIdx === 0 ? "str" : variantIdx === 1 ? "int" : "float"}
              </text>
              <text x="287" y="85" textAnchor="middle" fill="#052e16" fontSize="20" fontWeight="900" fontFamily="monospace">
                {variantIdx === 0 ? "'201'" : variantIdx === 1 ? "21" : "5.0"}
              </text>
            </motion.g>
            <MiniPyBot mood="happy" x={324} y={108} />
          </g>
        )}

        {/* u3: Operators */}
        {unitId === "u3" && (
          <g>
            <text x="16" y="22" fill="#a78bfa" fontSize="10" fontWeight="800" letterSpacing="0.8">
              {variantIdx === 2 ? "12 REPARTIDO EN GRUPOS DE 5 → SOBRAN 2" : "PRIORIDAD: PARÉNTESIS → * / → + -"}
            </text>
            {variantIdx === 2 ? (
              <g>
                {Array.from({ length: 12 }).map((_, i) => {
                  const isRemainder = i >= 10;
                  const col = i < 5 ? i : i < 10 ? i - 5 : i - 10;
                  const row = i < 5 ? 0 : i < 10 ? 1 : 2;
                  return (
                    <motion.circle
                      key={i}
                      cx={58 + col * 38}
                      cy={48 + row * 34}
                      r={isRemainder ? 12 : 10}
                      fill={isRemainder ? "#34d399" : "#6366f1"}
                      initial={reduce ? false : { scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ delay: i * 0.04, type: "spring" }}
                    />
                  );
                })}
                <text x="242" y="122" fill="#34d399" fontSize="14" fontWeight="900" fontFamily="monospace">
                  sobran 2
                </text>
              </g>
            ) : (
              <motion.g key={`u3-${variantIdx}`} initial={reduce ? false : { y: 6, opacity: 0.6 }} animate={{ y: 0, opacity: 1 }}>
                <rect x="20" y="44" width="110" height="52" rx="14" fill="url(#pq-glow-purple)" />
                <text x="75" y="61" textAnchor="middle" fill="#e9d5ff" fontSize="9" fontWeight="800">1. PRIMERO</text>
                <text x="75" y="83" textAnchor="middle" fill="#fff" fontSize="15" fontWeight="900" fontFamily="monospace">
                  {variantIdx === 0 ? "3 * 2 = 6" : "2 + 3 = 5"}
                </text>
                <text x="148" y="75" textAnchor="middle" fill="#34d399" fontSize="18" fontWeight="900">→</text>
                <rect x="166" y="44" width="90" height="52" rx="14" fill="#1e293b" stroke="#38bdf8" strokeWidth="2.5" />
                <text x="211" y="61" textAnchor="middle" fill="#bae6fd" fontSize="9" fontWeight="800">2. LUEGO</text>
                <text x="211" y="83" textAnchor="middle" fill="#fff" fontSize="15" fontWeight="900" fontFamily="monospace">
                  {variantIdx === 0 ? "2 + 6" : "5 * 2"}
                </text>
                <text x="274" y="75" textAnchor="middle" fill="#34d399" fontSize="18" fontWeight="900">→</text>
                <rect x="290" y="44" width="66" height="52" rx="14" fill="#064e3b" stroke="#34d399" strokeWidth="2.5" />
                <text x="323" y="78" textAnchor="middle" fill="#ecfdf5" fontSize="22" fontWeight="900" fontFamily="monospace">
                  {variantIdx === 0 ? "8" : "10"}
                </text>
              </motion.g>
            )}
            <MiniPyBot mood="happy" x={324} y={108} />
          </g>
        )}

        {/* u4: Interactive clickable String indexing */}
        {unitId === "u4" && (
          <g>
            <text x="16" y="22" fill="#a78bfa" fontSize="10" fontWeight="800" letterSpacing="0.8">
              TOCA UNA LETRA · LOS ÍNDICES EMPIEZAN EN 0
            </text>
            {word.map((ch, idx) => {
              const highlighted =
                selectedChar !== null
                  ? selectedChar === idx
                  : variantIdx === 0
                    ? idx === 0
                    : variantIdx === 1
                      ? idx >= 2 && idx < 5
                      : true;
              return (
                <g
                  key={ch + idx}
                  onClick={() => onSelectChar(idx)}
                  style={{ cursor: "pointer" }}
                >
                  <motion.rect
                    x={22 + idx * 45}
                    y={highlighted ? 40 : 48}
                    width="39"
                    height="46"
                    rx="11"
                    fill={highlighted ? "#6d28d9" : "#1e293b"}
                    stroke={highlighted ? "#c4b5fd" : "#475569"}
                    strokeWidth="2"
                    animate={{ y: highlighted ? 40 : 48 }}
                    transition={{ type: "spring", stiffness: 320, damping: 22 }}
                  />
                  <text
                    x={41.5 + idx * 45}
                    y={highlighted ? 69 : 77}
                    textAnchor="middle"
                    fill="#fff"
                    fontSize="17"
                    fontWeight="900"
                    fontFamily="monospace"
                  >
                    {ch}
                  </text>
                  <text
                    x={41.5 + idx * 45}
                    y="112"
                    textAnchor="middle"
                    fill={highlighted ? "#34d399" : "#64748b"}
                    fontSize="11"
                    fontWeight="800"
                    fontFamily="monospace"
                  >
                    [{idx}]
                  </text>
                </g>
              );
            })}
            <text x="16" y="134" fill="#34d399" fontSize="11" fontWeight="800" fontFamily="monospace">
              {selectedChar !== null
                ? `nombre[${selectedChar}] → '${word[selectedChar]}'`
                : variantIdx === 0
                  ? "nombre[0] → 'P'"
                  : variantIdx === 1
                    ? "nombre[2:5] → 'Que' (para antes del 5)"
                    : "len('PyQuest') → 7 caracteres"}
            </text>
            <MiniPyBot mood="happy" x={324} y={108} />
          </g>
        )}

        {/* u5: List append / copy */}
        {unitId === "u5" && (
          <g>
            <text x="16" y="22" fill="#a78bfa" fontSize="10" fontWeight="800" letterSpacing="0.8">
              {variantIdx === 2 ? "COPY() CREA UNA LISTA INDEPENDIENTE" : "LISTA: ELEMENTOS EN ORDEN"}
            </text>
            <text x="20" y="64" fill="#c4b5fd" fontSize="11" fontWeight="800" fontFamily="monospace">notas =</text>
            {[7, 9, ...(variantIdx >= 1 ? [10] : [])].map((num, idx) => (
              <motion.g
                key={`${variantIdx}-${num}`}
                initial={reduce ? false : { x: 24, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ delay: idx * 0.08, type: "spring" }}
              >
                <rect
                  x={88 + idx * 62}
                  y="38"
                  width="52"
                  height="42"
                  rx="12"
                  fill={num === 10 ? "#065f46" : "#1e1b4b"}
                  stroke={num === 10 ? "#34d399" : "#8b5cf6"}
                  strokeWidth="2.5"
                />
                <text x={114 + idx * 62} y="65" textAnchor="middle" fill="#fff" fontSize="16" fontWeight="900" fontFamily="monospace">
                  {num}
                </text>
              </motion.g>
            ))}
            {variantIdx === 2 && (
              <motion.g initial={reduce ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
                <text x="20" y="114" fill="#38bdf8" fontSize="11" fontWeight="800" fontFamily="monospace">copia =</text>
                {[7, 9].map((num, idx) => (
                  <g key={`c-${num}`}>
                    <rect x={88 + idx * 62} y="92" width="52" height="36" rx="10" fill="#0c4a6e" stroke="#38bdf8" strokeWidth="2" />
                    <text x={114 + idx * 62} y="115" textAnchor="middle" fill="#e0f2fe" fontSize="14" fontWeight="800" fontFamily="monospace">{num}</text>
                  </g>
                ))}
              </motion.g>
            )}
            <MiniPyBot mood="happy" x={324} y={108} />
          </g>
        )}

        {/* u8: Interactive if/elif/else router */}
        {unitId === "u8" && (
          <g>
            <text x="16" y="22" fill="#a78bfa" fontSize="10" fontWeight="800" letterSpacing="0.8">
              PUNTOS = {score} · SOLO SE ACTIVA UNA RAMA
            </text>
            <rect x="18" y="54" width="90" height="44" rx="14" fill="#1e1b4b" stroke="#8b5cf6" strokeWidth="2.5" />
            <text x="63" y="72" textAnchor="middle" fill="#c4b5fd" fontSize="9" fontWeight="700">entrada</text>
            <text x="63" y="88" textAnchor="middle" fill="#fff" fontSize="15" fontWeight="900" fontFamily="monospace">{score}</text>

            {[
              { id: "excelente", y: 40, label: "≥ 90 → excelente" },
              { id: "aprobado", y: 76, label: "≥ 60 → aprobado" },
              { id: "practicar", y: 112, label: "else → a practicar" },
            ].map((branch) => {
              const active = activeBranch === branch.id;
              return (
                <g key={branch.id}>
                  <motion.path
                    d={`M 108 76 C 145 76, 145 ${branch.y}, 182 ${branch.y}`}
                    fill="none"
                    stroke={active ? "#34d399" : "#334155"}
                    strokeWidth={active ? 3.5 : 2}
                    strokeDasharray={active ? "6 5" : undefined}
                    animate={active && !reduce ? { strokeDashoffset: [0, -22] } : undefined}
                    transition={{ duration: 0.9, repeat: Infinity, ease: "linear" }}
                  />
                  <rect
                    x="186"
                    y={branch.y - 15}
                    width="136"
                    height="30"
                    rx="10"
                    fill={active ? "#064e3b" : "#1e293b"}
                    stroke={active ? "#34d399" : "#475569"}
                    strokeWidth={active ? 2.5 : 1.5}
                  />
                  <text
                    x="254"
                    y={branch.y + 4}
                    textAnchor="middle"
                    fill={active ? "#ecfdf5" : "#64748b"}
                    fontSize="11"
                    fontWeight={active ? "800" : "600"}
                    fontFamily="monospace"
                  >
                    {branch.label}
                  </text>
                </g>
              );
            })}
            <MiniPyBot mood={activeBranch === "practicar" ? "think" : "happy"} x={332} y={108} />
          </g>
        )}

        {/* u9: Loop orbiting track */}
        {unitId === "u9" && (
          <g>
            <text x="16" y="22" fill="#a78bfa" fontSize="10" fontWeight="800" letterSpacing="0.8">
              EL BUCLE RECORRE {loopSteps.length} VUELTAS
            </text>
            {loopSteps.map((n, idx) => {
              const spacing = loopSteps.length === 4 ? 64 : 84;
              const startX = loopSteps.length === 4 ? 54 : 66;
              return (
                <g key={n}>
                  <motion.circle
                    cx={startX + idx * spacing}
                    cy="70"
                    r="23"
                    fill="#1e1b4b"
                    stroke="#8b5cf6"
                    strokeWidth="2.5"
                    animate={
                      reduce
                        ? undefined
                        : {
                            scale: [1, 1.12, 1],
                            stroke: ["#8b5cf6", "#34d399", "#8b5cf6"],
                          }
                    }
                    transition={{ duration: 2.2, delay: idx * 0.45, repeat: Infinity }}
                    style={{ transformOrigin: `${startX + idx * spacing}px 70px` }}
                  />
                  <text x={startX + idx * spacing} y="76" textAnchor="middle" fill="#fff" fontSize="16" fontWeight="900" fontFamily="monospace">
                    {n}
                  </text>
                  {idx < loopSteps.length - 1 && (
                    <text x={startX + idx * spacing + spacing / 2} y="75" textAnchor="middle" fill="#34d399" fontSize="16" fontWeight="900">
                      →
                    </text>
                  )}
                </g>
              );
            })}
            <rect x="20" y="108" width="210" height="28" rx="9" fill="#064e3b" stroke="#34d399" strokeWidth="1.5" />
            <text x="125" y="126" textAnchor="middle" fill="#ecfdf5" fontSize="12" fontWeight="800" fontFamily="monospace">
              {variantIdx === 2 ? `imprime: ${loopTotal}` : `total acumulado = ${loopTotal}`}
            </text>
            <MiniPyBot mood="happy" x={324} y={108} />
          </g>
        )}

        {/* u10: Function machine */}
        {unitId === "u10" && (
          <g>
            <text x="16" y="22" fill="#a78bfa" fontSize="10" fontWeight="800" letterSpacing="0.8">
              ENTRADA → FUNCIÓN → RETURN
            </text>
            <motion.circle
              key={`fn-in-${fnInput}`}
              cx="56"
              cy="76"
              r="24"
              fill="#0c4a6e"
              stroke="#38bdf8"
              strokeWidth="2.5"
              initial={reduce ? false : { x: -16, opacity: 0.4 }}
              animate={{ x: 0, opacity: 1 }}
            />
            <text x="56" y="82" textAnchor="middle" fill="#fff" fontSize="17" fontWeight="900" fontFamily="monospace">
              {fnInput}
            </text>
            <motion.line
              x1="84"
              y1="76"
              x2="122"
              y2="76"
              stroke="#38bdf8"
              strokeWidth="3"
              strokeDasharray="5 5"
              animate={reduce ? undefined : { strokeDashoffset: [0, -20] }}
              transition={{ duration: 0.9, repeat: Infinity, ease: "linear" }}
            />
            <rect x="126" y="42" width="124" height="68" rx="18" fill="url(#pq-glow-purple)" stroke="#c4b5fd" strokeWidth="2" />
            <text x="188" y="68" textAnchor="middle" fill="#ede9fe" fontSize="10" fontWeight="800">def doble(n):</text>
            <text x="188" y="90" textAnchor="middle" fill="#ffffff" fontSize="13" fontWeight="900" fontFamily="monospace">return n * 2</text>
            <motion.line
              x1="254"
              y1="76"
              x2="286"
              y2="76"
              stroke="#34d399"
              strokeWidth="3"
              strokeDasharray="5 5"
              animate={reduce ? undefined : { strokeDashoffset: [0, -20] }}
              transition={{ duration: 0.9, repeat: Infinity, ease: "linear" }}
            />
            <motion.circle
              key={`fn-out-${fnOutput}`}
              cx="314"
              cy="76"
              r="24"
              fill="#064e3b"
              stroke="#34d399"
              strokeWidth="2.5"
              initial={reduce ? false : { scale: 0.7 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", stiffness: 260, damping: 16 }}
            />
            <text x="314" y="82" textAnchor="middle" fill="#ecfdf5" fontSize="17" fontWeight="900" fontFamily="monospace">
              {fnOutput}
            </text>
            <MiniPyBot mood="happy" x={324} y={108} />
          </g>
        )}
      </svg>
    </div>
  );
}

const HAS_CUSTOM_SVG = new Set(["u1", "u2", "u3", "u4", "u5", "u8", "u9", "u10"]);

export function PythonInteractiveIntro({
  unitId,
  guide,
  description,
  total,
  xp,
}: {
  unitId: string;
  guide?: LessonGuide;
  description: string;
  total: number;
  xp: number;
}) {
  const reduce = useReducedMotion();
  const exp = UNIT_EXPERIMENTS[unitId];
  const [variantIdx, setVariantIdx] = useState(0);
  const [selectedChar, setSelectedChar] = useState<number | null>(null);
  const [score, setScore] = useState(95);
  const [ran, setRan] = useState(true);

  const activeVariant = exp?.variants[variantIdx];

  return (
    <div className="space-y-4">
      <PybotWorkstation variant={unitId.startsWith("da") ? "data" : "python"} />
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="quest-kicker">Aprende tocando</p>
        <span className="text-xs font-bold text-muted-foreground">
          {total} retos · +{xp} XP
        </span>
      </div>

      <p className="text-sm leading-relaxed text-foreground sm:text-base">
        {guide?.concept ?? description}
      </p>

      {HAS_CUSTOM_SVG.has(unitId) ? (
        <InteractivePythonSvg
          unitId={unitId}
          variantIdx={variantIdx}
          selectedChar={selectedChar}
          onSelectChar={setSelectedChar}
          score={score}
        />
      ) : (
        <ConceptSvg unitId={unitId} />
      )}

      {unitId === "u8" && (
        <div className="rounded-2xl border bg-muted/35 px-3.5 py-2.5">
          <div className="flex items-center justify-between text-xs font-bold">
            <span>Desliza puntos para probar el if</span>
            <span className="font-mono text-primary tabular-nums">{score} pts</span>
          </div>
          <input
            type="range"
            min={0}
            max={100}
            value={score}
            onChange={(e) => {
              const val = Number(e.target.value);
              setScore(val);
              setVariantIdx(val >= 90 ? 0 : val >= 60 ? 1 : 2);
            }}
            className="mt-2 h-2 w-full cursor-pointer accent-primary"
          />
        </div>
      )}

      {activeVariant ? (
        <div className="space-y-3 rounded-2xl border bg-muted/35 p-3.5">
          <p className="flex items-center gap-1.5 text-xs font-extrabold text-primary">
            <Sparkles className="size-3.5" />
            {exp.kicker}
          </p>

          <div className="flex flex-wrap items-center gap-1.5">
            {exp.variants.map((v, idx) => (
              <button
                key={v.label}
                type="button"
                aria-pressed={variantIdx === idx}
                onClick={() => {
                  setVariantIdx(idx);
                  setSelectedChar(null);
                  setRan(true);
                  if (unitId === "u8") setScore(idx === 0 ? 95 : idx === 1 ? 72 : 40);
                }}
                className={cn(
                  "rounded-full border px-3 py-1 text-xs font-bold transition active:scale-95",
                  variantIdx === idx
                    ? "border-primary bg-primary text-primary-foreground"
                    : "bg-background text-muted-foreground hover:border-primary/40"
                )}
              >
                {v.label}
              </button>
            ))}
            {selectedChar !== null && unitId === "u4" && (
              <button
                type="button"
                onClick={() => setSelectedChar(null)}
                className="inline-flex items-center gap-1 rounded-full px-2 py-1 text-[11px] font-bold text-muted-foreground hover:text-foreground"
              >
                <RotateCcw className="size-3" /> Reiniciar
              </button>
            )}
          </div>

          <pre className="overflow-x-auto rounded-xl bg-[#121224] p-3.5 font-mono text-xs leading-relaxed text-[#c7fff0]">
            <code>
              {unitId === "u8"
                ? `puntos = ${score}\nif puntos >= 90:\n    print('excelente')\nelif puntos >= 60:\n    print('aprobado')\nelse:\n    print('a practicar')`
                : selectedChar !== null && unitId === "u4"
                  ? `nombre = 'PyQuest'\nprint(nombre[${selectedChar}])`
                  : activeVariant.code}
            </code>
          </pre>

          <motion.div
            key={`${variantIdx}-${ran}-${selectedChar ?? "none"}-${unitId === "u8" ? score : ""}`}
            initial={reduce ? false : { opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            className={cn(
              "rounded-xl border px-3.5 py-2.5 text-xs",
              activeVariant.output.includes("Error")
                ? "border-rose-500/35 bg-rose-500/10 text-rose-900 dark:text-rose-100"
                : "border-emerald-500/35 bg-emerald-500/10 text-emerald-950 dark:text-emerald-100"
            )}
          >
            <p className="font-mono font-extrabold">
              &gt;{" "}
              {selectedChar !== null && unitId === "u4"
                ? "PyQuest"[selectedChar]
                : unitId === "u8"
                  ? score >= 90
                    ? "excelente"
                    : score >= 60
                      ? "aprobado"
                      : "a practicar"
                  : activeVariant.output}
            </p>
            <p className="mt-1 opacity-90">{activeVariant.note}</p>
          </motion.div>
        </div>
      ) : guide ? (
        <div className="space-y-3 rounded-2xl border bg-muted/35 p-3.5">
          <pre className="overflow-x-auto rounded-xl bg-[#121224] p-3.5 font-mono text-xs leading-relaxed text-[#c7fff0]">
            <code>{guide.code}</code>
          </pre>
          <Button
            type="button"
            size="sm"
            variant="outline"
            className="h-9 rounded-xl text-xs font-bold"
            onClick={() => setRan((v) => !v)}
          >
            <Play className="size-3.5" />
            {ran ? "Ocultar salida" : "Ejecutar ejemplo"}
          </Button>
          {ran && (
            <div className="rounded-xl border border-emerald-500/35 bg-emerald-500/10 px-3.5 py-2.5 text-xs">
              <p className="flex items-center gap-1.5 font-mono font-extrabold text-emerald-700 dark:text-emerald-300">
                <CheckCircle2 className="size-3.5" />
                {guide.output}
              </p>
              <p className="mt-1 text-foreground/90">{guide.explanation}</p>
            </div>
          )}
        </div>
      ) : null}

      {guide?.caution ? (
        <p className="rounded-xl border border-amber-500/30 bg-amber-500/8 px-3 py-2 text-xs leading-relaxed text-amber-900 dark:text-amber-200">
          <strong>Ojo:</strong> {guide.caution}
        </p>
      ) : null}
    </div>
  );
}
