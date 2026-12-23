"use strict";
// Midnight Imposter: the game's rules and the glue between them and the page.
// Words live in words.js, the look lives in index.html.
(() => {
  const $ = id => document.getElementById(id);
  const MIN_PLAYERS = 3, MAX_PLAYERS = 20;
  const SESSION_MAX_AGE = 3 * 60 * 60 * 1000;      // an unfinished round older than this is not restored
  const SCREENS = ["home", "setup", "deal", "discuss", "result"];
  const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const after = (ms, fn) => setTimeout(fn, calm ? 0 : ms);

  /* ---------- storage that never throws (a sandboxed frame can refuse it) ---------- */
  function area(name) { try { return window[name]; } catch { return null; } }
  const local = area("localStorage"), session = area("sessionStorage");
  function read(store, key, fallback) {
    try { const v = store.getItem("mi." + key); return v === null ? fallback : JSON.parse(v); } catch { return fallback; }
  }
  function write(store, key, value) { try { store.setItem("mi." + key, JSON.stringify(value)); } catch {} }

  /* ---------- settings ---------- */
  const clamp = n => Math.min(MAX_PLAYERS, Math.max(MIN_PLAYERS, Math.round(Number(n)) || MIN_PLAYERS));
  const allCats = () => CATEGORIES.map(c => c.id);
  function sessionCats() {
    const saved = read(session, "cats", []);
    return Array.isArray(saved) ? saved.filter(id => allCats().includes(id)) : [];
  }
  const settings = {
    players: clamp(read(local, "players", 4)),
    hint: read(local, "hint", true) !== false,
    cats: new Set(sessionCats()),                     // a new visit starts with no category picked; a reload keeps them
    theme: String(read(local, "theme", "")),
    mode: read(local, "mode", "word") === "loc" ? "loc" : "word",   // "word": secret word, "loc": locations and roles
  };
  function saveSettings() {
    write(local, "players", settings.players); write(local, "hint", settings.hint);
    write(session, "cats", [...settings.cats]); write(local, "theme", settings.theme); write(local, "mode", settings.mode);
  }
  const savedUsed = read(local, "used", []);
  const used = new Set(Array.isArray(savedUsed) ? savedUsed : []);

  /* ---------- the round ---------- */
  let screen = "home";
  let round = null;      // { word, cat, hint, n, imposter, starter, i, revealed }
  let shown = false;     // is the current player's card face up?
  let busy = false;      // a card is on its way out

  function rand(n) {     // uniform whole number in [0, n)
    const c = window.crypto;
    if (!c || !c.getRandomValues) return Math.floor(Math.random() * n);
    const limit = Math.floor(0x100000000 / n) * n, buf = new Uint32Array(1);
    do c.getRandomValues(buf); while (buf[0] >= limit);
    return buf[0] % n;
  }
  function pickWord() {
    const all = [];
    for (const c of CATEGORIES) {
      if (!settings.cats.has(c.id)) continue;
      for (const entry of c.words) {
        const [word, ...hints] = entry.split("|");
        all.push({ word, hints, cat: c.name });
      }
    }
    let pool = all.filter(w => !used.has(w.word));
    if (!pool.length) {                             // everything has been played: start over
      const last = round && round.word;
      for (const w of all) used.delete(w.word);
      pool = all.length > 1 ? all.filter(w => w.word !== last) : all;
    }
    const w = pool[rand(pool.length)];
    const pick = { word: w.word, cat: w.cat, hint: w.hints.length ? w.hints[rand(w.hints.length)] : null };
    used.add(pick.word); write(local, "used", [...used]);
    return pick;
  }
  function pickLocation() {
    let pool = LOCATIONS.filter(l => !used.has("loc:" + l.name));
    if (!pool.length) {                             // every location has been played: start over
      const last = round && round.word;
      for (const l of LOCATIONS) used.delete("loc:" + l.name);
      pool = LOCATIONS.filter(l => l.name !== last);
    }
    const pick = pool[rand(pool.length)];
    used.add("loc:" + pick.name); write(local, "used", [...used]);
    return pick;
  }
  function shuffled(list) {
    const out = list.slice();
    for (let k = out.length - 1; k > 0; k--) { const j = rand(k + 1); [out[k], out[j]] = [out[j], out[k]]; }
    return out;
  }
  function newRound() {
    const n = settings.players, imposter = rand(n), starter = rand(n);
    if (settings.mode === "loc") {
      const loc = pickLocation();
      let deck = [];
      const roles = [];
      for (let k = 0; k < n; k++) {
        if (k === imposter) { roles.push(null); continue; }
        if (!deck.length) deck = shuffled(loc.roles);
        roles.push(deck.pop());
      }
      round = { mode: "loc", word: loc.name, cat: "Location", hint: null, roles, n, imposter, starter, i: 0, revealed: false };
      return;
    }
    const pick = pickWord();
    round = { mode: "word", word: pick.word, cat: pick.cat, hint: settings.hint ? pick.hint : null, n, imposter, starter, i: 0, revealed: false };
  }
  const spy = () => round && round.mode === "loc";   // the odd one out is called the spy in Locations
  function validRound(r) {
    return !!r && typeof r.word === "string" && typeof r.cat === "string" && Number.isInteger(r.n) &&
      r.n >= MIN_PLAYERS && r.n <= MAX_PLAYERS && Number.isInteger(r.imposter) && r.imposter >= 0 && r.imposter < r.n &&
      Number.isInteger(r.starter) && r.starter >= 0 && r.starter < r.n && Number.isInteger(r.i) && r.i >= 0 && r.i <= r.n &&
      (r.mode !== "loc" || (Array.isArray(r.roles) && r.roles.length === r.n));
  }

  /* ---------- moving between screens ---------- */
  function go(id) {
    screen = id;
    for (const s of SCREENS) { const el = $(s); el.classList.toggle("active", s === id); el.inert = s !== id; }
    document.body.dataset.screen = id;
    document.body.dataset.tone = $(id).dataset.tone || "ink";
    paintChrome();
    write(session, "state", { screen, round, t: Date.now() });
  }
  function paintChrome() {                          // browser bar follows the screen colour
    const tone = document.body.dataset.tone;
    const colour = getComputedStyle(document.documentElement).getPropertyValue("--" + tone).trim();
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta && colour) meta.setAttribute("content", colour);
  }

  /* ---------- the page ---------- */
  function el(tag, cls, text, data) {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text != null) node.textContent = text;
    if (data) node.setAttribute(data, "");
    return node;
  }
  function fit(node, max) {                         // largest size (up to max) at which no word has to break
    let size = max;
    node.style.fontSize = size + "px";
    while (size > 18 && node.scrollWidth > node.clientWidth + 1) node.style.fontSize = (size -= 2) + "px";
  }
  const view = {
    setup() {
      $("count").textContent = settings.players;
      $("minus").disabled = settings.players <= MIN_PLAYERS;
      $("plus").disabled = settings.players >= MAX_PLAYERS;
      $("hint").setAttribute("aria-checked", String(settings.hint));
      const n = settings.cats.size;
      $("catCount").textContent = n === CATEGORIES.length ? "All" : n + " of " + CATEGORIES.length;
      $("allBtn").textContent = n === CATEGORIES.length ? "Clear" : "Select all";
      const ready = settings.mode === "loc" || n > 0;
      $("startBtn").disabled = !ready;
      $("startBtn").textContent = ready ? "Deal the cards" : "Pick a category";
      $("setup").dataset.mode = settings.mode;
      for (const b of document.querySelectorAll("#modes [data-mode]")) b.setAttribute("aria-pressed", String(b.dataset.mode === settings.mode));
      for (const b of document.querySelectorAll("#cats .cat")) {
        const on = settings.cats.has(b.dataset.id);
        b.classList.toggle("on", on); b.setAttribute("aria-pressed", String(on));
      }
      for (const b of document.querySelectorAll("#themes [data-theme-id]")) b.setAttribute("aria-pressed", String(b.dataset.themeId === settings.theme));
    },
    player() {                                      // face-down card for the player whose turn it is
      $("num").textContent = round.i + 1;
      $("back").replaceChildren();
      $("card").classList.remove("open");
      $("card").setAttribute("aria-label", "Player " + (round.i + 1) + ": tap to reveal your card");
      $("nextBtn").classList.add("hide");
      $("nextBtn").textContent = round.i === round.n - 1 ? "Hide & start" : "Hide & pass on";
      const dots = [];
      for (let k = 0; k < round.n; k++) dots.push(el("i", k < round.i ? "done" : k === round.i ? "now" : ""));
      $("dots").replaceChildren(...dots);
    },
    role(r) {                                       // turn the card face up
      const back = $("back");
      back.dataset.role = r.imposter ? "imposter" : "civilian";
      if (r.imposter) {
        back.replaceChildren(
          el("div", "label", "You are the"), el("div", "word imp", r.spy ? "Spy" : "Imposter"));
        if (r.hint) back.append(el("div", "hint", r.hint, "data-hint"));
      } else {
        const word = el("div", "word", r.word, "data-word");
        back.replaceChildren(
          el("div", "label cat-tag", r.cat, "data-cat"), ...(r.role ? [] : [el("div", "label", "Secret word")]), word);
        if (r.role) back.append(el("div", "label role-tag", "Your role"), el("div", "hint", r.role, "data-role-name"));
      }
      if (!r.imposter) fit(back.querySelector("[data-word]"), 54);
      $("card").classList.add("open");
      after(450, () => { if (shown) $("nextBtn").classList.remove("hide"); });
    },
    hide(done) {                                    // card flips back and leaves; the next one arrives
      const card = $("card");
      $("nextBtn").classList.add("hide");
      card.classList.remove("open"); card.classList.add("out");
      after(380, () => {
        $("back").replaceChildren();
        done();
        card.classList.add("pre"); card.classList.remove("out");
        void card.offsetWidth;
        card.classList.remove("pre");
      });
    },
    discuss() {
      $("starter").textContent = round.starter + 1;
      $("revealBtn").textContent = spy() ? "Reveal the spy" : "Reveal the imposter";
      $("places").hidden = !spy();
      if (spy()) $("placeList").textContent = LOCATIONS.map(l => l.name.replace(/ /g, "\u00a0")).join(" · ");
      $("peekBtn").textContent = spy() ? "Forgot your card? Show cards again" : "Forgot your word? Show cards again";
    },
    sealed() {                                      // the answer, face down
      $("revealCard").classList.remove("open");
      $("impNum").textContent = ""; $("resWord").textContent = ""; $("resCat").textContent = ""; $("resHint").textContent = "";
      $("result").classList.remove("revealed");
    },
    answer() {
      $("impNum").textContent = round.imposter + 1;
      $("resWho").textContent = spy() ? "The spy was" : "The imposter was";
      $("resWhat").textContent = spy() ? "The " : "The word · ";
      $("resCat").textContent = round.cat;
      $("resWord").textContent = round.word; fit($("resWord"), 30);
      $("resHint").textContent = spy() ? "" : round.hint ? "The imposter's hint was “" + round.hint + "”" : "The imposter had no hint";
      $("revealCard").classList.add("open");
      $("result").classList.add("revealed");
    },
  };

  /* ---------- what the buttons do ---------- */
  function deal() {
    if (settings.mode !== "loc" && !settings.cats.size) return;
    newRound(); shown = false; busy = false;
    view.player(); go("deal");
  }
  function reveal() {
    if (screen !== "deal" || shown || busy) return;
    shown = true;
    view.role(round.i === round.imposter ? { imposter: true, hint: round.hint, spy: spy() }
      : { imposter: false, word: round.word, cat: round.cat, role: spy() ? round.roles[round.i] : null });
  }
  function pass() {
    if (screen !== "deal" || !shown || busy) return;
    busy = true;
    view.hide(() => {
      busy = false; shown = false;
      if (!round || screen !== "deal") return;
      round.i++;
      if (round.i < round.n) { view.player(); go("deal"); } else { view.discuss(); go("discuss"); }
    });
  }
  function showAgain() {                            // same word, same imposter: everyone looks again
    if (screen !== "discuss") return;
    round.i = 0; shown = false; busy = false;
    view.player(); go("deal");
  }
  function toReveal() { if (screen !== "discuss") return; view.sealed(); go("result"); }
  function notYet() { if (screen !== "result" || round.revealed) return; go("discuss"); }
  function unseal() {
    if (screen !== "result" || round.revealed) return;
    round.revealed = true; view.answer(); go("result");
  }
  function quit() { round = null; shown = false; busy = false; view.setup(); go("setup"); }
  function step(d) {
    const n = clamp(settings.players + d);
    if (n === settings.players) return;
    settings.players = n; saveSettings(); view.setup();
    const out = $("count"); out.classList.remove("bump"); void out.offsetWidth; out.classList.add("bump");
  }
  function setTheme(id) {
    settings.theme = id; saveSettings();
    if (id) document.documentElement.dataset.theme = id; else delete document.documentElement.dataset.theme;
    view.setup(); paintChrome();
  }
  const press = (id, fn) => $(id).addEventListener("click", fn);
  function tappable(id, fn) {                       // a card that also answers to the keyboard
    $(id).addEventListener("click", fn);
    $(id).addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); fn(); } });
  }

  $("cats").replaceChildren(...CATEGORIES.map(c => {
    const b = el("button", "cat"); b.type = "button"; b.dataset.id = c.id;
    b.append(el("span", "ico", c.icon), el("span", "nm", c.name));
    return b;
  }));
  $("cats").addEventListener("click", e => {
    const b = e.target.closest(".cat"); if (!b) return;
    if (settings.cats.has(b.dataset.id)) settings.cats.delete(b.dataset.id); else settings.cats.add(b.dataset.id);
    saveSettings(); view.setup();
  });
  press("allBtn", () => {
    settings.cats = new Set(settings.cats.size === CATEGORIES.length ? [] : allCats());
    saveSettings(); view.setup();
  });
  for (const b of document.querySelectorAll("#modes [data-mode]")) b.addEventListener("click", () => { settings.mode = b.dataset.mode; saveSettings(); view.setup(); });
  press("minus", () => step(-1)); press("plus", () => step(1));
  press("hint", () => { settings.hint = !settings.hint; saveSettings(); view.setup(); });
  press("startBtn", deal); press("againBtn", deal);
  press("nextBtn", pass); press("peekBtn", showAgain);
  press("revealBtn", toReveal); press("notYetBtn", notYet);
  tappable("card", reveal); tappable("revealCard", unseal);
  for (const b of document.querySelectorAll("[data-go]")) b.addEventListener("click", () => { if (b.dataset.go === "setup") quit(); else go(b.dataset.go); });
  for (const b of document.querySelectorAll("#themes [data-theme-id]")) b.addEventListener("click", () => setTheme(b.dataset.themeId));
  press("howBtn", () => { $("how").classList.add("open"); $("how").inert = false; $("home").inert = true; });
  press("howClose", () => { $("how").classList.remove("open"); $("how").inert = true; $("home").inert = screen !== "home"; });

  /* ---------- start, or pick up where a reload left off ---------- */
  function start(saved) {
    const s = saved && saved.screen ? saved : read(session, "state", null);
    const fresh = s && typeof s.t === "number" && Date.now() - s.t < SESSION_MAX_AGE;
    if (document.querySelector('#themes [data-theme-id="' + settings.theme.replace(/[^\w-]/g, "") + '"]')) setTheme(settings.theme); else settings.theme = "";
    $("how").inert = true;
    view.setup();
    if (s && (fresh || saved) && validRound(s.round) && ["deal", "discuss", "result"].includes(s.screen)) {
      round = s.round;
      if (s.screen === "deal" && round.i < round.n) { view.player(); go("deal"); }
      else if (s.screen === "result") { if (round.revealed) view.answer(); else view.sealed(); go("result"); }
      else { view.discuss(); go("discuss"); }
    } else go(s && (fresh || saved) && s.screen === "setup" ? "setup" : "home");
  }
  const hot = window.claude && window.claude.hot;   // keeps a round alive when the hosted page is updated
  if (hot && hot.snapshot) hot.snapshot(() => ({ screen, round, t: Date.now() }));
  if (hot && hot.ready) hot.ready(start); else start((hot && hot.data) || null);
})();
