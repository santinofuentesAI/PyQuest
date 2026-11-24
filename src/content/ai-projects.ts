export type AiBuilderField = {
  id: string;
  label: string;
  options: string[];
  placeholder?: string;
};

export type AiProject =
  | {
      kind: "builder";
      id: string;
      title: string;
      tag: string;
      summary: string;
      promptIntro: string;
      fields: AiBuilderField[];
      buildArtifact: (values: Record<string, string>) => string;
    }
  | {
      kind: "audit";
      id: string;
      title: string;
      tag: string;
      summary: string;
      scenario: string;
      choices: { id: string; label: string; why: string }[];
      correctChoiceId: string;
      artifactTemplate: string;
    };

export const AI_PROJECTS: AiProject[] = [
  {
    kind: "builder",
    id: "ai-creative-prompt",
    title: "Estudio de Prompt Creativo",
    tag: "Creativo · Prompts",
    summary: "Combina rol, tema, analogía y formato para crear un prompt listo para usar en tu día a día.",
    promptIntro: "Elige o personaliza cada bloque y mira cómo queda tu prompt profesional en tiempo real:",
    fields: [
      {
        id: "rol",
        label: "1. Quién responde (Rol)",
        options: ["Tutor paciente", "Guionista creativo", "Editor claro y directo", "Diseñador de producto"],
      },
      {
        id: "audiencia",
        label: "2. Para quién es (Audiencia)",
        options: ["Para alguien que empieza desde cero", "Para un equipo ocupado", "Para estudiantes de 14 años"],
      },
      {
        id: "formato",
        label: "3. Cómo lo entrega (Formato)",
        options: ["3 viñetas con un ejemplo real", "Una historia corta en 4 líneas", "Tabla comparativa simple"],
      },
      {
        id: "tema",
        label: "4. Tu idea o tema",
        options: ["Cómo funciona una IA", "Plan de estudio semanal", "Presentación de mi proyecto"],
        placeholder: "Escribe tu propio tema…",
      },
    ],
    buildArtifact: (v) =>
      `Prompt creativo (${v.tema})\n` +
      `Rol: Actúa como ${v.rol.toLowerCase()}.\n` +
      `Audiencia: Explica el tema «${v.tema}» ${v.audiencia.toLowerCase()}.\n` +
      `Formato: Entrega el resultado en ${v.formato.toLowerCase()}.\n` +
      `Regla de calidad: Si falta un dato real, dilo en lugar de inventar.`,
  },
  {
    kind: "builder",
    id: "ai-safe-agent-studio",
    title: "Diseña tu Agente Personal",
    tag: "Creativo · Agentes",
    summary: "Arma el plano completo de un asistente con disparador, herramienta permitida, pausa humana y límite.",
    promptIntro: "Configura las 4 piezas clave de un agente confiable:",
    fields: [
      {
        id: "objetivo",
        label: "1. Misión del agente",
        options: ["Organizar mis tareas de estudio", "Resumir correos largos del día", "Preparar notas de reuniones"],
      },
      {
        id: "herramienta",
        label: "2. Herramienta automática (solo lectura)",
        options: ["leer_pendientes", "leer_bandeja_entrada", "leer_notas_audio"],
      },
      {
        id: "pausa",
        label: "3. Acción que exige tu clic (Permiso)",
        options: ["Enviar correo o mensaje", "Agendar en calendario", "Borrar elementos antiguos"],
      },
      {
        id: "limite",
        label: "4. Presupuesto máximo de pasos",
        options: ["Máximo 3 pasos", "Máximo 5 pasos", "Máximo 4 pasos + aviso si falla"],
      },
    ],
    buildArtifact: (v) =>
      `Plano de Agente Seguro\n` +
      `Misión: ${v.objetivo}\n` +
      `Herramienta automática (lectura): ${v.herramienta}\n` +
      `Pausa obligatoria (humano): ${v.pausa}\n` +
      `Límite de parada: ${v.limite}`,
  },
  {
    kind: "builder",
    id: "ai-story-workflow",
    title: "Flujo de Contenido Multimodal",
    tag: "Creativo · Flujos",
    summary: "Diseña una automatización que transforma notas de voz o fotos en apuntes verificados.",
    promptIntro: "Conecta entrada, regla rápida, paso de IA y verificación:",
    fields: [
      {
        id: "entrada",
        label: "1. Qué entra al flujo",
        options: ["Foto de pizarra de clase", "Nota de voz de 3 minutos", "PDF de apuntes largos"],
      },
      {
        id: "regla",
        label: "2. Regla fija previa",
        options: ["Comprobar que el archivo no esté vacío", "Separar por fecha y materia", "Descartar archivos duplicados"],
      },
      {
        id: "ia",
        label: "3. Qué hace la IA",
        options: ["Extraer 3 ideas clave + [ilegible] si duda", "Crear 5 tarjetas de repaso", "Ordenar en tabla de resumen"],
      },
      {
        id: "cierre",
        label: "4. Cierre seguro",
        options: ["Revisar nombres y cifras antes de guardar", "Guardar en borrador semanal"],
      },
    ],
    buildArtifact: (v) =>
      `Flujo Multimodal Personal\n` +
      `Disparador: ${v.entrada}\n` +
      `Regla fija: ${v.regla}\n` +
      `Paso IA: ${v.ia}\n` +
      `Control humano: ${v.cierre}`,
  },
  {
    kind: "audit",
    id: "ai-hallucination-audit",
    title: "Audita una alucinación",
    tag: "Auditoría · Criterio",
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
    artifactTemplate:
      "Auditoría de alucinación (IA desde 0)\nFuente: 40 clientes (28 chat, 12 correo).\nFallo detectado: «95 % de satisfacción» no constaba en la fuente.\nResumen corregido: En abril atendimos 40 clientes: 28 por chat y 12 por correo.",
  },
  {
    kind: "audit",
    id: "ai-multimodal-receipt",
    title: "Revisor de Ticket y PDF",
    tag: "Auditoría · Multimodal",
    summary: "Evalúa una extracción de factura hecha por IA y evita que un dígito borroso arruine tu reporte.",
    scenario:
      "Foto de ticket: Panadería Luna · Total parcialmente borroso: $2_0.00\n" +
      "Salida de la IA: «Comercio: Panadería Luna · Total confirmado: $280.00»",
    choices: [
      {
        id: "a",
        label: "Exigir que marque $[2_0] o [ilegible] en lugar de adivinar el 8 sin verlo",
        why: "Correcto: en fotos borrosas la IA debe señalar la duda, no inventar el dígito.",
      },
      {
        id: "b",
        label: "Aceptar $280.00 porque parece un precio normal de panadería",
        why: "Adivinar precios en contabilidad o gastos introduce errores reales.",
      },
      {
        id: "c",
        label: "Borrar todo el registro de Panadería Luna",
        why: "El comercio sí se lee bien; solo falta confirmar el dígito borroso.",
      },
    ],
    correctChoiceId: "a",
    artifactTemplate:
      "Auditoría multimodal de ticket\nRegla aplicada: Marcar [ilegible] cuando un dígito no se distinga con claridad en lugar de adivinar.",
  },
  {
    kind: "audit",
    id: "ai-deepfake-shield",
    title: "Escudo Anti-Engaños",
    tag: "Auditoría · Seguridad",
    summary: "Responde con criterio ante un audio sintético urgente que pide datos sensibles.",
    scenario:
      "Recibes una nota de voz con la voz exacta de tu coordinador diciendo: «Estoy en una reunión, transfiere ya $500 a esta cuenta nueva y no me llames».",
    choices: [
      {
        id: "a",
        label: "No transferir y verificar llamando directamente a su número oficial o por otro canal",
        why: "Excelente: urgencia extrema + secreto + dinero son la señal clásica de audio clonado.",
      },
      {
        id: "b",
        label: "Transferir rápido para no quedar mal con tu coordinador",
        why: "Clonar una voz tarda segundos hoy; nunca actúes sin confirmar por otro canal.",
      },
      {
        id: "c",
        label: "Responder al mismo chat pidiendo su contraseña",
        why: "Si el chat está comprometido, responder ahí solo da más información al atacante.",
      },
    ],
    correctChoiceId: "a",
    artifactTemplate:
      "Protocolo Anti-Deepfake\nSeñales detectadas: urgencia artificial + petición de secreto + transferencia.\nAcción segura: cortar y verificar por llamada directa al contacto oficial.",
  },
];
