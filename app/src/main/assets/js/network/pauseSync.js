import { networkSession } from "./networkSession.js";

const original = networkSession.onNativePacket.bind(networkSession);
networkSession.onNativePacket = function (rawJson) {
  try {
    const msg = JSON.parse(rawJson);
    if (msg && msg.t === "pause") {
      window.dispatchEvent(new CustomEvent("kinesis:remote-pause", { detail: Boolean(msg.paused) }));
      return;
    }
  } catch (e) {}
  original(rawJson);
};
