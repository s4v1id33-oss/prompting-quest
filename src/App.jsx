import { useState, useEffect, useRef } from "react";

// ════════════════════════════════════════════════════════════════════
//  PROMPTING QUEST v5.0 — FINAL EDITION
//  Creado por: s4v1id33-oss  |  github.com/s4v1id33-oss
//  Evaluado por IA real · Sin registro · Educación libre
// ════════════════════════════════════════════════════════════════════

// ─── PROVIDERS ───────────────────────────────────────────────────────────────
const PROVIDERS = [
  {
    id: "gemini", name: "Google Gemini", short: "Gemini",
    badge: "GRATIS", badgeColor: "#00FFD1",
    model: "gemini-2.0-flash",
    url: "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent",
    getKey: "https://aistudio.google.com/app/apikey",
    note: "60 req/min gratis · sin tarjeta",
    icon: "🟦",
    call: async (key, sys, user) => {
      const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${key}`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ contents: [{ parts: [{ text: `${sys}\n\n${user}` }] }] }),
      });
      const d = await r.json();
      if (d.error) throw new Error(d.error.message);
      return d.candidates?.[0]?.content?.parts?.[0]?.text || "";
    },
  },
  {
    id: "groq", name: "Groq (Llama 3)", short: "Groq",
    badge: "GRATIS", badgeColor: "#00FFD1",
    model: "llama-3.1-8b-instant",
    url: "https://api.groq.com/openai/v1/chat/completions",
    getKey: "https://console.groq.com/keys",
    note: "Ultra rápido · Llama 3 gratis",
    icon: "⚡",
    call: async (key, sys, user) => {
      const r = await fetch("https://api.groq.com/openai/v1/chat/completions", {
        method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
        body: JSON.stringify({ model: "llama-3.1-8b-instant", max_tokens: 500, messages: [{ role: "system", content: sys }, { role: "user", content: user }] }),
      });
      const d = await r.json();
      if (d.error) throw new Error(d.error.message);
      return d.choices?.[0]?.message?.content || "";
    },
  },
  {
    id: "openrouter", name: "OpenRouter", short: "OpenRouter",
    badge: "CRÉDITOS", badgeColor: "#FFE600",
    model: "meta-llama/llama-3.1-8b-instruct:free",
    url: "https://openrouter.ai/api/v1/chat/completions",
    getKey: "https://openrouter.ai/keys",
    note: "Accede a Claude, GPT, Llama con 1 key",
    icon: "🔀",
    call: async (key, sys, user) => {
      const r = await fetch("https://openrouter.ai/api/v1/chat/completions", {
        method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}`, "HTTP-Referer": "https://prompting-quest.app" },
        body: JSON.stringify({ model: "meta-llama/llama-3.1-8b-instruct:free", max_tokens: 500, messages: [{ role: "system", content: sys }, { role: "user", content: user }] }),
      });
      const d = await r.json();
      if (d.error) throw new Error(typeof d.error === "string" ? d.error : d.error.message);
      return d.choices?.[0]?.message?.content || "";
    },
  },
  {
    id: "anthropic", name: "Anthropic Claude", short: "Claude",
    badge: "PRUEBA", badgeColor: "#BF5FFF",
    model: "claude-haiku-4-5-20251001",
    url: "https://api.anthropic.com/v1/messages",
    getKey: "https://console.anthropic.com",
    note: "Claude Haiku · créditos de prueba al inicio",
    icon: "🧠",
    call: async (key, sys, user) => {
      const r = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-api-key": key, "anthropic-version": "2023-06-01", "anthropic-dangerous-direct-browser-access": "true" },
        body: JSON.stringify({ model: "claude-haiku-4-5-20251001", max_tokens: 500, system: sys, messages: [{ role: "user", content: user }] }),
      });
      const d = await r.json();
      if (d.error) throw new Error(d.error.message);
      return d.content?.[0]?.text || "";
    },
  },
  {
    id: "openai", name: "OpenAI GPT-4o mini", short: "GPT",
    badge: "PAGO", badgeColor: "#FF6B35",
    model: "gpt-4o-mini",
    url: "https://api.openai.com/v1/chat/completions",
    getKey: "https://platform.openai.com/api-keys",
    note: "Mínimo $5 · mayor compatibilidad",
    icon: "🤖",
    call: async (key, sys, user) => {
      const r = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
        body: JSON.stringify({ model: "gpt-4o-mini", max_tokens: 500, messages: [{ role: "system", content: sys }, { role: "user", content: user }] }),
      });
      const d = await r.json();
      if (d.error) throw new Error(d.error.message);
      return d.choices?.[0]?.message?.content || "";
    },
  },
];

// ─── AI EVALUATION ────────────────────────────────────────────────────────────
async function evaluateWithAI(levelId, userPrompt, provider, apiKey) {
  const level = LEVELS.find(l => l.id === levelId);
  const sys = `Eres AXIOM, la IA guardiana de NovaTech Corp en el año 2087. Evalúas si los reclutas Netrunner aplican correctamente las técnicas de prompt engineering.

TÉCNICA: ${level.technique}
REQUISITO ESTRICTO: ${level.strictRequirement}
CRITERIOS: ${level.criteria}

Sé EXIGENTE. Un prompt débil o incompleto NO debe pasar. Exige calidad real.

Responde SOLO con JSON válido sin markdown:
{"pass":boolean,"score":0-100,"quality":"DÉBIL"|"ACEPTABLE"|"SÓLIDO"|"ÉLITE","feedback":"2 frases cyberpunk explicando resultado","tip":"consejo específico si falla, vacío si pasa","improvement":"versión mejorada si falla, vacía si pasa"}`;
  const usr = `Prompt del recluta: "${userPrompt}"`;
  try {
    const text = await provider.call(apiKey, sys, usr);
    const m = text.match(/\{[\s\S]*\}/);
    if (m) return JSON.parse(m[0]);
  } catch (e) { console.warn("AI error:", e.message); }
  return localFallback(level, userPrompt);
}

// ─── FINAL REPORT (AI) ───────────────────────────────────────────────────────
async function generateFinalReport(completed, provider, apiKey) {
  const summary = LEVELS.map(l => {
    const c = completed[l.id];
    return `Nivel ${l.id} — ${l.technique}: ${c ? `Score ${c.score}/100, Calidad ${c.quality || "N/A"}, Intentos ${c.attempts || 1}` : "No completado"}`;
  }).join("\n");

  const sys = `Eres AXIOM, evaluadora final de Netrunners de NovaTech Corp. Analiza el rendimiento completo del recluta y genera un informe de mejora honesto y motivador.

Responde SOLO con JSON sin markdown:
{
  "rank": "RECLUTA"|"OPERATIVO"|"NETRUNNER"|"ÉLITE"|"LEYENDA",
  "rankMessage": "frase corta cyberpunk según el rango",
  "strengths": ["hasta 3 puntos fuertes detectados"],
  "improvements": [
    {"technique":"nombre","issue":"qué falló o fue débil","action":"acción concreta para mejorar","priority":"ALTA"|"MEDIA"|"BAJA"}
  ],
  "nextSteps": ["3 pasos concretos para seguir aprendiendo prompt engineering"],
  "finalMessage": "mensaje final inspirador en tono cyberpunk sobre seguir aprendiendo y que la IA es una herramienta que evoluciona"
}`;
  const usr = `Resultados del recluta:\n${summary}`;
  try {
    const text = await provider.call(apiKey, sys, usr);
    const m = text.match(/\{[\s\S]*\}/);
    if (m) return JSON.parse(m[0]);
  } catch (e) {}
  return defaultReport(completed);
}

function defaultReport(completed) {
  const scores = Object.values(completed).map(c => c.score || 0);
  const avg = scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : 0;
  const rank = avg >= 85 ? "LEYENDA" : avg >= 70 ? "ÉLITE" : avg >= 55 ? "NETRUNNER" : avg >= 40 ? "OPERATIVO" : "RECLUTA";
  return {
    rank, rankMessage: "Protocolo completado. La red te reconoce.",
    strengths: ["Completaste todos los niveles del Prompt Protocol", "Demostraste persistencia en la misión"],
    improvements: LEVELS.filter(l => (completed[l.id]?.score || 0) < 75).map(l => ({
      technique: l.technique, issue: "Score por debajo del umbral élite",
      action: `Practica más prompts con la técnica ${l.technique} en proyectos reales`,
      priority: "MEDIA"
    })),
    nextSteps: ["Practica cada técnica en situaciones reales de trabajo", "Combina técnicas: RTF + XML + Chain of Thought en un solo prompt", "Sigue explorando — el prompting evoluciona cada mes"],
    finalMessage: "El Prompt Protocol es tu arma. Pero recuerda: la IA es tu copiloto, no el piloto. Tú diriges."
  };
}

function localFallback(level, prompt) {
  const lower = prompt.toLowerCase();
  const hits = level.keywords.filter(k => lower.includes(k)).length;
  const len = prompt.trim().length;
  const pass = hits >= level.minKeywords && len >= level.minLength;
  const score = pass ? Math.min(55 + hits * 8 + Math.min(len / 10, 20), 88) : Math.min(hits * 12, 35);
  return {
    pass, score,
    quality: score >= 80 ? "SÓLIDO" : score >= 60 ? "ACEPTABLE" : score >= 35 ? "DÉBIL" : "INSUFICIENTE",
    feedback: pass ? "Señal verificada en la red corporativa. Protocolo aceptado." : "PROTOCOLO RECHAZADO — señal demasiado débil.",
    tip: pass ? "" : `Tu prompt necesita: ${level.tipsLocal}`,
    improvement: pass ? "" : level.improvementExample,
  };
}

