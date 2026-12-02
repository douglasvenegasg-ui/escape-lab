// =====================================================================
//  ESCAPE DEL LAB · Fscience — CONTENIDO DEL JUEGO
//  Edite SOLO este archivo para cambiar textos, preguntas, DOIs y muletillas.
//
//  Tokens disponibles dentro de cualquier texto:
//    {m}        -> una muletilla al azar del NPC que habla
//    {jugador}  -> nombre de quien está jugando
//
//  Mapa: 11 columnas (x: 0-10) × 15 filas (y: 0-14). Bordes = paredes.
//  Interior jugable: x 1-9, y 1-13.  Puerta en (5,0).
// =====================================================================

window.GAME_DATA = {
  title: "Escape del Lab",
  subtitle: "Fscience · cierre de semestre 2026",

  // Paleta minimalista (hex)
  palette: {
    floorA: "#EFE9DF",
    floorB: "#E6DED1",
    wall: "#5A5568",
    wallTop: "#7A7489",
    door: "#B07D56",
    doorOpen: "#1E1C27",
    ink: "#2F2C3A",
    accent: "#E07A5F"
  },

  // Estudiantes que NO vienen: aparecen en gris con 💀 y no se pueden elegir.
  absent: ["Cata", "Camille"],

  // ------------------------------------------------------------------
  //  CLAVES (cooperativo forzado)
  //  Las jugadoras se reparten en grupos secretos, uno por clave.
  //  Cada clave tiene una pieza por estación (en el orden de "projects").
  //  Dentro de cada grupo, nadie recibe la pieza de su propio proyecto,
  //  así que SIEMPRE tienen que pedirle piezas a su compañera de grupo.
  //  Como cada grupo tiene una palabra distinta, escuchar a otras no sirve.
  // ------------------------------------------------------------------
  codes: [
    { pieces: ["PO", "S", "T", "R", "E"],   prize: "Su clave fue POSTRE. (TODO: premio real para este grupo)" },
    { pieces: ["HE", "L", "A", "D", "O"],   prize: "Su clave fue HELADO. (TODO: premio real para este grupo)" },
    { pieces: ["CA", "FE", "CI", "T", "O"], prize: "Su clave fue CAFECITO. (TODO: premio real para este grupo)" }
  ],

  // ------------------------------------------------------------------
  //  PROYECTOS = ESTACIONES. El orden define el orden de las piezas de la clave.
  //  absentLines: lo que dice el NPC sobre una integrante que no vino.
  // ------------------------------------------------------------------
  projects: [
    {
      id: "hongos",
      name: "Hongos",
      emoji: "🍄",
      color: "#B08968",
      members: ["Jimena"],
      zone: { x: 1, y: 1, w: 3, h: 3 },
      objects: [
        { e: "🍄", x: 1, y: 1 },
        { e: "🪵", x: 2, y: 1 }
      ],
      npc: {
        name: "Don Micelio",
        x: 2, y: 3,
        look: { skin: "#E0B48C", hair: "#6B4F3A", shirt: "#7A8B5C", pants: "#3E3A33", hat: "#8C5A3C" },
        muletillas: ["¡Ay, mi espora!", "Eso es pura hifa, mae."],   // TODO: muletillas reales
        intro: [
          "¡Alto ahí! Nadie pasa por mi bosque sin respetar el sustrato. {m}",
          "Llevo 40 años recogiendo hongos en Zarcero y nunca había visto a alguien con tan poca humedad relativa."
        ],
        quiz: {
          question: "A ver, {jugador}: ¿cómo se llama la red de filamentos que forma el cuerpo vegetativo de un hongo?",
          options: ["Micelio", "Esporangio", "Rizoma"],
          correct: 0,
          ok: ["¡Eso! Como yo, pero en plural. {m}"],
          fail: ["Eso no, criatura. Con esa respuesta no germina ni una espora."]
        },
        article: {
          pitch: "Si querés saber más, este artículo es mejor que cualquier sopa de hongos:",
          title: "Artículo sobre hongos (pendiente)",
          doi: ""   // TODO: p.ej. "10.1016/j.foodchem.2024.000000"
        }
      }
    },
    {
      id: "cacao",
      name: "Cacao y chocolate",
      emoji: "🍫",
      color: "#7F5539",
      members: ["Karina", "Cata"],
      zone: { x: 7, y: 1, w: 3, h: 3 },
      objects: [
        { e: "🫘", x: 8, y: 1 },
        { e: "🍫", x: 9, y: 1 }
      ],
      npc: {
        name: "Doña Theobroma",
        x: 8, y: 3,
        look: { skin: "#A86F4C", hair: "#1F1A17", shirt: "#C25B4A", pants: "#4A3427" },
        muletillas: ["¡Qué chocolate más bonito!", "Eso se fermenta solito."],   // TODO
        absentLines: [
          "Por cierto... ¿y Cata? Me dijeron que no viene porque está ESTUDIANDO.",
          "¿Estudiando? ¿En fin de semestre? Esa muchacha fermenta conocimiento 24/7. Igual le guardo un chocolatito."
        ],
        intro: [
          "Buenas, buenas. ¿Viene por cacao? Aquí en la finca no se regala nada. {m}",
          "El cacao bueno se gana... respondiendo bien."
        ],
        quiz: {
          question: "¿Qué etapa postcosecha del cacao desarrolla los precursores del sabor a chocolate?",
          options: ["Fermentación", "Pasteurización", "Liofilización"],
          correct: 0,
          ok: ["¡Así me gusta! Usted huele a ácido acético de lo bien que sabe. {m}"],
          fail: ["Ay no... con eso me sale un chocolate con sabor a cartón."]
        },
        article: {
          pitch: "Tome, para que lea con un chocolatito:",
          title: "Artículo sobre cacao (pendiente)",
          doi: ""
        }
      }
    },
    {
      id: "empaques",
      name: "Empaques alternativos",
      emoji: "📦",
      color: "#6B9080",
      members: ["Victoria", "Isabel"],
      zone: { x: 1, y: 7, w: 3, h: 3 },
      objects: [
        { e: "📦", x: 1, y: 7 },
        { e: "♻️", x: 1, y: 8 }
      ],
      npc: {
        name: "Ing. Plastino",
        x: 2, y: 8,
        look: { skin: "#F1C9A5", hair: "#9A9A9A", shirt: "#E9EDEA", pants: "#33415C" },
        muletillas: ["Técnicamente, es compostable.", "¡Permeabilidad al vapor, señores!"],   // TODO
        intro: [
          "Yo antes hacía bolsas de PET. Ahora tengo pesadillas con tortugas. {m}",
          "Demuéstreme que usted sí sabe de empaques."
        ],
        quiz: {
          question: "¿Qué biopolímero se obtiene de azúcares fermentados (p. ej. almidón de maíz) y se usa en empaques compostables?",
          options: ["PLA", "PET", "PVC"],
          correct: 0,
          ok: ["¡Correcto! Se degrada más rápido que mi paciencia. {m}"],
          fail: ["Eso es plástico de toda la vida. Una tortuga acaba de llorar."]
        },
        article: {
          pitch: "Lea esto antes de tirar otra bolsa:",
          title: "Artículo sobre empaques (pendiente)",
          doi: ""
        }
      }
    },
    {
      id: "vainilla",
      name: "Vainilla",
      emoji: "🌸",
      color: "#D4A373",
      members: ["Andrea", "Camille"],
      zone: { x: 7, y: 7, w: 3, h: 3 },
      objects: [
        { e: "🌸", x: 9, y: 7 },
        { e: "🌿", x: 9, y: 8 }
      ],
      npc: {
        name: "Abuela Orquídea",
        x: 8, y: 8,
        look: { skin: "#E8C2A0", hair: "#F2F2F2", shirt: "#8E7DBE", pants: "#4B3F5E" },
        muletillas: ["¡Qué maravilla!", "Eso huele a gloria."],   // TODO
        absentLines: [
          "Por cierto... ¿y Camille? ¿No vino?",
          "Mmm. Sospechoso. Muy sospechoso. La última vez que alguien faltó así, desapareció una vaina curada entera. 🕵️"
        ],
        intro: [
          "¡Hola, hola! Yo polinizo las flores de vainilla a mano, una por una, desde hace 50 años. {m}",
          "Pero antes de darle algo, una preguntita."
        ],
        quiz: {
          question: "¿Cuál es el compuesto principal responsable del aroma de la vainilla?",
          options: ["Vainillina", "Limoneno", "Eugenol"],
          correct: 0,
          ok: ["¡Eso es! Usted sabe más que una vaina bien curada. {m}"],
          fail: ["Eso huele a limón. Piénselo otra vez."]
        },
        article: {
          pitch: "Llévese esta lectura, que vale más que una vaina:",
          title: "Artículo sobre vainilla (pendiente)",
          doi: ""
        }
      }
    },
    {
      id: "misterio",
      name: "Proyecto por definir",
      emoji: "❓",
      color: "#9A8C98",
      members: ["Mariana"],
      zone: { x: 4, y: 4, w: 3, h: 2 },
      objects: [
        { e: "❓", x: 5, y: 4 }
      ],
      npc: {
        name: "El Becario Perdido",
        x: 5, y: 5,
        look: { skin: "#D9A47E", hair: "#3B2F2F", shirt: "#F2CC8F", pants: "#5C6B73" },
        muletillas: ["Eso lo vemos la otra semana.", "Estoy revisando bibliografía..."],   // TODO
        intro: [
          "Hola... ¿usted sabe de qué trata este proyecto? Yo tampoco. {m}",
          "Me dijeron que cuidara esta mesa hasta que alguien defina el tema."
        ],
        quiz: {
          question: "Pregunta de examen: ¿de qué trata el proyecto de Mariana?",
          options: ["Nadie sabe", "Todavía nadie sabe", "Se sabrá en el próximo lab meeting"],
          anyCorrect: true,   // cualquier respuesta es correcta 😅
          ok: ["Exacto. Es la respuesta más honesta que he oído en todo el semestre. {m}"],
          fail: ["..."]
        },
        article: {
          pitch: "Le recomiendo este artículo... o cualquiera, todavía no sabemos.",
          title: "Artículo misterioso",
          doi: ""
        }
      }
    }
  ],

  // ------------------------------------------------------------------
  //  NPCs y objetos extra (relleno / logros)
  // ------------------------------------------------------------------
  extras: [
    {
      id: "reviewer",
      kind: "npc",
      name: "Reviewer 2",
      x: 8, y: 12,
      look: { skin: "#C9A27E", hair: "#111111", shirt: "#1D1D1D", pants: "#1D1D1D" },
      muletillas: ["¡Correcciones, correcciones!"],
      lines: [
        "Hay que hacer correcciones a su propuesta. ¡Correcciones, correcciones!",
        "¿Ya hizo las correcciones? Muy bien. Ahora hay que corregir las correcciones.",
        "Esta coma va acá. Correcciones, correcciones, ¡CORRECCIONES!",
        "La figura está bonita... pero igual hay correcciones.",
        "propuesta_final_FINAL_v3_ahorasi.docx... Correcciones."
      ]
    },
    {
      id: "tecnico",
      kind: "npc",
      name: "El técnico del lab",
      x: 3, y: 11,
      look: { skin: "#E3B58F", hair: "#5A3E2B", shirt: "#3D5A80", pants: "#293241" },
      muletillas: [],
      lines: [
        "¿Quién dejó la cristalería sin lavar? Ya sé que fue alguien de esta sala.",
        "El rotavapor no se usa sin reservar. NUNCA.",
        "Consejo: el Profe está junto a la puerta y no deja salir a nadie sin su clave. Cada estación tiene un pedacito... pero no todas se lo dan a todas.",
        "Y no copien la clave de la de al lado: cada una tiene una palabra distinta. Hablen, que para eso es el almuerzo."
      ]
    },
    {
      id: "cafetera",
      kind: "obj",
      name: "☕ Cafetera del lab",
      e: "☕",
      x: 1, y: 12,
      lines: [
        "*glu glu glu* Café de las 7 a.m. recalentado.",
        "*La cafetera te mira con lástima.*",
        "Este café ya pasó por tres réplicas técnicas.",
        "*glu*",
        "La cafetera: «Ya va siendo hora de almorzar, ¿no?»"
      ]
    }
  ],

  // ------------------------------------------------------------------
  //  PUERTA y PROFE (jefe final: pide la clave)
  // ------------------------------------------------------------------
  door: {
    x: 5, y: 0,
    name: "🚪 Puerta del Lab",
    locked: "La puerta está cerrada con llave. El Profe la tiene... y no la va a soltar sin la clave."
  },

  profe: {
    name: "Profe Douglas",
    x: 6, y: 1,
    look: { skin: "#D8A47F", hair: "#2B2B2B", shirt: "#FFFFFF", pants: "#3D405B" },   // bata de lab
    muletillas: ["Eso hay que medirlo.", "Depende del blanco.", "¿Y la réplica?"],
    intro: [
      "¡Alto! Nadie sale de este lab sin pasar por el control de calidad. {m}",
      "¿Saben qué hace un HPLC-MS? Pesa moléculas. Es como una balanza de cocina... pero cuesta como una casa muy grande.",
      "Cada una tiene una clave DISTINTA. Junte sus piezas en orden: 🍄 → 🍫 → 📦 → 🌸 → ❓"
    ],
    again: [
      "¿Otra vez por aquí? Espero que esta vez venga con la clave limpia. {m}",
      "Volvió. Como la mancha en la cristalería que nadie lava. {m}"
    ],
    ask: "A ver, inyecte la clave en el equipo:",
    wrong: [
      "*BIIIP* El equipo dice: «muestra no identificada». {m}",
      "Esa clave tiene más ruido que la radio del bus.",
      "Mmm... eso no lo encuentro ni en la base de datos ni en Google.",
      "Esa clave está contaminada. ¿Seguro que preguntó en la mesa?",
      "Esa clave necesita correcciones. ¡Correcciones, correcciones!"
    ],
    win: [
      "...",
      "*BIP BIP* Pico limpio, señal perfecta. ¡Identificación confirmada! 🎉",
      "Sobrevivieron a su último semestre: artículos, presentaciones, avances, correcciones... y aun así llegaron hasta aquí.",
      "Y hoy, sin darse cuenta, aprendieron de los proyectos de sus compañeras. Ese era el truco: ninguna llega sola a la meta.",
      "Fue un gusto acompañarlas este semestre. Estoy muy orgulloso de ustedes. 💛",
      "La puerta está abierta. Pero antes... la recompensa."
    ],
    done: "Ya pasaron el control de calidad. Vayan a comer, que el HPLC no se va a ningún lado. {m}"
  },

  prize: {
    title: "🎉 ¡Escaparon del lab!",
    text: "Muestren esta pantalla al profe para reclamar el premio."
  },

  // ------------------------------------------------------------------
  //  Textos generales
  // ------------------------------------------------------------------
  text: {
    intro: [
      "Es el último lab meeting del semestre... y alguien cerró la puerta con candado.",
      "Cada estación de la sala guarda una pieza del código. Hable con los personajes y responda sus preguntas.",
      "Ojo: su clave es secreta y distinta a la de las demás. Algunas piezas no se las van a dar a usted: las tiene UNA persona en la mesa.",
      "Cuando tenga la clave completa, llévesela al Profe (arriba, junto a la puerta). 😉"
    ],
    ownProject: "Ah no, a usted no le pregunto: este es SU proyecto, se lo sabe de memoria. Mande a alguien de otro equipo. {m}",
    noPiece: "Le daría su pieza, pero ya se la di a {holder}. Vaya pregúntele en la mesa. {m}",
    gotPiece: "Tome, pieza {n} de {total}: «{piece}». ¡No la pierda! {m}",
    alreadyDone: "Ya hablamos, {jugador}. {m}"
  },

  achievements: [
    { id: "lector", name: "📄 Lectora empedernida", desc: "Abrió un artículo (¿lo leyó? no sabemos)." },
    { id: "cafeina", name: "☕ Cafeína dependiente", desc: "Habló 5 veces con la cafetera." },
    { id: "reviewer", name: "✍️ Sobreviviente de las correcciones", desc: "Aguantó 3 rondas de correcciones." },
    { id: "sabia", name: "🧠 Sabe de todo", desc: "Respondió todas las preguntas que le tocaban." },
    { id: "escape", name: "🚪 Escapó del lab", desc: "Le dio la clave correcta al Profe." }
  ]
};
