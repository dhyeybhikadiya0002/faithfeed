// FaithFeed – front end. No framework, no build step.
// Videos come from videos.json (made by scripts/tag-videos.mjs).
// Everything personal is stored only in this browser (localStorage).

const FAITHS = {
  hindu:     { name: "Hindu",     sym: "🕉️", hello: "Jai Shri Krishna 🙏" },
  jain:      { name: "Jain",      sym: "🪷", hello: "Jai Jinendra 🙏" },
  sikh:      { name: "Sikh",      sym: "<span style=\"font-size:1.45em;line-height:.85\">☬</span>", hello: "Sat Sri Akal 🙏" },
  christian: { name: "Christian", sym: "✝️", hello: "God bless you 🙏" },
  muslim:    { name: "Muslim",    sym: "☪️", hello: "Assalamu Alaikum 🙏" },
  buddhist:  { name: "Buddhist",  sym: "☸️", hello: "Namo Buddhaya 🙏" },
  atheist:   { name: "Atheist / Humanist", sym: "⚛️", hello: "Hello 👋" },
};

// Traditions inside each faith. Users can turn any of them off.
// Must match the list in scripts/tag-videos.mjs.
const TRADITIONS = {
  hindu: { general: "Sanatan (all)", swaminarayan: "Swaminarayan", iskcon: "ISKCON / Hare Krishna", pushtimarg: "Pushtimarg", sai: "Sai Baba", brahmakumaris: "Brahma Kumaris" },
  jain: { general: "All Jain", shvetambar: "Shvetambar", digambar: "Digambar", sthanakvasi: "Sthanakvasi", terapanth: "Terapanth" },
  christian: { general: "All Christian", catholic: "Catholic", protestant: "Protestant", orthodox: "Orthodox" },
  muslim: { general: "All Muslim", sunni: "Sunni", shia: "Shia", sufi: "Sufi" },
  buddhist: { general: "All Buddhist", theravada: "Theravada", mahayana: "Mahayana / Zen", vajrayana: "Tibetan" },
};
const tradOf = (v) => (TRADITIONS[v.religion] && TRADITIONS[v.religion][v.tradition]) ? v.tradition : "general";

// Color palette. Each accent passes 4.5:1 contrast with white text.
const THEMES = {
  bhagva:  { name: "Bhagva",       accent: "#c2410c", bg: "#fff8f3", soft: "#ffeddf", line: "#f3d9c6", thumb: "#fbe3d1" },
  green:   { name: "Green",        accent: "#1e7a46", bg: "#f5fbf7", soft: "#e2f3e8", line: "#cfe7d8", thumb: "#dcefe3" },
  silver:  { name: "Silver",       accent: "#5b6b7f", bg: "#f6f7f9", soft: "#eaedf1", line: "#d9dee5", thumb: "#e3e7ec" },
  royal:   { name: "Royal Blue",   accent: "#2d4fb8", bg: "#f6f8ff", soft: "#eaf0ff", line: "#d6def5", thumb: "#e1e8fb" },
  kumkum:  { name: "Kumkum Red",   accent: "#b3262e", bg: "#fff6f6", soft: "#fde6e7", line: "#f2d2d4", thumb: "#f8e0e1" },
  maroon:  { name: "Maroon",       accent: "#8e2b3a", bg: "#fbf6f7", soft: "#f5e5e8", line: "#e9d3d7", thumb: "#f0dfe2" },
  teal:    { name: "Peacock Teal", accent: "#0f6e78", bg: "#f4fbfb", soft: "#e3f3f4", line: "#cfe6e8", thumb: "#dcefef" },
  pink:    { name: "Lotus Pink",   accent: "#b0306a", bg: "#fff7fa", soft: "#fbe8f0", line: "#f2d3e1", thumb: "#f8e1eb" },
  indigo:  { name: "Indigo",       accent: "#5b46b0", bg: "#f8f6ff", soft: "#efebfc", line: "#ddd6f3", thumb: "#e8e3fa" },
};
// Default color for each faith. Used until the user picks a color in Settings.
const FAITH_THEME = { hindu: "bhagva", sikh: "bhagva", muslim: "green", christian: "silver", jain: "kumkum", buddhist: "maroon", atheist: "royal" };
// state.theme = "auto" means: use the color of the first faith the user picked.
const themeKey = (choice = state.theme, faiths = state.faiths) =>
  choice && choice !== "auto" && THEMES[choice] ? choice : (FAITH_THEME[faiths[0]] || "bhagva");
function applyTheme(choice, faiths) {
  const t = THEMES[themeKey(choice, faiths)];
  const r = document.documentElement.style;
  r.setProperty("--accent", t.accent); r.setProperty("--bg", t.bg); r.setProperty("--soft", t.soft);
  r.setProperty("--line", t.line); r.setProperty("--thumb", t.thumb);
  const meta = document.querySelector('meta[name="theme-color"]'); if (meta) meta.content = t.bg;
}

// Content kinds (set by the tagging script).
const KINDS = {
  all:    "All",
  prayer: "🙏 Prayer & music",
  talk:   "🎓 Talks & scholars",
  learn:  "📖 Stories & learning",
};

