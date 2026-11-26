var ctx = null;
var master = null;
var enabled = true;
try {
  enabled = localStorage.getItem("kinesis_sfx") !== "off";
} catch (e) {}
var bufs = {};
var loading = false;
var lastPlay = {};
var lastOn = {};
var prev = null;
var FILES = { fire: "fire.wav", water: "water.wav", air: "wind.wav", earth: "earth.wav", thunder: "thunder.wav", charge: "charge.wav" };

function init() {
  if (ctx) return;
  var AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = 0.8;
  var comp = ctx.createDynamicsCompressor();
  master.connect(comp);
  comp.connect(ctx.destination);
  loadAll();
}

function loadAll() {
  if (loading) return;
  loading = true;
  Object.keys(FILES).forEach(function (k) {
    fetch("audio/" + FILES[k])
      .then(function (r) { return r.arrayBuffer(); })
      .then(function (ab) {
        return new Promise(function (res, rej) { ctx.decodeAudioData(ab, res, rej); });
      })
      .then(function (b) { bufs[k] = b; })
      .catch(function () {});
  });
}

function unlock() {
  init();
  if (ctx && ctx.state === "suspended") ctx.resume();
}
["pointerdown", "touchstart", "keydown"].forEach(function (ev) {
  window.addEventListener(ev, unlock, { capture: true, passive: true });
});

function ready() {
  if (!enabled) return false;
  init();
  return !!ctx && ctx.state === "running";
}

function gate(key, gap) {
  var n = performance.now();
  if (lastPlay[key] && n - lastPlay[key] < gap) return false;
  lastPlay[key] = n;
  return true;
}

function edge(key, on) {
  var was = !!lastOn[key];
  lastOn[key] = !!on;
  return !!on && !was;
}

function play(name, o) {
  var b = bufs[name];
  if (!b) return;
  var t = ctx.currentTime + 0.005;
  var rate = (o.rate || 1) * (0.92 + Math.random() * 0.16);
  var off = Math.min(o.start || 0, Math.max(0, b.duration - 0.1));
  var dur = Math.min(o.dur || b.duration, (b.duration - off) / rate);
  var src = ctx.createBufferSource();
  src.buffer = b;
  src.playbackRate.value = rate;
  var g = ctx.createGain();
  var vol = Math.max(0.0002, o.vol || 0.7);
  var fi = Math.min(0.02, dur / 4);
  var fo = Math.min(o.fade || 0.15, dur / 2);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(vol, t + fi);
  g.gain.setValueAtTime(vol, t + dur - fo);
  g.gain.linearRampToValueAtTime(0.0001, t + dur);
  src.connect(g);
  g.connect(master);
  src.start(t, off);
  src.stop(t + dur + 0.05);
}

function cast(el, charge, v, big) {
  var c = Math.max(0, Math.min(1, charge || 0));
  if (big) {
    play(el, { dur: 2.6, rate: 0.8, vol: 0.85 * v, fade: 0.5 });
    play("charge", { dur: 1.6, rate: 1, vol: 0.35 * v, fade: 0.5 });
  } else {
    play(el, { dur: 0.9 + c * 1.3, rate: 1.05 - c * 0.15, vol: (0.6 + c * 0.25) * v, fade: 0.3 });
  }
}

function melee(el, v) {
  play(el, { dur: 0.3, rate: 1.4, vol: 0.5 * v, fade: 0.12 });
}

function dodge(v) {
  play("air", { dur: 0.35, rate: 1.5, vol: 0.3 * v, fade: 0.15 });
}

function hit(el, v, strong) {
  play("thunder", { dur: strong ? 0.55 : 0.35, rate: strong ? 0.75 : 0.95, vol: 0.75 * v, fade: 0.2 });
  play(el, { dur: 0.3, rate: 1.5, vol: 0.25 * v, fade: 0.12 });
}

function ko(v) {
  play("thunder", { dur: 1.8, rate: 0.5, vol: 0.9 * v, fade: 0.7 });
  play("fire", { dur: 1.2, rate: 0.6, vol: 0.4 * v, fade: 0.5 });
}

export function sfxFrame(who, el, atk, mel, spc, dod, jmp, v) {
  var a = edge(who + "a", atk);
  var m = edge(who + "m", mel);
  var s = edge(who + "s", spc);
  var d = edge(who + "d", dod);
  edge(who + "j", jmp);
  if (!ready()) return;
  var vol = v == null ? 1 : v;
  if (a && gate(who + "a", 100)) cast(el, (atk && atk.charge) || 0, vol, false);
  if (m && gate(who + "m", 80)) melee(el, vol);
  if (s && gate(who + "s", 300)) cast(el, 1, vol, true);
  if (d && gate(who + "d", 200)) dodge(vol);
}

export function sfxHits(player, enemy, pEl, eEl) {
  var ph = player.combat.hp;
  var eh = enemy.combat.hp;
  var pk = !!player.combat.ko;
  var ek = !!enemy.combat.ko;
  if (prev && ready()) {
    if (ph < prev.ph - 0.5 && gate("hp", 80)) hit(eEl, 1, prev.ph - ph > 12);
    if (eh < prev.eh - 0.5 && gate("he", 80)) hit(pEl, 0.85, prev.eh - eh > 12);
    if ((pk && !prev.pk) || (ek && !prev.ek)) ko(1);
  }
  prev = { ph: ph, eh: eh, pk: pk, ek: ek };
}

function mkToggle(card) {
  var b = document.createElement("button");
  b.setAttribute("data-sfx", "1");
  b.style.cssText = "display:block;width:100%;margin:10px 0 0;padding:10px;border-radius:8px;border:1px solid rgba(255,255,255,0.3);background:#2a3140;color:#ffd166;font:600 13px sans-serif";
  b.textContent = enabled ? "Sound: On" : "Sound: Off";
  b.addEventListener("click", function (e) {
    e.stopPropagation();
    enabled = !enabled;
    try {
      localStorage.setItem("kinesis_sfx", enabled ? "on" : "off");
    } catch (x) {}
    b.textContent = enabled ? "Sound: On" : "Sound: Off";
    if (enabled) unlock();
  });
  card.appendChild(b);
  var cr = document.createElement("div");
  cr.style.cssText = "margin-top:8px;font:10px sans-serif;opacity:0.55";
  cr.textContent = "Sound effects: 8 Magic Attacks by leohpaz (CC BY 4.0), OpenGameArt";
  card.appendChild(cr);
}

setInterval(function () {
  var ps = document.querySelectorAll("p");
  for (var i = 0; i < ps.length; i++) {
    if (ps[i].textContent.trim() === "Paused") {
      var card = ps[i].parentElement;
      if (card && !card.querySelector("[data-sfx]")) mkToggle(card);
    }
  }
}, 700);
