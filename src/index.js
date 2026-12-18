const MAX_PLAYERS = 4;
const ROLES = [
  { id: "shen_yan", name: "沈砚", intro: "沈家养子。你从小生活在沈家，却始终无法得到沈怀山关于身世的明确回答。案发当晚，你曾独自进入书房寻找身世档案。", secret: "你约在21:05进入书房寻找身世档案，约21:15离开。离开时沈怀山仍活着，正在书桌旁整理文件。你找到一份被撕去部分内容的旧出生记录，无法确认完整身世。你隐瞒进入书房，是为了保护自己的隐私。" },
  { id: "lin_zhiqiu", name: "林知秋", intro: "林敬山之女。你长期调查二十年前怀远商行第三号仓库火灾，想还父亲一个公道。", secret: "你约在20:40进入书房与沈怀山争吵，并偷偷拿走父亲留下的旧信。旧信证明父亲曾要求重新核查商行账目，并暗示承担责任的不会只有一个人。你离开时沈怀山仍活着，之后没有再进入书房。" },
  { id: "gu_mingyuan", name: "顾明远", intro: "沈怀山的私人医生。你长期负责他的身体状况，熟悉他的日常状态。", secret: "你约在21:20进入书房检查沈怀山，确认他当时清醒、能够正常交谈，没有立即生命危险。你之后离开，再未见过他。你曾应沈怀山要求，没有向外界完整披露他的病情；你不能据此判断具体死亡分钟。" },
  { id: "xu_chengan", name: "许承安", intro: "沈怀山的私人秘书，许德昌之子。你熟悉商行旧账，也长期追查父亲在二十年前旧案中的责任。", secret: "你知道保险公司实际赔付30,000银元、账面只登记18,000银元，差额12,000银元进入沈怀山安排的商行之外私人资金渠道；你也知道父亲修改过部分记录并选择沉默。案发当晚你进入书房，与沈怀山争执并造成其死亡，随后拿走原始账册和铜镇纸，用备用钥匙从外侧锁门。原始账册藏在秘书办公区域“旧账整理”文件柜内侧夹层；铜镇纸藏在你私人深棕色文件夹夹层。你是真凶，必须面对证据，但不能因单一线索就被直接定罪。" }
];