const LANGS = {
  hindi: "हिन्दी Hindi", gujarati: "ગુજરાતી Gujarati", punjabi: "ਪੰਜਾਬੀ Punjabi", marathi: "मराठी Marathi",
  english: "English", tamil: "தமிழ் Tamil", telugu: "తెలుగు Telugu", urdu: "اردو Urdu", arabic: "العربية Arabic",
  bengali: "বাংলা Bengali", sanskrit: "संस्कृत Sanskrit", pali: "Pali", tibetan: "Tibetan",
};

// Weekday devotion. 0 = Sunday.
const DAY_NOTE = {
  hindu: [
    { text: "Sunday · Surya Dev", deity: ["surya"] },
    { text: "Monday · Mahadev", deity: ["shiva", "shiv", "mahadev", "bholenath"] },
    { text: "Tuesday · Hanuman Ji", deity: ["hanuman", "bajrangbali"] },
    { text: "Wednesday · Ganesh Ji", deity: ["ganesh", "ganesha", "ganpati"] },
    { text: "Thursday · Vishnu & Sai", deity: ["vishnu", "sai baba", "krishna", "narayan"] },
    { text: "Friday · Mata Rani", deity: ["durga", "lakshmi", "ambe", "mataji", "devi", "santoshi"] },
    { text: "Saturday · Shani Dev & Hanuman", deity: ["shani", "hanuman"] },
  ],
  muslim: [null, null, null, null, null, { text: "Jumu'ah Mubarak", deity: [] }, null],
  christian: [{ text: "Blessed Sunday", deity: [] }, null, null, null, null, null, null],
};

// ---------- storage ----------
const store = {
  get(k, d) { try { const v = localStorage.getItem("pt_" + k); return v === null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem("pt_" + k, JSON.stringify(v)); } catch {} },
};

let state = {
  // Old versions saved one "faith". New versions save a list "faiths".
  faiths: store.get("faiths", store.get("faith", null) ? [store.get("faith", null)] : []),
  langs: store.get("langs", []),
  size: store.get("size", 1),
  theme: store.get("theme", "auto"),
  tab: store.get("tab", "shorts"),
  kind: store.get("kind", "all"),
  hiddenTrads: store.get("hiddenTrads", []), // e.g. ["hindu:swaminarayan"]
  playlists: store.get("playlists", null),   // [{ id, name, items: [video] }]
  liked: store.get("liked", []),         // array of ids
  seen: store.get("seen", {}),           // id -> timestamp
  taste: store.get("taste", {}),         // "deity:shiva" -> score
};

if (!state.playlists) {
  // First run, or upgrade from the old single "Saved" list.
  const old = store.get("saved", []);
  state.playlists = [{ id: "saved", name: "Saved", items: old }];
  store.set("playlists", state.playlists);
}

let ALL = [];
let shortsList = [];
let videosList = [];

const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const thumb = (id, q = "hqdefault") => `https://i.ytimg.com/vi/${id}/${q}.jpg`;

function toast(msg) {
  const t = $("#toast"); t.textContent = msg; t.classList.add("show");
  clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove("show"), 2000);
}
function esc(s) { return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])); }
function fmtDur(s) { const m = Math.floor(s / 60), r = String(s % 60).padStart(2, "0"); return m >= 60 ? `${Math.floor(m / 60)}:${String(m % 60).padStart(2, "0")}:${r}` : `${m}:${r}`; }
function applySize() { document.documentElement.style.setProperty("--scale", state.size); }

// ---------- YouTube player (IFrame Player API) ----------
let ytReady = null;
function loadYT() {
  if (ytReady) return ytReady;
  ytReady = new Promise((resolve) => {
    if (window.YT && window.YT.Player) return resolve(true);
    window.onYouTubeIframeAPIReady = () => resolve(true);
    const s = document.createElement("script");
    s.src = "https://www.youtube.com/iframe_api";
    s.onerror = () => resolve(false);
    document.head.appendChild(s);
    setTimeout(() => resolve(!!(window.YT && window.YT.Player)), 8000);
  });
  return ytReady;
}

// Makes a player inside "host". Returns controls: seek(+/-sec), toggle(), destroy().
async function createPlayer(host, id, { onEnd, onState } = {}) {
  host.innerHTML = "";
  const el = document.createElement("div");
  host.appendChild(el);
  const dummy = { seek() {}, toggle() {}, destroy() { host.innerHTML = ""; } };
  const ok = await loadYT();
  if (!el.isConnected) return dummy; // user already moved on
  if (!ok) {
    // Fallback: plain embed (no skip buttons).
    host.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${id}?autoplay=1&playsinline=1&rel=0" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>`;
    return { ...dummy, seek() { toast("Use the YouTube controls to skip"); } };
  }
  let p;
  const ctl = {
    seek(sec) { try { p.seekTo(Math.max(0, p.getCurrentTime() + sec), true); toast(sec > 0 ? `⏩ +${sec} sec` : `⏪ ${-sec} sec`); } catch {} },
    toggle() { try { p.getPlayerState() === 1 ? p.pauseVideo() : p.playVideo(); } catch {} },
    destroy() { try { p.destroy(); } catch {} host.innerHTML = ""; },
  };
  p = new YT.Player(el, {
    videoId: id,
    host: "https://www.youtube-nocookie.com",
    playerVars: { autoplay: 1, playsinline: 1, rel: 0, modestbranding: 1 },
    events: {
      onStateChange: (e) => {
        if (onState) onState(e.data);
        if (e.data === 0 && onEnd) onEnd(); // 0 = ended
      },
    },
  });
  return ctl;
}

