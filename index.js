(() => {
  "use strict";
  const $ = (s) => document.querySelector(s),
    ctx = () => window.SillyTavern?.getContext?.();
  const shapes = {
    list: "M21 11a9 8 0 0 1-9 8H5l-3 2 1.5-6A8 8 0 1 1 21 11Z M8 10h8 M8 14h5",
    people:
      "M15 20v-2a6 5 0 0 0-12 0v2 M13 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0 M16 4q6 3 0 7 M17 14q5 1 4 6",
    feed: "M12 2l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1Z",
    back: "m15 4-8 8 8 8",
    exit: "M10 4H4v16h6 M9 12h12 M16 7l5 5-5 5",
    find: "M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0 M15 15l6 6",
    more: "M5 12h.1m6.9 0h.1m6.9 0h.1",
    smile:
      "M22 12A10 10 0 1 1 2 12a10 10 0 1 1 20 0 M8 14q4 6 8 0 M9 9v1m6-1v1",
    add: "M5 12h14M12 5v14",
    close: "M6 6l12 12M6 18 18 6",
  };
  function el(t, c = "", v = "") {
    const n = document.createElement(t);
    n.className = c;
    n.textContent = v;
    return n;
  }
  function icon(k) {
    let n = el("span", "b-icon");
    n.innerHTML =
      '<svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="' +
      (k === "more" ? 4 : 1.8) +
      '" stroke-linecap="round" stroke-linejoin="round"><path d="' +
      shapes[k] +
      '"/></svg>';
    return n;
  }
  function btn(label, fn, k, c = "") {
    let n = el("button", c, k ? "" : label);
    n.type = "button";
    n.title = label;
    n.setAttribute("aria-label", label);
    if (k) n.append(icon(k));
    n.onclick = fn;
    return n;
  }
  function boot() {
    const C = ctx();
    if (!C || !Array.isArray(C.characters) || !$("#sheld") || !$("#send_form"))
      return false;
    if ($("#blue-home")) return true;
    const storage = C.accountStorage || localStorage;
    function read(k, d) {
      try {
        return JSON.parse(storage.getItem("blue1." + k) ?? "null") ?? d;
      } catch {
        return d;
      }
    }
    function save(k, v) {
      try {
        storage.setItem("blue1." + k, JSON.stringify(v));
      } catch {
        window.toastr?.warning("本次设置无法保存");
      }
    }
    const home = el("aside", "blue"),
      bar = el("header", "blue"),
      tray = el("section", "blue"),
      launch = btn("蓝信", () => enable(true), "list", "blue");
    home.id = "blue-home";
    bar.id = "blue-bar";
    tray.id = "blue-tray";
    launch.id = "blue-launch";
    document.body.append(home, launch);
    $("#sheld").prepend(bar);
    $("#send_form").before(tray);
    const wide = matchMedia("(min-width: 900px)"),
      body = document.body;
    function resize() {
      const v = window.visualViewport;
      body.style.setProperty(
        "--blue-height",
        (v && v.scale === 1 ? v.height : innerHeight) + "px",
      );
    }
    resize();
    window.visualViewport?.addEventListener("resize", resize);
    window.addEventListener("resize", resize);
    let recent = read("activity", {}),
      posts = read("posts", []),
      pins = read("pins", []),
      tab = 0,
      query = "",
      filter = 0,
      busy = false,
      view = null;
    const previews = new Map();
    const isGroup = (c) => c.groupId != null && c.groupId !== "";
    function current() {
      const c = ctx();
      return isGroup(c)
        ? "g:" + c.groupId
        : c.characters[c.characterId]
          ? "c:" + c.characters[c.characterId].avatar
          : "";
    }
    function entries() {
      let c = ctx();
      return [
        ...c.characters
          .map(
            (a, id) =>
              a && { id, key: "c:" + a.avatar, name: a.name || "未命名", a },
          )
          .filter(Boolean),
        ...(c.groups || []).map((a) => ({
          id: a.id,
          key: "g:" + a.id,
          name: a.name || "群聊",
          group: true,
          a,
        })),
      ];
    }
    const active = () => {
      const key = current();
      return entries().find((i) => i.key === key);
    };
    function avatar(i) {
      let n = el("span", "b-face", i.group ? "" : Array.from(i.name)[0]);
      n.style.background = [
        "#528afb",
        "#25bdb5",
        "#8781ee",
        "#fa957c",
        "#d781b1",
      ][i.name.charCodeAt(0) % 5];
      if (i.group) n.append(icon("people"));
      const groupPhoto =
        i.group &&
        /^(data:image\/|blob:|\/[^/]|User Avatars\/|img\/)/i.test(
          i.a.avatar_url || "",
        )
          ? i.a.avatar_url
          : null;
      const file = i.group ? i.a.members?.[0] : i.a?.avatar;
      if (groupPhoto || (file && file !== "none")) {
        let img = el("img");
        img.alt = "";
        img.loading = "lazy";
        img.onerror = () => {
          if (file && file !== "none" && !img.dataset.retry) {
            img.dataset.retry = "1";
            img.src = "/characters/" + encodeURIComponent(file);
          } else img.remove();
        };
        img.src = groupPhoto || ctx().getThumbnailUrl("avatar", file);
        n.append(img);
      }
      return n;
    }
    const time = (t) => {
      if (!t) return "";
      let d = new Date(t);
      return d.toDateString() === new Date().toDateString()
        ? d.toTimeString().slice(0, 5)
        : d.getMonth() + 1 + "/" + d.getDate();
    };
    function millis(raw) {
      if (!raw) return 0;
      let n = Number(raw);
      if (!Number.isFinite(n)) n = Date.parse(raw);
      if (!Number.isFinite(n)) return 0;
      return n > 1e9 && n < 1e11 ? n * 1000 : n;
    }
    const chatRoot = $("#chat");
    const watching = new Set();
    let scheduled = false;
    function decorate(m) {
      if (!chatRoot.contains(m) || m.getAttribute("is_system") === "true")
        return;
      const box = m.querySelector(":scope > .mes_block"),
        text = box?.querySelector(":scope > .mes_text");
      if (!text) return;
      const avatar = m.querySelector(":scope > .mesAvatarWrapper > .avatar");
      if (avatar) {
        avatar.setAttribute("role", "button");
        avatar.tabIndex = 0;
        avatar.setAttribute("aria-label", "消息操作与思维链");
        avatar.setAttribute(
          "aria-expanded",
          String(m.classList.contains("blue-tools")),
        );
      }
      const id = m.getAttribute("mesid"),
        data = id && ctx().chat?.[Number(id)];
      const raw =
        box.querySelector(".ch_name .timestamp")?.textContent?.trim() || "";
      let dt = millis(data?.send_date) || millis(raw);
      const h = raw.match(/(\d{1,2}):(\d{2})/);
      const clock = dt
        ? new Date(dt).toTimeString().slice(0, 5)
        : h
          ? h[0]
          : "";
      const timer = m
        .querySelector(".mesAvatarWrapper .mes_timer")
        ?.textContent?.trim();
      const tokens =
        m
          .querySelector(".mesAvatarWrapper .tokenCounterDisplay")
          ?.textContent?.trim() ||
        (data?.extra?.token_count ? data.extra.token_count + "t" : "");
      const label = [clock, timer, tokens].filter(Boolean).join("  ·  ");
      if (label) text.dataset.blueMeta = label;
      else delete text.dataset.blueMeta;
      if (
        ctx().groupId != null &&
        ctx().groupId !== "" &&
        m.getAttribute("is_user") !== "true"
      )
        text.dataset.blueName =
          box.querySelector(".ch_name .name_text")?.textContent || "";
      else delete text.dataset.blueName;
    }
    function queue(m) {
      if (!m) return;
      watching.add(m);
      if (scheduled) return;
      scheduled = true;
      requestAnimationFrame(() => {
        scheduled = false;
        if (body.classList.contains("blue-on")) watching.forEach(decorate);
        watching.clear();
      });
    }
    const observer = new MutationObserver((records) => {
      for (const r of records) {
        const t = r.target.nodeType === 1 ? r.target : r.target.parentElement;
        if (!t) continue;
        if (t.closest(".mes_text,.mes_reasoning")) continue;
        const row = t.closest(".mes");
        if (row) queue(row);
        else
          for (const node of r.addedNodes)
            if (node.nodeType === 1) {
              if (node.matches(".mes")) queue(node);
              else node.querySelectorAll(".mes").forEach(queue);
            }
      }
    });
    function toggleTools(e) {
      if (
        !body.classList.contains("blue-on") ||
        (e.type === "keydown" && !["Enter", " "].includes(e.key))
      )
        return;
      const a = e.target.closest(".mesAvatarWrapper > .avatar"),
        m = a?.closest('.mes:not([is_system="true"])');
      if (!m || !chatRoot.contains(m)) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      const open = m.classList.toggle("blue-tools");
      a.setAttribute("aria-expanded", String(open));
    }
    chatRoot.addEventListener("click", toggleTools, true);
    chatRoot.addEventListener("keydown", toggleTools, true);
    function enable(on) {
      if (on) {
        observer.observe(chatRoot, {
          subtree: true,
          childList: true,
          characterData: true,
          attributes: true,
          attributeFilter: ["mesid", "is_user", "is_system"],
        });
        chatRoot.querySelectorAll(".mes").forEach(queue);
      } else {
        observer.disconnect();
        chatRoot
          .querySelectorAll(".blue-tools")
          .forEach((m) => m.classList.remove("blue-tools"));
        chatRoot
          .querySelectorAll(".mesAvatarWrapper > .avatar[aria-expanded]")
          .forEach((a) => {
            for (const key of [
              "aria-expanded",
              "role",
              "tabindex",
              "aria-label",
            ])
              a.removeAttribute(key);
          });
      }
      body.classList.toggle("blue-on", on);
      save("on", on);
      launch.hidden = on;
      tray.hidden = true;
      body.classList.remove("blue-chat");
      if (on) {
        tab = 0;
        query = "";
        filter = 0;
        show();
        sync();
      }
    }
    function refresh() {
      const i = active();
      bar.replaceChildren(
        btn(
          "返回消息",
          () => {
            body.classList.remove("blue-chat");
            tray.hidden = true;
            tab = 0;
            query = "";
            show();
          },
          "back",
        ),
        btn(i?.name || "选择一个会话", () => i && profile(i), "", "b-title"),
        btn("表情和贴图", stickers, "smile"),
        btn("会话选项", () => menu(i), "more"),
      );
    }
    function head(title, back) {
      let h = el("div", "b-head");
      h.append(
        back
          ? btn("返回", () => show(), "back")
          : el("span", "b-me", Array.from(ctx().name1 || "我")[0]),
        el("strong", "", title),
        btn("返回原酒馆", () => enable(false), "exit"),
      );
      return h;
    }
    function show() {
      view = null;
      const box = el("div", "b-scroll"),
        nav = el("nav");
      home.replaceChildren(head(["消息", "联系人", "动态"][tab]), box, nav);
      ["list", "people", "feed"].forEach((k, j) => {
        let name = ["消息", "联系人", "动态"][j],
          b = btn(
            name,
            () => {
              tab = j;
              query = "";
              filter = 0;
              show();
            },
            k,
            j === tab ? "chosen" : "",
          );
        b.append(el("span", "", name));
        nav.append(b);
      });
      if (tab === 2) {
        feed(box);
        return;
      }
      let search = el("label", "b-search"),
        input = el("input");
      input.type = "search";
      input.placeholder = "搜索角色或群聊";
      input.value = query;
      search.append(icon("find"), input);
      box.append(search);
      if (tab === 1) {
        let f = el("div", "b-filters");
        ["全部", "好友", "群聊"].forEach((x, j) =>
          f.append(
            btn(
              x,
              () => {
                filter = j;
                show();
              },
              "",
              filter === j ? "chosen" : "",
            ),
          ),
        );
        box.append(f);
      }
      view = el("div");
      box.append(view);
      input.oninput = () => {
        query = input.value;
        rows();
      };
      rows();
    }
    function rows() {
      if (!view) return;
      let items = entries().filter(
        (i) =>
          (!filter || Boolean(i.group) === (filter === 2)) &&
          i.name.toLowerCase().includes(query.trim().toLowerCase()),
      );
      const stamp = (i) =>
        Math.max(Number(recent[i.key]) || 0, millis(i.a.date_last_chat));
      const selected = current();
      const rank = (i) => Number(tab === 0 && pins.includes(i.key));
      items.sort(
        (a, b) =>
          rank(b) - rank(a) ||
          stamp(b) - stamp(a) ||
          a.name.localeCompare(b.name, "zh"),
      );
      view.replaceChildren();
      if (!items.length)
        view.append(
          el("p", "b-empty", query ? "没有找到匹配的会话" : "这里还没有联系人"),
        );
      let j = 0;
      function batch() {
        const end = Math.min(j + 60, items.length);
        for (; j < end; j++) {
          let i = items[j],
            row = el(
              "div",
              "b-row" +
                (i.key === selected ? " now" : "") +
                (pins.includes(i.key) ? " pinned" : ""),
            ),
            a = btn("查看" + i.name + "资料", () => profile(i), "", "b-photo");
          a.replaceChildren(avatar(i));
          let b = btn(i.name, () => (tab ? profile(i) : open(i)), "", "b-info"),
            top = el("div");
          top.append(
            el("strong", "", i.name),
            el(
              "small",
              "",
              time(stamp(i)) || (tab ? (i.group ? "群聊" : "好友") : ""),
            ),
          );
          const tags = i.a.tags || i.a.data?.tags;
          const desc = i.group
            ? (i.a.members?.length || 0) + " 位群成员"
            : (Array.isArray(tags) ? tags.slice(0, 3).join(" · ") : "") ||
              "好友";
          b.replaceChildren(
            top,
            el("span", "", (!tab && previews.get(i.key)) || desc),
          );
          row.append(a, b);
          view.append(row);
        }
        if (j < items.length) {
          let more = btn(
            "显示更多",
            () => {
              more.remove();
              batch();
            },
            "",
            "b-action",
          );
          view.append(more);
        }
      }
      batch();
    }
    async function open(i) {
      if (busy) return;
      busy = true;
      try {
        if (current() !== i.key) {
          if (i.group) {
            const groups = await import("/scripts/group-chats.js");
            await groups.openGroupById(i.id);
          } else {
            let id = ctx().characters.findIndex(
              (a) => a?.avatar === i.a.avatar,
            );
            if (id < 0) throw Error();
            await ctx().selectCharacterById(id, { switchMenu: false });
          }
        }
        if (current() !== i.key) throw Error();

        body.classList.add("blue-chat");
        tray.hidden = true;
        tab = 0;
        filter = 0;
        query = "";
        show();
        sync();
        if (!wide.matches) $("#send_textarea")?.blur();
        requestAnimationFrame(() => {
          let n = $("#chat");
          n.scrollTop = n.scrollHeight;
        });
      } catch {
        window.toastr?.warning("暂时无法切换，请等生成或保存结束后重试");
      } finally {
        busy = false;
      }
    }
    async function profile(i) {
      view = null;
      body.classList.remove("blue-chat");
      tray.hidden = true;
      const box = el("div", "b-scroll b-profile"),
        intro = el("section"),
        desc = el("div", "b-bio");
      home.replaceChildren(head(i.group ? "群资料" : "个人资料", true), box);
      intro.append(avatar(i), el("h2", "", i.name));
      box.append(
        intro,
        btn("发消息", () => open(i), "", "b-action"),
        btn(
          pins.includes(i.key) ? "取消置顶" : "置顶会话",
          () => {
            pins = pins.includes(i.key)
              ? pins.filter((x) => x !== i.key)
              : [...pins, i.key];
            save("pins", pins);
            profile(i);
          },
          "",
          "b-action alt",
        ),
        desc,
      );
      if (i.group) {
        desc.textContent =
          "群成员\n" +
          (i.a.members || [])
            .map(
              (a) => ctx().characters.find((x) => x?.avatar === a)?.name || a,
            )
            .join("、");
        return;
      }
      try {
        await ctx().unshallowCharacter?.(i.id);
      } catch {}
      const a = ctx().characters.find((a) => a?.avatar === i.a.avatar) || i.a;
      desc.textContent =
        [
          a.data?.creator_notes,
          a.description || a.data?.description,
          a.personality || a.data?.personality,
        ]
          .filter(Boolean)
          .join("\n\n") || "暂无个人简介";
    }
    function feed(box) {
      const form = el("div", "b-compose"),
        input = el("textarea");
      input.placeholder = "分享今天的心情…";
      input.maxLength = 1000;
      form.append(
        input,
        btn(
          "发布",
          () => {
            if (input.value.trim()) {
              posts.unshift({
                name: ctx().name1 || "我",
                text: input.value.trim(),
                at: Date.now(),
              });
              save("posts", posts);
              show();
            }
          },
          "",
          "b-action",
        ),
      );
      box.append(form, el("p", "b-empty", "仅自己可见 · 不发送给 AI"));
      posts.forEach((p, j) => {
        let n = el("article");
        n.append(
          avatar(p),
          el("strong", "", p.name),
          el("small", "", time(p.at)),
          el("p", "", p.text),
          btn(p.like ? "♥ 已赞" : "♡ 赞", () => {
            p.like = !p.like;
            save("posts", posts);
            show();
          }),
          btn("删除", () => {
            if (confirm("删除这条动态？")) {
              posts.splice(j, 1);
              save("posts", posts);
              show();
            }
          }),
        );
        box.append(n);
      });
    }
    function panel(k) {
      if (!tray.hidden && tray.dataset.type === k) {
        tray.hidden = true;
        return false;
      }
      tray.hidden = false;
      tray.dataset.type = k;
      tray.replaceChildren(btn("关闭", () => (tray.hidden = true), "close"));
      return true;
    }
    function menu(i) {
      if (!panel("menu")) return;
      if (i) tray.append(btn("查看资料", () => profile(i)));
      tray.append(btn("返回原酒馆", () => enable(false)));
    }
    function stickers() {
      if (!panel("faces")) return;
      function insert(s) {
        let t = $("#send_textarea");
        t.setRangeText(s, t.selectionStart, t.selectionEnd, "end");
        t.dispatchEvent(new Event("input", { bubbles: true }));
        t.focus();
      }
      for (let x of [
        "😽",
        "🥺",
        "😾",
        "😋",
        "🥰",
        "😭",
        "😳",
        "🤔",
        "😼",
        "😿",
        "🫶",
        "🌹",
        "(｡•́︿•̀｡)",
        "(˘³˘)♡",
        "ฅ^•ﻌ•^ฅ",
        "٩(ˊᗜˋ*)و",
      ])
        tray.append(btn(x, () => insert(x)));
      const file = $("#file_form_input");
      if (file) tray.append(btn("从相册选图", () => file.click()));
    }
    function sync() {
      if (!body.classList.contains("blue-on")) return;
      let c = ctx(),
        k = current(),
        m = c.chat?.at(-1);
      queue(
        chatRoot.querySelector(".mes.last_mes") ||
          chatRoot.querySelector(".mes:last-child"),
      );
      if (k)
        previews.set(
          k,
          m?.mes
            ? String(m.mes)
                .slice(0, 200)
                .replace(/<[^>]*>/g, "")
                .replace(/\s+/g, " ")
                .trim()
            : "",
        );
      refresh();
      rows();
    }
    tray.hidden = true;
    enable(read("on", true));
    const setting = btn(
      "蓝信 · 打开 QQ 风格",
      () => enable(true),
      "",
      "menu_button",
    );
    $("#extensions_settings")?.append(setting);
    for (const name of [
      "CHAT_CHANGED",
      "MESSAGE_RECEIVED",
      "MESSAGE_SENT",
      "MESSAGE_EDITED",
      "MESSAGE_DELETED",
      "CHARACTER_DELETED",
      "GROUP_CHAT_DELETED",
      "APP_READY",
    ]) {
      const ev = C.eventTypes?.[name];
      if (ev)
        C.eventSource.on(ev, () => {
          if (
            ["MESSAGE_SENT", "MESSAGE_RECEIVED"].includes(name) &&
            current()
          ) {
            recent[current()] = Date.now();
            save("activity", recent);
          }
          sync();
        });
    }
    sync();
    return true;
  }
  if (!boot()) {
    let tries = 0;
    const t = setInterval(() => {
      if (boot() || ++tries > 120) clearInterval(t);
    }, 500);
  }
})();
