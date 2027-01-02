// Only the extension's own data is portable. Never copy a host account or its credentials.
const homeKey = "blue1.pixelHome1";
const object = (v) => v && typeof v === "object" && !Array.isArray(v);
const int = (n, max = Number.MAX_SAFE_INTEGER) => Number.isSafeInteger(n) && n >= 0 && n <= max;
function roomOK(r) {
  return object(r) && int(r.wall, 7) && int(r.floor, 7) &&
    Array.isArray(r.residents) && r.residents.every((p) => typeof p?.key === "string") &&
    Array.isArray(r.items) && r.items.every((f) => int(f?.kind, 31) &&
      Number.isFinite(f.x) && Number.isFinite(f.y));
}
function homeOK(h) {
  return roomOK(h) && int(h.coins) && Array.isArray(h.rounds) && int(h.revision ?? 0) &&
    int(h.roomId ?? 0, 4) && Object.values(h.rooms || {}).every(roomOK);
}
function put(store, key, raw) {
  if (raw == null) store.removeItem(key);
  else store.setItem(key, raw);
  if ((store.getItem(key) ?? null) !== (raw ?? null)) throw Error("写入校验失败");
}
const blank = () => ({ coins: 1000, items: [], wall: 0, floor: 0, residents: [], rounds: [] });
function load(store, key) {
  try {
    const raw = store.getItem(key);
    if (raw == null) return null;
    const value = JSON.parse(raw);
    return homeOK(value) ? value : false;
  } catch { return false; }
}
export function homeStore(storage, keyspace, notice) {
  const mirror = (id = keyspace()) => id ? homeKey + ".recovery." + id : "";
  let warned = false;
  function warn(s) {
    if (!warned) notice(s);
    warned = true;
  }
  function read() {
    const a = load(storage, homeKey), k = mirror();
    const b = k ? load(localStorage, k) : null;
    const best = b && (!a || b.revision > (a.revision ?? 0)) ? b : a;
    if (!best) {
      if (a === false || b === false) {
        warn("小家存档无法读取，已暂停写入。请从蓝信设置恢复备份。");
        return { ...blank(), damaged: true };
      }
      return blank();
    }
    // Repair the missing or older copy once, including legacy saves.
    const raw = JSON.stringify(best);
    try {
      if (best !== a) put(storage, homeKey, raw);
      if (k && (!b || (b.revision ?? 0) < (best.revision ?? 0))) put(localStorage, k, raw);
    } catch { warn("小家只有一份存档可用，请检查存储空间。"); }
    return best;
  }
  function commit(next) {
    const saved = read();
    if (saved.damaged || next.damaged || !homeOK(next)) return false;
    if ((saved.revision ?? 0) !== (next.revision ?? 0)) {
      notice("小家进度已更新，请退出小家再进入，未扣款。");
      return false;
    }
    const revision = Math.max(Date.now(), (saved.revision ?? 0) + 1);
    const raw = JSON.stringify({ ...next, revision });
    let host = false, local = false;
    try { put(storage, homeKey, raw); host = true; } catch {}
    try { if (mirror()) { put(localStorage, mirror(), raw); local = true; } } catch {}
    if (!host && !local) {
      notice("小家保存失败，未扣款，请检查存储空间。");
      return false;
    }
    if (!host || !local) warn(host ? "小家已保存，本机副本写入失败。" : "小家暂时只保存在本机。");
    next.revision = revision;
    return true;
  }
  return { read, commit, mirror };
}

const defaults = { desk: {}, pins: [], activity: {}, posts: [], spaceFlags: {}, spaceSigns: {},
  pixelShow: {}, pixelShowSpare: {}, on: true, splash: "", garden1: {}, pixelHome1: blank() };