// ---------- onboarding ----------
// Multi-select grid. "selected" is an array. onChange gets the new array.
function renderFaithGrid(el, selected, onChange) {
  el.innerHTML = Object.entries(FAITHS).map(([k, f]) =>
    `<button class="faith ${selected.includes(k) ? "sel" : ""}" data-k="${k}"><div class="sym">${f.sym}</div><div class="nm">${f.name}</div></button>`).join("");
  el.querySelectorAll(".faith").forEach((b) => b.onclick = () => {
    b.classList.toggle("sel");
    onChange([...el.querySelectorAll(".faith.sel")].map((x) => x.dataset.k));
  });
}

function langsForFaiths(faiths) {
  const inFaith = ALL.filter((v) => faiths.includes(v.religion));
  const list = [...new Set(inFaith.map((v) => v.language).filter(Boolean))];
  const count = (l) => inFaith.filter((v) => v.language === l).length;
  return (list.length ? list : Object.keys(LANGS)).sort((a, b) => count(b) - count(a));
}

function renderLangChips(el, faiths, selected) {
  el.innerHTML = langsForFaiths(faiths).map((l) =>
    `<button class="chip ${selected.includes(l) ? "sel" : ""}" data-l="${l}">${esc(LANGS[l] || l)}</button>`).join("");
  el.querySelectorAll(".chip").forEach((c) => c.onclick = () => c.classList.toggle("sel"));
}
const pickedLangs = (el) => [...el.querySelectorAll(".chip.sel")].map((c) => c.dataset.l);

// Tradition chips for each picked faith. A chip that is "off" is hidden from the feed.
function renderTradChips(el, faiths, hidden) {
  const groups = faiths.filter((f) => TRADITIONS[f]);
  el.closest("[id$=radBlock]").hidden = groups.length === 0;
  el.innerHTML = groups.map((f) => `<div class="trad-group"><div class="gname">${FAITHS[f].name}</div><div class="chips">${
    Object.entries(TRADITIONS[f]).map(([k, label]) => {
      const key = `${f}:${k}`;
      return `<button class="chip ${hidden.includes(key) ? "off" : "sel"}" data-t="${key}">${esc(label)}</button>`;
    }).join("")}</div></div>`).join("");
  el.querySelectorAll(".chip").forEach((c) => c.onclick = () => { c.classList.toggle("off"); c.classList.toggle("sel"); });
}
const pickedHidden = (el) => [...el.querySelectorAll(".chip.off")].map((c) => c.dataset.t);

let draftFaiths = [];
function showOnboarding() {
  $("#onboard").hidden = false; $("#app").hidden = true;
  $("#step1").hidden = false; $("#step2").hidden = true;
  renderFaithGrid($("#faithGrid"), draftFaiths, (list) => {
    draftFaiths = list;
    $("#nextBtn").disabled = list.length === 0;
    applyTheme(state.theme, list.length ? list : ["hindu"]);
  });
}
$("#nextBtn").onclick = () => {
  $("#step1").hidden = true; $("#step2").hidden = false;
  renderLangChips($("#langChips"), draftFaiths, []);
  renderTradChips($("#tradChips"), draftFaiths, []);
};
$("#backBtn").onclick = () => { $("#step1").hidden = false; $("#step2").hidden = true; };
$("#startBtn").onclick = () => {
  state.faiths = draftFaiths; state.langs = pickedLangs($("#langChips"));
  state.hiddenTrads = pickedHidden($("#tradChips"));
  ["faiths", "langs", "hiddenTrads"].forEach((k) => store.set(k, state[k]));
  applyTheme(state.theme, state.faiths);
  startApp();
};

// ---------- ranking ----------
function score(v) {
  const now = new Date();
  let s = Math.log10(v.views + 10) * 0.6;
  if (state.langs.length) s += state.langs.includes(v.language) ? 3 : -2;
  s += (state.taste["deity:" + v.deity] || 0) * 0.5;
  s += (state.taste["type:" + v.type] || 0) * 0.3;
  s += (state.taste["tradition:" + v.tradition] || 0) * 0.3;
  const h = now.getHours();
  const part = h < 12 ? "morning" : h >= 17 ? "evening" : "any";
  if (v.time === part) s += 1.2;
  const note = DAY_NOTE[v.religion]?.[now.getDay()];
  if (note && note.deity.some((d) => v.deity.includes(d))) s += 1.5;
  if (state.seen[v.id]) s -= 4;
  return s + Math.random() * 1.5;
}

