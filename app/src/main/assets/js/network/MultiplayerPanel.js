import { networkSession } from "./NetworkSession.js";

var ELEMENTS = [["earth", "Earth"], ["fire", "Fire"], ["air", "Air"], ["water", "Water"]];
var panel = null;
var statusEl = null;
var addrEl = null;
var lobbyEl = null;
var lastStatus = "Not connected";
var role = "offline_solo";
var myPick = "earth";
var myReady = false;
var theirPick = null;
var theirReady = false;
var started = false;

function bridge() {
  return window.AndroidBridge;
}

function setStatus(t) {
  lastStatus = t;
  if (statusEl) statusEl.textContent = t;
}

function sendLobby() {
  var b = bridge();
  if (!b || !b.sendNetworkPacket || role === "offline_solo") return;
  b.sendNetworkPacket(JSON.stringify({ type: "lobby", pick: myPick, ready: myReady }));
}

function resetLobby() {
  myReady = false;
  theirPick = null;
  theirReady = false;
  started = false;
}

function mk(tag, css, text) {
  var el = document.createElement(tag);
  if (css) el.style.cssText = css;
  if (text) el.textContent = text;
  return el;
}

function mkBtn(label, color, onClick) {
  var b = mk("button", "display:block;width:100%;margin:8px 0;padding:10px;border:0;border-radius:8px;font:600 14px sans-serif;color:#fff;background:" + color, label);
  b.addEventListener("click", function (e) {
    e.stopPropagation();
    onClick();
  });
  return b;
}

function closePanel() {
  if (panel) panel.remove();
  panel = null;
  statusEl = null;
  addrEl = null;
  lobbyEl = null;
}

function checkStart() {
  if (started || !myReady || !theirReady || !theirPick) return;
  started = true;
  window.dispatchEvent(new CustomEvent("kinesis:mp-start", { detail: { me: myPick, them: theirPick } }));
  setStatus("Match started");
  setTimeout(closePanel, 300);
}

function renderLobby() {
  if (!lobbyEl) return;
  lobbyEl.textContent = "";
  if (role === "offline_solo") return;
  lobbyEl.appendChild(mk("div", "font:700 14px sans-serif;margin:8px 0 4px", "Pick your fighter"));
  var row = mk("div", "display:flex;gap:6px;flex-wrap:wrap");
  ELEMENTS.forEach(function (el) {
    var on = myPick === el[0];
    var b = mk("button", "flex:1;min-width:70px;padding:9px;border-radius:8px;border:2px solid " + (on ? "#ffd166" : "rgba(255,255,255,0.2)") + ";background:#0d0f13;color:#fff;font:600 13px sans-serif", el[1]);
    b.addEventListener("click", function (e) {
      e.stopPropagation();
      if (myReady) return;
      myPick = el[0];
      sendLobby();
      renderLobby();
    });
    row.appendChild(b);
  });
  lobbyEl.appendChild(row);
  var opp = theirPick ? (theirReady ? "ready as " + theirPick : "picking, now " + theirPick) : "connecting...";
  lobbyEl.appendChild(mk("div", "margin:8px 0;font-size:12px;opacity:0.85", "Opponent: " + opp));
  lobbyEl.appendChild(mkBtn(myReady ? "Ready (tap to undo)" : "Ready", myReady ? "#2e7d32" : "#ef6c00", function () {
    myReady = !myReady;
    sendLobby();
    renderLobby();
    checkStart();
  }));
}

window.addEventListener("kinesis:net-status", function (e) {
  setStatus(String(e.detail));
});
window.addEventListener("kinesis:net-role", function (e) {
  role = String(e.detail || "offline_solo");
  if (role === "offline_solo") resetLobby();
  else sendLobby();
  renderLobby();
});
networkSession.subscribe(function (msg) {
  if (!msg) return;
  if (msg.type === "ping") setStatus("Ping received from the other phone");
  if (msg.type === "lobby") {
    theirPick = msg.pick || theirPick;
    theirReady = !!msg.ready;
    renderLobby();
    checkStart();
  }
});
setInterval(function () {
  if (role !== "offline_solo" && !started) sendLobby();
}, 1500);

function openPanel() {
  if (panel) return;
  var b = bridge();
  if (b && b.getSessionMode) role = String(b.getSessionMode());
  if (started) resetLobby();
  panel = mk("div", "position:fixed;inset:0;z-index:99998;background:rgba(0,0,0,0.85);display:flex;align-items:center;justify-content:center;padding:8px");
  var card = mk("div", "background:#181c23;color:#f3f1ed;border:1px solid rgba(255,255,255,0.2);border-radius:12px;padding:16px;width:100%;max-width:420px;max-height:92vh;overflow:auto;font:14px sans-serif");
  card.appendChild(mk("div", "font:700 18px sans-serif;margin-bottom:6px", "Multiplayer"));
  card.appendChild(mk("div", "opacity:0.7;font-size:12px;margin-bottom:8px", "Both phones must be on the same hotspot or Wi-Fi."));
  statusEl = mk("div", "background:#0d0f13;border-radius:8px;padding:8px;margin:8px 0;font-size:13px", lastStatus);
  card.appendChild(statusEl);
  if (!b || !b.hostGame) setStatus("Multiplayer works only in the Android app");
  lobbyEl = mk("div", "");
  card.appendChild(lobbyEl);
  card.appendChild(mkBtn("Host a game", "#2e7d32", function () {
    if (!bridge() || !bridge().hostGame) return;
    bridge().hostGame();
    setTimeout(function () {
      if (addrEl) addrEl.textContent = "Your address: " + bridge().getLocalAddress();
    }, 400);
  }));
  addrEl = mk("div", "font:600 14px monospace;margin:4px 0 10px", "");
  card.appendChild(addrEl);
  var input = mk("input", "width:100%;box-sizing:border-box;padding:10px;border-radius:8px;border:1px solid rgba(255,255,255,0.25);background:#0d0f13;color:#fff;font-size:14px");
  input.placeholder = "Host address, like 192.168.43.1:8765";
  card.appendChild(input);
  card.appendChild(mkBtn("Join a game", "#1565c0", function () {
    if (!bridge() || !bridge().joinGame) return;
    bridge().joinGame(input.value);
  }));
  card.appendChild(mkBtn("Disconnect", "#8d2b2b", function () {
    if (bridge() && bridge().disconnectGame) bridge().disconnectGame();
  }));
  card.appendChild(mkBtn("Close", "#37474f", closePanel));
  panel.appendChild(card);
  document.body.appendChild(panel);
  renderLobby();
}

function inject() {
  var ps = document.querySelectorAll("p");
  for (var i = 0; i < ps.length; i++) {
    if (ps[i].textContent.trim() === "Paused") {
      var card = ps[i].parentElement;
      if (card && !card.querySelector("[data-mp]")) {
        var b = mk("button", "display:block;width:100%;margin:10px 0 0;padding:10px;border-radius:8px;border:1px solid rgba(255,255,255,0.3);background:#2a3140;color:#ffd166;font:600 13px sans-serif", "Multiplayer");
        b.setAttribute("data-mp", "1");
        b.addEventListener("click", function (e) {
          e.stopPropagation();
          openPanel();
        });
        card.appendChild(b);
      }
    }
  }
}

setInterval(inject, 600);
