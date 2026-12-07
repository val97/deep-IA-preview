/* DEEP IA · a teacher's progress follows her to any computer (2 Dec 2026).
   The site keeps everything in this browser (localStorage keys « deep:… »: the path, the ticks, where she stopped in each
   activity). When she is signed in (connexion.html), this file copies each change to the server (/api/state) and, on every
   page, brings back what changed elsewhere. Signed out, it does nothing and the site works as before.
   build_site.py puts it first in every page, before the scripts that read the saved progress. */
(function () {
  /* ---- languages (3 Dec 2026): the French site at the root, the others in a folder of the same name (it/, built by
     site/i18n.py). This file sits at the root of each tree, so its own address tells where each language lives. ---- */
  const LANGS = ["fr", "it", "en", "de"];   // 7 Dec 2026: English is a tree of its own too (en/), no longer one page; German (de/) the same day
  const here = LANGS.includes(document.documentElement.lang) ? document.documentElement.lang : "fr";
  const tree = new URL("./", document.currentScript.src).href;              // …/ or …/it/
  const frRoot = here === "fr" ? tree : new URL("../", tree).href;
  const rootOf = l => l === "fr" ? frRoot : frRoot + l + "/";
  window.DEEP_LANG = {
    lang: here, langs: LANGS, api: frRoot + "api/",
    url: l => rootOf(l) + location.href.slice(tree.length),                   // this page in another language
    go(l) { try { localStorage.setItem("deep:lang", l); } catch {} location.href = this.url(l); }
  };
  if (window.top === window) {                                                // her choice is remembered: same page, her language
    let pref = ""; try { pref = localStorage.getItem("deep:lang") || ""; } catch {}
    if (pref && pref !== here && LANGS.includes(pref) && !/[?&]lang=/.test(location.search)) { location.replace(DEEP_LANG.url(pref)); return; }
  }

  if (window.top !== window) return;                      // the activities, inside the player's frame: the player does it

  /* ---- the research rows (4 Dec 2026): never sent once and forgotten. deep-api.js and parcours.js hand each batch to
     DEEP_OUTBOX, which keeps it in this browser (« deep:sync:outbox ») until the back end answers 2xx (stored) or 400 (bad
     batch, of no use to send again). Network down, server error, refused origin, session expired: kept and sent again on
     the next page, when the network comes back, or after a minute. Each batch has an id (b), so a batch sent twice is
     stored once. Kept 14 days at most, 1000 batches at most. ---- */
  window.DEEP_OUTBOX = (function () {
    const KEY = "deep:sync:outbox", DAYS = 14, MAX = 1000;
    const LOG = DEEP_LANG.api + "log";
    const read = () => { try { return JSON.parse(localStorage.getItem(KEY) || "[]"); } catch { return []; } };
    const write = l => { try { l.length ? localStorage.setItem(KEY, JSON.stringify(l)) : localStorage.removeItem(KEY); } catch {} };
    const fresh = l => l.filter(x => Date.now() - x.at < DAYS * 864e5).slice(-MAX);
    let busy = false, timer = null;
    const drop = b => write(read().filter(x => x.b !== b));
    async function pump() {
      if (busy || /\.github\.io$/.test(location.hostname)) return;
      busy = true; clearTimeout(timer); timer = null;
      let failed = false;
      for (const x of fresh(read())) {
        try {
          const r = await fetch(LOG, { method: "POST", body: x.body, headers: { "Content-Type": "application/json" }, credentials: "same-origin", keepalive: x.body.length < 60000 });
          if (r.ok || r.status === 400) drop(x.b); else { failed = true; break; }
        } catch { failed = true; break; }
      }
      busy = false;
      if (failed) timer = setTimeout(pump, 60000);
    }
    function add(payload) {
      const b = Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
      const body = JSON.stringify({ ...payload, b });
      write(fresh([...read(), { b, at: Date.now(), body }]));
      pump();
    }
    /* leaving the page: a last try with sendBeacon; the batches stay kept until a page sees them stored */
    addEventListener("pagehide", () => {
      if (/\.github\.io$/.test(location.hostname)) return;
      for (const x of read().slice(-20)) try { navigator.sendBeacon && navigator.sendBeacon(LOG, new Blob([x.body], { type: "application/json" })); } catch {}
    });
    addEventListener("online", pump);
    setTimeout(pump, 1500);
    return { add, pump, count: () => read().length };
  })();

  if (/\.github\.io$/.test(location.hostname)) return;    // the GitHub preview has no back end: no sign-in there
  let LS; try { LS = window.localStorage; if (!LS) return; } catch { return; }
  const API = DEEP_LANG.api;                                  // one back end for every language
  const P = Storage.prototype, set0 = P.setItem, rem0 = P.removeItem, get = k => P.getItem.call(LS, k);
  const NO_CODE = "sans-code";
  const json = (k, d) => { try { return JSON.parse(get(k) || "") ?? d; } catch { return d; } };
  let who = json("deep:who", null);                          // { pid, email } when signed in
  const synced = k => typeof k === "string" && k.startsWith("deep:") && !/^deep:(who|code|sync|relecture)/.test(k);

  /* ---- sending: every change, gathered for a second, then sent; kept for later if the network is down ---- */
  /* 4 Dec 2026: a change leaves « pending » only once the server said it is stored. Leaving the page, sendBeacon makes a
     last try but cannot tell: the changes stay pending and the next page sends them again (the server keeps one value per key). */
  let pending = json("deep:sync:pending", {}), timer = null, inflight = null;
  const keepPending = () => { try { Object.keys(pending).length ? set0.call(LS, "deep:sync:pending", JSON.stringify(pending)) : rem0.call(LS, "deep:sync:pending"); } catch {} };
  function flush(leaving) {
    clearTimeout(timer); timer = null;
    if (!who || !Object.keys(pending).length) return Promise.resolve();
    const items = { ...pending }, body = JSON.stringify({ items });
    if (leaving) { try { navigator.sendBeacon && navigator.sendBeacon(API + "state", new Blob([body], { type: "application/json" })); } catch {} return Promise.resolve(); }
    if (inflight) return inflight.then(() => flush());
    inflight = fetch(API + "state", { method: "POST", body, headers: { "Content-Type": "application/json" }, credentials: "same-origin", keepalive: body.length < 60000 })
      .then(r => {
        if (r.status === 401) return lost();
        if (!r.ok) throw new Error(r.status);
        for (const k in items) if (pending[k] === items[k]) delete pending[k];   // a newer change made meanwhile stays
        keepPending();
      })
      .catch(() => { if (!timer) timer = setTimeout(flush, 30000); })
      .finally(() => { inflight = null; });
    return inflight;
  }
  const queue = (k, v) => { pending[k] = v; keepPending(); if (!timer) timer = setTimeout(flush, 1000); };
  P.setItem = function (k, v) { set0.call(this, k, v); if (this === LS && who && synced(k)) queue(k, String(v)); };
  P.removeItem = function (k) { rem0.call(this, k); if (this === LS && who && synced(k)) queue(k, null); };
  addEventListener("pagehide", () => flush(true));
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") flush(true); });
  addEventListener("online", () => flush());

  /* ---- receiving: what changed on another computer since the last time ---- */
  const getState = since => fetch(API + "state" + (since ? "?since=" + encodeURIComponent(since) : ""), { credentials: "same-origin", cache: "no-store" })
    .then(r => { if (r.status === 401) { lost(); return null; } return r.ok ? r.json() : null; });
  function apply(d) {
    let changed = false;
    for (const [k, v] of Object.entries(d.items || {})) {
      if (k in pending || get(k) === v) continue;          // a change of hers not sent yet wins
      set0.call(LS, k, v); changed = true;
    }
    set0.call(LS, "deep:sync:at", d.now);
    return changed;
  }
  function pull() {
    getState(get("deep:sync:at")).then(d => {
      if (!d || !apply(d)) return;
      // something new arrived just as the page opened: show it (once), rather than the old state
      if (performance.now() < 4000 && !sessionStorage.getItem("deep:sync:reloaded")) { sessionStorage.setItem("deep:sync:reloaded", "1"); location.reload(); }
    }).catch(() => {});
  }
  try { sessionStorage.removeItem("deep:sync:reloaded"); } catch {}

  /* ---- signing in and out (connexion.html) ---- */
  function lost() {                                          // the server no longer knows her (signed out elsewhere, or expired)
    who = null; pending = {}; keepPending();
    rem0.call(LS, "deep:who"); rem0.call(LS, "deep:sync:at"); set0.call(LS, "deep:code", NO_CODE);
  }
  async function signIn(me) {
    who = { pid: me.pid, email: me.email };
    set0.call(LS, "deep:who", JSON.stringify(who));
    set0.call(LS, "deep:code", me.pid);
    const d = await getState("");                            // everything she has, from any computer
    if (d) apply(d);
    // what she did here before signing in (« sans code ») becomes hers, unless she already has it
    const keys = []; for (let i = 0; i < LS.length; i++) keys.push(LS.key(i));
    for (const k of keys) {
      if (!k || !k.includes(":" + NO_CODE)) continue;
      const mine = k.replace(":" + NO_CODE, ":" + me.pid);
      if (get(mine) == null) LS.setItem(mine, get(k));
    }
    flush();
  }
  async function signOut() {
    await flush();
    try { await fetch(API + "auth/logout", { method: "POST", credentials: "same-origin" }); } catch {}
    const pid = who && who.pid;
    if (pid) for (let i = LS.length - 1; i >= 0; i--) { const k = LS.key(i); if (k && k.includes(":" + pid)) rem0.call(LS, k); }
    lost();
  }

  window.DEEP_SYNC = { API, who: () => who, signIn, signOut, flush };
  if (who) { pull(); if (Object.keys(pending).length) flush(); }   // changes the last page could not confirm
})();
