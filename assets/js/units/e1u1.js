/* TweetaX · E01 · U01 · Introductions at Work
   Master Unit Template v1 (prototipo de validación).
   Cada actividad lleva: código, LO, habilidad, objetivo lingüístico, nivel,
   categoría (Learning Activity / Formative Practice / Assessment Activity),
   modo (learning / assessment), nivel de contenido (core / reinforcement / extension)
   y grupo de ponderación. */
window.UNIT = {
  id: "e1u1", elective: "E01", unit: "U01",
  electiva: "Business English Foundations", electivaCode: "E1", number: 1,
  title: "Introductions at Work",
  subtitle: "Your first day at Solara Logistics",
  level: "A1 / A1+",
  interlocutor: "Coworkers",
  totalMinutes: 135,
  company: { name: "Solara Logistics", description: "A shipping and logistics company in Cartagena, Colombia." },
  challenge: "Meet the team, introduce yourself and exchange basic professional information.",

  outcomes: {
    LO1: { en: "I can greet people and introduce myself at work.", es: "Puedo saludar y presentarme en el trabajo.", short: "Introduce yourself" },
    LO2: { en: "I can introduce a coworker to another person.", es: "Puedo presentar a un compañero a otra persona.", short: "Introduce a coworker" },
    LO3: { en: "I can ask and answer simple questions about jobs and departments.", es: "Puedo hacer y responder preguntas sencillas sobre cargos y áreas.", short: "Exchange information" },
    LO4: { en: "I can identify key information in short professional messages and conversations.", es: "Puedo identificar información clave en mensajes y conversaciones profesionales cortas.", short: "Understand introductions" },
    LO5: { en: "I can write a short message to introduce myself to my team.", es: "Puedo escribir un mensaje corto para presentarme a mi equipo.", short: "Write an introduction" }
  },

  /* Ponderación interna de la unidad (provisional) */
  weights: [
    { group: "reading", label: "Reading", pct: 15, basis: "performance" },
    { group: "listening", label: "Listening", pct: 15, basis: "performance" },
    { group: "vg", label: "Vocabulary & Grammar", pct: 10, basis: "completion" },
    { group: "guided", label: "Guided Practice", pct: 5, basis: "completion" },
    { group: "sim", label: "AI Simulation", pct: 25, basis: "performance" },
    { group: "quiz", label: "Micro Quiz", pct: 30, basis: "performance" }
  ],

  people: {
    maya:    { name: "Maya Chen",     role: "HR Manager",             dept: "Human Resources", color: "#B5703B", initials: "MC", pitch: 1.15, rate: 0.9 },
    sam:     { name: "Sam Ortiz",     role: "Operations Coordinator", dept: "Operations",      color: "#3F6E8C", initials: "SO", pitch: 0.85, rate: 0.88 },
    daniel:  { name: "Daniel Brooks", role: "Marketing Analyst",      dept: "Marketing",       color: "#7A5A9E", initials: "DB", pitch: 0.95, rate: 0.9 },
    lucia:   { name: "Lucía Pérez",   role: "Sales Representative",   dept: "Sales",           color: "#C0504D", initials: "LP", pitch: 1.25, rate: 0.88 },
    ana:     { name: "Ana Torres",    role: "Accountant",             dept: "Finance",         color: "#4E8A5B", initials: "AT", pitch: 1.05, rate: 0.86 },
    newemp:  { name: "New employee",  role: "You",                    dept: "Operations",      color: "#7C9550", initials: "YOU", pitch: 1.1, rate: 0.9 },
    narrator:{ name: "Narrator",      role: "",                       dept: "",                color: "#3B4A2A", initials: "TX", pitch: 1, rate: 0.9 }
  },

  blocks: [
  /* ═════════════ B01 · EXPLORE · 10 min ═════════════ */
  { id: "B01", n: 1, kind: "Explore", title: "Your first day", minutes: 10, focus: "Context, activation and communicative challenge",
    intro: "Activate what you know, watch the video and discover your challenge.", introEs: "Activa lo que sabes, mira el video y descubre tu reto.",
    activities: [
      { id: "A01", type: "activation", title: "What do you already understand?", titleEs: "Selecciona las expresiones que ya entiendes.", minutes: 3,
        lo: ["LO1"], skill: "Activation", target: "Workplace greetings", category: "learning", mode: "learning", tier: "core", group: null,
        items: ["Good morning!", "Nice to meet you.", "I'm a student.", "I work in Marketing.", "Where are you from?", "Welcome to the team!"] },
      { id: "A02", type: "video", title: "First day at Solara Logistics", minutes: 4,
        lo: ["LO1", "LO2"], skill: "Listening", target: "Introductions in context", category: "learning", mode: "learning", tier: "core", group: null,
        scenes: [
          { bg: "reception", who: "narrator", text: "It's your first day at Solara Logistics, a shipping company in Cartagena." },
          { bg: "reception", who: "maya", text: "Good morning! I'm Maya Chen. I'm the HR manager. Welcome to the team!" },
          { bg: "reception", who: "newemp", text: "Good morning! Nice to meet you." },
          { bg: "office", who: "maya", text: "Nice to meet you, too. This is Sam Ortiz. He's the operations coordinator." },
          { bg: "office", who: "sam", text: "Hi! I'm Sam. I'm from Barranquilla." },
          { bg: "office", who: "maya", text: "And this is Daniel Brooks. He's a marketing analyst." },
          { bg: "office", who: "daniel", text: "Hello! I'm from Toronto, Canada." },
          { bg: "office", who: "maya", text: "We're happy to have you here!" },
          { bg: "window", who: "narrator", text: "Now it's your turn. Can you introduce yourself to your new team?" }
        ] },
      { id: "A03", type: "mcq", title: "What is the video about?", minutes: 3,
        lo: ["LO4"], skill: "Listening", target: "Global comprehension", category: "formative", mode: "learning", tier: "core", group: null,
        items: [ { id: "I01", q: "What is the video about?", options: ["A job interview.", "Meeting new coworkers.", "A meeting with customers.", "A business presentation."], a: 1,
          fb: "It's the employee's first day at work. Maya introduces the team.", hint: "Look at who is speaking and what they do." } ] }
    ] },

  /* ═════════════ B02 · UNDERSTAND · 25 min ═════════════ */
  { id: "B02", n: 2, kind: "Understand", title: "Reading & listening", minutes: 25, focus: "Reading and listening comprehension",
    intro: "Read Maya's email and listen to three voice notes. Each one has new information.", introEs: "Lee el correo de Maya y escucha tres notas de voz. Cada recurso tiene información nueva.",
    activities: [
      { id: "A01", type: "mcq", title: "Before you read", titleEs: "Identifica remitente, destinatario y asunto.", minutes: 2,
        lo: ["LO4"], skill: "Reading", target: "Email format", category: "learning", mode: "learning", tier: "core", group: null,
        showEmail: true,
        items: [
          { id: "I01", q: "Who is the sender (From)?", options: ["You", "Maya Chen", "Sam Ortiz"], a: 1, fb: "The sender is in the From line." },
          { id: "I02", q: "Who is the recipient (To)?", options: ["You", "The team", "Maya Chen"], a: 0, fb: "The recipient is in the To line." },
          { id: "I03", q: "What is the subject?", options: ["New products", "Welcome to Solara Logistics!", "Team meeting"], a: 1, fb: "The subject is the title of the email." }
        ] },
      { id: "A02", type: "mcq", title: "Reading check", titleEs: "Puedes consultar el correo mientras respondes.", minutes: 6,
        lo: ["LO4"], skill: "Reading", target: "Specific information", category: "assessment", mode: "assessment", tier: "core", group: "reading",
        showEmail: true, attempts: 2,
        items: [
          { id: "I01", q: "Why is Maya writing?", options: ["To welcome a new employee.", "To sell a product.", "To organize a meeting.", "To contact a customer."], a: 0, fb: "“Welcome to Solara Logistics. We are happy to have you on our team.”" },
          { id: "I02", q: "Which department are you in?", options: ["Marketing", "Finance", "Operations", "Sales"], a: 2, fb: "“You are in the Operations department.”" },
          { id: "I03", q: "What is Lucía's job?", options: ["Accountant", "Sales representative", "Manager", "Intern"], a: 1, fb: "“Lucía Pérez is a sales representative.”" },
          { id: "I04", q: "Which department is Ana in?", options: ["Sales", "Operations", "Marketing", "Finance"], a: 3, fb: "“Ana Torres is an accountant. She is in Finance.”" },
          { id: "I05", q: "What do you need to do before Friday?", options: ["Call a customer.", "Write a report.", "Introduce yourself in the team chat.", "Organize a meeting."], a: 2, fb: "“Please introduce yourself in the team chat before Friday.”" }
        ] },
      { id: "A03", type: "directory", title: "Transfer · Complete the team directory", titleEs: "Completa el directorio con la información del correo.", minutes: 5,
        lo: ["LO4"], skill: "Reading", target: "Information transfer", category: "formative", mode: "learning", tier: "core", group: null,
        jobs: ["operations coordinator", "marketing analyst", "sales representative", "accountant"],
        depts: ["Operations", "Marketing", "Sales", "Finance"],
        rows: [ { name: "Sam Ortiz", job: "operations coordinator", dept: "Operations" }, { name: "Daniel Brooks", job: "marketing analyst", dept: "Marketing" },
                { name: "Lucía Pérez", job: "sales representative", dept: "Sales" }, { name: "Ana Torres", job: "accountant", dept: "Finance" } ] },
      { id: "A04", type: "voicenotes", title: "Guided listening · Voice notes in #general", titleEs: "Aprendizaje: escucha las veces que quieras; la transcripción está disponible.", minutes: 4,
        lo: ["LO4"], skill: "Listening", target: "Workplace introductions", category: "learning", mode: "learning", tier: "core", group: null,
        gist: { id: "I01", q: "What are the three people doing?", options: ["Selling products.", "Introducing themselves.", "Asking for help.", "Discussing a problem."], a: 1, fb: "They say their names and give information about themselves." },
        notes: [
          { who: "sam", text: "Hi! I'm Sam Ortiz. Welcome to Operations! My desk is next to your desk. See you at the coffee break!" },
          { who: "lucia", text: "Hello! My name is Lucía Pérez. I'm from Medellín, but I live in Cartagena. Nice to meet you!" },
          { who: "ana", text: "Hi! This is Ana Torres. My office is on the third floor. See you later!" }
        ] },
      { id: "A05", type: "listencheck", title: "Listening check", titleEs: "Evaluación: máximo 2 reproducciones por audio, sin transcripción.", minutes: 6,
        lo: ["LO4"], skill: "Listening", target: "Specific information", category: "assessment", mode: "assessment", tier: "core", group: "listening",
        attempts: 2, maxPlays: 2, notesFrom: "A04",
        items: [
          { id: "I01", q: "Where is Sam's desk?", options: ["Next to your desk", "On the third floor", "In Marketing"], a: 0, fb: "Sam: “My desk is next to your desk.”" },
          { id: "I02", q: "When can you see Sam?", options: ["On Friday", "At the coffee break", "At lunch"], a: 1, fb: "Sam: “See you at the coffee break!”" },
          { id: "I03", q: "Where is Lucía from?", options: ["Cartagena", "Medellín", "Toronto"], a: 1, fb: "Lucía: “I'm from Medellín…”" },
          { id: "I04", q: "Where does Lucía live now?", options: ["Medellín", "Toronto", "Cartagena"], a: 2, fb: "Lucía: “…but I live in Cartagena.”" },
          { id: "I05", q: "Where is Ana's office?", options: ["On the first floor", "On the second floor", "On the third floor"], a: 2, fb: "Ana: “My office is on the third floor.”" },
          { id: "I06", q: "How does Ana say goodbye?", options: ["See you later!", "Good night!", "Welcome!"], a: 0, fb: "Ana: “See you later!”" }
        ] },
      { id: "A06", type: "discrimination", title: "Sound check · Which one do you hear?", titleEs: "Refuerzo opcional: discriminación auditiva.", minutes: 2,
        lo: ["LO4"], skill: "Listening", target: "Contractions with be", category: "learning", mode: "learning", tier: "reinforcement", group: null,
        items: [ { id: "I01", say: "I'm Sam.", options: ["I'm Sam.", "He's Sam."] }, { id: "I02", say: "She's an accountant.", options: ["She's an accountant.", "He's an accountant."] },
                 { id: "I03", say: "We're in Sales.", options: ["We're in Sales.", "They're in Sales."] }, { id: "I04", say: "You're new here.", options: ["You're new here.", "We're new here."] } ] }
    ] },

  /* ═════════════ B03 · LEARN THE LANGUAGE · 35 min ═════════════ */
  { id: "B03", n: 3, kind: "Learn the Language", title: "Vocabulary, grammar & expressions", minutes: 35, focus: "Vocabulary, Grammar, Functional Language and Pronunciation",
    intro: "Learn the words, grammar and expressions to introduce yourself and others. Mistakes here are part of learning.", introEs: "Aprende vocabulario, gramática y expresiones. Aquí los errores son parte del aprendizaje.",
    activities: [
      { id: "A01", type: "vocab", title: "Vocabulary · Recognition", titleEs: "1. Reconoce: escucha, lee el significado y el ejemplo.", minutes: 4,
        lo: ["LO1", "LO3"], skill: "Vocabulary", target: "Jobs and departments", category: "learning", mode: "learning", tier: "core", group: "vg",
        productive: [
          ["manager", "gerente / jefe(a)", "A person who leads a team.", "I'm a manager."],
          ["coordinator", "coordinador(a)", "A person who organizes people and tasks.", "I'm a coordinator."],
          ["analyst", "analista", "A person who studies information.", "She's an analyst."],
          ["accountant", "contador(a)", "A person who checks a company's money.", "He's an accountant."],
          ["sales representative", "representante de ventas", "A person who sells products.", "I'm a sales representative."],
          ["intern", "practicante", "A person who works and learns in a company for a short time.", "I'm an intern."],
          ["Human Resources (HR)", "Recursos Humanos", "The team that hires and helps employees.", "I'm in Human Resources."],
          ["Marketing", "Mercadeo", "The team that promotes products.", "She's in Marketing."],
          ["Sales", "Ventas", "The team that sells products.", "He's in Sales."],
          ["Finance", "Finanzas", "The team that checks the company's money.", "We're in Finance."],
          ["Operations", "Operaciones", "The team that organizes the work and the shipments.", "I'm in Operations."]
        ],
        receptive: ["assistant", "engineer", "Information Technology (IT)", "Customer Service", "department", "coworker", "team"] },
      { id: "A02", type: "match", title: "Vocabulary · Association", titleEs: "2. Asocia cada palabra con su definición.", minutes: 3,
        lo: ["LO3"], skill: "Vocabulary", target: "Job definitions", category: "learning", mode: "learning", tier: "core", group: "vg",
        options: ["A person who leads a team.", "A person who checks a company's money.", "A person who works and learns in a company for a short time.", "A person who sells products."],
        items: [ { id: "I01", q: "manager", a: "A person who leads a team." }, { id: "I02", q: "accountant", a: "A person who checks a company's money." },
                 { id: "I03", q: "intern", a: "A person who works and learns in a company for a short time." }, { id: "I04", q: "sales representative", a: "A person who sells products." } ] },
      { id: "A03", type: "typein", title: "Vocabulary · Retrieval & context", titleEs: "3–4. Recupera la palabra de memoria y úsala en contexto.", minutes: 3,
        lo: ["LO3"], skill: "Vocabulary", target: "Jobs and departments in context", category: "learning", mode: "learning", tier: "core", group: "vg",
        items: [ { id: "I01", s: "Ana checks the company's money. She's an ___.", a: ["accountant"], hint: "a______" },
                 { id: "I02", s: "Sam organizes the shipments. He's in ___.", a: ["operations"], hint: "O_________" },
                 { id: "I03", s: "Lucía sells products to customers. She's in ___.", a: ["sales"], hint: "S____" },
                 { id: "I04", s: "Maya leads the HR team. She's a ___.", a: ["manager"], hint: "m______" } ] },
      { id: "A04", type: "grammar", title: "Grammar · The verb to be", minutes: 4,
        lo: ["LO1", "LO2"], skill: "Grammar", target: "to be: affirmative, negative, questions", category: "learning", mode: "learning", tier: "core", group: "vg",
        html: `<div class="gr-grid">
          <div class="gr-card"><h4>Use</h4><p><i>To be</i> expresses identity, job, origin, place or state.</p>
            <table class="gr-t"><tr><td>I</td><td><b>am</b> → I'm</td></tr><tr><td>You / We / They</td><td><b>are</b> → you're, we're, they're</td></tr><tr><td>He / She / It</td><td><b>is</b> → he's, she's, it's</td></tr></table></div>
          <div class="gr-card"><h4>Form</h4>
            <p><b>+</b> subject + be + complement<br><i>She is in Sales.</i></p>
            <p><b>−</b> subject + be + not + complement<br><i>She is not (isn't) in Sales.</i></p>
            <p><b>?</b> be + subject + complement?<br><i>Is she in Sales? — Yes, she is. / No, she isn't.</i></p></div></div>` },
      { id: "A05", type: "builder", title: "Grammar builder", titleEs: "Elige sujeto, complemento y tipo de oración. Observa cómo cambia.", minutes: 3,
        lo: ["LO1", "LO2"], skill: "Grammar", target: "to be transformations", category: "learning", mode: "learning", tier: "core", group: "vg",
        subjects: ["I", "You", "He", "She", "We", "They"], complements: ["in Marketing", "from Colombia", "new here", "at work", "in Operations"] },
      { id: "A06", type: "grammar", title: "Grammar · a / an and possessives", minutes: 3,
        lo: ["LO1", "LO2"], skill: "Grammar", target: "a/an + job; possessive adjectives", category: "learning", mode: "learning", tier: "core", group: "vg",
        html: `<div class="gr-grid">
          <div class="gr-card"><h4>a / an + job</h4><p>It depends on the first <b>sound</b>:</p><p><b>a</b> manager, <b>a</b> university student <span class="muted">(/juː/)</span><br><b>an</b> accountant, <b>an</b> intern, <b>an</b> HR manager <span class="muted">(/eɪtʃ/)</span></p>
            <p class="note">No article with departments: <i>I'm in Marketing.</i></p></div>
          <div class="gr-card"><h4>Possessive adjectives</h4><table class="gr-t"><tr><td>I → <b>my</b></td><td>you → <b>your</b></td></tr><tr><td>he → <b>his</b></td><td>she → <b>her</b></td></tr></table>
            <p><i>My name is Sam. Her department is Sales.</i></p>
            <p class="note"><b>Extension:</b> we → <b>our</b>, they → <b>their</b>. <i>Our office is in Cartagena.</i></p></div></div>` },
      { id: "A07", type: "gapfill", title: "Controlled practice", titleEs: "Puedes repetir sin penalización.", minutes: 4,
        lo: ["LO1", "LO2", "LO3"], skill: "Grammar", target: "to be, a/an, possessives", category: "formative", mode: "learning", tier: "core", group: "vg",
        items: [
          { id: "I01", s: "I ___ a new intern.", options: ["am", "is", "are"], a: "am", why: "With I, use am." },
          { id: "I02", s: "Maya ___ the HR manager.", options: ["am", "is", "are"], a: "is", why: "Maya = she → is." },
          { id: "I03", s: "Daniel and Sam ___ coworkers.", options: ["am", "is", "are"], a: "are", why: "Daniel and Sam = they → are." },
          { id: "I04", s: "She's ___ accountant.", options: ["a", "an"], a: "an", why: "Accountant starts with a vowel sound." },
          { id: "I05", s: "He's ___ university student.", options: ["a", "an"], a: "a", why: "University starts with the sound /juː/, a consonant sound." },
          { id: "I06", s: "This is Lucía. ___ department is Sales.", options: ["His", "Her", "My"], a: "Her", why: "Lucía = she → her." },
          { id: "I07", s: "Hi! ___ name is Daniel.", options: ["My", "Your", "His"], a: "My", why: "I am Daniel → my name." },
          { id: "I08", s: "___ you new here?", options: ["Am", "Is", "Are"], a: "Are", why: "Questions: be goes before the subject. You → are." }
        ] },
      { id: "A08", type: "transform", title: "Affirmative → negative", titleEs: "Escribe la oración en negativo.", minutes: 2,
        lo: ["LO1", "LO2"], skill: "Grammar", target: "to be negative", category: "formative", mode: "learning", tier: "core", group: "vg",
        items: [ { id: "I01", s: "She is in Sales.", a: ["she is not in sales", "she isn't in sales", "she's not in sales"] },
                 { id: "I02", s: "I am from Toronto.", a: ["i am not from toronto", "i'm not from toronto"] } ] },
      { id: "A09", type: "functional", title: "Functional language", minutes: 3,
        lo: ["LO1", "LO2", "LO3"], skill: "Functional language", target: "Greetings, introductions, questions, courtesy", category: "learning", mode: "learning", tier: "core", group: "vg",
        groups: [
          ["Greetings", ["Good morning!", "Hi, everyone!"]],
          ["Introductions", ["Hi, I'm Daniel.", "My name is Maya.", "This is my coworker, Sam."]],
          ["Questions", ["What's your name?", "What do you do?", "Which department are you in?", "Where are you from?"]],
          ["Courtesy", ["Nice to meet you, too.", "Welcome to the team!", "See you later!"]]
        ],
        note: "<b>What do you do?</b> is a fixed expression to ask about someone's job.",
        dialogue: [ ["sam", "Hi! Are you new here?"], ["newemp", "Yes, I am. My name is Alex."], ["sam", "Nice to meet you, Alex. Which department are you in?"],
                    ["newemp", "I'm in Marketing. What about you?"], ["sam", "I'm in Operations. Welcome to the team!"], ["newemp", "Thank you! See you later."] ] },
      { id: "A10", type: "mcq", title: "Choose the right expression", minutes: 2,
        lo: ["LO1", "LO2"], skill: "Functional language", target: "Social expressions", category: "formative", mode: "learning", tier: "core", group: "vg",
        items: [
          { id: "I01", q: "It's 8:00 a.m. You greet your coworkers.", options: ["Good morning!", "Good night!", "See you later!"], a: 0 },
          { id: "I02", q: "You meet someone for the first time.", options: ["Nice to meet you.", "Welcome to the team!", "Yes, I am."], a: 0 },
          { id: "I03", q: "You present Sam to a coworker.", options: ["I'm Sam.", "This is Sam.", "He's Sam?"], a: 1 },
          { id: "I04", q: "Maya says: “Welcome to the team!”", options: ["Thank you!", "You're welcome.", "Nice to meet you, too."], a: 0 },
          { id: "I05", q: "You leave the office.", options: ["Good morning!", "See you later!", "Nice to meet you."], a: 1 }
        ] },
      { id: "A11", type: "pronunciation", title: "Pronunciation · Contractions & word stress", titleEs: "Escucha, graba y compara. Se prioriza la inteligibilidad, no el acento nativo.", minutes: 5,
        lo: ["LO1"], skill: "Pronunciation", target: "Contractions; word stress", category: "learning", mode: "learning", tier: "core", group: "vg",
        contractions: [["I'm", "/aɪm/"], ["you're", "/jʊr/"], ["he's", "/hiːz/"], ["she's", "/ʃiːz/"], ["we're", "/wɪr/"], ["they're", "/ðer/"]],
        stress: [["MAN-a-ger", "manager"], ["ac-COUNT-ant", "accountant"], ["AN-a-lyst", "analyst"], ["IN-tern", "intern"], ["co-OR-di-na-tor", "coordinator"]],
        repeat: ["I'm an intern.", "She's an accountant.", "We're in Marketing.", "Nice to meet you.", "Where are you from?"] }
    ] },

  /* ═════════════ B04 · PRACTICE · 20 min ═════════════ */
  { id: "B04", n: 4, kind: "Practice", title: "Office tasks", minutes: 20, focus: "Controlled and guided practice",
    intro: "Use the language in real office tasks. You can try again as many times as you want.", introEs: "Usa el idioma en tareas reales de oficina. Puedes repetir sin penalización.",
    activities: [
      { id: "A01", type: "chatreply", title: "Team chat · #general", titleEs: "Elige la mejor respuesta.", minutes: 5,
        lo: ["LO1", "LO3"], skill: "Interaction", target: "Responding to greetings and questions", category: "formative", mode: "learning", tier: "core", group: "guided",
        items: [
          { id: "I01", who: "maya", msg: "Welcome to the team!", options: ["Thank you! Happy to be here.", "Yes, welcome.", "I'm from Colombia."], a: 0 },
          { id: "I02", who: "daniel", msg: "Which department are you in?", options: ["I'm from Cartagena.", "I'm in Operations.", "Yes, I am."], a: 1 },
          { id: "I03", who: "lucia", msg: "Where are you from?", options: ["I'm a manager.", "I'm in Finance.", "I'm from Sincelejo."], a: 2 }
        ] },
      { id: "A02", type: "fixdoc", title: "Fix the employee directory", titleEs: "Cada línea tiene un error. Toca la palabra incorrecta y corrígela.", minutes: 5,
        lo: ["LO2"], skill: "Grammar", target: "Error correction", category: "formative", mode: "learning", tier: "core", group: "guided",
        lines: [
          { id: "I01", s: "Maya Chen are the HR manager.", wrong: 2, options: ["is", "am", "be"], a: "is" },
          { id: "I02", s: "Sam is a operations coordinator.", wrong: 2, options: ["an", "the", "one"], a: "an" },
          { id: "I03", s: "Daniel is from Canada. Her job is in Marketing.", wrong: 4, options: ["His", "Your", "Our"], a: "His" },
          { id: "I04", s: "Lucía and Ana is coworkers.", wrong: 3, options: ["are", "am", "be"], a: "are" },
          { id: "I05", s: "Ana is an accountant. She office is here.", wrong: 4, options: ["Her", "His", "Hers"], a: "Her" }
        ] },
      { id: "A03", type: "orderlines", title: "Build a conversation", titleEs: "Ordena la conversación (una sola secuencia correcta).", minutes: 5,
        lo: ["LO1", "LO3"], skill: "Interaction", target: "Conversation structure", category: "formative", mode: "learning", tier: "core", group: "guided",
        speakers: true,
        lines: [ ["Sam", "Hi! Are you new here?"], ["Alex", "Yes, I am. My name is Alex."], ["Sam", "Nice to meet you, Alex."], ["Alex", "Nice to meet you, too."],
                 ["Sam", "Which department are you in?"], ["Alex", "I'm in Marketing."], ["Sam", "Welcome to the team!"], ["Alex", "Thank you!"] ] },
      { id: "A04", type: "introduce", title: "Introduce a coworker", titleEs: "Usa la ficha para presentar a un compañero. Luego hazlo en voz alta.", minutes: 5,
        lo: ["LO2"], skill: "Writing · Speaking", target: "Introducing others", category: "formative", mode: "learning", tier: "core", group: "guided",
        card: { name: "Daniel Brooks", job: "marketing analyst", dept: "Marketing", from: "Toronto, Canada", who: "daniel" },
        frames: [ { pre: "This is", post: ".", a: ["daniel brooks", "daniel"] }, { pre: "He's a", post: ".", a: ["marketing analyst", "analyst"] }, { pre: "He's from", post: ".", a: ["toronto, canada", "toronto", "canada", "toronto canada"] } ],
        model: "This is Daniel Brooks. He's a marketing analyst. He's from Toronto, Canada.",
        oral: { card: { name: "Ana Torres", job: "accountant", dept: "Finance", who: "ana" }, seconds: 25,
          checks: [ { id: "this", label: "This is…", re: "\\bthis is\\b" }, { id: "name", label: "Ana", re: "\\bana\\b" }, { id: "job", label: "accountant", re: "accountant" }, { id: "dept", label: "Finance", re: "finance" }, { id: "pron", label: "she's / she is", re: "\\bshe('s| is)\\b" } ] } }
    ] },

  /* ═════════════ B05 · INTERACT · 20 min ═════════════ */
  { id: "B05", n: 5, kind: "Interact", title: "Coffee break with Sam", minutes: 20, focus: "AI-assisted communicative simulation",
    intro: "It's coffee break time. Chat with Sam and complete your mission.", introEs: "Es la hora del café. Conversa con Sam y cumple tu misión.",
    activities: [
      { id: "A01", type: "simulation", title: "Mission · Meet Sam", minutes: 20,
        lo: ["LO1", "LO2", "LO3"], skill: "Written interaction", target: "Introductions; questions; introducing others", category: "assessment", mode: "assessment", tier: "core", group: "sim",
        bot: "e1u1-sam", who: "sam", maxTurns: 10, rubric: "sim",
        workspace: { name: "Solara Logistics", channels: ["#general", "#operations", "#coffee-break"], dms: ["sam", "maya", "daniel"] },
        opening: "Hi! Welcome to Solara. Are you new here? ☕",
        mission: [
          { id: "greet", label: "Greet Sam appropriately", lo: "LO1" },
          { id: "name", label: "Introduce yourself", lo: "LO1" },
          { id: "job", label: "Mention your job or studies", lo: "LO1" },
          { id: "from", label: "Say where you are from", lo: "LO1" },
          { id: "ask2", label: "Ask Sam two questions", lo: "LO3" },
          { id: "coworker", label: "Introduce another coworker to Sam", lo: "LO2" },
          { id: "close", label: "Close the conversation politely", lo: "LO1" }
        ],
        card: { title: "There's a new person in Marketing. Who is he?", name: "Daniel Brooks", job: "New Marketing Analyst", dept: "Marketing", from: "Toronto, Canada", who: "daniel" },
        hints: ["I'm …", "I'm a / an …", "I'm from …", "What do you do?", "Where are you from?", "This is …", "He's a / an …", "See you later!"] }
    ] },

  /* ═════════════ B06 · PRODUCE · 15 min ═════════════ */
  { id: "B06", n: 6, kind: "Produce", title: "Introduce yourself to the team", minutes: 15, focus: "Independent Speaking and Writing",
    intro: "Write and say your introduction. These tasks are formative: you get feedback, not a grade.", introEs: "Escribe y di tu presentación. Son tareas formativas: recibes retroalimentación, no nota.",
    activities: [
      { id: "A01", type: "writing", title: "Writing · Post in #general", minutes: 8,
        lo: ["LO5", "LO1"], skill: "Writing", target: "Short self-introduction", category: "formative", mode: "learning", tier: "core", group: null, rubric: "writing",
        context: "Hi, everyone! Please welcome our new team member! Tell us a little about yourself.",
        prompt: "Write a short message introducing yourself to your new coworkers (25–45 words). Include a greeting, your name, your job or studies, where you are from and a polite closing.",
        promptEs: "Escribe 25–45 palabras: saludo, nombre, cargo o estudios, de dónde eres y una despedida cortés.",
        minWords: 25, maxWords: 45,
        checklist: [ { id: "greet", label: "Greeting" }, { id: "name", label: "Name" }, { id: "job", label: "Job or studies" }, { id: "from", label: "Place of origin" }, { id: "close", label: "Polite closing" } ],
        model: "Hi everyone! My name is Alex. I'm a Business Administration student. I'm from Cartagena, Colombia. I'm the new intern in Operations. I'm happy to be part of the team. Nice to meet you!",
        project: true },
      { id: "A02", type: "speaking", title: "Speaking · Introduce yourself to your team", minutes: 7,
        lo: ["LO1"], skill: "Speaking", target: "Oral self-introduction", category: "formative", mode: "learning", tier: "core", group: null, rubric: "speaking",
        seconds: 45, minSeconds: 30,
        prompt: "Introduce yourself to your team (30–45 seconds). Mention your name, your job or studies, your city or country, and your department if you have one. Close politely.",
        promptEs: "Preséntate en 30–45 segundos: nombre, cargo o estudios, ciudad o país y área si aplica. Despídete con cortesía.",
        support: ["Hello! My name is…", "I'm a / an…", "I'm from…", "Nice to meet you!"],
        checklist: [ { id: "greet", label: "Greeting" }, { id: "name", label: "Name" }, { id: "job", label: "Job or studies" }, { id: "from", label: "City or country" }, { id: "close", label: "Polite closing" } ] }
    ] },

  /* ═════════════ B07 · CHECK YOUR LEARNING · 10 min ═════════════ */
  { id: "B07", n: 7, kind: "Check Your Learning", title: "Micro quiz & self-assessment", minutes: 10, focus: "Micro Quiz, feedback and self-assessment",
    intro: "Show what you learned. You have 2 attempts; your best result counts.", introEs: "Demuestra lo que aprendiste. Tienes 2 intentos; cuenta el mejor resultado.",
    activities: [
      { id: "A01", type: "quiz", title: "Micro Quiz · 15 questions", minutes: 8,
        lo: ["LO1", "LO2", "LO3", "LO4", "LO5"], skill: "Mixed", target: "Unit language", category: "assessment", mode: "assessment", tier: "core", group: "quiz",
        attempts: 2,
        blueprint: { grammar: 5, vocabulary: 3, functional: 3, error: 2, applied: 2 },
        catLabels: { grammar: "Grammar", vocabulary: "Vocabulary", functional: "Functional Language", error: "Error Recognition", applied: "Contextualized Application" },
        bank: [
          { id: "G01", cat: "grammar", lo: "LO1", q: "Which sentence is correct?", options: ["I is a manager.", "I am a manager.", "I are a manager.", "I be a manager."], a: 1, fb: "With I, use am." },
          { id: "G02", cat: "grammar", lo: "LO2", q: "Complete: Maya is ___ HR manager.", options: ["a", "an", "are", "am"], a: 1, fb: "HR starts with a vowel sound (/eɪtʃ/): an." },
          { id: "G03", cat: "grammar", lo: "LO2", q: "Complete: This is Daniel. ___ department is Marketing.", options: ["Her", "My", "His", "Their"], a: 2, fb: "His refers to Daniel." },
          { id: "G04", cat: "grammar", lo: "LO3", q: "Choose the correct question.", options: ["Where you are from?", "Where is you from?", "Where are you from?", "Where am you from?"], a: 2, fb: "In questions, be goes before the subject." },
          { id: "G05", cat: "grammar", lo: "LO2", q: "Complete: Lucía and Ana ___ coworkers.", options: ["is", "am", "are", "be"], a: 2, fb: "Lucía and Ana = they → are." },
          { id: "G06", cat: "grammar", lo: "LO2", q: "Complete: He's ___ intern.", options: ["a", "an", "the", "–"], a: 1, fb: "Intern starts with a vowel sound: an." },
          { id: "G07", cat: "grammar", lo: "LO3", q: "Complete: ___ you new here?", options: ["Is", "Am", "Are", "Be"], a: 2, fb: "You → are. Be goes first in questions." },
          { id: "G08", cat: "grammar", lo: "LO2", q: "Complete: She ___ in Sales. She's in Finance.", options: ["isn't", "aren't", "not", "am not"], a: 0, fb: "She → is not (isn't)." },
          { id: "G09", cat: "grammar", lo: "LO1", q: "Complete: Hi! I'm Sam. ___ name is Sam Ortiz.", options: ["His", "My", "Your", "Her"], a: 1, fb: "I → my." },
          { id: "G10", cat: "grammar", lo: "LO1", q: "Complete: I'm ___ university student.", options: ["an", "–", "a", "the"], a: 2, fb: "University starts with /juː/, a consonant sound: a." },
          { id: "V01", cat: "vocabulary", lo: "LO3", q: "A person who checks a company's money is an ___.", options: ["intern", "engineer", "accountant", "coordinator"], a: 2, fb: "An accountant checks a company's money." },
          { id: "V02", cat: "vocabulary", lo: "LO3", q: "A person who leads a team is a ___.", options: ["manager", "intern", "analyst", "representative"], a: 0, fb: "A manager leads a team." },
          { id: "V03", cat: "vocabulary", lo: "LO3", q: "A person who sells products is a ___.", options: ["coordinator", "sales representative", "accountant", "analyst"], a: 1, fb: "A sales representative sells products." },
          { id: "V04", cat: "vocabulary", lo: "LO3", q: "The team that hires and helps employees is ___.", options: ["Marketing", "Sales", "Human Resources", "Finance"], a: 2, fb: "Human Resources (HR) hires and helps employees." },
          { id: "V05", cat: "vocabulary", lo: "LO3", q: "A person who works and learns in a company for a short time is an ___.", options: ["intern", "accountant", "analyst", "engineer"], a: 0, fb: "An intern works and learns for a short time." },
          { id: "V06", cat: "vocabulary", lo: "LO3", q: "Sam organizes the work and the shipments. He's in ___.", options: ["Marketing", "Operations", "Sales", "Finance"], a: 1, fb: "Operations organizes the work and the shipments." },
          { id: "F01", cat: "functional", lo: "LO1", q: "Someone says: “Nice to meet you.” Choose the best reply.", options: ["Yes, I am.", "Nice to meet you, too.", "I'm in Finance.", "It's Monday."], a: 1, fb: "Answer with the same courtesy: Nice to meet you, too." },
          { id: "F02", cat: "functional", lo: "LO2", q: "Which sentence introduces another person?", options: ["I'm Sam.", "Where are you from?", "This is my coworker, Ana.", "I'm from Colombia."], a: 2, fb: "This is… introduces another person." },
          { id: "F03", cat: "functional", lo: "LO1", q: "It's 8:00 a.m. You arrive at the office. What do you say?", options: ["Good night!", "Good morning!", "See you later!", "Nice to meet you, too."], a: 1, fb: "In the morning: Good morning!" },
          { id: "F04", cat: "functional", lo: "LO1", q: "Maya says: “Welcome to the team!” Choose the best reply.", options: ["You're welcome.", "Yes, I am.", "Thank you!", "I'm a manager."], a: 2, fb: "Answer a welcome with Thank you!" },
          { id: "F05", cat: "functional", lo: "LO3", q: "You want to know a coworker's job. What do you ask?", options: ["Where are you from?", "What do you do?", "How are you?", "What's your name?"], a: 1, fb: "What do you do? asks about someone's job." },
          { id: "F06", cat: "functional", lo: "LO1", q: "You leave the office at 5:00 p.m. Choose the best expression.", options: ["Nice to meet you.", "Good morning!", "Welcome to the team!", "See you later!"], a: 3, fb: "See you later! is a polite goodbye." },
          { id: "E01", cat: "error", lo: "LO2", q: "“Sam is a operations coordinator.” Which word is wrong?", options: ["Sam", "is", "a", "coordinator"], a: 2, fb: "Operations starts with a vowel sound: an operations coordinator." },
          { id: "E02", cat: "error", lo: "LO2", q: "“Daniel is from Canada. Her job is in Marketing.” Which word is wrong?", options: ["is", "from", "Her", "job"], a: 2, fb: "Daniel = he → His job." },
          { id: "E03", cat: "error", lo: "LO1", q: "“I are the new intern.” Which word is wrong?", options: ["I", "are", "the", "intern"], a: 1, fb: "With I, use am: I am the new intern." },
          { id: "E04", cat: "error", lo: "LO3", q: "“Where you are from?” Choose the correct version.", options: ["Where you from?", "Where are you from?", "Where is you from?", "Where from you are?"], a: 1, fb: "Question order: Where + are + you + from?" },
          { id: "C01", cat: "applied", lo: "LO2", q: "Read the card: Carlos Ruiz · engineer · from Bogotá. Choose the correct introduction.", options: ["This is Carlos. He's an engineer. He's from Bogotá.", "This is Carlos. She's a engineer. She's from Bogotá.", "I'm Carlos. He's an engineer. He's from Bogotá.", "This is Carlos. He's engineer. He from Bogotá."], a: 0, fb: "This is + name; he's + an + engineer; he's from + city." },
          { id: "C02", cat: "applied", lo: "LO3", q: "A new coworker writes: “Hi! I'm Paula. I'm in Customer Service.” Choose the best reply.", options: ["Yes, I am.", "Hi, Paula! Nice to meet you. I'm in Operations.", "She's in Customer Service.", "Good night, Paula."], a: 1, fb: "Greet, use courtesy and give your information." },
          { id: "C03", cat: "applied", lo: "LO5", q: "Your manager asks you to introduce yourself in the team chat. Choose the best message.", options: ["Hi everyone! His name is Luis. He's an intern.", "Hi! I is Luis. I'm a intern in Sales.", "Hi everyone! My name is Luis. I'm an intern in Sales. I'm from Cali.", "Goodbye everyone! My name Luis."], a: 2, fb: "Greeting + my name is + I'm an intern + I'm from." },
          { id: "C04", cat: "applied", lo: "LO4", q: "Read the message: “Hello! I'm Mark. I'm from London, but I live in Bogotá.” Where does Mark live?", options: ["London", "Bogotá", "Cartagena", "Toronto"], a: 1, fb: "“…but I live in Bogotá.”" }
        ] },
      { id: "A02", type: "selfassess", title: "Self-assessment", titleEs: "¿Qué puedes hacer ahora? Tu percepción se compara con tus evidencias.", minutes: 2,
        lo: ["LO1", "LO2", "LO3", "LO4", "LO5"], skill: "Self-assessment", target: "Can-do statements", category: "learning", mode: "learning", tier: "core", group: null }
    ] }
  ],

  projectConnection: {
    title: "From Learning to Doing · Your Professional Introduction",
    text: "The language you learned in this unit will help you introduce yourself in professional situations and prepare your integrated project.",
    example: { name: "Valentina Gómez", headline: "Business Administration Student", city: "Cartagena, Colombia", about: "I'm a Business Administration student. I'm interested in logistics and international business. I'm happy to work with new people." },
    frames: ["My name is", "I'm a / an", "I'm from", "I'm interested in"],
    note: "This is a preparation activity. Your final integrated project will be developed with your teacher."
  }
};