// STRICT FILTER: only the faiths the user picked. Nothing else is ever shown.
function ranked(isShort, kind = "all") {
  return ALL.filter((v) => state.faiths.includes(v.religion)
      && !state.hiddenTrads.includes(`${v.religion}:${tradOf(v)}`)
      && !!v.short === isShort
      && (kind === "all" || (v.kind || "prayer") === kind))
    .map((v) => [score(v), v]).sort((a, b) => b[0] - a[0]).map((x) => x[1]).slice(0, 200);
}

function learn(v, amount) {
  for (const k of ["deity:" + v.deity, "type:" + v.type, "tradition:" + v.tradition]) {
    state.taste[k] = Math.max(-3, Math.min(10, (state.taste[k] || 0) + amount));
  }
  store.set("taste", state.taste);
}

let watchTimer = null;
function startWatchTimer(v) {
  clearTimeout(watchTimer);
  // Count as "watched" after 20 seconds (or most of a short).
  watchTimer = setTimeout(() => {
    state.seen[v.id] = Date.now(); store.set("seen", state.seen);
    learn(v, 0.5);
  }, Math.min(20000, Math.max(8000, v.duration * 600)));
}

// ---------- shared action buttons ----------
function actionsHTML(v, withNext) {
  const liked = state.liked.includes(v.id);
  const saved = inAnyPlaylist(v.id);
  return `<div class="actions">
    <button class="act like ${liked ? "on" : ""}"><span class="ic">🙏</span>Jai</button>
    <button class="act save ${saved ? "on" : ""}"><span class="ic">➕</span>Save</button>
    <button class="act wa"><span class="ic">💬</span>WhatsApp</button>
    ${withNext ? `<button class="act next"><span class="ic">⏬</span>Next</button>` : ""}
  </div>`;
}
function wireActions(root, v) {
  root.querySelector(".like").onclick = (e) => {
    const b = e.currentTarget; b.classList.toggle("on");
    if (b.classList.contains("on")) { state.liked.push(v.id); learn(v, 2); toast("🙏 Jai!"); }
    else state.liked = state.liked.filter((x) => x !== v.id);
    store.set("liked", state.liked);
  };
  root.querySelector(".save").onclick = (e) => openAddSheet(v, e.currentTarget);
  root.querySelector(".wa").onclick = () => share(v);
}
function share(v) {
  const appUrl = location.origin + location.pathname;
  const link = v.short ? `https://youtube.com/shorts/${v.id}` : `https://youtu.be/${v.id}`;
  const text = `🙏 ${v.title}\n${link}\n\nStart your day with faith on FaithFeed:\n${appUrl}`;
  learn(v, 2);
  window.open("https://wa.me/?text=" + encodeURIComponent(text), "_blank");
}

function emptyHTML(title, text) {
  return `<div class="empty"><div style="font-size:3em">🌅</div><h2>${title}</h2><p>${text}</p></div>`;
}

// ---------- SHORTS tab (vertical swipe) ----------
let shortCtl = null, shortCard = null, shortObs = null;

function renderShorts() {
  const view = $("#shortsView");
  stopShort();
  if (!ALL.length) { view.innerHTML = emptyHTML("No videos yet", "Run <code>npm run fetch</code> and then <code>npm run tag</code>. See README.md."); return; }
  shortsList = ranked(true);
  if (!shortsList.length) { view.innerHTML = emptyHTML("No shorts yet", "Shorts are being added. Try the Videos tab."); return; }

  let html = "";
  shortsList.forEach((v, i) => {
    html += `<article class="short" data-i="${i}">
      <div class="blur" style="background-image:url('${thumb(v.id)}')"></div>
      <div class="stage"><div class="frame"><img src="${thumb(v.id)}" alt="" loading="lazy"><button class="play" aria-label="Play">▶️</button></div></div>
      <div class="below">
        <div class="title">${esc(v.title)}</div>
        <div class="channel">${esc(v.channel)}${multi() ? " · " + FAITHS[v.religion].name : ""}</div>
        ${actionsHTML(v, true)}
      </div>
    </article>`;
  });
  view.innerHTML = html;
  view.scrollTop = 0;

  $$("#shortsView .short").forEach((card) => {
    const v = shortsList[+card.dataset.i];
    card.querySelector(".play").onclick = () => playShort(card);
    wireActions(card, v);
    card.querySelector(".next").onclick = () => goNextShort(card);
  });
  if (shortObs) shortObs.disconnect();
  shortObs = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (!e.isIntersecting || e.intersectionRatio < 0.7) continue;
      playShort(e.target);
    }
  }, { root: view, threshold: [0.7] });
  view.querySelectorAll(".short").forEach((c) => shortObs.observe(c));
}

