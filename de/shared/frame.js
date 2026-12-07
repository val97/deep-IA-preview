/* DEEP IA · the page frame (H2), shared by every page that opens in the player. Needs shared/shell.js (tracking) and
   shared/frame.css. The page holds   <main class="stage"><section class="tutor" id="tutor"></section><section class="desk">…</section></main>
   and calls
     const frame = Frame.init({ guide: "Anne", pose: "anne", steps: ["La vidéo · 4 min", "La frise", …], now: 1, narrow: true });
     frame.talk({ pose: "salue", say: "…", more: "…", keep: ["…"], replies: [[label, action, go?], …] })
         pose  = a picture bienvenue/images/<pose>-<name>.png (salue, montre, pense, debout…)
         say   = the big line (may hold <em> and <u>); more = text under it (a line, or paragraphs <p>…</p>); keep = a list of key points
         replies = what you can say to the guide: [label, action] chips under her text (action = a function, or an address)
                   [label, action, true] = the way on: the one mint button, always bottom-right of the desk (since 26 Nov 2026)
         wait  = a label for that button while it is not yet available (shown greyed out); lead = a few words before the chips
     frame.aside(true / false)   the guide's column folds away / comes back
     frame.status(text)          a screen reader reads this aloud (the result of a move: « Juste ! »…), nothing is shown
     frame.steps(now, state)     redraws the step line: state(k) → { done, can } (can = a button that calls onStep(k))
   steps may also be objects { mark: "?", label: "Pourquoi" } (mark = what the circle shows); onStep(k) is optional.
   back: "<address of the page before>" = the second page of a pair (the cards after the video, the texte à trous after the
   slides…): the step « 1 » becomes a link to it, and a back arrow sits left of the mint button (user, 30 Nov 2026).
   look: "champs" = the « Pleins champs · clair et vert » look (frame.css, 26 Nov 2026); "champs toi" = the same on pale lilac, for the
   teacher's own pages (video, slides, cards, quiz; 27 Nov 2026); ask: "Une question ?" = in that look, when
   a talk has a « lead » and several things to ask, they sit behind one button with this label (it opens and closes them).
     frame.scorm                 the tracking (get, set, commit, record), as in Shell.init
   Texts with French spaces: write them with &nbsp; before : ; ? ! » and after «. */
