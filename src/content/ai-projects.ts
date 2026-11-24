export type AiMissionCheck = {
  id: string;
  label: string;
  passed: boolean;
  detail: string;
};

export type AiMissionRunResult = {
  passed: boolean;
  steps: { title: string; status: "ok" | "warn" | "fail"; detail: string }[];
  outputPreview: string;
  checks: AiMissionCheck[];
  artifact: string;
};

export type AiMissionId =
  | "ai-creative-prompt"
  | "ai-safe-agent-studio"
  | "ai-hallucination-audit"
  | "ai-multimodal-receipt"
  | "ai-story-workflow"
  | "ai-deepfake-shield";

export type AiMissionMeta = {
  id: AiMissionId;
  title: string;
  client: string;
  category: "laboratorio" | "rescate";
  tag: string;
  difficulty: "Inicial" | "Intermedio" | "Avanzado";
  duration: string;
  summary: string;
  incident: string;
  goal: string;
};

export function getAiProject(id: string): AiMissionMeta | undefined {
  return AI_PROJECTS.find((item) => item.id === id);
}

export const AI_PROJECTS: AiMissionMeta[] = [
  {
    id: "ai-creative-prompt",
    title: "Estudio de Prompt Creativo",
    client: "Academia Pulso",
    category: "laboratorio",
    tag: "Prompts · Prueba en vivo",
    difficulty: "Inicial",
    duration: "3 min",
    summary: "Ajusta rol, formato, temperatura y regla anti-alucinación hasta que el tutor de IA pase las 3 pruebas.",
    incident:
      "El asistente de estudio responde con textos genéricos, se desvía del tema y a veces inventa estadísticas que no existen.",
    goal: "Configura el prompt y ejecuta la prueba simulada hasta lograr 3/3 validaciones en verde.",
  },
  {
    id: "ai-safe-agent-studio",
    title: "Rescata al Agente de Correos",
    client: "Tienda Sol",
    category: "rescate",
    tag: "Agentes · Seguridad",
    difficulty: "Intermedio",
    duration: "4 min",
    summary: "Detén un agente descontrolado configurando pausas humanas, límite de pasos y plan ante fallos.",
    incident:
      "Ayer el agente envió un reembolso sin permiso humano y entró en un bucle de 18 pasos cuando el servidor de envíos falló.",
    goal: "Configura las reglas de seguridad y corre la simulación de 4 pasos para verificar que el agente ya es seguro.",
  },
  {
    id: "ai-hallucination-audit",
    title: "Caza la Alucinación en el Reporte",
    client: "Clínica Norte",
    category: "rescate",
    tag: "Verificación · Inspector",
    difficulty: "Inicial",
    duration: "3 min",
    summary: "Inspecciona frase por frase un reporte hecho por IA frente a la fuente real y elimina los datos inventados.",
    incident:
      "Antes de enviar el reporte mensual a dirección, detectamos que el resumen de la IA añadió cifras convincentes que no están en las notas.",
    goal: "Marca exactamente las 2 frases inventadas en el borrador y corre el escáner de verificación.",
  },
  {
    id: "ai-multimodal-receipt",
    title: "Pipeline de Tickets Borrosos",
    client: "Finanzas Claras",
    category: "laboratorio",
    tag: "Multimodal · Flujo",
    difficulty: "Intermedio",
    duration: "4 min",
    summary: "Configura un flujo que procese fotos de recibos sin adivinar dígitos borrosos ni duplicar gastos.",
    incident:
      "Cuando una foto sale borrosa ($2_0.00), la IA inventa $280.00 y además está registrando tickets repetidos dos veces.",
    goal: "Ajusta las 3 reglas del pipeline y prueba un lote de 3 recibos reales (limpio, borroso y duplicado).",
  },
  {
    id: "ai-story-workflow",
    title: "Flujo de Contenido Multimodal",
    client: "Editorial Luz",
    category: "laboratorio",
    tag: "Automatización · Flujos",
    difficulty: "Intermedio",
    duration: "4 min",
    summary: "Conecta disparador, filtro sin IA, paso de IA y revisión humana para convertir notas de voz en apuntes.",
    incident:
      "El equipo envía audios vacíos o repetidos directo a la IA (gastando presupuesto) y publica resúmenes sin revisar nombres.",
    goal: "Arma el flujo de 4 etapas y ejecuta el lote de prueba para validar ahorro y precisión.",
  },
  {
    id: "ai-deepfake-shield",
    title: "Escudo Anti-Engaños en Vivo",
    client: "Soporte Nube",
    category: "rescate",
    tag: "Seguridad · Deepfakes",
    difficulty: "Avanzado",
    duration: "3 min",
    summary: "Detecta señales de un audio clonado urgente y aplica el protocolo seguro antes de perder fondos o datos.",
    incident:
      "Llega un audio con la voz exacta del coordinador pidiendo transferir $500 ya y pegar una clave interna en un chat externo.",
    goal: "Marca las señales de alerta reales y elige el protocolo de respuesta para bloquear el ataque.",
  },
];