async function playShort(card) {
  if (state.tab !== "shorts" || !$("#watch").hidden) return;
  if (shortCard === card) return;
  stopShort();
  shortCard = card;
  const v = shortsList[+card.dataset.i];
  const frame = card.querySelector(".frame");
  frame.querySelector(".play").hidden = true;
  const host = document.createElement("div");
  frame.appendChild(host);
  startWatchTimer(v);
  const ctl = await createPlayer(host, v.id, { onEnd: () => goNextShort(card) });
  if (shortCard === card) shortCtl = ctl; else ctl.destroy();
}

function stopShort() {
  clearTimeout(watchTimer);
  if (shortCtl) shortCtl.destroy();
  if (shortCard) {
    shortCard.querySelectorAll(".frame > div").forEach((d) => d.remove());
    const p = shortCard.querySelector(".play"); if (p) p.hidden = false;
  }
  shortCtl = null; shortCard = null;
}

function goNextShort(card) {
  const nxt = card.nextElementSibling;
  if (nxt) nxt.scrollIntoView({ behavior: "smooth" });
}

function playVisibleShort() {
  const view = $("#shortsView");
  const idx = Math.round(view.scrollTop / Math.max(1, view.clientHeight));
  const el = view.children[idx];
  if (el && el.classList.contains("short")) playShort(el);
}

// ---------- VIDEOS tab (list + watch page) ----------
function renderVideos() {
  const view = $("#videosView");
  if (!ALL.length) { view.innerHTML = emptyHTML("No videos yet", "Run <code>npm run fetch</code> and then <code>npm run tag</code>. See README.md."); return; }
  videosList = ranked(false, state.kind);
  const chips = `<div class="kinds">${Object.entries(KINDS).map(([k, label]) =>
    `<button class="chip ${state.kind === k ? "sel" : ""}" data-kind="${k}">${label}</button>`).join("")}</div>`;
  const wire = () => view.querySelectorAll(".kinds .chip").forEach((c) => c.onclick = () => {
    state.kind = c.dataset.kind; store.set("kind", state.kind); renderVideos();
  });
  if (!videosList.length) { view.innerHTML = chips + emptyHTML("Nothing here yet", "Videos of this kind are being added. Try another one."); wire(); return; }
  view.innerHTML = chips + `<div class="vlist">${videosList.map((v, i) => `
    <button class="vcard" data-i="${i}">
      <div class="thumb"><img src="${thumb(v.id)}" alt="" loading="lazy"><span class="dur">${fmtDur(v.duration)}</span></div>
      <div class="title">${esc(v.title)}</div>
      <div class="channel">${esc(v.channel)}${multi() ? " · " + FAITHS[v.religion].name : ""}</div>
    </button>`).join("")}</div>`;
  wire();
  view.scrollTop = 0;
  view.querySelectorAll(".vcard").forEach((b) => b.onclick = () => openWatch(videosList, +b.dataset.i));
}

let watch = { list: [], i: 0, ctl: null };

async function openWatch(list, i) {
  stopShort();
  if (watch.ctl) watch.ctl.destroy();
  watch = { list, i, ctl: null };
  const v = list[i];
  $("#watch").hidden = false;
  if (location.hash !== "#watch") history.pushState(null, "", "#watch");
  $("#playerWrap").classList.toggle("vertical", !!v.short);
  $("#watchTitle").textContent = v.title;
  $("#watchChannel").textContent = v.channel;
  $("#watchActions").innerHTML = actionsHTML(v, false);
  wireActions($("#watchActions"), v);
  setPP(true);

  const next = list.slice(i + 1, i + 11);
  $("#upNext").innerHTML = next.length ? next.map((n, k) => `
    <button class="unext" data-j="${i + 1 + k}"><img src="${thumb(n.id, "mqdefault")}" alt="" loading="lazy">
      <div>${esc(n.title)}<small>${esc(n.channel)} · ${fmtDur(n.duration)}</small></div></button>`).join("")
    : `<p class="hint" style="padding:0 14px">That's all for now 🙏</p>`;
  $$("#upNext .unext").forEach((b) => b.onclick = () => openWatch(list, +b.dataset.j));
  $(".watch-body").scrollTop = 0;

  startWatchTimer(v);
  const ctl = await createPlayer($("#watchPlayer"), v.id, {
    onEnd: () => { if (watch.i + 1 < watch.list.length) openWatch(watch.list, watch.i + 1); },
    onState: (s) => { if (s === 1) setPP(true); if (s === 2) setPP(false); },
  });
  if (watch.list === list && watch.i === i) watch.ctl = ctl; else ctl.destroy();
}

function closeWatch() {
  if (watch.ctl) watch.ctl.destroy();
  watch.ctl = null;
  clearTimeout(watchTimer);
  $("#watch").hidden = true;
  if (state.tab === "shorts" && $("#plScreen").hidden) playVisibleShort();
}

function setPP(playing) {
  $("#ppIcon").textContent = playing ? "⏸" : "▶️";
  $("#ppText").textContent = playing ? "Pause" : "Play";
}

