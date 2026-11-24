import type { LibraryArticle } from "./library";

function a(
  id: string,
  title: string,
  kicker: string,
  minutes: number,
  blocks: LibraryArticle["blocks"]
): LibraryArticle {
  return { id, unitId: id, title, kicker, minutes, blocks };
}

export const TRACK_LIBRARY: LibraryArticle[] = [
  a("da1", "Preguntas que un dato puede responder", "Análisis de datos", 7, [
    { type: "p", text: "Un análisis no empieza por el gráfico. Empieza por una pregunta con recorte (qué periodo o grupo), una métrica y un denominador n. Sin n, un 12 es un adorno." },
    { type: "h", text: "Fila, columna, métrica" },
    { type: "glossary", items: [
      { term: "Fila", def: "Una observación: un pedido, un día, una persona." },
      { term: "Columna", def: "La misma variable medida en cada fila." },
      { term: "Métrica", def: "El número que resume la pregunta (suma, media, tasa)." },
    ] },
    { type: "code", code: "ventas = [4, 2, 6]\nn = len(ventas)\nprint(n, sum(ventas) / n)", caption: "n y media juntos." },
    { type: "callout", tone: "warn", text: "No dividas si n es 0. Una lista vacía no tiene media." },
  ]),
  a("da2", "Limpiar sin esconder el sucio", "Análisis de datos", 8, [
    { type: "p", text: "Un NaN no es un cero. Cero es una medición; NaN es 'no sé'. Si imputas o borras, cuenta cuántas filas tocaste." },
    { type: "code", code: "import pandas as pd\ns = pd.Series([4.0, None, 6.0])\nprint(int(s.isna().sum()))\nprint(s.mean())", caption: "1 nulo; la media usa n efectivo = 2." },
    { type: "h", text: "Agrupar con el tamaño a cuestas" },
    { type: "p", text: "groupby separa. size/count dice de cuántas filas habla cada grupo. Un 100% de n=1 no es una ley." },
    { type: "callout", tone: "tip", text: "to_numeric(..., errors='coerce') convierte basura en NaN. Después decides." },
  ]),
  a("da3", "Contar el hallazgo", "Análisis de datos", 7, [
    { type: "p", text: "Barras comparan categorías. El título dice el hallazgo, no el nombre de la columna. El eje Y nombra la unidad." },
    { type: "code", code: "casos, total = 3, 12\nprint(f'{casos} de {total}: {casos / total * 100:.0f}%')", caption: "El 25% se puede auditar." },
    { type: "callout", tone: "warn", text: "Truncar el eje de una barra de 10.0 vs 10.2 convierte un empate en un abismo." },
    { type: "list", items: ["Hallazgo", "Evidencia (n)", "Límite (qué no afirma)"] },
  ]),
  a("ag1", "¿Cómo funciona una IA por dentro?", "IA desde 0", 6, [
    { type: "p", text: "Una IA de texto (LLM) no busca respuestas guardadas en una enciclopedia. Lee tu frase en piezas llamadas tokens y calcula qué pieza es más probable a continuación." },
    { type: "glossary", items: [
      { term: "Token", def: "Pieza de texto (una palabra corta o parte de una larga) con la que el modelo mide memoria y costo." },
      { term: "Temperatura", def: "Control de creatividad: baja (0.0) elige lo más seguro; alta (1.0+) explora ideas más variadas." },
      { term: "Ventana de contexto", def: "La memoria activa del chat: lo que se sale de esa ventana deja de estar visible." },
      { term: "Alucinación", def: "Un dato inventado que suena convincente porque el modelo priorizó sonar fluido." },
    ] },
    { type: "callout", tone: "idea", text: "Fluidez no es sinónimo de verdad: comprueba siempre cifras, fechas y citas importantes." },
  ]),
  a("ag2", "Prompts que sí funcionan", "IA desde 0", 6, [
    { type: "p", text: "Un buen prompt no necesita ser larguísimo, sino claro. Si le dices rol, tarea, formato y le pegas la fuente real, la respuesta cambia por completo." },
    { type: "list", items: [
      "Rol + tarea + formato: quién responde, qué hace y cómo quieres verlo.",
      "Few-Shot: 2 ejemplos claros enseñan mejor que un párrafo de reglas.",
      "Evidencia real: pega el texto base y permite responder «No consta».",
      "Iterar en 2 turnos: pide ajustes concretos de largo, tono o formato.",
    ] },
    { type: "callout", tone: "tip", text: "Cuando cambies de tema por completo, abre un chat nuevo para no arrastrar ruido del hilo anterior." },
  ]),
  a("ag3", "Agentes de IA: herramientas y seguridad", "IA desde 0", 7, [
    { type: "p", text: "Un chat solo responde texto. Un agente sigue un ciclo: piensa qué necesita, usa una herramienta (como leer archivos o buscar datos), observa el resultado real y decide el siguiente paso." },
    { type: "glossary", items: [
      { term: "Herramienta (Tool)", def: "Acción concreta que conecta al modelo con el mundo real mediante un contrato de datos." },
      { term: "MCP", def: "Estándar tipo USB-C para enchufar herramientas y datos a distintos asistentes de IA." },
      { term: "Permisos mínimos", def: "Dar acceso solo a lo necesario y pedir confirmación humana en acciones irreversibles." },
      { term: "Eval", def: "Casos de prueba con resultado esperado para medir si el agente es confiable." },
    ] },
    { type: "callout", tone: "warn", text: "Un agente siempre debe tener límite de pasos y confirmación humana antes de borrar, enviar o pagar." },
  ]),
  a("ag4", "IA con imágenes, voz y PDFs", "IA desde 0", 6, [
    { type: "p", text: "Los modelos multimodales analizan capturas, documentos y notas de voz, pero siguen prediciendo patrones y pueden adivinar si la imagen es borrosa o el audio tiene ruido." },
    { type: "list", items: [
      "Fotos y recibos: exige marcar [ilegible] cuando un número no se vea claro.",
      "PDFs largos: pide página y cita literal para verificar en segundos.",
      "Voz: revisa nombres propios, fechas y montos antes de compartir minutas.",
    ] },
    { type: "callout", tone: "tip", text: "Sube gráficas completas con título y ejes visibles para evitar interpretaciones inventadas." },
  ]),
  a("ag5", "Automatizaciones y flujos sin código", "IA desde 0", 6, [
    { type: "p", text: "Un buen flujo automático combina un disparador, reglas fijas para lo exacto, IA para texto libre y manejo de errores para detenerse con seguridad." },
    { type: "list", items: [
      "Divide un proceso grande en 3 o 4 pasos pequeños y fáciles de probar.",
      "Usa reglas fijas primero: son instantáneas, gratis y no alucinan.",
      "Mantén revisión humana antes de enviar mensajes importantes hacia afuera.",
    ] },
    { type: "callout", tone: "warn", text: "Fija siempre límites de repeticiones y costo para evitar bucles accidentales." },
  ]),
  a("ag6", "Privacidad, sesgos y verificación", "IA desde 0", 6, [
    { type: "p", text: "El criterio humano sigue siendo clave: cuida qué datos compartes, detecta prejuicios heredados en las respuestas y comprueba audios urgentes o citas antes de confiar." },
    { type: "list", items: [
      "Anonimiza nombres, teléfonos y claves antes de pegar casos reales.",
      "Abre y verifica todo enlace o referencia que genere una IA.",
      "Ante audios urgentes pidiendo dinero o claves, confirma siempre por otro canal.",
    ] },
    { type: "callout", tone: "idea", text: "Transparencia, privacidad y verificación te convierten en un usuario profesional de IA." },
  ]),
];
