/* DEEP IA · choosing the questions: the eight cards, the overview of each one, and the path at the bottom of the window.
   Shared by the home page (index.html, since 27 Nov 2026: the user wants the questions there to be these cards) and by
   choisir.html (« Modifier mes questions »). Needs parcours.js, and in the page: #questions (the grid), #facts, #path,
   #count, #go, <dialog id="ov"> with #ov-in. The texts of the overviews (OV) are here. */
DEEP.guest();   // no code step on the public path: she walks as « sans code » until she signs in (connexion.html)
const Q = DEEP.Q, saved = DEEP.load();
let picked = saved.questions.slice();

const grid = document.getElementById("questions"), path = document.getElementById("path"),
      count = document.getElementById("count"), go = document.getElementById("go");
const esc = s => s.replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

grid.innerHTML = Q.map(q => `
  <li><button type="button" class="q${q.open ? "" : " soon"}" data-id="${q.id}" aria-haspopup="dialog">
    <span class="n" aria-hidden="true"></span><span class="sr pos"></span>
    <span class="q-title">${esc(q.title).replace(/-/g, "\u2011")}</span>
    <span class="q-meta">${q.host ? `Avec ${q.host} · ` : ""}${q.open ? "≈ 45 min" : "<i>bientôt</i>"}</span>
    <span class="more">Voir ce qu’elle contient</span>
    ${q.img ? `<img src="${q.img}" alt="" class="q-host" loading="lazy">` : ""}
  </button></li>`).join("");

/* The path's order: the open questions in the click order, then the ones still « bientôt » (rules of 26 Nov 2026) */
const ordered = () => DEEP.order(picked);
const placeOf = id => DEEP.order(picked.includes(id) ? picked : picked.concat(id)).indexOf(id) + 1;   // the number a question has, or would get
function render() {
  grid.querySelectorAll(".q").forEach(b => {
    const i = ordered().indexOf(b.dataset.id);
    /* 4 Dec 2026 (accessibility review S6): a card opens a dialog, it is not a toggle; its name is its visible text, and the
       place in the path is said in hidden text (no more aria-pressed / aria-label) */
    b.toggleAttribute("data-picked", i >= 0);
    b.querySelector(".n").textContent = i >= 0 ? i + 1 : "";
    b.querySelector(".pos").textContent = i >= 0 ? `, choisie en position ${i + 1}` : "";
  });
  path.innerHTML = ordered().map((id, i) => {
    const q = Q.find(x => x.id === id);
    return `<li class="${q.open ? "" : "soon"}"><b>${i + 1}</b> ${esc(q.title.replace(/ \?$/, " ?"))}${q.open ? "" : " <i>(bientôt)</i>"}</li>`;
  }).join("");
  const n = picked.length, left = Math.max(0, 3 - n);
  const anyOpen = picked.some(id => DEEP.byId(id).open), openNames = Q.filter(q => q.open).map(q => `«\u00a0${q.short}\u00a0»`).join(", ");
  /* 4 Dec 2026: two colleagues added questions but did not see they needed three: the bar says it in a sentence */
  count.textContent = !n ? "Choisis 3 questions pour commencer"
    : `${n} question${n > 1 ? "s" : ""} choisie${n > 1 ? "s" : ""}` + (left ? ` · encore ${left} pour commencer`
    : anyOpen ? " · c’est bon !" : ` · ajoute aussi une question prête pour commencer : ${openNames}`);   // why the button stays grey (usability review)
  /* grey until ready, but still clickable: a click too early shows what is missing (aria-disabled instead of disabled) */
  go.setAttribute("aria-disabled", String(n < 3 || !anyOpen));
  const start = ordered().map(DEEP.byId).find(q => q.open);
  if (typeof first !== "undefined" && first) go.firstChild.textContent = n >= 3 && start ? `Commencer : ${start.short} ` : "Commencer ";
  /* coming back to the home page (7 Dec 2026, « the double button is confusing »): the bar's button is the one way on, and
     says where it leads: the question she is on, with the title the bar shows */
  if (typeof first !== "undefined" && !first && !document.body.classList.contains("choose-page")) {
    const now = n >= 3 && anyOpen ? DEEP.current({ ...saved, questions: ordered() }) : null;
    go.firstChild.textContent = now ? `Reprendre : ${now.title.replace(/ \?$/, "\u00a0?")} ` : "Voir mon parcours ";
    go.dataset.resume = now ? "1" : "";
  }
  document.body.classList.toggle("has-path", n > 0);
}