$("#back10").onclick = () => watch.ctl && watch.ctl.seek(-10);
$("#fwd10").onclick = () => watch.ctl && watch.ctl.seek(10);
$("#playPause").onclick = () => watch.ctl && watch.ctl.toggle();
$("#watchBack").onclick = () => history.back();
window.addEventListener("popstate", () => { if (location.hash !== "#watch" && !$("#watch").hidden) closeWatch(); });
document.addEventListener("keydown", (e) => {
  if ($("#watch").hidden || !watch.ctl) return;
  if (e.key === "ArrowLeft") watch.ctl.seek(-10);
  if (e.key === "ArrowRight") watch.ctl.seek(10);
  if (e.key === " ") { e.preventDefault(); watch.ctl.toggle(); }
});

// ---------- tabs ----------
function setTab(tab) {
  state.tab = tab; store.set("tab", tab);
  $$(".tab").forEach((t) => t.classList.toggle("sel", t.dataset.tab === tab));
  $("#shortsView").hidden = tab !== "shorts";
  $("#videosView").hidden = tab !== "videos";
  if (tab === "shorts") playVisibleShort(); else stopShort();
}
$$(".tab").forEach((t) => t.onclick = () => setTab(t.dataset.tab));

// ---------- sheets ----------
function openSheet(id) { $(id).hidden = false; }
function closeSheet(bg) {
  bg.hidden = true;
  if (bg.id === "settingsSheet") applyTheme(state.theme, state.faiths); // undo a color preview that was not saved
}
$$(".sheet-bg").forEach((bg) => {
  bg.addEventListener("click", (e) => { if (e.target === bg || e.target.closest(".close")) closeSheet(bg); });
});

// ---------- playlists ----------
const savePl = () => store.set("playlists", state.playlists);
const inAnyPlaylist = (id) => state.playlists.some((p) => p.items.some((x) => x.id === id));
const newId = () => "pl" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const plCover = (p) => p.items[0] ? `style="background-image:url('${thumb(p.items[0].id, "mqdefault")}')"` : "";

function createPlaylist(name) {
  name = name.trim();
  if (!name) { toast("Type a name first"); return null; }
  const p = { id: newId(), name, items: [] };
  state.playlists.push(p); savePl();
  return p;
}

// Small "Are you sure?" sheet. No browser pop-ups.
function confirmBox(text) {
  return new Promise((resolve) => {
    $("#confirmText").textContent = text;
    openSheet("#confirmSheet");
    const done = (ok) => { closeSheet($("#confirmSheet")); resolve(ok); };
    $("#confirmYes").onclick = () => done(true);
    $("#confirmNo").onclick = () => done(false);
  });
}

// "Save to playlist" sheet
let addFor = null, addBtn = null;
function openAddSheet(v, btn) {
  addFor = v; addBtn = btn;
  $("#addTitle").textContent = v.title;
  paintAddList();
  $("#addNewName").value = "";
  openSheet("#addSheet");
}
function paintAddList() {
  const v = addFor;
  $("#addList").innerHTML = state.playlists.map((p, i) => {
    const has = p.items.some((x) => x.id === v.id);
    return `<button class="pl-row" data-i="${i}"><span class="cover" ${plCover(p)}>${p.items.length ? "" : "📂"}</span>
      <span><span class="name">${esc(p.name)}</span><small>${p.items.length} items</small></span>
      <span class="check ${has ? "on" : ""}">${has ? "✓" : ""}</span></button>`;
  }).join("");
  $$("#addList .pl-row").forEach((b) => b.onclick = () => {
    const p = state.playlists[+b.dataset.i];
    const has = p.items.some((x) => x.id === v.id);
    if (has) { p.items = p.items.filter((x) => x.id !== v.id); toast(`Removed from ${p.name}`); }
    else { p.items.push(v); learn(v, 1.5); toast(`Added to ${p.name} ✓`); }
    savePl(); paintAddList();
    if (addBtn) addBtn.classList.toggle("on", inAnyPlaylist(v.id));
  });
}
$("#addNewForm").onsubmit = (e) => {
  e.preventDefault();
  const p = createPlaylist($("#addNewName").value);
  if (!p) return;
  p.items.push(addFor); savePl(); $("#addNewName").value = "";
  toast(`Added to ${p.name} ✓`); paintAddList();
  if (addBtn) addBtn.classList.add("on");
};

// "My playlists" sheet
function paintLib() {
  $("#libList").innerHTML = state.playlists.map((p, i) => `
    <button class="pl-row" data-i="${i}"><span class="cover" ${plCover(p)}>${p.items.length ? "" : "📂"}</span>
      <span><span class="name">${esc(p.name)}</span><small>${p.items.length} items</small></span></button>`).join("")
    || `<p class="hint">No playlists yet.</p>`;
  $$("#libList .pl-row").forEach((b) => b.onclick = () => { closeSheet($("#libSheet")); openPlaylist(state.playlists[+b.dataset.i].id); });
}
$("#libBtn").onclick = () => { paintLib(); $("#libNewName").value = ""; openSheet("#libSheet"); };
$("#libNewForm").onsubmit = (e) => {
  e.preventDefault();
  const p = createPlaylist($("#libNewName").value);
  if (p) { $("#libNewName").value = ""; paintLib(); toast(`Created ${p.name} ✓`); }
};

