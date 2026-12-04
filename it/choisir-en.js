/* ENGLISH COPY of choisir.js for en.html (1 Dec 2026): the same script with its words in English (drafts).
   When choisir.js changes, this copy has to follow by hand.
   DEEP IA · choosing the questions: the eight cards, the overview of each one, and the path at the bottom of the window.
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
  <li><button type="button" class="q${q.open ? "" : " soon"}" data-id="${q.id}" aria-pressed="false">
    <span class="n" aria-hidden="true"></span>
    <span class="q-title">${esc(q.title)}</span>
    <span class="q-meta">${q.host ? `With ${q.host} · ` : ""}${q.open ? "≈ 45 min" : "<i>soon</i>"}</span>
    <span class="more">See what it holds</span>
    ${q.img ? `<img src="${q.img}" alt="" class="q-host" loading="lazy">` : ""}
  </button></li>`).join("");

/* The path's order: the open questions in the click order, then the ones still « bientôt » (rules of 26 Nov 2026) */
const ordered = () => DEEP.order(picked);
const placeOf = id => DEEP.order(picked.includes(id) ? picked : picked.concat(id)).indexOf(id) + 1;   // the number a question has, or would get
function render() {
  grid.querySelectorAll(".q").forEach(b => {
    const i = ordered().indexOf(b.dataset.id);
    b.setAttribute("aria-pressed", i >= 0);
    b.querySelector(".n").textContent = i >= 0 ? i + 1 : "";
    b.setAttribute("aria-label", b.querySelector(".q-title").textContent + (i >= 0 ? `, chosen in position ${i + 1}` : ""));
  });
  path.innerHTML = ordered().map((id, i) => {
    const q = Q.find(x => x.id === id);
    return `<li class="${q.open ? "" : "soon"}"><b>${i + 1}</b> ${esc(q.title)}${q.open ? "" : " <i>(soon)</i>"}</li>`;
  }).join("");
  const n = picked.length, left = Math.max(0, 3 - n);
  const anyOpen = picked.some(id => DEEP.byId(id).open), openNames = Q.filter(q => q.open).map(q => `“${q.short}”`).join(", ");
  count.textContent = `${n} question${n === 1 ? "" : "s"} chosen` + (left ? ` · ${left} to go`
    : anyOpen ? " · good to go!" : ` · add a ready question too, to start: ${openNames}`);   // why the button stays grey (usability review)
  go.disabled = n < 3 || !picked.some(id => DEEP.byId(id).open);
  const start = ordered().map(DEEP.byId).find(q => q.open);
  if (typeof first !== "undefined" && first) go.firstChild.textContent = n >= 3 && start ? `Start: ${start.short} ` : "Start ";
  document.body.classList.toggle("has-path", n > 0);
}

