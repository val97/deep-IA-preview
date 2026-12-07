/* DEEP site · a small stand-in for Moodle's SCORM 1.2 API.
   The activities (shared/shell.js) look for window.API in the page around them. The player (play.html) defines it here:
   - what an activity saves (progress, status) is kept in the browser (localStorage), per participant code and activity,
     so a teacher who comes back finds their progress;
   - every value the activity sets (answers, interactions, status, time) is also sent to the back end (api/log), with the code,
     the activity and the time, and stored by the back end (backend/, table Event) when she is signed in.
   Nothing here needs changes in the activities. */
(function () {
  const LOG = (window.DEEP_LANG ? DEEP_LANG.api : new URL("api/", document.currentScript.src).href) + "log";   // the Django back end (2 Dec 2026)
  const LANG = window.DEEP_LANG ? DEEP_LANG.lang : "fr";   // which version she saw (3 Dec 2026)
  const CODE_KEY = "deep:code";
  /* A first visit straight to an activity (a shared link): no code yet. She is a visitor (« sans code », as DEEP.guest()
     sets it on the other pages), so her progress is kept under the key she will find again (4 Dec 2026). */
  const code = (() => { try { let c = localStorage.getItem(CODE_KEY); if (!c) localStorage.setItem(CODE_KEY, c = "sans-code"); return c; } catch { return "sans-code"; } })();
  const params = new URLSearchParams(location.search);
  const act = params.get("a") || "";
  const stateKey = `deep:state:${code}:${act}`;
  /* The data's version (4 Dec 2026): 2 = answers as ids (see the activities' « id » fields), one row per value per opening.
     It goes with every batch and in the saved state, so rows and saved progress of an older version can be told apart. */
  const DATA_VERSION = 2;
  try {   // progress saved under an empty code by the old player (a first visit through a direct link): moved to « sans code »
    const old = `deep:state::${act}`, kept = localStorage.getItem(old);
    if (kept != null && code === "sans-code" && localStorage.getItem(stateKey) == null) localStorage.setItem(stateKey, kept);
    if (kept != null) localStorage.removeItem(old);
  } catch {}
  const session = Math.random().toString(36).slice(2, 10);   // one id per opening of the activity

  /* The activities log ids (option numbers, card files, letters), the same in every language (4 Dec 2026); the « lang »
     of each batch tells which site she saw. Free text (open questions) stays as she wrote it. */

  let state = {};
  try { state = JSON.parse(localStorage.getItem(stateKey) || "{}"); } catch { state = {}; }
  let queue = [];

  const save = () => { try { state._v = DATA_VERSION; localStorage.setItem(stateKey, JSON.stringify(state)); } catch {} };
  const send = () => {
    if (code === "sans-code") { queue = []; return; }   // « Découvrir sans code »: progress stays in this browser, nothing is sent
    if (!queue.length) return;
    const payload = { code, act, session, lang: LANG, dv: DATA_VERSION, events: queue };
    queue = [];
    if (window.DEEP_OUTBOX) return DEEP_OUTBOX.add(payload);   // kept and sent again until stored (deep-sync.js, 4 Dec 2026)
    const body = JSON.stringify(payload);
    try {
      if (!navigator.sendBeacon || !navigator.sendBeacon(LOG, new Blob([body], { type: "application/json" })))
        fetch(LOG, { method: "POST", body, headers: { "Content-Type": "application/json" }, keepalive: true }).catch(() => {});
    } catch {}
  };

  /* What is logged (4 Dec 2026):
     - a value is logged once per opening of the activity: the same answer given again on another day is logged again
       (before, a value equal to the saved one was skipped, so a redo with the same answers left no rows);
     - the time (session_time, total_time, set every minute by the activities) only once, its last value, when she leaves. */
  const TIME = /^cmi\.core\.(session_time|total_time)$/;
  const logged = {}, lastTime = {};
  const flushTime = () => {
    for (const k in lastTime) queue.push({ k, v: lastTime[k], t: new Date().toISOString() });
    for (const k in lastTime) delete lastTime[k];
  };
  addEventListener("pagehide", () => { flushTime(); save(); send(); });

  window.API = {
    LMSInitialize() {
      if (!state["cmi.core.lesson_status"]) state["cmi.core.lesson_status"] = "not attempted";
      queue.push({ k: "open", v: "", t: new Date().toISOString() });
      send();
      return "true";
    },
    LMSGetValue(k) {
      if (k === "cmi.core.student_id" || k === "cmi.core.student_name") return code;
      if (k === "cmi.interactions._count") return String(state["_count"] || 0);
      return state[k] == null ? "" : String(state[k]);
    },
    LMSSetValue(k, v) {
      v = String(v);
      const m = /^cmi\.interactions\.(\d+)\.id$/.exec(k);
      if (m) state["_count"] = Math.max(state["_count"] || 0, +m[1] + 1);
      state[k] = v;
      if (k === "cmi.suspend_data") return "true";            // suspend_data stays in the browser
      if (TIME.test(k)) { lastTime[k] = v; return "true"; }   // sent once, when she leaves
      if (logged[k] === v) return "true";                     // already logged in this opening
      logged[k] = v;
      queue.push({ k, v, t: new Date().toISOString() });
      return "true";
    },
    LMSCommit() { save(); send(); return "true"; },
    LMSFinish() { save(); flushTime(); queue.push({ k: "close", v: "", t: new Date().toISOString() }); send(); return "true"; },
    LMSGetLastError: () => "0", LMSGetErrorString: () => "", LMSGetDiagnostic: () => ""
  };
})();
