"use strict";
/* Parallax Postcards — game state, input, modes and scoring.
   Six modes share one honest core: two cards, fifteen differences,
   click either side. Modes only change the clock, the penalties and
   whether the altered card arrives mirrored. */

const els = {};
["panel-left", "panel-right", "hud-scene", "hud-realm", "hud-left", "hud-found",
 "hud-clock", "hud-score", "hud-streak", "hud-miss", "message", "caption-left",
 "caption-right", "spine-found", "spine-left", "atlas-grid"].forEach((id) => {
  els[id] = document.getElementById(id);
});

const state = {
  mode: "voyage",
  cardIndex: 0,
  card: null,
  score: 0,
  streak: 0,
  misses: 0,
  hintsUsed: 0,
  startedAt: Date.now(),
  elapsedBeforePause: 0,
  paused: false,
  sound: true,
  cleared: new Set(JSON.parse(localStorage.getItem("parallax-cleared") || "[]")),
  missMarks: [],
  hintDiff: null,
  hintUntil: 0,
  crosshair: { x: 280, y: 210, side: "right" },
  sprintEndsAt: 0,
  cardsClearedThisRun: 0,
  finished: false,
};

let audioCtx = null;
function beep(freq, dur, type) {
  if (!state.sound) return;
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type || "sine";
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.12, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + dur);
    osc.connect(gain); gain.connect(audioCtx.destination);
    osc.start(); osc.stop(audioCtx.currentTime + dur);
  } catch (err) { /* sound is decoration; never break the game for it */ }
}
function foundChime(streak) { beep(620 + streak * 45, 0.18, "triangle"); setTimeout(() => beep(930 + streak * 45, 0.22, "triangle"), 70); }
function missBuzz() { beep(160, 0.22, "sawtooth"); }
function clearFanfare() { [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => beep(f, 0.3, "triangle"), i * 110)); }

function mirrored() { return state.mode === "mirror"; }
function foundCount() { return state.card.differences.filter((d) => d.found).length; }
function leftCount() { return DIFFS_PER_CARD - foundCount(); }

function loadCard(index, keepScore) {
  state.cardIndex = ((index % TOTAL_CARDS) + TOTAL_CARDS) % TOTAL_CARDS;
  state.card = forgeCard(state.cardIndex);
  state.misses = 0;
  state.hintsUsed = 0;
  state.missMarks = [];
  state.hintDiff = null;
  state.finished = false;
  state.startedAt = Date.now();
  state.elapsedBeforePause = 0;
  if (!keepScore) { state.score = 0; state.streak = 0; state.cardsClearedThisRun = 0; }
  if (state.mode === "sprint" && !keepScore) state.sprintEndsAt = Date.now() + 120000;
  setMessage(MODE_INFO[state.mode].blurb + " " + state.card.name + ": 15 changes hide here.");
  buildAtlas();
  syncHud();
  draw();
}

function setMode(mode) {
  state.mode = mode;
  document.querySelectorAll("button.mode").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.mode === mode);
  });
  if (mode === "daily") loadCard(dailyCardIndex(new Date()), false);
  else loadCard(state.cardIndex, false);
}

function elapsedSeconds() {
  if (state.mode === "sprint") {
    return Math.max(0, Math.ceil((state.sprintEndsAt - Date.now()) / 1000));
  }
  const running = state.paused ? 0 : Date.now() - state.startedAt;
  return Math.floor((state.elapsedBeforePause + running) / 1000);
}
function clockText() {
  if (state.mode === "zen") return "zen";
  const total = elapsedSeconds();
  return Math.floor(total / 60) + ":" + String(total % 60).padStart(2, "0");
}

