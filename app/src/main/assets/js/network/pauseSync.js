import { networkSession } from "./networkSession.js";

const original = networkSession.onNativePacket.bind(networkSession);
networkSession.onNativePacket = function (rawJson) {
  try {
    const msg = JSON.parse(rawJson);
    if (msg && msg.t === "pause") {
      window.dispatchEvent(new CustomEvent("kinesis:remote-pause", { detail: Boolean(msg.paused) }));
      return;
    }
    if (msg && msg.t === "pp") {
      window.dispatchEvent(new CustomEvent("kinesis:peer-pos", { detail: msg }));
      return;
    }
  } catch (e) {}
  original(rawJson);
};
