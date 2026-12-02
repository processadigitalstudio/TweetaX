/* TweetaX · Electiva 1 · Unit 1 · Introductions at work
   Contenido académico. Nivel objetivo: A1+ → A2 (MCER).
   Todas las unidades siguen esta misma estructura de 7 bloques. */
window.UNIT = {
  id: "e1u1",
  electiva: "Business English Foundations",
  electivaCode: "E1",
  number: 1,
  title: "Introductions at work",
  subtitle: "Your first day at Solara Logistics",
  level: "A1+ → A2",
  interlocutor: "Coworkers",
  totalMinutes: 135,
  project: {
    name: "My professional profile",
    step: "Step 1 of 12 · Your profile headline"
  },
  company: {
    name: "Solara Logistics",
    description: "A shipping and logistics company in Cartagena, Colombia."
  },
  canDo: [
    { en: "I can greet people and introduce myself at work.", es: "Puedo saludar y presentarme en el trabajo.", cefr: "A2 · Interacción oral: presentarse y usar saludos básicos" },
    { en: "I can introduce a coworker to another person.", es: "Puedo presentar a un compañero a otra persona.", cefr: "A2 · Interacción social" },
    { en: "I can ask and answer simple questions about jobs and departments.", es: "Puedo hacer y responder preguntas sencillas sobre cargos y áreas.", cefr: "A2 · Intercambio de información" },
    { en: "I can understand short introductions, emails and voice messages.", es: "Puedo entender presentaciones, correos y mensajes de voz cortos.", cefr: "A2 · Comprensión de lectura y auditiva" },
    { en: "I can write a short message to introduce myself to my team.", es: "Puedo escribir un mensaje corto para presentarme a mi equipo.", cefr: "A2 · Expresión escrita: notas y mensajes breves" }
  ],
  people: {
    maya:   { name: "Maya Chen",    role: "HR Manager",             dept: "Human Resources", color: "#B5703B", initials: "MC", pitch: 1.15, rate: 0.92 },
    sam:    { name: "Sam Ortiz",    role: "Operations Coordinator", dept: "Operations",      color: "#3F6E8C", initials: "SO", pitch: 0.85, rate: 0.9 },
    daniel: { name: "Daniel Brooks",role: "Marketing Analyst",      dept: "Marketing",       color: "#7A5A9E", initials: "DB", pitch: 0.95, rate: 0.92 },
    lucia:  { name: "Lucía Pérez",  role: "Sales Representative",   dept: "Sales",           color: "#C0504D", initials: "LP", pitch: 1.25, rate: 0.9 },
    ana:    { name: "Ana Torres",   role: "Accountant",             dept: "Finance",         color: "#4E8A5B", initials: "AT", pitch: 1.05, rate: 0.88 },
    narrator:{ name: "Narrator",    role: "",                       dept: "",                color: "#3B4A2A", initials: "TX", pitch: 1, rate: 0.92 }
  },

  blocks: [
    /* ───────────── 1. EXPLORATION ───────────── */
    {
      id: "b1", n: 1, kind: "Exploration", title: "Your first day", minutes: 15,
      intro: "Watch the video. Meet your new coworkers at Solara Logistics.",
      introEs: "Mira el video y conoce a tus nuevos compañeros.",
      activities: [
        { type: "video", id: "v1", title: "First day at Solara Logistics",
          scenes: [
            { bg: "reception", who: "narrator", text: "It's Monday morning at Solara Logistics, a shipping company in Cartagena. Today is your first day." },
            { bg: "reception", who: "maya", text: "Good morning! You're the new team member, right? I'm Maya Chen. I work in Human Resources. Welcome to Solara!" },
            { bg: "office", who: "maya", text: "Let me introduce you to the team. This is Sam Ortiz. He's the operations coordinator." },
            { bg: "office", who: "sam", text: "Hi! Nice to meet you. I'm from Barranquilla. My desk is next to yours." },
            { bg: "office", who: "maya", text: "And this is Daniel Brooks. He works in Marketing. He's from Toronto, in Canada." },
            { bg: "office", who: "daniel", text: "Hello! Pleasure to meet you. Our team meeting is every Friday at nine." },
            { bg: "window", who: "narrator", text: "Your challenge this week: talk to your new coworkers, introduce yourself, and start your professional profile." }
          ]
        },
        { type: "mcq", id: "q1", title: "Did you understand?", items: [
          { q: "What is Maya's department?", options: ["Marketing", "Human Resources", "Operations"], a: 1 },
          { q: "Where is Sam from?", options: ["Cartagena", "Toronto", "Barranquilla"], a: 2 },
          { q: "What does Daniel do?", options: ["He works in Marketing.", "He's the operations coordinator.", "He's an accountant."], a: 0 },
          { q: "When is the team meeting?", options: ["Every Monday at nine", "Every Friday at nine", "Every Friday at five"], a: 1 }
        ]}
      ]
    },

    /* ───────────── 2. INPUT ───────────── */
    {
      id: "b2", n: 2, kind: "Input", title: "Welcome email & voice notes", minutes: 25,
      intro: "Read the welcome email from Human Resources and listen to two voice notes from the team chat.",
      introEs: "Lee el correo de bienvenida y escucha dos notas de voz del chat del equipo.",
      activities: [
        { type: "email", id: "e1",
          from: "maya", to: "You", subject: "Welcome to Solara Logistics!", time: "Mon 8:05",
          body: [
            "Hi and welcome!",
            "We are very happy to have you on the team. Here is some information for your first week.",
            "<b>Your team:</b>",
            "• <b>Sam Ortiz</b> – Operations Coordinator. He organizes the shipments.<br>• <b>Daniel Brooks</b> – Marketing Analyst. He is from Canada and he speaks English and French.<br>• <b>Lucía Pérez</b> – Sales Representative. She talks to our clients in the United States.<br>• <b>Ana Torres</b> – Accountant, in Finance. She is your contact for payments.",
            "Your desk is on the second floor, next to Sam. Lunch is at 12:30 in the cafeteria.",
            "Please write a short message in the <b>#general</b> channel and introduce yourself to the team.",
            "Best regards,<br>Maya Chen<br><span class='muted'>HR (Human Resources) Manager · Solara Logistics</span>"
          ]
        },
        { type: "match", id: "m1", title: "Who works where?", titleEs: "Relaciona cada persona con su área.",
          options: ["Operations", "Marketing", "Sales", "Finance"],
          items: [ { q: "Sam Ortiz", a: "Operations" }, { q: "Daniel Brooks", a: "Marketing" }, { q: "Lucía Pérez", a: "Sales" }, { q: "Ana Torres", a: "Finance" } ]
        },
        { type: "truefalse", id: "tf1", title: "True or false?", items: [
          { q: "Daniel speaks French.", a: true },
          { q: "Your desk is on the first floor.", a: false },
          { q: "Lunch is at 12:30.", a: true },
          { q: "Maya wants you to send her an email.", a: false, why: "She wants a message in the #general channel." }
        ]},
        { type: "voicenotes", id: "vn1", title: "Voice notes in the team chat", channel: "#general",
          notes: [
            { who: "lucia", text: "Hi! I'm Lucía, from Sales. I'm from Medellín, but I live in Cartagena now. I'm always on the phone with clients, so send me a message if you need me. Welcome!" },
            { who: "ana", text: "Hello, this is Ana from Finance. I'm the accountant here. My office is on the third floor. Please send me your bank information this week. Thanks!" }
          ]
        },
        { type: "mcq", id: "q2", title: "Listening check", items: [
          { q: "Where is Lucía from?", options: ["Cartagena", "Medellín", "The United States"], a: 1 },
          { q: "Where does Lucía live now?", options: ["In Cartagena", "In Medellín", "In Toronto"], a: 0 },
          { q: "Where is Ana's office?", options: ["On the second floor", "In the cafeteria", "On the third floor"], a: 2 },
          { q: "What does Ana need this week?", options: ["Your bank information", "Your phone number", "A report"], a: 0 }
        ]}
      ]
    },

    /* ───────────── 3. LANGUAGE ───────────── */
    {
      id: "b3", n: 3, kind: "Language", title: "Jobs, departments & the verb to be", minutes: 30,
      intro: "Learn the words and grammar you need to introduce yourself at work.",
      introEs: "Aprende el vocabulario y la gramática para presentarte en el trabajo.",
      activities: [
        { type: "cards", id: "c1", title: "Departments", titleEs: "Áreas de una empresa (toca para voltear)",
          cards: [
            ["Human Resources (HR)", "Recursos Humanos"], ["Marketing", "Mercadeo"], ["Sales", "Ventas"],
            ["Finance", "Finanzas"], ["Operations", "Operaciones"], ["Information Technology (IT)", "Tecnología"],
            ["Customer Service", "Servicio al cliente"]
          ]
        },
        { type: "cards", id: "c2", title: "Jobs", titleEs: "Cargos",
          cards: [
            ["manager", "gerente / jefe(a)"], ["coordinator", "coordinador(a)"], ["analyst", "analista"],
            ["accountant", "contador(a)"], ["sales representative", "representante de ventas"],
            ["assistant", "asistente"], ["intern", "practicante"], ["engineer", "ingeniero(a)"]
          ]
        },
        { type: "grammar", id: "g0", title: "Grammar focus",
          html: `
          <div class="gr-grid">
            <div class="gr-card"><h4>1 · Verb <i>to be</i></h4>
              <table class="gr-t"><tr><td>I</td><td><b>am</b> (I'm)</td></tr><tr><td>You / We / They</td><td><b>are</b> (you're)</td></tr><tr><td>He / She / It</td><td><b>is</b> (he's / she's)</td></tr></table>
              <p>Negative: <i>She <b>isn't</b> in Sales.</i> · Question: <i><b>Are</b> you new here?</i></p></div>
            <div class="gr-card"><h4>2 · <i>a / an</i> + job</h4>
              <p><b>a</b> + consonant sound: <i>a manager, a coordinator</i></p>
              <p><b>an</b> + vowel sound: <i>an accountant, an engineer, an HR manager</i></p>
              <p class="note">Departments have no article: <i>I work <b>in</b> Marketing.</i></p></div>
            <div class="gr-card"><h4>3 · Possessive adjectives</h4>
              <table class="gr-t"><tr><td>I → <b>my</b></td><td>you → <b>your</b></td></tr><tr><td>he → <b>his</b></td><td>she → <b>her</b></td></tr><tr><td>we → <b>our</b></td><td>they → <b>their</b></td></tr></table>
              <p><i>This is Sam. <b>His</b> desk is next to mine.</i></p></div>
            <div class="gr-card"><h4>4 · Questions at work</h4>
              <p><i>What's your name?</i><br><i>What do you do?</i><br><i>Which department are you in?</i><br><i>Where are you from?</i></p></div>
          </div>`
        },
        { type: "gapfill", id: "g1", title: "am, is or are?", items: [
          { s: "Sam ___ the operations coordinator.", options: ["am", "is", "are"], a: "is" },
          { s: "We ___ from Colombia.", options: ["am", "is", "are"], a: "are" },
          { s: "I ___ the new intern.", options: ["am", "is", "are"], a: "am" },
          { s: "Daniel and Lucía ___ in different departments.", options: ["am", "is", "are"], a: "are" },
          { s: "___ you from Cartagena?", options: ["Am", "Is", "Are"], a: "Are" },
          { s: "Ana ___ not in Marketing. She's in Finance.", options: ["am", "is", "are"], a: "is" }
        ]},
        { type: "gapfill", id: "g2", title: "a or an?", items: [
          { s: "She's ___ engineer.", options: ["a", "an"], a: "an" },
          { s: "I'm ___ sales representative.", options: ["a", "an"], a: "a" },
          { s: "He's ___ accountant.", options: ["a", "an"], a: "an" },
          { s: "Maya is ___ HR manager.", options: ["a", "an"], a: "an", why: "HR sounds like /eɪtʃ-ɑːr/: it starts with a vowel sound." }
        ]},
        { type: "gapfill", id: "g3", title: "my, his, her or our?", items: [
          { s: "This is Sam. ___ desk is on the second floor.", options: ["His", "Her", "Our"], a: "His" },
          { s: "Lucía is in Sales. ___ clients are in the United States.", options: ["His", "Her", "My"], a: "Her" },
          { s: "We're a small team. ___ meeting is on Friday.", options: ["Their", "Our", "Her"], a: "Our" },
          { s: "Hi, I'm new here. ___ name is Valentina.", options: ["My", "Your", "His"], a: "My" }
        ]},
        { type: "order", id: "o1", title: "Make the question", titleEs: "Ordena las palabras.", items: [
          { words: ["do", "What", "you", "do", "?"], a: "What do you do ?" },
          { words: ["from", "are", "Where", "you", "?"], a: "Where are you from ?" },
          { words: ["department", "Which", "in", "you", "are", "?"], a: "Which department are you in ?" }
        ]},
        { type: "sort", id: "s1", title: "Formal or informal?", titleEs: "Clasifica los saludos.",
          groups: ["Formal", "Informal"],
          items: [ { t: "Pleasure to meet you.", g: "Formal" }, { t: "Hey! What's up?", g: "Informal" }, { t: "Good morning, Mr. Brooks.", g: "Formal" }, { t: "See ya!", g: "Informal" }, { t: "How do you do?", g: "Formal" }, { t: "Hi there!", g: "Informal" } ]
        }
      ]
    },

    /* ───────────── 4. GUIDED PRACTICE (office tasks) ───────────── */
    {
      id: "b4", n: 4, kind: "Guided practice", title: "Office tasks", minutes: 20,
      intro: "Three real office tasks: answer the team chat, fix the team directory and reply to Maya's email.",
      introEs: "Tres tareas reales de oficina: chat del equipo, documento compartido y correo.",
      activities: [
        { type: "chatreply", id: "cr1", title: "Team chat · #general", titleEs: "Elige la mejor respuesta.", items: [
          { who: "maya", msg: "Everyone, please welcome our new team member! 🎉", options: ["Thank you, Maya! Happy to be here.", "Yes, welcome.", "I'm fine, thanks."], a: 0 },
          { who: "daniel", msg: "Welcome! Which department are you in?", options: ["I'm from Cartagena.", "I'm in Operations, with Sam.", "Yes, I am."], a: 1 },
          { who: "lucia", msg: "Where are you from?", options: ["I'm a coordinator.", "It's on Friday.", "I'm from Sincelejo, but I live in Cartagena."], a: 2 },
          { who: "sam", msg: "Coffee at 10? I can show you the office.", options: ["Sure, see you at 10!", "Nice to meet you.", "No, I'm not."], a: 0 }
        ]},
        { type: "fixdoc", id: "fd1", title: "Shared document · Team directory (draft)", titleEs: "Cada línea tiene un error. Toca la palabra incorrecta y elige la corrección.",
          lines: [
            { s: "Maya Chen are the HR manager.", wrong: 2, options: ["is", "am", "be"], a: "is" },
            { s: "Sam Ortiz is a operations coordinator.", wrong: 3, options: ["an", "the", "one"], a: "an" },
            { s: "Daniel Brooks is from Canada. Her job is in Marketing.", wrong: 5, options: ["His", "Your", "Our"], a: "His" },
            { s: "Lucía and Ana is in different departments.", wrong: 3, options: ["are", "am", "be"], a: "are" },
            { s: "Ana Torres is an accountant. She office is on the third floor.", wrong: 5, options: ["Her", "His", "Hers"], a: "Her" }
          ]
        },
        { type: "orderlines", id: "ol1", title: "Email · Reply to Maya", titleEs: "Pon el correo en orden.",
          lines: ["Hi Maya,", "Thank you for the welcome email.", "I'm very happy to be part of the team.", "I have a question: what time is lunch on Friday?", "Best regards,", "Valentina"]
        }
      ]
    },

    /* ───────────── 5. SIMULATION (AI bot) ───────────── */
    {
      id: "b5", n: 5, kind: "Simulation", title: "Coffee chat with Sam", minutes: 20,
      intro: "It's 10:00. Sam sends you a message. Chat with him and complete your mission.",
      introEs: "Son las 10:00. Sam te escribe. Conversa con él y cumple tu misión.",
      activities: [
        { type: "simulation", id: "sim1",
          bot: "e1u1-sam", who: "sam", maxTurns: 10,
          workspace: { name: "Solara Logistics", channels: ["#general", "#operations", "#coffee-break"], dms: ["sam", "maya", "daniel"] },
          opening: "Hi! ☕ Coffee break time. We didn't really talk this morning. Tell me about you!",
          mission: [
            { id: "greet",    label: "Greet Sam" },
            { id: "name",     label: "Say your name" },
            { id: "job",      label: "Say your job, department or studies" },
            { id: "from",     label: "Say where you are from" },
            { id: "ask2",     label: "Ask Sam 2 questions" },
            { id: "close",    label: "Close the chat politely" }
          ],
          phrases: ["Hi Sam! I'm …", "I work in …", "I'm a / an …", "I study …", "I'm from …", "What do you do?", "Where are you from?", "Do you like your job?", "Nice to meet you!", "See you later!"]
        }
      ]
    },

    /* ───────────── 6. PRODUCTION ───────────── */
    {
      id: "b6", n: 6, kind: "Production", title: "Introduce yourself to the team", minutes: 15,
      intro: "Write your introduction in #general and record a 1-minute introduction for the Friday meeting.",
      introEs: "Escribe tu presentación en #general y graba una presentación de 1 minuto.",
      activities: [
        { type: "writing", id: "w1", title: "Writing · Post in #general",
          prompt: "Write a message to the team (40–70 words). Include: a greeting, your name, your job or studies, where you are from, one thing you like, and a friendly closing.",
          promptEs: "Escribe 40–70 palabras: saludo, nombre, cargo o estudios, de dónde eres, algo que te gusta y una despedida.",
          minWords: 40, maxWords: 70,
          checklist: [ { id: "greet", label: "Greeting" }, { id: "name", label: "Your name" }, { id: "job", label: "Job or studies" }, { id: "from", label: "Where you are from" }, { id: "like", label: "One thing you like" }, { id: "close", label: "Closing" } ],
          model: "Hi everyone! My name is Valentina Gómez and I'm the new intern in Operations. I'm a Business Administration student. I'm from Sincelejo, but I live in Cartagena now. I love music and I like to cook on the weekends. I'm very happy to be part of the team. See you at the meeting on Friday!"
        },
        { type: "speaking", id: "sp1", title: "Speaking · Friday team meeting", seconds: 60,
          prompt: "Introduce yourself to the team in 1 minute. Say hello, your name, your job or studies, where you are from and live, one thing you like, and say thank you.",
          promptEs: "Preséntate en 1 minuto: saludo, nombre, cargo o estudios, de dónde eres, algo que te gusta y gracias.",
          checklist: [ { id: "greet", label: "Greeting" }, { id: "name", label: "Your name" }, { id: "job", label: "Job or studies" }, { id: "from", label: "Where you are from / live" }, { id: "like", label: "One thing you like" }, { id: "close", label: "Thank you / closing" } ]
        }
      ]
    },

    /* ───────────── 7. CLOSING & PROJECT ───────────── */
    {
      id: "b7", n: 7, kind: "Closing", title: "Self-check & project step 1", minutes: 10,
      intro: "Check what you can do now, and start your professional profile.",
      introEs: "Revisa lo que ya puedes hacer y empieza tu perfil profesional.",
      activities: [
        { type: "selfassess", id: "sa1", title: "What can you do now?" },
        { type: "profile", id: "pr1", title: "Project · My professional profile",
          prompt: "Step 1: create the top of your professional profile. You will improve it in every unit.",
          promptEs: "Paso 1: crea el encabezado de tu perfil. Lo mejorarás en cada unidad." }
      ]
    }
  ]
};