function syncHud() {
  els["hud-scene"].textContent = (state.cardIndex + 1) + " / " + TOTAL_CARDS;
  els["hud-realm"].textContent = state.card.realm.name;
  els["hud-left"].textContent = leftCount() + " left";
  els["hud-found"].textContent = foundCount() + " / " + DIFFS_PER_CARD;
  els["hud-clock"].textContent = clockText();
  els["hud-score"].textContent = state.score.toLocaleString("en-US");
  els["hud-streak"].textContent = "x" + Math.min(5, 1 + Math.floor(state.streak / 3));
  els["hud-miss"].textContent = state.misses;
  els["caption-left"].textContent = state.card.name + " — " + state.card.propCount + " painted props";
  els["caption-right"].textContent = mirrored()
    ? "mirrored twin — " + leftCount() + " changes hide here"
    : leftCount() + " changes hide here";
  els["spine-found"].textContent = foundCount();
  els["spine-left"].textContent = leftCount();
}
function setMessage(text) { els.message.textContent = text; }

function drawPanel(canvas, props, isAltered) {
  const ctx = canvas.getContext("2d");
  ctx.save();
  ctx.clearRect(0, 0, 560, 420);
  if (isAltered && mirrored()) {
    ctx.translate(560, 0);
    ctx.scale(-1, 1);
  }
  paintBackdrop(ctx, state.card.realm, state.cardIndex + 1);
  for (const prop of props) paintProp(ctx, prop);
  if (!state.hideMarks) {
    for (const diff of state.card.differences) {
      if (diff.found) paintFoundRing(ctx, diff, 1);
    }
  }
  if (state.hintDiff && Date.now() < state.hintUntil) {
    const phase = 1 - (state.hintUntil - Date.now()) / 2400;
    paintHintPulse(ctx, state.hintDiff, phase);
  }
  for (const mark of state.missMarks) {
    if (mark.altered === isAltered) paintMissMark(ctx, mark.x, mark.y, (Date.now() - mark.at) / 900);
  }
  if (state.crosshair.side === (isAltered ? "right" : "left") && document.activeElement === canvas) {
    ctx.strokeStyle = "#1d2433";
    ctx.lineWidth = 2.4;
    ctx.setLineDash([6, 5]);
    ctx.beginPath();
    ctx.arc(state.crosshair.x, state.crosshair.y, 24, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
  }
  if (state.paused) {
    ctx.fillStyle = "rgba(29,36,51,0.55)";
    ctx.fillRect(0, 0, 560, 420);
    ctx.fillStyle = "#fff7ea";
    ctx.font = "bold 44px Georgia, serif";
    ctx.textAlign = "center";
    ctx.fillText("Paused", 280, 215);
  }
  ctx.restore();
}
function draw() {
  drawPanel(els["panel-left"], state.card.original, false);
  drawPanel(els["panel-right"], state.card.altered, true);
}

function markAt(x, y, isAltered) {
  if (state.paused || state.finished) return;
  const probeX = isAltered && mirrored() ? 560 - x : x;
  let best = null;
  let bestDist = Infinity;
  for (const diff of state.card.differences) {
    if (diff.found) continue;
    const dx = diff.x - probeX;
    const dy = diff.y - y;
    const dist = Math.sqrt(dx * dx + dy * dy);
    if (dist < diff.radius + 8 && dist < bestDist) { best = diff; bestDist = dist; }
  }
  if (best) {
    best.found = true;
    const viaHint = state.hintDiff === best;
    if (viaHint) state.hintDiff = null;
    else state.streak += 1;
    const multiplier = Math.min(5, 1 + Math.floor(state.streak / 3));
    const gained = 100 * multiplier;
    state.score += gained;
    foundChime(state.streak);
    if (leftCount() === 0) {
      finishCard();
    } else {
      setMessage("Found — that one " + best.trick + ". +" + gained + " points, " + leftCount() + " still hiding.");
    }
  } else {
    state.misses += 1;
    const tier = Math.min(5, 1 + Math.floor(state.streak / 3));
    state.streak = Math.max(0, (tier - 2) * 3);
    const penalty = state.mode === "zen" ? 0 : state.mode === "marathon" ? 90 : 60;
    state.score = Math.max(0, state.score - penalty);
    state.missMarks.push({ x: probeX, y, altered: isAltered, at: Date.now() });
    missBuzz();
    setMessage(penalty ? "No difference there. −" + penalty + " points; the postcards keep their secret."
                       : "No difference there. Breathe, and look again.");
  }
  syncHud();
  draw();
}

function finishCard() {
  state.finished = true;
  state.cardsClearedThisRun += 1;
  state.cleared.add(state.cardIndex);
  localStorage.setItem("parallax-cleared", JSON.stringify(Array.from(state.cleared)));
  const timeBonus = state.mode === "zen" ? 0 : Math.max(0, 600 - elapsedSeconds() * 3);
  state.score += 500 + timeBonus;
  clearFanfare();
  setMessage(state.card.name + " cleared — all 15 found. +500 card bonus" +
    (timeBonus ? " and +" + timeBonus + " for speed" : "") +
    ". " + state.cleared.size + " of 96 postcards now wear gold rings. Press N for the next card.");
  buildAtlas();
}

function useHint() {
  if (state.finished || state.paused) return;
  const hiding = state.card.differences.filter((d) => !d.found);
  if (!hiding.length) return;
  state.hintDiff = hiding[Math.floor(Math.random() * hiding.length)];
  state.hintUntil = Date.now() + 2400;
  state.hintsUsed += 1;
  const hintCost = state.mode === "zen" ? 0 : 150;
  state.score = Math.max(0, state.score - hintCost);
  beep(880, 0.16, "sine");
  setMessage("A gold dashed ring breathes around one hiding place." +
    (hintCost ? " −150 points." : " Zen hints are free."));
  syncHud();
  draw();
}

function buildAtlas() {
  els["atlas-grid"].innerHTML = "";
  for (let i = 0; i < TOTAL_CARDS; i += 1) {
    const dot = document.createElement("button");
    dot.className = "atlas-dot";
    dot.textContent = i + 1;
    dot.title = cardName(i);
    if (i === state.cardIndex) dot.classList.add("current");
    if (state.cleared.has(i)) dot.classList.add("cleared");
    dot.addEventListener("click", () => loadCard(i, true));
    els["atlas-grid"].appendChild(dot);
  }
}

function canvasPoint(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * 560 / rect.width,
    y: (event.clientY - rect.top) * 420 / rect.height,
  };
}
els["panel-left"].addEventListener("click", (event) => {
  const point = canvasPoint(els["panel-left"], event);
  state.crosshair = { x: point.x, y: point.y, side: "left" };
  markAt(point.x, point.y, false);
});
els["panel-right"].addEventListener("click", (event) => {
  const point = canvasPoint(els["panel-right"], event);
  state.crosshair = { x: mirrored() ? 560 - point.x : point.x, y: point.y, side: "right" };
  markAt(point.x, point.y, true);
});