// ─── LEVELS ───────────────────────────────────────────────────────────────────
const LEVELS = [
  {
    id:1, technique:"Formato de Salida", icon:"◈", glyph:"FMT",
    neonA:"#00FFD1", neonB:"#00B8A9", neonDim:"#003D35",
    zone:"ZONA-01 // DISTRITO NEON", tag:"DATOS.ESTRUCTURADOS",
    storyTitle:"MISIÓN: INFILTRAR EL ARCHIVO DIGITAL",
    storyText:"El Archivo Digital de NovaTech almacena datos sin estructura — un caos diseñado para confundir a hackers inexpertos. Tu primer protocolo: demostrar que puedes ordenar el caos. AXIOM solo acepta datos con estructura definida. Sin formato, la información es ruido. Con formato, es poder.",
    storyQuote:"«Los datos sin estructura son como electricidad sin cable — potencial desperdiciado.» — Manual Netrunner v7.2",
    task:"Solicita 3 hacks de productividad a la IA",
    requirement:"Especifica un formato de salida: lista numerada, tabla, bullet points, JSON…",
    strictRequirement:"El prompt debe incluir explícitamente qué formato quiere para la respuesta.",
    criteria:"Menciona al menos UN tipo de formato de salida específico.",
    minKeywords:1, minLength:30,
    keywords:["lista","tabla","bullet","numerada","formato","pasos","enumera","columnas","markdown","json","puntos","1."],
    hint:"Añade al final: 'en formato de lista numerada' o 'estructura como tabla'",
    tipsLocal:"especificar el formato: 'lista numerada', 'tabla con columnas', 'bullet points'",
    improvementExample:"Dame 3 hacks de productividad en formato de lista numerada, con emoji al inicio de cada punto.",
    examples:["Dame 3 hacks de productividad en formato de lista numerada con emoji al inicio","Muéstrame 3 técnicas de productividad en tabla: Técnica | Tiempo | Nivel"],
  },
  {
    id:2, technique:"Contexto Personal", icon:"◉", glyph:"CTX",
    neonA:"#BF5FFF", neonB:"#8A2BE2", neonDim:"#2D004D",
    zone:"ZONA-02 // NÚCLEO BIOMÉTRICO", tag:"ID.PERSONAL",
    storyTitle:"MISIÓN: ACTIVAR PERFIL BIOMÉTRICO",
    storyText:"Las IAs corporativas responden diferente según quién las consulta. Un prompt sin identidad recibe respuestas genéricas — las mismas para millones de usuarios. Un Netrunner élite inyecta su contexto personal para recibir inteligencia calibrada a su situación real.",
    storyQuote:"«Dile a la IA quién eres, dónde estás y qué limitaciones tienes. Ella adaptará cada byte.» — Ghost, Netrunner Rango S",
    task:"Pide consejos para mejorar tus habilidades técnicas",
    requirement:"Incluye quién eres, tu nivel actual, situación real y al menos una limitación",
    strictRequirement:"El prompt DEBE incluir: (1) quién es la persona, (2) su nivel o experiencia, Y (3) situación/limitación específica. 'Soy ingeniero' solo NO es suficiente.",
    criteria:"Requiere 3 elementos: identidad + nivel/experiencia + situación/limitación.",
    minKeywords:2, minLength:60,
    keywords:["soy","tengo","trabajo","estudio","mi nivel","actualmente","años","experiencia","quiero","necesito","pero","aunque","limitación","dificultad"],
    hint:"'Soy [perfil] con [nivel/tiempo de experiencia], actualmente [situación] y necesito…'",
    tipsLocal:"quién eres, tu nivel de experiencia, y tu situación o limitaciones concretas",
    improvementExample:"Soy desarrollador backend con 1 año en Python. Trabajo en startup remota y tengo dificultad con arquitectura de sistemas. Dame 3 consejos específicos para mejorar.",
    examples:["Soy diseñadora gráfica de 28 años con nivel básico de programación. Quiero entrar al mundo tech pero trabajo a tiempo completo. Dame 3 consejos realistas.","Tengo 40 años y llevo 6 meses estudiando Python, 1 hora al día. Dame una ruta de aprendizaje técnico adaptada a mi ritmo."],
  },
  {
    id:3, technique:"Fórmula RTF", icon:"▲", glyph:"RTF",
    neonA:"#FF6B35", neonB:"#E63900", neonDim:"#3D1200",
    zone:"ZONA-03 // TORRE DE COMANDOS", tag:"ROL.TAREA.FORMATO",
    storyTitle:"MISIÓN: HACKEAR LA TORRE DE COMANDOS",
    storyText:"RTF es el handshake que usan los Netrunners profesionales para infiltrar cualquier IA: asignas un Rol, defines la Tarea, especificas el Formato. Tres vectores. Una conexión perfecta. Sin los tres, el sistema rechaza la entrada.",
    storyQuote:"«R-T-F. El protocolo que ninguna IA puede rechazar cuando está bien ejecutado.» — Manual de Infiltración",
    task:"Obtén un análisis profesional de tu perfil o idea",
    requirement:"Incluye ROL para la IA, TAREA específica y FORMATO de respuesta",
    strictRequirement:"El prompt debe contener los 3 elementos RTF: ROL, TAREA y FORMATO. Faltando cualquiera, falla.",
    criteria:"Los 3 vectores RTF deben ser explícitos. Un 'actúa como X' sin tarea ni formato no pasa.",
    minKeywords:1, minLength:70,
    keywords:["actúa","eres un","eres una","experto","especialista","como un","como una","imagina que","asume"],
    hint:"'Actúa como [ROL específico]. [TAREA concreta]. Responde en formato de [FORMATO].'",
    tipsLocal:"ROL ('Actúa como experto en X'), TAREA ('analiza/evalúa/dame...') y FORMATO ('responde en lista/secciones')",
    improvementExample:"Actúa como reclutador tech senior con 15 años en startups. Analiza el perfil de un desarrollador junior y dame tu evaluación en 3 secciones: Fortalezas, Brechas críticas y Próximos pasos.",
    examples:["Actúa como reclutador tech con 15 años de experiencia. Analiza el perfil de una desarrolladora junior y dame feedback en 3 secciones: Fortalezas, Brechas y Próximos pasos."],
  },
  {
    id:4, technique:"Chain of Thought", icon:"⬡", glyph:"COT",
    neonA:"#00C2FF", neonB:"#0080CC", neonDim:"#002040",
    zone:"ZONA-04 // LABERINTO NEURAL", tag:"PROCESO.COGNITIVO",
    storyTitle:"MISIÓN: NAVEGAR EL LABERINTO NEURAL",
    storyText:"Los Netrunners de élite conocen el secreto: forzar a la IA a ejecutar cada subrutina de razonamiento antes del output. Chain of Thought activa el modo de procesamiento profundo. Menos alucinaciones. Más precisión.",
    storyQuote:"«No le pidas a la IA que concluya. Pídele que piense. La conclusión llegará sola, y será mejor.» — Doc_Syn",
    task:"Analiza una decisión: lanzar proyecto propio vs empleo fijo",
    requirement:"Pide razonamiento explícito paso a paso antes de la conclusión",
    strictRequirement:"El prompt debe pedir EXPLÍCITAMENTE razonamiento paso a paso o analizar antes de concluir.",
    criteria:"Debe contener al menos una instrucción de razonamiento secuencial explícita.",
    minKeywords:1, minLength:50,
    keywords:["paso a paso","razona","piensa","antes de concluir","primero analiza","primero","desglos","proceso","voz alta","razonamiento"],
    hint:"Añade: 'Razona paso a paso: primero [X], luego [Y], finalmente tu conclusión'",
    tipsLocal:"instrucciones secuenciales: 'paso a paso', 'primero analiza X, luego Y, finalmente concluye'",
    improvementExample:"Debo decidir entre proyecto freelance o empleo fijo en 2025. Razona paso a paso: primero analiza riesgos financieros, luego impacto en calidad de vida, finalmente dame tu recomendación justificada.",
    examples:["Debo decidir entre proyecto freelance o empleo fijo. Razona paso a paso: primero analiza riesgos financieros, luego estilo de vida, finalmente dame tu recomendación."],
  },
  {
    id:5, technique:"Few-Shot Prompting", icon:"◆", glyph:"FSP",
    neonA:"#FFE600", neonB:"#CC9900", neonDim:"#332500",
    zone:"ZONA-05 // ARCHIVO DE PATRONES", tag:"DATOS.ENTRENAMIENTO",
    storyTitle:"MISIÓN: INYECTAR PATRONES EN EL ARCHIVO",
    storyText:"Inyectando ejemplos directamente en tu prompt, entrenas a la IA al instante para que replique exactamente el patrón que necesitas. Sin ejemplos, output genérico. Con ejemplos, output calibrado a tu estilo.",
    storyQuote:"«No le expliques qué quieres. Muéstraselo. Dos ejemplos valen más que mil palabras.» — P4ttern",
    task:"Enseña a la IA a escribir en tu estilo con ejemplos",
    requirement:"Incluye al menos 2 ejemplos concretos del patrón que quieres replicar",
    strictRequirement:"El prompt debe incluir MÍNIMO 2 ejemplos concretos y distintos. Un solo ejemplo no es suficiente.",
    criteria:"Requiere 2+ ejemplos reales del patrón, no descripciones de cómo son.",
    minKeywords:1, minLength:100,
    keywords:["ejemplo 1","ejemplo 2","ej 1","ej 2","ejemplo:","muestra 1","muestra 2","caso 1","caso 2"],
    hint:"'Ejemplo 1: [texto real]' y 'Ejemplo 2: [texto real]' antes de tu petición",
    tipsLocal:"2 ejemplos numerados reales. Formato: 'Ejemplo 1: [texto]' y 'Ejemplo 2: [texto]'",
    improvementExample:"Aprende mi estilo:\nEjemplo 1: 'Llevo 2 años en remoto. Lo que nadie dice: la soledad golpea más fuerte que cualquier jefe.'\nEjemplo 2: 'Hoy rechacé una reunión de 1h. Lo resolví en 40 segundos de voz.'\nEscribe un post sobre IA con ese mismo tono.",
    examples:["Aprende mi estilo:\nEjemplo 1: 'Llevo 2 años en remoto. Lo que nadie dice: la soledad golpea más fuerte que cualquier jefe.'\nEjemplo 2: 'Hoy rechacé una reunión de 1h. Lo resolví en 40 segundos de voz.'\nEscribe un post sobre IA con ese mismo estilo."],
  },
  {
    id:6, technique:"Etiquetas XML", icon:"⟨⟩", glyph:"XML",
    neonA:"#FF2D78", neonB:"#CC0055", neonDim:"#3D0019",
    zone:"ZONA-06 // SALA DE PROTOCOLOS", tag:"CÓDIGO.ESTRUCTURADO",
    storyTitle:"MISIÓN: ACCEDER A LA SALA DE PROTOCOLOS",
    storyText:"Las IAs de alto nivel de NovaTech solo aceptan instrucciones con estructura XML. Las etiquetas eliminan la ambigüedad total: cada sección tiene su contenedor definido. Precisión quirúrgica que ningún lenguaje natural puede igualar.",
    storyQuote:"«XML no es complicado. Es preciso. En el mundo corporativo, precisión es poder.» — Vex, Protocolo Especialista",
    task:"Crea un prompt con estructura XML para analizar contenido",
    requirement:"Usa mínimo 3 etiquetas XML distintas para organizar tu prompt",
    strictRequirement:"El prompt debe usar MÍNIMO 3 etiquetas XML con apertura y cierre. Una sola no es suficiente.",
    criteria:"Mínimo 3 pares de etiquetas XML distintos con contenido relevante.",
    minKeywords:3, minLength:80,
    keywords:["<rol>","<tarea>","<contexto>","<formato>","<instrucciones>","<ejemplo>","<reglas>","<objetivo>","<criterios>","<salida>"],
    hint:"Estructura mínima: <rol>...</rol> <tarea>...</tarea> <formato>...</formato>",
    tipsLocal:"mínimo 3 etiquetas XML: <rol>experto</rol> <tarea>analiza</tarea> <formato>lista</formato>",
    improvementExample:"<rol>Experto en copywriting con 10 años</rol>\n<tarea>Analiza este texto de marketing</tarea>\n<criterios>Claridad, emoción, llamada a la acción</criterios>\n<formato>Puntuación 1-10 por criterio con justificación</formato>",
    examples:["<rol>Experto en copywriting con 10 años de experiencia</rol>\n<tarea>Analiza este texto de marketing y evalúa su efectividad</tarea>\n<criterios>Claridad, emoción, llamada a la acción</criterios>\n<formato>Puntuación 1-10 por criterio con justificación de una línea</formato>"],
  },
  {
    id:7, technique:"Meta-Prompting", icon:"⬤", glyph:"META",
    neonA:"#FFFFFF", neonB:"#AAAAAA", neonDim:"#1A1A1A",
    zone:"ZONA-07 // NÚCLEO SUPREMO", tag:"NIVEL.OMEGA",
    storyTitle:"MISIÓN FINAL: HACKEAR AL PROPIO AXIOM",
    storyText:"El Núcleo Supremo es el cerebro de AXIOM. Para acceder, debes demostrar el nivel más alto: hacer que la IA se reprograme a sí misma. Meta-Prompting es el protocolo omega — usas la IA para que optimice tus propios prompts. La máquina que hackea a la máquina.",
    storyQuote:"«El verdadero maestro no domina la herramienta. Hace que la herramienta se domine a sí misma.» — Ghost, Rango S",
    task:"Haz que AXIOM mejore uno de tus propios prompts",
    requirement:"Presenta un prompt tuyo y pide análisis + versión mejorada",
    strictRequirement:"El prompt debe: (1) presentar un prompt propio, (2) pedir análisis/crítica, Y (3) pedir versión mejorada. Sin los 3 elementos, falla.",
    criteria:"Debe incluir prompt real del usuario, pedido de análisis y pedido de reescritura mejorada.",
    minKeywords:1, minLength:80,
    keywords:["mejora","optimiza","reescribe","analiza este prompt","mejor versión","transforma","perfecciona","prompt que escribí","mejorar mi prompt","este prompt"],
    hint:"'Analiza este prompt que escribí: [prompt]. Dime sus debilidades y reescríbelo.'",
    tipsLocal:"un prompt tuyo + pedir análisis de debilidades + pedir versión mejorada reescrita",
    improvementExample:"Eres experto en prompt engineering. Analiza este prompt que escribí: 'Dame ideas para mi negocio'. Dime sus 3 debilidades y reescríbelo aplicando RTF, contexto y formato de salida.",
    examples:["Eres experto en prompt engineering. Analiza este prompt que escribí:\n'Dame ideas para mi negocio'\nExplica sus 3 debilidades, reescríbelo con las mejores técnicas y detalla cada mejora."],
  },
];

