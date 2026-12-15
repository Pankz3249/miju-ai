const MAX_PLAYERS = 4;
const ROLES = [
  { id: "detective", name: "侦探", intro: "你负责梳理证词，找出关键矛盾。", secret: "你在案发前收到过一封匿名信，但暂时不要主动公开。" },
  { id: "doctor", name: "医生", intro: "你熟悉现场伤情与医学线索。", secret: "死者的死亡时间可能比警方推测的更早。" },
  { id: "writer", name: "作家", intro: "你与死者有过长期往来。", secret: "你曾在案发当晚修改过自己的行程记录。" },
  { id: "guard", name: "守夜人", intro: "你熟悉宅邸的出入口和监控。", secret: "案发当晚有一段监控录像缺失。" }
];

const SCRIPT = {
  title: "雾夜山庄",
  intro: "暴雨封山的夜晚，山庄主人被发现死于书房。四位来客各有隐情。请结合线索与证词，找出真相。",
  clues: [
    "书房窗户内侧有一道新鲜划痕。",
    "壁炉灰烬中发现半张被烧毁的便笺。",
    "走廊时钟比大厅时钟慢了十七分钟。",
    "管家称午夜前曾听见书房传来两次敲击声。"
  ],
  solution: "真相：守夜人隐瞒了监控缺失的原因，但缺失录像本身并不能直接证明他是凶手。关键在于时钟偏差与证词时间线。"
};

function json(data, status = 200) {
  return new Response(JSON.stringify(data), { status, headers: { "content-type": "application/json; charset=utf-8" } });
}
function shuffledRoles(count) {
  const roles = [...ROLES];
  for (let i = roles.length - 1; i > 0; i--) {
    const random = new Uint32Array(1);
    crypto.getRandomValues(random);
    const j = random[0] % (i + 1);
    [roles[i], roles[j]] = [roles[j], roles[i]];
  }
  return roles.slice(0, count);
}

function roomCode() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let out = "";
  for (let i = 0; i < 5; i++) out += chars[Math.floor(Math.random() * chars.length)];
  return out;
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname.startsWith("/api/")) {
      if (url.pathname === "/api/create" && request.method === "POST") {
        const code = roomCode();
        const id = env.ROOMS.idFromName(code);
        const stub = env.ROOMS.get(id);
        const body = await request.json().catch(() => ({}));
        body.code = code;
        return stub.fetch("https://room/create", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify(body)
        });
      }
      if (url.pathname === "/api/join" && request.method === "POST") {
        const body = await request.json().catch(() => ({}));
        if (!/^[A-HJ-NP-Z2-9]{5}$/.test((body.code || "").toUpperCase())) return json({ error: "房间码格式不正确" }, 400);
        const stub = env.ROOMS.get(env.ROOMS.idFromName(body.code.toUpperCase()));
        return stub.fetch("https://room/join", { method: "POST", body: JSON.stringify(body) });
      }
      if (url.pathname.startsWith("/api/room/")) {
        const parts = url.pathname.split("/").filter(Boolean);
        const code = (parts[2] || "").toUpperCase();
        const subpath = "/" + parts.slice(3).join("/");
        if (!/^[A-HJ-NP-Z2-9]{5}$/.test(code)) return json({ error: "房间码无效" }, 400);
        const stub = env.ROOMS.get(env.ROOMS.idFromName(code));
        return stub.fetch(new Request("https://room" + subpath + url.search, request));
      }
    }
    return env.ASSETS.fetch(request);
  }
};