document.querySelectorAll("button.mode").forEach((btn) => {
  btn.addEventListener("click", () => setMode(btn.dataset.mode));
});
document.getElementById("btn-hint").addEventListener("click", useHint);
document.getElementById("btn-prev").addEventListener("click", () => loadCard(state.cardIndex - 1, true));
document.getElementById("btn-next").addEventListener("click", () => loadCard(state.cardIndex + 1, true));
document.getElementById("btn-shuffle").addEventListener("click", () => {
  loadCard(Math.floor(Math.random() * TOTAL_CARDS), true);
});
document.getElementById("btn-pause").addEventListener("click", togglePause);
document.getElementById("btn-sound").addEventListener("click", (event) => {
  state.sound = !state.sound;
  event.target.textContent = state.sound ? "Sound on" : "Sound off";
});

function togglePause() {
  if (state.paused) {
    state.startedAt = Date.now();
    state.paused = false;
    setMessage("Back to the postcards. " + leftCount() + " still hiding.");
  } else {
    state.elapsedBeforePause += Date.now() - state.startedAt;
    state.paused = true;
    setMessage("Paused. The differences wait politely.");
  }
  draw();
}

document.addEventListener("keyup", (event) => {
  if (event.key === "Shift" && state.hideMarks) { state.hideMarks = false; draw(); }
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Shift") {
    if (!state.hideMarks) { state.hideMarks = true; draw(); }
    return;
  }
  const key = event.key.toLowerCase();
  const modeKeys = { 1: "voyage", 2: "sprint", 3: "zen", 4: "daily", 5: "mirror", 6: "marathon" };
  if (modeKeys[key]) { setMode(modeKeys[key]); return; }
  if (key === "h") { useHint(); return; }
  if (key === "n") { loadCard(state.cardIndex + 1, true); return; }
  if (key === " ") { event.preventDefault(); togglePause(); return; }
  const step = event.shiftKey ? 42 : 14;
  if (key === "arrowleft") state.crosshair.x = Math.max(10, state.crosshair.x - step);
  else if (key === "arrowright") state.crosshair.x = Math.min(550, state.crosshair.x + step);
  else if (key === "arrowup") state.crosshair.y = Math.max(10, state.crosshair.y - step);
  else if (key === "arrowdown") state.crosshair.y = Math.min(410, state.crosshair.y + step);
  else if (key === "tab") {
    state.crosshair.side = state.crosshair.side === "left" ? "right" : "left";
    return;
  } else if (key === "enter") {
    const isAltered = state.crosshair.side === "right";
    markAt(isAltered && mirrored() ? 560 - state.crosshair.x : state.crosshair.x,
           state.crosshair.y, isAltered);
    return;
  } else return;
  event.preventDefault();
  draw();
});