function farmOK(a) {
  if (!object(a?.plots) || !object(a.enabled) || !Array.isArray(a.logs)) return false;
  return Object.values(a.plots).every((p) => int(p?.coins) && int(p.land, 12) && p.land >= 6 &&
    [p.seeds, p.stock].every((v) => Array.isArray(v) && v.length === 10 && v.every((x) => int(x))) &&
    Array.isArray(p.beds) && p.beds.length === 12 && p.beds.every((b) =>
      b === null || (int(b.type, 9) && int(b.at) && [0,3].includes(b.taken))));
}
function validate(file) {
  const v = file?.data;
  if (file?.format !== "QQ-Tavern/1" || !object(v) || !object(file.skin?.global) ||
      !object(file.skin.looks) || !Object.keys(defaults).every((k) => {
        const d = defaults[k];
        return Array.isArray(d) ? Array.isArray(v[k]) : object(d) ? object(v[k]) : typeof v[k] === typeof d;
      }) || !homeOK(v.pixelHome1) ||
      !Object.entries(v.garden1).every(([k,a]) => k.startsWith("p:") && farmOK(a)) ||
      !v.posts.every(object) || !Object.values(v.pixelShow).every(object) || !Object.values(v.pixelShowSpare).every(object) ||
      !["groups","hidden","stars","silent","fold","marks","unread"].every((k) =>
        v.desk[k] == null || Array.isArray(v.desk[k]))) throw Error("备份格式不匹配或内容损坏");
  return file;
}
function download(file) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([JSON.stringify(file)], {type:"application/json"}));
  a.download = "蓝信备份-" + Date.now() + ".json";
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 60000);
}
export function backupControls({el, btn, storage, houseStore, farm, ctx, uid, skin, stage, discard}) {
  const grid = el("div", "bc-grid"), file = el("input");
  const hint = el("small", "", "含所有身份的蓝信设置、装扮、QQ秀、旅行相册、空间、农场和小家。不含酒馆聊天、角色卡和密钥。请妥善保管文件。");
  file.type = "file";
  file.accept = ".json,application/json";
  file.hidden = true;
  const save = btn("导出全部备份", () => run());
  const open = btn("恢复备份", () => file.click());
  file.onchange = () => {
    const selected = file.files[0];
    file.value = "";
    if (selected) run(selected);
  };
  grid.append(save, open);
  let done = false;
  async function run(input) {
    if (save.disabled) return;
    save.disabled = open.disabled = true;
    hint.textContent = "正在处理…";
    try {
      await farm.ready;
      if (!input) {
        const appearance = await skin(), data = {};
        for (const [k, fallback] of Object.entries(defaults)) {
          if (k === "garden1") data[k] = farm.snapshotAll();
          else if (k === "pixelHome1") data[k] = houseStore.read();
          else if (k === "pixelShow" && storage.getItem("blue1.pixelShowSpare")) {
            try { data[k] = JSON.parse(storage.getItem("blue1.pixelShow")); } catch {}
            data[k] ??= JSON.parse(storage.getItem("blue1.pixelShowSpare"));
          } else data[k] = JSON.parse(storage.getItem("blue1." + k) ?? "null") ?? fallback;
        }
        if (data.pixelHome1.damaged) throw Error("小家存档损坏，无法导出完整备份");
        download(validate({ format:"QQ-Tavern/1", created: Date.now(), data, skin: appearance }));
        hint.textContent = "已请求下载，请确认文件已保存。";
        return;
      }
      const pack = validate(JSON.parse(await input.text(), (k, v) => {
        if (k === "__proto__" || k === "constructor" || k === "prototype") throw Error("无效字段");
        return v;
      }));
      if (!confirm("恢复 " + new Date(pack.created).toLocaleString() + " 的备份？含 " +
        pack.data.posts.length + " 条动态。将覆盖全部蓝信数据并刷新页面。请先导出当前备份、保存编辑，关闭其他酒馆页面。")) {
        hint.textContent = "已取消，数据未更改。";
        return;
      }
      await skin();
      const id = uid(), staged = await stage(pack.skin, id);
      const undo = [];
      function write(s, k, v) {
        const old = s.getItem(k);
        undo.push(() => put(s, k, old));
        put(s, k, JSON.stringify(v));
      }
      try {
        const v = pack.data, mirror = farm.mirror();
        v.pixelHome1.revision = Math.max(Date.now(), (houseStore.read().revision ?? 0) + 1);
        for (const k of Object.keys(defaults)) write(storage, "blue1." + k, v[k]);
        write(storage, "blue1.localFallback", staged ? null : pack.skin);
        write(localStorage, houseStore.mirror(id), v.pixelHome1);
        if (mirror) write(localStorage, mirror.replace(/\.recovery\.profile:.+$/, ".recovery.profile:" + id), v.garden1);
        write(storage, "blue1.localLooks", id);
        ctx().saveSettingsDebounced?.();
      } catch (error) {
        let failed = false;
        for (const revert of undo.reverse()) try { revert(); } catch { failed = true; }
        if (staged) await discard(id).catch(() => {});
        throw Error(failed ? "回滚不完整，请保留备份并检查空间" : "写入失败，已撤销更改，请检查空间");
      }
      done = true;
      hint.textContent = "备份已写入，正在等待酒馆保存，即将刷新…";
      setTimeout(() => location.reload(), 3500);
    } catch (e) {
      hint.textContent = "未完成 · " + e.message;
    } finally {
      save.disabled = open.disabled = done;
    }
  }
  return [grid, file, hint];
}