export class Room {
  constructor(ctx) {
    this.ctx = ctx;
    this.state = null;
    this.sockets = new Map();
  }
  async load() {
    if (!this.state) this.state = await this.ctx.storage.get("state") || null;
    // 兼容旧版本：尚未开局的旧房间也改为待分配状态。
    if (this.state && !this.state.started) {
      for (const player of this.state.players) player.role = null;
    }
    return this.state;
  }
  async save() {
    if (this.state) await this.ctx.storage.put("state", this.state);
    else await this.ctx.storage.delete("state");
  }
  findAuthorizedPlayer(body) {
    if (!body || !body.playerId || !body.token) return null;
    return this.state?.players.find(p => p.id === body.playerId && p.token && p.token === body.token) || null;
  }
  removePlayer(playerId) {
    const target = this.state.players.find(p => p.id === playerId);
    if (!target) return null;
    const socket = this.sockets.get(playerId);
    if (socket) {
      this.sockets.delete(playerId);
      try { socket.close(4002, "Seat released"); } catch {}
    }
    this.state.players = this.state.players.filter(p => p.id !== playerId);
    delete this.state.votes[playerId];
    for (const voterId of Object.keys(this.state.votes)) {
      if (this.state.votes[voterId] === playerId) delete this.state.votes[voterId];
    }
    return target;
  }
  async closeRoom(message = "房间已关闭。") {
    for (const socket of this.sockets.values()) {
      this.send(socket, { type: "room_closed", text: message });
      try { socket.close(4003, "Room closed"); } catch {}
    }
    this.sockets.clear();
    this.state = null;
    await this.ctx.storage.deleteAll();
  }
  publicState() {
    const s = this.state;
    return {
      code: s.code, title: SCRIPT.title, intro: SCRIPT.intro,
      players: s.players.map(p => ({ id: p.id, name: p.name, role: p.role, isHost: p.isHost, connected: !!this.sockets.has(p.id) })),
      phase: s.phase, messages: s.messages.slice(-80), clues: s.publicClues,
      votes: s.votes, result: s.result
    };
  }
  send(socket, payload) { try { socket.send(JSON.stringify(payload)); } catch {} }
  broadcast() {
    const pub = this.publicState();
    for (const [id, socket] of this.sockets) {
      const player = this.state.players.find(p => p.id === id);
      this.send(socket, { type: "state", state: pub, me: player ? { id: player.id, name: player.name, role: player.role, intro: ROLES.find(r => r.id === player.role)?.intro, secret: ROLES.find(r => r.id === player.role)?.secret } : null });
    }
  }
  async fetch(request) {
    const url = new URL(request.url);
    if (url.pathname === "/create" && request.method === "POST") {
      await this.load();
      const body = await request.json().catch(() => ({}));
      if (this.state) return json({ error: "房间已存在，请重新创建" }, 409);
      const code = String(body.code || roomCode()).toUpperCase();
      const hostId = crypto.randomUUID();
      const hostToken = crypto.randomUUID() + crypto.randomUUID();
      this.state = { code, hostId, players: [{ id: hostId, token: hostToken, name: String(body.name || "房主").slice(0, 16), role: null, isHost: true }], phase: "lobby", messages: [], publicClues: [], votes: {}, result: null, started: false };
      await this.save();
      return json({ code, playerId: hostId, token: hostToken });
    }
    await this.load();
    if (!this.state) return json({ error: "房间不存在或已失效" }, 404);
    if (url.pathname === "/session" && request.method === "POST") {
      const body = await request.json().catch(() => ({}));
      const player = this.findAuthorizedPlayer(body);
      return player ? json({ valid: true, playerId: player.id }) : json({ valid: false, error: "身份凭证已失效" }, 401);
    }
    if (url.pathname === "/leave" && request.method === "POST") {
      const body = await request.json().catch(() => ({}));
      const player = this.findAuthorizedPlayer(body);
      if (!player) return json({ error: "身份凭证已失效，可能已离开或被移出房间" }, 401);
      if (player.isHost) {
        const remaining = this.state.players.filter(p => p.id !== player.id);
        if (remaining.length === 0) {
          await this.closeRoom("房主已离开，房间自动关闭。");
          return json({ ok: true, closed: true });
        }
        const nextHost = remaining.find(p => this.sockets.has(p.id)) || remaining[0];
        this.state.hostId = nextHost.id;
        nextHost.isHost = true;
        this.removePlayer(player.id);
        this.state.messages.push({ id: crypto.randomUUID(), from: "系统", content: `房主已离开，${nextHost.name} 接任新房主。`, at: Date.now() });
      } else {
        this.removePlayer(player.id);
        this.state.messages.push({ id: crypto.randomUUID(), from: "系统", content: `${player.name} 已主动离开房间。`, at: Date.now() });
      }
      await this.save();
      this.broadcast();
      return json({ ok: true, closed: false });
    }
    if (url.pathname === "/dissolve" && request.method === "POST") {
      const body = await request.json().catch(() => ({}));
      const player = this.findAuthorizedPlayer(body);
      if (!player) return json({ error: "身份凭证已失效" }, 401);
      if (!player.isHost) return json({ error: "只有房主可以解散房间" }, 403);
      await this.closeRoom("房主已解散房间。");
      return json({ ok: true });
    }
    if (url.pathname === "/join" && request.method === "POST") {
      const body = await request.json().catch(() => ({}));
      if (this.state.started) return json({ error: "游戏已经开始，暂不允许加入" }, 409);
      if (this.state.players.length >= MAX_PLAYERS) return json({ error: "房间已满（最多4人）" }, 409);
      const id = crypto.randomUUID();
      const token = crypto.randomUUID() + crypto.randomUUID();
      this.state.players.push({ id, token, name: String(body.name || "玩家").slice(0, 16), role: null, isHost: false });
      await this.save();
      return json({ code: this.state.code, playerId: id, token });
    }
    if (url.pathname === "/ws") {
      if (request.headers.get("Upgrade") !== "websocket") return new Response("Expected websocket", { status: 426 });
      const pair = new WebSocketPair();
      const [client, server] = Object.values(pair);
      const playerId = url.searchParams.get("playerId");
      const token = url.searchParams.get("token");
      const player = this.state.players.find(p => p.id === playerId && (
        (p.token && token && p.token === token) || (!p.token && !token)
      ));
      if (!player) return json({ error: "玩家身份无效或已被移出房间，请重新加入" }, 401);
      server.accept();
      this.sockets.set(playerId, server);
      server.addEventListener("message", async event => {
        let msg; try { msg = JSON.parse(event.data); } catch { return; }
        await this.handleMessage(playerId, msg);
      });
      server.addEventListener("close", () => {
        if (this.sockets.get(playerId) === server) {
          this.sockets.delete(playerId);
          this.broadcast();
        }
      });
      server.addEventListener("error", () => {
        if (this.sockets.get(playerId) === server) this.sockets.delete(playerId);
      });
      this.send(server, { type: "state", state: this.publicState(), me: { id: player.id, name: player.name, role: player.role, intro: ROLES.find(r => r.id === player.role)?.intro, secret: ROLES.find(r => r.id === player.role)?.secret } });
      this.broadcast();
      return new Response(null, { status: 101, webSocket: client });
    }
    return json({ error: "未知接口" }, 404);
  }
  async handleMessage(playerId, msg) {
    const player = this.state.players.find(p => p.id === playerId);
    if (!player) return;
    if (msg.type === "chat") {
      const content = String(msg.content || "").trim().slice(0, 500);
      if (!content) return;
      this.state.messages.push({ id: crypto.randomUUID(), from: player.name, content, at: Date.now() });
    } else if (msg.type === "start" && player.isHost && !this.state.started) {
      if (this.state.players.length < 2) {
        this.send(this.sockets.get(playerId), { type: "notice", text: "至少需要2名真人玩家才能开始。" }); return;
      }
      // 只在开局时统一随机分配，避免进入顺序决定角色。
      const assignedRoles = shuffledRoles(this.state.players.length);
      this.state.players.forEach((p, index) => { p.role = assignedRoles[index].id; });
      this.state.started = true; this.state.phase = "investigation";
      this.state.messages.push({ id: crypto.randomUUID(), from: "AI DM", content: "游戏开始！请先阅读各自的角色秘密。第一轮调查开始。", at: Date.now() });
      this.state.publicClues.push(SCRIPT.clues[0]);
    } else if (msg.type === "next" && player.isHost) {
      const phases = ["investigation", "discussion", "voting", "ending"];
      const idx = phases.indexOf(this.state.phase);
      this.state.phase = phases[Math.min(idx + 1, phases.length - 1)];
      if (this.state.phase === "investigation" && this.state.publicClues.length < SCRIPT.clues.length) this.state.publicClues.push(SCRIPT.clues[this.state.publicClues.length]);
      if (this.state.phase === "discussion") this.state.messages.push({ id: crypto.randomUUID(), from: "AI DM", content: "进入自由讨论阶段。每位玩家请说明自己的时间线。", at: Date.now() });
      if (this.state.phase === "voting") this.state.messages.push({ id: crypto.randomUUID(), from: "AI DM", content: "进入投票阶段，请选择你认为最可疑的玩家。", at: Date.now() });
      if (this.state.phase === "ending") {
        const counts = Object.values(this.state.votes).reduce((a, v) => (a[v] = (a[v] || 0) + 1, a), {});
        const winner = Object.entries(counts).sort((a,b) => b[1]-a[1])[0]?.[0];
        this.state.result = winner ? `票数最高的玩家：${this.state.players.find(p => p.id === winner)?.name || "未知"}。${SCRIPT.solution}` : SCRIPT.solution;
        this.state.messages.push({ id: crypto.randomUUID(), from: "AI DM", content: "投票结束，公布本局真相。", at: Date.now() });
      }
    } else if (msg.type === "kick" && player.isHost) {
      const target = this.state.players.find(p => p.id === msg.target && !p.isHost);
      if (target) {
        const targetSocket = this.sockets.get(target.id);
        if (targetSocket) this.send(targetSocket, { type: "kicked", text: "房主已将你移出房间。" });
        this.removePlayer(target.id);
        this.state.messages.push({ id: crypto.randomUUID(), from: "系统", content: `${target.name} 已被房主移出房间。`, at: Date.now() });
      }
    } else if (msg.type === "vote" && this.state.phase === "voting") {
      const target = this.state.players.find(p => p.id === msg.target);
      if (target && target.id !== playerId) this.state.votes[playerId] = target.id;
    }
    await this.save();
    this.broadcast();
  }
}
