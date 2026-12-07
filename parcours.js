/* DEEP IA · the 8 questions and the teacher's path, shared by choisir.html, parcours.html and play.html.
   The path is kept in this browser, under the teacher's code (localStorage "deep:parcours:<code>", since 26 Nov 2026;
   before: one "deep:parcours" for the whole browser, moved under the first code that loads it):
     { questions: ["generative", "fondements", ...]   the chosen questions, in the teacher's order
       done: ["generative"]                             the questions the teacher has moved on from (« Question suivante »)
       started: ["fondements"]                          the questions of which a part was opened (play.html notes it)
       now: "fondements"                                the question she is on: the last one she opened a part of, or the one she
                                                        put first on « Ton parcours » (27 Nov 2026)
       chosen: "2026-11-26T…"                           when the path was chosen }
   The rules (user, 26 Nov 2026; site/design/2026-11-26-site-logic.md, part D):
     · enough in a question = one way « Pour toi » done + one classroom activity done (status().enough);
     · the guide suggests what is missing for that (suggest()); once it is enough: the next question, the rest stays open;
     · the questions still « bientôt » come after the open ones in the path, whatever the click order (order());
     · a started question stays « Maintenant » until the teacher leaves it (current()); since 27 Nov 2026 (user: « if I change
       the order the current activity doesn’t change »), reordering on « Ton parcours » decides too: the first question of
       her list that is not done becomes « Maintenant ».
   open: the module is on the site; board: its home in the player. goal: the pupils' side (draft pairing, from the Figma mockup).
   parts: what the question holds, in the order of the question's page (« Pour toi » = me, « Pour ta classe » = class);
     a = the activity in the player, way = the two ways in for the teacher (1 = watch, 2 = read), img = the picture on the board.
     A part counts as done when its activity is « completed » in this browser (see isDone).
     after: "way" = the part opens once one of the two ways is done (locked(); user, 27 Nov 2026: the end of a way leads back
     to the question's page, where « Teste tes connaissances » unlocks. Module 2 only for now).
   pose: the host's picture on the bridge between two questions (pont.html); keep: what to take away, shown when the
   teacher leaves the question; hello: the host's line when the question comes next (✎ drafts).
   Objectives: from choix-modules (Moodle). */
