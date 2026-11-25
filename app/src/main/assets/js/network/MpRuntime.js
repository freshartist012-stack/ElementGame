import { networkSession } from "./NetworkSession.js";

var KEYS = ["atk", "mel", "spc", "dod", "jmp"];
var S = {
  active: false,
  role: "offline_solo",
  cont: null,
  lastRecv: 0,
  q: { atk: [], mel: [], spc: [], dod: [], jmp: [] },
  pend: { atk: [], mel: [], spc: [], dod: [], jmp: [] },
  sync: null,
  lastSend: 0,
  lastSync: 0
};
window.KinesisMP = S;

function clone(v) {
  try {
    return v == null ? null : JSON.parse(JSON.stringify(v));
  } catch (e) {
    return null;
  }
}

function resetAll() {
  S.cont = null;
  S.sync = null;
  S.lastRecv = 0;
  KEYS.forEach(function (k) {
    S.q[k] = [];
    S.pend[k] = [];
  });
}

window.addEventListener("kinesis:mp-start", function () {
  resetAll();
  S.role = (window.KinesisNetwork && window.KinesisNetwork.role) || "offline_solo";
  S.active = S.role === "host" || S.role === "joiner";
});

window.addEventListener("kinesis:net-role", function (e) {
  if (String(e.detail) === "offline_solo") {
    S.active = false;
    resetAll();
  }
});

networkSession.subscribe(function (msg) {
  if (!S.active || !msg) return;
  if (msg.type === "i") {
    S.cont = msg;
    S.lastRecv = Date.now();
    KEYS.forEach(function (k) {
      var a = msg[k];
      if (a && a.length) {
        for (var i = 0; i < a.length; i++) S.q[k].push(a[i]);
        while (S.q[k].length > 8) S.q[k].shift();
      }
    });
  } else if (msg.type === "s") {
    S.sync = msg;
  }
});

export function mpRemoteOut() {
  var c = S.cont;
  var fresh = !!c && Date.now() - S.lastRecv < 600;
  var mag = fresh ? c.mag || 0 : 0;
  var ride = fresh ? c.ride : "none";
  var chg = fresh ? c.chg || null : null;
  var q = S.q;
  return {
    analog: { x: fresh ? -c.mx * mag : 0, y: fresh ? -c.mz * mag : 0 },
    dodgeDir: q.dod.length ? q.dod.shift() : 0,
    riding: ride === "normal",
    specialFlight: ride === "special",
    jump: q.jmp.length ? !!q.jmp.shift() : false,
    ascend: !!(fresh && c.asc),
    descend: !!(fresh && c.desc),
    triggerAttack: q.atk.length ? q.atk.shift() : null,
    triggerMelee: q.mel.length ? q.mel.shift() : null,
    triggerSpecial: q.spc.length ? !!q.spc.shift() : false,
    triggerTrap: false,
    chargeType: chg,
    charging: !!chg
  };
}

function pose(f) {
  return { x: f.pos.x, z: f.pos.z, h: f.heading, hp: f.combat.hp, en: f.combat.energy };
}

function pull(f, t, snapAt, softAt, k) {
  var tx = -t.x;
  var tz = -t.z;
  var d = Math.hypot(f.pos.x - tx, f.pos.z - tz);
  if (d > snapAt) {
    f.pos.x = tx;
    f.pos.z = tz;
  } else if (d > softAt) {
    f.pos.x += (tx - f.pos.x) * k;
    f.pos.z += (tz - f.pos.z) * k;
  }
  if (typeof t.hp === "number") {
    f.combat.hp = t.hp;
    if (t.hp <= 0) f.combat.ko = true;
  }
  if (typeof t.en === "number") f.combat.energy = t.en;
}

export function mpFrame(player, enemy, inp, dt) {
  if (!S.active) return;
  var b = window.AndroidBridge;
  var now = Date.now();
  var p = S.pend;
  if (inp.atk) p.atk.push(clone(inp.atk));
  if (inp.mel) p.mel.push(clone(inp.mel));
  if (inp.spc) p.spc.push(1);
  if (inp.dod) p.dod.push(inp.dod);
  if (inp.jmp) p.jmp.push(1);
  var has = p.atk.length || p.mel.length || p.spc.length || p.dod.length || p.jmp.length;
  if (b && b.sendNetworkPacket && (has || now - S.lastSend > 33)) {
    var len = Math.hypot(inp.mx, inp.mz) || 1;
    var pkt = {
      type: "i",
      mx: inp.mx / len,
      mz: inp.mz / len,
      mag: inp.mag || 0,
      ride: inp.ride,
      asc: inp.asc ? 1 : 0,
      desc: inp.desc ? 1 : 0,
      chg: inp.chg || null,
      atk: p.atk,
      mel: p.mel,
      spc: p.spc,
      dod: p.dod,
      jmp: p.jmp
    };
    b.sendNetworkPacket(JSON.stringify(pkt));
    KEYS.forEach(function (k) {
      p[k] = [];
    });
    S.lastSend = now;
  }
  if (S.role === "host" && now - S.lastSync > 400 && b && b.sendNetworkPacket) {
    S.lastSync = now;
    b.sendNetworkPacket(JSON.stringify({ type: "s", p: pose(player), e: pose(enemy) }));
  }
  if (S.role === "joiner" && S.sync) {
    var s = S.sync;
    S.sync = null;
    pull(enemy, s.p, 3, 0.4, 0.5);
    pull(player, s.e, 4, 2.0, 0.3);
  }
}
