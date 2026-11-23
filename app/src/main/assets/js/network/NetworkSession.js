/**
 * Clean offline multiplayer abstraction ready for a future Host/Joiner transport.
 * Currently runs locally in "offline_solo" mode where the CPU AI runs inside Viewport3D.
 */
export class NetworkSession {
  constructor() {
    this.role = "offline_solo";
    this.seq = 0;
    this.listeners = new Set();

    try {
      window.AndroidBridge?.initOfflineSession?.();
    } catch {
      // Browser fallback
    }
  }

  subscribe(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  onNativeRole(role) {
    this.role = role || "offline_solo";
  }

  onNativePacket(rawJson) {
    try {
      const msg = JSON.parse(rawJson);
      for (const fn of this.listeners) fn(msg);
    } catch {
      // Ignore malformed transport packet
    }
  }

  sendInputFrame(inputPayload) {
    if (this.role === "offline_solo") return;
    const envelope = {
      type: "input_frame",
      seq: ++this.seq,
      ts: Date.now(),
      payload: inputPayload
    };
    window.AndroidBridge?.sendNetworkPacket?.(JSON.stringify(envelope));
  }

  broadcastHostSnapshot(snapshotPayload) {
    if (this.role !== "host") return;
    const envelope = {
      type: "state_snapshot",
      seq: ++this.seq,
      ts: Date.now(),
      payload: snapshotPayload
    };
    window.AndroidBridge?.sendNetworkPacket?.(JSON.stringify(envelope));
  }
}

export const networkSession = new NetworkSession();
window.KinesisNetwork = networkSession;

================================================================================
