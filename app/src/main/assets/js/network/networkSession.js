var __defProp = Object.defineProperty;
var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
var __publicField = (obj, key, value) => __defNormalProp(obj, typeof key !== "symbol" ? key + "" : key, value);
import { GAME_VERSION } from "../version.js";
const ELEMENTS = ["earth", "fire", "air", "water"];
function getBridge() {
  if (typeof window === "undefined") return void 0;
  return window.AndroidBridge;
}
function makePeerId() {
  const rand = Math.floor(Math.random() * 4294967295).toString(16).padStart(8, "0");
  return `p_${Date.now().toString(36)}_${rand}`;
}
function createDefaultConfig(seed = 133742069) {
  return {
    preset: "1v1",
    arenaTheme: "training",
    timeOfDay: "day",
    weather: "clear",
    rounds: 3,
    timeLimitSec: 0,
    difficulty: 1,
    freeForAll: false,
    friendlyFire: false,
    dupElementsAllowed: true,
    seed,
    slots: [
      {
        slotIndex: 0,
        team: "A",
        isCpu: false,
        peerId: null,
        playerName: "Host",
        element: "earth",
        ready: true
      },
      {
        slotIndex: 1,
        team: "B",
        isCpu: false,
        peerId: null,
        playerName: "Open Slot",
        element: "fire",
        ready: false
      }
    ]
  };
}
function createEmptyControllerInput() {
  return {
    analog: { x: 0, y: 0 },
    jump: false,
    dodgeDir: 0,
    ascend: false,
    descend: false,
    triggerAttack: null,
    triggerMelee: null,
    triggerSpecial: false,
    triggerTrap: false,
    chargeType: null,
    charging: false,
    riding: "none",
    specialFlight: false,
    targetSlot: -1
  };
}
class NetworkSession {
  constructor() {
    __publicField(this, "role", "offline_solo");
    __publicField(this, "statusText", "Idle");
    __publicField(this, "localAddress", "");
    __publicField(this, "joinAddress", "");
    __publicField(this, "localPeerId", makePeerId());
    __publicField(this, "localSlot", 0);
    __publicField(this, "localElement", "earth");
    __publicField(this, "localReady", false);
    __publicField(this, "seq", 0);
    __publicField(this, "config", createDefaultConfig());
    __publicField(this, "peers", []);
    __publicField(this, "peerLastSeenMs", /* @__PURE__ */ new Map());
    __publicField(this, "matchActive", false);
    __publicField(this, "rejectedReason", null);
    __publicField(this, "uiListeners", /* @__PURE__ */ new Set());
    __publicField(this, "eventListeners", /* @__PURE__ */ new Set());
    __publicField(this, "packetListeners", /* @__PURE__ */ new Set());
    __publicField(this, "snapshotListeners", /* @__PURE__ */ new Set());
    // Per-slot incoming remote input state (0..3)
    __publicField(this, "remoteQueues", [0, 1, 2, 3].map(() => ({
      latest: createEmptyControllerInput(),
      pendingJump: false,
      pendingDodge: 0,
      pendingAttack: null,
      pendingMelee: null,
      pendingSpecial: false,
      pendingTrap: false
    })));
    __publicField(this, "joinRetryTimer", null);
    __publicField(this, "heartbeatTimer", null);
    __publicField(this, "lastInputSentAt", 0);
    __publicField(this, "lastSentContinuousKey", "");
    __publicField(this, "lastSentInputSeq", 0);
    __publicField(this, "lastRemoteInputSeq", [-1, -1, -1, -1]);
    const bridge = getBridge();
    try {
      const mode = bridge?.getSessionMode?.();
      if (mode === "host" || mode === "joiner") {
        this.role = mode;
      }
    } catch {
    }
  }
  isBridgeAvailable() {
    const bridge = getBridge();
    return Boolean(bridge && typeof bridge.sendNetworkPacket === "function");
  }
  getRole() {
    return this.role;
  }
  getLocalSlot() {
    return this.localSlot;
  }
  getLobbySnapshot() {
    const connectedPeersCount = this.peers.filter((p) => !p.isHost && p.connected).length;
    return {
      role: this.role,
      statusText: this.statusText,
      localAddress: this.localAddress,
      joinAddress: this.joinAddress,
      localPeerId: this.localPeerId,
      localSlot: this.localSlot,
      localElement: this.localElement,
      localReady: this.localReady,
      connectedPeersCount,
      peers: this.peers.map((p) => ({ ...p })),
      config: {
        ...this.config,
        slots: this.config.slots.map((s) => ({ ...s }))
      },
      matchActive: this.matchActive,
      rejectedReason: this.rejectedReason
    };
  }
  subscribeLobby(fn) {
    this.uiListeners.add(fn);
    fn(this.getLobbySnapshot());
    return () => {
      this.uiListeners.delete(fn);
    };
  }
  subscribeEvents(fn) {
    this.eventListeners.add(fn);
    return () => {
      this.eventListeners.delete(fn);
    };
  }
  subscribe(fn) {
    this.packetListeners.add(fn);
    return () => {
      this.packetListeners.delete(fn);
    };
  }
  onHostSnapshot(fn) {
    this.snapshotListeners.add(fn);
    return () => {
      this.snapshotListeners.delete(fn);
    };
  }
  emitLobby() {
    const snap = this.getLobbySnapshot();
    for (const fn of this.uiListeners) {
      fn(snap);
    }
  }
  dispatchWindowEvent(name, detail) {
    if (typeof window === "undefined") return;
    try {
      window.dispatchEvent(new CustomEvent(name, { detail }));
    } catch {
    }
  }
  setStatus(text) {
    this.statusText = text;
    this.dispatchWindowEvent("kinesis:net-status", text);
    this.emitLobby();
  }
  setRoleInternal(nextRole) {
    this.role = nextRole;
    this.dispatchWindowEvent("kinesis:net-role", nextRole);
    this.emitLobby();
  }
  emitPeersEvent() {
    const count = this.peers.filter((p) => !p.isHost && p.connected).length;
    this.dispatchWindowEvent("kinesis:net-peers", count);
  }
  sendPacket(pkt) {
    const bridge = getBridge();
    if (!bridge?.sendNetworkPacket) return;
    try {
      bridge.sendNetworkPacket(
        JSON.stringify({
          ...pkt,
          fromPeerId: this.localPeerId,
          seq: ++this.seq
        })
      );
    } catch {
    }
  }
  startHostSession(initialTheme = "training", tod = "day", weather = "clear") {
    this.stopTimers();
    this.rejectedReason = null;
    this.matchActive = false;
    this.clearRemoteInputs();
    const bridge = getBridge();
    try {
      bridge?.hostGame?.();
      this.localAddress = bridge?.getLocalAddress?.() ?? "";
    } catch {
      this.localAddress = "";
    }
    this.localSlot = 0;
    this.localReady = true;
    const seed = (Date.now() ^ 1369698973) >>> 0 || 133742069;
    this.config = createDefaultConfig(seed);
    this.config.arenaTheme = initialTheme;
    this.config.timeOfDay = tod;
    this.config.weather = weather;
    this.config.slots[0].peerId = this.localPeerId;
    this.config.slots[0].element = this.localElement;
    this.config.slots[0].ready = true;
    this.peers = [
      {
        peerId: this.localPeerId,
        slot: 0,
        name: "Host (P1)",
        element: this.localElement,
        ready: true,
        isHost: true,
        connected: true
      }
    ];
    this.peerLastSeenMs.clear();
    this.setRoleInternal("host");
    this.setStatus(
      this.localAddress ? `Hosting at ${this.localAddress}` : "Hosting — waiting for players"
    );
    this.emitPeersEvent();
    this.startHostHeartbeat();
  }
  refreshLocalAddress() {
    try {
      this.localAddress = getBridge()?.getLocalAddress?.() ?? this.localAddress;
    } catch {
    }
    this.emitLobby();
    return this.localAddress;
  }
  joinHostSession(address, preferredElement) {
    const trimmed = address.trim();
    if (!trimmed) {
      this.setStatus("Enter the host IP or address");
      return;
    }
    this.stopTimers();
    this.rejectedReason = null;
    this.matchActive = false;
    this.clearRemoteInputs();
    this.joinAddress = trimmed;
    this.localElement = preferredElement;
    this.localReady = false;
    this.localSlot = -1;
    this.peers = [];
    this.setRoleInternal("joiner");
    this.setStatus(`Connecting to ${trimmed}...`);
    try {
      getBridge()?.joinGame?.(trimmed);
    } catch {
      this.setStatus("Unable to start connection");
      return;
    }
    this.sendJoinHandshake();
    this.joinRetryTimer = window.setInterval(() => {
      if (this.role !== "joiner" || this.localSlot >= 0 || this.rejectedReason) {
        if (this.joinRetryTimer !== null) {
          window.clearInterval(this.joinRetryTimer);
          this.joinRetryTimer = null;
        }
        return;
      }
      this.sendJoinHandshake();
    }, 650);
  }
  sendJoinHandshake() {
    this.sendPacket({
      t: "join",
      v: GAME_VERSION,
      peerId: this.localPeerId,
      name: "Player",
      element: this.localElement
    });
  }
  disconnectSession(notifyPeer = true) {
    if (notifyPeer && this.role !== "offline_solo") {
      this.sendPacket({ t: "leave", peerId: this.localPeerId, slot: this.localSlot });
    }
    this.stopTimers();
    this.clearRemoteInputs();
    this.matchActive = false;
    this.rejectedReason = null;
    this.peers = [];
    this.peerLastSeenMs.clear();
    this.localSlot = 0;
    this.localReady = false;
    try {
      getBridge()?.disconnectGame?.();
    } catch {
    }
    this.setRoleInternal("offline_solo");
    this.setStatus("Disconnected");
    this.emitPeersEvent();
  }
  stopTimers() {
    if (this.joinRetryTimer !== null) {
      window.clearInterval(this.joinRetryTimer);
      this.joinRetryTimer = null;
    }
    if (this.heartbeatTimer !== null) {
      window.clearInterval(this.heartbeatTimer);
      this.heartbeatTimer = null;
    }
  }
  startHostHeartbeat() {
    if (this.heartbeatTimer !== null) {
      window.clearInterval(this.heartbeatTimer);
    }
    this.heartbeatTimer = window.setInterval(() => {
      if (this.role !== "host") return;
      const now = Date.now();
      let changed = false;
      for (const peer of this.peers) {
        if (peer.isHost || !peer.connected) continue;
        const last = this.peerLastSeenMs.get(peer.peerId) ?? now;
        if (now - last > 7e3) {
          peer.connected = false;
          changed = true;
          this.handlePeerDropped(peer);
        }
      }
      if (changed) {
        this.emitPeersEvent();
        this.broadcastHostConfig();
      }
    }, 1500);
  }
  handlePeerDropped(peer) {
    const slot = this.config.slots.find((s) => s.peerId === peer.peerId);
    if (slot) {
      slot.peerId = null;
      slot.isCpu = this.matchActive;
      slot.playerName = this.matchActive ? "CPU (Dropped)" : "Open Slot";
      slot.ready = this.matchActive;
    }
    if (this.matchActive && peer.slot >= 0) {
      this.sendPacket({
        t: "ev",
        kind: "slot_cpu",
        data: { slot: peer.slot, peerId: peer.peerId }
      });
      for (const fn of this.eventListeners) {
        fn({ kind: "slot_cpu", data: { slot: peer.slot, peerId: peer.peerId } });
      }
    }
    this.setStatus(`${peer.name} disconnected${this.matchActive ? " — switched to CPU" : ""}`);
  }
  // Called by native Kotlin layer when session role updates
  onNativeRole(role) {
    const normalized = role === "host" ? "host" : role === "joiner" ? "joiner" : "offline_solo";
    if (normalized === this.role) return;
    this.setRoleInternal(normalized);
  }
  // Called by native Kotlin layer with incoming JSON packets
  onNativePacket(rawJson) {
    let msg;
    try {
      msg = JSON.parse(rawJson);
    } catch {
      return;
    }
    if (msg.fromPeerId && msg.fromPeerId === this.localPeerId) {
      return;
    }
    for (const fn of this.packetListeners) {
      fn(msg);
    }
    const fromPeerId = typeof msg.fromPeerId === "string" ? msg.fromPeerId : void 0;
    if (fromPeerId) {
      this.peerLastSeenMs.set(fromPeerId, Date.now());
    }
    const t = msg.t;
    if (this.role === "host") {
      this.handlePacketAsHost(t, msg);
    } else if (this.role === "joiner") {
      this.handlePacketAsJoiner(t, msg);
    }
  }
  pickFreeElement(excludeSlotIndex = -1) {
    const used = new Set(
      this.config.slots.filter((s) => s.slotIndex !== excludeSlotIndex).map((s) => s.element)
    );
    return ELEMENTS.find((el) => !used.has(el)) ?? "earth";
  }
  handlePacketAsHost(t, msg) {
    if (t === "join") {
      const peerId = String(msg.peerId ?? msg.fromPeerId ?? "");
      if (!peerId) return;
      const version = String(msg.v ?? "");
      if (version !== GAME_VERSION) {
        this.sendPacket({
          t: "reject",
          toPeerId: peerId,
          reason: `Version mismatch (Host ${GAME_VERSION}, You ${version || "unknown"})`
        });
        return;
      }
      let existingPeer = this.peers.find((p) => p.peerId === peerId);
      let targetSlot = this.config.slots.find((s) => s.peerId === peerId);
      if (!targetSlot) {
        targetSlot = this.config.slots.find(
          (s, i) => i > 0 && !s.isCpu && !s.peerId
        );
      }
      if (!targetSlot && this.config.slots.length < 4) {
        const idx = this.config.slots.length;
        const requestedEl2 = ELEMENTS.includes(msg.element) ? msg.element : ELEMENTS[idx % ELEMENTS.length];
        const resolvedEl = this.config.dupElementsAllowed ? requestedEl2 : this.pickFreeElement();
        targetSlot = {
          slotIndex: idx,
          team: idx % 2 === 0 ? "A" : "B",
          isCpu: false,
          peerId,
          playerName: `Player ${idx + 1}`,
          element: resolvedEl,
          ready: false
        };
        this.config.slots.push(targetSlot);
      }
      if (!targetSlot) {
        this.sendPacket({
          t: "reject",
          toPeerId: peerId,
          reason: "Match room is full (4/4 fighters)"
        });
        return;
      }
      const requestedEl = ELEMENTS.includes(msg.element) ? msg.element : targetSlot.element;
      const conflict = !this.config.dupElementsAllowed && this.config.slots.some(
        (s) => s.slotIndex !== targetSlot.slotIndex && s.element === requestedEl
      );
      targetSlot.peerId = peerId;
      targetSlot.isCpu = false;
      targetSlot.element = conflict ? this.pickFreeElement(targetSlot.slotIndex) : requestedEl;
      targetSlot.ready = false;
      targetSlot.playerName = `Player ${targetSlot.slotIndex + 1}`;
      this.peerLastSeenMs.set(peerId, Date.now());
      if (!existingPeer) {
        existingPeer = {
          peerId,
          slot: targetSlot.slotIndex,
          name: targetSlot.playerName,
          element: targetSlot.element,
          ready: false,
          isHost: false,
          connected: true
        };
        this.peers.push(existingPeer);
      } else {
        existingPeer.slot = targetSlot.slotIndex;
        existingPeer.element = targetSlot.element;
        existingPeer.ready = false;
        existingPeer.connected = true;
      }
      this.sendPacket({
        t: "welcome",
        v: GAME_VERSION,
        toPeerId: peerId,
        assignedSlot: targetSlot.slotIndex,
        config: this.config,
        peers: this.peers
      });
      this.setStatus(`${existingPeer.name} joined`);
      this.emitPeersEvent();
      this.broadcastHostConfig();
      return;
    }
    if (t === "pick") {
      const peerId = String(msg.peerId ?? msg.fromPeerId ?? "");
      const el = msg.element;
      if (!ELEMENTS.includes(el)) return;
      const slot = this.config.slots.find((s) => s.peerId === peerId);
      if (!slot) return;
      if (!this.config.dupElementsAllowed && this.config.slots.some((s) => s.slotIndex !== slot.slotIndex && s.element === el)) {
        this.broadcastHostConfig();
        return;
      }
      slot.element = el;
      const peer = this.peers.find((p) => p.peerId === peerId);
      if (peer) peer.element = el;
      this.broadcastHostConfig();
      return;
    }
    if (t === "ready") {
      const peerId = String(msg.peerId ?? msg.fromPeerId ?? "");
      const ready = Boolean(msg.ready);
      const slot = this.config.slots.find((s) => s.peerId === peerId);
      if (slot) slot.ready = ready;
      const peer = this.peers.find((p) => p.peerId === peerId);
      if (peer) peer.ready = ready;
      this.broadcastHostConfig();
      return;
    }
    if (t === "leave") {
      const peerId = String(msg.peerId ?? msg.fromPeerId ?? "");
      const peer = this.peers.find((p) => p.peerId === peerId);
      if (peer) {
        peer.connected = false;
        this.handlePeerDropped(peer);
        this.emitPeersEvent();
        this.broadcastHostConfig();
      }
      return;
    }
    if (t === "pause_req") {
      const peerId = String(msg.peerId ?? msg.fromPeerId ?? "");
      const peer = this.peers.find((p) => p.peerId === peerId && p.connected);
      if (!peer) return;
      const slot = Number.isInteger(Number(msg.slot)) ? Number(msg.slot) : peer.slot;
      const wantPause = Boolean(msg.wantPause);
      for (const fn of this.eventListeners) {
        fn({
          kind: "pause_req",
          data: {
            peerId,
            slot,
            name: peer.name || `Player ${slot + 1}`,
            wantPause
          }
        });
      }
      return;
    }
    if (t === "i") {
      const slot = Number(msg.slot);
      const input = msg.input;
      if (Number.isInteger(slot) && slot >= 0 && slot < 4 && input) {
        const inputSeq = typeof msg.inputSeq === "number" ? msg.inputSeq : Number(msg.seq);
        if (Number.isFinite(inputSeq)) {
          if (inputSeq <= this.lastRemoteInputSeq[slot]) {
            return;
          }
          this.lastRemoteInputSeq[slot] = inputSeq;
        }
        this.pushRemoteInput(slot, input);
      }
    }
  }
  handlePacketAsJoiner(t, msg) {
    if (t === "pause_res") {
      if (msg.toPeerId && msg.toPeerId !== this.localPeerId) return;
      for (const fn of this.eventListeners) {
        fn({
          kind: "pause_res",
          data: {
            accepted: Boolean(msg.accepted),
            paused: Boolean(msg.paused)
          }
        });
      }
      return;
    }
    if (t === "welcome") {
      if (msg.toPeerId && msg.toPeerId !== this.localPeerId) return;
      const slot = Number(msg.assignedSlot ?? 1);
      this.localSlot = Number.isInteger(slot) && slot >= 0 && slot < 4 ? slot : 1;
      if (this.joinRetryTimer !== null) {
        window.clearInterval(this.joinRetryTimer);
        this.joinRetryTimer = null;
      }
      if (msg.config) {
        this.config = msg.config;
      }
      if (Array.isArray(msg.peers)) {
        this.peers = msg.peers;
      }
      const mySlot = this.config.slots.find((s) => s.slotIndex === this.localSlot);
      if (mySlot) {
        this.localElement = mySlot.element;
        this.localReady = mySlot.ready;
      }
      this.setStatus(`Connected as Slot ${this.localSlot + 1}`);
      this.emitPeersEvent();
      return;
    }
    if (t === "reject") {
      if (msg.toPeerId && msg.toPeerId !== this.localPeerId) return;
      this.rejectedReason = String(msg.reason ?? "Connection rejected by host");
      if (this.joinRetryTimer !== null) {
        window.clearInterval(this.joinRetryTimer);
        this.joinRetryTimer = null;
      }
      this.setStatus(this.rejectedReason);
      return;
    }
    if (t === "cfg") {
      if (msg.config) {
        this.config = msg.config;
      }
      if (Array.isArray(msg.peers)) {
        this.peers = msg.peers;
      }
      const mySlot = this.config.slots.find((s) => s.peerId === this.localPeerId);
      if (mySlot) {
        this.localSlot = mySlot.slotIndex;
        this.localElement = mySlot.element;
        this.localReady = mySlot.ready;
      }
      this.emitPeersEvent();
      this.emitLobby();
      return;
    }
    if (t === "start") {
      if (msg.config) {
        this.config = msg.config;
      }
      const mySlot = this.config.slots.find((s) => s.peerId === this.localPeerId);
      if (mySlot) {
        this.localSlot = mySlot.slotIndex;
        this.localElement = mySlot.element;
      }
      this.matchActive = true;
      this.clearRemoteInputs();
      const matchCfg = this.buildBattleMatchConfig();
      this.dispatchWindowEvent("kinesis:match-start", matchCfg);
      const gameApi = window.KinesisGame;
      gameApi?.startMatch(matchCfg);
      this.emitLobby();
      return;
    }
    if (t === "s") {
      const snapshot = msg.snapshot;
      if (snapshot) {
        if (this.snapshotListeners.size > 0) {
          for (const fn of this.snapshotListeners) fn(snapshot);
        } else {
          const gameApi = window.KinesisGame;
          gameApi?.applySnapshot(snapshot);
        }
      }
      return;
    }
    if (t === "ev") {
      const ev = {
        kind: msg.kind,
        data: msg.data ?? void 0
      };
      if (ev.kind === "slot_cpu" && typeof ev.data?.slot === "number") {
        const target = this.config.slots.find((s) => s.slotIndex === ev.data.slot);
        if (target) {
          target.isCpu = true;
          target.peerId = null;
        }
      }
      for (const fn of this.eventListeners) {
        fn(ev);
      }
      return;
    }
    if (t === "end") {
      this.matchActive = false;
      const reason = String(msg.reason ?? "Host ended match");
      this.dispatchWindowEvent("kinesis:match-end", reason);
      const gameApi = window.KinesisGame;
      gameApi?.stopMatch();
      for (const fn of this.eventListeners) {
        fn({ kind: "end", data: { reason } });
      }
      this.setStatus(reason);
    }
  }
  // --- Host Controls (synced to all joiners) ---
  broadcastHostConfig() {
    if (this.role !== "host") return;
    this.sendPacket({
      t: "cfg",
      v: GAME_VERSION,
      config: this.config,
      peers: this.peers
    });
    this.emitLobby();
  }
  updateHostConfig(updater) {
    if (this.role !== "host") return;
    const next = updater({
      ...this.config,
      slots: this.config.slots.map((s) => ({ ...s }))
    });
    if (!next.dupElementsAllowed) {
      const used = /* @__PURE__ */ new Set();
      for (const s of next.slots) {
        if (used.has(s.element)) {
          s.element = ELEMENTS.find((e) => !used.has(e)) ?? s.element;
        }
        used.add(s.element);
      }
    }
    next.slots.forEach((s, idx) => {
      s.slotIndex = idx;
      if (s.peerId) {
        const peer = this.peers.find((p) => p.peerId === s.peerId);
        if (peer) {
          peer.slot = idx;
          peer.element = s.element;
          peer.ready = s.ready;
        }
      }
    });
    const hostSlot = next.slots.find((s) => s.peerId === this.localPeerId);
    if (hostSlot) {
      this.localSlot = hostSlot.slotIndex;
      this.localElement = hostSlot.element;
    }
    this.config = next;
    this.broadcastHostConfig();
  }
  applyHostPreset(preset) {
    if (this.role !== "host") return;
    this.updateHostConfig((prev) => {
      const connectedJoiners = this.peers.filter((p) => !p.isHost && p.connected);
      const makeSlot = (idx, team, isCpu, defaultEl) => {
        if (idx === 0) {
          return {
            slotIndex: 0,
            team,
            isCpu: false,
            peerId: this.localPeerId,
            playerName: "Host (P1)",
            element: this.localElement,
            ready: true
          };
        }
        const peer = connectedJoiners[idx - 1];
        if (!isCpu && peer) {
          return {
            slotIndex: idx,
            team,
            isCpu: false,
            peerId: peer.peerId,
            playerName: `Player ${idx + 1}`,
            element: peer.element,
            ready: peer.ready
          };
        }
        return {
          slotIndex: idx,
          team,
          isCpu,
          peerId: null,
          playerName: isCpu ? `CPU ${idx + 1}` : "Open Slot",
          element: defaultEl,
          ready: isCpu
        };
      };
      let slots = prev.slots;
      let freeForAll = false;
      if (preset === "1v1") {
        slots = [makeSlot(0, "A", false, "earth"), makeSlot(1, "B", connectedJoiners.length === 0, "fire")];
      } else if (preset === "2v1_cpu") {
        slots = [
          makeSlot(0, "A", false, "earth"),
          makeSlot(1, "A", connectedJoiners.length === 0, "air"),
          makeSlot(2, "B", true, "fire")
        ];
      } else if (preset === "2v2_cpu") {
        slots = [
          makeSlot(0, "A", false, "earth"),
          makeSlot(1, "A", true, "air"),
          makeSlot(2, "B", connectedJoiners.length === 0, "fire"),
          makeSlot(3, "B", true, "water")
        ];
      } else if (preset === "ffa_3") {
        freeForAll = true;
        slots = [
          makeSlot(0, "A", false, "earth"),
          makeSlot(1, "B", connectedJoiners.length < 1, "fire"),
          makeSlot(2, "B", connectedJoiners.length < 2, "air")
        ];
      } else if (preset === "2v1_humans") {
        slots = [
          makeSlot(0, "A", false, "earth"),
          makeSlot(1, "A", false, "air"),
          makeSlot(2, "B", false, "fire")
        ];
      } else if (preset === "3v1_boss") {
        slots = [
          makeSlot(0, "A", false, "earth"),
          makeSlot(1, "A", connectedJoiners.length < 1, "air"),
          makeSlot(2, "A", connectedJoiners.length < 2, "water"),
          makeSlot(3, "B", true, "fire")
        ];
      } else if (preset === "2v2_teams") {
        slots = [
          makeSlot(0, "A", false, "earth"),
          makeSlot(1, "A", connectedJoiners.length < 1, "air"),
          makeSlot(2, "B", connectedJoiners.length < 2, "fire"),
          makeSlot(3, "B", connectedJoiners.length < 3, "water")
        ];
      } else if (preset === "ffa_4") {
        freeForAll = true;
        slots = [
          makeSlot(0, "A", false, "earth"),
          makeSlot(1, "B", connectedJoiners.length < 1, "fire"),
          makeSlot(2, "A", connectedJoiners.length < 2, "air"),
          makeSlot(3, "B", connectedJoiners.length < 3, "water")
        ];
      }
      return {
        ...prev,
        preset,
        freeForAll,
        slots
      };
    });
  }
  startHostMatch() {
    if (this.role !== "host") return false;
    const seed = (Date.now() ^ 2654435769) >>> 0 || 133742069;
    this.config.seed = seed;
    this.matchActive = true;
    this.clearRemoteInputs();
    this.sendPacket({
      t: "start",
      v: GAME_VERSION,
      config: this.config,
      seed
    });
    const matchCfg = this.buildBattleMatchConfig();
    this.dispatchWindowEvent("kinesis:match-start", matchCfg);
    const gameApi = window.KinesisGame;
    gameApi?.startMatch(matchCfg);
    this.emitLobby();
    return true;
  }
  sendHostMatchEvent(kind, data) {
    if (this.role !== "host") return;
    if (kind === "end") {
      this.matchActive = false;
      this.sendPacket({ t: "end", reason: String(data?.reason ?? "Host ended match") });
      this.dispatchWindowEvent("kinesis:match-end", String(data?.reason ?? "Host ended match"));
      return;
    }
    if (kind === "restart" || kind === "rematch") {
      const nextSeed = (Date.now() ^ 1831565813) >>> 0 || 133742069;
      this.config.seed = nextSeed;
      this.clearRemoteInputs();
      this.sendPacket({ t: "ev", kind, data: { ...data, seed: nextSeed } });
      return;
    }
    this.sendPacket({ t: "ev", kind, data });
  }
  sendHostCombatEvent(kind, data) {
    if (this.role !== "host") return;
    this.sendPacket({ t: "ev", kind, data });
  }
  respondToJoinerPause(peerId, accept, pausedNow) {
    if (this.role !== "host") return;
    this.sendPacket({
      t: "pause_res",
      toPeerId: peerId,
      accepted: accept,
      paused: pausedNow
    });
    if (accept) {
      this.sendHostMatchEvent(pausedNow ? "pause" : "resume", { paused: pausedNow });
    }
  }
  sendJoinerPauseRequest(wantPause) {
    if (this.role !== "joiner") return;
    this.sendPacket({
      t: "pause_req",
      peerId: this.localPeerId,
      slot: this.localSlot,
      wantPause
    });
  }
  // --- Joiner Lobby Actions (element + ready ONLY) ---
  sendJoinerPickElement(element) {
    if (this.role === "host") {
      this.localElement = element;
      this.updateHostConfig((prev) => {
        const mySlot2 = prev.slots.find((s) => s.peerId === this.localPeerId);
        if (mySlot2) mySlot2.element = element;
        return prev;
      });
      return;
    }
    if (this.role !== "joiner") return;
    if (!this.config.dupElementsAllowed && this.config.slots.some(
      (s) => s.slotIndex !== this.localSlot && s.element === element
    )) {
      return;
    }
    this.localElement = element;
    const mySlot = this.config.slots.find((s) => s.slotIndex === this.localSlot);
    if (mySlot) mySlot.element = element;
    this.sendPacket({
      t: "pick",
      peerId: this.localPeerId,
      slot: this.localSlot,
      element
    });
    this.emitLobby();
  }
  sendJoinerReady(ready) {
    if (this.role !== "joiner") return;
    this.localReady = ready;
    const mySlot = this.config.slots.find((s) => s.slotIndex === this.localSlot);
    if (mySlot) mySlot.ready = ready;
    this.sendPacket({
      t: "ready",
      peerId: this.localPeerId,
      slot: this.localSlot,
      ready
    });
    this.emitLobby();
  }
  buildBattleMatchConfig() {
    const localSlot = this.config.slots.findIndex((s) => s.peerId === this.localPeerId);
    const resolvedLocalSlot = localSlot >= 0 ? localSlot : Math.max(0, this.localSlot);
    return {
      slots: this.config.slots.map((s, idx) => {
        let control = "ai";
        if (s.isCpu || !s.peerId && idx > 0) {
          control = "ai";
        } else if (idx === resolvedLocalSlot) {
          control = "p1";
        } else {
          control = "remote";
        }
        return {
          team: s.team,
          control,
          element: s.element,
          peerId: s.peerId ?? void 0,
          label: idx === resolvedLocalSlot ? "You" : control === "ai" ? `CPU ${idx + 1}` : s.playerName || `P${idx + 1}`
        };
      }),
      rounds: this.config.rounds,
      mpLayout: "split",
      // Ignored for WiFi single-camera local view
      freeForAll: this.config.freeForAll,
      friendlyFire: this.config.friendlyFire,
      difficulty: this.config.difficulty,
      timeLimitSec: this.config.timeLimitSec,
      seed: this.config.seed,
      localSlot: resolvedLocalSlot,
      dupElementsAllowed: this.config.dupElementsAllowed
    };
  }
  // --- Gameplay Input & Snapshot Sync ---
  sendInputFrame(slotOrInput, maybeInput) {
    if (this.role !== "joiner") return;
    const slot = typeof slotOrInput === "number" ? slotOrInput : this.localSlot;
    const inputPayload = typeof slotOrInput === "number" ? maybeInput : slotOrInput;
    if (!inputPayload) return;
    const now = performance.now();
    const hasOneShot = inputPayload.jump || inputPayload.dodgeDir !== 0 || inputPayload.triggerAttack !== null || inputPayload.triggerMelee !== null || inputPayload.triggerSpecial || inputPayload.triggerTrap;
    const contKey = `${inputPayload.analog.x.toFixed(2)},${inputPayload.analog.y.toFixed(2)},${inputPayload.ascend ? 1 : 0},${inputPayload.descend ? 1 : 0},${inputPayload.chargeType ?? ""},${inputPayload.charging ? 1 : 0},${inputPayload.riding},${inputPayload.specialFlight ? 1 : 0},${inputPayload.targetSlot}`;
    if (!hasOneShot && now - this.lastInputSentAt < 33 && contKey === this.lastSentContinuousKey) {
      return;
    }
    this.lastInputSentAt = now;
    this.lastSentContinuousKey = contKey;
    this.sendPacket({
      t: "i",
      slot,
      inputSeq: ++this.lastSentInputSeq,
      input: inputPayload
    });
  }
  broadcastHostSnapshot(snapshotPayload) {
    if (this.role !== "host") return;
    this.sendPacket({
      t: "s",
      ts: Date.now(),
      snapshot: snapshotPayload
    });
  }
  sendHostSnapshot(snapshotPayload) {
    this.broadcastHostSnapshot(snapshotPayload);
  }
  clearInputQueues() {
    this.clearRemoteInputs();
  }
  clearRemoteInputs() {
    for (let i = 0; i < this.remoteQueues.length; i++) {
      const q = this.remoteQueues[i];
      this.lastRemoteInputSeq[i] = -1;
      q.latest = createEmptyControllerInput();
      q.pendingJump = false;
      q.pendingDodge = 0;
      q.pendingAttack = null;
      q.pendingMelee = null;
      q.pendingSpecial = false;
      q.pendingTrap = false;
    }
  }
  pushRemoteInput(slot, input) {
    const q = this.remoteQueues[slot];
    if (!q) return;
    q.latest = {
      ...input,
      analog: {
        x: Number(input.analog?.x ?? 0),
        y: Number(input.analog?.y ?? 0)
      },
      jump: false,
      dodgeDir: 0,
      triggerAttack: null,
      triggerMelee: null,
      triggerSpecial: false,
      triggerTrap: false
    };
    if (input.jump) q.pendingJump = true;
    if (input.dodgeDir === -1 || input.dodgeDir === 1) q.pendingDodge = input.dodgeDir;
    if (input.triggerAttack) q.pendingAttack = { ...input.triggerAttack };
    if (input.triggerMelee) q.pendingMelee = input.triggerMelee;
    if (input.triggerSpecial) q.pendingSpecial = true;
    if (input.triggerTrap) q.pendingTrap = true;
  }
  consumeRemoteInput(slot) {
    const q = this.remoteQueues[slot];
    if (!q) return createEmptyControllerInput();
    const out = {
      ...q.latest,
      analog: { ...q.latest.analog },
      jump: q.pendingJump,
      dodgeDir: q.pendingDodge,
      triggerAttack: q.pendingAttack ? { ...q.pendingAttack } : null,
      triggerMelee: q.pendingMelee,
      triggerSpecial: q.pendingSpecial,
      triggerTrap: q.pendingTrap
    };
    q.pendingJump = false;
    q.pendingDodge = 0;
    q.pendingAttack = null;
    q.pendingMelee = null;
    q.pendingSpecial = false;
    q.pendingTrap = false;
    return out;
  }
}
const networkSession = new NetworkSession();
if (typeof window !== "undefined") {
  window.KinesisNetwork = networkSession;
}
export {
  NetworkSession,
  createEmptyControllerInput,
  networkSession
};
