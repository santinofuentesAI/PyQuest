export type AiProject = {
  id: string;
  title: string;
  tag: string;
  summary: string;
  scenario: string;
  choices: { id: string; label: string; why: string }[];
  correctChoiceId: string;
  checklist: string[];
  artifactTemplate: string;
};

export const AI_PROJECTS: AiProject[] = [
  {
    id: "ai-hallucination-audit",
    title: "Audita una alucinación",
    tag: "Tema 1 · Criterio",
    summary: "Detecta qué dato inventó una IA en un resumen ejecutivo y corrígelo usando solo la fuente real.",
    scenario:
      "Nota real: «En abril atendimos 40 clientes: 28 por chat y 12 por correo.»\n" +
      "Resumen de la IA: «Atendimos 40 clientes en abril (28 por chat y 12 por correo), logrando un 95 % de satisfacción récord.»",
    choices: [
      {
        id: "a",
        label: "Eliminar «95 % de satisfacción récord» porque la nota real nunca menciona satisfacción",
        why: "Exacto: el 95 % suena convincente, pero no existe en la fuente.",
      },
      {
        id: "b",
        label: "Dejar el 95 % porque coincide con una buena atención al cliente",
        why: "Nunca publiques cifras que la IA supuso sin respaldo en la fuente.",
      },
      {
        id: "c",
        label: "Cambiar 40 clientes por 50 para redondear mejor",
        why: "Alterar los datos reales rompe la fidelidad del informe.",
      },
    ],
    correctChoiceId: "a",
    checklist: [
      "Verifiqué cada número contra la nota original",
      "Eliminé la cifra inventada por la IA",
      "Dejé visible únicamente lo demostrable",
    ],
    artifactTemplate:
      "Auditoría de alucinación (IA desde 0)\nFuente: 40 clientes (28 chat, 12 correo).\nFallo detectado: «95 % de satisfacción» no constaba en la fuente.\nResumen corregido: En abril atendimos 40 clientes: 28 por chat y 12 por correo.",
  },
  {
    id: "ai-support-prompt",
    title: "Diseña un prompt de soporte",
    tag: "Tema 2 · Prompts",
    summary: "Arma un prompt claro con rol, formato y cláusula anti-inventos para responder dudas de clientes.",
    scenario:
      "Quieres que la IA redacte respuestas cortas de soporte usando únicamente tu política de devoluciones (15 días con ticket).",
    choices: [
      {
        id: "a",
        label: "Definir rol de soporte, formato de 3 líneas, pegar la política de 15 días y exigir «No consta» si falta un dato",
        why: "Correcto: rol + formato + fuente real + permiso para decir «No consta» evita promesas falsas.",
      },
      {
        id: "b",
        label: "Escribir «Responde amablemente y haz feliz al cliente con cualquier solución»",
        why: "Sin límites ni fuente, la IA podría prometer reembolsos que tu tienda no ofrece.",
      },
      {
        id: "c",
        label: "Subir la temperatura a 1.5 para que cada respuesta sea distinta y creativa",
        why: "En soporte necesitas precisión y consistencia, no creatividad descontrolada.",
      },
    ],
    correctChoiceId: "a",
    checklist: [
      "Definí rol, tarea y largo máximo",
      "Pegué la política real como única fuente",
      "Agregué la salida segura «No consta»",
    ],
    artifactTemplate:
      "Prompt de soporte confiable (IA desde 0)\nRol: Agente de soporte claro y amable.\nTarea: Responder al cliente en máximo 3 líneas.\nFuente: Devoluciones válidas dentro de 15 días presentando ticket.\nRegla: Si preguntan algo fuera de esta política, responde «No consta en la política actual».",
  },
  {
    id: "ai-safe-agent",
    title: "Plano seguro de tu primer agente",
    tag: "Tema 3 · Agentes",
    summary: "Define herramientas, permisos mínimos y confirmación humana para un asistente de agenda.",
    scenario:
      "Diseñas un agente que revisa tus pendientes del día, sugiere un bloque de estudio y propone avisar a tu equipo.",
    choices: [
      {
        id: "a",
        label: "Lectura automática de pendientes, límite de 4 pasos y confirmación humana antes de enviar cualquier aviso",
        why: "Excelente: lectura libre + propuesta clara + permiso humano antes de actuar hacia afuera.",
      },
      {
        id: "b",
        label: "Dar permiso automático de lectura, borrado y envío de correos sin límite de pasos",
        why: "Dar permisos destructivos y envío automático sin confirmación es un riesgo alto.",
      },
      {
        id: "c",
        label: "Quitarle todas las herramientas y pedirle que adivine tu agenda",
        why: "Sin herramienta de lectura, el agente solo podrá inventar tus pendientes.",
      },
    ],
    correctChoiceId: "a",
    checklist: [
      "Apliqué permisos mínimos (solo lectura en automático)",
      "Exigí confirmación humana para acciones externas",
      "Fijé un presupuesto máximo de pasos",
    ],
    artifactTemplate:
      "Diseño de agente seguro (IA desde 0)\nObjetivo: Priorizar tareas y proponer bloque de estudio.\nHerramientas automáticas: leer_tareas.\nConfirmación obligatoria: enviar_aviso, borrar_tarea.\nLímite de parada: máximo 4 pasos.",
  },
];