(function () {
  /* doc (4 Dec 2026): the activity's teacher page, ModuleN/pages/<doc>.html (the former Textseite: the lesson, the PDFs) */
  const Q = [
    { id: "fondements", title: "Quels sont les fondements de l’IA ?", short: "Les fondements", host: "Anne", img: "images/anne-salue.png", pose: "bienvenue/images/anne-salue.png",
      keep: ["Une machine calcule très vite, mais ne comprend pas comme nous ce qu’elle fait.",          /* the slides' key points (texte-fondements) */
             "Un algorithme est une suite d’instructions précises : la machine les suit à la lettre.",
             "Avec l’apprentissage automatique, la machine trouve elle‑même des règles à partir d’exemples."],
      hello: "Une machine qui dessine, qui apprend… Mais sur quoi repose l’IA ? On commence par les bases.",
      open: true, module: "Module1", board: "play.html?a=Module1/intro-module", goal: "découvrent ce qu’est une machine",
      obj: ["Les trois bases de l’IA : la machine, les algorithmes et l’apprentissage à partir de données.", "Les grandes étapes de son histoire."],
      parts: [
        { id: "video", a: "Module1/video-algorithmes", side: "me", way: 1, t: "La vidéo", m: "4 min" },
        { id: "frise", a: "Module1/frise-ia-scorm", side: "me", way: 1, t: "La frise", m: "5 min" },
        { id: "texte", a: "Module1/texte-fondements", side: "me", way: 2, t: "Le texte", m: "10 min" },
        { id: "quiz", a: "Module1/quiz-texte", side: "me", way: 2, t: "Le quiz", m: "5 min" },
        { id: "fin", a: "Module1/quiz-fin", side: "me", after: "way", t: "Teste tes connaissances", m: "" },   // 27 Nov 2026: opens once a way is done, as in module 2
        { id: "rd1", doc: "robot-dessine-1", a: "Module1/robot-dessine-1-ecm", side: "class", t: "Robot dessine 1", m: "Suivre un programme · 20 min", img: "Module1/images-catalogue/robot-dessine-1.jpg" },
        { id: "rd2", doc: "robot-dessine-2", a: "Module1/robot-dessine-2-ecm", side: "class", t: "Robot dessine 2", m: "Une instruction floue · 25 min", img: "Module1/images-catalogue/robot-dessine-2.jpg" },
        { id: "ra", doc: "robot-apprend", a: "Module1/robot-apprend-ecm", side: "class", t: "Robot apprend à dessiner", m: "Apprendre d’exemples · 20 min", img: "Module1/images-catalogue/robot-apprend.jpg" }
      ] },
    { id: "generative", title: "Comment fonctionne l’IA générative ?", short: "L’IA générative", host: "Claudia", img: "images/claudia-salue.png", pose: "bienvenue/images/claudia-salue.png",
      hello: "Une IA qui écrit, dessine, répond… mais comment fait-elle ? Et pourquoi se trompe-t-elle parfois avec tant d’assurance ?",
      open: true /* on the site since 26 Nov 2026 */, module: "Module2", board: "play.html?a=Module2/intro-module", goal: "comprennent comment elle fonctionne",
      obj: ["Comment une IA générative produit ses réponses.", "Pourquoi elle peut « halluciner »."],
      keep: [   /* the slides' key points (Module2/texte-ia), from Module2/site.json */
             "L’IA générative prédit le mot suivant en calculant des probabilités.",
             "Elle ne manipule que des nombres : elle ne comprend pas comme nous ce qu’elle écrit.",
             "Des humains ont noté ses réponses pour la corriger ; ce travail reste souvent invisible."],
      parts: [   /* from Module2/site.json */
        {"id": "video", "a": "Module2/video-ia", "side": "me", "way": 1, "t": "La vidéo", "m": "3 min"},
        {"id": "cartes", "a": "Module2/flash-cards", "side": "me", "way": 1, "t": "Les cartes", "m": "5 min"},
        {"id": "texte", "a": "Module2/texte-ia", "side": "me", "way": 2, "t": "Les diapositives", "m": "8 min"},
        {"id": "trous", "a": "Module2/texte-trous", "side": "me", "way": 2, "t": "Le texte à trous", "m": "10 min"},
        {"id": "fin", "a": "Module2/quiz-fin", "side": "me", "after": "way", "t": "Teste tes connaissances", "m": ""},
        {"id": "mh", "doc": "machine-histoires", "a": "Module2/machine-histoires-ecm-v2", "side": "class", "t": "La Machine à Histoires", "m": "Jouer à la machine · 45 min", "img": "Module2/images-catalogue/machine-histoires.jpg"},
        {"id": "pr", "doc": "parcours-requete", "a": "Module2/parcours-requete-ecm", "side": "class", "t": "Parcours d’une requête", "m": "De la question à la réponse · 20 min", "img": "Module2/images-catalogue/parcours-requete.jpg"}
      ] },
    { id: "quand", title: "Quand utilise-t-on l’IA ?", short: "Quand l’utiliser", host: "Léo", img: "images/leo-ouvre.png", pose: "bienvenue/images/leo-ouvre.png",
      open: true /* on the site since 26 Nov 2026 */, module: "Module3", board: "play.html?a=Module3/intro-module",
      hello: "L’IA peut beaucoup… mais faut-il tout lui demander ? Voyons quand elle vaut vraiment la peine.",
      keep: [   /* the slides' key points (Module3/texte-usages), from Module3/site.json */
             "L’IA est un outil, pas un remplaçant : ce qu’elle produit est un brouillon, l’enseignant·e valide, adapte et décide.",
             "La qualité du résultat dépend de la demande : rôle, objectif, contexte, contraintes.",
             "Rester critique : vérifier les faits et les sources, repérer les biais, dire qu’on a utilisé l’IA."],
      parts: [   /* from Module3/site.json */
        {"id": "video", "a": "Module3/video-usages", "side": "me", "way": 1, "t": "La vidéo", "m": "2 min"},
        {"id": "cartes", "a": "Module3/flash-cards-usages", "side": "me", "way": 1, "t": "Les cartes", "m": "5 min"},
        {"id": "texte", "a": "Module3/texte-usages", "side": "me", "way": 2, "t": "Les diapositives", "m": "10 min"},
        {"id": "exercices", "a": "Module3/texte-reviser", "side": "me", "way": 2, "t": "Les exercices", "m": "10 min"},
        {"id": "identifia", "doc": "identifia", "a": "Module3/identifia-ecm", "side": "class", "t": "Identif’IA", "m": "Avec ou sans IA ? · 45 min", "img": "Module3/images-catalogue/identifia.jpg"}
      ],
      goal: "portent un regard critique sur l’IA",
      obj: ["Quelles tâches confier à l’IA… et lesquelles ne pas lui confier.", "Garder la main : vérifier, adapter, décider."] },
    { id: "donnees", title: "Qu’est-ce que les données ?", short: "Les données", host: "Tomas", img: "images/tomas-ouvre.png", pose: "bienvenue/images/tomas-salue.png", open: false,
      goal: "comprennent comment l’IA utilise les données",
      obj: ["D’où viennent les données qui nourrissent une IA.", "Les biais des données et leurs conséquences."] },
    { id: "concevons", title: "Comment concevons-nous l’IA ?", short: "Concevoir l’IA", open: false, goal: "comprennent que les algorithmes ne sont pas neutres", obj: [] },
    { id: "responsabilites", title: "Quelles sont nos responsabilités ?", short: "Nos responsabilités", open: false, goal: "comprennent que les algorithmes ne sont pas neutres", obj: [] },
    { id: "cout", title: "Quel est le coût de l’IA ?", short: "Le coût de l’IA", open: false, goal: "sachent que l’IA consomme des ressources", obj: [] },
    { id: "humains", title: "Comment interagissent les humains et les machines ?", short: "Humains et machines", open: false, goal: "", obj: [] }
  ];
  const byId = id => Q.find(q => q.id === id);
  const code = () => { try { return localStorage.getItem("deep:code") || ""; } catch { return ""; } };
  const key = () => `deep:parcours:${code()}`;

  function load() {
    let p = {};
    try {
      const old = localStorage.getItem("deep:parcours");   // the path saved before 26 Nov 2026: it goes to the code in use
      if (old && code() && !localStorage.getItem(key())) { localStorage.setItem(key(), old); localStorage.removeItem("deep:parcours"); }
      p = JSON.parse(localStorage.getItem(key()) || "{}");
    } catch {}
    const questions = order((p.questions || []).filter(byId));
    const mine = a => (a || []).filter(id => questions.includes(id));
    return { questions, done: mine(p.done), started: mine(p.started), now: questions.includes(p.now) ? p.now : "", chosen: p.chosen || "" };
  }
  function save(p) { try { localStorage.setItem(key(), JSON.stringify({ ...p, questions: order(p.questions || []) })); } catch {} }
  /* The path's order: the open questions in the teacher's order, then the ones still « bientôt » (in her order too). */
  function order(ids) { return [...ids.filter(id => byId(id).open), ...ids.filter(id => !byId(id).open)]; }
  /* A part of this question was opened: the question is started (play.html calls it). */
  function start(id) {
    const p = load();
    if (!p.questions.includes(id) || (p.started.includes(id) && p.now === id)) return;
    if (!p.started.includes(id)) p.started.push(id);
    p.now = id; save(p);
  }

  /* Where « Commencer » leads: the code page the first time; then the welcome (no questions chosen yet), else
     the page of the question the teacher is on, else (all done) the path. */
  function resume() {
    if (!code()) return "choisir.html";   // a visitor without a code starts by choosing (27 Nov 2026: the code is out of the public path)
    const p = load(), q = current(p);
    const last = [...p.questions].reverse().map(byId).find(x => x.open);   // all done: back to the last open question
    return !p.questions.length ? "choisir.html" : q ? q.board : last ? last.board : "parcours.html";
  }

  /* The question to work on now: the one she is on (p.now: the last one opened, or the one she put first); else one she has
     started and not left; else the first open one, in her order, that is not done. */
  function current(p) {
    const todo = p.questions.map(byId).filter(q => q.open && !p.done.includes(q.id));
    return todo.find(q => q.id === p.now) || todo.find(q => (p.started || []).includes(q.id)) || todo[0] || null;
  }

  /* Is this part done? Its activity's state, as deep-api.js keeps it (« deep:state:<code>:<activity> »). */
  function isDone(part) {
    try {
      const st = JSON.parse(localStorage.getItem(`deep:state:${code()}:${part.a}`) || "{}");
      return ["completed", "passed"].includes(st["cmi.core.lesson_status"]);
    } catch { return false; }
  }
  /* Opened and not finished: the activity remembers where she stopped (« incomplete »). Shown « En cours » on the question page
     (7 Dec 2026: coming back after a week, a half-done activity looked like one never opened). */
  function isStarted(part) {
    try {
      const st = JSON.parse(localStorage.getItem(`deep:state:${code()}:${part.a}`) || "{}");
      return st["cmi.core.lesson_status"] === "incomplete" && +(st["cmi.core.lesson_location"] || 0) > 0;
    } catch { return false; }
  }
  /* Where the teacher is in a question. ways = the two ways in « Pour toi »; wayDone = one of them is all done;
     ready = the classroom activities done (« prêtes »); enough = one way + one classroom activity (a question without
     classroom activities: one way); all = every part done. */
  function status(q) {
    const parts = q.parts || [], done = new Set(parts.filter(isDone).map(x => x.id));
    const ways = [1, 2].map(w => parts.filter(x => x.way === w)).filter(w => w.length);
    const cls = parts.filter(x => x.side === "class"), ready = cls.filter(x => done.has(x.id));
    const wayDone = ways.some(w => w.every(x => done.has(x.id))), wayStarted = ways.some(w => w.some(x => done.has(x.id)));
    return { parts, done, ways, cls, ready, wayDone, wayStarted, enough: (wayDone || !ways.length) && (ready.length > 0 || !cls.length),
             all: parts.length > 0 && parts.every(x => done.has(x.id)) };
  }
  /* A part that waits for a way to be done (after: "way"): closed until then; once done itself, it stays open. */
  function locked(q, part) { return part.after === "way" && !isDone(part) && !status(q).wayDone; }
  /* What the guide suggests next: what is missing for « enough ». First a way for the teacher (the one started, else the
     first), then a first classroom activity. null once it is enough: the way on is then the next question. */
  function suggest(q) {
    const s = status(q);
    if (!s.wayDone && s.ways.length) return (s.ways.find(w => w.some(x => s.done.has(x.id))) || s.ways[0]).find(x => !s.done.has(x.id));
    if (s.cls.length && !s.ready.length) return s.cls[0];
    return null;
  }
  /* The question a player activity belongs to, and its part */
  function partOf(a) {
    for (const q of Q) { const x = (q.parts || []).find(p => p.a === a); if (x) return { q, part: x }; }
    return null;
  }

  /* « Premiers pas »: the four steps of the first visit, shown in the header of the code page, Bienvenue and the choice
     (26 Nov 2026). n = the step shown now. Only on the first visit (no path chosen yet), except on the code page. */
  const FIRST = ["Ton code", "Bienvenue", "Tes questions", "C’est parti"];
  function firstSteps(el, n, always = false) {
    if (!el || (!always && load().questions.length)) return false;
    el.innerHTML = `<span class="lbl">Premiers pas</span>` + FIRST.map((s, i) => `${i ? "<b></b>" : ""}<span class="${i + 1 < n ? "done" : i + 1 === n ? "on" : ""}"${i + 1 === n ? ' aria-current="step"' : ""}><i>${i + 1 < n ? "✓" : i + 1}</i>${s}</span>`).join("");
    el.hidden = false;
    return true;
  }
  /* Without a code (« Découvrir sans code »): the site works, nothing is sent */
  const NO_CODE = "sans-code";

  /* Same log as the activities (deep-api.js): code, activity, session, events. */
  const LOG = (window.DEEP_LANG ? DEEP_LANG.api : new URL("api/", document.currentScript.src).href) + "log";   // the Django back end (2 Dec 2026)
  function log(k, v, act = "parcours") {
    if (code() === NO_CODE) return;   // without a code, nothing is recorded
    const payload = { code: code(), act, lang: window.DEEP_LANG ? DEEP_LANG.lang : "fr", session: Math.random().toString(36).slice(2, 10),
      dv: 2, events: [{ k, v: String(v), t: new Date().toISOString() }] };
    if (window.DEEP_OUTBOX) return DEEP_OUTBOX.add(payload);   // kept and sent again until stored (deep-sync.js, 4 Dec 2026)
    const body = JSON.stringify(payload);
    try { navigator.sendBeacon && navigator.sendBeacon(LOG, new Blob([body], { type: "application/json" })); } catch {}
  }

  /* The public path has no code step (27 Nov 2026): a visitor walks the site as « sans code » (nothing is recorded); the
     teachers who want their path kept sign in by email (connexion.html, 2 Dec 2026). */
  const guest = () => { try { if (!localStorage.getItem("deep:code")) localStorage.setItem("deep:code", NO_CODE); } catch {} };
  const NAMES = { fr: "Français", it: "Italiano", en: "English", de: "Deutsch" };   // each language in its own words (not translated)
  /* The language menu (7 Dec 2026, the user: « a dropdown in the navigation bar »): a globe and the language she reads,
     opening the four languages, each in its own words; the one she reads is ticked. In the header of the site's pages and
     in the player's bar. A <details>: it opens with a click, Enter or Space, closes with Escape or a click elsewhere. */
  const GLOBE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.7 3.8 5.7 3.8 9s-1.3 6.3-3.8 9c-2.5-2.7-3.8-5.7-3.8-9S9.5 5.7 12 3z"/></svg>';
  const CHEVRON = '<svg class="chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>';
  function langMenu(L) {
    const d = document.createElement("details");
    d.className = "langs";
    d.innerHTML = `<summary>${GLOBE}<span class="ln">${NAMES[L.lang]}</span><span class="lc">${L.lang.toUpperCase()}</span>${CHEVRON}</summary><ul></ul>`;
    const ul = d.querySelector("ul");
    L.langs.forEach(l => {
      const li = document.createElement("li"), a = document.createElement("a");
      a.href = L.url(l); a.lang = l; a.hreflang = l; a.textContent = NAMES[l];
      if (l === L.lang) a.setAttribute("aria-current", "true");
      else a.addEventListener("click", e => { e.preventDefault(); L.go(l); });
      li.append(a); ul.append(li);
    });
    document.addEventListener("click", e => { if (d.open && !d.contains(e.target)) d.open = false; });
    d.addEventListener("keydown", e => { if (e.key === "Escape" && d.open) { d.open = false; d.querySelector("summary").focus(); } });
    return d;
  }
  /* The account link in the headers (2 Dec 2026, email sign-in): « Se connecter », or « Mon compte » once signed in. */
  document.addEventListener("DOMContentLoaded", () => {
    const signed = !!(window.DEEP_SYNC && DEEP_SYNC.who());
    document.querySelectorAll('.top nav a[href="connexion.html"]').forEach(a => {
      if (!window.DEEP_SYNC) return a.remove();          // a copy of the site without the back end (the GitHub preview)
      a.textContent = signed ? "Mon compte" : "Se connecter";
      if (!signed) a.href = "connexion.html?next=" + encodeURIComponent(location.pathname.split("/").pop() + location.search);
    });
    /* The languages (3 Dec 2026; English and German 7 Dec 2026, in a menu since then): on every page with a header menu, and
       in the player's bar before the account link. */
    const L = window.DEEP_LANG, nav = document.querySelector('header.top nav:not(.first)');   // the header menu (its label is translated)
    if (L && nav) nav.append(langMenu(L));
    const bar = document.querySelector(".player nav.bar");
    if (L && bar && window.top === window) bar.insertBefore(langMenu(L), bar.querySelector("a.code"));
  });
  window.DEEP = { guest, Q, byId, load, save, order, start, current, log, isDone, isStarted, status, locked, suggest, partOf, resume, code, firstSteps, NO_CODE };
})();