/* A click on a card opens its overview; the choice is made there (« Ajouter à mon parcours »). */
const OV = {   /* draft translations of the overviews in choisir.js */
  fondements: { time: "≈ 45 min",
    why: "To talk about AI in class, you first need to know what it is: a machine that follows instructions and learns from examples. Not magic.",
    pupils: ["A machine follows instructions to the letter: a vague instruction gives an unexpected result.", "A machine can learn from examples… the examples we give it."],
    me: [["A video, then a timeline", "≈ 10 min"], ["or a text, then a quiz", "≈ 15 min"]],
    cl: [["Robot dessine 1 and 2", "4–6P · 20 min each"], ["Robot apprend à dessiner", "4–6P · 20 min"]] },
  generative: { time: "≈ 45 min",
    why: "Your pupils already use it or hear about it. Understanding that it predicts without understanding as we do helps to keep a critical eye.",
    pupils: ["A generative AI picks what comes next from the most probable words, without understanding what it writes as we do.", "What happens between a question and its answer."],
    me: [["A video, then cards", "≈ 8 min"], ["or slides, then a fill-in-the-blanks text", "≈ 18 min"]],
    cl: [["La Machine à Histoires", "4–6P · 45 min"], ["Parcours d’une requête", "4–6P · 20 min"]] },
  quand: { time: "≈ 45 min",
    why: "AI is already in the classroom and in your preparation. Knowing when it helps, and when it does the work in your place, helps you stay in charge.",
    pupils: ["Not every machine has AI: many follow a rule.", "A machine can help us, or do things in our place."],
    me: [["A video, then cards", "≈ 7 min"], ["or slides, then two exercises", "≈ 20 min"]],
    cl: [["Identif’IA", "4–6P · 45 min"]] }
};
const dlg = document.getElementById("ov");
function openOv(id) {
  const q = DEEP.byId(id), o = OV[id], i = ordered().indexOf(id);
  const li = a => a.map(([t, m]) => `<li>${t}${m ? ` <small>· ${m}</small>` : ""}</li>`).join("");
  document.getElementById("ov-in").innerHTML = `<button class="ov-close" type="button" aria-label="Close" onclick="dlg.close()">×</button>
    <div class="ov-head"><div><p class="ov-meta">${q.host ? `With ${q.host} · ` : ""}${q.open ? (o?.time || "") : "soon"}</p><h2 id="ov-t">${esc(q.title)}</h2>
      ${o ? `<p class="ov-why"><b>Why this question?</b> ${o.why}</p>` : ""}</div>
      ${q.img ? `<img class="ov-host" src="${q.img}" alt="">` : "<span></span>"}</div>
    ${o ? `<div class="ov-cols">
      <div class="ov-col"><h3>For you</h3><p class="lab">You will understand</p><ul>${q.obj.map(x => `<li>${esc(x)}</li>`).join("")}</ul><p class="lab">With</p><ul class="plain">${li(o.me)}</ul></div>
      <div class="ov-col cl"><h3>For your class</h3><p class="lab">Your pupils discover</p><ul>${o.pupils.map(x => `<li>${x}</li>`).join("")}</ul><p class="lab">With</p><ul class="plain">${li(o.cl)}</ul></div></div>`
      : `<p class="ov-soon">${q.obj.length ? `<b>You will see:</b> ${q.obj.map(esc).join(" ")}<br><br>` : ""}This question is being prepared. You can already put it in your path: it comes after the ready questions, and will open when it is ready.</p>`}
    <div class="ov-foot"><button class="link" type="button" onclick="dlg.close()">Back to the questions</button>
      ${i >= 0 ? `<span class="ov-in-path"><b>In your path · no.&nbsp;${i + 1} ✓</b> <button class="link" type="button" id="ov-add">Remove</button></span>`
               : `<button class="btn" type="button" id="ov-add">Add to my path · no.&nbsp;${placeOf(id)}</button>`}</div>`;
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
  DEEP.save({ questions: ordered(), done: saved.done.filter(id => picked.includes(id)), started: saved.started.filter(id => picked.includes(id)), chosen: new Date().toISOString() });
  DEEP.log("choix", ordered().join(","), "en");
  location.href = first ? DEEP.resume() : "parcours.html";   // first visit: straight to the first question (its short tour follows)
});

/* Three facts under the title: the time, what « bientôt » means (counted from parcours.js), that the choice can change */
const ready = Q.filter(q => q.open).length;
document.getElementById("facts").innerHTML = [
  "About 45&nbsp;minutes per question, in small steps.",
  `${ready === 1 ? "One question is ready" : `${ready} questions are ready`}, the others are coming soon: you can already choose them, they will come at the end of your path. The course itself is in French.`,
  "You can change your choice later."
].map(t => `<li>${t}</li>`).join("");
document.body.dataset.view = "toi";
/* The first visit (no path yet): Claudia and Léo say hello here (27 Nov 2026: the welcome page is no longer a stop of its
   own), and the way on names the first question. vers_choix / bienvenue are no longer recorded; « accueil_choix » is. */
const first = !saved.questions.length;
{ const h = document.getElementById("hello"); if (h) h.hidden = !first; }   // the hello is on choisir.html only
if (first && document.getElementById("hello")) DEEP.log("accueil_choix", "vu", "choisir");
render();