// One playlist screen
let openPl = null;
const curPl = () => state.playlists.find((p) => p.id === openPl);

function openPlaylist(id) {
  openPl = id;
  stopShort();
  $("#plScreen").hidden = false;
  $("#plName").value = curPl().name;
  $("#plLink").value = "";
  paintPl();
}
function closePlaylist() { $("#plScreen").hidden = true; openPl = null; if (state.tab === "shorts") playVisibleShort(); }
$("#plBack").onclick = closePlaylist;
$("#plName").onchange = () => {
  const p = curPl(); const name = $("#plName").value.trim();
  if (!name) { $("#plName").value = p.name; return; }
  p.name = name; savePl(); toast("Renamed ✓");
};
$("#plPlay").onclick = () => { const p = curPl(); if (p.items.length) openWatch(p.items.slice(), 0); else toast("This playlist is empty"); };
$("#plShuffle").onclick = () => {
  const p = curPl(); if (!p.items.length) { toast("This playlist is empty"); return; }
  const list = p.items.slice();
  for (let i = list.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [list[i], list[j]] = [list[j], list[i]]; }
  openWatch(list, 0);
};
$("#plDelete").onclick = async () => {
  const p = curPl();
  if (!(await confirmBox(`Delete "${p.name}"?`))) return;
  state.playlists = state.playlists.filter((x) => x.id !== p.id); savePl();
  closePlaylist(); toast("Playlist deleted");
};

// Add your own YouTube / Shorts link to a playlist.
function youtubeId(text) {
  try {
    const u = new URL(text.trim());
    const host = u.hostname.replace(/^www\.|^m\./, "");
    if (host === "youtu.be") return u.pathname.slice(1, 12);
    if (host.endsWith("youtube.com") || host.endsWith("youtube-nocookie.com")) {
      if (u.searchParams.get("v")) return u.searchParams.get("v").slice(0, 11);
      const m = u.pathname.match(/\/(shorts|embed|live)\/([\w-]{11})/);
      if (m) return m[2];
    }
  } catch {}
  return null;
}
$("#plLinkForm").onsubmit = async (e) => {
  e.preventDefault();
  const text = $("#plLink").value;
  if (/instagram\.com|tiktok\.com/i.test(text)) { toast("Only YouTube links can play here for now"); return; }
  const id = youtubeId(text);
  if (!id) { toast("That is not a YouTube link"); return; }
  const p = curPl();
  if (p.items.some((x) => x.id === id)) { toast("Already in this playlist"); return; }
  // Use our data if we know this video. Otherwise ask YouTube for the title.
  let v = ALL.find((x) => x.id === id);
  if (!v) {
    v = { id, title: "YouTube video", channel: "Added by you", duration: 0, views: 0, short: /\/shorts\//.test(text),
          religion: "", tradition: "general", deity: "general", language: "", type: "other", kind: "prayer", time: "any", custom: true };
    try {
      const r = await fetch(`https://www.youtube.com/oembed?format=json&url=${encodeURIComponent("https://www.youtube.com/watch?v=" + id)}`);
      if (r.ok) { const d = await r.json(); v.title = d.title || v.title; v.channel = d.author_name || v.channel; if (d.height > d.width) v.short = true; }
    } catch {}
  }
  p.items.push(v); savePl(); $("#plLink").value = "";
  paintPl(); toast("Added ✓");
};

function paintPl() {
  const p = curPl();
  $("#plItems").innerHTML = p.items.length ? p.items.map((v, i) => `
    <div class="pl-item" data-i="${i}">
      <span class="handle" aria-label="Drag to move">☰</span>
      <button class="info"><img class="${v.short ? "vert" : ""}" src="${thumb(v.id, "mqdefault")}" alt="" loading="lazy">
        <span class="t">${esc(v.title)}<small>${v.short ? "Short" : v.duration ? fmtDur(v.duration) : "Video"} · ${esc(v.channel)}</small></span></button>
      <span class="mini"><button class="up" aria-label="Move up">▲</button><button class="down" aria-label="Move down">▼</button></span>
      <button class="rm" aria-label="Remove">✕</button>
    </div>`).join("")
    : `<p class="hint" style="margin-top:20px">Empty. Tap ➕ Save on any video or short, or paste a YouTube link above.</p>`;

  $$("#plItems .pl-item").forEach((row) => {
    const i = +row.dataset.i;
    row.querySelector(".info").onclick = () => openWatch(p.items.slice(), i);
    row.querySelector(".up").onclick = () => moveItem(i, i - 1);
    row.querySelector(".down").onclick = () => moveItem(i, i + 1);
    row.querySelector(".rm").onclick = () => { p.items.splice(i, 1); savePl(); paintPl(); toast("Removed"); };
    enableDrag(row);
  });
}

function moveItem(from, to) {
  const p = curPl();
  if (to < 0 || to >= p.items.length || from === to) return;
  const [it] = p.items.splice(from, 1);
  p.items.splice(to, 0, it);
  savePl(); paintPl();
}

