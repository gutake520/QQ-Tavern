// Each family of pieces shares the same footprint and price across palettes.
const themes = [
  [
    "奶油原木",
    "#734a40",
    "#ac7050",
    "#e5a66d",
    "#ffda98",
    "#ffefcd",
    "#ef9970",
    "#bb6652",
    "#91b68b",
    "#f8d8a0",
  ],
  [
    "草莓牛奶",
    "#7e465d",
    "#c66e82",
    "#f4a5ac",
    "#ffced0",
    "#fff2e6",
    "#f4839d",
    "#cb5678",
    "#b2c599",
    "#ffe0da",
  ],
  [
    "黑白现代",
    "#34354a",
    "#56596b",
    "#9198a8",
    "#c3c9d3",
    "#f3f2ef",
    "#737b94",
    "#43475c",
    "#8bbeb6",
    "#d8d9df",
  ],
];
const goods = [
  ["软绵床", 160, 3, 4, "睡觉"],
  ["双人沙发", 140, 3, 2, "坐坐"],
  ["小方桌", 80, 2, 2, "喝茶"],
  ["蘑菇灯", 50, 1, 1, "开灯"],
  ["小绿植", 40, 1, 1, "浇花"],
  ["小书架", 110, 2, 1, "看书"],
  ["电视柜", 150, 3, 1, "看电视"],
  ["软垫凳", 60, 1, 1, "坐坐"],
  ["格纹毯", 70, 4, 3, "坐坐"],
  ["五斗柜", 90, 2, 1, "整理"],
  ["小熊玩偶", 65, 1, 1, "抱抱"],
  ["盆栽花树", 100, 1, 1, "赏花"],
];
const W = 360,
  H = 296;
