/* TweetaX · Motor de evaluación del MODO DEMO (sin IA, gratis).
   - Detecta los puntos de la misión
   - Revisa errores frecuentes de nivel A1–A2
   - Calcula puntajes por criterio y una nota sugerida (escala 0.0–5.0)
   - Incluye el bot guionado de Sam (unidad 1)
   En MODO IA, Claude hace este mismo trabajo con el mismo formato de salida. */
(function () {
  const STOP = new Set("a an the from in fine good ok okay happy new very so glad here not working responsible student interested sorry great excited also at on studying intern engineer accountant manager coordinator analyst assistant years well tired busy ready looking going doing single married colombian sure really just still the from your".split(" "));
  const JOBS = "engineer|accountant|intern|assistant|analyst|manager|coordinator|student|teacher|lawyer|doctor|nurse|administrator|economist|designer|developer|secretary|receptionist|salesperson|programmer|architect|psychologist|cashier";
  const DEPTS = [["human resources", "Human Resources"], ["hr", "Human Resources"], ["marketing", "Marketing"], ["sales", "Sales"], ["finance", "Finance"], ["operations", "Operations"], ["customer service", "Customer Service"], ["information technology", "IT"], ["it department", "IT"], ["logistics", "Logistics"], ["accounting", "Accounting"]];
  const VOCAB = ["manager", "coordinator", "analyst", "accountant", "representative", "assistant", "intern", "engineer", "department", "marketing", "sales", "finance", "operations", "human resources", "customer service", "team", "office", "company", "job", "coworker", "colleague", "meeting", "client", "nice to meet you", "pleasure", "welcome", "student", "business", "logistics"];
  const ES = new Set("hola soy trabajo gracias estoy buenos buenas días dias mucho gusto nombre donde dónde qué que el la los las es mi por favor bien también tambien soy estudio vivo me llamo y pero muy".split(" "));

  const cap = s => s ? s.charAt(0).toUpperCase() + s.slice(1) : s;
  const words = t => (t.match(/[A-Za-zÀ-ÿ']+/g) || []);

  function isSpanish(t) {
    const w = words(t.toLowerCase()); if (w.length < 2) return false;
    const n = w.filter(x => ES.has(x)).length; return n / w.length > 0.34;
  }
  function findName(t) {
    let m = t.match(/\b(?:my name is|my name's|call me)\s+([A-Za-zÀ-ÿ]+)/i);
    if (m && !STOP.has(m[1].toLowerCase())) return cap(m[1]);
    m = t.match(/\b(?:i'm|i am|im|this is)\s+([A-Za-zÀ-ÿ]+)/i);
    if (m && !STOP.has(m[1].toLowerCase()) && !new RegExp("^(" + JOBS + ")$", "i").test(m[1])) return cap(m[1]);
    return null;
  }
  function findDept(t) { const l = t.toLowerCase(); for (const [re, name] of DEPTS) if (new RegExp("\\b" + re + "\\b").test(l)) return name; return null; }
  function findCity(t) {
    const m = t.match(/\b(?:from|live in|living in)\s+([A-Za-zÀ-ÿ]+(?:\s[A-Z][a-zà-ÿ]+)?)/i);
    if (!m) return null; const c = m[1]; if (STOP.has(c.toLowerCase().split(" ")[0])) return null; return cap(c);
  }
  const RX = {
    greet: /\b(hi|hello|hey|good (morning|afternoon|evening)|hi there|greetings)\b/i,
    job: new RegExp("\\b(i work|i'm working|i am working|i'm (a|an|the) |i am (a|an|the) |i'm in |i am in |i study|i'm studying|i am studying|my job|department|" + JOBS + "|marketing|sales|finance|operations|human resources|business administration|university)\\b", "i"),
    from: /\b(i'm from|i am from|im from|i come from|i live in|i'm living in|i am living in|my city|my hometown)\b/i,
    like: /\b(i like|i love|i enjoy|my hobby|my hobbies|i'm interested|i am interested|in my free time|i play|my favorite|my favourite|i'm a fan|i am a fan|i really like)\b/i,
    close: /\b(bye|goodbye|see you|see ya|talk (to you )?(later|soon)|have a (nice|good|great) (day|one|afternoon|weekend)|take care|thank(s| you)|nice (talking|chatting) (to|with) you|nice to meet you|pleasure)\b/i,
    leave: /\b(bye|goodbye|see you|see ya|talk (to you )?(later|soon)|have a (nice|good|great) (day|one|afternoon|weekend)|take care)\b/i
  };
  function questions(t) {
    const parts = t.split(/(?<=[?.!])\s+|\n/).map(s => s.trim()).filter(Boolean);
    return parts.filter(s => /\?\s*$/.test(s) || /^(what|where|which|who|when|how|why|do|does|are|is|can|could|would)\b/i.test(s)).length;
  }

  /* Errores frecuentes A1–A2 */
  const RULES = [
    { re: /(^|[^A-Za-z'])i(?=[ ,'.!?]|$)(?!\.e)/g, fix: m => m.replace(/i$/, "I").replace(/i(?=$)/, "I"), why: "Always write <i>I</i> with a capital letter." , custom: "capI" },
    { re: /\bI is\b/gi, fix: () => "I am", why: "With <i>I</i>, use <i>am</i>." },
    { re: /\bI are\b/gi, fix: () => "I am", why: "With <i>I</i>, use <i>am</i>." },
    { re: /\b(he|she|it) are\b/gi, fix: (m, a) => a + " is", why: "With <i>he / she / it</i>, use <i>is</i>." },
    { re: /\b(he|she|it) am\b/gi, fix: (m, a) => a + " is", why: "With <i>he / she / it</i>, use <i>is</i>." },
    { re: /\b(you|we|they) (is|am)\b/gi, fix: (m, a) => a + " are", why: "With <i>you / we / they</i>, use <i>are</i>." },
    { re: /\bpeople is\b/gi, fix: () => "people are", why: "<i>People</i> is plural: use <i>are</i>." },
    { re: new RegExp("\\b(I am|I'm|he is|she is|he's|she's|you are|you're)\\s+(" + JOBS + ")\\b", "gi"), fix: (m, a, j) => a + " " + (/^[aeiou]/i.test(j) ? "an " : "a ") + j, why: "Use <i>a / an</i> before a job: <i>I'm an engineer.</i>" },
    { re: /\ba (accountant|engineer|intern|assistant|analyst|administrator|economist|HR|IT|operations|office|excellent|amazing|interesting|English)\b/gi, fix: (m, w) => "an " + w, why: "Use <i>an</i> before a vowel sound." },
    { re: /\ban (manager|coordinator|sales|student|marketing|designer|developer|teacher|lawyer|doctor|new|good|big|small|great)\b/gi, fix: (m, w) => "a " + w, why: "Use <i>a</i> before a consonant sound." },
    { re: /\bmy name (?!is\b|was\b)([A-Za-zÀ-ÿ]+)/gi, fix: (m, n) => "my name is " + n, why: "Don't forget the verb: <i>My name <b>is</b>…</i>" },
    { re: /\bI have (\d+|[a-z]+-?[a-z]*) years( old)?\b/gi, fix: (m, n) => "I am " + n + " years old", why: "For age, English uses <i>be</i>: <i>I am 20 years old.</i>" },
    { re: /\bI from\b/gi, fix: () => "I'm from", why: "Don't forget the verb: <i>I <b>am</b> from…</i>" },
    { re: new RegExp("\\bI (" + JOBS + ")\\b", "gi"), fix: (m, j) => "I'm " + (/^[aeiou]/i.test(j) ? "an " : "a ") + j, why: "Don't forget <i>am</i> and <i>a / an</i>." },
    { re: /\bwhere you are from\b/gi, fix: () => "where are you from", why: "In questions, the verb goes before the subject." },
    { re: /\bwhat you do\b(?!\s+(in|on|at|for|with|on))/gi, fix: () => "what do you do", why: "Questions with <i>do</i>: <i>What <b>do</b> you do?</i>" },
    { re: /\b(he|she) (work|live|like|speak|study)\b/gi, fix: (m, a, v) => a + " " + v + "s", why: "With <i>he / she</i>, add <i>-s</i> to the verb." },
    { re: /\bI working\b/gi, fix: () => "I'm working", why: "Use <i>I'm working</i> or <i>I work</i>." },
    { re: /\bnice to meet you to\b/gi, fix: () => "nice to meet you too", why: "<i>Too</i> means <i>también</i>." },
    { re: /\bI study in (the )?university\b/gi, fix: () => "I study at university", why: "We say <i>at university</i>." },
    { re: /\bmi\b/g, fix: () => "my", why: "<i>Mi</i> is Spanish. In English: <i>my</i>." }
  ];
  function grammarCheck(text, opts = {}) {
    const out = []; const seen = new Set();
    const sentences = text.split(/(?<=[.!?])\s+|\n+/).filter(s => s.trim());
    sentences.forEach(sent => {
      RULES.forEach(r => {
        if (r.custom === "capI") {
          if (/(^|[\s,])i(?=[\s,'.!?]|$)/.test(sent) && !seen.has("capI")) {
            seen.add("capI"); out.push({ original: sent.trim(), better: sent.replace(/(^|[\s,])i(?=[\s,'.!?]|$)/g, "$1I").trim(), why: r.why });
          }
          return;
        }
        r.re.lastIndex = 0;
        if (r.re.test(sent)) {
          r.re.lastIndex = 0;
          const better = sent.replace(r.re, r.fix);
          const key = r.why + "|" + sent;
          if (!seen.has(key) && better !== sent) { seen.add(key); out.push({ original: sent.trim(), better: better.trim(), why: r.why }); }
        }
      });
      if (opts.capitals && /^[a-z]/.test(sent.trim()) && !seen.has("cap")) {
        seen.add("cap"); out.push({ original: sent.trim(), better: cap(sent.trim()), why: "Start each sentence with a capital letter." });
      }
    });
    return out.slice(0, 6);
  }
  function vocabUsed(text) { const l = text.toLowerCase(); return VOCAB.filter(v => l.includes(v)); }
  const clamp = (x, a = 1, b = 5) => Math.max(a, Math.min(b, x));
  const r1 = x => Math.round(x * 10) / 10;

  /* Master Assessment Rubric: dimensiones comunes, pesos por tipo de tarea */
  const DIMS = {
    task: "Task Achievement", grammar: "Grammatical Accuracy", lexical: "Lexical Resource", coherence: "Coherence & Organization",
    interaction: "Interaction", register: "Register & Appropriacy", mechanics: "Written Mechanics", pronunciation: "Pronunciation & Intelligibility", fluency: "Oral Fluency"
  };
  const RUBRICS = {
    sim:      { task: 35, grammar: 25, lexical: 20, coherence: 5, interaction: 10, register: 5 },
    writing:  { task: 30, grammar: 25, lexical: 20, coherence: 15, register: 5, mechanics: 5 },
    speaking: { task: 30, grammar: 20, lexical: 20, coherence: 10, register: 5, pronunciation: 10, fluency: 5 }
  };
  const SCALE = { 5: "Excellent", 4: "Proficient", 3: "Developing", 2: "Emerging", 1: "Beginning", 0: "No Evidence" };
  /* Nota = suma ponderada de dimensiones evaluadas (0–5). Las dimensiones sin evidencia (null) no se inventan: se reparte su peso. */
  function weighted(scores, rubric) {
    let w = 0, s = 0;
    Object.entries(RUBRICS[rubric]).forEach(([k, p]) => { if (scores[k] != null) { w += p; s += p * scores[k]; } });
    return w ? r1(s / w) : 0;
  }

  /* Evaluación de la simulación */
  const CO_RX = /\bthis is (my coworker,? |my colleague,? )?daniel\b|\bdaniel\b[^.?!]*\b(he's|he is)\b|\b(he's|he is)\b[^.?!]*\b(marketing|analyst|canada|toronto)\b/i;
  function evalChat(studentMsgs, missionDef, opts = {}) {
    const all = studentMsgs.join("\n");
    if (!words(all).length) return empty("sim", missionDef);
    const qs = studentMsgs.reduce((n, m) => n + questions(m), 0);
    const last = studentMsgs.slice(-2).join(" ");
    const mission = {
      greet: RX.greet.test(studentMsgs.slice(0, 2).join(" ")) || RX.greet.test(all),
      name: !!findName(all), job: RX.job.test(all), from: RX.from.test(all) || !!findCity(all),
      ask2: qs >= 2, coworker: CO_RX.test(all), close: RX.close.test(last)
    };
    const hits = missionDef.filter(m => mission[m.id]).length;
    const corrections = grammarCheck(all);
    const vocab = vocabUsed(all);
    const polite = ["please", "thank", "nice to meet", "pleasure", "welcome", "see you"].filter(p => all.toLowerCase().includes(p)).length;
    const avgLen = words(all).length / Math.max(1, studentMsgs.length);
    const spanish = studentMsgs.filter(isSpanish).length;
    const scores = {
      task: r1(clamp(1 + 4 * hits / missionDef.length)),
      grammar: r1(clamp(5 - corrections.length * 0.8)),
      lexical: r1(clamp(2 + vocab.length * 0.6)),
      coherence: r1(clamp(5 - (avgLen < 3 ? 1.5 : 0) - (avgLen > 40 ? 1 : 0) - spanish * 1.2)),
      interaction: r1(clamp(1.5 + qs * 0.9 + (studentMsgs.length >= 4 ? 0.8 : 0) - spanish * 0.5)),
      register: r1(clamp(2.5 + polite * 0.8))
    };
    const strengths = [];
    if (mission.greet && mission.close) strengths.push("You opened and closed the conversation politely.");
    if (mission.coworker) strengths.push("You introduced another coworker with <i>This is… / He's…</i>.");
    if (qs >= 2) strengths.push(`You asked ${qs} questions and kept the conversation going.`);
    if (vocab.length >= 3) strengths.push("Good work vocabulary: " + vocab.slice(0, 5).map(v => "<i>" + v + "</i>").join(", ") + ".");
    if (!corrections.length) strengths.push("No grammar mistakes found.");
    const missing = missionDef.filter(m => !mission[m.id]).map(m => m.label.toLowerCase());
    const tip = missing.length ? "Practice: " + missing.join(", ") + "." : (corrections.length ? "Mission complete. Now review the corrections above." : "Add one more detail to each message next time.");
    return { mission, scores, rubric: "sim", grade: weighted(scores, "sim"), corrections: corrections.slice(0, 3), strengths: strengths.slice(0, 2), tip, engine: "demo", supported: !!opts.supported };
  }
  function empty(rubric, list) {
    const scores = {}; Object.keys(RUBRICS[rubric]).forEach(k => scores[k] = 0);
    const mission = {}; list.forEach(m => mission[m.id] = false);
    return { mission, scores, rubric, grade: 0, corrections: [], strengths: [], tip: "No evaluable answer yet.", engine: "demo" };
  }

  /* Evaluación de writing / speaking (y de checklists con expresiones propias) */
  function evalText(text, checklist, opts = {}) {
    const rubric = opts.rubric || "writing";
    if (!words(text).length) return empty(rubric, checklist);
    const builtin = {
      greet: RX.greet.test(text), name: !!findName(text), job: RX.job.test(text),
      from: RX.from.test(text) || !!findCity(text), like: RX.like.test(text), close: RX.close.test(text) || /\bsee you\b/i.test(text)
    };
    const mission = {};
    checklist.forEach(c => { mission[c.id] = c.re ? new RegExp(c.re, "i").test(text) : !!builtin[c.id]; });
    const hits = checklist.filter(c => mission[c.id]).length;
    const corrections = grammarCheck(text, { capitals: !opts.spoken });
    const vocab = vocabUsed(text);
    const wc = words(text).length;
    const sentences = text.split(/[.!?]+/).filter(s => s.trim()).length;
    let length = 5;
    if (opts.minWords && wc < opts.minWords) length -= Math.min(2.5, (opts.minWords - wc) / 6);
    if (opts.maxWords && wc > opts.maxWords + 15) length -= 0.7;
    const sp = isSpanish(text) ? 2.5 : 0;
    const polite = ["happy", "thank", "nice", "see you", "glad", "pleasure", "welcome"].filter(p => text.toLowerCase().includes(p)).length;
    const scores = {
      task: r1(clamp(1 + 4 * hits / checklist.length - sp)),
      grammar: r1(clamp(5 - corrections.filter(c => !/capital|punctuation/i.test(c.why)).length * 0.8)),
      lexical: r1(clamp(2.2 + vocab.length * 0.6 - sp)),
      coherence: r1(clamp(Math.min(length, 2 + sentences * 0.6) - sp)),
      register: r1(clamp(2.8 + polite * 0.8))
    };
    if (rubric === "writing") {
      const mech = corrections.filter(c => /capital/i.test(c.why)).length + (/[.!?]\s*$/.test(text.trim()) ? 0 : 1);
      scores.mechanics = r1(clamp(5 - mech * 1));
    }
    if (rubric === "speaking") {
      const wpm = opts.wpm || 0;
      scores.fluency = wpm ? (wpm >= 90 ? 5 : wpm >= 70 ? 4 : wpm >= 50 ? 3 : wpm >= 30 ? 2 : 1) : null;
      scores.pronunciation = null; // requiere evaluación de habla (Azure u otra); la transcripción no basta
    }
    const strengths = [];
    if (hits === checklist.length) strengths.push("You included all the parts of the task.");
    if (vocab.length >= 2) strengths.push("Good vocabulary: " + vocab.slice(0, 5).map(v => "<i>" + v + "</i>").join(", ") + ".");
    if (!corrections.length && wc > 10) strengths.push("No grammar mistakes found.");
    if (opts.wpm && opts.wpm >= 70) strengths.push(`Good fluency: about ${opts.wpm} words per minute.`);
    const missing = checklist.filter(c => !mission[c.id]).map(c => c.label.toLowerCase());
    let tip = missing.length ? "Add: " + missing.join(", ") + "." : "Great structure! Now connect ideas with <i>and</i> and <i>but</i>.";
    return { mission, scores, rubric, grade: weighted(scores, rubric), corrections: corrections.slice(0, 3), strengths: strengths.slice(0, 2), tip, words: wc, engine: "demo" };
  }

  /* Bot guionado: Sam Ortiz (Operations) · E01 U01 · inglés A1/A1+ */
  function SamBot() {
    const st = { name: null, job: false, from: false, qCount: 0, invited: false, coworkerAsked: false, coworker: false, ended: false, turns: 0, greeted: false, stuck: 0 };
    const ANSWERS = [
      [/what do you do|what('s| is) your (job|position|role|work)|which department|what department|where do you work|do you work in/i, "I'm the operations coordinator. I'm in Operations."],
      [/where are you from|are you from|where you are from/i, "I'm from Barranquilla. I live in Cartagena now."],
      [/where do you live/i, "I live in Cartagena."],
      [/how are you|how's it going/i, "I'm fine, thanks!"],
      [/do you like|like your job/i, "Yes, I like my job!"],
      [/your desk|your office|where is (the|my) desk/i, "My desk is next to your desk. "],
      [/your name|who are you/i, "I'm Sam, Sam Ortiz."],
      [/coffee|lunch/i, "Lunch is at 12:30. The coffee is good here! "],
      [/meeting/i, "The team meeting is on Friday at nine."],
      [/maya|manager|boss/i, "Maya is the HR manager. She's nice!"]
    ];
    const HINTS = { name: "Tip: try “I'm …” or “My name is …”.", job: "Tip: try “I'm a / an …” or “I'm in …”.", from: "Tip: try “I'm from …”.", ask: "Tip: try “What do you do?” or “Where are you from?”.", coworker: "Tip: try “This is … He's a / an …”." };
    function nextAsk(out, qn) {
      if (!st.name) out.push("What's your name?");
      else if (!st.job) out.push("What do you do? Which department are you in?");
      else if (!st.from) out.push("Where are you from?");
      else if (st.qCount < 2 && !st.invited) { st.invited = true; out.push("Do you have any questions for me?"); }
      else if (!st.coworker && !st.coworkerAsked) { st.coworkerAsked = true; out.push("Oh, there's a new person in Marketing. Who is he? "); }
      else if (!st.coworker && st.coworkerAsked && !qn) out.push("Look at the card. Who is the new person in Marketing?");
      else if (!qn) out.push("Well, I have a meeting soon. ");
    }
    return {
      state: st,
      reply(msg) {
        st.turns++;
        if (isSpanish(msg)) return "Here we practice English. Can you say it in English, please?";
        const out = [];
        const name = findName(msg), city = findCity(msg), dept = findDept(msg);
        const greet = RX.greet.test(msg), job = RX.job.test(msg) && !CO_RX.test(msg), from = (RX.from.test(msg) || !!city) && !/he('s| is) from/i.test(msg);
        if (CO_RX.test(msg) && !st.coworker) {
          st.coworker = true;
          out.push("Oh, Daniel! Nice. He's from Canada, right? Welcome, Daniel! ");
        }
        if (greet && !st.greeted) { st.greeted = true; out.push(name ? `Hi, ${name}! Nice to meet you.` : "Hi! "); if (name) st.name = name; }
        else if (name && !st.name && !CO_RX.test(msg)) { st.name = name; out.push(`Nice to meet you, ${name}!`); }
        if (job && !st.job) { st.job = true; out.push(/operations/i.test(dept || "") ? "Operations? Me too! " : dept ? `${dept}? Great!` : /stud(y|ent)|university/i.test(msg) ? "A student! Great." : "Cool!"); }
        if (from && !st.from) { st.from = true; out.push(/barranquilla/i.test(msg) ? "Barranquilla? Me too! " : city ? `${city}? Nice!` : "Nice!"); }
        let answered = 0;
        ANSWERS.forEach(([re, ans]) => { if (answered < 2 && re.test(msg)) { out.push(ans); answered++; } });
        const qn = questions(msg);
        st.qCount += Math.max(qn, answered);
        if (!answered && qn) out.push("Hmm, I don't know. ");
        if (RX.leave.test(msg) && st.turns >= 2) { st.ended = true; out.push("See you later! Welcome to Solara! "); return out.join(" "); }
        if (!out.length) {
          st.stuck++;
          out.push("Sorry, I don't understand. ");
          const need = !st.name ? "name" : !st.job ? "job" : !st.from ? "from" : st.qCount < 2 ? "ask" : !st.coworker ? "coworker" : null;
          if (need && st.stuck >= 1) out.push(HINTS[need]);
        }
        nextAsk(out, qn);
        return out.slice(0, 4).join(" ");
      }
    };
  }


  /* ───────── Escritura: ortografía, mayúsculas y puntuación (reglas, sin IA) ───────── */
  const WL = new Set(("a about above after again all also always am an and any are aren't as ask at away back bad be because been before best better big bit book both boss but by call can can't car card change check city class close coffee come company computer country day desk do does doesn't don't down each early easy email end english enjoy enough even evening every everyone everything excuse fast favorite feel few find fine finance first five floor food for four friday friend friends from front full fun get give go good goodbye great group guess guy had hard has have he he's hello help her here hers hi him his home hope hour house how hr i i'm if in information into is isn't it it's job just keep know last late later learn let like little live lives living long look lot love lunch make man many manager marketing maybe me meet meeting message minute monday money more morning most much must my name need never new next nice night no not now number of office often oh ok okay old on one only operations or other our out over part people person phone place please plan polite pretty problem product question quick quite read ready really right room sales same say see she she's should show small so some someone something sometimes soon sorry speak start still student study such sure take talk team tell than thank thanks that that's the their them then there they they're thing think this three thursday time to today together too town try tuesday two under until up us use very want was wasn't way we we're wednesday welcome well were what what's when where which who why will with without work working would write yes you you're your yourself accountant analyst assistant coordinator customer department departments engineer intern representative service technology human resources logistics shipping shipments products colleague coworker coworkers introduce introduced introduction professional business administration university degree career interested interesting nationality married single years old age birthday address lunchtime breakfast dinner weekend schedule agenda report presentation project client clients customers supplier sell sells selling buy buys organize organizes leads lead checks checked helps hires promotes promote studies studying student students teacher doctor nurse lawyer designer developer manager managers third second fifth sixth seventh eighth ninth tenth voice note notes chat channel post posted reply replied happy glad excited proud tired busy free available ready late early east west north south colombia colombian canada canadian toronto bogota medellin cartagena barranquilla sincelejo cali english spanish french german italian portuguese greetings regards sincerely dear best thanks cheers bye later soon tomorrow yesterday tonight morning afternoon evening wonderful amazing awesome cool super sweet lovely kind friendly helpful great fantastic perfect important easy difficult simple expensive cheap fast slow high low long short wide narrow open closed").split(/\s+/).filter(Boolean));
  const NAMES = new Set("sam maya daniel lucia lucía ana alex carlos paula valentina andres camila laura sebastian mateo isabella santiago".split(" "));
  function lev(a, b) {
    const m = a.length, n = b.length; if (Math.abs(m - n) > 2) return 9;
    const d = Array.from({ length: m + 1 }, (_, i) => [i, ...Array(n).fill(0)]); for (let j = 1; j <= n; j++) d[0][j] = j;
    for (let i = 1; i <= m; i++) for (let j = 1; j <= n; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    return d[m][n];
  }
  function closest(w, pool) {
    let best = null, bd = 9; const max = w.length <= 4 ? 1 : 2;
    for (const x of pool) { if (Math.abs(x.length - w.length) > max) continue; const d = lev(w, x); if (d <= max && d < bd) { bd = d; best = x; } }
    return best;
  }
  /* Solo avisa cuando la palabra no existe pero se parece mucho a una que sí: así casi no hay falsos positivos. */
  function spellCheck(text, extra) {
    const pool = extra ? [...WL, ...extra.map(x => x.toLowerCase())] : [...WL];
    const out = []; const seen = new Set();
    (text.match(/[A-Za-zÀ-ÿ']+/g) || []).forEach((t, i, all) => {
      const w = t.toLowerCase().replace(/^'+|'+$/g, ""); if (w.length < 3 || WL.has(w) || NAMES.has(w) || seen.has(w) || /[À-ÿ]/.test(w)) return;
      if (extra && extra.map(x => x.toLowerCase()).includes(w)) return;
      const cap = /^[A-Z]/.test(t) && i > 0; /* palabra con mayúscula a mitad de frase: puede ser un nombre; solo se compara con departamentos y lugares */
      const s = closest(w, cap ? DEPT_CAP.filter(x => x.length >= 5) : pool); if (s) { seen.add(w); out.push({ word: t, suggestion: s }); }
    });
    return out.slice(0, 4);
  }
  const DEPT_CAP = ["sales", "marketing", "finance", "operations", "toronto", "canada", "colombia", "cartagena", "medellín", "medellin", "barranquilla", "bogotá", "bogota", "english", "spanish", "monday", "tuesday", "wednesday", "thursday", "friday"];
  /* Pistas de mecánica para una frase escrita (mayúsculas, punto final, I, nombres propios) */
  function mechanics(raw, opts = {}) {
    const t = (raw || "").trim(); const hints = []; if (!t) return hints;
    if (/^[a-zà-ÿ]/.test(t)) hints.push("Start the sentence with a capital letter.");
    if (opts.sentence !== false && !/[.!?]$/.test(t)) hints.push("End the sentence with a period (.) or a question mark (?).");
    if (/(^|\s)i(\s|'|,|\.|$)/.test(t)) hints.push("Write the pronoun I with a capital letter.");
    const lowers = DEPT_CAP.filter(w => new RegExp("(^|[^a-zà-ÿ])" + w + "([^a-zà-ÿ]|$)").test(t));
    if (lowers.length) hints.push("Use a capital letter for names of departments, places, languages and days: " + lowers.slice(0, 2).map(w => w[0].toUpperCase() + w.slice(1)).join(", ") + ".");
    return hints;
  }

  /* ───────── Revisión de mensajes antes de enviarlos al bot ───────── */
  const BAD_EN = /\b(f+u+c+k+\w*|f[\*@#]ck\w*|sh[i1]t\w*|bullsh[i1]t|b[i1]tch\w*|assh[o0]le\w*|dick\w*|cunt\w*|bastard\w*|slut\w*|wh[o0]re\w*|pussy|motherfuck\w*|wtf)\b/i;
  const BAD_ES = /\b(puta\w*|puto\w*|mierda\w*|joder|jodido\w*|co[ñn]o|carajo|gonorrea\w*|hijueputa\w*|hijo de puta|malparid\w*|pendej\w*|culero|verga|cabr[oó]n)\b/i;
  function screen(text) {
    const t = (text || "").trim();
    if (BAD_EN.test(t) || BAD_ES.test(t)) return { type: "profanity", reply: "Hmm, we don't use that kind of language at work. Let's keep it professional, please. You can say: “Nice to meet you!” or “Where are you from?”", tip: "Professional English: avoid strong words at work." };
    const ws = (t.match(/[A-Za-zÀ-ÿ]+/g) || []);
    const letters = (t.match(/[A-Za-zÀ-ÿ]/g) || []).length;
    const noVowel = (ws.length && ws.every(w => w.length >= 4 && !/[aeiouyáéíóú]/i.test(w))) || ws.some(w => w.length >= 5 && /[^aeiouyáéíóú]{5,}/i.test(w) && !WL.has(w.toLowerCase()));
    if (!ws.length || letters / Math.max(1, t.length) < 0.4 || /(.)\1{3,}/.test(t) || noVowel) return { type: "gibberish", reply: "Sorry, I didn't understand that. Can you write it again in English?" };
    return { type: "ok" };
  }

  window.Evaluator = { evalChat, evalText, grammarCheck, isSpanish, findName, SamBot, DIMS, RUBRICS, SCALE, weighted, spellCheck, mechanics, screen, closest, lev };
})();