// Drag to reorder. Works with mouse and touch (pointer events).
function enableDrag(row) {
  const handle = row.querySelector(".handle");
  handle.onpointerdown = (e) => {
    e.preventDefault();
    handle.setPointerCapture(e.pointerId);
    const rows = $$("#plItems .pl-item");
    const from = rows.indexOf(row);
    const h = row.getBoundingClientRect().height;
    const startY = e.clientY;
    let to = from;
    row.classList.add("dragging");
    handle.onpointermove = (ev) => {
      const dy = ev.clientY - startY;
      row.style.transform = `translateY(${dy}px)`;
      to = Math.max(0, Math.min(rows.length - 1, from + Math.round(dy / h)));
      rows.forEach((r, k) => {
        if (r === row) return;
        let shift = 0;
        if (from < to && k > from && k <= to) shift = -h;
        if (from > to && k < from && k >= to) shift = h;
        r.style.transform = shift ? `translateY(${shift}px)` : "";
        r.style.transition = "transform .15s";
      });
    };
    handle.onpointerup = handle.onpointercancel = () => {
      handle.onpointermove = handle.onpointerup = handle.onpointercancel = null;
      rows.forEach((r) => { r.style.transform = ""; r.style.transition = ""; });
      row.classList.remove("dragging");
      if (to !== from) { moveItem(from, to); toast("Order saved ✓"); }
    };
  };
}

let draft = {};
$("#settingsBtn").onclick = () => {
  draft = { faiths: state.faiths.slice(), size: state.size, theme: state.theme };
  const paintTheme = () => {
    const auto = THEMES[themeKey("auto", draft.faiths)];
    $("#setTheme").innerHTML =
      `<button class="swatch auto ${draft.theme === "auto" ? "sel" : ""}" data-k="auto"><span class="dot" style="background:${auto.accent}"></span>Auto (by faith)</button>` +
      Object.entries(THEMES).map(([k, t]) =>
        `<button class="swatch ${draft.theme === k ? "sel" : ""}" data-k="${k}"><span class="dot" style="background:${t.accent}"></span>${t.name}</button>`).join("");
    $$("#setTheme .swatch").forEach((b) => b.onclick = () => { draft.theme = b.dataset.k; applyTheme(draft.theme, draft.faiths); paintTheme(); });
  };
  paintTheme();
  renderFaithGrid($("#setFaith"), draft.faiths, (list) => {
    draft.faiths = list;
    renderLangChips($("#setLangs"), list, pickedLangs($("#setLangs")));
    renderTradChips($("#setTrads"), list, pickedHidden($("#setTrads")));
    if (list.length) { applyTheme(draft.theme, list); paintTheme(); }
  });
  const paintSize = () => $$("#setSize button").forEach((b) => b.classList.toggle("sel", +b.dataset.v === draft.size));
  $$("#setSize button").forEach((b) => b.onclick = () => { draft.size = +b.dataset.v; paintSize(); });
  paintSize();
  renderLangChips($("#setLangs"), state.faiths, state.langs);
  renderTradChips($("#setTrads"), state.faiths, state.hiddenTrads);
  openSheet("#settingsSheet");
};
$("#saveSettings").onclick = () => {
  if (!draft.faiths.length) { toast("Pick at least one"); return; }
  state.faiths = draft.faiths; state.size = draft.size; state.theme = draft.theme; state.langs = pickedLangs($("#setLangs"));
  state.hiddenTrads = pickedHidden($("#setTrads"));
  ["faiths", "size", "theme", "langs", "hiddenTrads"].forEach((k) => store.set(k, state[k]));
  applySize(); closeSheet($("#settingsSheet"));
  refreshAll(); toast("Saved ✓");
};
$("#resetBtn").onclick = () => {
  try { Object.keys(localStorage).filter((k) => k.startsWith("pt_")).forEach((k) => localStorage.removeItem(k)); } catch {}
  location.reload();
};

// ---------- start ----------
const multi = () => state.faiths.length > 1;
function greetText() {
  const h = new Date().getHours();
  const when = h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
  const hello = multi() ? "Welcome 🙏" : FAITHS[state.faiths[0]].hello;
  const notes = state.faiths.map((f) => DAY_NOTE[f]?.[new Date().getDay()]?.text).filter(Boolean);
  return `${hello}<small>${[when, ...notes].map(esc).join(" · ")}</small>`;
}

function refreshAll() {
  $("#greet").innerHTML = greetText();
  renderShorts();
  renderVideos();
  setTab(state.tab);
}

function startApp() {
  $("#onboard").hidden = true; $("#app").hidden = false;
  loadYT();
  refreshAll();
}

(async function init() {
  applySize(); applyTheme(state.theme, state.faiths);
  try { ALL = await (await fetch("videos.json", { cache: "no-cache" })).json(); } catch { ALL = []; }
  if (location.hash === "#watch") history.replaceState(null, "", location.pathname);
  state.faiths = state.faiths.filter((f) => FAITHS[f]);
  if (state.faiths.length) startApp(); else showOnboarding();
})();

if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => {});
