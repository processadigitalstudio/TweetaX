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

  function score({ missionHits, missionTotal, errors, vocab, polite, clarity }) {
    const task = clamp(1 + 4 * missionHits / missionTotal);
    const grammar = clamp(5 - errors * 0.8);
    const vocabulary = clamp(2 + vocab * 0.6);
    const register = clamp(2.5 + polite * 0.8);
    const scores = { task: r1(task), grammar: r1(grammar), vocabulary: r1(vocabulary), register: r1(register), clarity: r1(clamp(clarity)) };
    const grade = r1(task * 0.4 + grammar * 0.2 + vocabulary * 0.15 + register * 0.1 + scores.clarity * 0.15);
    return { scores, grade };
  }

  /* Evaluación de la simulación */
  function evalChat(studentMsgs, missionDef) {
    const all = studentMsgs.join("\n");
    const qs = studentMsgs.reduce((n, m) => n + questions(m), 0);
    const last = studentMsgs.slice(-2).join(" ");
    const mission = {
      greet: RX.greet.test(studentMsgs.slice(0, 2).join(" ")) || RX.greet.test(all),
      name: !!findName(all),
      job: RX.job.test(all),
      from: RX.from.test(all) || !!findCity(all),
      ask2: qs >= 2,
      close: RX.close.test(last)
    };
    const hits = missionDef.filter(m => mission[m.id]).length;
    const corrections = grammarCheck(all);
    const vocab = vocabUsed(all);
    const polite = ["please", "thank", "nice to meet", "pleasure", "welcome", "great", "see you"].filter(p => all.toLowerCase().includes(p)).length;
    const avgLen = words(all).length / Math.max(1, studentMsgs.length);
    const spanish = studentMsgs.filter(isSpanish).length;
    const clarity = 5 - (avgLen < 3 ? 1.5 : 0) - (avgLen > 40 ? 1 : 0) - spanish * 1.2;
    const { scores, grade } = score({ missionHits: hits, missionTotal: missionDef.length, errors: corrections.length, vocab: vocab.length, polite, clarity });
    const strengths = [];
    if (mission.greet && mission.close) strengths.push("You opened and closed the conversation in a friendly way.");
    if (qs >= 2) strengths.push(`You asked ${qs} questions. That keeps the conversation going!`);
    if (vocab.length >= 3) strengths.push("Good work vocabulary: " + vocab.slice(0, 5).map(v => "<i>" + v + "</i>").join(", ") + ".");
    if (!corrections.length) strengths.push("No grammar mistakes found. Excellent!");
    const missing = missionDef.filter(m => !mission[m.id]).map(m => m.label.toLowerCase());
    const tip = missing.length ? "Next time, remember to " + missing.join(", ") + "." : (corrections.length ? "Your mission is complete. Now focus on the corrections above." : "Try longer answers: add one more detail to each message.");
    return { mission, scores, grade, corrections, strengths, tip, engine: "demo" };
  }

  /* Evaluación de writing / speaking */
  function evalText(text, checklist, opts = {}) {
    const mission = {
      greet: RX.greet.test(text), name: !!findName(text), job: RX.job.test(text),
      from: RX.from.test(text) || !!findCity(text), like: RX.like.test(text), close: RX.close.test(text) || /\bsee you\b/i.test(text)
    };
    const hits = checklist.filter(c => mission[c.id]).length;
    const corrections = grammarCheck(text, { capitals: !opts.spoken });
    const vocab = vocabUsed(text);
    const wc = words(text).length;
    let clarity = 5;
    if (opts.minWords && wc < opts.minWords) clarity -= Math.min(2.5, (opts.minWords - wc) / 10);
    if (opts.maxWords && wc > opts.maxWords + 15) clarity -= 0.7;
    if (isSpanish(text)) clarity -= 2.5;
    if (!opts.spoken && !/[.!?]\s*$/.test(text.trim())) clarity -= 0.3;
    const polite = ["happy", "thank", "nice", "see you", "glad", "excited", "pleasure"].filter(p => text.toLowerCase().includes(p)).length;
    const { scores, grade } = score({ missionHits: hits, missionTotal: checklist.length, errors: corrections.length, vocab: vocab.length, polite, clarity });
    const strengths = [];
    if (hits === checklist.length) strengths.push("You included all the parts of the task.");
    if (vocab.length >= 2) strengths.push("Good vocabulary: " + vocab.slice(0, 5).map(v => "<i>" + v + "</i>").join(", ") + ".");
    if (!corrections.length && wc > 10) strengths.push("No grammar mistakes found.");
    if (opts.wpm && opts.wpm >= 70) strengths.push(`Good fluency: about ${opts.wpm} words per minute.`);
    const missing = checklist.filter(c => !mission[c.id]).map(c => c.label.toLowerCase());
    let tip = missing.length ? "Add: " + missing.join(", ") + "." : "Great structure! Now try to connect ideas with <i>and</i>, <i>but</i> and <i>so</i>.";
    if (opts.spoken && opts.wpm && opts.wpm < 60) tip += " Speak a little more: try to talk for the full minute.";
    return { mission, scores, grade, corrections, strengths, tip, words: wc, engine: "demo" };
  }

  /* Bot guionado: Sam Ortiz (Operations) · E1 U1 */
  function SamBot() {
    const st = { name: null, job: false, from: false, qCount: 0, invited: false, likeAsked: false, ended: false, turns: 0, greeted: false };
    const ANSWERS = [
      [/what do you do|what('s| is) your (job|position|role|work)|which department|what department|where do you work|what is your work|do you work in|tell me about your job/i, "I'm the operations coordinator. I organize the shipments at the port. 🚢"],
      [/where are you from|where do you live|where you are from|are you from/i, "I'm from Barranquilla, but I live in Cartagena now."],
      [/how are you|how's it going|how are things|how is your day/i, "I'm good, thanks! A little busy today. 😅"],
      [/do you like|like your job|enjoy (your|the) (job|work)/i, "Yes, I like my job a lot. Every day is different!"],
      [/how long|how many years|since when/i, "This is my sixth year at Solara."],
      [/free time|hobb|weekend|what do you like/i, "I love football. I'm a big Junior fan! ⚽"],
      [/lunch|cafeteria|coffee|eat/i, "Lunch is at 12:30. And the coffee here is very good! ☕"],
      [/meeting/i, "The team meeting is on Friday at nine, in room 2."],
      [/desk|office|floor/i, "Your desk is next to mine, on the second floor."],
      [/your name|who are you/i, "I'm Sam, Sam Ortiz. 🙂"],
      [/boss|maya|manager/i, "Maya is in HR. She's very nice! Our boss is Mr. Rivera."],
      [/family|children|kids|married/i, "I have a daughter. She's five! 👧"]
    ];
    return {
      state: st,
      reply(msg) {
        st.turns++;
        if (isSpanish(msg)) return "Ha, I speak Spanish too 😄 but here we practice English with the team. Can you say it in English, please?";
        const out = [];
        const name = findName(msg), dept = findDept(msg), city = findCity(msg);
        const greet = RX.greet.test(msg), job = RX.job.test(msg), from = RX.from.test(msg) || !!city;
        if (greet && !st.greeted) { st.greeted = true; out.push(name ? `Hi, ${name}! Nice to meet you.` : "Hi! 😊"); if (name) st.name = name; }
        else if (name && !st.name) { st.name = name; out.push(`Nice to meet you, ${name}!`); }
        if (job && !st.job) {
          st.job = true;
          if (/operations/i.test(dept || "")) out.push("Operations? We're on the same team, then! 🙌");
          else if (dept) out.push(`Oh, ${dept}! That's a great team.`);
          else if (/stud(y|ent)|university/i.test(msg)) out.push("A student! That's great.");
          else out.push("Cool! Welcome to the team.");
        }
        if (from && !st.from) {
          st.from = true;
          if (/barranquilla/i.test(msg)) out.push("From Barranquilla? Me too! 🎉");
          else if (/cartagena/i.test(msg)) out.push("Cartagena! You know the city better than me. 😄");
          else if (city) out.push(`${city}? Nice!`);
          else out.push("Nice!");
        }
        if (RX.like.test(msg) && !st.likeAck) {
          st.likeAck = true; st.likeAsked = true;
          out.push(/football|soccer|fútbol/i.test(msg) ? "Football! ⚽ We can watch a Junior game together." : /music|sing|guitar|dance/i.test(msg) ? "Music is great! 🎶 Daniel plays the guitar." : "That's great! 😊");
        }
        let answered = 0;
        ANSWERS.forEach(([re, ans]) => { if (answered < 2 && re.test(msg)) { out.push(ans); answered++; } });
        const qn = questions(msg);
        st.qCount += Math.max(qn, answered);
        if (!answered && qn) { out.push("Good question! I'm not sure. 🤔 Maybe ask Maya in HR."); }
        if (RX.leave.test(msg) && st.turns >= 2) { st.ended = true; out.push("See you later! Welcome to Solara! 👋"); return out.join(" "); }
        if (!out.length) out.push("Sorry, I don't understand. Can you say it again? 🙂");
        // Sam asks one thing per turn
        if (!st.name) out.push("What's your name?");
        else if (!st.job) out.push("So, what do you do? Which department are you in?");
        else if (!st.from) out.push("Where are you from?");
        else if (st.qCount < 2 && !st.invited) { st.invited = true; out.push("Do you have any questions for me?"); }
        else if (!st.likeAsked) { st.likeAsked = true; out.push("And what do you like to do in your free time?"); }
        else if (!qn) out.push("Well, I have a meeting in five minutes. ☕");
        return out.slice(0, 4).join(" ");
      }
    };
  }

  window.Evaluator = { evalChat, evalText, grammarCheck, isSpanish, findName, SamBot };
})();
