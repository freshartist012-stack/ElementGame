var ctx = null;
var master = null;
var noiseBuf = null;
var enabled = true;
try {
  enabled = localStorage.getItem("kinesis_sfx") !== "off";
} catch (e) {}
var lastPlay = {};
var lastOn = {};
var prev = null;

function init() {
  if (ctx) return;
  var AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = 0.6;
  var comp = ctx.createDynamicsCompressor();
  master.connect(comp);
  comp.connect(ctx.destination);
  var n = ctx.sampleRate * 2;
  noiseBuf = ctx.createBuffer(1, n, ctx.sampleRate);
  var d = noiseBuf.getChannelData(0);
  for (var i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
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

function noise(t, dur, type, f0, f1, q, vol, atk) {
  var src = ctx.createBufferSource();
  src.buffer = noiseBuf;
  src.loop = true;
  var fl = ctx.createBiquadFilter();
  fl.type = type;
  fl.Q.value = q;
  fl.frequency.setValueAtTime(f0, t);
  fl.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
  var g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(Math.max(0.0002, vol), t + Math.max(0.005, atk));
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(fl);
  fl.connect(g);
  g.connect(master);
  src.start(t, Math.random() * 1.5);
  src.stop(t + dur + 0.05);
  return fl;
}

function tone(t, dur, type, f0, f1, vol, atk) {
  var o = ctx.createOscillator();
  o.type = type;
  o.frequency.setValueAtTime(f0, t);
  o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
  var g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(Math.max(0.0002, vol), t + (atk || 0.01));
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g);
  g.connect(master);
  o.start(t);
  o.stop(t + dur + 0.05);
}

function crackle(t, dur, vol, density) {
  var n = Math.floor(dur * density);
  for (var i = 0; i < n; i++) {
    var tt = t + Math.random() * dur;
    noise(tt, 0.03 + Math.random() * 0.04, "highpass", 2500 + Math.random() * 3000, 1500, 0.7, vol * (0.3 + Math.random() * 0.7), 0.002);
  }
}

function cast(t, el, charge, v, big) {
  var k = big ? 1.5 : 1;
  if (el === "fire") {
    var d = (0.5 + charge * 0.7) * k;
    noise(t, d, "bandpass", 350, 1800, 1.2, 0.5 * v, 0.08);
    noise(t, d, "lowpass", 400, 150, 0.7, 0.45 * v, 0.05);
    crackle(t, d, 0.25 * v, 22);
    if (big) tone(t, 0.6, "sine", 90, 35, 0.5 * v, 0.02);
  } else if (el === "water") {
    var dw = (0.5 + charge * 0.6) * k;
    var fl = noise(t, dw, "bandpass", 900, 1500, 3, 0.5 * v, 0.06);
    var lfo = ctx.createOscillator();
    lfo.frequency.value = 8 + Math.random() * 4;
    var lg = ctx.createGain();
    lg.gain.value = 350;
    lfo.connect(lg);
    lg.connect(fl.frequency);
    lfo.start(t);
    lfo.stop(t + dw + 0.05);
    for (var i = 0; i < 4; i++) {
      var bt = t + Math.random() * dw * 0.8;
      var f = 350 + Math.random() * 300;
      tone(bt, 0.09, "sine", f, f * 2.2, 0.18 * v, 0.005);
    }
    noise(t + dw * 0.6, 0.3, "highpass", 1500, 800, 0.7, 0.3 * v, 0.01);
    if (big) tone(t, 0.5, "sine", 120, 45, 0.4 * v, 0.02);
  } else if (el === "earth") {
    var de = (0.6 + charge * 0.8) * k;
    tone(t, de, "sine", 70, 38, 0.6 * v, 0.03);
    noise(t, de, "lowpass", 250, 90, 0.7, 0.55 * v, 0.04);
    noise(t + 0.05, 0.12, "bandpass", 1200, 300, 2, 0.5 * v, 0.003);
    noise(t + de * 0.5, 0.1, "bandpass", 1000, 250, 2, 0.4 * v, 0.003);
    if (big) tone(t, 0.7, "sine", 55, 28, 0.6 * v, 0.02);
  } else {
    var da = (0.45 + charge * 0.5) * k;
    noise(t, da, "bandpass", 400, 2800, 0.8, 0.45 * v, da * 0.5);
    noise(t, da, "highpass", 3000, 6000, 0.7, 0.12 * v, da * 0.4);
    if (big) tone(t, 0.5, "sine", 100, 40, 0.35 * v, 0.02);
  }
}

function melee(t, el, v) {
  if (el === "fire") {
    noise(t, 0.22, "bandpass", 600, 1600, 1, 0.4 * v, 0.02);
    crackle(t, 0.2, 0.2 * v, 20);
  } else if (el === "water") {
    noise(t, 0.2, "bandpass", 800, 1800, 2, 0.4 * v, 0.02);
    tone(t, 0.1, "sine", 400, 800, 0.15 * v, 0.005);
  } else if (el === "earth") {
    tone(t, 0.16, "sine", 120, 60, 0.5 * v, 0.01);
    noise(t, 0.15, "lowpass", 300, 120, 0.7, 0.4 * v, 0.01);
  } else {
    noise(t, 0.18, "bandpass", 900, 2500, 1, 0.4 * v, 0.02);
  }
}

function dodge(t, v) {
  noise(t, 0.28, "bandpass", 300, 1800, 0.9, 0.35 * v, 0.05);
}

function jump(t, v) {
  tone(t, 0.12, "sine", 160, 90, 0.2 * v, 0.01);
  noise(t, 0.1, "lowpass", 400, 150, 0.7, 0.15 * v, 0.01);
}

function hit(t, el, v, strong) {
  var s = strong ? 1.3 : 1;
  noise(t, 0.18, "lowpass", 1800, 200, 0.7, 0.6 * v * s, 0.004);
  tone(t, 0.2, "sine", 150, 50, 0.6 * v * s, 0.004);
  if (el === "fire") crackle(t, 0.25, 0.25 * v, 30);
  else if (el === "water") noise(t, 0.25, "highpass", 1500, 700, 0.7, 0.3 * v, 0.005);
  else if (el === "earth") noise(t, 0.1, "bandpass", 1500, 400, 2, 0.45 * v, 0.002);
  else noise(t, 0.12, "bandpass", 1500, 3500, 1, 0.3 * v, 0.002);
}

function ko(t, v) {
  tone(t, 0.9, "sine", 110, 30, 0.7 * v, 0.01);
  noise(t, 0.9, "lowpass", 300, 60, 0.7, 0.5 * v, 0.01);
}

export function sfxFrame(who, el, atk, mel, spc, dod, jmp, v) {
  var a = edge(who + "a", atk);
  var m = edge(who + "m", mel);
  var s = edge(who + "s", spc);
  var d = edge(who + "d", dod);
  var j = edge(who + "j", jmp);
  if (!ready()) return;
  var t = ctx.currentTime + 0.01;
  var vol = v == null ? 1 : v;
  if (a && gate(who + "a", 100)) cast(t, el, (atk && atk.charge) || 0, vol, false);
  if (m && gate(who + "m", 80)) melee(t, el, vol);
  if (s && gate(who + "s", 300)) cast(t, el, 1, vol, true);
  if (d && gate(who + "d", 200)) dodge(t, vol);
  if (j && gate(who + "j", 250)) jump(t, vol);
}

export function sfxHits(player, enemy, pEl, eEl) {
  var ph = player.combat.hp;
  var eh = enemy.combat.hp;
  var pk = !!player.combat.ko;
  var ek = !!enemy.combat.ko;
  if (prev && ready()) {
    var t = ctx.currentTime + 0.01;
    if (ph < prev.ph - 0.5 && gate("hp", 80)) hit(t, eEl, 1, prev.ph - ph > 12);
    if (eh < prev.eh - 0.5 && gate("he", 80)) hit(t, pEl, 0.85, prev.eh - eh > 12);
    if ((pk && !prev.pk) || (ek && !prev.ek)) ko(t, 1);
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