const xy = (x, y, z = 0) => [
  Math.round(180 + (x - y) * 16),
  Math.round(108 + (x + y) * 8 - z),
];
const cell = (x, y) => [
  (y - 108) / 16 + (x - 180) / 32,
  (y - 108) / 16 - (x - 180) / 32,
];
function size(f) {
  const [, , w, h] = goods[f.kind];
  return f.turn % 2 ? [h, w] : [w, h];
}
function contains(f, x, y) {
  const [w, h] = size(f);
  return x >= f.x && x < f.x + w && y >= f.y && y < f.y + h;
}
function fits(f, items) {
  const [w, h] = size(f);
  // Leave at least one standing tile for a future arrival.
  if (
    f.kind !== 8 &&
    items.reduce((area, o) => {
      if (!o.placed || o.id === f.id || o.kind === 8) return area;
      const [a, b] = size(o);
      return area + a * b;
    }, w * h) >= 100
  )
    return false;
  return (
    f.x >= 0 &&
    f.y >= 0 &&
    f.x + w <= 10 &&
    f.y + h <= 10 &&
    !items.some((o) => {
      if (!o.placed || o.id === f.id || (o.kind === 8) !== (f.kind === 8))
        return false;
      const [a, b] = size(o);
      return o.x < f.x + w && o.y < f.y + h && o.x + a > f.x && o.y + b > f.y;
    })
  );
}
function surface(w = W, h = H) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return c;
}
function brushes(g) {
  const rect = (c, x, y, w = 1, h = 1) => {
    g.fillStyle = c;
    g.fillRect(Math.round(x), Math.round(y), w, h);
  };
  function line(c, [x, y], [u, v], w = 1) {
    const n = Math.max(1, Math.abs(u - x), Math.abs(v - y));
    for (let i = 0; i <= n; i++)
      rect(c, x + ((u - x) * i) / n, y + ((v - y) * i) / n, w, w);
  }
  function quad(c, ...pts) {
    const ys = pts.map((p) => p[1]);
    for (let y = Math.min(...ys); y < Math.max(...ys); y++) {
      const xs = [];
      pts.forEach(([x, a], i) => {
        const [u, b] = pts[(i + 1) % pts.length];
        if (y >= Math.min(a, b) && y < Math.max(a, b))
          xs.push(Math.round(x + ((y + 0.5 - a) * (u - x)) / (b - a)));
      });
      if (xs.length)
        rect(c, Math.min(...xs), y, Math.max(...xs) - Math.min(...xs));
    }
  }
  function tile(c, x, y, w, h, z = 0) {
    quad(c, xy(x, y, z), xy(x + w, y, z), xy(x + w, y + h, z), xy(x, y + h, z));
  }
  function stamp(x, y, rows, colors) {
    rows.forEach((s, j) =>
      [...s].forEach((k, i) => {
        if (colors[k]) rect(colors[k], x + i, y + j);
      }),
    );
  }
  return { rect, line, quad, tile, stamp };
}
function room(base, wall, floor) {
  const g = base.getContext("2d"),
    { rect, line, quad, tile, stamp } = brushes(g);
  const [, ink, d, m, l, cream, pink, rose, leaf, plaster] = themes[wall];
  for (let i = 0; i < 15; i++)
    rect(
      ["#8fcfd9", "#a5dce1", "#b9e5e5", "#cdeae4", "#dfefe2"][
        Math.min(4, i >> 1)
      ],
      0,
      i * 20,
      W,
      20,
    );
  for (const [x, y] of [
    [-8, 28],
    [270, 19],
    [47, 12],
    [315, 66],
  ]) {
    rect("#fffdf1", x, y + 8, 56, 4);
    rect("#fffdf1", x + 8, y + 4, 34, 5);
    rect("#fffdf1", x + 16, y, 16, 5);
    rect("#e6faf7", x + 4, y + 12, 59, 2);
  }
  for (let y = 154; y < H; y++)
    rect(y < 183 ? "#afd68c" : y < 229 ? "#a4d185" : "#93c27d", 0, y, W);
  for (let i = 0; i < 250; i++) {
    const x = (i * 83) % 359,
      y = 156 + ((i * i * 13) % 139);
    rect(i % 2 ? "#d4e796" : "#77b073", x, y, 3);
    if (i % 6 === 0)
      stamp(x, y - 5, [".f.", "fyf", ".f.", "dg."], {
        f: i % 4 ? cream : "#ffaca2",
        y: "#ffbd52",
        d: "#649451",
        g: "#79ac51",
      });
  }
  tile("#67956a", -0.2, -0.2, 10.4, 10.4, -14);
  for (const flip of [false, true]) {
    const P = (t, z) => (flip ? xy(t, 0, z) : xy(0, t, z));
    const band = (color, a, b, z, k) =>
      quad(color, P(a, z), P(b, z), P(b, z + k), P(a, z + k));
    band(ink, 0, 10, -1, 92);
    band(flip ? plaster : cream, 0.07, 9.9, 0, 89);
    for (let i = 0; i < 20; i++) {
      band(flip ? l : plaster, i / 2 + 0.12, i / 2 + 0.21, 19, 65);
      band(i % 2 ? m : l, i / 2, i / 2 + 0.49, 0, 18);
    }
    for (const [z, c, h] of [
      [0, d, 4],
      [16, d, 4],
      [19, l, 2],
      [83, d, 5],
      [87, l, 2],
    ])
      band(c, 0, 10, z, h);
    band(ink, 9.68, 10.12, -1, 92);
    band(m, 9.76, 10, 0, 89);
    band(m, 0, 0.19, 0, 87);
    band(ink, 10, 10.1, -11, 12);
    if (!flip) {
      band(ink, 2.1, 7.5, 28, 48);
      band(l, 2.25, 7.35, 29, 45);
      band("#77c4e9", 2.43, 7.17, 32, 40);
      band("#b4e3eb", 2.43, 7.17, 32, 23);
      for (let i = 0; i < 19; i++)
        band(
          i % 3 ? "#80b77d" : "#9ed081",
          2.45 + i / 4,
          2.7 + i / 4,
          32,
          5 + ((i * 7) % 11),
        );
      for (const t of [2.4, 4.74, 7.02]) band(cream, t, t + 0.15, 31, 42);
      band(cream, 2.4, 7.1, 52, 2);
      band(d, 1.8, 7.8, 26, 3);
      band(l, 1.8, 7.8, 29, 3);
      for (const side of [2, 7.6]) {
        const dir = side === 2 ? 1 : -1;
        for (const [offset, col] of [
          [0, rose],
          [0.08, pink],
          [0.24, cream],
          [0.32, pink],
        ]) {
          for (const [bottom, top, a, b] of [
            [31, 48, 0.86, 0.48],
            [48, 77, 0.48, 1.25],
          ]) {
            quad(
              col,
              P(side + dir * offset, bottom),
              P(side + dir * a, bottom),
              P(side + dir * b, top),
              P(side + dir * offset, top),
            );
          }
        }
        band(
          d,
          Math.min(side, side + dir * 0.56),
          Math.max(side, side + dir * 0.56),
          47,
          3,
        );
      }
      band(ink, 1.65, 7.95, 77, 2);
    } else {
      band(d, 1.3, 4.3, 37, 31);
      band(cream, 1.45, 4.15, 39, 27);
      band("#89c3cc", 1.66, 3.94, 42, 21);
      band("#698f7e", 1.66, 3.94, 42, 7);
      band("#ffdf80", 2.1, 2.55, 54, 6);
      band(d, 5.3, 9, 40, 3);
      band(l, 5.3, 9, 43, 2);
      for (let i = 0; i < 6; i++)
        band(
          [pink, leaf, cream, d][i % 4],
          5.55 + i * 0.26,
          5.78 + i * 0.26,
          45,
          10 + ((i * 4) % 7),
        );
      const [x, y] = P(8, 45);
      stamp(
        x - 5,
        y - 15,
        [
          "..g...ggg..",
          "..gg.ggg...",
          "gg.ggg...gg",
          ".ggggg.ggg.",
          "...ggggg...",
          "....gg.....",
          "..wwwwww...",
          "..rrrrrr...",
          "...rrrr....",
          "...rrrr....",
        ],
        { g: "#548668", r: rose, w: cream },
      );
      for (let i = 0; i < 8; i++) {
        const pt = (t) => P(t, 81 - Math.round(5 * Math.sin(t * 0.85) ** 2));
        const t = 1 + i * 1.1;
        line(ink, pt(t - 1), pt(t));
        const [x, y] = pt(t);
        rect("#fff7bc", x - 1, y + 1, 3, 4);
        rect("#ffce6a", x, y + 5);
      }
    }
    const a = flip ? [0, 10] : [10, 0],
      b = [10, 10];
    quad(ink, xy(...a), xy(...b), xy(...b, -12), xy(...a, -12));
    quad(d, xy(...a, -2), xy(...b, -2), xy(...b, -9), xy(...a, -9));
    line(l, xy(...a, -2), xy(...b, -2), 2);
  }
  const [, , fd, fm, fl, fc] = themes[floor];
  tile(fd, 0, 0, 10, 10);
  for (let i = 0; i < 10; i++)
    for (let j = 0; j < 10; j++) {
      tile(
        floor === 2
          ? (i + j) % 2
            ? fc
            : fm
          : [fl, fl, fm, fl, fc][(i * 11 + j * 7) % 5],
        i,
        j,
        1,
        1,
      );
      line(fm, xy(i, j), xy(i + 1, j));
      if ((i + j) % 3 === 0) line(fm, xy(i, j), xy(i, j + 1));
      if (floor !== 2)
        line(
          (i + j) % 2 ? fc : fl,
          xy(i + 0.34, j + 0.2),
          xy(i + 0.34, j + 0.56),
        );
    }
}
// Furniture is drawn in local coordinates. Turning a piece rotates its parts too.
function piece(g, f, lit = false) {
  const { line, quad, rect, stamp } = brushes(g),
    [, k, d, m, l, w, a, r, j] = themes[f.theme];
  const [, , W0, H0] = goods[f.kind];
  const P = (u, v, z = 0) => {
    const [x, y] = [
      [u, v],
      [H0 - v, u],
      [W0 - u, H0 - v],
      [v, W0 - u],
    ][f.turn];
    return xy(f.x + x, f.y + y, z);
  };
  function box(x, y, width, height, z, h, top = l, left = m, right = d) {
    const corners = [
      [x, y],
      [x + width, y],
      [x + width, y + height],
      [x, y + height],
    ];
    const lo = corners.map((p) => P(...p, z)),
      hi = corners.map((p) => P(...p, z + h));
    for (let i = 0; i < 4; i++) {
      const n = (i + 1) % 4;
      if (lo[n][0] >= lo[i][0]) continue;
      quad(lo[n][1] < lo[i][1] ? left : right, lo[i], lo[n], hi[n], hi[i]);
      line(k, lo[i], lo[n]);
      line(k, lo[i], hi[i]);
      line(k, lo[n], hi[n]);
    }
    quad(top, ...hi);
    hi.forEach((p, i) => line(k, p, hi[(i + 1) % 4]));
  }
  const wood = (...args) => box(...args, l, m, d);
  const soft = (...args) => box(...args, a, r, r);
  const linen = (...args) => box(...args, w, l, m);
  const [cx, cy] = P(W0 / 2, H0 / 2);
  const plant = (x, y, big) => {
    const sz = big ? 2 : 1;
    g.save();
    g.translate(x, y);
    g.scale(sz, sz);
    stamp(
      -9,
      -26,
      [
        "......ggg.........",
        ".....ghhhg...gg...",
        "....gghhgg..ghhg..",
        "..gg.ggggg.ghhhg..",
        ".ghhg..gg.ghhhgg..",
        ".ghhhgg.g.ggugg...",
        "..ggghg.g.g.......",
        "....gggggg...gggg.",
        "gggg...gg...ghhhg.",
        "ghhhgg..gg.ghhhg..",
        ".ggghgg.ggggggg...",
        "...gggg.ggg.......",
        ".......gg.........",
        "...kkkkkkkkkk.....",
        "...kwwwwwwwdk.....",
        "...kwwwwwwwdk.....",
        "...kkkkkkkkkk.....",
        "....kaaaaaak......",
        "....kawaaark......",
        "....kawaaark......",
        "....kaaaaark......",
        "....krrrrrrk......",
        ".....kkkkkk.......",
      ],
      { g: "#387660", h: "#87bf73", u: "#a8d989", k, w, a, r, d },
    );
    if (big)
      for (const [u, v] of [
        [-5, -22],
        [4, -19],
        [0, -24],
      ])
        stamp(u, v, [".a.", "awa", ".a."], { a: "#ff9d9d", w });
    g.restore();
  };
  const ops = [];
  const part = (fn, x, y, ...args) =>
    ops.push([P(x + args[0] / 2, y + args[1] / 2)[1], () => fn(x, y, ...args)]);
  switch (f.kind) {
    case 0:
      wood(0.1, 0.12, 2.8, 3.8, 1, 8);
      linen(0.14, 0.2, 2.72, 3.6, 9, 6);
      soft(0.15, 1.52, 2.7, 2.28, 15, 3);
      linen(0.15, 1.52, 2.7, 0.36, 18, 1);
      for (let i = 0; i < 3; i++)
        for (let t = 0; t < 2; t++) {
          const [x, y] = P(0.6 + i * 0.89, 2.4 + t * 0.86, 19);
          stamp(x - 2, y - 2, [".w.w.", "wwwww", ".www.", "..w.."], { w });
        }
      part(wood, 0.05, 0.05, 2.9, 0.22, 0, 30);
      for (const x of [0.32, 1.58]) part(linen, x, 0.48, 1.09, 0.8, 15, 5);
      break;
    case 1:
      wood(0.1, 0.15, 2.8, 1.7, 0, 5);
      soft(0.1, 0.15, 2.8, 1.7, 5, 7);
      for (let i = 0; i < 2; i++) {
        part(soft, 0.14 + 1.37 * i, 0.1, 1.36, 0.45, 10, 18);
        part(linen, 0.39 + 1.12 * i, 0.65, 1.09, 1.03, 12, 3);
      }
      for (const x of [0.04, 2.55]) part(soft, x, 0.5, 0.41, 1.45, 4, 14);
      break;
    case 2:
      for (const x of [0.24, 1.5])
        for (const y of [0.24, 1.5]) wood(x, y, 0.2, 0.2, 0, 14);
      wood(0.08, 0.08, 1.84, 1.84, 14, 4);
      linen(0.28, 0.27, 0.86, 0.7, 18, 1);
      soft(0.46, 0.46, 0.33, 0.31, 19, 5);
      break;
    case 3:
      wood(0.16, 0.16, 0.68, 0.68, 0, 3);
      wood(0.42, 0.42, 0.16, 0.16, 3, 14);
      if (lit) {
        g.fillStyle = "#ffeb8e66";
        g.beginPath();
        g.arc(cx, cy - 21, 21, 0, 7);
        g.fill();
      }
      box(
        0.02,
        0.02,
        0.96,
        0.96,
        16,
        6,
        lit ? "#fffccb" : a,
        lit ? "#ffda74" : r,
        lit ? "#ffcd5d" : r,
      );
      box(0.16, 0.16, 0.68, 0.68, 22, 4, w, a, a);
      break;
    case 4:
    case 11:
      plant(cx, cy, f.kind === 11);
      break;
    case 5:
    case 9: {
      const shelf = f.kind === 5;
      wood(0.03, 0.03, 1.94, 0.94, 0, shelf ? 38 : 22);
      for (let i = 0; i < 2; i++) {
        if (shelf) {
          for (let n = 0; n < 7; n++)
            part(
              box,
              0.16 + n * 0.24,
              0.57,
              0.21,
              0.42,
              3 + i * 17,
              10 + ((n * 4) % 6),
              [w, a, j][n % 3],
              [j, a, w][n % 3],
              r,
            );
        } else {
          part(linen, 0.1, 0.68, 1.8, 0.33, 2 + i * 10, 8);
          part(wood, 0.85, 0.96, 0.3, 0.13, 5 + i * 10, 2);
        }
      }
      break;
    }
    case 6:
      wood(0.04, 0.03, 2.92, 0.94, 0, 11);
      linen(0.26, 0.32, 2.48, 0.36, 11, 2);
      box(0.3, 0.3, 2.4, 0.25, 13, 27, k, k, k);
      box(0.45, 0.54, 2.1, 0.05, 16, 21, k, lit ? "#76cddb" : "#51607a", k);
      if (lit) {
        const [x, y] = P(1.6, 0.6, 26);
        stamp(x - 3, y - 2, [".w..w.", "wwwwww", ".wwww.", "..ww.."], {
          w: "#ffdf80",
        });
      }
      break;
    case 7:
      wood(0.13, 0.13, 0.74, 0.74, 0, 9);
      soft(0.02, 0.02, 0.96, 0.96, 9, 4);
      break;
    case 8:
      box(0.02, 0.02, W0 - 0.04, H0 - 0.04, 0, 1, w, w, l);
      for (let i = 0; i < W0 * 2; i++)
        for (let t = 0; t < H0 * 2; t++) {
          const u = i * 0.46 + 0.16,
            v = t * 0.44 + 0.18;
          quad(
            (i + t) % 2 ? w : a,
            P(u, v, 2),
            P(u + 0.46, v, 2),
            P(u + 0.46, v + 0.44, 2),
            P(u, v + 0.44, 2),
          );
        }
      break;
    case 10:
      stamp(
        cx - 10,
        cy - 21,
        [
          ".kkkkk........kkkkk.",
          "kmmmlmkkkkkkkkmlmmmk",
          "kmrrmmmmmmmmmmmmrrmk",
          ".kkmmllllllllllmmkk.",
          "..kmllllllllllllmk..",
          "..kmllkkllllkkllmk..",
          "..kmllkkllllkkllmk..",
          "..kmraallkkllaaar k..".replace(" ", ""),
          "...klllwwwkkwwwlk...",
          "....kkllllllllkk....",
          "..kkmmkkkkkkkkmmkk..",
          ".kmmkmawwwwwwamkmmk.",
          ".klmkmmmaaaammmkmlk.",
          ".kkkmmmmmllmmmmkkkk.",
          "..kllkmmmmmmmmkllk..",
          "..kmmkkkkkkkkkkmmk..",
          "...kk..........kk...",
        ],
        { m, l, k, w, a, r },
      );
      break;
  }
  ops.sort((a, b) => a[0] - b[0]).forEach((o) => o[1]());
}
const inside = (x, y) => x >= 0 && y >= 0 && x < 10 && y < 10;
const mid = (f) => {
  const [w, h] = size(f);
  return [f.x + w / 2, f.y + h / 2];
};
const depth = (f) => f.x + f.y + size(f).reduce((a, b) => a + b) / 2;
const currency = (n) => n + " 金币";
const clamp = (x, min, max) => Math.min(max, Math.max(min, x));
export function mountHouse({
  box,
  el,
  btn,
  drawShow,
  people,
  read,
  commit,
  leave,
  uid,
}) {
  const base = surface(),
    scene = surface(),
    avatar = surface(40, 56),
    g = scene.getContext("2d"),
    pic = surface(),
    pg = pic.getContext("2d");
  const frame = el("div", "ph-stage"),
    status = el("div", "ph-note"),
    nav = el("div", "ph-nav"),
    panel = el("div", "ph-panel"),
    top = el("div", "bf-top"),
    coins = el("b", "ph-gold"),
    zoom = el("div", "ph-zoom");
  const B = (name, fn, c = "") => btn(name, fn, "", "ph-button " + c);
  top.append(
    btn("返回动态", leave, "back"),
    el("strong", "", "像素小家"),
    coins,
  );
  scene.setAttribute("aria-label", "10×10 像素小家");
  frame.append(scene, zoom);
  box.classList.add("ph-home");
  box.append(top, frame, status, nav, panel);
  let state = read(),
    tab = 0,
    theme = 0,
    edit = null,
    guest = null,
    held = null,
    action = null,
    route = [],
    target = null,
    clock = 0,
    wait = 18,
    panX = 0,
    panY = 0,
    scale = 1,
    drag = null,
    pinch = null,
    stopped = false;
  const pointers = new Map(),
    reduce = matchMedia("(prefers-reduced-motion: reduce)");
  const name = (f) => goods[f.kind][0];
  const solid = (x, y) =>
    state.items.find((o) => o.placed && o.kind !== 8 && contains(o, x, y));
  const free = () =>
    Array.from({ length: 100 }, (_, i) => [i % 10, Math.floor(i / 10)]).filter(
      ([x, y]) => !solid(x, y),
    );
  const resetAction = () => {
    route = [];
    target = action = null;
    wait = 20;
  };
  function inhabit() {
    // The saved roster is typed for additional residents and a future user avatar.
    const slot = state.residents.find((r) => r.type === "character");
    const member = slot && people().find((i) => i.key === slot.key);
    guest = member ? { ...member, x: 5, y: 6 } : null;
    resetAction();
    if (guest && solid(guest.x, guest.y)) {
      const [x, y] = free().sort(
        (a, b) => dist(a, [5, 6]) - dist(b, [5, 6]),
      )[0] || [5, 6];
      guest.x = x;
      guest.y = y;
    }
  }
  function startUse(f) {
    const reached = target === f;
    resetAction();
    action = f;
    wait = 35 + Math.floor(Math.random() * 32);
    const [cx, cy] = mid(f);
    const landing = free().sort(
      ([x, y], [a, b]) =>
        Math.hypot(x + 0.5 - cx, y + 0.5 - cy) -
        Math.hypot(a + 0.5 - cx, b + 0.5 - cy),
    )[0];
    if (landing && !reached) [guest.x, guest.y] = landing;
    explain();
  }
  function wander() {
    const start = [Math.round(guest.x), Math.round(guest.y)],
      q = [{ at: start, path: [] }],
      seen = new Set([start.join()]),
      options = [];
    for (const {
      at: [x, y],
      path,
    } of q) {
      for (const [a, b] of [
        [x + 1, y],
        [x - 1, y],
        [x, y + 1],
        [x, y - 1],
      ]) {
        if (!inside(a, b) || seen.has(a + "," + b)) continue;
        seen.add(a + "," + b);
        const f = solid(a, b);
        if (f) options.push({ path, f });
        else {
          const next = { at: [a, b], path: [...path, [a, b]] };
          q.push(next);
          const rug = state.items.find(
            (i) => i.placed && i.kind === 8 && contains(i, a, b),
          );
          if (rug) options.push({ path: next.path, f: rug });
        }
      }
    }
    const pool =
      options.length && (Math.random() < 0.76 || q.length === 1)
        ? options
        : q.slice(1);
    const pick = pool[Math.floor(Math.random() * pool.length)];
    if (!pick) {
      wait = 30;
      return;
    }
    route = pick.path;
    target = pick.f;
    wait = 8;
    explain();
  }
  function tick() {
    if (!box.isConnected || stopped) {
      cleanup();
      return;
    }
    if (
      !guest ||
      edit ||
      held ||
      document.hidden ||
      !document.body.classList.contains("blue-on") ||
      document.querySelector("dialog[open]") ||
      reduce.matches
    )
      return;
    clock++;
    if (route.length) {
      const [x, y] = route[0];
      guest.x += clamp(x - guest.x, -0.25, 0.25);
      guest.y += clamp(y - guest.y, -0.25, 0.25);
      if (x === guest.x && guest.y === y) route.shift();
    } else if (target) startUse(target);
    else if (--wait <= 0) {
      if (action) {
        resetAction();
        explain();
      } else wander();
    }
    draw();
  }
  function person() {
    const sit = action && [0, 1, 7, 8].includes(action.kind);
    const [x, y] =
      held ||
      (sit
        ? xy(
            ...mid(action),
            [0, 8].includes(action.kind) ? (action.kind === 0 ? 16 : 0) : 12,
          )
        : xy(guest.x + 0.5, guest.y + 0.5));
    const pose = held
      ? "lift"
      : route.length
        ? "walk"
        : action?.kind === 0
          ? "sleep"
          : sit
            ? "sit"
            : "";
    drawShow(avatar, guest.wear, clock % 39 === 35, "", false, pose, clock);
    const lying = action?.kind === 0 && !held;
    guest.bounds = [
      x - (lying ? 21 : 15),
      y - (lying ? 25 : 42),
      lying ? 42 : 30,
      lying ? 32 : 42,
    ];
    pg.save();
    pg.imageSmoothingEnabled = false;
    if (lying) {
      pg.translate(x, y - 9);
      pg.rotate([1.1, -1.1, -2.04, 2.04][action.turn]);
      pg.drawImage(avatar, -14, -20, 28, 40);
    } else pg.drawImage(avatar, x - 15, y - 42, 30, 42);
    pg.restore();
    if (action && !held) {
      const { stamp, rect } = brushes(pg);
      const colors = {
        k: "#693e43",
        w: "#fff7dc",
        r: "#d75c69",
        b: "#88d6f2",
        g: "#f2ba60",
      };
      if (action.kind === 5)
        stamp(
          x - 8,
          y - 15,
          [
            "kkkkkkk..kkkkkkk",
            "kwwwwwwkkwwwwwwk",
            "krwwwwwkkwwwwwrk",
            "krrrrrrkkrrrrrrk",
            "krrggrrkkrrggrrk",
            "krrrrrrkkrrrrrrk",
            "kkkkkkkkkkkkkkkk",
          ],
          colors,
        );
      if (action.kind === 2)
        stamp(
          x - 5,
          y - 15,
          [
            "..w..w...",
            ".w..w....",
            "..w..w...",
            "kkkkkkk..",
            "kgggggkkk",
            "kwwwwwkwk",
            "kwwwwwkkk",
            ".kkkkk...",
          ],
          colors,
        );
      if (action.kind === 4 || action.kind === 11) {
        const [u, v] = xy(...mid(action));
        for (let i = 0; i < 3; i++)
          rect(
            "#5aafe8",
            u - 5 + i * 4,
            v - 29 + ((clock * 2 + i * 4) % 13),
            2,
            3,
          );
      }
      if (action.kind === 10)
        stamp(
          x - 6,
          y - 18,
          [
            "ggg......ggg",
            "grggggggggrg",
            ".gggggggggg.",
            ".ggkggggkgg.",
            ".gggwwwwggg.",
            "..gggkkggg..",
            "...grrrrg...",
          ],
          colors,
        );
    }
    if (action && !lying && !held) {
      const { stamp } = brushes(pg);
      stamp(
        x - 4,
        y - 48 - Math.round(Math.sin(clock * 0.35) * 2),
        [
          ".rr..rr.",
          "rwwrrrrr",
          "rrrrrrrr",
          ".rrrrrr.",
          "..rrrr..",
          "...rr...",
        ],
        { r: "#e85773", w: "#fff3cc" },
      );
    }
  }
  // Cache local sprites, using opaque pixels for taps on raised surfaces.
  const sprites = new Map(),
    hits = [];
  function furniture(f, lit = false) {
    const key = [f.theme, f.kind, f.turn, lit].join();
    let sprite = sprites.get(key);
    const [x, y] = xy(...mid(f));
    if (!sprite) {
      const c = surface(120, 104),
        ctx = c.getContext("2d");
      ctx.translate(60 - x, 68 - y);
      piece(ctx, f, lit);
      sprite = { c, data: ctx.getImageData(0, 0, 120, 104).data };
      sprites.set(key, sprite);
    }
    pg.drawImage(sprite.c, x - 60, y - 68);
    hits.push({ f, x: x - 60, y: y - 68, data: sprite.data });
  }
  function draw() {
    hits.length = 0;
    pg.drawImage(base, 0, 0);
    const { tile, line } = brushes(pg);
    if (edit)
      for (let t = 0; t <= 10; t++) {
        line("#86544368", xy(t, 0), xy(t, 10));
        line("#86544368", xy(0, t), xy(10, t));
      }
    const items = state.items
      .filter((o) => o.placed && o.id !== edit?.id)
      .sort((a, b) => depth(a) - depth(b));
    for (const f of items) if (f.kind === 8) furniture(f);
    let pending = guest && !edit;
    for (const f of items) {
      if (f.kind === 8) continue;
      if (pending && !held && !action && guest.x + guest.y + 1 < depth(f)) {
        person();
        pending = false;
      }
      const [w, h] = size(f);
      tile("#633a413b", f.x + 0.14, f.y + 0.14, w, h);
      furniture(f, action?.id === f.id);
    }
    if (pending) person();
    if (edit) {
      const good = fits(edit, items),
        [w, h] = size(edit);
      tile(good ? "#48bb96" : "#f75569", edit.x, edit.y, w, h);
      pg.globalAlpha = 0.73;
      piece(pg, edit);
      pg.globalAlpha = 1;
      const confirm = panel.querySelector(".ph-yes");
      if (confirm) confirm.disabled = !good;
    }
    g.imageSmoothingEnabled = false;
    g.drawImage(pic, panX, panY, W * scale, H * scale);
  }
  function view(s, x, y) {
    scale = clamp(s, 1, 3);
    panX = clamp(x, W - W * scale, 0);
    panY = clamp(y, H - H * scale, 0);
    draw();
  }
  function magnify(factor) {
    const z = clamp(scale * factor, 1, 3) / scale;
    view(scale * z, W / 2 + (panX - W / 2) * z, H / 2 + (panY - H / 2) * z);
  }
  zoom.append(
    B("−", () => magnify(0.75)),
    B("复位", () => view(1, 0, 0)),
    B("＋", () => magnify(1.35)),
  );
  function point(e) {
    const b = scene.getBoundingClientRect();
    return [
      ((e.clientX - b.left) * W) / b.width,
      ((e.clientY - b.top) * H) / b.height,
    ];
  }
  const world = ([x, y]) => [(x - panX) / scale, (y - panY) / scale];
  const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  function hit(p) {
    for (let i = hits.length - 1; i >= 0; i--) {
      const o = hits[i],
        u = Math.floor(p[0] - o.x),
        v = Math.floor(p[1] - o.y);
      if (
        u >= 0 &&
        u < 120 &&
        v >= 0 &&
        v < 104 &&
        o.data[(v * 120 + u) * 4 + 3]
      )
        return o.f;
    }
    const [x, y] = cell(...p);
    return (
      solid(x, y) || state.items.find((f) => f.placed && contains(f, x, y))
    );
  }
  function moveItem(p) {
    const [x, y] = cell(...p),
      [w, h] = size(edit);
    edit.x = clamp(Math.round(x - w / 2), 0, 10 - w);
    edit.y = clamp(Math.round(y - h / 2), 0, 10 - h);
    draw();
    explain();
  }
  function release() {
    held = drag = pinch = null;
    draw();
    explain();
  }
  scene.onpointerdown = (e) => {
    scene.setPointerCapture(e.pointerId);
    const q = point(e),
      p = world(q);
    pointers.set(e.pointerId, q);
    if (pointers.size >= 2) {
      const [a, b] = [...pointers.values()];
      held = drag = null;
      pinch = {
        d: Math.max(dist(a, b), 1),
        scale,
        c: world([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]),
      };
      return;
    }
    const [x, y, w, h] = guest?.bounds || [];
    const grab =
      guest &&
      !edit &&
      p[0] >= x &&
      p[0] <= x + w &&
      p[1] >= y &&
      p[1] <= y + h;
    const [u, v] = cell(...p);
    const move = edit && contains(edit, u, v);
    drag = { q, panX, panY, grab, move, id: e.pointerId };
    if (grab) {
      resetAction();
      held = [p[0], p[1] + 18];
      draw();
      status.textContent = "放到家具上互动，放到空地上走动";
    }
  };
  scene.onpointermove = (e) => {
    if (!pointers.has(e.pointerId)) return;
    const q = point(e);
    pointers.set(e.pointerId, q);
    if (pinch && pointers.size === 2) {
      const [a, b] = [...pointers.values()],
        z = clamp((pinch.scale * dist(a, b)) / pinch.d, 1, 3);
      view(
        z,
        (a[0] + b[0]) / 2 - pinch.c[0] * z,
        (a[1] + b[1]) / 2 - pinch.c[1] * z,
      );
      return;
    }
    if (!drag || drag.id !== e.pointerId) return;
    if (dist(drag.q, q) > 3) drag.moved = true;
    if (!drag.moved) return;
    const p = world(q);
    if (held) {
      held = [p[0], p[1] + 10];
      clock++;
      draw();
    } else if (edit && (drag.move || scale === 1)) moveItem(p);
    else
      view(scale, drag.panX + q[0] - drag.q[0], drag.panY + q[1] - drag.q[1]);
  };
  scene.onpointerup = (e) => {
    if (!pointers.delete(e.pointerId)) return;
    const p = world(point(e)),
      [x, y] = cell(...p);
    if (drag && !pinch) {
      if (held && guest) {
        const f = hit(p);
        if (f) startUse(f);
        else if (inside(x, y)) {
          guest.x = Math.floor(x);
          guest.y = Math.floor(y);
        }
      } else if (edit && !drag.moved) moveItem(p);
      else if (!edit && !drag.moved && hit(p)) select(hit(p));
    }
    release();
  };
  scene.onlostpointercapture = scene.onpointercancel = (e) => {
    if (pointers.delete(e.pointerId)) release();
  };
  function explain() {
    status.textContent = edit
      ? fits(edit, state.items)
        ? name(edit) + " · 点地板或拖动调整位置"
        : "这里放不下，换个位置试试"
      : guest
        ? guest.name +
          " · " +
          (action
            ? goods[action.kind][4]
            : route.length
              ? "散步中"
              : "拎到家具上试试")
        : "每轮单聊 +10 金币 · 所有身份共享";
  }
  function update(next) {
    if (!commit(next)) return false;
    state = next;
    edit = null;
    inhabit();
    room(base, state.wall, state.floor);
    refresh();
    return true;
  }
  function select(f) {
    resetAction();
    held = null;
    edit = { ...f };
    if (!f.placed) {
      const spots = [];
      const preferred = [
        [2, 3],
        [7.5, 2],
        [7, 5],
        [4.5, 1.5],
        [1.5, 7.5],
        [1.5, 0.5],
        [5, 9],
        [8, 6],
        [5, 6],
        [8.5, 1],
        [2, 5],
        [9, 1],
      ][f.kind];
      for (let y = 0; y < 10; y++)
        for (let x = 0; x < 10; x++) {
          const o = { ...edit, x, y };
          if (fits(o, state.items)) spots.push(o);
        }
      if (spots.length)
        edit = spots.sort(
          (a, b) => dist(mid(a), preferred) - dist(mid(b), preferred),
        )[0];
    }
    edit.placed = true;
    view(1, 0, 0);
    refresh();
    box.scrollTop = 0;
  }
  function place() {
    if (!edit || !fits(edit, state.items)) return;
    const cost = edit.id ? 0 : goods[edit.kind][1];
    if (state.coins < cost) return;
    const items = state.items.filter((f) => f.id !== edit.id);
    items.push({ ...edit, id: edit.id || uid() });
    if (update({ ...state, items, coins: state.coins - cost }))
      status.textContent = name(items.at(-1)) + " 已摆好";
  }
  function itemCard(f, owned) {
    const [label, price] = goods[f.kind];
    const b = B(label, () => select(f), "ph-card"),
      thumb = surface(100, 84);
    const [cx, cy] = xy(...mid(f));
    const context = thumb.getContext("2d");
    context.translate(50, 52);
    context.scale(0.82, 0.82);
    context.translate(-cx, -cy);
    piece(context, f);
    b.replaceChildren(
      thumb,
      el("span", "", label),
      el(
        "small",
        "",
        owned
          ? f.placed
            ? "已摆放 · 移动"
            : "收纳中 · 摆放"
          : currency(price),
      ),
    );
    b.disabled = !owned && price > state.coins;
    return b;
  }
  function refresh() {
    coins.textContent = currency(state.coins);
    nav.replaceChildren();
    panel.replaceChildren();
    if (edit) {
      panel.append(
        el("strong", "", themes[edit.theme][0] + " · " + name(edit)),
        B("旋转", () => {
          const c = mid(edit);
          edit.turn = (edit.turn + 1) % 4;
          moveItem(xy(...c));
        }),
        B("取消", () => {
          edit = null;
          refresh();
        }),
      );
      if (edit.id && state.items.some((o) => o.id === edit.id && o.placed))
        panel.append(
          B("收起", () =>
            update({
              ...state,
              items: state.items.map((o) =>
                o.id === edit.id ? { ...o, placed: false } : o,
              ),
            }),
          ),
        );
      panel.append(
        B(
          edit.id ? "摆好" : "购买 · " + currency(goods[edit.kind][1]),
          place,
          "ph-yes active",
        ),
      );
    } else {
      ["家具店", "我的家具", "墙地", "入住"].forEach((n, i) =>
        nav.append(
          B(
            n,
            () => {
              tab = i;
              refresh();
            },
            tab === i ? "active" : "",
          ),
        ),
      );
      if (tab === 0) {
        themes.forEach(([n], i) =>
          panel.append(
            B(
              n,
              () => {
                theme = i;
                refresh();
              },
              i === theme ? "selected" : "",
            ),
          ),
        );
        const grid = el("div", "ph-grid");
        goods.forEach((_, kind) =>
          grid.append(itemCard({ kind, x: 0, y: 0, theme, turn: 0 }, false)),
        );
        panel.append(grid);
      } else if (tab === 1) {
        const grid = el("div", "ph-grid");
        for (const f of state.items) grid.append(itemCard(f, true));
        panel.append(
          state.items.length
            ? grid
            : el("span", "", "还没有家具，去家具店逛逛吧"),
        );
      } else if (tab === 2) {
        for (const key of ["wall", "floor"]) {
          panel.append(el("strong", "", key === "wall" ? "墙纸" : "地板"));
          themes.forEach(([n], i) =>
            panel.append(
              B(
                n,
                () => update({ ...state, [key]: i }),
                state[key] === i ? "selected" : "",
              ),
            ),
          );
        }
      } else {
        panel.append(el("strong", "", "邀请 QQ 秀入住 · 当前限一位"));
        const list = people();
        if (state.residents.length)
          panel.append(
            B("暂时离开", () => update({ ...state, residents: [] })),
          );
        for (const i of list) {
          const b = B(
            i.name,
            () =>
              update({
                ...state,
                residents: [{ type: "character", key: i.key }],
              }),
            guest?.key === i.key ? "active" : "",
          );
          const face = surface(40, 56);
          drawShow(face, i.wear);
          b.prepend(face);
          panel.append(b);
        }
        if (!list.length)
          panel.append(
            el("span", "", "先在单聊右上角「…」开启 QQ 秀，就能邀请对方入住。"),
          );
      }
    }
    explain();
    draw();
  }
  inhabit();
  room(base, state.wall, state.floor);
  refresh();
  const timer = setInterval(tick, 125);
  function cleanup() {
    stopped = true;
    clearInterval(timer);
    pointers.clear();
  }
  return {
    cleanup,
    credit() {
      state = read();
      coins.textContent = currency(state.coins);
      if (!edit) refresh();
    },
  };
}
