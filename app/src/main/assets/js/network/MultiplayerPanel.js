import { networkSession } from "./NetworkSession.js";

var panel = null;
var statusEl = null;
var addrEl = null;
var lastStatus = "Not connected";

function bridge() {
  return window.AndroidBridge;
}

function setStatus(t) {
  lastStatus = t;
  if (statusEl) statusEl.textContent = t;
}

window.addEventListener("kinesis:net-status", function (e) {
  setStatus(String(e.detail));
});
window.addEventListener("kinesis:net-role", function (e) {
  if (e.detail && e.detail !== "offline_solo") setStatus("Connected as " + e.detail);
});
networkSession.subscribe(function (msg) {
  if (msg && msg.type === "ping") setStatus("Ping received from the other phone");
});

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
}

function openPanel() {
  if (panel) return;
  var b = bridge();
  panel = mk("div", "position:fixed;inset:0;z-index:99998;background:rgba(0,0,0,0.85);display:flex;align-items:center;justify-content:center;padding:8px");
  var card = mk("div", "background:#181c23;color:#f3f1ed;border:1px solid rgba(255,255,255,0.2);border-radius:12px;padding:16px;width:100%;max-width:420px;max-height:92vh;overflow:auto;font:14px sans-serif");
  card.appendChild(mk("div", "font:700 18px sans-serif;margin-bottom:6px", "Multiplayer"));
  card.appendChild(mk("div", "opacity:0.7;font-size:12px;margin-bottom:8px", "Both phones must be on the same hotspot or Wi-Fi."));
  statusEl = mk("div", "background:#0d0f13;border-radius:8px;padding:8px;margin:8px 0;font-size:13px", lastStatus);
  card.appendChild(statusEl);
  if (!b || !b.hostGame) {
    setStatus("Multiplayer works only in the Android app");
  }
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
  card.appendChild(mkBtn("Send test ping", "#6a1b9a", function () {
    if (!bridge() || !bridge().sendNetworkPacket) return;
    bridge().sendNetworkPacket(JSON.stringify({ type: "ping", ts: Date.now() }));
    setStatus("Ping sent");
  }));
  card.appendChild(mkBtn("Disconnect", "#8d2b2b", function () {
    if (bridge() && bridge().disconnectGame) bridge().disconnectGame();
  }));
  card.appendChild(mkBtn("Close", "#37474f", closePanel));
  panel.appendChild(card);
  document.body.appendChild(panel);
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
