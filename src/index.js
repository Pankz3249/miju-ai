const MAX_PLAYERS = 4;
const ROLES = [
  { id: "detective", name: "侦探", intro: "你受邀调查沈砚之死，擅长梳理证词与时间线。", secret: "案发前你收到匿名信，信上写着：‘别相信走廊的钟。’你还没告诉其他人。" },
  { id: "doctor", name: "医生", intro: "你负责确认死者状况，熟悉伤情与死亡时间。", secret: "你判断死亡时间可能早于众人最初的推测，但担心自己的判断被质疑。" },
  { id: "writer", name: "作家", intro: "你曾为沈砚代笔，也熟悉他的私人习惯。", secret: "案发当晚你修改过自己的行程记录，因为你曾私下去找沈砚谈判。" },
  { id: "guard", name: "守夜人", intro: "你负责山庄夜间巡逻、值班室和备用钥匙。", secret: "你就是凶手。你动过备用钥匙，并故意让走廊钟的时间误导众人。你必须掩饰自己接触过钥匙的事实。" }
];

const SCRIPT = {
  title: "雾夜山庄：午夜遗嘱",
  intro: "暴雨封山的夜晚，山庄主人沈砚被发现死于反锁的书房。四位来客各有隐情。请先搜证、核对时间线，再决定谁在说谎。",
  clues: [
    { title: "书房门口的蜡封", text: "门锁附近残留着新鲜的红色封蜡碎屑。门并非从内部真正反锁，有人可能使用过管家保管的备用钥匙。", hint: "这条线索说明进入方式，不直接证明凶手身份。" },
    { title: "走廊时钟", text: "走廊时钟比大厅的标准钟慢了十七分钟。管家最初的证词使用的是走廊钟时间。", hint: "把所有人的时间线统一换算到大厅钟时间。" },
    { title: "烧毁的便笺", text: "壁炉灰烬中拼出半张便笺：‘备用钥匙今晚放回值班室。不要让沈先生知道……’字迹与守夜人的值班记录相似。", hint: "这说明有人动过备用钥匙，但仍需与其他证据交叉验证。" },
    { title: "窗台泥痕", text: "书房窗台有一道刻意留下的划痕，窗外泥地却没有对应的进出脚印。所谓‘有人从窗外潜入’很可能是伪造现场。", hint: "划痕是误导线索；真正的出入口更可能是书房门。" }
  ],
  solution: "【真相揭晓】凶手是守夜人。他知道书房备用钥匙的存放位置，利用走廊时钟慢十七分钟制造错误时间线，再在窗台留下划痕，伪装成有人从窗外潜入。烧毁的便笺和没有对应脚印的窗台泥痕相互印证。管家听到的两次敲击声发生在错误的时钟时间，因此不能作为守夜人的不在场证明。真正关键不是单独一条线索，而是备用钥匙、时钟偏差和伪造窗痕形成的证据链。"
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
  const chosen = roles.slice(0, count);
  if (!chosen.some(role => role.id === "guard")) {
    chosen[chosen.length - 1] = ROLES.find(role => role.id === "guard");
    for (let i = chosen.length - 1; i > 0; i--) {
      const random = new Uint32Array(1);
      crypto.getRandomValues(random);
      const j = random[0] % (i + 1);
      [chosen[i], chosen[j]] = [chosen[j], chosen[i]];
    }
  }
  return chosen;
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
    const clueCount = this.state.publicClues.length;
    const selected = [...bots].sort(() => Math.random() - 0.5).slice(0, trigger === "开局" ? Math.min(2,bots.length) : 1);
    for (const bot of selected) {
      const memory = bot.aiMemory || (bot.aiMemory = { suspicion: {}, confidence: 0, statements: 0, lastTopic: "", knownClues: [] });
      const suspect = this.aiBestSuspect(bot);
      const suspectName = suspect?.name || "守夜人";
      let line = "我想先把目前的证词和线索对一遍，暂时不急着下结论。";
      if (bot.role === "guard") {
        if (clueCount >= 3) line = bot.personality === "狡猾型" ? "便笺只能说明有人提到钥匙，不能证明是谁动的。我认为窗台那道痕迹也值得查，别被单一方向带偏。" : "值班室确实由我负责，但负责保管不等于使用过钥匙。希望大家别只凭职责就认定我有问题。";
        else line = "我那晚按惯例巡逻，值班室的钥匙管理一直很严格。现在还不能排除其他可能。";
      } else if (trigger === "开局") {
        line = bot.personality === "激进型" ? "大家最好先说清楚案发前后的行踪，谁都别急着把自己摘干净。" : bot.personality === "谨慎型" ? "我建议先整理时间线。现在每个人都有秘密，但秘密不等于罪证。" : "我觉得这件事没那么简单，尤其要留意那些看起来过于明显的证据。";
      } else if (trigger === "发现线索") {
        if (clueCount === 1) line = "门锁附近有封蜡，说明备用钥匙值得调查，但目前还不能锁定具体是谁。";
        else if (clueCount === 2) line = "时钟慢了十七分钟，这会影响所有人的时间证词。先统一时间再判断不在场证明。";
        else if (clueCount === 3) line = bot.personality === "激进型" ? `便笺把调查方向指向值班室，我现在最想追问${suspectName}。` : "备用钥匙和便笺确实重要，但还要看有没有独立证据印证。";
        else line = "窗外没有对应脚印，窗台划痕很可能是伪装。门锁、时钟和便笺应该放在一起看。";
      } else if (trigger === "玩家发言") {
        line = bot.personality === "激进型" ? `${actorName || "你"}，你刚才的说法需要解释一下：它和目前的时间线能对得上吗？` : bot.personality === "狡猾型" ? "我不确定大家是不是被某条显眼线索牵着走了。也许应该先排除伪造现场的可能。" : "我听到了。能不能补充一下你这个判断对应的是哪一条证据？";
      } else if (trigger === "讨论") {
        const reveal = Math.random() < (bot.personality === "谨慎型" ? 0.35 : 0.72);
        if (reveal && bot.role === "detective") line = "我之前收到过一封匿名信，上面写着‘别相信走廊的钟’。现在看来，这句话可能和时钟偏差有关。";
        else if (reveal && bot.role === "doctor") line = "我需要补充一点：我判断死者的死亡时间可能比最初推测更早，只是当时不确定是否应该说出来。";
        else if (reveal && bot.role === "writer") line = "我确实修改过自己的行程记录。那晚我私下找过沈砚谈判，但这不代表我杀了他。";
        else line = bot.personality === "谨慎型" ? `目前我对${suspectName}有一些疑问，但证据链还需要补全。` : bot.personality === "激进型" ? `我现在更怀疑${suspectName}，希望当事人正面回应钥匙和时间线的问题。` : `我暂时不想跟着多数人的方向走。${suspectName}有疑点，但也可能有人在利用这些疑点误导我们。`;
      }
      // 性格与随机波动会改变表达和判断；不让所有 AI 永远给出同一答案。
      if (Math.random() < (bot.personality === "谨慎型" ? 0.28 : 0.12)) line = "我还没有足够把握。先别急着投票，最好再核对一下证据之间是否真的互相印证。";
      add(bot.name, line);
      memory.statements++;
      memory.lastTopic = trigger;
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
      dm("欢迎来到雾夜山庄。请先阅读各自的角色档案和秘密。第一轮调查开始：你们有时间检查现场、询问管家。先找到两条线索，才能进入讨论。不要急着投票，真相需要证据。");
      dm("调查提示：点击「调查现场」获取第一条证据；每轮调查可发现两条线索。公共线索会同步给所有玩家。");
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
            ? "第一轮两条线索已全部发现。请进入自由讨论，交换各自的时间线和角色秘密。"
            : "第二轮调查完成。请结合全部四条线索，找出相互印证与矛盾之处。");
        }
      }
    } else if (msg.type === "ask" && this.state.started) {
      const question = String(msg.content || "").trim().slice(0, 240);
      if (!question) return;
      addMessage(player.name, `（询问管家）${question}`);
      const q = question.toLowerCase();
      let answer = "周伯沉默片刻：「我只是按吩咐做事。请把已经找到的证据放在一起看，单凭猜测我不能替任何人下结论。」";
      if (/时钟|时间|几点|敲击|午夜|时间线/.test(q)) {
        answer = this.state.publicClues.length >= 2
          ? "周伯：「我听见两次敲击时，看的是走廊那只钟。后来才知道它慢了十七分钟。我不能确定声音发生在大厅钟的几点。」"
          : "周伯：「我记得当时走廊钟快到午夜，听见书房方向有两次敲击。至于准确时间，我得承认走廊钟最近不太准。」";
      } else if (/钥匙|门锁|备用/.test(q)) {
        answer = this.state.publicClues.length >= 3
          ? "周伯：「备用钥匙平时由值班人员保管。那晚我看见守夜人进过值班室，但我没有亲眼看见他开书房的门。」"
          : "周伯：「书房有一把备用钥匙，平时放在值班室。没有房主允许，我不会随便动它。」";
      } else if (/窗|脚印|泥|划痕|潜入/.test(q)) {
        answer = this.state.publicClues.length >= 4
          ? "周伯：「我检查过窗外的泥地，没有新鲜脚印。那道窗台划痕看起来像后来补上去的。有人似乎想让你们以为凶手从窗户进出。」"
          : "周伯：「那晚雨很大。如果真有人从窗外进出，泥地通常会留下痕迹。你们可以再仔细检查窗台和外面的地面。」";
      } else if (/便笺|纸|壁炉|烧/.test(q)) {
        answer = this.state.publicClues.length >= 3
          ? "周伯：「我只认得便笺上提到备用钥匙。守夜人负责值班室，但字迹是否是他的，你们最好结合值班记录判断。」"
          : "周伯：「壁炉那晚确实烧过纸。具体是什么，我没有看清。」";
      } else if (/守夜|监控|值班/.test(q)) {
        answer = this.state.publicClues.length >= 3
          ? "周伯：「守夜人说那段时间在检查监控，可值班室的记录有空白。单凭这一点不能定罪，但你们应该追问他为什么隐瞒备用钥匙的事。」"
          : "周伯：「守夜人负责夜间巡逻和监控。那晚他声称一直在值班，不过具体时间最好等线索齐了再核对。」";
      } else if (/医生|作家|侦探|谁|凶手|怀疑/.test(q)) {
        answer = "周伯：「每个人都有不愿说的事。医生知道死亡时间，作家改过行程，侦探收到过匿名信，守夜人负责钥匙和监控。请不要把‘有秘密’直接等同于‘是凶手’。」";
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
      if (next === "discussion1") { dm("进入第一轮讨论。请每位玩家说明案发前后的行踪，并解释自己的秘密。重点讨论：备用钥匙可能被谁接触？走廊钟的时间是否可信？"); this.aiSpeak("讨论", null); }
      if (next === "investigation2") dm("进入第二轮调查。第一轮讨论后，你们可以继续搜查剩余区域。请点击「调查现场」发现第三、第四条线索。");
      if (next === "discussion2") { dm("四条线索已经齐全。进入最终讨论：窗台划痕是否是真正的入侵痕迹？备用钥匙、时钟偏差和各人的证词能否组成完整时间线？"); this.aiSpeak("讨论", null); }
      if (next === "voting") { dm("证据已经全部公开。请先在讨论区说明你的推理，再投票选择你认为的凶手。投票结果会与预设真相核对，不会简单把最高票当成事实。"); this.aiSpeak("讨论", null); this.aiVote(); }
      if (next === "ending") {
        const counts = Object.values(this.state.votes).reduce((a, v) => (a[v] = (a[v] || 0) + 1, a), {});
        const ranked = Object.entries(counts).sort((a,b) => b[1]-a[1]);
        const tied = ranked.length > 1 && ranked[0][1] === ranked[1][1];
        const suspect = ranked[0] ? this.state.players.find(p => p.id === ranked[0][0]) : null;
        const correct = !!suspect && suspect.role === "guard" && !tied;
        this.state.result = `${tied ? "投票出现平票，未能形成一致判断。" : suspect ? `玩家们投票指向：${suspect.name}（${suspect.role === "guard" ? "守夜人" : "其他角色"}）。` : "本局没有有效投票。"}\n\n${correct ? "你们找到了真正的凶手！" : "你们的投票没有准确指向真凶，或者证据尚不足以形成一致判断。"}\n\n${SCRIPT.solution}`;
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