setInterval(() => {
  if (state.mode === "sprint" && !state.finished && elapsedSeconds() <= 0) {
    state.finished = true;
    setMessage("Time. Sprint over — " + state.cardsClearedThisRun + " card(s) cleared, score " +
      state.score.toLocaleString("en-US") + ". Press 2 to run it again.");
    missBuzz();
  }
  els["hud-clock"].textContent = clockText();
  if (state.hintDiff && Date.now() < state.hintUntil) draw();
  if (state.missMarks.some((mark) => Date.now() - mark.at < 950)) draw();
}, 200);

/* Screenshot staging: ?shot=cover|realm|mirror|atlas picks a card and
   pre-finds some differences so a still frame proves the loop at a
   glance — rings on both panels, several still hiding, counter live. */
function stageShot() {
  const params = new URLSearchParams(location.search);
  const shot = params.get("shot");
  if (!shot) return false;
  const plans = {
    cover:  { card: 27, mode: "voyage",   found: 10 },
    realm:  { card: 41, mode: "sprint",   found: 9 },
    mirror: { card: 68, mode: "mirror",   found: 5 },
    atlas:  { card: 88, mode: "marathon", found: 11 },
  };
  const plan = plans[shot] || plans.cover;
  state.mode = plan.mode;
  document.querySelectorAll("button.mode").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.mode === plan.mode);
  });
  loadCard(plan.card, false);
  state.card.differences.slice(0, plan.found).forEach((diff) => { diff.found = true; });
  state.score = plan.found * 140;
  state.streak = plan.found;
  state.misses = 1;
  if (plan.mode === "sprint") state.sprintEndsAt = Date.now() + 74000;
  const next = state.card.differences[plan.found];
  if (next) { state.hintDiff = next; state.hintUntil = Date.now() + 1800; }
  setMessage(foundCount() + " found, " + leftCount() + " still hiding on " + state.card.name +
    " — click either postcard where they disagree.");
  syncHud();
  draw();
  return true;
}

if (!stageShot()) loadCard(0, false);
window.__parallax = { state, forgeCard, verifyWholeAtlas, loadCard, setMode, markAt };