/* A click on a card opens its overview; the choice is made there (« Ajouter à mon parcours »). */
const OV = {   /* drafts: why, what you understand (from parcours.js), what the pupils discover, what's inside */
  fondements: { time: "≈ 45 min",
    why: "Pour parler d’IA en classe, il faut d’abord savoir ce qu’elle est&nbsp;: une machine qui suit des instructions et apprend à partir d’exemples. Pas de la magie.",
    pupils: ["Une machine suit des instructions à la lettre&nbsp;: une instruction floue donne un résultat inattendu.", "Une machine peut apprendre à partir d’exemples… et des exemples qu’on lui donne."],
    me: [["Une vidéo puis une frise", "≈ 10 min"], ["ou un texte puis un quiz", "≈ 15 min"]],
    cl: [["Robot dessine 1 et 2", "4–6P · 20 min chacune"], ["Robot apprend à dessiner", "4–6P · 20 min"]] },
  generative: { time: "≈ 45 min",
    why: "Tes élèves l’utilisent déjà ou en entendent parler. Comprendre qu’elle prédit sans comprendre comme nous aide à garder un regard critique.",
    pupils: ["Une IA générative choisit la suite parmi les mots les plus probables, sans comprendre comme nous ce qu’elle écrit.", "Ce qui se passe entre une question et sa réponse."],   /* wording aligned on the activities (« parmi les plus probables ») */
    me: [["Une vidéo puis des cartes", "≈ 8 min"], ["ou des diapositives puis un texte à trous", "≈ 18 min"]],
    cl: [["La Machine à Histoires", "4–6P · 45 min"], ["Parcours d’une requête", "4–6P · 20 min"]] },
  quand: { time: "≈ 45 min",   /* from Module3/site.json */
    why: "L’IA est déjà dans la classe et dans ta préparation. Savoir quand elle aide, et quand elle fait à ta place, t’aide à garder la main.",
    pupils: ["Toutes les machines n’ont pas d’IA : beaucoup suivent une règle.", "Une machine peut nous aider, ou faire à notre place."],
    me: [["Une vidéo puis des cartes", "≈ 7 min"], ["ou des diapositives puis deux exercices", "≈ 20 min"]],
    cl: [["Identif’IA", "4–6P · 45 min"]] }
};
const dlg = document.getElementById("ov");
function openOv(id) {
  const q = DEEP.byId(id), o = OV[id], i = ordered().indexOf(id);
  const li = a => a.map(([t, m]) => `<li>${t}${m ? ` <small>· ${m}</small>` : ""}</li>`).join("");
  document.getElementById("ov-in").innerHTML = `<button class="ov-close" type="button" aria-label="Fermer" onclick="dlg.close()">×</button>
    <div class="ov-head"><div><p class="ov-meta">${q.host ? `Avec ${q.host} · ` : ""}${q.open ? (o?.time || "") : "bientôt"}</p><h2 id="ov-t">${esc(q.title).replace(/ \?$/, "&nbsp;?")}</h2>
      ${o ? `<p class="ov-why"><b>Pourquoi cette question&nbsp;?</b> ${o.why}</p>` : ""}</div>
      ${q.img ? `<img class="ov-host" src="${q.img}" alt="">` : "<span></span>"}</div>
    ${o ? `<div class="ov-cols">
      <div class="ov-col"><h3>Pour toi</h3><p class="lab">Tu vas comprendre</p><ul>${q.obj.map(x => `<li>${esc(x)}</li>`).join("")}</ul><p class="lab">Avec</p><ul class="plain">${li(o.me)}</ul></div>
      <div class="ov-col cl"><h3>Pour ta classe</h3><p class="lab">Tes élèves découvrent</p><ul>${o.pupils.map(x => `<li>${x}</li>`).join("")}</ul><p class="lab">Avec</p><ul class="plain">${li(o.cl)}</ul></div></div>`
      : `<p class="ov-soon">${q.obj.length ? `<b>Tu vas voir&nbsp;:</b> ${q.obj.map(esc).join(" ")}<br><br>` : ""}Cette question est en préparation. Tu peux déjà la mettre dans ton parcours&nbsp;: elle vient après les questions prêtes, et s’ouvrira quand elle sera prête.</p>`}
    <div class="ov-foot"><button class="link" type="button" onclick="dlg.close()">Retour aux questions</button>
      ${i >= 0 ? `<span class="ov-in-path"><b>Dans ton parcours · n°&nbsp;${i + 1} ✓</b> <button class="link" type="button" id="ov-add">Retirer</button></span>`
               : `<button class="btn" type="button" id="ov-add">Ajouter à mon parcours · n°&nbsp;${placeOf(id)}</button>`}</div>`;
  document.getElementById("ov-add").addEventListener("click", () => { const k = picked.indexOf(id); if (k >= 0) picked.splice(k, 1); else picked.push(id); render(); dlg.close(); });
  dlg.showModal();
}
grid.addEventListener("click", e => { const b = e.target.closest(".q"); if (b) openOv(b.dataset.id); });
dlg.addEventListener("click", e => { if (e.target === dlg) dlg.close(); });   // a click outside closes it