const SCRIPT = {
  title: "雾夜山庄：午夜遗嘱",
  intro: "1938年，江南雾夜。怀远商行创办人沈怀山邀请几位与沈家关系密切的人来到山庄。20:10，他宣布午夜将公布新遗嘱及二十年前第三号仓库火灾旧案真相。22:10，周伯发现沈怀山死于书房。四名来客各有秘密，真相必须由证据拼合。",
  clues: [
    { id: "S13", title: "书房电话与21:38通话证人", text: "商行旧联系人确认，21:38曾通过山庄电话与沈怀山通话，并能确认通话者是沈怀山。这证明沈怀山在21:38仍然活着。", hint: "它只能确定死亡发生在21:38之后，不能单独确定具体死亡分钟。" },
    { id: "S17", title: "周伯的两次经过", text: "周伯约21:55从茶水间出来经过走廊，看见许承安从书房方向出来，手持扁平文件夹。他没有看见许承安进入书房、在房内做了什么、锁门或文件夹内容。22:10他再次经过，发现门锁闭，便用正式钥匙开门发现尸体。", hint: "目击证明许承安在相关时间从书房方向出来，但不是直接目击犯罪。" },
    { id: "S11", title: "银质袖扣残片", text: "书房现场发现一枚银质袖扣残片。它只能证明相关衣物曾与书房现场接触，不能单独确定接触时间，更不能证明杀人行为。", hint: "需要进一步比对及其他独立证据，不能把现场接触直接等同于凶手身份。" },
    { id: "A10", title: "保险赔款入账凭证", text: "二十年前第三号仓库火灾后，保险公司实际赔付30,000银元，商行账面只登记18,000银元，差额12,000银元进入沈怀山安排的商行之外私人资金渠道。该事实不能证明林敬山侵吞差额。", hint: "区分实际赔款、账面登记与资金安排；不要把旧案责任直接等同于本案凶手。" }
  ],
  solution: `【主案真相】凶手是许承安。21:38，沈怀山仍通过山庄电话与商行旧联系人通话。约21:45，许承安进入书房与沈怀山争执；21:50前后，沈怀山遭受头部钝性外力伤害死亡。许承安拿走原始账册和铜镇纸，将账册藏入秘书办公区域“旧账整理”文件柜内侧夹层，将铜镇纸藏入自己的深棕色文件夹夹层，并用备用钥匙从外侧锁门。约21:55，周伯看见许承安从书房方向出来；22:10周伯开门发现尸体。可证明的死亡时间范围是21:38之后、22:10之前，不能精确到某一分钟。法医未确认铜镇纸就是致伤物。

【二十年前旧案】保险公司实际赔付30,000银元，账面只登记18,000银元，差额12,000银元进入沈怀山安排的商行之外私人资金渠道。林敬山存在管理疏漏，但没有证据证明他侵吞差额；许德昌修改过部分记录并选择沉默，但没有证据证明他最终收款；沈怀山知道差额并参与资金安排，却将主要责任推给林敬山。许承安杀人的动机，是阻止沈怀山再次把部分责任推给许德昌、逼其承认旧案，而不是为了直接占有12,000银元。`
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
  publicState(viewerId = null) {
    const s = this.state;
    return {
      code: s.code, title: SCRIPT.title, intro: SCRIPT.intro,
      players: s.players.map(p => ({ id: p.id, name: p.name, role: p.id === viewerId ? p.role : null, isHost: p.isHost, isAI: !!p.isAI, personality: p.personality || null, connected: p.isAI || !!this.sockets.has(p.id) })),
      phase: s.phase, messages: s.messages.slice(-100), clues: s.publicClues,
      clueCount: s.publicClues.length, totalClues: SCRIPT.clues.length,
      votes: s.votes, result: s.result
    };
  }
  send(socket, payload) { try { socket.send(JSON.stringify(payload)); } catch {} }
  broadcast() {
    for (const [id, socket] of this.sockets) {
      const player = this.state.players.find(p => p.id === id);
      const pub = this.publicState(id);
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
        const remaining = this.state.players.filter(p => p.id !== player.id && !p.isAI);
        if (remaining.length === 0) {
          await this.closeRoom("最后一名真人玩家已离开，房间自动关闭。");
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
      this.send(server, { type: "state", state: this.publicState(playerId), me: { id: player.id, name: player.name, role: player.role, intro: ROLES.find(r => r.id === player.role)?.intro, secret: ROLES.find(r => r.id === player.role)?.secret } });
      this.broadcast();
      return new Response(null, { status: 101, webSocket: client });
    }
    return json({ error: "未知接口" }, 404);
  }
  aiRandom(min, max) { return min + Math.random() * (max - min); }
  aiScore(bot, targetId) {
    const memory = bot.aiMemory || (bot.aiMemory = { suspicion: {}, confidence: 0, statements: 0, lastTopic: "", knownClues: [] });
    const target = this.state.players.find(p => p.id === targetId);
    if (!target) return -999;
    // 只根据 AI 自己记录的行为与证据判断；绝不读取其他玩家的隐藏角色/秘密。
    const score = memory.suspicion[targetId] || 0;
    const bias = bot.personality === "激进型" ? 0.45 : bot.personality === "谨慎型" ? -0.35 : 0.2;
    return score + bias + this.aiRandom(-0.8, 0.8);
  }
  aiBestSuspect(bot) {
    const others = this.state.players.filter(p => p.id !== bot.id);
    return others.map(p => ({ player: p, score: this.aiScore(bot, p.id) })).sort((a,b) => b.score-a.score)[0]?.player || null;
  }
  aiSpeak(trigger, actorName) {
    const bots = this.state.players.filter(p => p.isAI);
    if (!bots.length) return;
    const add = (from, content) => this.state.messages.push({ id: crypto.randomUUID(), from, content, at: Date.now() });
    const lines = [
      "我建议先把能够确认的时间点列出来，不要把推测当成证据。",
      "每个人都有自己的秘密，但隐瞒私事不等于实施了谋杀。",
      "旧案的责任和今晚的凶案是两个问题，不能混为一谈。",
      "周伯的目击范围有限，我们只能依据他实际看见的内容判断。",
      "目前还不能仅凭一件物品确定凶器或凶手，需要独立证据互相印证。"
    ];
    const selected = [...bots].sort(() => Math.random() - 0.5).slice(0, trigger === "开局" ? Math.min(2, bots.length) : 1);
    for (const bot of selected) {
      const line = trigger === "玩家发言"
        ? `${actorName || "这位玩家"}，你刚才的判断对应哪一条已经公开的证据？我希望先核实证据范围。`
        : lines[Math.floor(Math.random() * lines.length)];
      add(bot.name, line);
      bot.aiMemory = bot.aiMemory || { suspicion: {}, confidence: 0, statements: 0, lastTopic: "", knownClues: [] };
      bot.aiMemory.statements++;
      bot.aiMemory.lastTopic = trigger;
    }
  }
  aiVote() {
    for (const bot of this.state.players.filter(p => p.isAI)) {
      const target = this.aiBestSuspect(bot);
      if (target) {
        this.state.votes[bot.id] = target.id;
        this.state.messages.push({ id: crypto.randomUUID(), from: "投票记录", content: `${bot.name} 已提交投票。`, at: Date.now() });
      }
    }
  }

  async handleMessage(playerId, msg) {
    const player = this.state.players.find(p => p.id === playerId);
    if (!player) return;
    const addMessage = (from, content) => this.state.messages.push({ id: crypto.randomUUID(), from, content, at: Date.now() });
    const dm = content => addMessage("AI DM", content);

    if (msg.type === "chat") {
      const content = String(msg.content || "").trim().slice(0, 500);
      if (!content) return;
      addMessage(player.name, content);
      this.aiSpeak("玩家发言", player.name);
    } else if (msg.type === "start" && player.isHost && !this.state.started) {
      // 真人不足四席时，用本地规则 AI 补齐；不调用任何外部模型/API。
      const botProfiles = [
        { name: "林知夏（AI）", personality: "谨慎型" },
        { name: "周闻（AI）", personality: "激进型" },
        { name: "许沉（AI）", personality: "狡猾型" }
      ];
      const seats = [...this.state.players];
      let botIndex = 0;
      while (seats.length < MAX_PLAYERS) {
        const profile = botProfiles[botIndex % botProfiles.length];
        seats.push({ id: `ai-${crypto.randomUUID()}`, name: profile.name, role: null, isHost: false, isAI: true, personality: profile.personality, aiMemory: { suspicion: {}, confidence: 0, statements: 0, lastTopic: "", knownClues: [] } });
        botIndex++;
      }
      const assignedRoles = shuffledRoles(MAX_PLAYERS);
      seats.forEach((p, index) => { p.role = assignedRoles[index].id; });
      this.state.players = seats;
      this.state.started = true;
      this.state.phase = "investigation1";
      this.state.publicClues = [];
      this.state.votes = {};
      this.state.messages = [];
      dm("欢迎来到雾夜山庄。请先阅读各自的角色档案和秘密。第一轮调查开始。请先阅读各自的角色剧本，梳理个人时间线，再通过调查和询问核对证据。不要急着投票。");
      dm("调查提示：当前版本先提供案件基础线索入口；后续将接入地点地图、独立调查条件与个人线索权限。");
      const bots = this.state.players.filter(p => p.isAI);
      if (bots.length) dm(`本局已由规则 AI 补齐阵容：${bots.map(p => `${p.name}（${p.personality}）`).join("、")}。它们拥有独立角色秘密和线索判断，不会读取其他角色的秘密。`);
      this.aiSpeak("开局", null);
    } else if (msg.type === "investigate" && this.state.started &&
      (this.state.phase === "investigation1" || this.state.phase === "investigation2")) {
      const limit = this.state.phase === "investigation1" ? 2 : 4;
      if (this.state.publicClues.length >= limit) {
        this.send(this.sockets.get(playerId), { type: "notice", text: "本轮可调查的线索已经全部发现，请与其他玩家讨论。" }); return;
      }
      const clue = SCRIPT.clues[this.state.publicClues.length];
      if (clue) {
        this.state.publicClues.push(clue);
        for (const bot of this.state.players.filter(p => p.isAI)) {
          bot.aiMemory = bot.aiMemory || { suspicion: {}, confidence: 0, statements: 0, lastTopic: "", knownClues: [] };
          bot.aiMemory.knownClues = [...(bot.aiMemory.knownClues || []), this.state.publicClues.length - 1];
          bot.aiMemory.confidence = Math.min(0.85, 0.12 + bot.aiMemory.knownClues.length * 0.15);
          const candidates = this.state.players.filter(p => p.id !== bot.id);
          if (candidates.length) {
            // 每名 AI 独立形成怀疑：便笺出现后会更关注某位玩家，但不保证猜中。
            const weight = this.state.publicClues.length === 3 ? (bot.personality === "激进型" ? 1.8 : 1.1) : 0.35;
            const pick = candidates[Math.floor(Math.random() * candidates.length)];
            bot.aiMemory.suspicion[pick.id] = (bot.aiMemory.suspicion[pick.id] || 0) + weight;
            if (this.state.publicClues.length === 4 && bot.personality === "谨慎型") {
              for (const id of Object.keys(bot.aiMemory.suspicion)) bot.aiMemory.suspicion[id] *= 0.88;
            }
          }
        }
        addMessage("调查记录", `发现新线索【${clue.title}】：${clue.text}`);
        dm(clue.hint);
        this.aiSpeak("发现线索", player.name);
        if (this.state.publicClues.length === limit) {
          dm(this.state.phase === "investigation1"
            ? "第一轮基础线索已全部公开。请进入自由讨论，交换各自的时间线和角色秘密。"
            : "第二轮基础线索已完成。请结合公开证据与各自掌握的信息，找出相互印证与矛盾之处。");
        }
      }
    } else if (msg.type === "ask" && this.state.started) {
      const question = String(msg.content || "").trim().slice(0, 240);
      if (!question) return;
      addMessage(player.name, `（询问管家）${question}`);
      const q = question.toLowerCase();
      let answer = "周伯沉默片刻：「我只说自己亲眼见到、亲自做过的事。没有看见的事情，我不能替任何人作证。」";
      if (/21:38|电话|通话/.test(q)) {
        answer = "周伯：「21:38那通电话的具体内容，我没有亲耳听全。关于通话者身份，请向当晚与沈先生通话的商行旧联系人核实。」";
      } else if (/21:55|文件夹|许承安|秘书/.test(q)) {
        answer = "周伯：「约21:55，我从茶水间出来经过走廊，看见许先生从书房方向出来，手里拿着一个扁平文件夹。我没有看见他进去，也不知道文件夹里装了什么。」";
      } else if (/22:10|尸体|发现|开门/.test(q)) {
        answer = "周伯：「22:10左右，我第二次经过书房，发现门锁着。我用平时的正式钥匙开门，进去后才发现沈先生已经倒在里面。」";
      } else if (/钥匙|备用|门锁/.test(q)) {
        answer = "周伯：「备用钥匙过去曾由我临时保管，但这只能说明我有过保管经历。我没有亲眼看见案发当晚是谁使用备用钥匙，也不能确认谁从外侧锁了门。」";
      } else if (/挂钟|时钟|时间差|慢了/.test(q)) {
        answer = "周伯：「走廊挂钟比厨房钟慢约十五分钟。客厅摆钟可以用来校准。请不要把走廊钟显示的时间直接当成准确时间。」";
      } else if (/袖扣|铜镇纸|账册|凶器/.test(q)) {
        answer = "周伯：「这些物品的具体情况，我没有亲眼见到完整经过。现场物品能证明什么，应以实际检查结果为准，不能由我猜测。」";
      } else if (/林敬山|许德昌|一万二|12000|旧案|保险/.test(q)) {
        answer = "周伯：「二十年前的账目，我不是经手人。关于赔款、账册和当年责任，请查阅原始凭证。我不能替任何人断定谁拿了钱。」";
      } else if (/沈砚|林知秋|顾明远/.test(q)) {
        answer = "周伯：「几位客人各有自己的来往和隐情。我只知道自己看到的事情，不会把猜测当作证词。」";
      }
      addMessage("管家周伯", answer);
      this.aiSpeak("玩家发言", player.name);
    } else if (msg.type === "next" && player.isHost && this.state.started) {
      const transitions = { investigation1:"discussion1", discussion1:"investigation2", investigation2:"discussion2", discussion2:"voting", voting:"ending" };
      if (this.state.phase === "investigation1" && this.state.publicClues.length < 2) {
        this.send(this.sockets.get(playerId), { type: "notice", text: "第一轮还需要发现两条线索，暂时不能推进。" }); return;
      }
      if (this.state.phase === "investigation2" && this.state.publicClues.length < 4) {
        this.send(this.sockets.get(playerId), { type: "notice", text: "第二轮还需要发现全部线索，暂时不能进入最终讨论。" }); return;
      }
      const next = transitions[this.state.phase];
      if (!next) return;
      if (next === "ending" && Object.keys(this.state.votes).length === 0) {
        this.send(this.sockets.get(playerId), { type: "notice", text: "还没有任何投票，请至少完成一票后再公布结局。" }); return;
      }
      this.state.phase = next;
      if (next === "discussion1") { dm("进入第一轮讨论。请每位玩家说明案发前后的行踪，并解释自己的秘密。重点讨论：21:38电话与22:10发现尸体如何限定死亡区间？周伯实际看见了什么？"); this.aiSpeak("讨论", null); }
      if (next === "investigation2") dm("进入第二轮调查。第一轮讨论后，你们可以继续搜查剩余区域。请点击「调查现场」发现第三、第四条线索。");
      if (next === "discussion2") { dm("四条线索已经齐全。进入最终讨论：袖扣、备用钥匙、周伯目击和失踪物品分别能证明什么、不能证明什么？"); this.aiSpeak("讨论", null); }
      if (next === "voting") { dm("请先在讨论区说明你的推理，再投票选择你认为的凶手。请区分旧案责任与本案杀人行为。"); this.aiSpeak("讨论", null); this.aiVote(); }
      if (next === "ending") {
        const counts = Object.values(this.state.votes).reduce((a, v) => (a[v] = (a[v] || 0) + 1, a), {});
        const ranked = Object.entries(counts).sort((a,b) => b[1]-a[1]);
        const tied = ranked.length > 1 && ranked[0][1] === ranked[1][1];
        const suspect = ranked[0] ? this.state.players.find(p => p.id === ranked[0][0]) : null;
        const correct = !!suspect && suspect.role === "xu_chengan" && !tied;
        this.state.result = `${tied ? "投票出现平票，未能形成一致判断。" : suspect ? `玩家们投票指向：${suspect.name}（${suspect.role === "xu_chengan" ? "许承安" : "其他角色"}）。` : "本局没有有效投票。"}\n\n${correct ? "你们找到了真正的凶手！" : "你们的投票没有准确指向真凶，或者证据尚不足以形成一致判断。"}\n\n${SCRIPT.solution}`;
        dm("投票结束。现在公布完整真相，请阅读结局并复盘证据链。");
      }
    } else if (msg.type === "kick" && player.isHost) {
      const target = this.state.players.find(p => p.id === msg.target && !p.isHost);
      if (target) {
        const targetSocket = this.sockets.get(target.id);
        if (targetSocket) this.send(targetSocket, { type: "kicked", text: "房主已将你移出房间。" });
        this.removePlayer(target.id);
        addMessage("系统", `${target.name} 已被房主移出房间。`);
      }
    } else if (msg.type === "vote" && this.state.phase === "voting") {
      const target = this.state.players.find(p => p.id === msg.target);
      if (target && target.id !== playerId) {
        this.state.votes[playerId] = target.id;
        addMessage("投票记录", `${player.name} 已提交投票。`);
      }
    }
    await this.save();
    this.broadcast();
  }
}