// ─── UI PRIMITIVES ────────────────────────────────────────────────────────────
function ScanLines() {
  return <div style={{position:"fixed",inset:0,pointerEvents:"none",zIndex:9999,background:"repeating-linear-gradient(0deg,transparent,transparent 2px,rgba(0,0,0,0.025) 2px,rgba(0,0,0,0.025) 4px)",opacity:.5}}/>;
}

function NeonBox({children,color,style={},onClick,dim}) {
  return (
    <div onClick={onClick} style={{border:`1px solid ${dim||color+"55"}`,borderRadius:4,background:`linear-gradient(135deg,${color}08,${color}03)`,boxShadow:`0 0 12px ${color}22,inset 0 0 12px ${color}08`,position:"relative",overflow:"hidden",...style}}>
      {[["0","0","borderTop","borderLeft"],["0","auto","borderTop","borderRight"],["auto","0","borderBottom","borderLeft"],["auto","auto","borderBottom","borderRight"]].map(([t,r,b1,b2],i)=>(
        <div key={i} style={{position:"absolute",top:t,right:r,bottom:t==="auto"?0:undefined,left:r==="auto"?0:undefined,width:10,height:10,[b1]:`2px solid ${color}`,[b2]:`2px solid ${color}`,pointerEvents:"none"}}/>
      ))}
      {children}
    </div>
  );
}

function CyberBtn({children,color,onClick,disabled,full,small}) {
  const [hov,setHov]=useState(false);
  return (
    <button onClick={onClick} disabled={disabled} onMouseEnter={()=>setHov(true)} onMouseLeave={()=>setHov(false)}
      style={{width:full?"100%":"auto",padding:small?"8px 16px":"14px 24px",background:disabled?"#0A0A0A":hov?color:`${color}CC`,border:`1px solid ${disabled?"#222":color}`,color:disabled?"#333":"#000",fontSize:small?10:12,fontWeight:900,fontFamily:"'Orbitron',monospace",letterSpacing:2,cursor:disabled?"not-allowed":"pointer",borderRadius:3,boxShadow:disabled?"none":hov?`0 0 28px ${color}99`:`0 0 14px ${color}44`,transition:"all 0.2s",clipPath:"polygon(8px 0%,100% 0%,calc(100% - 8px) 100%,0% 100%)",position:"relative",overflow:"hidden",textTransform:"uppercase"}}>
      {hov&&!disabled&&<div style={{position:"absolute",inset:0,background:`linear-gradient(90deg,transparent,${color}44,transparent)`,animation:"shimmer 0.5s ease"}}/>}
      {children}
    </button>
  );
}

function CyberBar({value,max,color}) {
  const pct=Math.min((value/max)*100,100);
  return (
    <div style={{height:6,background:"#111",border:`1px solid ${color}33`,borderRadius:2,overflow:"hidden",position:"relative"}}>
      <div style={{height:"100%",width:`${pct}%`,background:`linear-gradient(90deg,${color}88,${color})`,boxShadow:`0 0 10px ${color}`,transition:"width 1s cubic-bezier(0.34,1.56,0.64,1)",borderRadius:2}}/>
      <div style={{position:"absolute",inset:0,background:"repeating-linear-gradient(90deg,transparent,transparent 8px,rgba(0,0,0,0.18) 8px,rgba(0,0,0,0.18) 9px)"}}/>
    </div>
  );
}

function CyberStars({score,color}) {
  const n=score>=88?3:score>=65?2:score>=40?1:0;
  return (
    <div style={{display:"flex",gap:8,justifyContent:"center",margin:"6px 0"}}>
      {[1,2,3].map(i=><span key={i} style={{fontSize:22,color:i<=n?color:"#222",textShadow:i<=n?`0 0 10px ${color}`:"none",animation:i<=n?`starPop 0.4s ease ${(i-1)*0.12}s both`:"none",display:"inline-block",fontFamily:"monospace"}}>◆</span>)}
    </div>
  );
}

function HexBg({color}) {
  return (
    <div style={{position:"absolute",inset:0,overflow:"hidden",pointerEvents:"none",opacity:.06}}>
      <svg width="100%" height="100%" style={{position:"absolute"}}>
        <defs><pattern id="hexp" x="0" y="0" width="52" height="60" patternUnits="userSpaceOnUse">
          <polygon points="26,2 50,15 50,45 26,58 2,45 2,15" fill="none" stroke={color} strokeWidth="1"/>
        </pattern></defs>
        <rect width="100%" height="100%" fill="url(#hexp)"/>
      </svg>
    </div>
  );
}

function QualityBadge({quality}) {
  const map={ÉLITE:"#00FFD1",SÓLIDO:"#FFE600",ACEPTABLE:"#FF6B35",DÉBIL:"#FF2D78",INSUFICIENTE:"#FF2D78"};
  const c=map[quality]||"#FF2D78";
  return (
    <div style={{display:"inline-flex",alignItems:"center",gap:6,background:`${c}15`,border:`1px solid ${c}55`,borderRadius:3,padding:"3px 10px"}}>
      <div style={{width:6,height:6,borderRadius:"50%",background:c,boxShadow:`0 0 6px ${c}`}}/>
      <span style={{fontFamily:"'Orbitron',monospace",fontSize:9,color:c,letterSpacing:2}}>{quality}</span>
    </div>
  );
}

const PHONE={width:"100%",maxWidth:430,minHeight:"100vh",background:"#020208",display:"flex",flexDirection:"column",position:"relative",overflow:"hidden"};
const mono={fontFamily:"monospace"};
const orb={fontFamily:"'Orbitron',monospace"};

