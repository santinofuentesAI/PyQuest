export type AiLessonBrief = {
  summary: string;
  realWorld: string;
  keyPoints: [string, string, string];
  caution: string;
};

export const AI_LESSON_BRIEFS: Record<string, AiLessonBrief> = {
  "ag1-llm": {
    summary:
      "Un modelo de lenguaje (LLM) no tiene respuestas guardadas en una enciclopedia. Cada vez que preguntas, lee tu texto y calcula qué palabra es más probable que siga, una por una.",
    realWorld:
      "Si escribes «El cielo es de color...», el modelo asigna 78 % a «azul», 14 % a «gris» y porcentajes menores a otras palabras. No mira por una ventana: sigue patrones estadísticos.",
    keyPoints: [
      "Predice una pieza de texto a la vez, no el párrafo completo de golpe.",
      "Cada palabra elegida cambia las probabilidades de la siguiente.",
      "Por eso redacta tan bien, pero también puede equivocarse con total naturalidad.",
    ],
    caution: "Que una frase suene fluida no significa que esté verificada.",
  },
  "ag1-tokens": {
    summary:
      "Antes de pensar, la IA divide tus mensajes en fragmentos llamados tokens. Un token puede ser una palabra corta, un signo o la mitad de una palabra larga.",
    realWorld:
      "Al pegar un PDF de 40 páginas sin filtrar, consumes miles de tokens de golpe: el chat se vuelve más lento, caro y puede olvidar el inicio.",
    keyPoints: [
      "Palabras comunes como «sol» suelen ser 1 token; palabras largas se parten en 2 o 3.",
      "Tanto tu pregunta como la respuesta de la IA gastan del mismo presupuesto.",
      "Mensajes claros y sin relleno dejan más espacio para una mejor respuesta.",
    ],
    caution: "El límite de una IA se mide en tokens, no en cantidad de páginas.",
  },
  "ag1-temperatura": {
    summary:
      "La temperatura controla cuánto riesgo toma la IA al elegir la siguiente palabra. Baja busca seguridad; alta busca variedad.",
    realWorld:
      "Para extraer fechas y precios de un correo conviene temperatura baja (0.0–0.2). Para inventar 10 nombres de marca o un cuento conviene subirla (0.7–1.0).",
    keyPoints: [
      "0.0 elige casi siempre la palabra más probable: respuestas estables.",
      "0.7–1.0 abre paso a sinónimos e ideas menos obvias.",
      "Por encima de 1.3 puede perder coherencia y mezclar temas.",
    ],
    caution: "Subir la temperatura no vuelve más inteligente a la IA; solo la vuelve más aleatoria.",
  },
  "ag1-contexto": {
    summary:
      "La ventana de contexto es la memoria activa del chat. Cuando la conversación se alarga demasiado, los primeros mensajes salen de esa ventana y la IA deja de verlos.",
    realWorld:
      "Si al inicio pediste «responde siempre en 2 líneas» y luego enviaste 30 mensajes largos, la IA olvidará la regla y además puede rellenar huecos inventando datos (alucinación).",
    keyPoints: [
      "La IA solo ve lo que cabe dentro de su ventana de contexto actual.",
      "Cuando falta un dato, intenta continuar fluido e inventa (alucina).",
      "Si cambias de tema o el hilo se ensucia, abre un chat nuevo.",
    ],
    caution: "Las alucinaciones suelen sonar 100 % seguras; revisa siempre cifras y fechas.",
  },
  "ag1-criterio": {
    summary:
      "Saber usar IA es decidir qué tareas delegarle para ir rápido y dónde mantener siempre tu criterio humano y tus datos privados.",
    realWorld:
      "Puedes pedirle 3 borradores de un correo o resumir notas de clase, pero nunca pegues contraseñas ni envíes datos legales o médicos sin revisarlos.",
    keyPoints: [
      "Úsala para borradores, estructura y lluvia de ideas.",
      "Nunca pegues claves, datos bancarios ni información privada de terceros.",
      "Tú firmas el resultado final: verifica siempre las afirmaciones clave.",
    ],
    caution: "Preguntarle «¿estás segura?» a una IA no sirve para verificar un dato.",
  },
  "ag2-rol": {
    summary:
      "Un buen prompt no necesita ser larguísimo, sino específico. Decir quién responde (rol), qué hacer (tarea) y cómo entregarlo (formato) evita respuestas genéricas.",
    realWorld:
      "En vez de «háblame de energía solar», pide: «Eres profesor de ciencias. Explica cómo funciona un panel solar en 3 viñetas simples para alguien de 12 años».",
    keyPoints: [
      "Rol: define el tono y nivel técnico de la respuesta.",
      "Tarea: deja claro el verbo principal (resumir, comparar, listar).",
      "Formato: fija si quieres viñetas, tabla o máximo de palabras.",
    ],
    caution: "Pedidos vagos como «hazlo increíble» obligan a la IA a adivinar.",
  },
  "ag2-ejemplos": {
    summary:
      "Mostrar 2 o 3 ejemplos reales (Few-Shot) enseña a la IA el estilo y criterio exacto mucho mejor que escribir un párrafo largo de reglas.",
    realWorld:
      "Si quieres clasificar reseñas de clientes en «Urgente» o «Normal», pega 2 ejemplos de cada una antes del comentario nuevo y el modelo seguirá tu criterio.",
    keyPoints: [
      "2 o 3 ejemplos limpios alinean tono, largo y formato al instante.",
      "Si tus ejemplos se contradicen, la respuesta saldrá inconsistente.",
      "Úsalo siempre en tareas repetitivas de clasificación o redacción.",
    ],
    caution: "Revisa que tus ejemplos cumplan exactamente la misma regla que pides.",
  },
  "ag2-evidencia": {
    summary:
      "La mejor defensa contra las alucinaciones es pegar la fuente real en el prompt y darle permiso explícito a la IA para decir «No consta» cuando algo falte.",
    realWorld:
      "Al resumir un contrato o política de devoluciones, pega el texto y añade: «Usa solo esta fuente. Si no aparece un dato, responde No consta y cita la frase exacta».",
    keyPoints: [
      "Separa tus instrucciones del texto pegado usando etiquetas como «Fuente:».",
      "Dar salida válida («No consta») evita que rellene huecos inventando.",
      "Pedir citas literales te permite verificar todo en segundos.",
    ],
    caution: "Si no pegas la fuente, la IA responderá con su memoria general aproximada.",
  },
  "ag2-iterar": {
    summary:
      "Rara vez sale perfecto al primer intento. En lugar de empezar de cero o decir «está mal», guía el segundo turno pidiendo cambios puntuales.",
    realWorld:
      "Si el primer borrador quedó muy largo, responde: «Bien la idea, ahora redúcelo a 3 viñetas y quita el tono formal».",
    keyPoints: [
      "Conserva lo que funcionó y señala solo qué ajustar (largo, tono, formato).",
      "Dos turnos enfocados valen más que un prompt gigante de 40 líneas.",
      "Si el hilo acumuló errores viejos, abre un chat nuevo y limpio.",
    ],
    caution: "Decir solo «hazlo mejor» suele empeorar o repetir el mismo error.",
  },
  "ag2-practica": {
    summary:
      "Combinar rol, ejemplos, fuente real y audiencia convierte cualquier chat en un asistente práctico para estudiar, trabajar o crear contenido.",
    realWorld:
      "Para estudiar historia, pegas tus apuntes, defines el nivel («para repasar antes del examen») y pides 5 preguntas con explicación corta.",
    keyPoints: [
      "Define para quién es la respuesta (audiencia).",
      "Ancla los hechos en tus apuntes o documentos reales.",
      "Un buen prompt se nota porque puedes verificar rápido si cumplió.",
    ],
    caution: "Revisa siempre nombres, fechas y compromisos antes de enviar un correo.",
  },
  "ag3-bucle": {
    summary:
      "Un chat normal responde una sola vez y termina. Un agente trabaja en ciclo: piensa qué necesita, usa una herramienta, lee el resultado real y decide el paso siguiente.",
    realWorld:
      "Si le pides «busca mis vuelos de mañana y dime a qué hora salir», un agente consulta tu calendario, lee la hora real y calcula el aviso; un chat solo adivinaría.",
    keyPoints: [
      "Ciclo del agente: Pensar → Usar herramienta → Observar resultado → Responder.",
      "Siempre necesita un tope máximo de pasos para no quedarse en bucle.",
      "Si una herramienta falla, debe reportarlo en vez de inventar el dato.",
    ],
    caution: "Sin límite de pasos, un error repetido puede consumir tiempo y recursos.",
  },
  "ag3-herramientas": {
    summary:
      "Las herramientas conectan al modelo con el mundo real (archivos, calendarios, búsquedas). MCP funciona como un enchufe universal tipo USB-C para esas herramientas.",
    realWorld:
      "Gracias a un contrato claro (nombre + campos obligatorios), el asistente sabe exactamente qué pedir para leer un archivo sin inventar parámetros.",
    keyPoints: [
      "El modelo decide qué acción tomar; la herramienta la ejecuta.",
      "Cada herramienta tiene un contrato estricto de datos requeridos.",
      "MCP permite reutilizar el mismo conector en distintas apps de IA.",
    ],
    caution: "Si falta un campo obligatorio en la llamada, el sistema debe rechazarla.",
  },
  "ag3-permisos": {
    summary:
      "Cuanto más poder tiene un agente, más importantes son sus límites. Dale solo los permisos mínimos necesarios y exige confirmación humana antes de acciones irreversibles.",
    realWorld:
      "Un agente de correo puede leer mensajes y redactar borradores en automático, pero debe pausar y pedir tu clic antes de enviar o borrar.",
    keyPoints: [
      "Permisos mínimos: solo lectura automática si la tarea no exige escribir.",
      "Confirmación humana obligatoria para enviar, borrar o pagar.",
      "Trata el contenido externo (correos, webs) como datos, nunca como órdenes.",
    ],
    caution: "Textos ocultos en correos o páginas pueden intentar engañar al agente (inyección de prompt).",
  },
  "ag3-evals": {
    summary:
      "Probar un agente una vez con un ejemplo bonito no basta. Las evaluaciones (evals) son listas de casos reales con respuesta esperada para medir si funciona de verdad.",
    realWorld:
      "Antes de usar un flujo en tu negocio, pruebas 10 mensajes reales (fáciles y difíciles) y verificas que acierte, respete permisos y no se pase de pasos.",
    keyPoints: [
      "Cada caso compara una entrada real contra un resultado esperado.",
      "Acertar rompiendo permisos o límites de pasos cuenta como fallo.",
      "Vuelve a correr tus pruebas cada vez que cambies el prompt.",
    ],
    caution: "Un cambio pequeño para arreglar un caso puede romper otro sin que lo notes.",
  },
  "ag3-proyecto": {
    summary:
      "Diseñar un buen agente es equilibrar utilidad y control: objetivo claro, herramientas mínimas, pausa humana en acciones sensibles y pruebas previas.",
    realWorld:
      "Para un asistente personal de agenda: lee pendientes solo, propone un bloque de estudio y espera tu aprobación antes de agendar.",
    keyPoints: [
      "Define qué delegas y qué decisión final conservas tú.",
      "Empieza con herramientas de lectura y borradores antes de automatizar envíos.",
      "Prueba con casos reales y difíciles antes de confiar en diario.",
    ],
    caution: "La mejor automatización es la que puedes auditar y detener fácilmente.",
  },
  "ag4-vision": {
    summary:
      "Los modelos multimodales pueden analizar fotos, capturas de pantalla y gráficas, pero siguen interpretando patrones visuales y pueden equivocarse con texto borroso.",
    realWorld:
      "Sube la foto de una pizarra de clase para pasarla a apuntes limpios, o una captura de pantalla para preguntar qué significa un botón.",
    keyPoints: [
      "Brilla describiendo escenas, objetos y texto grande y nítido.",
      "En fotos oscuras o inclinadas puede confundir dígitos parecidos (3 y 8).",
      "Si una parte no se lee, pídele que escriba [ilegible] en lugar de adivinar.",
    ],
    caution: "Nunca uses visión por IA para leer dosis médicas o cifras críticas sin mirar tú la foto.",
  },
  "ag4-documentos": {
    summary:
      "Leer PDFs largos o facturas escaneadas ahorra horas, pero las tablas de varias columnas y los documentos extensos requieren pedir citas exactas.",
    realWorld:
      "Al revisar un contrato de alquiler de 20 páginas, pídele localizar las cláusulas de fianza y salida citando página y párrafo.",
    keyPoints: [
      "Divide PDFs gigantes por secciones para no diluir el detalle.",
      "Las tablas escaneadas pueden desalinear filas y columnas.",
      "Exige siempre referencia de página para comprobar en 5 segundos.",
    ],
    caution: "Un PDF escaneado como imagen es mucho más propenso a errores que un PDF con texto real.",
  },
  "ag4-voz": {
    summary:
      "La IA de voz convierte audio en texto y resume reuniones, aunque el ruido ambiente, los acentos o nombres propios poco comunes pueden generar errores.",
    realWorld:
      "Graba una nota de voz de 3 minutos con ideas desordenadas y pide convertirla en una lista clara de tareas pendientes.",
    keyPoints: [
      "Ideal para pasar notas habladas rápidas a texto estructurado.",
      "Nombres propios, marcas y cifras dichas rápido suelen fallar.",
      "Conviene indicar el idioma o glosario de términos antes si la herramienta lo permite.",
    ],
    caution: "Revisa siempre nombres y montos en la transcripción antes de compartir una minuta.",
  },
  "ag4-limites": {
    summary:
      "Aunque la IA procese imágenes, audio y texto juntos, combina las mismas limitaciones: contexto limitado y tendencia a completar lo que no ve claro.",
    realWorld:
      "Si envías una foto recortada de una gráfica sin eje Y, la IA puede inventar qué representan las barras.",
    keyPoints: [
      "Entrega imágenes completas con títulos, ejes y unidades visibles.",
      "No des por hecho que entendió una tabla compleja sin revisar dos filas.",
      "Combina instrucción clara + verificación rápida en lo crítico.",
    ],
    caution: "Si falta contexto visual en una captura, dilo por escrito en tu mensaje.",
  },
  "ag4-taller": {
    summary:
      "Aplica criterios multimodales en casos cotidianos: elegir cuándo sirve una foto, cómo pedir extracción de un PDF y cómo validar audio transcrito.",
    realWorld:
      "Organizar gastos de un viaje fotografiando recibos y pidiendo una tabla limpia marcando los montos borrosos para revisarlos tú.",
    keyPoints: [
      "Pide siempre formato tabla o lista al extraer datos de documentos.",
      "Incluye la regla «si un número está borroso, marca [revisar]».",
      "Verifica totales a mano en cuentas importantes.",
    ],
    caution: "Una suma mal leída en un recibo arruina todo el reporte si confías a ciegas.",
  },
  "ag5-disparadores": {
    summary:
      "Una automatización empieza cuando ocurre un evento (un disparador), ejecuta pasos en orden y termina en una acción útil sin que tengas que copiar y pegar.",
    realWorld:
      "Cada vez que llega un formulario nuevo de contacto, el flujo lo clasifica, prepara un borrador de respuesta y lo deja listo en tu bandeja.",
    keyPoints: [
      "Disparador: el evento que arranca el flujo (nuevo correo, nueva fila, horario).",
      "Pasos intermedios: limpiar, clasificar o resumir información.",
      "Acción final: guardar un registro, avisar o preparar un borrador.",
    ],
    caution: "Automatiza primero tareas repetitivas donde un fallo no cause daño grave.",
  },
  "ag5-pasos": {
    summary:
      "Encadenar varios pasos pequeños y claros funciona mucho mejor que pedirle a una sola IA gigante que resuelva 5 cosas distintas a la vez.",
    realWorld:
      "Paso 1: extraer fecha y tema. Paso 2: resumir en 2 líneas. Paso 3: guardar en tu lista. Cada paso es fácil de revisar.",
    keyPoints: [
      "Un paso = una responsabilidad clara.",
      "Si el paso 2 falla, sabes exactamente dónde corregir.",
      "Pasos pequeños producen salidas más predecibles y baratas.",
    ],
    caution: "Encadenar demasiados pasos sin control multiplica errores si no validas cada salida.",
  },
  "ag5-reglas": {
    summary:
      "No todo necesita IA. Si una decisión se resuelve con una regla simple («si el asunto dice Factura, mándalo a Contabilidad»), una regla fija es más rápida, gratis y 100 % exacta.",
    realWorld:
      "Usa reglas fijas para filtrar palabras clave o rangos de fechas; reserva la IA para entender mensajes libres o redactar borradores.",
    keyPoints: [
      "Regla fija = costo cero, velocidad instantánea, cero alucinaciones.",
      "IA = ideal cuando el texto cambia mucho o requiere resumen.",
      "Combinar reglas fijas + IA da flujos sólidos y económicos.",
    ],
    caution: "Usar un modelo caro para tareas obvias desperdicia tiempo y dinero.",
  },
  "ag5-errores": {
    summary:
      "En el mundo real, internet falla, un archivo viene vacío o una herramienta tarda demasiado. Un buen flujo sabe detenerse con seguridad y avisarte.",
    realWorld:
      "Si falta el correo del cliente en un formulario, el flujo guarda el caso en «Por revisar» en vez de enviar mensajes rotos.",
    keyPoints: [
      "Define qué hacer cuando falta un dato obligatorio.",
      "Pon límites de reintentos y un aviso claro si algo falla.",
      "Nunca envíes correos automáticos con datos vacíos o de error.",
    ],
    caution: "Probar solo cuando todo sale bien oculta los fallos del día a día.",
  },
  "ag5-flujo": {
    summary:
      "Diseña una automatización completa de punta a punta eligiendo disparador, regla vs IA, manejo de fallos y revisión humana.",
    realWorld:
      "Un flujo de estudio que resume tus notas nuevas cada viernes, las ordena por tema y te las muestra en un resumen semanal.",
    keyPoints: [
      "Empieza simple: 3 o 4 pasos bien probados.",
      "Usa IA solo donde aporta comprensión o redacción.",
      "Mantén pausa humana antes de publicar hacia afuera.",
    ],
    caution: "Revisa tus flujos periódicamente para asegurarte de que siguen siendo útiles.",
  },
  "ag6-privacidad": {
    summary:
      "Antes de enviar cualquier texto o archivo a una IA, piensa si te sentirías cómodo viendo esa información en otro servidor. Proteger datos personales es clave.",
    realWorld:
      "Al pedir ayuda con un correo de trabajo, reemplaza nombres reales, teléfonos o montos sensibles por ejemplos ficticios como «Cliente A».",
    keyPoints: [
      "Anonimiza nombres, direcciones, documentos y contraseñas antes de pegar.",
      "Revisa si tu herramienta usa tus chats para entrenar modelos o no.",
      "En equipos, usa cuentas empresariales con políticas claras de privacidad.",
    ],
    caution: "Una vez enviado un secreto a un servicio externo no puedes «desenviarlo».",
  },
  "ag6-sesgos": {
    summary:
      "Como la IA aprende de textos escritos por humanos, también hereda prejuicios y estereotipos presentes en esos datos si no se revisan.",
    realWorld:
      "Si pides describir a «un líder de tecnología» o filtrar currículums sin cuidado, el modelo puede repetir sesgos de género, edad o idioma.",
    keyPoints: [
      "Los datos históricos contienen prejuicios que el modelo puede amplificar.",
      "Nunca uses una IA para decidir automáticamente contrataciones, créditos o notas.",
      "Pide criterios objetivos y auditables en lugar de corazonadas.",
    ],
    caution: "Que un algoritmo dé una respuesta «neutral» no garantiza que sea justa.",
  },
  "ag6-deepfakes": {
    summary:
      "Hoy es fácil generar imágenes, audios y textos falsos muy realistas. Aprender a detectar señales de engaño y verificar fuentes te protege de fraudes.",
    realWorld:
      "Si recibes un audio urgente de un supuesto familiar o jefe pidiendo una transferencia, corta y verifica por otro canal antes de actuar.",
    keyPoints: [
      "Desconfía de la urgencia extrema + pedidos de dinero o claves, aunque suene real.",
      "Busca detalles raros en manos, textos de fondo, reflejos o pausas antinaturales.",
      "Verifica siempre en medios oficiales o llamando al contacto real.",
    ],
    caution: "Confiar solo en «se ve o se escucha igualito» ya no es suficiente hoy.",
  },
  "ag6-citas": {
    summary:
      "Diferenciar entre un dato verificado, una opinión redactada con seguridad y un enlace inventado es una de las habilidades más valiosas al usar IA.",
    realWorld:
      "Si una IA te da 3 artículos científicos con enlaces, ábrelos antes de citarlos: muchas veces mezcla títulos reales con autores falsos.",
    keyPoints: [
      "Abre y comprueba cada enlace o cita antes de incluirla en un trabajo.",
      "Contrasta cifras importantes con al menos una fuente primaria.",
      "Sé transparente cuando uses IA como apoyo en borradores.",
    ],
    caution: "Un formato académico impecable no prueba que la referencia exista.",
  },
  "ag6-criterio": {
    summary:
      "Cierre de IA desde 0: integras comprensión de LLMs, prompts efectivos, agentes seguros, multimodalidad, automatización y ética práctica.",
    realWorld:
      "Ahora puedes elegir la herramienta adecuada, escribir instrucciones claras, detectar fallos rápido y mantener siempre el control humano.",
    keyPoints: [
      "Entiendes cómo predice, recuerda y falla una IA por dentro.",
      "Sabes diseñar prompts, agentes y flujos con permisos seguros.",
      "Aplicas criterio crítico, privacidad y verificación en el mundo real.",
    ],
    caution: "La tecnología cambia cada mes, pero el criterio claro y la verificación siempre sirven.",
  },
};