/* (until 26 Nov 2026 a switch showed either side; both are now on every card) */
document.querySelectorAll(".view [role=radio]").forEach(r => r.addEventListener("click", () => {
  /* (until 26 Nov 2026 a switch showed either side; both are now on every card) */
document.querySelectorAll(".view [role=radio]").forEach(x => x.setAttribute("aria-checked", x === r));
  document.body.dataset.view = r.dataset.view;
}));
document.querySelector(".view")?.addEventListener("keydown", e => {
  if (!["ArrowLeft", "ArrowRight"].includes(e.key)) return;
  const rs = [...document.querySelectorAll(".view [role=radio]")], j = rs.indexOf(document.activeElement);
  const k = rs[(j + (e.key === "ArrowRight" ? 1 : rs.length - 1)) % rs.length]; k.focus(); k.click();
});

/* Save the path (keeping what is already done), record the choice with the participant code, then show the path. */
go.addEventListener("click", () => {
  if (go.getAttribute("aria-disabled") === "true") {   // not ready: the bar's sentence lights up, and the cards come into view
    const t = count.closest(".tray-title"); t.classList.remove("nudge"); void t.offsetWidth; t.classList.add("nudge");
    document.querySelector(".choose-title")?.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });   // the title says « au moins trois »
    return;
  }
  DEEP.save({ questions: ordered(), done: saved.done.filter(id => picked.includes(id)), started: saved.started.filter(id => picked.includes(id)), chosen: new Date().toISOString() });
  DEEP.log("choix", ordered().join(","));
  location.href = first || go.dataset.resume ? DEEP.resume() : "parcours.html";   // first visit: straight to the first question (its short tour follows)
});

/* Three facts under the title: the time, what « bientôt » means (counted from parcours.js), that the choice can change */
const ready = Q.filter(q => q.open).length;
document.getElementById("facts").innerHTML = [
  "Environ 45&nbsp;minutes par question.",   // 7 Dec 2026: shorter (the user: « this text is quite long »)
  `${ready === 1 ? "Une question est prête" : `${ready} questions sont prêtes`}. Les autres arrivent bientôt&nbsp;: elles viendront à la fin.`,
  "Tu pourras changer ton choix plus tard."
].map(t => `<li>${t}</li>`).join("");
document.body.dataset.view = "toi";
/* The first visit (no path yet): Claudia and Léo say hello here (27 Nov 2026: the welcome page is no longer a stop of its
   own), and the way on names the first question. vers_choix / bienvenue are no longer recorded; « accueil_choix » is. */
const first = !saved.questions.length;
{ const h = document.getElementById("hello"); if (h) h.hidden = !first; }   // the hello is on choisir.html only
if (first && document.getElementById("hello")) DEEP.log("accueil_choix", "vu", "choisir");
render();