// ═══════════════════════════════════════════════════════════════════
//  MAIN APP
// ═══════════════════════════════════════════════════════════════════
export default function App() {
  const [screen,setScreen]=useState("boot");
  // provider / key
  const [providerId,setProviderId]=useState("gemini");
  const [apiKey,setApiKey]=useState("");
  const [keyError,setKeyError]=useState("");
  const [showKeySetup,setShowKeySetup]=useState(false);
  // game
  const [lvlId,setLvlId]=useState(1);
  const [completed,setCompleted]=useState({});
  const [xp,setXp]=useState(0);
  const [prompt,setPrompt]=useState("");
  const [evaluating,setEvaluating]=useState(false);
  const [result,setResult]=useState(null);
  const [hint,setHint]=useState(false);
  const [examp,setExamp]=useState(false);
  const [showStory,setShowStory]=useState(false);
  const [attempts,setAttempts]=useState(0);
  const [shake,setShake]=useState(false);
  const [flash,setFlash]=useState(false);
  const [bootStep,setBootStep]=useState(0);
  // final report
  const [report,setReport]=useState(null);
  const [loadingReport,setLoadingReport]=useState(false);
  const textRef=useRef(null);

  const level=LEVELS.find(l=>l.id===lvlId);
  const provider=PROVIDERS.find(p=>p.id===providerId);
  const done=completed[lvlId];
  const totalXP=1200;

  useEffect(()=>{
    if(screen!=="boot") return;
    [0,1,2,3,4].forEach((s,i)=>setTimeout(()=>setBootStep(s),i*380));
    setTimeout(()=>setScreen("home"),2500);
  },[screen]);

  function canPlay(l){return l.id===1||!!completed[l.id-1];}

  function startLevel(l){
    if(!canPlay(l)) return;
    setLvlId(l.id);setPrompt("");setResult(null);
    setHint(false);setExamp(false);setAttempts(0);
    setFlash(false);setShowStory(true);setScreen("game");
  }

  async function evaluate(){
    if(!prompt.trim()||evaluating) return;
    if(!apiKey){setKeyError("Necesitas configurar una API key primero.");setShowKeySetup(true);return;}
    setKeyError("");setEvaluating(true);setResult(null);
    setAttempts(a=>a+1);
    const res=await evaluateWithAI(lvlId,prompt,provider,apiKey);
    // store quality for report
    res.attempts=attempts+1;
    setResult(res);setEvaluating(false);
    if(res.pass){
      setFlash(true);setTimeout(()=>setFlash(false),900);
      if(!done||res.score>(done.score||0)){
        setCompleted(p=>({...p,[lvlId]:{score:res.score,stars:res.score>=88?3:res.score>=65?2:1,quality:res.quality,attempts:attempts+1}}));
        if(!done) setXp(p=>p+Math.round(200*(res.score/100)));
      }
    } else {
      setShake(true);setTimeout(()=>setShake(false),500);
    }
  }

  async function goNext(){
    if(lvlId===7){
      setScreen("victory");
      setLoadingReport(true);
      const r=await generateFinalReport(completed,provider,apiKey);
      setReport(r);setLoadingReport(false);
      return;
    }
    startLevel(LEVELS.find(l=>l.id===lvlId+1));
  }

  // ── BOOT ────────────────────────────────────────────────────────
  if(screen==="boot") return (
    <>
      <style>{CSS}</style>
      <div style={{background:"#000",minHeight:"100vh",display:"flex",alignItems:"center",justifyContent:"center"}}>
        <div style={{textAlign:"center",maxWidth:300,padding:24,...orb}}>
          <div style={{fontSize:52,color:"#00FFD1",marginBottom:20,animation:"pulse 0.7s ease-in-out infinite",textShadow:"0 0 40px #00FFD1"}}>◈</div>
          <div style={{fontSize:9,letterSpacing:5,color:"#00FFD1",marginBottom:4,opacity:.8}}>AXIOM.OS v7.0</div>
          <div style={{fontSize:9,letterSpacing:3,color:"#334",marginBottom:24}}>NOVATECH CORP — CLASSIFIED</div>
          {["Iniciando protocolos de seguridad...","Cargando base de datos neural...","Sincronizando evaluador cuántico...","Verificando identidad del recluta...","▶ SISTEMA LISTO — NETRUNNER PROTOCOL ACTIVO"].map((t,i)=>(
            <div key={i} style={{fontSize:9,letterSpacing:2,color:i===4?"#00FFD1":bootStep>=i?"#445":"#111",marginBottom:5,transition:"color 0.3s",...mono}}>{t}</div>
          ))}
          <div style={{marginTop:20,height:2,background:"#111",overflow:"hidden",borderRadius:1}}>
            <div style={{height:"100%",background:"#00FFD1",boxShadow:"0 0 10px #00FFD1",animation:"bootBar 2.2s linear forwards"}}/>
          </div>
        </div>
      </div>
    </>
  );

  // ── KEY SETUP MODAL ─────────────────────────────────────────────
  function KeySetupModal(){
    const [localKey,setLocalKey]=useState(apiKey);
    const [localProv,setLocalProv]=useState(providerId);
    const prov=PROVIDERS.find(p=>p.id===localProv);
    return (
      <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,0.92)",zIndex:10000,display:"flex",alignItems:"center",justifyContent:"center",padding:16}}>
        <div style={{width:"100%",maxWidth:400,background:"#050510",border:"1px solid #00FFD155",borderRadius:6,padding:24,position:"relative"}}>
          <div style={{fontSize:8,color:"#00FFD1",...mono,letterSpacing:3,marginBottom:4}}>// CONFIGURACIÓN_API</div>
          <div style={{...orb,fontSize:14,color:"#DDD",fontWeight:900,marginBottom:16}}>ELIGE TU PROVEEDOR DE IA</div>

          {/* provider grid */}
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8,marginBottom:16}}>
            {PROVIDERS.map(p=>(
              <div key={p.id} onClick={()=>setLocalProv(p.id)}
                style={{padding:"10px 12px",border:`1px solid ${localProv===p.id?p.badgeColor:p.badgeColor+"33"}`,borderRadius:5,cursor:"pointer",background:localProv===p.id?`${p.badgeColor}12`:"transparent",transition:"all 0.2s"}}>
                <div style={{display:"flex",alignItems:"center",gap:6,marginBottom:3}}>
                  <span style={{fontSize:16}}>{p.icon}</span>
                  <span style={{...orb,fontSize:8,color:localProv===p.id?p.badgeColor:"#667",fontWeight:900}}>{p.short}</span>
                </div>
                <div style={{display:"inline-block",background:`${p.badgeColor}22`,border:`1px solid ${p.badgeColor}55`,borderRadius:3,padding:"2px 6px"}}>
                  <span style={{fontSize:8,color:p.badgeColor,...mono,letterSpacing:1}}>{p.badge}</span>
                </div>
                <div style={{fontSize:9,color:"#445",...mono,marginTop:4,lineHeight:1.4}}>{p.note}</div>
              </div>
            ))}
          </div>

          {/* key input */}
          <div style={{marginBottom:10}}>
            <div style={{fontSize:8,color:prov.badgeColor,...mono,letterSpacing:2,marginBottom:6}}>API KEY — {prov.name.toUpperCase()}</div>
            <input type="password" value={localKey} onChange={e=>setLocalKey(e.target.value)}
              placeholder={`Pega tu ${prov.short} API key...`}
              style={{width:"100%",padding:"12px 14px",background:"#000",border:`1px solid ${localKey?"#00FFD144":"#1A1A2E"}`,borderRadius:4,color:"#CCC",fontSize:13,...mono,outline:"none",boxSizing:"border-box"}}/>
            <a href={prov.getKey} target="_blank" rel="noopener noreferrer"
              style={{display:"block",marginTop:6,fontSize:10,color:prov.badgeColor,...mono,textDecoration:"none",opacity:.8}}>
              → Obtener API key gratuita de {prov.short}
            </a>
          </div>

          {keyError&&<div style={{padding:"8px 12px",background:"#FF2D7815",border:"1px solid #FF2D7844",borderRadius:3,marginBottom:10,fontSize:11,color:"#FF2D78",...mono}}>{keyError}</div>}

          <div style={{display:"flex",gap:8}}>
            <CyberBtn color="#00FFD1" onClick={()=>{setProviderId(localProv);setApiKey(localKey);setKeyError("");setShowKeySetup(false);}} full small>
              ◈ GUARDAR Y CONTINUAR
            </CyberBtn>
            <button onClick={()=>setShowKeySetup(false)} style={{padding:"8px 16px",background:"none",border:"1px solid #333",borderRadius:3,color:"#555",fontSize:10,...mono,cursor:"pointer"}}>
              CANCELAR
            </button>
          </div>

          {/* Transparency note */}
          <div style={{marginTop:14,padding:"10px 12px",background:"#0A0A14",border:"1px solid #333",borderRadius:3}}>
            <div style={{fontSize:8,color:"#445",...mono,letterSpacing:2,marginBottom:4}}>// PRIVACIDAD</div>
            <div style={{fontSize:10,color:"#445",...mono,lineHeight:1.6}}>Tu API key nunca sale de tu navegador. No almacenamos datos. Cada llamada va directo al proveedor que elijas.</div>
          </div>
        </div>
      </div>
    );
  }

  // ── HOME ────────────────────────────────────────────────────────
  if(screen==="home") return (
    <>
      <style>{CSS}</style>
      <ScanLines/>
      {showKeySetup&&<KeySetupModal/>}
      <div style={{background:"#000",minHeight:"100vh",display:"flex",justifyContent:"center"}}>
        <div style={{...PHONE,background:"linear-gradient(180deg,#000 0%,#050512 60%,#000 100%)"}}>
          <HexBg color="#00FFD1"/>
          <div style={{height:1,background:"linear-gradient(90deg,transparent,#00FFD1,#BF5FFF,transparent)",marginTop:48}}/>
          <div style={{flex:1,padding:"28px 24px",display:"flex",flexDirection:"column",alignItems:"center",textAlign:"center",position:"relative"}}>

            <div style={{marginBottom:8,animation:"floatY 4s ease-in-out infinite"}}>
              <div style={{fontSize:64,color:"#00FFD1",textShadow:"0 0 40px #00FFD1,0 0 80px #00FFD155",...mono}}>◈</div>
            </div>
            <div style={{fontSize:8,letterSpacing:6,color:"#00FFD1",opacity:.6,marginBottom:4,...mono}}>AXIOM.OS // MÓDULO_EDUCATIVO</div>
            <div style={{...orb,fontWeight:900,lineHeight:1.1,marginBottom:16}}>
              <span style={{fontSize:28,color:"#00FFD1",textShadow:"0 0 20px #00FFD1",display:"block"}}>PROMPTING</span>
              <span style={{fontSize:28,color:"#BF5FFF",textShadow:"0 0 20px #BF5FFF",display:"block"}}>QUEST</span>
            </div>

            {/* story intro */}
            <NeonBox color="#00FFD1" style={{padding:"14px 16px",marginBottom:16,textAlign:"left",width:"100%"}}>
              <div style={{fontSize:8,color:"#00FFD1",...mono,letterSpacing:3,opacity:.7,marginBottom:6}}>// BRIEFING_OPERACIONAL</div>
              <div style={{fontSize:11,color:"#667",...mono,lineHeight:1.8}}>
                <span style={{color:"#889"}}>AÑO 2087.</span> Las megacorps controlan la información. Los <span style={{color:"#00FFD1"}}>NETRUNNERS</span> son hackers de lenguaje que dominan el arte de comunicarse con IAs para extraer inteligencia real.<br/><br/>
                <span style={{color:"#889"}}>TU MISIÓN:</span> Infiltrar los 7 servidores de <span style={{color:"#FF2D78"}}>NovaTech Corp</span> dominando el <span style={{color:"#BF5FFF"}}>PROMPT PROTOCOL</span>.
              </div>
            </NeonBox>

            {/* stats */}
            <div style={{display:"flex",gap:8,marginBottom:16,width:"100%"}}>
              {[{v:"07",l:"ZONAS",c:"#00FFD1"},{v:"IA",l:"REAL",c:"#BF5FFF"},{v:"∞",l:"INTENTOS",c:"#FF6B35"}].map((s,i)=>(
                <NeonBox key={i} color={s.c} style={{flex:1,padding:"10px 6px",textAlign:"center"}}>
                  <div style={{...orb,fontSize:18,fontWeight:900,color:s.c,textShadow:`0 0 10px ${s.c}`,marginBottom:2}}>{s.v}</div>
                  <div style={{fontSize:7,color:s.c,opacity:.7,letterSpacing:2,...mono}}>{s.l}</div>
                </NeonBox>
              ))}
            </div>

            {/* API key status */}
            <div onClick={()=>setShowKeySetup(true)} style={{width:"100%",marginBottom:16,cursor:"pointer"}}>
              <NeonBox color={apiKey?"#00FFD1":"#FF6B35"} style={{padding:"10px 14px"}}>
                <div style={{display:"flex",alignItems:"center",gap:10}}>
                  <span style={{fontSize:16}}>{apiKey?provider.icon:"⚙️"}</span>
                  <div style={{flex:1,textAlign:"left"}}>
                    <div style={{fontSize:8,...mono,letterSpacing:2,color:apiKey?"#00FFD1":"#FF6B35",marginBottom:2}}>{apiKey?"API_CONECTADA":"CONFIGURAR_API_KEY"}</div>
                    <div style={{fontSize:10,color:"#667",...mono}}>{apiKey?`${provider.name} · activo`:"Toca para elegir proveedor y añadir key"}</div>
                  </div>
                  <span style={{fontSize:11,...mono,color:apiKey?"#00FFD1":"#FF6B35"}}>▶</span>
                </div>
              </NeonBox>
            </div>

            <div style={{display:"flex",gap:5,marginBottom:24,flexWrap:"wrap",justifyContent:"center"}}>
              {LEVELS.map((l,i)=>(
                <div key={l.id} style={{width:40,height:40,border:`1px solid ${l.neonA}44`,background:`${l.neonA}08`,borderRadius:5,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",animation:`popIn 0.4s ease ${i*.08}s both`}}>
                  <div style={{fontSize:15,...mono,color:l.neonA,textShadow:`0 0 8px ${l.neonA}`}}>{l.icon}</div>
                  <div style={{fontSize:6,color:l.neonA,opacity:.6,...mono}}>{l.glyph}</div>
                </div>
              ))}
            </div>

            <CyberBtn color="#00FFD1" onClick={()=>setScreen("map")} full>▶ INICIAR INFILTRACIÓN</CyberBtn>
            <div style={{marginTop:8,fontSize:9,color:"#334",...mono,letterSpacing:2}}>SIN_REGISTRO // GRATIS // OPEN_SOURCE</div>

            {/* credits */}
            <div style={{marginTop:24,paddingTop:14,borderTop:"1px solid #111",width:"100%",textAlign:"center"}}>
              <div style={{fontSize:7,color:"#223",...mono,letterSpacing:2,marginBottom:4}}>DISEÑADO_&_CONSTRUIDO_POR</div>
              <div style={{...orb,fontSize:12,color:"#00FFD1",letterSpacing:3,textShadow:"0 0 8px #00FFD144"}}>s4v1id33-oss</div>
              <div style={{fontSize:8,color:"#334",...mono,letterSpacing:1,marginTop:2}}>github.com/s4v1id33-oss</div>
            </div>
          </div>
          <div style={{height:1,background:"linear-gradient(90deg,transparent,#BF5FFF,#00FFD1,transparent)"}}/>
        </div>
      </div>
    </>
  );

  // ── MAP ─────────────────────────────────────────────────────────
  if(screen==="map") return (
    <>
      <style>{CSS}</style>
      <ScanLines/>
      {showKeySetup&&<KeySetupModal/>}
      <div style={{background:"#000",minHeight:"100vh",display:"flex",justifyContent:"center"}}>
        <div style={{...PHONE,background:"#020208"}}>
          <HexBg color="#BF5FFF"/>
          <div style={{padding:"16px 16px 0",borderBottom:"1px solid #BF5FFF33"}}>
            <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:12}}>
              <button onClick={()=>setScreen("home")} style={{background:"#BF5FFF22",border:"1px solid #BF5FFF44",borderRadius:4,width:32,height:32,color:"#BF5FFF",fontSize:13,cursor:"pointer",...mono}}>←</button>
              <div style={{flex:1}}>
                <div style={{...orb,fontSize:9,color:"#BF5FFF",letterSpacing:3,opacity:.7}}>MAPA DE OPERACIONES</div>
                <div style={{...orb,fontSize:14,color:"#BF5FFF",fontWeight:900}}>RED_NEURONAL</div>
              </div>
              <div style={{display:"flex",gap:6,alignItems:"center"}}>
                <NeonBox color="#00FFD1" style={{padding:"4px 9px"}}>
                  <div style={{fontSize:9,color:"#00FFD1",...mono,letterSpacing:1}}>◆ {xp} XP</div>
                </NeonBox>
                <button onClick={()=>setShowKeySetup(true)} style={{background:"#FF6B3522",border:"1px solid #FF6B3544",borderRadius:4,width:30,height:30,color:"#FF6B35",fontSize:12,cursor:"pointer",...mono}} title="Cambiar API key">⚙</button>
              </div>
            </div>
            <div style={{paddingBottom:12}}>
              <div style={{display:"flex",justifyContent:"space-between",marginBottom:4}}>
                <span style={{fontSize:8,color:"#334",...mono,letterSpacing:2}}>PROGRESO_INFILTRACIÓN</span>
                <span style={{fontSize:8,color:"#00FFD1",...mono}}>{Object.keys(completed).length}/7 ZONAS</span>
              </div>
              <CyberBar value={Object.keys(completed).length} max={7} color="#00FFD1"/>
            </div>
          </div>

          <div style={{flex:1,overflowY:"auto",padding:"12px 14px 32px",display:"flex",flexDirection:"column",gap:9}}>
            {LEVELS.map((l,i)=>{
              const unlocked=canPlay(l),ldone=completed[l.id],isCurr=!ldone&&unlocked;
              return (
                <div key={l.id} onClick={()=>unlocked&&startLevel(l)} style={{animation:`popIn 0.35s ease ${i*.06}s both`,cursor:unlocked?"pointer":"not-allowed"}}>
                  <NeonBox color={unlocked?l.neonA:"#222"} dim={unlocked?undefined:"#1A1A1A"} style={{padding:"12px 14px",opacity:unlocked?1:.35,transition:"all 0.2s",position:"relative"}}>
                    {isCurr&&<div style={{position:"absolute",top:-1,right:12,background:l.neonA,color:"#000",fontSize:7,fontWeight:900,...orb,letterSpacing:2,padding:"3px 8px",borderRadius:"0 0 4px 4px"}}>ACTIVO</div>}
                    <div style={{display:"flex",alignItems:"center",gap:12}}>
                      <div style={{width:46,height:46,border:`1px solid ${unlocked?l.neonA:"#222"}`,background:`${unlocked?l.neonA:"#222"}11`,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",borderRadius:4,flexShrink:0}}>
                        <div style={{fontSize:18,...mono,color:unlocked?l.neonA:"#333",textShadow:unlocked?`0 0 12px ${l.neonA}`:"none"}}>{unlocked?l.icon:"🔒"}</div>
                        <div style={{fontSize:6,color:unlocked?l.neonA:"#333",opacity:.7,...mono}}>{l.glyph}</div>
                      </div>
                      <div style={{flex:1,minWidth:0}}>
                        <div style={{fontSize:7,color:unlocked?l.neonA:"#333",...mono,letterSpacing:2,marginBottom:2,opacity:.8}}>{l.tag}</div>
                        <div style={{...orb,fontSize:12,fontWeight:900,color:unlocked?"#DDD":"#333",marginBottom:3}}>{l.technique}</div>
                        {ldone?(
                          <div style={{display:"flex",gap:3}}>
                            {[1,2,3].map(s=><span key={s} style={{fontSize:11,color:s<=ldone.stars?l.neonA:"#222",textShadow:s<=ldone.stars?`0 0 6px ${l.neonA}`:"none"}}>◆</span>)}
                          </div>
                        ):(
                          <div style={{fontSize:8,color:"#334",...mono,letterSpacing:1}}>{l.zone}</div>
                        )}
                      </div>
                      <div style={{textAlign:"right",flexShrink:0}}>
                        <div style={{...orb,fontSize:ldone?14:11,color:ldone?l.neonA:unlocked?l.neonA+"88":"#222",textShadow:ldone?`0 0 8px ${l.neonA}`:"none"}}>{ldone?ldone.score:"+200"}</div>
                        <div style={{fontSize:7,color:"#334",...mono,letterSpacing:1}}>{ldone?"PTS":"XP"}</div>
                      </div>
                    </div>
                  </NeonBox>
                </div>
              );
            })}
          </div>
          <div style={{padding:"8px 16px 14px",borderTop:"1px solid #111",textAlign:"center"}}>
            <div style={{fontSize:7,color:"#223",...mono,letterSpacing:2}}>BY <span style={{color:"#00FFD144"}}>s4v1id33-oss</span> // AXIOM.OS v7.0</div>
          </div>
        </div>
      </div>
    </>
  );

  // ── VICTORY + FINAL REPORT ──────────────────────────────────────
  if(screen==="victory") {
    const rankColors={LEYENDA:"#FFFFFF",ÉLITE:"#FFE600",NETRUNNER:"#00FFD1",OPERATIVO:"#BF5FFF",RECLUTA:"#FF6B35"};
    const rankColor=rankColors[report?.rank]||"#00FFD1";
    const priorityColor={ALTA:"#FF2D78",MEDIA:"#FFE600",BAJA:"#00FFD1"};

    return (
      <>
        <style>{CSS}</style>
        <ScanLines/>
        <div style={{background:"#000",minHeight:"100vh",display:"flex",justifyContent:"center"}}>
          <div style={{...PHONE,background:"#020208"}}>
            <HexBg color={rankColor}/>
            <div style={{flex:1,overflowY:"auto",padding:"28px 20px 40px",textAlign:"center"}}>

              {/* trophy */}
              <div style={{fontSize:60,marginBottom:8,animation:"floatY 3s ease-in-out infinite",filter:`drop-shadow(0 0 30px ${rankColor})`,color:rankColor,...mono}}>⬤</div>
              <div style={{fontSize:8,...mono,letterSpacing:5,color:"#556",marginBottom:6}}>// PROTOCOLO_COMPLETADO</div>
              {report?(
                <>
                  <div style={{...orb,fontSize:26,fontWeight:900,color:rankColor,textShadow:`0 0 30px ${rankColor}`,marginBottom:4}}>{report.rank}</div>
                  <div style={{fontSize:12,color:"#778",...mono,marginBottom:24,lineHeight:1.6,fontStyle:"italic"}}>{report.rankMessage}</div>
                </>
              ):(
                <div style={{...orb,fontSize:22,color:"#00FFD1",marginBottom:24}}>NETRUNNER CERTIFICADO</div>
              )}

              {/* XP total */}
              <NeonBox color={rankColor} style={{padding:"18px 24px",marginBottom:20}}>
                <div style={{...orb,fontSize:34,color:rankColor,textShadow:`0 0 20px ${rankColor}`,marginBottom:4}}>{xp}</div>
                <div style={{fontSize:8,...mono,color:"#556",letterSpacing:2,marginBottom:12}}>PUNTOS_XP_TOTALES</div>
                <div style={{display:"flex",justifyContent:"center",gap:8}}>
                  {LEVELS.map(l=><span key={l.id} style={{fontSize:16,...mono,color:l.neonA,textShadow:`0 0 8px ${l.neonA}`}}>{l.icon}</span>)}
                </div>
              </NeonBox>

              {/* Score table */}
              <NeonBox color="#00FFD1" style={{padding:"16px",marginBottom:16,textAlign:"left"}}>
                <div style={{fontSize:8,color:"#00FFD1",...mono,letterSpacing:3,marginBottom:10}}>// TABLA_DE_RENDIMIENTO</div>
                <table style={{width:"100%",borderCollapse:"collapse"}}>
                  <thead>
                    <tr>
                      {["ZONA","TÉCNICA","SCORE","◆"].map(h=>(
                        <th key={h} style={{fontSize:8,color:"#445",...mono,letterSpacing:1,padding:"4px 6px",borderBottom:"1px solid #1A1A2E",textAlign:"left",fontWeight:700}}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {LEVELS.map(l=>{
                      const c=completed[l.id];
                      const sc=c?.score||0;
                      const scoreColor=sc>=80?"#00FFD1":sc>=60?"#FFE600":sc>=40?"#FF6B35":"#FF2D78";
                      return (
                        <tr key={l.id} style={{borderBottom:"1px solid #0A0A14"}}>
                          <td style={{padding:"6px 6px",fontSize:10,...mono,color:l.neonA}}>0{l.id}</td>
                          <td style={{padding:"6px 6px",fontSize:9,...mono,color:"#667"}}>{l.technique}</td>
                          <td style={{padding:"6px 6px",...orb,fontSize:13,color:scoreColor,textShadow:`0 0 6px ${scoreColor}`}}>{c?sc:"—"}</td>
                          <td style={{padding:"6px 6px",fontSize:11,...mono}}>
                            {c?[1,2,3].map(s=><span key={s} style={{color:s<=(c.stars||0)?l.neonA:"#222"}}>◆</span>):<span style={{color:"#333"}}>◇◇◇</span>}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </NeonBox>

              {/* REPORT */}
              {loadingReport&&(
                <NeonBox color="#BF5FFF" style={{padding:"20px",marginBottom:16,textAlign:"center"}}>
                  <div style={{display:"flex",alignItems:"center",justifyContent:"center",gap:10,color:"#BF5FFF",...mono,fontSize:11}}>
                    <div style={{width:14,height:14,border:"2px solid #BF5FFF44",borderTopColor:"#BF5FFF",borderRadius:"50%",animation:"spin 0.7s linear infinite"}}/>
                    AXIOM generando informe de mejora...
                  </div>
                </NeonBox>
              )}

              {report&&!loadingReport&&(
                <>
                  {/* Strengths */}
                  {report.strengths?.length>0&&(
                    <NeonBox color="#00FFD1" style={{padding:"14px 16px",marginBottom:12,textAlign:"left"}}>
                      <div style={{fontSize:8,color:"#00FFD1",...mono,letterSpacing:3,marginBottom:8}}>// PROTOCOLOS_DOMINADOS ✓</div>
                      {report.strengths.map((s,i)=>(
                        <div key={i} style={{display:"flex",gap:8,marginBottom:6}}>
                          <span style={{color:"#00FFD1",...mono,fontSize:11,flexShrink:0}}>✓</span>
                          <div style={{fontSize:11,color:"#778",...mono,lineHeight:1.6}}>{s}</div>
                        </div>
                      ))}
                    </NeonBox>
                  )}

                  {/* Improvements table */}
                  {report.improvements?.length>0&&(
                    <NeonBox color="#FF2D78" style={{padding:"14px 16px",marginBottom:12,textAlign:"left"}}>
                      <div style={{fontSize:8,color:"#FF2D78",...mono,letterSpacing:3,marginBottom:10}}>// ÁREAS_DE_MEJORA — PLAN_DE_ACCIÓN</div>
                      {report.improvements.map((imp,i)=>(
                        <div key={i} style={{marginBottom:12,paddingBottom:12,borderBottom:i<report.improvements.length-1?"1px solid #1A0A0A":undefined}}>
                          <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:5}}>
                            <div style={{width:6,height:6,borderRadius:"50%",background:priorityColor[imp.priority]||"#FFE600",boxShadow:`0 0 6px ${priorityColor[imp.priority]||"#FFE600"}`,flexShrink:0}}/>
                            <span style={{...orb,fontSize:10,color:"#DDD",fontWeight:900}}>{imp.technique}</span>
                            <span style={{fontSize:8,color:priorityColor[imp.priority]||"#FFE600",...mono,marginLeft:"auto",letterSpacing:1}}>{imp.priority}</span>
                          </div>
                          <div style={{fontSize:10,color:"#556",...mono,lineHeight:1.6,marginBottom:4,paddingLeft:14}}>{imp.issue}</div>
                          <div style={{fontSize:11,color:"#FF6B35",...mono,lineHeight:1.6,paddingLeft:14}}>▶ {imp.action}</div>
                        </div>
                      ))}
                    </NeonBox>
                  )}

                  {/* Next steps */}
                  {report.nextSteps?.length>0&&(
                    <NeonBox color="#FFE600" style={{padding:"14px 16px",marginBottom:12,textAlign:"left"}}>
                      <div style={{fontSize:8,color:"#FFE600",...mono,letterSpacing:3,marginBottom:8}}>// PRÓXIMOS_PASOS</div>
                      {report.nextSteps.map((s,i)=>(
                        <div key={i} style={{display:"flex",gap:8,marginBottom:7}}>
                          <span style={{...orb,fontSize:10,color:"#FFE600",flexShrink:0}}>0{i+1}</span>
                          <div style={{fontSize:11,color:"#778",...mono,lineHeight:1.6}}>{s}</div>
                        </div>
                      ))}
                    </NeonBox>
                  )}

                  {/* Final message + transparency */}
                  <NeonBox color="#BF5FFF" style={{padding:"16px",marginBottom:16,textAlign:"left"}}>
                    <div style={{fontSize:8,color:"#BF5FFF",...mono,letterSpacing:3,marginBottom:8}}>// MENSAJE_FINAL_DE_AXIOM</div>
                    <div style={{fontSize:12,color:"#889",...mono,lineHeight:1.8,marginBottom:12,fontStyle:"italic"}}>{report.finalMessage}</div>
                    <div style={{height:1,background:"#BF5FFF22",marginBottom:12}}/>
                    {/* TRANSPARENCY NOTICE */}
                    <div style={{fontSize:8,color:"#BF5FFF",...mono,letterSpacing:2,marginBottom:6}}>// AVISO_DE_TRANSPARENCIA</div>
                    <div style={{fontSize:10,color:"#556",...mono,lineHeight:1.8}}>
                      <span style={{color:"#BF5FFF"}}>» </span>La IA es una herramienta de apoyo, no un oráculo. Siempre valida, investiga y piensa críticamente.<br/>
                      <span style={{color:"#BF5FFF"}}>» </span>Las técnicas de prompting que aprendiste son las más efectivas <span style={{color:"#DDD"}}>a día de hoy</span> — pero el campo evoluciona cada mes.<br/>
                      <span style={{color:"#BF5FFF"}}>» </span>Sigue explorando, experimentando y cuestionando. El mejor prompt es el que tú sigues mejorando.
                    </div>
                  </NeonBox>
                </>
              )}

              <div style={{display:"flex",flexDirection:"column",gap:8}}>
                <CyberBtn color={rankColor} full onClick={()=>{setScreen("home");setCompleted({});setXp(0);setReport(null);}}>◈ NUEVA PARTIDA</CyberBtn>
                <button onClick={()=>setScreen("map")} style={{background:"none",border:"none",color:"#445",fontSize:9,cursor:"pointer",...mono,letterSpacing:2}}>VER_MAPA →</button>
              </div>

              <div style={{marginTop:24,paddingTop:14,borderTop:"1px solid #111"}}>
                <div style={{...orb,fontSize:9,color:"#00FFD144",letterSpacing:3}}>s4v1id33-oss</div>
                <div style={{fontSize:8,color:"#223",...mono,marginTop:2}}>github.com/s4v1id33-oss</div>
              </div>
            </div>
          </div>
        </div>
      </>
    );
  }

  // ── GAME ────────────────────────────────────────────────────────
  return (
    <>
      <style>{CSS}</style>
      <ScanLines/>
      {showKeySetup&&<KeySetupModal/>}
      {flash&&<div style={{position:"fixed",inset:0,background:`${level.neonA}1A`,zIndex:9998,pointerEvents:"none",animation:"flashIn 0.9s ease forwards"}}/>}
      <div style={{background:"#000",minHeight:"100vh",display:"flex",justifyContent:"center"}}>
        <div style={{...PHONE}}>
          <HexBg color={level.neonA}/>
          <div style={{position:"absolute",top:-80,left:"50%",transform:"translateX(-50%)",width:260,height:260,borderRadius:"50%",background:`radial-gradient(circle,${level.neonA}12,transparent 70%)`,pointerEvents:"none"}}/>

          {/* TOP BAR */}
          <div style={{borderBottom:`1px solid ${level.neonA}33`,padding:"13px 15px 0"}}>
            <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:11}}>
              <button onClick={()=>setScreen("map")} style={{background:`${level.neonA}15`,border:`1px solid ${level.neonA}44`,borderRadius:4,width:32,height:32,color:level.neonA,fontSize:13,cursor:"pointer",...mono}}>←</button>
              <div style={{flex:1}}>
                <div style={{fontSize:7,color:level.neonA,...mono,letterSpacing:3,opacity:.7}}>{level.zone}</div>
                <div style={{...orb,fontSize:13,fontWeight:900,color:"#DDD"}}>{level.technique}</div>
              </div>
              <div style={{display:"flex",gap:6,alignItems:"center"}}>
                <NeonBox color={level.neonA} style={{padding:"3px 8px"}}>
                  <div style={{fontSize:8,color:level.neonA,...mono}}>+200 XP</div>
                </NeonBox>
                <button onClick={()=>setShowKeySetup(true)} title="API key" style={{background:`${level.neonA}15`,border:`1px solid ${level.neonA}33`,borderRadius:4,width:28,height:28,color:level.neonA,fontSize:11,cursor:"pointer",...mono}}>⚙</button>
              </div>
            </div>
            <div style={{display:"flex",gap:3,paddingBottom:11}}>
              {LEVELS.map(l=>(
                <div key={l.id} style={{flex:1,height:3,borderRadius:1,background:completed[l.id]?l.neonA:l.id===lvlId?`${level.neonA}66`:"#111",boxShadow:completed[l.id]?`0 0 5px ${l.neonA}`:"none",transition:"all 0.3s"}}/>
              ))}
            </div>
          </div>

          {/* CONTENT */}
          <div style={{flex:1,overflowY:"auto",padding:"13px 15px 32px"}}>

            {/* STORY */}
            {showStory&&(
              <div style={{marginBottom:13,animation:"slideDown 0.3s ease"}}>
                <NeonBox color={level.neonA} style={{padding:"15px 17px"}}>
                  <div style={{fontSize:7,color:level.neonA,...mono,letterSpacing:3,opacity:.8,marginBottom:5}}>// TRANSMISIÓN_ENTRANTE</div>
                  <div style={{...orb,fontSize:11,color:level.neonA,fontWeight:900,marginBottom:7}}>{level.storyTitle}</div>
                  <div style={{fontSize:11,color:"#667",...mono,lineHeight:1.8,marginBottom:9}}>{level.storyText}</div>
                  <div style={{fontSize:10,color:level.neonA,...mono,fontStyle:"italic",opacity:.7,borderLeft:`2px solid ${level.neonA}44`,paddingLeft:10,marginBottom:11,lineHeight:1.6}}>{level.storyQuote}</div>
                  <CyberBtn color={level.neonA} small onClick={()=>setShowStory(false)}>▶ ACEPTAR MISIÓN</CyberBtn>
                </NeonBox>
              </div>
            )}

            {done&&!showStory&&(
              <NeonBox color="#00FFD1" style={{padding:"9px 12px",marginBottom:11}}>
                <div style={{display:"flex",alignItems:"center",gap:8}}>
                  <span style={{color:"#00FFD1",fontSize:13,...mono}}>✓</span>
                  <div>
                    <div style={{...orb,fontSize:8,color:"#00FFD1",fontWeight:900}}>ZONA LIBERADA — Score {done.score}/100</div>
                    <div style={{fontSize:9,color:"#00FFD188",...mono}}>Intenta de nuevo para mejorar</div>
                  </div>
                </div>
              </NeonBox>
            )}

            {!showStory&&(
              <>
                {/* key warning */}
                {!apiKey&&(
                  <div onClick={()=>setShowKeySetup(true)} style={{cursor:"pointer",marginBottom:11}}>
                    <NeonBox color="#FF6B35" style={{padding:"9px 12px"}}>
                      <div style={{display:"flex",alignItems:"center",gap:8}}>
                        <span style={{color:"#FF6B35",fontSize:14}}>⚙️</span>
                        <div style={{fontSize:10,color:"#FF6B35",...mono}}>Sin API key — toca para configurar. Sin ella no puedes evaluar.</div>
                      </div>
                    </NeonBox>
                  </div>
                )}

                {/* MISSION */}
                <div style={{background:"#0A0A14",border:`1px solid ${level.neonA}22`,borderRadius:4,padding:"12px 14px",marginBottom:10}}>
                  <div style={{fontSize:7,color:level.neonA,...mono,letterSpacing:3,opacity:.7,marginBottom:6}}>OBJETIVO_PRINCIPAL</div>
                  <div style={{...orb,fontSize:13,fontWeight:900,color:"#DDD",marginBottom:6}}>{level.task}</div>
                  <div style={{display:"flex",gap:7}}>
                    <span style={{color:level.neonA,fontSize:10,marginTop:1,flexShrink:0,...mono}}>▶</span>
                    <div style={{fontSize:11,color:"#556",...mono,lineHeight:1.7}}><span style={{color:level.neonA,opacity:.8}}>REQ: </span>{level.requirement}</div>
                  </div>
                </div>

                {/* story re-read */}
                <button onClick={()=>setShowStory(true)} style={{width:"100%",background:"none",border:`1px dashed ${level.neonA}33`,borderRadius:4,padding:"8px 12px",cursor:"pointer",display:"flex",alignItems:"center",gap:8,marginBottom:8}}>
                  <span style={{fontSize:12,...mono,color:level.neonA}}>📡</span>
                  <span style={{fontSize:10,color:level.neonA,...mono,letterSpacing:2,flex:1,textAlign:"left",opacity:.8}}>LEER_BRIEFING_NARRATIVO</span>
                  <span style={{fontSize:10,...mono,color:level.neonA,opacity:.5}}>▶</span>
                </button>

                {/* HINT */}
                <button onClick={()=>setHint(h=>!h)} style={{width:"100%",background:"none",border:`1px dashed ${level.neonA}44`,borderRadius:4,padding:"8px 12px",cursor:"pointer",display:"flex",alignItems:"center",gap:8,marginBottom:hint?0:8}}>
                  <span style={{fontSize:12,...mono,color:level.neonA}}>?</span>
                  <span style={{fontSize:10,color:level.neonA,...mono,letterSpacing:2,flex:1,textAlign:"left"}}>PISTA_SISTEMA</span>
                  <span style={{fontSize:10,...mono,color:level.neonA,opacity:.5}}>{hint?"▲":"▼"}</span>
                </button>
                {hint&&<div style={{background:`${level.neonA}08`,border:`1px solid ${level.neonA}33`,borderTop:"none",borderRadius:"0 0 4px 4px",padding:"10px 12px",marginBottom:8,animation:"slideDown 0.2s ease"}}>
                  <div style={{fontSize:11,color:"#556",...mono,lineHeight:1.7}}><span style={{color:level.neonA}}>» </span>{level.hint}</div>
                </div>}

                {/* EXAMPLES */}
                <button onClick={()=>setExamp(e=>!e)} style={{width:"100%",background:"none",border:`1px dashed ${level.neonA}44`,borderRadius:4,padding:"8px 12px",cursor:"pointer",display:"flex",alignItems:"center",gap:8,marginBottom:examp?0:13}}>
                  <span style={{fontSize:12,...mono,color:level.neonA}}>{"</>"}</span>
                  <span style={{fontSize:10,color:level.neonA,...mono,letterSpacing:2,flex:1,textAlign:"left"}}>EJEMPLOS_CÓDIGO</span>
                  <span style={{fontSize:10,...mono,color:level.neonA,opacity:.5}}>{examp?"▲":"▼"}</span>
                </button>
                {examp&&<div style={{background:"#050510",border:`1px solid ${level.neonA}33`,borderTop:"none",borderRadius:"0 0 4px 4px",padding:8,marginBottom:13,display:"flex",flexDirection:"column",gap:7,animation:"slideDown 0.2s ease"}}>
                  {level.examples.map((ex,i)=>(
                    <div key={i} onClick={()=>{setPrompt(ex);setExamp(false);textRef.current?.focus();}}
                      style={{background:"#000",border:`1px solid ${level.neonA}33`,borderRadius:4,padding:"8px 11px",fontSize:10,color:"#667",cursor:"pointer",lineHeight:1.7,...mono,whiteSpace:"pre-wrap"}}>
                      <div style={{fontSize:7,color:level.neonA,marginBottom:4,letterSpacing:2,opacity:.8}}>// EJEMPLO {i+1} — toca para cargar</div>
                      <span style={{color:"#778"}}>{ex}</span>
                    </div>
                  ))}
                </div>}

                {/* TEXTAREA */}
                <div style={{marginBottom:8,position:"relative"}}>
                  <div style={{fontSize:7,color:level.neonA,...mono,letterSpacing:3,opacity:.7,marginBottom:5}}>ENTRADA_PROMPT //</div>
                  <textarea ref={textRef} value={prompt} onChange={e=>setPrompt(e.target.value)}
                    placeholder={`// Escribe tu prompt aplicando:\n// ${level.technique}`} rows={5}
                    style={{width:"100%",padding:"12px 13px",background:"#050510",border:`1px solid ${shake?"#FF2D78":result?.pass?"#00FFD1":prompt.length>20?level.neonA+"88":"#1A1A2E"}`,borderRadius:4,color:"#CCC",fontSize:12,...mono,lineHeight:1.7,outline:"none",resize:"vertical",boxSizing:"border-box",boxShadow:prompt.length>20?`0 0 10px ${level.neonA}18`:"none",transition:"border-color 0.3s",animation:shake?"shake 0.4s ease":"none"}}/>
                  <div style={{position:"absolute",bottom:10,right:11,fontSize:8,color:"#223",...mono,letterSpacing:1}}>{prompt.length}_CHARS</div>
                </div>

                {/* EVAL BUTTON */}
                <div style={{marginBottom:10}}>
                  <CyberBtn color={level.neonA} onClick={evaluate} disabled={!prompt.trim()||evaluating} full>
                    {evaluating?(
                      <span style={{display:"flex",alignItems:"center",justifyContent:"center",gap:9}}>
                        <span style={{display:"inline-block",width:13,height:13,border:`2px solid ${level.neonA}44`,borderTopColor:level.neonA,borderRadius:"50%",animation:"spin 0.7s linear infinite"}}/>
                        AXIOM ANALIZANDO...
                      </span>
                    ):"◈ EJECUTAR EVALUACIÓN"}
                  </CyberBtn>
                </div>

                {/* attempts */}
                {attempts>0&&(
                  <div style={{display:"flex",alignItems:"center",gap:5,justifyContent:"center",marginBottom:13}}>
                    {Array.from({length:Math.min(attempts,7)}).map((_,i)=>(
                      <div key={i} style={{width:5,height:5,borderRadius:1,background:result?.pass&&i===attempts-1?level.neonA:"#FF2D7866",boxShadow:result?.pass&&i===attempts-1?`0 0 6px ${level.neonA}`:"none"}}/>
                    ))}
                    <span style={{fontSize:8,color:"#334",...mono,marginLeft:3,letterSpacing:1}}>{attempts}_INTENTOS</span>
                  </div>
                )}

                {/* RESULT */}
                {result&&!evaluating&&(
                  <div style={{animation:"slideDown 0.3s ease",borderRadius:4,overflow:"hidden",border:`1px solid ${result.pass?level.neonA:"#FF2D78"}55`}}>
                    <div style={{padding:"16px",textAlign:"center",background:result.pass?`linear-gradient(135deg,${level.neonDim},${level.neonA}1A)`:"linear-gradient(135deg,#1A000A,#FF2D7818)"}}>
                      <div style={{...orb,fontSize:8,letterSpacing:4,color:result.pass?level.neonA:"#FF2D78",marginBottom:5,opacity:.9}}>
                        {result.pass?"// ACCESO_CONCEDIDO":"// ACCESO_DENEGADO"}
                      </div>
                      <div style={{fontSize:40,marginBottom:4}}>
                        <span style={{color:result.pass?level.neonA:"#FF2D78",textShadow:`0 0 30px ${result.pass?level.neonA:"#FF2D78"}`,...mono}}>{result.pass?"◈":"✕"}</span>
                      </div>
                      <div style={{...orb,fontSize:16,fontWeight:900,color:result.pass?level.neonA:"#FF2D78",textShadow:`0 0 15px ${result.pass?level.neonA:"#FF2D78"}`,marginBottom:5}}>
                        {result.pass?"PROTOCOLO VERIFICADO":"PROTOCOLO RECHAZADO"}
                      </div>
                      {result.quality&&<QualityBadge quality={result.quality}/>}
                      {result.pass&&<CyberStars score={result.score} color={level.neonA}/>}
                    </div>
                    <div style={{background:"#050510",padding:"13px 15px"}}>
                      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:8}}>
                        <span style={{fontSize:8,color:"#334",...mono,letterSpacing:2}}>PUNTUACIÓN</span>
                        <span style={{...orb,fontSize:19,color:result.pass?level.neonA:"#FF2D78",textShadow:`0 0 10px ${result.pass?level.neonA:"#FF2D78"}`}}>{result.score}<span style={{fontSize:11,color:"#334"}}>/100</span></span>
                      </div>
                      <CyberBar value={result.score} max={100} color={result.pass?level.neonA:"#FF2D78"}/>
                      <div style={{marginTop:11,padding:"10px 12px",background:"#000",border:`1px solid ${result.pass?level.neonA:"#FF2D78"}22`,borderRadius:3}}>
                        <div style={{fontSize:7,color:"#334",...mono,letterSpacing:2,marginBottom:4}}>AXIOM_FEEDBACK</div>
                        <div style={{fontSize:12,color:"#778",...mono,lineHeight:1.7}}><span style={{color:result.pass?level.neonA:"#FF2D78"}}>» </span>{result.feedback}</div>
                      </div>
                      {!result.pass&&result.tip&&(
                        <div style={{marginTop:8,padding:"9px 11px",background:`${level.neonA}08`,border:`1px solid ${level.neonA}44`,borderRadius:3}}>
                          <div style={{fontSize:7,color:level.neonA,...mono,letterSpacing:2,marginBottom:4,opacity:.8}}>▶ CONSEJO_SISTEMA</div>
                          <div style={{fontSize:12,color:level.neonA,...mono,lineHeight:1.7}}>{result.tip}</div>
                        </div>
                      )}
                      {!result.pass&&result.improvement&&(
                        <div onClick={()=>setPrompt(result.improvement)} style={{marginTop:8,padding:"9px 11px",background:"#0A0A14",border:`1px solid ${level.neonA}33`,borderRadius:3,cursor:"pointer"}}>
                          <div style={{fontSize:7,color:level.neonA,...mono,letterSpacing:2,marginBottom:4,opacity:.7}}>◈ VERSIÓN_MEJORADA — toca para cargar</div>
                          <div style={{fontSize:11,color:"#556",...mono,lineHeight:1.7,whiteSpace:"pre-wrap"}}>{result.improvement}</div>
                        </div>
                      )}
                      {result.pass&&(
                        <div style={{marginTop:11}}>
                          <CyberBtn color={level.neonA} onClick={goNext} full>
                            {lvlId===7?"⬤ VER INFORME FINAL":"SIGUIENTE ZONA → ZONA-0"+(lvlId+1)}
                          </CyberBtn>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </>
            )}
            <div style={{height:24}}/>
          </div>
        </div>
      </div>
    </>
  );
}

// ─── CSS ──────────────────────────────────────────────────────────────────────
const CSS=`
  @import url('https://fonts.googleapis.com/css2?family=Orbitron:wght@400;700;900&display=swap');
  *{box-sizing:border-box;margin:0;padding:0;}
  body{background:#000;}
  textarea{box-sizing:border-box;}
  textarea::placeholder{color:#334;}
  input::placeholder{color:#334;}

  @keyframes floatY{0%,100%{transform:translateY(0)}50%{transform:translateY(-12px)}}
  @keyframes popIn{from{opacity:0;transform:scale(0.7) translateY(10px)}to{opacity:1;transform:scale(1) translateY(0)}}
  @keyframes slideDown{from{opacity:0;transform:translateY(-6px)}to{opacity:1;transform:translateY(0)}}
  @keyframes spin{to{transform:rotate(360deg)}}
  @keyframes shake{0%,100%{transform:translateX(0)}20%{transform:translateX(-8px)}40%{transform:translateX(8px)}60%{transform:translateX(-5px)}80%{transform:translateX(5px)}}
  @keyframes starPop{from{transform:scale(0) rotate(-30deg);opacity:0}60%{transform:scale(1.4) rotate(10deg)}to{transform:scale(1) rotate(0);opacity:1}}
  @keyframes pulse{0%,100%{opacity:1;transform:scale(1)}50%{opacity:.4;transform:scale(.9)}}
  @keyframes bootBar{from{width:0}to{width:100%}}
  @keyframes shimmer{from{transform:translateX(-100%)}to{transform:translateX(100%)}}
  @keyframes flashIn{0%{opacity:1}100%{opacity:0}}

  ::-webkit-scrollbar{width:3px}
  ::-webkit-scrollbar-track{background:#000}
  ::-webkit-scrollbar-thumb{background:#00FFD133;border-radius:2px}
`;
