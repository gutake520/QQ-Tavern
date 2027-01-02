export function setupFarm(ui) {
  const { C, storage, el, btn, icon, ctx, body, data, entries, zoneId, zonePeople, zoneDot, readHouse, homeTrial, modal, current, child, chatRoot, maskInstruction, notice, show } = ui;
  const maxFarmActions = 20;
  // name, minutes, seed cost, sale price per unit, sprite colours and pattern
  const crops = [
    [
      "萝卜",
      10,
      10,
      2,
      "#f98566",
      "#fff6cf",
      "..g.g../.ggggg./...G.../..aaa../.ahaaa./.aaaaa./..aaa../...a.../...h...",
    ],
    [
      "青菜",
      20,
      16,
      3,
      "#65ad40",
      "#d8f496",
      ".a...a./aha.aha/ahaaaha/.ahaha./.ghahg./..hhh../...h...",
    ],
    [
      "胡萝卜",
      35,
      24,
      5,
      "#f78529",
      "#ffce5e",
      ".g.g.g./..ggg../.aaaaa./.ahaaa./..aaa../..haa../..aa.../...a...",
    ],
    [
      "番茄",
      60,
      38,
      8,
      "#e74238",
      "#ff9e60",
      "...G.../.ggggg./.aaga../ahhaaaa/ahaaaaa/aaaaaaa/.aaaaa.",
    ],
    [
      "茄子",
      90,
      50,
      11,
      "#80409b",
      "#c38be5",
      ".....G./....ggg/...agga/...ahaa/..ahhaa/.ahaaa./aaaaa../.aaa...",
    ],
    [
      "黄瓜",
      120,
      68,
      15,
      "#368454",
      "#99d858",
      ".....g./....aaa/...ahaa/...haa./..ahaa./.ahaa../ahaa.../aaa....",
    ],
    [
      "玉米",
      180,
      88,
      20,
      "#edaa2f",
      "#ffe77b",
      "..aaa../.ahaha./.aahaa./.ahaha./gahaahg/ggahagg/.ggagg./..ggg..",
    ],
    [
      "甜椒",
      240,
      112,
      26,
      "#ffb32a",
      "#fff48b",
      "...G.../..gg.../.aagaa./ahaaaha/ahaaaha/aaaaaaa/aaahaaa/.aa.aa.",
    ],
    [
      "西瓜",
      360,
      145,
      35,
      "#408948",
      "#a4d555",
      "....gg./..aaa../.hahah./ahhahah/ahahaha/ahahaha/.hahah./..aaa..",
    ],
    [
      "南瓜",
      720,
      195,
      50,
      "#da6922",
      "#ffb637",
      "...GG../...G.../.aaaha./ahahaha/hhahhah/hhahhah/ahahaha/.aaaaa.",
    ],
  ];
  const storeKey = "blue1.garden1",
    state = Object.create(null),
    key = () => "p:__blue_shared_v1__",
    mine = "me";
  // AccountStorage writes are deferred. Keep a synchronous, account-scoped recovery copy.
  let recovered = false, mirror = "",
    warned = false,
    userModule;
  function warnSave(message) {
    if (!warned) window.toastr?.warning(message);
    warned = true;
  }
  function snapshot(store, k) {
    try {
      const raw = store.getItem(k);
      const parsed = raw == null ? {} : JSON.parse(raw);
      if (!parsed || Array.isArray(parsed) || typeof parsed !== "object")
        return null;
      for (const [id, a] of Object.entries(parsed)) {
        if (
          !id.startsWith("p:") ||
          !a?.plots ||
          !a.enabled ||
          !Array.isArray(a.logs)
        )
          return null;
      }
      return parsed;
    } catch {
      return null;
    }
  }
  function version(a) {
    return Number(a?.savedAt) || Number(a?.logs?.[0]?.at) || 0;
  }
  function newer(a, b) {
    return (
      !!a &&
      (!b ||
        version(a) > version(b) ||
        (version(a) === version(b) && !!a.savedAt && !b.savedAt))
    );
  }
  function merge(data) {
    let changed = false;
    for (const [id, a] of Object.entries(data || {})) {
      if (
        newer(a, state[id]) ||
        (!version(state[id]) &&
          !state[id].savedAt &&
          !Object.keys(state[id].enabled).length &&
          Object.keys(a.enabled).length)
      ) {
        state[id] = a;
        changed = true;
      }
    }
    return changed;
  }
  function write(store, k, json) {
    try {
      store.setItem(k, json);
      return store.getItem(k) === json;
    } catch {
      return false;
    }
  }
  function restore() {
    const first = !recovered;
    recovered = true;
    const host = snapshot(storage, storeKey);
    const backup = mirror ? snapshot(localStorage, mirror) : null;
    let changed = merge(host);
    if (merge(backup)) changed = true;
    if (!host) warnSave("酒馆农场存档暂时无法读取，已保留原始数据。");
    if (mirror && !backup) warnSave("农场本机备份暂时无法读取。");
    if (Object.keys(state).length) {
      const json = JSON.stringify(state);
      if (
        host &&
        Object.keys(state).some(
          (id) =>
            newer(state[id], host[id]) &&
            (state[id].savedAt || backup?.[id]),
        )
      ) {
        if (!write(storage, storeKey, json))
          warnSave("农场进度暂时只保存在本机。");
      }
      if (
        backup &&
        Object.keys(state).some((id) => newer(state[id], backup[id]))
      ) {
        if (!write(localStorage, mirror, json))
          warnSave("本机备份写入失败，请检查存储空间。");
      }
    }
    if ((changed || first) && ui.tab === 2 && (ui.activity === "hub" || ui.activity === "garden")) show();
  }
  merge(snapshot(storage, storeKey));
  async function initRecovery() {
    if (!C.accountStorage) {
      restore();
      return;
    }
    userModule ??= import("/scripts/user.js").catch(() => null);
    const user = await userModule;
    if (user?.accountsEnabled && !user.currentUser) return restore();
    const handle =
      user?.currentUser?.handle || user?.getCurrentUserHandle?.();
    const scope = handle
      ? "user:" + handle
      : ui.keyspace
        ? "profile:" + ui.keyspace
        : "";
    if (scope && !mirror) mirror = storeKey + ".recovery." + scope;
    restore();
  }
  const ready = initRecovery();
  on("APP_READY", initRecovery);
  on("SETTINGS_LOADED", initRecovery);
  window.addEventListener("storage", (e) => {
    if (mirror && e.key === mirror && e.newValue) restore();
  });
  // Legacy saves stay untouched. The shared save wins only after a successful commit.
  const legacy = () => Object.keys(state).filter((k) =>
    k !== key() && (version(state[k]) || Object.keys(state[k].enabled).length ||
      Object.values(state[k].plots).some((p) => p.coins !== 500 || p.land !== 6 ||
        p.beds.some(Boolean) || p.seeds.some(Boolean) || p.stock.some(Boolean))));
  const needsChoice = () => !state[key()] && legacy().length > 1;
  function copyFarm(a) {
    const clone = JSON.parse(JSON.stringify(a));
    clone.logs = clone.logs.slice(0, 50);
    return clone;
  }
  function account() {
    if (!state[key()]) {
      const old = legacy();
      if (old.length > 1) throw Error("请先选择共享农场");
      state[key()] = old.length ? copyFarm(state[old[0]]) : { plots: {}, enabled: {}, logs: [] };
    }
    return state[key()];
  }
  function chooseProgress() {
    if (!needsChoice() || document.querySelector("dialog.bf-migrate[open]")) return;
    const { box, d } = modal("选择共享农场", "zs-modal bf-modal bf-migrate");
    box.append(el("small", "", "所有身份将共用选中的进度，含好友农场和互动设置。旧档保留，不合并金币。关闭可稍后再选。"));
    const people = zonePeople();
    for (const k of legacy()) {
      const old = state[k], p = old.plots.me, id = k.slice(2);
      const name = people[id] || id;
      const planted = p?.beds.filter(Boolean).map((b) => crops[b.type][0]) || [];
      const label = name + " · " + (p?.coins ?? 500) + " 金币 · " + (p?.land ?? 6) + " 块地";
      const pick = btn("保留这份进度", () => {
        if (!d.open || !needsChoice() || !zoneId()) return d.close();
        if (!confirm("确定让所有身份使用「" + label + "」？")) return;
        const host = snapshot(storage, storeKey), local = mirror && snapshot(localStorage, mirror);
        if (state[k] !== old || [host, local].some((a) => a && (a[key()] || newer(a[k], old)))) {
          d.close();
          restore();
          notice("存档已变化，请重新选择");
          return;
        }
        const before = { plots: {}, enabled: {}, logs: [] };
        state[key()] = copyFarm(old);
        if (!commit(before)) {
          if (state[key()] === before) delete state[key()];
          return;
        }
        d.close();
        if (ui.tab === 2 && ui.activity === "garden") show();
        notice("已启用共享农场");
      }, "", "bx-ok");
      box.append(el("strong", "", label), el("small", "", id + " · " +
        (planted.join("、") || "空地") + " · " +
        (old.logs[0] ? new Date(old.logs[0].at).toLocaleString() + " " + old.logs[0].line : "暂无操作")), pick);
    }
  }
  function plot(id = mine) {
    return (account().plots[id] ??= {
      coins: 500,
      land: 6,
      beds: Array(12).fill(null),
      seeds: Array(10).fill(0),
      stock: Array(10).fill(0),
    });
  }
  const names = (id) =>
    id === mine
      ? "我"
      : data.profiles[id]?.alias ||
        entries().find((i) => i.key === id)?.name ||
        "好友";
  const delay = (b) => crops[b.type][1] * 60000;
  const left = (b) =>
    Math.max(0, b.at + delay(b) * (b.water ? 0.9 : 1) - Date.now());
  const minutes = (ms) => Math.ceil(ms / 60000);
  const duration = (m) =>
    m >= 60 && m % 60 === 0 ? m / 60 + "小时" : m + "分钟";
  const price = (n) => [200, 400, 700, 1000, 1500, 2200][n - 6];
  const enabled = (id) =>
    recovered && !!zoneId() && !needsChoice() && id.startsWith("c:") && !!account().enabled[id];
  function commit(before) {
    const id = key(),
      host = snapshot(storage, storeKey),
      backup = mirror ? snapshot(localStorage, mirror) : null;
    if (
      !zoneId() ||
      newer(host?.[id], before) ||
      newer(backup?.[id], before)
    ) {
      state[id] = before;
      restore();
      notice("农场进度已变化，请重新操作。");
      return false;
    }
    state[id].savedAt = Math.max(Date.now(), version(before) + 1);
    merge(host);
    merge(backup);
    const json = JSON.stringify(state);
    const localOK = backup && write(localStorage, mirror, json);
    const hostOK = host && write(storage, storeKey, json);
    if (!localOK && !hostOK) {
      state[id] = before;
      notice("农场未保存，请检查存储空间。");
      return false;
    }
    if (!hostOK) warnSave("农场进度暂时只保存在本机。");
    else if (mirror && !localOK) warnSave("农场已写入酒馆，本机备份失败。");
    return true;
  }
  function toggle(id) {
    if (!zoneId()) return notice("请先选择身份");
    if (!recovered) return notice("正在读取农场，请稍后再试");
    if (needsChoice()) return chooseProgress();
    const a = account(),
      before = JSON.parse(JSON.stringify(a));
    a.enabled[id] = !a.enabled[id];
    if (id === current()) clear();
    if (commit(before)) {
      if (ui.visiting === id && !enabled(id)) {
        ui.visiting = "";
        if (ui.tab === 2 && ui.activity === "garden") show();
      }
      notice(
        enabled(id) ? "已开启此好友的农场互动" : "已关闭此好友的农场互动",
      );
    }
  }
  // All player and model actions use the same bounds and balance checks.
  function act(actor, target, op, n, t) {
    if (actor !== target && actor !== mine && target !== mine) return;
    const p = plot(actor),
      q = plot(target),
      b = q.beds[n],
      own = actor === target,
      c = crops[t];
    if (!own && !["浇水", "偷菜"].includes(op)) return;
    if (op === "买种" && c && p.coins >= c[2]) {
      p.coins -= c[2];
      p.seeds[t]++;
      return "买了" + c[0] + "种子";
    }
    if (op === "出售" && c && p.stock[t]) {
      const total = p.stock[t] * c[3];
      p.stock[t] = 0;
      p.coins += total;
      return "出售" + c[0] + "，获得 " + total + " 金币";
    }
    if (op === "开地" && p.land < 12 && p.coins >= price(p.land)) {
      p.coins -= price(p.land);
      p.land++;
      return "解锁第 " + p.land + " 块地";
    }
    if (!Number.isInteger(n) || n < 0 || n >= q.land) return;
    const where = (own ? "" : names(target) + "的") + (n + 1) + "号地";
    if (op === "种植" && !b && c) {
      // A single starter seed keeps an empty account playable after expansion.
      if (
        t === 0 &&
        p.coins < c[2] &&
        !p.seeds.some(Boolean) &&
        !p.stock.some(Boolean) &&
        !p.beds.some(Boolean)
      )
        p.seeds[0] = 1;
      if (!p.seeds[t] && p.coins >= c[2]) {
        p.coins -= c[2];
        p.seeds[t]++;
      }
      if (!p.seeds[t]) return;
      p.seeds[t]--;
      q.beds[n] = { at: Date.now(), type: t, water: false, taken: 0 };
      return where + "种下" + c[0];
    }
    if (!b) return;
    if (op === "浇水" && left(b) && !b.water) {
      b.water = true;
      return "给" + where + "浇水，缩短 10% 生长期";
    }
    if (left(b)) return;
    if (op === "偷菜" && !own && !b.taken) {
      b.taken = 3;
      p.stock[b.type] += 3;
      return "摘走" + where + "的" + crops[b.type][0] + " ×3";
    }
    if (op === "收获" && own) {
      q.beds[n] = null;
      p.stock[b.type] += 10 - b.taken;
      return where + "收获" + crops[b.type][0] + " ×" + (10 - b.taken);
    }
  }
  function transact(actor, target, op, n, t) {
    const a = account(),
      before = JSON.parse(JSON.stringify(a));
    const line = act(actor, target, op, n, t);
    if (!line) return false;
    return recordAction(before, actor, target, line);
  }
  function recordAction(before, actor, target, line) {
    const a = account();
    a.logs.unshift({
      actor,
      target,
      line: names(actor) + " · " + line,
      at: Date.now(),
    });
    a.logs.length = Math.min(50, a.logs.length);
    return commit(before);
  }
  let pending,
    attached = false;
  function release() {
    if (attached)
      ctx().setExtensionPrompt("blue_garden", "", 1, 1, false, 0);
    attached = false;
  }
  function clear() {
    pending = null;
    release();
  }
  function report(id) {
    const p = plot(id),
      own = id !== mine;
    const beds = p.beds
      .slice(0, p.land)
      .map((b, i) =>
        !b
          ? own
            ? i + 1 + "空"
            : ""
          : i +
            1 +
            crops[b.type][0] +
            (left(b)
              ? minutes(left(b)) + "分" + (b.water ? "已浇" : "可浇")
              : own
                ? b.taken
                  ? "成熟可收7份"
                  : "成熟可收10份"
                : b.taken
                  ? "已被摘"
                  : "可偷"),
      )
      .filter(Boolean);
    return (
      (own ? "自己" : "对方") + "土地 " + (beds.join("、") || "暂无作物")
    );
  }
  const latest = new Map();
  function status(session, message) {
    latest.set(session.key, { id: session.id, message });
  }
  function prompt(id, session) {
    const p = plot(id);
    const choices = [];
    const harvest = batchTargets(id, "收获");
    if (harvest.length) choices.push("一键收获");
    if (session.targets.size) choices.push("一键偷菜");
    const empty = p.beds.slice(0, p.land).flatMap((b, n) => (b ? [] : [n]));
    const rescue =
      !p.seeds.some(Boolean) &&
      !p.stock.some(Boolean) &&
      !p.beds.some(Boolean);
    const plantable = crops.filter(
      (c, t) => p.seeds[t] || p.coins >= c[2] || (rescue && t === 0),
    );
    if (empty.length && plantable.length)
      choices.push("一键播种可选" + plantable.map((c) => c[0]).join("、"));
    const water = batchTargets(id, "浇水"), help = batchTargets(mine, "浇水");
    if (water.length) choices.push("一键浇水|自己");
    if (help.length) choices.push("一键浇水|对方");
    const goods = crops.filter((_, t) => p.stock[t] > 0);
    if (goods.length) choices.push("一键出售");
    if (p.land < 12 && p.coins >= price(p.land)) choices.push("开地");
    const example = harvest.length
      ? "一键收获"
      : session.targets.size
        ? "一键偷菜"
        : empty.length && plantable.length
          ? "一键播种|" + plantable[p.beds.filter(Boolean).length % plantable.length][0]
          : water.length
            ? "一键浇水|自己"
            : help.length
              ? "一键浇水|对方"
              : goods.length
                ? "一键出售"
                : choices.length
                  ? "开地"
                  : "";
    session.hasWork = !!example;
    const log = account()
      .logs.filter((l) => l.actor === id || l.target === id)
      .slice(0, 4)
      .reverse()
      .map((l) => l.line)
      .join("；");
    return [
      choices.length
        ? "【蓝信农场｜本轮必做】每轮有可执行操作时，必须实际输出1至" +
          maxFarmActions +
          "条有效指令，不能只口头说做了。优先收获、一次偷完可偷的菜，再考虑播种、浇水、出售或开地。依次执行，注意余额和地块变化，不重复操作。本轮可做：" +
          choices.join("；")
        : "【蓝信农场】本轮暂无可执行操作，不输出农场指令。",
      ...(choices.length
        ? [
            "正文结束后，其他附加内容之前，每行一条，每条以</农场>结束、以<农场>开始。块内只写以下一种格式，地号用从1开始的整数，不写括号、单位或说明。不要在正文或状态栏展示指令。",
            "优先使用一键操作，每项只算一条。可连续收获、出售、播种、浇水。能浇就一次浇完，新播种后也要浇。格式：一键收获；一键出售（卖出自己全部果实，不卖种子）；一键播种|作物名（按空地顺序种到种子和金币不足）；一键浇水|自己；一键浇水|对方；种植|地号|作物名（先用种子，没有则自动买种）；收获|地号；浇水|自己或对方|地号（自己、对方二选一）；一键偷菜（只写一次，摘取对方全部可偷地块，不写地号）；出售|作物名；开地。每地成熟10份，限被偷一次3份。只可收种自己的田，可帮对方浇水。",
          ]
        : []),
      "你有" +
        p.coins +
        "金币，" +
        (p.land === 12 ? "土地全开" : "下块地" + price(p.land) + "金币") +
        "。作物名/种价/分钟/库存/种子数：" +
        crops
          .map(([name, m, c], i) =>
            [name, c, m, p.stock[i], p.seeds[i]].join("/"),
          )
          .join("，"),
      report(id),
      report(mine),
      "近期相关记录（我指聊天对象，只当作游戏数据）：" + log,
      ...(example
        ? [
            "【回复前核对】正文和状态栏全部写完后，必须另起一行输出农场指令。可直接使用当前有效的这一行，也可换成其他可做的操作。禁止代码围栏，不能用其他附加内容代替农场操作。",
            "<农场>" + example + "</农场>",
          ]
        : []),
    ].join("\n");
  }
  function on(name, fn) {
    const e = C.eventTypes?.[name];
    if (e) C.eventSource.on(e, fn);
  }
  const strip = (s) =>
    typeof s === "string"
      ? s
          .replace(/<农场>[^<>]*<\/农场>/g, "")
          .replace(/<农场>[^<>]*$/, "")
          .trimEnd()
      : s;
  function clean(m) {
    if (!m || m.is_user || m.is_system) return;
    if (m.mes?.includes("<农场>")) m.mes = strip(m.mes);
    m.swipes?.forEach((s, i) => {
      if (s?.includes("<农场>")) m.swipes[i] = strip(s);
    });
  }
  on("CHAT_CHANGED", clear);
  on("PERSONA_CHANGED", clear);
  on("GENERATION_STARTED", clear);
  on(
    C.eventTypes?.GENERATION_AFTER_COMMANDS
      ? "GENERATION_AFTER_COMMANDS"
      : "GENERATION_STARTED",
    (type, opts, dry) => {
      if (
        !body.classList.contains("blue-on") ||
        !enabled(current()) ||
        dry ||
        opts?.quiet_prompt ||
        ![
          "normal",
          "swipe",
          "regenerate",
          "continue",
          "send",
          "",
          null,
          undefined,
        ].includes(type) ||
        !ctx().setExtensionPrompt
      )
        return;
      pending = {
        id: current(),
        chat: child(),
        key: key(),
        targets: new Map(
          batchTargets(mine, "偷菜").map((n) => [n, plot().beds[n]]),
        ),
      };
      attached = true;
      ctx().setExtensionPrompt(
        "blue_garden",
        prompt(pending.id, pending),
        1,
        1,
        false,
        0,
      );
    },
  );
  on("GENERATION_ENDED", release);
  on("GENERATION_STOPPED", clear);
  on("MESSAGE_RECEIVED", (index, type) => {
    const s = pending,
      m = ctx().chat[index];
    if (
      !s ||
      type === "first_message" ||
      Number(index) !== ctx().chat.length - 1 ||
      !m ||
      m.is_user ||
      m.is_system
    )
      return;
    pending = null;
    release();
    if (s.chat !== child() || s.key !== key() || !enabled(s.id)) return;
    if (!m.mes?.includes("<农场>")) {
      status(
        s,
        s.hasWork
          ? "有可做的事，回复中未收到农场指令"
          : "本轮暂无可执行操作",
      );
      return;
    }
    const raw = m.mes;
    clean(m);
    let success = 0;
    const commands = Array.from(
      raw.matchAll(/<农场>([^<>]*)<\/农场>/g),
      (m) => m[1],
    )
      .flatMap((v) => v.split(/[\n;；]/))
      .map((v) => v.trim())
      .filter(Boolean)
      .slice(0, maxFarmActions);
    for (const command of commands) {
      const args = command.split(/[|｜]/).map((a) => a.trim()),
        [op, a, b] = args;
      if (["一键浇水", "全部浇水"].includes(op) && args.length <= 2 &&
          (!a || ["自己","对方"].includes(a))) {
        if (runBatch(s.id, a === "对方" ? mine : s.id, "浇水")) success++;
        continue;
      }
      if (["一键收获","一键收菜"].includes(op) && args.length === 1) {
        if (runBatch(s.id, s.id, "收获")) success++;
        continue;
      }
      if (["一键出售","全部出售","一键卖出","卖出全部","出售全部"].includes(op) &&
          (args.length === 1 || (args.length === 2 && a === "全部"))) {
        if (tradeBatch(s.id, "出售")) success++;
        continue;
      }
      if (["一键播种","一键种植"].includes(op) && args.length === 2) {
        if (tradeBatch(s.id, "种植", crops.findIndex((c) => c[0] === a))) success++;
        continue;
      }
      if (op === "一键偷菜" || op === "偷菜") {
        if (
          args.length === 1 ||
          (args.length === 2 &&
            (["全部", "所有", "对方"].includes(a) ||
              /^(?:[1-9]|1[0-2])$/.test(a)))
        ) {
          if (s.targets.size) {
            if (runBatch(s.id, mine, "偷菜", s.targets)) success++;
            s.targets.clear();
          }
        }
        continue;
      }
      if (
        !["种植", "浇水", "收获", "出售", "开地"].includes(op) ||
        args.length !== ({ 种植: 3, 浇水: 3, 开地: 1 }[op] || 2)
      )
        continue;
      if (op === "浇水" && !["自己", "对方"].includes(a)) continue;
      const target = op === "浇水" && a === "对方" ? mine : s.id;
      if (
        transact(
          s.id,
          target,
          op,
          Number(op === "浇水" ? b : a) - 1,
          crops.findIndex((c) => c[0] === (op === "出售" ? a : b)),
        )
      )
        success++;
    }
    status(
      s,
      !commands.length
        ? "回复中有农场标签，但未识别到完整的非空指令"
        : success
          ? "已执行 " + success + " / " + commands.length + " 条指令"
          : "指令未执行，请检查格式、地块状态、余额和存储",
    );
    if (chatRoot.querySelector('.mes[mesid="' + Number(index) + '"]'))
      try {
        ctx().updateMessageBlock?.(Number(index), m);
      } catch {}
    if (ui.tab === 2 && (ui.activity === "hub" || ui.activity === "garden")) show();
  });
  function mask(m, text) {
    if (
      !pending ||
      m.getAttribute("is_user") !== "false" ||
      text.querySelector("textarea")
    )
      return;
    maskInstruction(text, "农场");
  }
  // Pixel artwork uses a fixed low-resolution grid for crisp edges at phone sizes.
  function paint(w, h) {
    const node = el("canvas");
    node.width = w;
    node.height = h;
    node.setAttribute("aria-hidden", "true");
    const g = node.getContext("2d");
    const rect = (x, y, a, b, color) => {
      g.fillStyle = color;
      g.fillRect(x, y, a, b);
    };
    function stamp(x, y, pattern, colors) {
      pattern.split("/").forEach((row, j) =>
        [...row].forEach((v, i) => {
          if (colors[v]) rect(x + i, y + j, 1, 1, colors[v]);
        }),
      );
    }
    return { node, rect, stamp };
  }
  function farmIcon(key) {
    const { node, stamp } = paint(16, 16);
    const palette = {
      k: "#593629",
      w: "#fff9dd",
      a: "#ffde87",
      b: "#e8a74f",
      c: "#bb6f38",
      d: "#8d4828",
      g: "#74bd45",
      l: "#c1eb62",
      s: "#337442",
      r: "#ea5938",
      p: "#ffb781",
      B: "#255976",
      t: "#4597c7",
      u: "#76d9ef",
      f: "#ff8150",
    };
    const stamps = {
      farmDrop:
        ".......BB/......BuuB/......BuuB/.....BuwuuB/....BuwwuuuB/....BuwuuuuB/...BuwuuuuuutB/...BuwuuuuuutB/..BuwwuuuuuutB/..BuwuuuuuuutB/..BuuuuuuuuttB/...BuuuuuutttB/...BttttttttB/....BBttttBB/......BBBB",
      farmBasket:
        "......kkkk/.....kaabbk/....kbk..kbk/....kk....kk/..sskk.g..kkss/.slggskgksgggls/.sgskrrrkrrrks/.kkkrfrrkrrfrkk/kwwaaaaaaaaaaabk/kbbbbbbbbbbbbcck/.kkckckckckckkk/.kbabababababck/.kcbcbcbcbcbcck/..kcbcbcbcbcck/..kddddddddddk/...kkkkkkkkkk",
      sprout:
        "......ss...sss/.....slgs.slggs/.....sgggsggss/..kkkkksgsskkk/..kwwwwgswwwwk/..kaaaaaaaaaak/..kbbbbbbbbbbk/..kawwsssswwak/..kawslggsswak/..kawwssggswak/..kawwrfrwwwak/..kawwwrwwwwak/..kaaaaaaaaaak/..kbbbbbbbbbbk/..kcccccccccck/..kkkkkkkkkkkk",
      boxFarm:
        "....kkkkkkkkkk/...kawwwwwwwkbk/..kaabbbbbbkbbk/.kaabbbbbbkbbck/kkkkkkkkkkkkccck/kwaaaaaaaabkcbck/kbkkkkkkkkbkbbck/kbkaabbcckbkccck/kbkcabbbackbkbck/kbkccabbakbkccck/kbkbccaabkbkbcck/kbkbbccbakbkcck/kbkkkkkkkkbkck/kabbbbbbbbckk/kcccccccccck/kkkkkkkkkkkk",
      people:
        "...kkkk/..kwwaak/.kbaaaabk..kkk/kwwaaaaabkkwwwk/.kddddddkkrttrrk/.kdppppdkkddddk/.kpkppkpkdppppdk/.kppppppkkpkpkpk/..kppppkkkppppk/.kskaaksk.kkkk/kggkwwkggkbrbrk/kgsggggsgkbrbrbk/kpsggggspkrrrrpk/.kksssssskkkkkkk/..kkkkkkk",
      back: ".......kk..kk/......kfrkkck/.....kffrrkck/....kfffrrrkk/...kffffrrrrk/..kffffrrrrrrk/.kffrrrrrrrrrrk/krrrrrrrrrrrrrrk/.kkkkkkkkkkkkkk/..kaawwwwwwwbk/..kattakkkwak/..kattakckwak/..kaaaakbcwwbk/..kbbbbkckbbbk/..kkkkkkkkkkkk",
    };
    stamp(0, 0, stamps[key], palette);
    node.className = "bf-pixel";
    return node;
  }
  function landscape() {
    const { node, rect: r } = paint(180, 45);
    for (const [y, c] of [
      [0, "#80c9ec"],
      [9, "#9cdcf9"],
      [17, "#c1ebf7"],
      [31, "#97cc69"],
      [36, "#b7dd69"],
    ])
      r(0, y, 180, 45 - y, c);
    for (const [x, y] of [
      [8, 8],
      [78, 14],
      [116, 4],
      [162, 9],
    ]) {
      r(x, y, 19, 3, "#efffff");
      r(x + 5, y - 3, 8, 3, "#efffff");
      r(x + 12, y - 1, 4, 2, "#efffff");
    }
    for (let x = 0; x < 180; x += 3) {
      const y = 24 + Math.round(4 * Math.sin(x * 0.12));
      r(x, y, 3, 32 - y, "#72bba9");
      const f = 28 + Math.round(3 * Math.cos(x * 0.18));
      r(x, f, 3, 33 - f, "#60a57b");
    }
    for (const x of [2, 19, 94, 158, 170]) {
      r(x + 4, 25, 3, 12, "#915637");
      r(x, 21, 12, 9, "#377755");
      r(x + 2, 17, 8, 14, "#377755");
      r(x, 20, 10, 7, "#68a944");
      r(x + 2, 16, 7, 8, "#99cc45");
      r(x + 1, 22, 4, 2, "#bddf63");
    }
    for (let x = 0; x < 180; x += 8) {
      r(x, 34, 8, 2, "#c38759");
      r(x, 33, 8, 1, "#fff0bf");
      r(x, 31, 2, 7, "#ffe6ae");
    }
    r(121, 21, 27, 17, "#b85839");
    r(122, 21, 23, 16, "#ffe6ae");
    r(140, 10, 4, 11, "#974d3a");
    for (let i = 0; i < 7; i++) {
      r(129 - i * 2, 10 + i * 2, 10 + i * 4, 3, "#893c37");
      r(
        129 - i * 2,
        9 + i * 2,
        9 + i * 4,
        2,
        i % 2 ? "#df5940" : "#f27743",
      );
    }
    r(131, 27, 6, 11, "#804834");
    r(132, 28, 4, 10, "#b67348");
    r(134, 32, 1, 1, "#ffdf88");
    for (let x of [124, 139]) {
      r(x, 27, 5, 6, "#985033");
      r(x + 1, 28, 3, 4, "#77c5ce");
    }
    for (let i = 0; i < 7; i++) r(131 - i, 38 + i, 6 + i, 1, "#f4ce90");
    for (let i = 0; i < 37; i++) {
      const x = (i * 43) % 180;
      if (x < 116 || x > 150)
        r(x, 38 + (i % 6), 2, 1, ["#fff8bd", "#81b849", "#ff9966"][i % 3]);
    }
    return node;
  }
  function sprite(type, stage = 3) {
    const { node, stamp } = paint(13, 14);
    const colors = {
      G: "#245737",
      g: "#469649",
      l: "#abe352",
      a: crops[type][4],
      h: crops[type][5],
      D: "#633f31",
    };
    const draw = (pattern, y) => {
      const x = Math.floor((13 - pattern.split("/")[0].length) / 2);
      for (const [dx, dy] of [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ])
        stamp(x + dx, y + dy, pattern, {
          G: colors.G,
          g: colors.G,
          l: colors.G,
          a: colors.D,
          h: colors.D,
        });
      stamp(x, y, pattern, colors);
    };
    if (!stage) draw("hh/aa", 10);
    if (stage === 1) draw("...ll/ll.gg/ggg../..G../..G..", 7);
    if (stage === 2)
      draw(
        "...lg..../...lg..ll/ll..g.glg/ggg.Ggg../..gGG..gl/...GGggg./....G..../....G....",
        4,
      );
    if (stage === 3) {
      draw("llg.....gll/.lgg...ggl./..ggg.ggg..", 8);
      draw(crops[type][6], 3);
    }
    return node;
  }
  function tile(n, b, locked) {
    const { node, rect: r } = paint(54, 32);
    const c = locked
      ? ["#5f9b4b", "#84b759", "#99cc63", "#b5da71"]
      : b?.water
        ? ["#58372e", "#7d4833", "#975b3b", "#b3734a"]
        : ["#854635", "#b5653f", "#cf7744", "#eba454"];
    r(3, 4, 48, 27, c[0]);
    r(1, 7, 52, 21, c[0]);
    r(3, 2, 48, 26, c[1]);
    r(2, 5, 50, 20, c[1]);
    r(4, 2, 46, 2, c[3]);
    r(4, 4, 46, 21, c[2]);
    for (let i = 0; i < 28; i++)
      r(
        5 + ((i * 17 + n) % 42),
        6 + ((i * 7 + n) % 18),
        2,
        1,
        c[i % 2 ? 3 : 1],
      );
    if (!locked)
      for (let x of [12, 27, 42]) {
        r(x - 5, 17, 10, 2, c[1]);
        r(x - 3, 16, 6, 2, c[0]);
      }
    if (b) {
      const ratio = 1 - left(b) / delay(b);
      const g = node.getContext("2d"),
        s = sprite(
          b.type,
          !left(b) ? 3 : ratio < 0.07 ? 0 : ratio < 0.45 ? 1 : 2,
        );
      for (let x of [12, 27, 42]) g.drawImage(s, x - 6, x === 27 ? 3 : 5);
    }
    return node;
  }
  function hub(box) {
    box.classList.add("bf-hub");
    const search = el("label", "b-search"),
      input = el("input");
    input.placeholder = "搜索";
    search.append(icon("find"), input);
    box.append(search);
    for (const [title, id, k] of [
      ["空间动态", "space", "feed"],
      ["蓝信农场", "garden", "sprout"],
      ["像素小家", "cottage", "cottage"],
    ]) {
      const row = btn(
        title,
        () => {
          ui.activity = id;
          ui.visiting = "";
          show();
        },
        k,
        "bf-entry",
      );
      const info = el("small", id === "space" ? "bf-news" : "bf-hint");
      row.append(el("span", "", title), info, icon("right"));
      box.append(row);
      if (id === "garden" && zoneId()) info.textContent = !recovered ? "读取中…" : needsChoice() ? "选择共享进度" : summary();
      if (id === "cottage")
        info.textContent = homeTrial
          ? "∞ 金币"
          : readHouse().coins + " 金币";
    }
    input.oninput = () =>
      box
        .querySelectorAll(".bf-entry")
        .forEach((n) => (n.hidden = !n.title.includes(input.value.trim())));
    zoneDot();
  }
  function summary() {
    const p = plot(),
      num = p.beds.filter((b) => b && !left(b)).length;
    return num ? num + " 块可收获" : p.land + " 块土地";
  }
  function dialog(label) {
    const result = modal(label, "zs-modal bf-modal");
    result.d.dataset.farmOwner = key();
    return result;
  }
  function openFriends(settings = false) {
    const { d, box } = dialog(settings ? "农场互动设置" : "好友农场"),
      field = el("input"),
      list = el("div", settings ? "zs-people bf-settings" : "bf-friends");
    field.placeholder = "搜索好友";
    field.setAttribute("aria-label", "搜索好友");
    const friends = entries().filter(
      (i) => !i.group && (settings || enabled(i.key)),
    );
    if (settings)
      friends.sort(
        (a, b) => Number(enabled(b.key)) - Number(enabled(a.key)),
      );
    if (!settings && !friends.length) {
      box.append(
        el(
          "span",
          "bf-empty",
          "还没有开启互动的好友。点农场右上角的调节图标，开启后就能来串门了。",
        ),
      );
      return;
    }
    box.append(field);
    if (settings)
      box.append(
        el(
          "small",
          "",
          "开启后可互访农场，好友可以在单聊时经营、浇水和偷菜。",
        ),
      );
    box.append(list);
    function draw() {
      list.replaceChildren();
      const query = field.value.trim().toLowerCase();
      for (const i of friends) {
        const name = data.profiles[i.key]?.alias || i.name;
        if (!(name + i.name).toLowerCase().includes(query)) continue;
        if (settings) {
          const sw = btn(name, () => {
            toggle(i.key);
            sw.setAttribute("aria-checked", String(enabled(i.key)));
          });
          sw.setAttribute("role", "switch");
          sw.setAttribute("aria-checked", String(enabled(i.key)));
          sw.replaceChildren(el("span", "", name), el("i"));
          list.append(sw);
          continue;
        }
        const visit = btn(name, () => {
          if (!enabled(i.key) || d.dataset.farmOwner !== key())
            return d.close();
          ui.visiting = i.key;
          d.close();
          show();
        });
        const beds = account().plots[i.key]?.beds || [];
        const ready = beds.filter((b) => b && !left(b) && !b.taken).length;
        visit.replaceChildren(
          el("span", "bf-name", name),
          el("small", "", ready ? ready + " 块可摘" : "去看看"),
          icon("right"),
        );
        list.append(visit);
      }
      if (!list.children.length)
        list.append(el("small", "", "没有找到好友"));
    }
    field.oninput = draw;
    draw();
  }
  function logbook() {
    const { box } = dialog("农场记录");
    box.append(el("small", "", "所有身份共享 · 最近 50 条操作"));

    box.append(
      el(
        "small",
        "",
        "每茬 10 份，最多被摘 3 份。每茬可浇一次水，缩短 10% 生长期。离线只计算生长时间。",
      ),
    );
    const last = latest.get(key());
    if (last && enabled(last.id))
      box.append(
        el(
          "small",
          "",
          "最近一轮 · " + names(last.id) + " · " + last.message,
        ),
      );
    for (const l of account().logs.slice(0, 50))
      box.append(
        el(
          "div",
          "bf-record",
          new Date(l.at).toLocaleString() + "\n" + l.line,
        ),
      );
    if (!account().logs.length)
      box.append(el("span", "", "还没有农场记录"));
  }
  function operate(d, target, op, n, t) {
    if (d.dataset.farmOwner !== key()) {
      d.close();
      return;
    }
    if (!transact(mine, target, op, n, t))
      return notice("操作未完成，请检查金币和作物状态。");
    d.close();
    show();
  }
  function shop(mode, n) {
    const p = plot(),
      { d, box } = dialog(mode);
    box.append(
      el(
        "small",
        "",
        "余额 " +
          p.coins +
          " 金币 · " +
          (mode === "播种"
            ? "优先使用库存，缺种时直接购买"
            : "单茬产量 10 份"),
      ),
    );
    if (mode === "仓库" && p.stock.some(Boolean))
      box.append(btn("全部卖出", () => sellAll(d), "", "bx-ok"));
    for (const [t, [name, m, c, value]] of crops.entries()) {
      const sell = mode === "仓库",
        amount = p.stock[t];
      if (sell && !amount) continue;
      const row = el("div", "bf-line"),
        info = el("div");
      info.append(
        el("span", "", name),
        el(
          "small",
          "",
          sell
            ? amount + " 份 · 单价 " + value
            : duration(m) + " · 售 " + value + "/份 · 种 " + p.seeds[t],
        ),
      );
      const rescue =
        mode === "播种" &&
        t === 0 &&
        p.coins < c &&
        !p.seeds.some(Boolean) &&
        !p.stock.some(Boolean) &&
        !p.beds.some(Boolean);
      const label = rescue
        ? "免费补种"
        : sell
          ? "卖出 +" + amount * value
          : mode === "播种" && p.seeds[t]
            ? "播种"
            : c + " 金币";
      const go = btn(label, () =>
        operate(
          d,
          mine,
          sell ? "出售" : mode === "播种" ? "种植" : "买种",
          n,
          t,
        ),
      );
      go.disabled =
        !rescue && !sell && p.coins < c && !(mode === "播种" && p.seeds[t]);
      row.append(sprite(t), info, go);
      box.append(row);
    }
    if (mode === "仓库" && !p.stock.some(Boolean))
      box.append(el("span", "", "收获或摘到的作物会放在这里"));
  }
  function inspect(id, n) {
    const p = plot(id),
      own = id === mine,
      b = p.beds[n];
    if (n < p.land && !b && own) return shop("播种", n);
    const { box, d } = dialog(n + 1 + " 号地");
    function choice(label, op, disabled = false) {
      const go = btn(
        label,
        () => {
          if (plot(id).beds[n] !== b || (id !== mine && !enabled(id))) {
            d.close();
            show();
            notice("这块地已有变化，请重新查看。");
            return;
          }
          operate(d, id, op, n);
        },
        "",
        "zs-primary",
      );
      go.disabled = disabled;
      box.append(go);
    }
    if (n >= p.land) {
      if (own) {
        box.append(
          el(
            "span",
            "",
            "按顺序开垦下一块地，当前余额 " + p.coins + " 金币",
          ),
        );
        choice(
          "解锁 " + (p.land + 1) + " 号地 · " + price(p.land) + " 金币",
          "开地",
          p.coins < price(p.land),
        );
      } else box.append(el("span", "", "好友尚未开垦"));
    } else if (!b) box.append(el("span", "", "好友还没有播种"));
    else {
      box.append(
        el(
          "span",
          "",
          crops[b.type][0] +
            " · " +
            (left(b)
              ? "约 " + minutes(left(b)) + " 分钟后成熟"
              : "已成熟，剩余 " + (10 - b.taken) + " 份"),
        ),
      );
      box.append(
        el("small", "", "播种于 " + new Date(b.at).toLocaleString()),
      );
      if (left(b))
        choice(
          b.water ? "已浇水" : "浇水 · 缩短 10% 生长期",
          "浇水",
          b.water,
        );
      else if (own) choice("收获", "收获");
      else
        choice(
          b.taken ? "本茬已被摘过" : "偷菜 · 摘 3 份",
          "偷菜",
          !!b.taken,
        );
    }
  }
  function batchTargets(id, op) {
    const p = plot(id);
    if (op === "出售") return p.stock.flatMap((v,i) => v ? [i] : []);
    if (op === "种植") return p.beds.slice(0, p.land).flatMap((v,i) => v ? [] : [i]);
    return p.beds.slice(0, p.land).flatMap((b, n) => {
      if (!b) return [];
      const ok =
        op === "浇水"
          ? left(b) > 0 && !b.water
          : !left(b) && (op === "收获" || !b.taken);
      return ok ? [n] : [];
    });
  }
  function runBatch(actor, id, op, expected) {
    if (id !== mine && !enabled(id)) return;
    if (!["浇水", "收获", "偷菜"].includes(op)) return;
    if (actor !== mine && !enabled(actor)) return;
    if (actor !== id && actor !== mine && id !== mine) return;
    const before = JSON.parse(JSON.stringify(account()));
    const details = [];
    let total = 0;
    for (const n of batchTargets(id, op)) {
      const b = plot(id).beds[n];
      if (expected && expected.get(n) !== b) continue;
      const amount = op === "偷菜" ? 3 : op === "收获" ? 10 - b.taken : 0;
      if (!act(actor, id, op, n)) continue;
      total += amount;
      details.push(
        n + 1 + "号地" + crops[b.type][0] + (amount ? "×" + amount : ""),
      );
    }
    if (!details.length) return;
    const line =
      (actor === id ? "" : names(id) + "的农场 · ") +
      (op === "浇水"
        ? "浇水 " + details.length + " 块地"
        : (op === "偷菜" ? "摘走" : "收获") + " " + total + " 份") +
      "（" +
      details.join("、") +
      "）";
    return recordAction(before, actor, id, line);
  }
  function tradeBatch(actor, op, t) {
    if (actor !== mine && !enabled(actor)) return false;
    const before = copyFarm(account()), p = plot(actor), coins = p.coins;
    const details = [];
    if (op === "种植" && crops[t]) {
      for (const n of batchTargets(actor, op)) {
        if (!act(actor, actor, op, n, t)) break;
        details.push(n + 1);
      }
    } else if (op === "出售") {
      for (const i of batchTargets(actor, op)) {
        const count = p.stock[i];
        if (act(actor, actor, op, -1, i)) details.push(crops[i][0] + "×" + count);
      }
    }
    if (!details.length) return false;
    const line = op === "出售"
      ? "全部卖出 +" + (p.coins - coins) + " 金币（" + details.join("、") + "）"
      : "播种" + crops[t][0] + " ×" + details.length + "，花费 " + (coins - p.coins) +
        " 金币（" + details.join("、") + "号地）";
    return recordAction(before, actor, actor, line);
  }
  function sellAll(d) {
    const p = plot(), total = p.stock.reduce((sum, n, i) => sum + n * crops[i][3], 0);
    if (!total || !confirm("卖出仓库所有作物，获得 " + total + " 金币？种子会保留。")) return;
    if (tradeBatch(mine, "出售")) {
      d?.close();
      show();
    }
  }
  function sowAll() {
    const { d, box } = dialog("一键播种");
    const p = plot(), empty = batchTargets(mine, "种植").length;
    const balance = p.coins, stock = p.seeds.slice();
    box.append(el("small", "", "从编号最小的空地开始，先用种子，缺少时自动购买。"));
    for (const [t, [name, m, cost]] of crops.entries()) {
      const rescue = !t && p.coins < cost && !p.stock.some(Boolean) &&
        !p.beds.some(Boolean) && !p.seeds.some(Boolean);
      const count = Math.min(empty, rescue ? 1 : p.seeds[t] + Math.floor(p.coins / cost));
      const price = rescue ? 0 : Math.max(0, count - p.seeds[t]) * cost;
      const row = el("div", "bf-line"), info = el("div");
      info.append(el("span", "", name + " · " + duration(m)),
        el("small", "", "库存 " + p.seeds[t] + " · " + price + " 金币"));
      const go = btn(count ? "种 " + count + " 块" : "余额不足", () => {
        if (!d.open || p !== plot() || p.coins !== balance || stock[t] !== p.seeds[t] || empty !== batchTargets(mine, "种植").length) {
          d.close();
          return notice("进度已变，请重新播种");
        }
        if (tradeBatch(mine, "种植", t)) { d.close(); show(); }
      });
      go.disabled = !count;
      row.append(sprite(t), info, go);
      box.append(row);
    }
  }
  function batch(id, op) {
    if (op === "种植") return sowAll();
    if (op === "出售") return sellAll();
    runBatch(mine, id, op);
    show();
  }
  function garden(box) {
    box.classList.add("bf-garden");
    if (!zoneId()) {
      box.append(el("div", "b-empty", "请先选择用户身份"));
      return;
    }
    if (!recovered) {
      box.append(el("div", "b-empty", "正在读取农场…"));
      return;
    }
    if (needsChoice()) {
      box.append(btn("返回动态", () => { ui.activity = "hub"; show(); }),
        btn("选择共享农场", chooseProgress, "", "b-action"));
      chooseProgress();
      return;
    }
    if (ui.visiting && !enabled(ui.visiting)) ui.visiting = "";
    const id = ui.visiting || mine,
      own = id === mine,
      p = plot(id);
    const top = el("div", "bf-top"),
      actions = el("div", "bf-actions");
    actions.append(
      btn("农场记录", logbook, "clock"),
      btn("农场互动设置", () => openFriends(true), "tune"),
    );
    top.append(
      btn(
        "返回",
        () => {
          if (ui.visiting) ui.visiting = "";
          else ui.activity = "hub";
          show();
        },
        "back",
      ),
      el("strong", "", own ? "我的农场" : names(id) + "的农场"),
      actions,
    );
    const scene = el("div", "bf-scene"),
      stats = el("div", "bf-stats");
    stats.append(
      el("b", "bf-coins", plot().coins + " 金币"),
      el("span", "", p.land + " / 12 块地"),
    );
    scene.append(landscape(), stats);
    const grid = el("div", "bf-grid"),
      tools = el("div", "bf-tools");
    const bulk = el("div", "bf-bulk");
    const commands = [
      ["浇水", "一键浇水", "farmDrop"],
      own
        ? ["收获", "一键收菜", "farmBasket"]
        : ["偷菜", "一键偷菜", "farmBasket"],
      ...(own ? [["种植", "一键播种", "sprout"], ["出售", "全部卖出", "boxFarm"]] : []),
    ].map(([op, label, k]) => {
      const action = btn(label, () => {
        if (box.isConnected) batch(id, op);
      });
      const count = el("span");
      action.replaceChildren(farmIcon(k), el("span", "", label), count);
      bulk.append(action);
      return () => {
        const n = batchTargets(id, op).length;
        action.disabled = !n;
        count.textContent = String(n);
        action.setAttribute("aria-label", label + "，" + n + (op === "出售" ? "种作物" : "块地"));
      };
    });
    function draw() {
      if (!box.isConnected || !body.classList.contains("blue-on")) return;
      const fragment = document.createDocumentFragment();
      p.beds.forEach((b, n) => {
        const locked = n >= p.land;
        const label = locked
          ? "未开垦"
          : !b
            ? own
              ? "播种"
              : "空地"
            : !left(b)
              ? own
                ? "收获"
                : b.taken
                  ? "已摘"
                  : "可摘"
              : minutes(left(b)) + "分";
        const slot = btn(
          n + 1 + "号地 " + (b ? crops[b.type][0] + " " : "") + label,
          () => inspect(id, n),
          "",
          "bf-slot",
        );
        slot.replaceChildren(
          tile(n, b, locked),
          el(
            "span",
            "",
            locked
              ? "◆ " + label
              : b
                ? crops[b.type][0] + " " + label
                : own
                  ? "＋ 播种"
                  : label,
          ),
        );
        if (b && !left(b)) slot.classList.add("bf-ready");
        fragment.append(slot);
      });
      grid.replaceChildren(fragment);
      commands.forEach((update) => update());
      const wait = p.beds.filter(Boolean).map(left).filter(Boolean);
      if (wait.length)
        ui.farmTimer = setTimeout(draw, Math.min(30000, ...wait) + 30);
    }
    const shortcut = (title, k, fn) => {
      const b = btn(title, fn);
      b.replaceChildren(farmIcon(k), el("span", "", title));
      tools.append(b);
    };
    shortcut("种子店", "sprout", () => shop("种子店"));
    shortcut("仓库", "boxFarm", () => shop("仓库"));
    shortcut("好友农场", "people", () => openFriends());
    if (!own)
      shortcut("回家", "back", () => {
        ui.visiting = "";
        show();
      });
    const deck = el("div", "bf-deck");
    deck.append(bulk, tools);
    box.append(top, scene, grid, deck);
    const last = account().logs.find(
      (l) => own || l.target === id || l.actor === id,
    );
    deck.append(
      el(
        "div",
        "bf-note",
        last?.line ||
          (own
            ? "点击空地播种，点右上角调节图标开启好友互动"
            : "好友在单聊时可自主经营，离线只计算作物生长。"),
      ),
    );
    draw();
  }
  return { hub, garden, mask, toggle, enabled, clear, ready,
    mirror: () => mirror,
    snapshotAll() {
      if (!recovered || (!snapshot(storage, storeKey) && !(mirror && snapshot(localStorage, mirror))))
        throw Error("农场存档读取失败，无法导出完整备份");
      merge(snapshot(storage, storeKey));
      if (mirror) merge(snapshot(localStorage, mirror));
      return JSON.parse(JSON.stringify(state));
    },
  };
}