const Frame = (() => {
  /* ---- Keeping the keyboard's place (4 Dec 2026, accessibility review S2) ----
     The games redraw their board after each move (innerHTML), and the guide's buttons are made anew at each line, so the
     focused control vanished and focus fell back to the top of the page. Here, once for every page: when the control that had
     focus is gone, the same control in the new drawing gets it (same id or same data-… attributes), else the way on, else the
     first control of the part that was redrawn. A mouse user sees nothing (no focus ring after a click). */
  let lastFocus = null;
  const keyOf = el => el.id ? `#${CSS.escape(el.id)}` : el.tagName.toLowerCase() + [...el.attributes]
    .filter(a => a.name.startsWith("data-") && a.value.length < 80).map(a => `[${a.name}="${CSS.escape(a.value)}"]`).join("");
  document.addEventListener("focusin", e => {
    const el = e.target; if (!(el instanceof Element) || el === document.body) return;
    lastFocus = { el, key: keyOf(el), host: el.parentElement?.closest("[id]") };
  });
  const FOCUSABLE = 'button:not(:disabled), a[href], input:not(:disabled), select, textarea, [tabindex="0"], video[controls]';
  new MutationObserver(() => {
    const f = lastFocus;
    if (!f || f.el.isConnected || (document.activeElement && document.activeElement !== document.body)) return;
    const same = f.key && !/^[a-z]+$/.test(f.key) ? document.querySelector(f.key) : null;
    const host = f.host?.isConnected ? f.host : null;
    const to = (same && same.matches(FOCUSABLE) && same) || document.querySelector("#f-next:not(:disabled)") || host?.querySelector(FOCUSABLE);
    if (to) { to.focus({ preventScroll: true }); lastFocus = { el: to, key: keyOf(to), host: to.parentElement?.closest("[id]") }; }
  }).observe(document.documentElement, { childList: true, subtree: true });

  const POSES = new URL("../bienvenue/images/", document.currentScript.src);
  /* where the body's centre line is in each pose picture, as a share of the picture's height (between the centre of the head
     and the centre of the legs; measured 26 Nov 2026 from the pictures; the new pictures of 7 Dec 2026 measured again): the figure is placed on it, so changing pose never moves her */
  const CENTER = { "anne-debout": .152, "anne-montre": .358, "anne-pense": .144, "anne-salue": .217,
                   "claudia-ouvre": .227, "claudia-pense": .135, "claudia-pointe": .148, "claudia-salue": .239,
                   "leo-montre": .438, "leo-ouvre": .296, "leo-pense": .153,
                   "tomas-debout": .164, "tomas-ouvre": .394, "tomas-pense": .138, "tomas-pointe": .157, "tomas-salue": .209 };
  /* « La vidéo » → « Revenir à la vidéo », « Le texte » → « Revenir au texte », « Les diapositives » → « Revenir aux diapositives » */
  const toPrevFr = label => { const l = label.split("·")[0].replace(/&nbsp;/g, " ").trim(), m = l.match(/^(Les|Le|La|L’)\s*(.*)$/);
    return !m ? `Revenir à ${l}` : `Revenir ${{ Le: "au ", La: "à la ", Les: "aux ", "L’": "à l’" }[m[1]]}${m[2]}`; };   //
  /* in Italian (3 Dec 2026): « Il video » → « Torna al video », « Le diapositive » → « Torna alle diapositive » */
  const toPrevIt = label => { const l = label.split("·")[0].replace(/&nbsp;/g, " ").trim(), m = l.match(/^(Il|Lo|La|I|Gli|Le|L’)\s*(.*)$/);
    return !m ? `Torna a ${l}` : `Torna ${{ Il: "al ", Lo: "allo ", La: "alla ", I: "ai ", Gli: "agli ", Le: "alle ", "L’": "all’" }[m[1]]}${m[2]}`; };
  /* in English (7 Dec 2026): « The video » → « Back to the video » */
  const toPrevEn = label => { const l = label.split("·")[0].replace(/&nbsp;/g, " ").trim(); return `Back to ${l.replace(/^The /, "the ")}`; };
  /* in German (7 Dec 2026): « Das Video » → « Zurück zum Video », « Die Folien » → « Zurück zu den Folien » (the plurals of
     the site end in -en: Folien, Karten), « Die Frise » → « Zurück zur … » */
  const toPrevDe = label => { const l = label.split("·")[0].replace(/&nbsp;/g, " ").trim(), m = l.match(/^(Der|Das|Die)\s+(.*)$/);
    return !m ? `Zurück zu ${l}` : `Zurück ${m[1] !== "Die" ? "zum " : /en$/.test(m[2]) ? "zu den " : "zur "}${m[2]}`; };
  const toPrev = { it: toPrevIt, en: toPrevEn, de: toPrevDe }[document.documentElement.lang] || toPrevFr;
  const ARROW = '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';

  function init({ guide = "Anne", pose = "anne", steps = [], now = 1, narrow = false, onStep = null, look = "", ask = "", back = "" } = {}) {
    const tutor = document.getElementById("tutor");
    /* a page heading for screen readers, the page's title (4 Dec 2026, accessibility review S7) */
    if (!document.querySelector("h1") && document.title) document.body.insertAdjacentHTML("afterbegin", `<h1 class="sr">${document.title.replace(/</g, "&lt;")}</h1>`);
    document.body.classList.toggle("narrow", narrow);
    if (look) document.body.classList.add(...look.split(" "));   // "champs", or "champs toi" for the teacher's own pages
    tutor.setAttribute("aria-label", guide);
    const stepHTML = (at, state) => steps.map((s, i) => {
      const k = i + 1, mark = s.mark ?? k, label = s.label ?? s, st = state(k), cls = k === at ? "on" : st.done ? "done" : "";
      const inner = `<i>${mark}</i>${k === at ? `<span>${label}</span>` : `<span class="sr">${label}</span>`}`;
      if (back && k < at) return `${i ? "<b></b>" : ""}<a class="${cls}" href="${back}" target="_top" title="${toPrev(label)}">${inner}</a>`;   // the page before
      return `${i ? "<b></b>" : ""}${k !== at && st.can && onStep ? `<button type="button" class="${cls}" data-step="${k}">${inner}</button>` : `<span class="${cls}"${k === at ? ' aria-current="step"' : ""}>${inner}</span>`}`;
    }).join("");
    tutor.innerHTML = `
      ${steps.length ? `<nav class="stepline${steps.length > 7 ? " many" : ""}" id="f-steps" aria-label="Die Schritte">${stepHTML(now, k => ({ done: k < now, can: false }))}</nav>` : ""}
      <div class="bubble"><span class="who"><img class="mini" id="f-mini" alt="">${guide}</span><h2 class="say" id="f-say"></h2><div class="more" id="f-more"></div><ul class="keep" id="f-keep"></ul><div class="replies" id="f-replies"></div></div>
      <div class="guide" aria-hidden="true"><img id="f-guide" alt=""></div>`;
    const $ = id => document.getElementById(id);
    /* one small area that a screen reader reads aloud when it changes: the guide's new line, the result of a move (4 Dec 2026,
       accessibility review S8). Outside the guide's column, which is hidden while she steps aside. */
    if (!$("f-status")) document.body.insertAdjacentHTML("beforeend", '<p class="sr" id="f-status" aria-live="polite"></p>');
    const status = text => { const s = $("f-status"); s.textContent = ""; requestAnimationFrame(() => { s.textContent = String(text || "").replace(/\s+/g, " ").trim(); }); };

    const btn = ([label, action]) => {
      const b = document.createElement(typeof action === "string" ? "a" : "button");
      b.innerHTML = label;
      if (typeof action === "string") { b.href = action; b.target = "_top"; }
      else { b.type = "button"; b.addEventListener("click", action); }
      return b;
    };
    // the way on: one mint button, always in the same place (bottom-right of the desk); greyed out while the step is not done
    function setNext(go, wait) {
      document.getElementById("f-next")?.remove();
      if (!go && !wait) return;
      const b = go ? btn(go) : Object.assign(document.createElement("button"), { type: "button", disabled: true, innerHTML: wait });
      b.id = "f-next"; b.className = "f-next"; b.insertAdjacentHTML("beforeend", ARROW);
      (document.querySelector(".stage") || document.body).appendChild(b);   // in the stage, not the window: Safari once drew it at the top left (30 Nov 2026)
      placePrev();
    }
    /* the way back to the page before (second page of a pair): an arrow left of the mint button, as in the activities */
    const prevLabel = back ? toPrev(String(steps[0]?.label ?? steps[0] ?? "")) : "";
    function placePrev() {
      if (!back) return;
      let a = document.getElementById("f-prev");
      if (!a) {
        a = Object.assign(document.createElement("a"), { id: "f-prev", className: "f-prev", href: back, target: "_top", title: prevLabel,
          innerHTML: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 14L4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/></svg>' });
        a.setAttribute("aria-label", prevLabel);
        (document.querySelector(".stage") || document.body).appendChild(a);
      }
      const f = document.getElementById("f-next"), st = (document.querySelector(".stage") || document.body).getBoundingClientRect();
      a.style.right = f && f.offsetParent ? `${Math.round(st.right - f.getBoundingClientRect().left + 10)}px` : "";
    }
    addEventListener("resize", placePrev);
    /* The figure's top: fixed (frame.css, 44%), lowered only if a bubble would cover her face, and never raised again, so in
       practice it settles on the first (longest) screen and stays put (UI review, 26 Nov 2026).
       Since the narrower column (26 Nov 2026): the place she keeps is lowered at most to 52% of the column. A longer bubble
       (a story, the end summary) lowers her for that screen only; the next screens find her back in her place. */
    let low = 0;
    function keepClear() {
      const g = tutor.querySelector(".guide"), b = tutor.querySelector(".bubble");
      if (!g || !b || document.body.classList.contains("aside")) return;
      if (document.body.classList.contains("champs")) {   // « champs »: the guide keeps one place on every screen (user, 27 Nov 2026)
        /* … but a long text (the end summary on a short screen) no longer hides her face (her screenshot, 30 Nov 2026): she
           steps out of the column for that screen and comes in small beside her name; the next screen finds her back. */
        document.body.classList.remove("crowded");
        if (document.body.classList.contains("toi"))   // the teacher's own pages only: in the activities she stays as she is
          document.body.classList.toggle("crowded", b.getBoundingClientRect().bottom > g.getBoundingClientRect().top + 12);   // the text runs into her place
        return;
      }
      const need = b.getBoundingClientRect().bottom - tutor.getBoundingClientRect().top + 10;
      g.style.top = "";
      const cap = tutor.clientHeight * .52;
      if (need <= cap) low = Math.max(low, need);
      const top = Math.max(g.offsetTop, low, need);
      if (top > g.offsetTop) g.style.top = `${top}px`;
    }
    addEventListener("resize", () => { low = 0; keepClear(); });
    function talk({ pose: p = "salue", say = "", more = "", keep = [], replies = [], wait = "", lead = "" }) {
      const img = $("f-guide"), src = new URL(`${pose}-${p}.png`, POSES).href;
      if (img.src !== src) { img.src = src; $("f-mini").src = src; img.addEventListener("load", () => requestAnimationFrame(keepClear), { once: true }); }
      img.style.setProperty("--c", CENTER[`${pose}-${p}`] ?? .25);
      requestAnimationFrame(keepClear);
      const s = $("f-say"); s.innerHTML = say; s.classList.remove("anim"); void s.offsetWidth; s.classList.add("anim");
      status(s.textContent);   // read aloud once by a screen reader (the bubble itself is no longer live: S8)
      s.classList.toggle("long", s.textContent.length > 70);   // a long sentence is set smaller (« champs » look), so what follows keeps its place
      $("f-more").innerHTML = more;
      $("f-keep").innerHTML = keep.map(k => `<li>${k}</li>`).join("");
      const asks = replies.filter(r => !r[2]);
      const chips = asks.map(r => { const b = btn(r); b.className = "chip"; return b; });
      if (ask && lead && chips.length > 1) {   // one door for the asides: « Une question ? » opens the list, a choice (or a second click) closes it
        const list = Object.assign(document.createElement("div"), { className: "asklist", id: "f-asklist", hidden: true }); list.append(...chips);
        const door = Object.assign(document.createElement("button"), { type: "button", className: "askbtn", innerHTML: `${ask}<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>` });
        door.setAttribute("aria-expanded", "false"); door.setAttribute("aria-controls", "f-asklist");
        door.addEventListener("click", () => { list.hidden = !list.hidden; door.setAttribute("aria-expanded", String(!list.hidden)); requestAnimationFrame(keepClear); });
        $("f-replies").replaceChildren(door, list);
        $("f-replies").classList.add("door");
      } else { $("f-replies").classList.remove("door"); $("f-replies").replaceChildren(...(asks.length && lead ? [Object.assign(document.createElement("span"), { className: "lead", innerHTML: lead })] : []), ...chips); }
      setNext(replies.find(r => r[2]), wait);
    }
    const aside = on => {
      const wasIn = tutor.contains(document.activeElement) || document.activeElement?.id === "f-next";
      document.body.classList.toggle("aside", !!on);
      if (on && wasIn) document.querySelector(".desk")?.querySelector(FOCUSABLE)?.focus({ preventScroll: true });   // the guide stepped aside: on to the work
    };
    const drawSteps = (at, state) => { const nav = $("f-steps"); if (nav) nav.innerHTML = stepHTML(at, state); };
    $("f-steps")?.addEventListener("click", e => { const b = e.target.closest("[data-step]"); if (b) onStep?.(+b.dataset.step); });
    /* Big screens (7 Dec 2026, layout check): on the guide's own screens of an activity (« Pourquoi », « Avant la séance »,
       « Ta séance »), a short content stayed small in a large field. From 1700 px wide, it is enlarged as a whole until it fills
       about 90 % of the height (1.4× at most); measured again when the screen or the content changes. */
    const desk = document.querySelector(".desk");
    let fillRaf = 0;
    function fill() {
      fillRaf = 0;
      if (!desk) return;
      const kids = [...desk.children].filter(k => !k.matches(".under, .f-next, .f-prev, .undo, script, style"));
      kids.forEach(k => k.style.zoom = "");
      /* a step whose game is a little taller than the screen (a tablet held sideways): the game shrinks a little (78 % at
         most) instead of the screen scrolling (7 Dec 2026, layout check) */
      const board = desk.classList.contains("stepdesk") && innerWidth > 760 && innerHeight >= innerWidth * .5 && desk.querySelector(":scope > .board");
      if (board) {
        board.style.zoom = "";
        const over = desk.scrollHeight - desk.clientHeight, h = board.getBoundingClientRect().height;
        if (over > 2 && h > 0) board.style.zoom = Math.max(.78, (h - over - 4) / h).toFixed(3);
        return;
      }
      const guideScreen = document.body.classList.contains("champs") && !document.body.classList.contains("toi") && !desk.classList.contains("stepdesk");   // not the steps: their game has its own size
      if (!guideScreen || innerWidth <= 760) return;
      const cs = getComputedStyle(desk), room = desk.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
      const over = desk.scrollHeight - desk.clientHeight;
      if (over > 2) {   // a little too tall (a tablet held sideways): a little smaller (85 % at most) instead of scrolling
        const total = desk.scrollHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
        kids.forEach(k => k.style.zoom = Math.max(.85, (total - over - 4) / total).toFixed(3));
        return;
      }
      if (innerWidth < 1700) return;
      const shown = kids.filter(k => k.getClientRects().length), gap = parseFloat(cs.rowGap) || 0;
      const used = shown.reduce((s, k) => s + k.getBoundingClientRect().height, 0) + gap * Math.max(0, shown.length - 1);   // the blocks themselves, not the space between them
      if (!used) return;
      const z = Math.min(1.4, room * .9 / used);
      if (z <= 1.08) return;
      const set = v => kids.forEach(k => k.style.zoom = v > 1.08 ? v.toFixed(3) : ""), tooTall = () => desk.scrollHeight - desk.clientHeight > 2;
      set(z);
      if (tooTall()) {   // larger text wraps into more lines, so the guess can be too big: step back until it fits
        let lo = 1, hi = z;
        for (let i = 0; i < 6; i++) { const m = (lo + hi) / 2; set(m); if (tooTall()) hi = m; else lo = m; }
        set(lo);
      }
    }
    const refill = () => { if (!fillRaf) fillRaf = setTimeout(fill, 30); };   // a timer, not an animation frame: it also runs in a frame off screen
    addEventListener("resize", refill);
    if (desk) new MutationObserver(refill).observe(desk, { childList: true, subtree: true, attributes: true, attributeFilter: ["class"] });
    new MutationObserver(refill).observe(document.body, { attributes: true, attributeFilter: ["class"] });
    return { talk, aside, status, steps: drawSteps, scorm: Shell.connect() };
  }
  return { init };
})();
