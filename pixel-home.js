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
  [
    "烟雨江南",
    "#472d2b",
    "#76473b",
    "#ae7652",
    "#e0b278",
    "#fff2cf",
    "#82b5a6",
    "#397570",
    "#6e9c71",
    "#efe1bc",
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
  ["格纹毯", 70, 4, 3, "坐在地毯上"],
  ["五斗柜", 90, 2, 1, "整理"],
  ["小熊玩偶", 65, 1, 1, "抱抱"],
  ["盆栽花树", 100, 1, 1, "赏花"],
  ["砖砌壁炉", 190, 3, 1, "烤火"],
  ["橡木钢琴", 260, 3, 2, "弹琴"],
  ["林间画架", 130, 2, 2, "画画"],
  ["面包烤箱", 170, 2, 1, "烤面包"],
  ["黄铜留声机", 160, 2, 1, "听唱片"],
  ["花藤秋千", 210, 3, 2, "荡秋千"],
  ["蝴蝶梳妆台", 155, 2, 1, "梳头"],
  ["泡泡浴缸", 220, 3, 2, "泡泡浴"],
  ["草莓蛋糕车", 175, 2, 1, "吃蛋糕"],
  ["糖果扭蛋机", 125, 1, 1, "抽扭蛋"],
  ["霓虹街机", 215, 2, 2, "打游戏"],
  ["智能跑步机", 195, 2, 3, "跑步"],
  ["观星望远镜", 180, 2, 2, "看星星"],
  ["水族箱", 200, 3, 1, "喂鱼"],
  ["黑胶打碟台", 230, 3, 1, "打碟"],
  ["松风琴案", 230, 3, 2, "拨弦抚琴"],
  ["云子棋枰", 160, 2, 2, "执子对弈"],
  ["青瓷茶炉", 155, 2, 1, "煮水品茗"],
  ["流苏荷灯", 115, 1, 1, "挑灯赏莲"],
  ["远山折屏", 180, 3, 1, "屏前扑蝶"],
];
const finishes = {
  wall: [
    ["雏菊绿野", 95, "#b3d6bc", "#78ac94"],
    ["樱桃奶霜", 115, "#ffd4d7", "#eb869c"],
    ["星月夜", 155, "#46547c", "#8284af"],
    ["海盐波浪", 120, "#b2e3eb", "#60adcc"],
  ],
  floor: [
    ["蜂蜜拼木", 105, "#eba973", "#ffe0a2"],
    ["莓果棋盘", 125, "#efa4b6", "#fff3e3"],
    ["墨绿金砖", 145, "#426664", "#59807a"],
    ["蓝白花砖", 135, "#93c4e1", "#d5ecfa"],
  ],
};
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
  const [, ink, d, m, l, cream, pink, rose, leaf, plaster] =
    themes[[0, 1, 2, 0, 1, 2, 0, 3][wall]];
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
    if (wall >= 3 && wall < 7) {
      const [, , bg, accent] = finishes.wall[wall - 3];
      band(bg, 0.1, 9.88, 20, 64);
      for (let i = 0; i < 14; i++)
        for (let t = 0; t < 5; t++) {
          const [x, y] = P(0.45 + i * 0.69 + (t % 2) * 0.22, 26 + t * 13);
          const rows = [
            [".ww.", "wwww", "wyyw", ".ww.", "..g.", "ggg."],
            ["...g..", "..g.g.", ".g..g.", "rr..rr", "ar..ar"],
            (i + t) % 4 === 0
              ? [".yy..", "yy...", "yy...", "yyy.y", ".yyy."]
              : ["..w..", "..w..", "wwyww", "..w..", "..w.."],
            ["..aaa...", "aa...aaa", "..www...", "ww...www"],
          ][wall - 3];
          stamp(x - 3, y - 3, rows, {
            w: "#fffef6",
            r: "#c14e69",
            y: "#ffdb73",
            a: accent,
            g: "#51845b",
          });
        }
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
    if (wall === 7) {
      // Plaster, dark timber and a painted vista behind the lattice.
      band("#fff4d9", 0.2, 9.68, 21, 61);
      for (let t = 1; t < 10; t++) band(d, t - 0.04, t + 0.04, 3, 14);
      for (const t of [1.25, 8.7]) band(d, t, t + 0.18, 20, 63);
      if (!flip) {
        band(ink, 1.55, 8.58, 25, 52);
        band("#d9ede4", 1.8, 8.3, 28, 46);
        for (const [z, col, phase] of [
          [18, "#aaccc0", 1],
          [10, "#77a9a2", 3],
          [4, "#467979", 0],
        ]) {
          for (let i = 0; i < 52; i++) {
            const t = 1.8 + i / 8;
            band(
              col,
              t,
              t + 0.126,
              28,
              z +
                Math.round(
                  (Math.cos(t * 2 + phase) + 1) * 5 +
                    Math.sin(4 * t + phase) * 2,
                ),
            );
          }
        }
        discAt(g, ...P(4, 63), 5, 5, "#ed906c");
        for (let i = 0; i < 7; i++) band(d, 1.8 + i, 1.9 + i, 28, 46);
        for (const z of [34, 67]) band(d, 1.8, 8.3, z, 2);
        for (const i of [2.3, 3.3, 4.3, 5.3, 6.3, 7.3]) {
          for (const z of [31, 71]) band(d, i, i + 0.07, z - 3, 6);
        }
        band(d, 1.35, 8.8, 24, 4);
        band(l, 1.35, 8.8, 27, 1);
      } else {
        for (const t of [2.95, 4.95, 6.95]) {
          band("#bdd4c0", t - 0.78, t + 0.78, 28, 46);
          band("#fffae9", t - 0.66, t + 0.66, 33, 36);
          for (const z of [28, 74]) band(ink, t - 0.93, t + 0.93, z, 2);
          for (let i = -5; i <= 5; i++) {
            const u = t + i * 0.12;
            band(
              "#9fb9aa",
              u,
              u + 0.12,
              33,
              10 + Math.floor(5 * Math.sin(i * 0.55 + t)),
            );
            band(
              "#527b77",
              u,
              u + 0.12,
              33,
              5 + Math.floor(4 * Math.cos(i * 0.6 - t)),
            );
          }
          band("#be5848", t + 0.36, t + 0.54, 61, 4);
          line(d, P(t - 0.7, 75), P(t, 81));
          line(d, P(t, 81), P(t + 0.7, 75));
        }
      }
      for (const t of [0.8, 9.4]) {
        const [x, y] = P(t, 62);
        line(ink, P(t, 83), P(t, 44));
        discAt(g, x, y, 6, 9, "#b44738");
        discAt(g, x, y, 4, 9, "#ee8054");
        rect("#ffcb73", x - 1, y - 7, 2, 14);
        for (const v of [-10, 9]) rect(d, x - 4, y + v, 9, 2);
        rect("#bd4335", x - 1, y + 11, 3, 6);
      }
    } else if (!flip) {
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
  const [, , fd, fm, fl, fc] = themes[[0, 1, 2, 0, 1, 2, 0, 3][floor]];
  tile(fd, 0, 0, 10, 10);
  for (let i = 0; i < 10; i++)
    for (let j = 0; j < 10; j++) {
      if (floor === 7) {
        const edge = i === 0 || i === 9 || j === 0 || j === 9;
        tile(
          edge ? "#3d7169" : (i + j) % 2 ? "#e5c699" : "#efd7af",
          i,
          j,
          0.98,
          0.98,
        );
        if (edge) {
          for (const v of [0.16, 0.79]) {
            if (i === 0 || i === 9)
              line("#e9c17e", xy(i + v, j), xy(i + v, j + 1));
            if (j === 0 || j === 9)
              line("#e9c17e", xy(i, j + v), xy(i + 1, j + v));
          }
          tile("#fdd892", i + 0.4, j + 0.4, 0.2, 0.2);
        } else
          for (const v of [0.33, 0.66])
            line("#d6b485", xy(i, j + v), xy(i + 1, j + v));
        continue;
      }
      if (floor >= 3) {
        const [, , a, b] = finishes.floor[floor - 3];
        const [x, y] = xy(i + 0.5, j + 0.5);
        tile((i + j) % 2 ? a : b, i, j, 1, 1);
        if (floor === 3) {
          for (let t = 0; t < 4; t++) {
            let v = t / 4,
              u = (t + 1) / 4;
            if ((i + j) % 2) line("#c18353", xy(i + v, j), xy(i + v, j + 1));
            else line("#d49762", xy(i, j + u), xy(i + 1, j + u));
          }
        } else if (floor === 4) {
          if ((i + j) % 2)
            stamp(
              x - 3,
              y - 2,
              [".ww.ww.", "wwwwwww", ".wwwww.", "..www..", "...w..."],
              { w: b },
            );
        } else if (floor === 5) {
          line("#d6b371", xy(i, j), xy(i + 1, j));
          line("#d6b371", xy(i, j), xy(i, j + 1));
          tile("#ffe195", i + 0.43, j + 0.43, 0.15, 0.15);
        } else {
          stamp(
            x - 5,
            y - 3,
            [
              "....gg....",
              "...gwwg...",
              "ggggwwgggg",
              ".wwgyygww.",
              "ggggwwgggg",
              "...gwwg...",
              "....gg....",
            ],
            { g: "#517daa", w: "#fffdf0", y: "#ffc879" },
          );
        }
        continue;
      }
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
function local(f, u, v, z = 0) {
  const [, , W0, H0] = goods[f.kind];
  const [x, y] = [
    [u, v],
    [H0 - v, u],
    [W0 - u, H0 - v],
    [v, W0 - u],
  ][f.turn];
  return xy(f.x + x, f.y + y, z);
}

function discAt(g, x, y, rx, ry, c) {
  g.fillStyle = c;
  for (let dy = -ry; dy <= ry; dy++) {
    const half = Math.round(rx * Math.sqrt(1 - (dy / ry) ** 2));
    g.fillRect(Math.round(x) - half, Math.round(y) + dy, half * 2 + 1, 1);
  }
}
// Keep the rider and both attachment points in the same local coordinates.
function swingOffset(f, phase) {
  const a = Math.sin((phase * Math.PI) / 8) * 0.34;
  const d = Math.round(18 * Math.sin(a));
  return [
    (f.turn < 2 ? -1 : 1) * d,
    Math.round(
      ((f.turn === 0 || f.turn === 3 ? 1 : -1) * d) / 2 -
        40 * (1 - Math.cos(a)),
    ),
  ];
}
function piece(g, f, lit = false, phase = 0) {
  const { line, quad, rect, stamp } = brushes(g),
    [, k, d, m, l, w, a, r, j] = themes[f.theme];
  const [, , W0, H0] = goods[f.kind];
  const P = (u, v, z) => local(f, u, v, z);
  const disc = (...args) => discAt(g, ...args);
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
    case 12: // brick hearth
      wood(0.06, 0.04, 2.88, 0.84, 1, 31);
      box(0.48, 0.87, 2, 0.06, 2, 21, k, k, k);
      for (let i = 0; i < 5; i++)
        for (const u of [0.07, 2.47])
          box(u, 0.8, 0.45, 0.19, i * 5, 5, m, r, d);
      wood(0, 0, 3, 1, 30, 4);
      linen(0.18, 0.3, 0.2, 0.21, 34, 7);
      plant(...P(2.5, 0.45, 34), false);
      if (lit)
        for (const u of [1, 1.5, 2]) {
          const [x, y] = P(u, 0.94, 7);
          stamp(
            x - 4,
            y - 10,
            [
              "...a....",
              "..aa..a.",
              "..ara.a.",
              ".arrrraa",
              "aarrgrra",
              "arggggra",
              ".agwwga.",
            ],
            { a: "#ec6542", r: "#ff9e39", g: "#ffe664", w },
          );
        }
      break;
    case 13: // piano
      wood(0.1, 0.1, 2.8, 0.72, 0, 33);
      wood(0.02, 0, 2.96, 0.88, 32, 4);
      for (const x of [0.16, 2.6]) wood(x, 1.3, 0.22, 0.22, 0, 16);
      wood(0.1, 0.79, 2.8, 0.8, 14, 4);
      for (let i = 0; i < 13; i++) {
        linen(0.2 + i * 0.2, 0.84, 0.195, 0.66, 18, 2);
        if (![2, 6].includes(i % 7))
          box(0.31 + i * 0.2, 0.84, 0.12, 0.38, 20, 2, k, k, k);
      }
      linen(1, 0.77, 1, 0.08, 22, 10);
      soft(0.6, 1.63, 1.8, 0.36, 2, 8);
      break;
    case 14:
      for (const u of [0.13, 1.83]) line(d, P(u, 1, 0), P(1, 0.4, 48), 3);
      wood(0.91, 0.07, 0.14, 1.2, 0, 3);
      wood(0.1, 0.42, 1.8, 0.22, 13, 30);
      box(0.2, 0.65, 1.6, 0.04, 15, 26, w, lit ? "#88cfe9" : w, l);
      if (lit) {
        for (let i = 0; i < 8; i++)
          box(0.2 + 0.2 * i, 0.7, 0.2, 0.04, 15, 5 + (i % 4) * 2, j, j, j);
        box(0.44, 0.7, 0.27, 0.05, 32, 5, l, l, l);
      }
      wood(0, 0.4, 2, 0.6, 11, 3);
      break;
    case 15:
      linen(0.1, 0.08, 1.8, 0.9, 0, 26);
      box(0.27, 0.93, 1.46, 0.06, 4, 13, k, lit ? "#fcac55" : k, k);
      for (let i = 0; i < 3; i++) wood(0.4 + i * 0.5, 0.94, 0.18, 0.08, 20, 3);
      for (const u of [0.3, 1.1]) box(u, 0.26, 0.55, 0.52, 26, 2, k, k, k);
      soft(0.28, 0.26, 0.6, 0.5, 28, 6);
      linen(0.24, 0.21, 0.68, 0.6, 34, 2);
      break;
    case 16:
      wood(0.1, 0.1, 1.8, 0.87, 0, 13);
      box(0.18, 0.17, 1, 0.75, 13, 2, k, d, k);
      line(d, P(1.6, 0.5, 12), P(1.6, 0.5, 29), 3);
      for (let i = 0; i < 8; i++) {
        const [x, y] = P(1.6 - i * 0.16, 0.5, 28 + i);
        disc(x, y, 3 + i, 3 + i, "#926031");
        disc(x, y, 2 + i, 2 + i, i === 7 ? "#ab6333" : "#ffd073");
      }
      disc(...P(0.48, 0.5, 35), 4, 4, "#60393a");
      break;
    case 17: {
      const [dx, dy] = swingOffset(f, phase);
      for (const u of [0.06, 2.94]) {
        wood(u - 0.05, 0.09, 0.1, 1.82, 0, 3);
        for (const v of [0.09, 1.91]) line(r, P(u, v, 2), P(u, 1, 55), 2);
      }
      for (const u of [0.2, 2.8]) {
        const pivot = P(u, 1, 54);
        const [sx, sy] = P(u, 1, 14);
        const knot = [sx + dx, sy + dy - 7];
        line(k, pivot, knot);
        for (const v of [0.58, 1.42]) {
          const [tx, ty] = P(u, v, 14);
          line(k, knot, [tx + dx, ty + dy]);
        }
        disc(...knot, 2, 2, r);
        disc(...knot, 1, 1, w);
      }
      g.save();
      g.translate(dx, dy);
      soft(0.16, 0.52, 2.68, 0.96, 9, 4);
      linen(0.18, 0.54, 2.64, 0.92, 13, 2);
      g.restore();
      soft(0.02, 0.9, 2.96, 0.2, 54, 2);
      for (let i = 0; i < 7; i++) {
        const [x, y] = P(0.22 + i * 0.4, 1, 56);
        stamp(
          x - 3,
          y - 2,
          [".waaw.", "awwwwa", "aaawaa", ".aaaa.", "..aa.."],
          { w, a: i % 2 ? a : r },
        );
      }
      break;
    }
    case 18:
      for (const u of [0.14, 1.64]) wood(u, 0.35, 0.18, 0.48, 0, 20);
      linen(0.02, 0.02, 1.96, 0.96, 15, 7);
      {
        const [x, y] = P(1, 0.19, 36);
        disc(x, y, 14, 17, r);
        disc(x, y, 12, 15, w);
        disc(x, y, 10, 13, "#a2ddea");
        line(w, [x - 6, y], [x + 3, y - 9], 2);
        line(w, [x - 1, y + 4], [x + 6, y - 3]);
      }
      for (const u of [0.18, 1.6]) {
        soft(u, 0.6, 0.22, 0.25, 22, 5);
        linen(u, 0.62, 0.15, 0.16, 27, 2);
      }
      break;
    case 19:
      linen(0.05, 0.1, 2.9, 1.8, 2, 14);
      box(0.23, 0.28, 2.54, 1.44, 16, 2, "#8edeee", a, a);
      for (let i = 0; i < 9; i++)
        disc(...P(0.4 + i * 0.27, 0.55 + (i % 3) * 0.36, 19), 4, 3, w);
      wood(0.24, 0.13, 0.13, 0.12, 17, 10);
      wood(0.24, 0.13, 0.15, 0.56, 27, 2);
      break;
    case 20:
      for (const u of [0.22, 1.75]) disc(...P(u, 0.8, 4), 5, 5, d);
      soft(0.05, 0.04, 1.9, 0.9, 5, 10);
      linen(0.04, 0.05, 1.92, 0.92, 15, 3);
      for (let i = 0; i < 3; i++) {
        linen(0.2 + i * 0.57, 0.35, 0.4, 0.4, 18, 6);
        disc(...P(0.4 + i * 0.57, 0.55, 26), 2, 2, r);
      }
      for (const u of [0.1, 1.82]) wood(u, 0.12, 0.08, 0.1, 18, 23);
      for (let i = 0; i < 8; i++)
        box(i / 4, 0, 0.25, 1, 39, 4, ...Array(3).fill(i % 2 ? w : a));
      break;
    case 21:
      soft(0.05, 0.05, 0.9, 0.9, 0, 17);
      disc(cx, cy - 30, 14, 14, r);
      disc(cx, cy - 30, 12, 12, "#c8eaf2");
      for (let i = 0; i < 8; i++)
        disc(
          cx - 7 + (i % 3) * 7,
          cy - 25 - Math.floor(i / 3) * 6,
          3,
          3,
          [a, l, j][i % 3],
        );
      rect(w, cx - 8, cy - 37, 4, 3);
      rect(k, cx - 7, cy - 10, 10, 4);
      disc(cx, cy - 15, 3, 3, w);
      break;
    case 22:
      box(0.15, 0.14, 1.7, 1.3, 0, 44, m, d, k);
      box(0.27, 1.42, 1.46, 0.08, 22, 18, k, lit ? "#705ab6" : "#243460", k);
      box(0.04, 0.05, 1.92, 1.56, 42, 5, k, "#ed86c4", d);
      box(0.12, 1.32, 1.76, 0.64, 17, 4, m, d, k);
      disc(...P(0.53, 1.66, 25), 3, 3, r);
      for (let i = 0; i < 3; i++)
        disc(...P(1 + i * 0.24, 1.65, 22), 2, 2, i ? j : w);
      break;
    case 23:
      box(0.12, 0.1, 1.76, 2.8, 0, 4, d, m, k);
      box(0.35, 0.17, 1.3, 2.6, 4, 1, k, d, d);
      for (const u of [0.24, 1.7]) {
        line(m, P(u, 0.65, 2), P(u, 0.35, 27), 2);
        line(d, P(u, 0.4, 23), P(u, 1.38, 23), 2);
      }
      box(0.14, 0.1, 1.72, 0.58, 26, 4, k, "#75dcc4", d);
      break;
    case 24:
      for (const [u, v] of [
        [0.2, 0.25],
        [1.84, 0.65],
        [0.9, 1.87],
      ])
        line(k, P(u, v, 1), P(1, 1, 28), 2);
      for (let i = 0; i < 14; i++)
        disc(
          ...P(0.15 + i * 0.13, 1, 24 + i * 1.6),
          i > 9 ? 7 : 5,
          i > 9 ? 7 : 5,
          i === 13 ? "#659ad6" : i % 4 === 0 ? k : w,
        );
      break;
    case 25:
      box(0.05, 0.05, 2.9, 0.9, 0, 13, d, k, d);
      box(0.1, 0.08, 2.8, 0.84, 13, 25, "#a5eff1", "#5cb0cd", "#3987ac");
      for (let i = 0; i < 9; i++) {
        const [x, y] = P(0.22 + i * 0.31, 0.93, 15);
        rect(j, x, y - (i % 4) * 2, 2, 4 + (i % 4) * 2);
      }
      box(0.02, 0.02, 2.96, 0.96, 37, 3, d, k, d);
      break;
    case 26:
      for (const u of [0.15, 2.55]) box(u, 0.15, 0.3, 0.68, 0, 17, d, k, d);
      box(0.03, 0, 2.94, 1, 16, 6, d, k, m);
      for (const u of [0.6, 2.4]) {
        disc(...P(u, 0.5, 23), 9, 5, k);
        disc(...P(u, 0.5, 23), 4, 2, "#7ce3cf");
      }
      for (let i = 0; i < 4; i++)
        box(1.18 + 0.19 * i, 0.22, 0.12, 0.6, 22, 2, i % 2 ? a : w, d, d);
      break;
    case 27: {
      // Lacquered guqin on a narrow table
      for (const u of [0.32, 2.45]) {
        for (const v of [0.19, 0.92]) box(u, v, 0.2, 0.16, 0, 14, d, d, k);
        wood(u - 0.09, 0.08, 0.4, 1.12, 0, 3);
      }
      box(0.04, 0.05, 2.92, 1.25, 13, 4, m, d, k);
      box(0.17, 0.32, 2.64, 0.6, 17, 3, k, d, k);
      for (const u of [0.27, 2.43]) box(u, 0.24, 0.24, 0.75, 19, 1, k, d, k);
      for (let i = 0; i < 4; i++)
        line(
          i % 2 ? "#dfab67" : "#f9ead1",
          P(0.28, 0.37 + i * 0.14, 21),
          P(2.67, 0.37 + i * 0.14, 21),
        );
      for (let i = 0; i < 8; i++)
        rect(w, ...P(0.54 + i * 0.24, 0.93, 21), 1, 1);
      for (const u of [0.36, 2.61]) {
        const [x, y] = P(u, 1.23, 16);
        rect("#bd3c34", x - 1, y, 3, 9);
        rect("#fbd178", x - 1, y + 3, 3, 2);
      }
      soft(0.86, 1.46, 1.28, 0.46, 0, 6);
      break;
    }
    case 28: {
      // Go board
      for (const u of [0.16, 1.56])
        for (const v of [0.18, 1.56]) wood(u, v, 0.25, 0.25, 0, 6);
      box(0.1, 0.1, 1.8, 1.8, 5, 6, "#edbf79", "#c18345", "#99603b");
      for (let i = 0; i < 9; i++) {
        const u = 0.25 + i * 0.1875;
        line("#986138", P(u, 0.25, 12), P(u, 1.75, 12));
        line("#986138", P(0.25, u, 12), P(1.75, u, 12));
      }
      for (const [i, v] of [
        [2, 2],
        [4, 6],
        [3, 4],
        [6, 2],
        [6, 5],
        [5, 4],
        [1, 4],
        [3, 6],
      ]) {
        const [x, y] = P(0.25 + i * 0.1875, 0.25 + v * 0.1875, 13);
        disc(x, y, 2, 1, i % 2 ? w : "#2e303c");
      }
      for (const i of [0, 1]) {
        const [x, y] = P(0.24 + 1.5 * i, 1.75 - 1.5 * i, 15);
        disc(x, y, 5, 4, d);
        disc(x, y - 2, 4, 2, i ? k : w);
      }
      break;
    }
    case 29: {
      // Celadon teapot and charcoal stove
      wood(0.05, 0.08, 1.9, 0.84, 0, 6);
      const [x, y] = P(0.63, 0.5, 7);
      disc(x, y - 3, 10, 5, k);
      rect(d, x - 9, y - 13, 19, 10);
      disc(x, y - 13, 10, 4, k);
      disc(x, y - 13, 8, 3, "#ff9a4a");
      rect("#ffcb59", x - 4, y - 7, 8, 4);
      disc(x, y - 22, 8, 9, k);
      disc(x, y - 22, 6, 7, w);
      disc(x, y - 20, 9, 7, "#508684");
      disc(x - 1, y - 21, 7, 5, "#98d8bd");
      line("#508684", [x - 6, y - 19], [x - 14, y - 26], 3);
      disc(x, y - 26, 6, 2, a);
      rect(k, x - 1, y - 30, 3, 3);
      for (const u of [1.32, 1.72]) {
        const [tx, ty] = P(u, 0.52, 10);
        disc(tx, ty, 4, 3, a);
        disc(tx, ty - 2, 4, 2, w);
        disc(tx, ty - 2, 3, 1, "#b77b3d");
      }
      break;
    }
    case 30: {
      disc(cx, cy - 3, 12, 5, d);
      disc(cx, cy - 5, 10, 4, "#bc904c");
      rect(k, cx - 2, cy - 30, 5, 25);
      rect("#e1b469", cx, cy - 30, 2, 25);
      for (const z of [10, 24]) disc(cx, cy - z, 5, 3, a);
      disc(cx, cy - 30, 14, 5, a);
      for (const i of [-2, 2, -1, 1, 0]) {
        const x = cx + i * 6,
          y = cy - 34 - Math.abs(i) * 2;
        disc(x, y, 5, 8, "#af4c5d");
        disc(x, y - 1, 4, 7, lit ? "#ffab77" : "#f58f95");
        disc(x, y - 3, 2, 4, lit ? "#fff7bb" : "#ffe0ba");
      }
      for (const dx of [-11, 11]) {
        rect("#dd914c", cx + dx, cy - 30, 1, 12);
        rect("#c0343f", cx + dx - 1, cy - 19, 3, 6);
      }
      break;
    }
    case 31: {
      // Three hinged silk landscape panels
      for (let i = 0; i < 3; i++) {
        const pt = (u, z) => P(i + u, 0.25 + 0.5 * (i % 2 ? 1 - u : u), z);
        for (const u of [0.08, 0.91]) line(d, pt(u, 0), pt(u, 10), 2);
        quad(k, pt(0, 5), pt(1, 5), pt(1, 47), pt(0, 47));
        quad("#fff3cf", pt(0.09, 10), pt(0.91, 10), pt(0.91, 43), pt(0.09, 43));
        for (let j = 1; j < 10; j++) {
          const u = j / 11;
          line(
            "#96bda8",
            pt(u, 11),
            pt(u, 23 + Math.round(Math.sin((i + u) * 5) * 6)),
            2,
          );
          line(
            "#407474",
            pt(u, 11),
            pt(u, 16 + Math.round(Math.cos((i + u) * 6) * 4)),
            2,
          );
        }
        line("#d59f5a", pt(0.06, 45), pt(0.94, 45));
        if (i === 1) disc(...pt(0.55, 35), 3, 3, "#d76549");
      }
      break;
    }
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
          part(linen, 0.1, lit && i ? 1.05 : 0.68, 1.8, 0.33, 2 + i * 10, 8);
          part(wood, 0.85, lit && i ? 1.33 : 0.96, 0.3, 0.13, 5 + i * 10, 2);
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
      if (lit) break;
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
  trial = false,
  voice,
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
  // Keep the active room in the original save fields. Only placed pieces
  // live in the other rooms; stored furniture travels with the household.
  const roomPrices = [0, 1000, 3000, 5000, 10000];
  const roomButton = btn("切换房间", showRooms, "", "ph-rooms");
  function showRooms() {
    if (edit || !voice) return;
    const { d, box: body } = voice.modal("切换房间", "ph-roomlist");
    settingsDialog = d;
    d.addEventListener(
      "close",
      () => {
        if (settingsDialog === d) settingsDialog = null;
      },
      { once: true },
    );
    const here = state.roomId ?? 0;
    const info = el(
      "small",
      "",
      trial
        ? "测试版解锁不扣金币 · 收纳中的家具各房间共用"
        : "收纳中的家具各房间共用",
    );
    const prompt = el("div", "ph-room-confirm");
    body.append(info);
    roomPrices.forEach((price, id) => {
      const current = id === here,
        saved = current ? state : state.rooms?.[id];
      const title = id + 1 + " 号房";
      const row = btn(
        title,
        () => {
          if (current) return;
          if (saved) {
            enter();
            return;
          }
          const confirm = btn("解锁并进入", enter, "", "bx-ok");
          confirm.disabled = !trial && state.coins < price;
          prompt.replaceChildren(
            el(
              "small",
              "",
              confirm.disabled
                ? "金币不足"
                : trial
                  ? "免费解锁 " + title + "？"
                  : "花 " + currency(price) + " 解锁 " + title + "？",
            ),
            confirm,
          );
          prompt.scrollIntoView({ block: "nearest" });
        },
        "",
        "ph-room-row",
      );
      function enter() {
        const cost = saved || trial ? 0 : price;
        if (!d.open || state.coins < cost || stopped) return;
        const rooms = {
          ...state.rooms,
          [here]: {
            wall: state.wall,
            floor: state.floor,
            residents: state.residents,
            items: state.items.filter((f) => f.placed),
          },
        };
        delete rooms[id];
        const room = saved ?? { wall: 0, floor: 0, residents: [], items: [] };
        const items = [...room.items, ...state.items.filter((f) => !f.placed)];
        if (
          update({
            ...state,
            roomId: id,
            rooms,
            items,
            wall: room.wall,
            floor: room.floor,
            residents: room.residents,
            coins: state.coins - cost,
          })
        ) {
          d.close();
          view(1, 0, 0);
          box.scrollTop = 0;
        }
      }
      row.disabled = current;
      const person = saved?.residents?.[0]?.key;
      const who = person ? people().find((p) => p.key === person)?.name : "";
      row.replaceChildren(
        el("strong", "", title),
        el(
          "span",
          "",
          saved
            ? [
                who,
                saved.items.filter((f) => f.placed).length + " 件家具",
                current ? "当前" : "进入",
              ]
                .filter(Boolean)
                .join(" · ")
            : currency(price) + " 解锁",
        ),
      );
      body.append(row);
    });
    body.append(prompt);
  }
  top.append(btn("返回动态", leave, "back"), roomButton, coins);
  scene.setAttribute("aria-label", "10×10 像素小家");
  frame.append(scene, zoom);
  box.classList.add("ph-home");
  box.append(top, frame, status, nav, panel);
  let state = read(),
    quantity = 1,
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
  const bubble = el("div", "ph-say"),
    config = () => state.voices?.[guest?.key];
  bubble.hidden = true;
  bubble.setAttribute("role", "status");
  frame.append(bubble);
  let nextIdle = 0,
    hideTimer,
    liftTimer,
    settingsDialog;
  const recent = [];
  function postpone() {
    const minutes = config()?.idle;
    nextIdle = minutes
      ? Date.now() + minutes * 60000 * (1 + Math.random())
      : Infinity;
  }
  function clearVoice() {
    clearTimeout(hideTimer);
    clearTimeout(liftTimer);
    bubble.hidden = true;
    postpone();
  }
  function allowed() {
    return (
      !stopped &&
      guest &&
      config()?.enabled &&
      !edit &&
      !document.hidden &&
      box.isConnected &&
      frame.getBoundingClientRect().bottom > 0 &&
      frame.getBoundingClientRect().top < innerHeight &&
      frame.clientWidth &&
      document.body.classList.contains("blue-on") &&
      !document.querySelector("dialog[open]")
    );
  }
  function positionVoice() {
    if (bubble.hidden || !guest?.bounds) return;
    const [x, y, w, h] = guest.bounds;
    const px = ((panX + (x + w / 2) * scale) * frame.clientWidth) / W,
      py = ((panY + y * scale) * frame.clientHeight) / H;
    const width = bubble.offsetWidth,
      height = bubble.offsetHeight;
    const left = clamp(px - width / 2, 5, frame.clientWidth - width - 5);
    const under = py < height + 12;
    bubble.classList.toggle("under", under);
    bubble.style.left = left + "px";
    bubble.style.top =
      clamp(
        under ? py + (h * scale * frame.clientHeight) / H + 7 : py - height - 8,
        4,
        frame.clientHeight - height - 4,
      ) + "px";
    bubble.style.setProperty("--tip", clamp(px - left, 12, width - 12) + "px");
  }
  const scenes = [
    ["戳戳", 5, "被对方轻轻戳了一下"],
    ["拎起", 5, "被对方拎起来，悬在半空"],
    ["放下", 5, "被对方放回空地"],
    ...goods.map(([label, , , , action]) => [
      label,
      3,
      "对方把你放到这里或请你互动：" + action,
    ]),
    ["待机", 15, "自己待在小家，随口碎碎念，不限定动作，不假设有人碰你"],
  ];
  const bankPrompt = [
    "烟雨江南的五种古风家具请分别写出拨琴弦、落棋子、煮茶、挑灯、持团扇扑蝶的现场反应。保持角色原本的时代和语气，古代人物不要提现代器物或网络用语。",
    "一次写完整套像素小家台词。每句都由你对互动对象说出，必须回应对应情境，家具台词要体现具体使用动作，不要只改称呼。同组各句语义和情绪各异。",
    "只输出一个合法 JSON 对象，每个键严格使用下列名称，值为指定数量的字符串数组。不要序号、解释、Markdown 或其他字段。每句1至20字。",
    ...scenes.map(
      ([key, count, desc]) =>
        JSON.stringify(key) + "：" + count + "句，" + desc,
    ),
  ].join("\n");
  const generationError = (homeNotice) =>
    Object.assign(new Error(homeNotice), { homeNotice });
  function parseBank(raw) {
    const text = raw.replace(/<think\b[^>]*>[\s\S]*?<\/think>/gi, "").trim();
    let data;
    try {
      data = JSON.parse(
        text.slice(text.indexOf("{"), text.lastIndexOf("}") + 1),
      );
    } catch {
      throw generationError("返回格式不完整，请检查预设或提高最大回复长度。");
    }
    const segmenter =
      typeof Intl.Segmenter === "function" ? new Intl.Segmenter("zh") : null;
    const bank = {},
      missing = [];
    for (const [key, count] of scenes) {
      const rows = Array.isArray(data?.[key]) ? data[key] : [];
      const lines = new Set();
      for (const value of rows) {
        if (typeof value !== "string") continue;
        const text = value
          .trim()
          .replace(/^[「“『"]|[」”』"]$/g, "")
          .trim();
        if (!text || /[<>\r\n]/.test(text)) continue;
        const chars = segmenter
          ? Array.from(segmenter.segment(text), (v) => v.segment)
          : Array.from(text);
        if (chars.length <= 20) lines.add(text);
      }
      bank[key] = [...lines].slice(0, count);
      if (bank[key].length < (key === "待机" ? 12 : 1)) missing.push(key);
    }
    if (missing.length)
      throw generationError(
        "缺少合格台词：" + missing.join("、") + "。每句限20字，待机至少12句。",
      );
    return bank;
  }
  const countLines = (bank) =>
    Object.values(bank || {}).reduce((sum, a) => sum + a.length, 0);
  function ready() {
    return !!(config()?.enabled && config()?.bank);
  }
  function speak(key) {
    if (!ready() || !allowed()) return;
    const rows = config().bank[key];
    if (!rows?.length && goods.some(([name]) => name === key)) {
      window.toastr?.info(
        "旧台词未包含这件家具，请在入住 → 小家气泡手动重新生成。",
      );
    }
    if (!rows?.length) return;
    postpone();
    const pool = rows.filter((line) => !recent.includes(line));
    const choices = pool.length
      ? pool
      : rows.filter((line) => line !== recent.at(-1));
    const words = choices.length
      ? choices[Math.floor(Math.random() * choices.length)]
      : rows[0];
    recent.push(words);
    if (recent.length > 6) recent.shift();
    bubble.textContent = words;
    bubble.hidden = false;
    positionVoice();
    clearTimeout(hideTimer);
    hideTimer = setTimeout(() => (bubble.hidden = true), 5500);
  }
  function watchVoice() {
    if (!ready()) return;
    if (!allowed()) {
      if (!bubble.hidden) clearVoice();
      return;
    }
    if (!held && !drag && Date.now() >= nextIdle) speak("待机");
  }
  async function voiceEditor() {
    if (!guest) return;
    const key = guest.key,
      old = config() || {};
    clearVoice();
    const { d, box: form } = voice.modal(
      "小家气泡 · " + guest.name,
      "ph-voice",
    );
    settingsDialog = d;
    d.addEventListener(
      "close",
      () => {
        if (settingsDialog === d) settingsDialog = null;
        postpone();
      },
      { once: true },
    );
    function choices(title, values, value) {
      const select = el("select");
      select.setAttribute("aria-label", title);
      for (const [id, text] of values) select.add(new Option(text, id));
      if (value != null) select.value = String(value);
      form.append(el("small", "", title), select);
      return select;
    }
    const mode = choices(
      "气泡开关",
      [
        ["off", "关闭"],
        ["on", "开启 · 使用本地台词"],
      ],
      ready() ? "on" : "off",
    );
    const identity = btn(
      "选择小家身份",
      () =>
        voice.pickPersona({ selected: identity.value, choose: setIdentity }),
      "",
      "ph-identity",
    );
    function setIdentity(id, name, desc) {
      identity.value = id;
      const text = el("span");
      text.append(
        el("strong", "", name),
        el("small", "", String(desc || "暂无人设").slice(0, 100)),
      );
      identity.replaceChildren(
        voice.personaImage(id, name),
        text,
        el("span", "", "›"),
      );
      notice.textContent = "";
    }
    form.append(el("small", "", "我的酒馆身份"), identity);
    const relation = el("input");
    relation.placeholder = "例如 朋友 / 同事";
    relation.value = old.relation || "";
    relation.setAttribute("aria-label", "关系");
    form.append(el("small", "", "和对方的关系 · 多个关系用 / 分开"), relation);
    const idle = choices(
      "待机时主动说话",
      [
        [0, "仅互动时说话"],
        [1, "每 1～2 分钟"],
        [3, "每 3～6 分钟"],
        [5, "每 5～10 分钟"],
      ],
      old.idle ?? 1,
    );
    const help = el(
      "small",
      "",
      "只有点生成才会调用一次当前聊天补全 API。生成成功后自动保存并开启，互动和待机均从本地抽取。",
    );
    const notice = el("small", "", "");
    notice.setAttribute("role", "status");
    const existing = countLines(old.bank);
    const summary = el(
      "strong",
      "",
      existing
        ? "已有 " + existing + " 句 · 待机 " + old.bank["待机"].length + " 句"
        : "尚未生成台词",
    );
    if (existing && goods.some(([name]) => !old.bank[name]?.length))
      summary.textContent += " · 新家具需重新生成";
    function options() {
      const rel = [
        ...new Set(
          relation.value
            .split(/[/／、,，\n]+/)
            .map((s) => s.trim())
            .filter(Boolean),
        ),
      ].join(" / ");
      return {
        enabled: mode.value === "on",
        identity: identity.value,
        relation: rel,
        idle: Number(idle.value),
      };
    }
    function persist(value) {
      const current = read();
      const next = { ...current, voices: { ...current.voices, [key]: value } };
      if (!commit(next))
        throw generationError("本地保存失败，请检查存储空间。");
      state = next;
      recent.length = 0;
      d.close();
      refresh();
      postpone();
    }
    const submit = btn("保存设置", () => {
      const value = options();
      if (
        value.enabled &&
        (!existing ||
          value.identity !== old.identity ||
          value.relation !== old.relation)
      ) {
        notice.textContent =
          "请为当前身份与关系生成台词，保存设置不会调用 API。";
        return;
      }
      try {
        persist({ ...old, enabled: value.enabled, idle: value.idle });
      } catch (e) {
        notice.textContent = e.homeNotice;
      }
    });
    let pending = null;
    d.addEventListener("close", () => pending?.abort(), { once: true });
    function report(title, message) {
      const { d: popup, box: content } = voice.modal(title, "ph-result");
      content.append(
        el("div", "", message),
        btn("知道了", () => popup.close(), "", "bx-ok"),
      );
      settingsDialog = popup;
      popup.addEventListener(
        "close",
        () => {
          settingsDialog = d.open ? d : null;
        },
        { once: true },
      );
    }
    const generate = btn(
      existing ? "重新生成整套台词" : "生成整套台词",
      async () => {
        if (pending || stopped || guest?.key !== key) return;
        const value = options();
        if (!value.identity || !value.relation) {
          notice.textContent = "请选择身份并填写关系";
          return;
        }
        const controller = new AbortController();
        pending = controller;
        const controls = [mode, identity, relation, idle, generate, submit];
        controls.forEach((n) => (n.disabled = true));
        notice.textContent =
          "正在一次生成全部台词，请稍候。关闭此窗口会取消生成。";
        const timer = setTimeout(() => controller.abort(), 180000);
        try {
          const raw = await Promise.race([
            voice.generate(key, value, bankPrompt, controller.signal),
            new Promise((_, reject) =>
              controller.signal.addEventListener(
                "abort",
                () => reject(generationError("生成超时，请检查连接后重试。")),
                { once: true },
              ),
            ),
          ]);
          if (
            !d.open ||
            stopped ||
            guest?.key !== key ||
            controller.signal.aborted
          )
            return;
          const bank = parseBank(raw);
          persist({ ...value, enabled: true, bank });
          report(
            "台词生成成功",
            "已保存 " +
              countLines(bank) +
              " 句，覆盖 " +
              goods.length +
              " 种家具和戳戳、拎起、放下，含 " +
              bank["待机"].length +
              " 句待机台词。气泡已开启。",
          );
        } catch (e) {
          if (!d.open || stopped) return;
          notice.textContent = "生成失败，可修改后重新生成。";
          report(
            "台词生成失败",
            (e.homeNotice || "请检查聊天补全 API、预设和网络连接。") +
              (existing ? " 已保留原台词。" : " 没有保存不完整的台词。"),
          );
        } finally {
          clearTimeout(timer);
          pending = null;
          controls.forEach((n) => (n.disabled = false));
        }
      },
      "",
      "bx-ok",
    );
    form.oninput = () => (notice.textContent = "");
    form.append(summary, help, notice, generate, submit);
    try {
      const identities = await voice.identities();
      const saved = identities.find((i) => i.id === old.identity);
      if (saved && !identity.value)
        setIdentity(saved.id, saved.name, saved.title || saved.description);
      if (!identities.length) notice.textContent = "请先在酒馆创建身份";
    } catch {
      notice.textContent = "读取身份失败，请稍后重试";
    }
  }

  function inhabit() {
    clearVoice();
    const previous = guest?.key;
    // The saved roster is typed for additional residents and a future user avatar.
    const slot = state.residents.find((r) => r.type === "character");
    const member = slot && people().find((i) => i.key === slot.key);
    guest = member ? { ...member, x: 5, y: 6 } : null;
    if (previous !== guest?.key) {
      recent.length = 0;
    }
    postpone();
    resetAction();
    if (guest && solid(guest.x, guest.y)) {
      const [x, y] = free().sort(
        (a, b) => dist(a, [5, 6]) - dist(b, [5, 6]),
      )[0] || [5, 6];
      guest.x = x;
      guest.y = y;
    }
  }
  // Rugs share floor space with solids. Retain the actual free tile on arrival.
  const rugTiles = (f) => free().filter(([x, y]) => contains(f, x, y));
  function startUse(f, drop) {
    const reached = target === f;
    resetAction();
    if (f.kind === 8) {
      const [px, py] = drop || mid(f);
      const score = ([x, y]) =>
        Math.hypot(x + 0.5 - px, y + 0.5 - py) - (drop ? 0 : (x + y) * 0.8);
      const tile = reached
        ? [guest.x, guest.y]
        : rugTiles(f).sort((a, b) => score(a) - score(b))[0];
      if (!tile || solid(...tile) || !contains(f, ...tile)) {
        explain();
        return;
      }
      [guest.x, guest.y] = tile;
    }
    action = f;
    wait = 35 + Math.floor(Math.random() * 32);
    if (f.kind === 8) {
      explain();
      return;
    }
    const [cx, cy] = mid(f);
    const score = ([x, y]) =>
      Math.hypot(x + 0.5 - cx, y + 0.5 - cy) +
      (x + y + 1 < cx + cy ? 3 : 0) +
      (Math.abs(x - y - (cx - cy)) < 1.4 ? 1 : 0);
    const landing = free().sort((a, b) => score(a) - score(b))[0];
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
      drag?.grab ||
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
    const f = held ? null : action,
      id = f?.kind;
    const { rect, stamp, line } = brushes(pg),
      bob = Math.round(Math.sin(clock * 0.7)),
      t = clock % 16;
    const k = "#513442",
      w = "#fff9e8",
      r = "#ed6379",
      a = "#ffb4ae",
      b = "#6dc2ee",
      yell = "#ffcb52",
      j = "#66ac82",
      skin = guest.wear.肤色[1];
    const pal = { k, w, r, a, b, y: yell, j, s: skin };
    const at = (x, y, rows) => stamp(Math.round(x), Math.round(y), rows, pal);
    const heart = (x, y) =>
      at(x, y, [
        ".rr.rr.",
        "rwrrrrr",
        "rrrrrrr",
        ".rrrrr.",
        "..rrr..",
        "...r...",
      ]);
    const spark = (x, y) =>
      at(x, y, ["..y..", "..w..", "ywwwy", "..w..", "..y.."]);
    const note = (x, y) =>
      at(x, y, ["..kkkkk", "..k...k", "..k...k", "kkk.kkk", "kkk.kkk"]);
    const [cx, cy] = f ? xy(...mid(f)) : [0, 0];
    const P = (u, v, z) => local(f, u, v, z);
    function head(x, y, closed) {
      drawShow(avatar, guest.wear, closed);
      pg.drawImage(avatar, 0, 0, 40, 31, x - 16, y - 24, 32, 25);
      guest.bounds = [x - 16, y - 24, 32, 30];
    }
    if (id === 0 || id === 19) {
      const bath = id === 19;
      const [x, y] = bath ? P(1.5, 1, 18) : P(1.5, 1.07, 20);
      const [, ink, , , trim, cream, quilt] = themes[f.theme];
      if (bath) head(x, y + Math.round(Math.sin(clock * 0.32)), t === 1);
      if (bath) {
        for (let i = 0; i < 7; i++)
          discAt(
            pg,
            x - 15 + 5 * i,
            y + 2 + (i % 2),
            4,
            3,
            i % 2 ? w : "#ccefff",
          );
        for (let i = 0; i < 4; i++) {
          const h = (clock + i * 8) % 30;
          discAt(pg, x + (i % 2 ? 17 : -16) + bob, y - h, 3, 3, w);
          discAt(pg, x + (i % 2 ? 17 : -16) + bob, y - h, 2, 2, b);
        }
        at(x + 6, y, ["..yy.", "..ykrr", "yyyy.", "yyyy"]);
      } else {
        // Rest the whole upper body against the pillow. The duvet overlaps the waist.
        const rise = Math.round(Math.sin(clock * 0.35));
        const side = f.turn < 2 ? -1 : 1;
        const near = f.turn === 1 || f.turn === 2;
        const [u, v] = near ? P(1.5, 1.37, 21) : P(1.5, 1.65, 18);
        const baseY = v + 2;
        discAt(pg, u - side * 7, baseY - 13, 18, 10, trim);
        discAt(pg, u - side * 7, baseY - 14, 17, 10, cream);
        if (near) {
          // Fold the near edge toward the sleeper; keep the headboard in front.
          discAt(pg, u + side * 7, baseY, 18, 7, quilt);
          discAt(pg, u + side * 14, baseY - 4, 11, 6, quilt);
        }
        drawShow(avatar, guest.wear, true);
        pg.save();
        pg.translate(u, baseY);
        pg.rotate(-side * 0.33);
        pg.drawImage(avatar, 0, 0, 40, 46, -15, -32, 30, 35);
        pg.restore();
        guest.bounds = [u - side * 6 - 16, baseY - 33, 32, 43];
        for (let i = -14; i <= 14; i++) {
          const edge = baseY - 4 + rise + Math.round((i * i) / 40);
          rect(ink, u + i, edge, 1, 2);
          rect(cream, u + i, edge + 1, 1, 3);
          rect(quilt, u + i, edge + 4, 1, 5 - Math.round((i * i) / 45));
        }
        for (const dx of [-11, 5])
          at(u + dx, baseY - 5 + rise, [
            ".kkkk.",
            "kssssk",
            "kssask",
            ".kkkk.",
          ]);
        const shift = side > 0 ? -28 : 17;
        for (let i = 0; i < 2; i++) {
          const u = x + shift + i * 5,
            v = y - 22 - i * 8 - Math.floor(t / 3);
          at(u + 1, v + 1, ["kkkk", "..k.", ".k..", "kkkk"]);
          at(u, v, ["wwww", "..w.", ".w..", "wwww"]);
        }
      }
      return;
    }
    const seated = [1, 7, 8, 12, 13, 17, 18, 27, 28, 29].includes(id);
    const running = id === 23;
    let [x, y] = held || xy(guest.x + 0.5, guest.y + 0.5);
    // The seated sprite ends six pixels below the hips.
    if (id === 1)
      [x, y] = P(f.turn === 0 || f.turn === 3 ? 1.94 : 1.06, 1.18, 9);
    if (id === 7) [x, y] = P(0.5, 0.5, 7);
    if (id === 8) y += 5;
    if (id === 23) [x, y] = [cx, cy - 5];
    if (id === 17) {
      const [dx, dy] = swingOffset(f, clock);
      x = cx + dx;
      y = cy - 6 + dy;
    }
    if ([1, 7, 8].includes(id)) discAt(pg, x, y - 5, 10, 3, "#56382f44");
    if (id === 27) [x, y] = P(1.5, 1.68, 0);
    if (id === 28 || id === 29 || id === 30 || id === 31) {
      x = cx + (x < cx ? -1 : 1) * { 28: 25, 29: 26, 30: 23, 31: 29 }[id];
      y = cy + 10;
    }
    if (id === 13) [x, y] = P(1.5, 1.88, 5);
    if (id === 4 || id === 11 || id === 3 || id === 21) {
      x = cx + (x < cx ? -20 : 20);
      y = cy + 8;
    }
    if (id === 24) {
      const [u, v] = P(1, 1, 0);
      x = u + (f.turn === 1 || f.turn === 2 ? -17 : 17);
      y = v + 5;
    }

    if (id === 16 || id === 26 || id === 22) y -= Math.abs(bob) * 3;
    const pose = held
      ? "lift"
      : route.length || running
        ? "walk"
        : seated
          ? "sit"
          : "";
    drawShow(
      avatar,
      guest.wear,
      clock % 39 === 35 || id === 8 || id === 16,
      "",
      false,
      pose,
      clock,
    );
    pg.drawImage(avatar, x - 15, y - 42, 30, 42);
    guest.bounds = [x - 15, y - 42, 30, 42];
    if (!f) return;
    const mark = (rows, dy = 0) =>
      at(x - Math.floor(rows[0].length / 2), y - 17 + dy, rows);
    const grasp = (dx, dy = 0) => {
      for (const side of [-1, 1])
        at(x + side * dx - 2, y - 14 + dy, [
          ".kkk.",
          "ksssk",
          "ksssk",
          ".kkk.",
        ]);
    };
    const mug = () =>
      mark(
        [
          "..w..w...",
          ".w..w....",
          ".........",
          "kkkkkkk..",
          "kgggggkkk",
          "kwwwwwkwk",
          ".kkkkk...",
        ].map((v) => v.replaceAll("g", "a")),
        bob - 2,
      );
    switch (id) {
      case 27:
        for (const dir of [-1, 1]) {
          at(x + dir * 7 - 2, y - 14 + dir * bob, [".kkk.", "ksssk", ".kkk."]);
          note(cx + dir * 17, cy - 35 - ((t + (dir + 1) * 4) % 16));
        }
        break;
      case 28: {
        const [tx, ty] = P(0.625 + (t < 8 ? 0 : 0.75), 1, 13);
        discAt(pg, tx, ty - Math.max(0, 5 - (t % 8)), 3, 2, t < 8 ? k : w);
        at(x - 4, y - 16, ["..wwww..", "wkkkkkkw", ".wwwwww."]);
        break;
      }
      case 29: {
        mug();
        grasp(5, bob - 2);
        const [tx, ty] = P(0.63, 0.5, 37);
        for (let i = 0; i < 3; i++)
          rect(
            w,
            tx + Math.round(Math.sin(t + i) * 2),
            ty - ((t + i * 5) % 16),
            2,
            3,
          );
        break;
      }
      case 30:
        for (let i = 0; i < 4; i++)
          spark(cx - 21 + 13 * i, cy - 33 - ((t + i * 4) % 16));
        at(x - 5, y - 17, [
          "..a...a..",
          ".rar.rar.",
          "rrrayarrr",
          ".rrryrrr.",
          "...yyy...",
        ]);
        break;
      case 31: {
        const dir = x < cx ? 1 : -1;
        const u = x + dir * 15,
          v = y - 26 + bob * 4;
        line(k, [x + dir * 6, y - 12], [u, v], 2);
        discAt(pg, u, v, 6, 6, k);
        discAt(pg, u, v, 5, 5, w);
        at(u - 3, v - 2, ["..r.r..", ".rrarr.", "..rar..", "...j..."]);
        at(
          u - 4 + dir * (t % 9),
          v - 13 - bob,
          t % 4 < 2
            ? ["a..k..a", "rrrkrrr", ".aakaa."]
            : ["..aka..", "..rkr..", "...k..."],
        );
        break;
      }
      case 1:
        heart(x + 9, y - 46 - bob);
        mark([".aa..aa.", "arrrrrra", ".rrrrrr.", "..rrrr..", "...rr..."], 2);
        break;
      case 2:
        mug();
        grasp(5, bob - 2);
        for (let i = 0; i < 2; i++)
          rect(w, x + i * 4 + bob, y - 19 - (t % 6), 1, 2);
        break;
      case 3:
        for (let i = 0; i < 3; i++)
          spark(cx - 14 + 14 * i, cy - 34 + (i % 2 ? 0 : 8) + bob);
        break;
      case 4:
        mark([
          "..bbb.....",
          "bbbbbbb..b",
          "bwwbbbbbb.",
          "bbbbbbb...",
          "..bbbbb...",
        ]);
        grasp(5);
        for (let n = 0; n < 9; n++) {
          const a = ((clock + n * 3) % 24) / 24;
          rect(
            b,
            x + (cx - x) * a,
            y - 16 + (cy - 20 - y + 16) * a - 10 * Math.sin(a * Math.PI),
            2,
            2,
          );
        }
        for (let i = 0; i < 4; i++)
          rect(b, cx - 6 + i * 4, cy - 30 + ((t * 2 + i * 4) % 13), 2, 3);
        break;
      case 5:
        mark(
          [
            "kkkkkkk..kkkkkkk",
            "kwwwwwwkkwwwwwwk",
            "krwwwwwkkwwwwwrk",
            "krrrrrrkkrrrrrrk",
            "krrggrrkkrrggrrk",
            "krrrrrrkkrrrrrrk",
            "kkkkkkkkkkkkkkkk",
          ].map((v) => v.replaceAll("g", "y")),
        );
        grasp(8);
        line(w, [x, y - 16], [x + Math.round(6 * Math.cos(t * 0.4)), y - 18]);
        break;
      case 6:
        mark(["kkkkkk", "krkwwk", "kkkkkk"]);
        at(cx + t - 10, cy - 28, ["..w.b..", "bbbbb.b", "bwbbbbb", "bbbbb.b"]);
        break;
      case 7:
        at(x + 12, y - 30 - bob, ["..y..", ".yyy.", "..y.."]);
        break;
      case 8:
        for (let i = 0; i < 3; i++)
          rect(j, x - 14 + i * 14, y - 29 - (t % 9), 2, 2);
        break;
      case 9:
        mark(
          [
            "..aaaaaa..",
            "aaaaaaaaaa",
            "rrrrrrrrrr",
            "wwwwwwwwww",
            "bbbbbbbbbb",
          ],
          bob,
        );
        spark(cx + 9, cy - 30 - bob);
        break;
      case 10:
        mark([
          "kkk......kkk",
          "kyyyyyyyyyyk",
          ".yykyyyykyy.",
          ".yyyywwyyyy.",
          "..yyykkyyy..",
          "...yrrryy...",
        ]);
        grasp(6);
        heart(x + 11, y - 44 - bob);
        break;
      case 11:
        for (let i = 0; i < 4; i++)
          at(cx - 15 + i * 8 + bob, cy - 42 + ((t + i * 7) % 26), [
            ".rr",
            "aa.",
          ]);
        break;
      case 12:
        mug();
        grasp(5, bob - 2);
        for (let i = 0; i < 3; i++) {
          const [u, v] = P(0.9 + i * 0.6, 0.96, 8);
          rect(yell, u, v - 3 - i - bob, 2, 6 + bob);
        }
        break;
      case 13:
      case 16:
      case 26:
        for (let i = 0; i < 2; i++)
          note(cx - 13 + i * 22, cy - 41 - ((t + i * 8) % 16));
        if (id === 13)
          for (const side of [-1, 1]) {
            at(x + side * 7 - 2, y - 13 + side * bob, [
              ".kkk.",
              "ksssk",
              "ksssk",
              ".kkk.",
            ]);
            const key = P(1.5 + side * 1.05 + 0.1 * bob, 1.35, 21);
            if (Math.abs(key[0] - x) > 14) rect(b, ...key, 3, 2);
          }
        if (id === 26)
          for (let i = 0; i < 8; i++)
            rect(
              i % 2 ? b : r,
              cx - 12 + i * 3,
              cy - 31,
              2,
              -(clock + i * 5) % 11,
            );
        break;
      case 14:
        line(k, [x, y - 10], [x + 9, y - 22 + bob], 2);
        rect(r, x + 9, y - 24 + bob, 3, 3);
        spark(cx, cy - 43);
        break;
      case 15:
        mark(
          [
            ".kkkkkkkk.",
            "kyyyyyyyyk",
            "kywwywwyyk",
            "kyyyyyyyyk",
            ".kkkkkkkk.",
          ],
          bob,
        );
        rect(w, cx + bob, cy - 39 - (t % 7), 2, 4);
        break;
      case 17:
        heart(x + 12, y - 45 - bob);
        break;
      case 18:
        at(x + 6, y - 33 + bob * 3, ["rrrrrrrr", "r.r.r.r."]);
        spark(cx + 8, cy - 42 + bob);
        break;
      case 20:
        mark(
          [
            "...rr...",
            "..rrrr..",
            "wwwwwwww",
            "yyyyyyyy",
            "rrrrrrrr",
            "wwwwwwww",
          ],
          bob - 2,
        );
        break;
      case 21:
        discAt(pg, x, y - 13 - bob, 5, 5, k);
        discAt(pg, x, y - 13 - bob, 4, 4, t < 8 ? r : b);
        rect(w, x - 4, y - 13 - bob, 9, 1);
        spark(x + 8, y - 17);
        break;
      case 22:
        mark([".kkkkkkkk.", "kbwbbbbrbk", "kkk....kkk"]);
        at(cx - 10 + t, cy - 29, [".y.y.", "yyyyy", "y.y.y"]);
        break;
      case 23:
        for (let i = 0; i < 3; i++)
          rect(w, x - 18, y - 12 + i * 3, 4 + (t % 4), 1);
        break;
      case 24:
        for (let i = 0; i < 3; i++)
          spark(cx - 15 + i * 16, cy - 49 + (i % 2) * 7 + bob);
        break;
      case 25:
        mark(["kkkkkk", "kyyyyk", "krrrrk", "kkkkkk"]);
        grasp(4);
        for (let i = 0; i < 4; i++)
          rect(yell, cx - 8 + i * 6, cy - 37 + ((clock + 4 * i) % 15), 2, 2);
        for (let i = 0; i < 2; i++) {
          const [u, v] = P(0.5 + ((t + i * 8) % 16) / 8, 0.95, 23 + i * 6);
          at(u - 4, v, [".yy..y", "ykyyyy", ".yy..y"]);
          rect(w, u + 3, v - 3 - (t % 4), 1, 2);
        }
        break;
    }
  }
  // Cache local sprites, using opaque pixels for taps on raised surfaces.
  const sprites = new Map(),
    hits = [];
  function furniture(f, lit = false) {
    const phase = lit && f.kind === 17 ? clock % 16 : 0;
    const key = [f.theme, f.kind, f.turn, lit, phase].join();
    let sprite = sprites.get(key);
    const [x, y] = xy(...mid(f));
    if (!sprite) {
      const c = surface(120, 104),
        ctx = c.getContext("2d");
      ctx.translate(60 - x, 68 - y);
      piece(ctx, f, lit, phase);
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
      if (
        pending &&
        !held &&
        (!action || action.kind === 8) &&
        guest.x + guest.y + 1 < depth(f)
      ) {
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
    positionVoice();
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
    clearTimeout(liftTimer);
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
      clearTimeout(liftTimer);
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
      if (ready()) {
        postpone();
        liftTimer = setTimeout(() => {
          if (!drag?.grab) return;

          resetAction();
          held ??= [p[0], p[1] + 18];
          draw();
          speak("拎起");
        }, 650);
        return;
      }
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
    if (drag.grab && !held) {
      clearTimeout(liftTimer);
      speak("拎起");
      resetAction();
      held = [p[0], p[1] + 10];
    }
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
      if (drag.grab && !held && guest) speak("戳戳");
      if (held && guest) {
        const f = hit(p);
        speak(f ? name(f) : "放下");
        if (f) startUse(f, [x, y]);
        else if (inside(x, y)) {
          guest.x = Math.floor(x);
          guest.y = Math.floor(y);
        }
      } else if (edit && !drag.moved) moveItem(p);
      else if (!drag.grab && !edit && !drag.moved && hit(p)) select(hit(p));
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
        : trial
          ? "测试版 · 购物不扣金币"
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
    clearVoice();
    resetAction();
    held = null;
    quantity = 1;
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
      ][f.kind] ??
        {
          27: [7.5, 2],
          28: [7, 7],
          29: [3, 7.5],
          30: [1.5, 5.5],
          31: [5.5, 0.5],
        }[f.kind] ?? [5, 5];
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
    const cost = edit.id || trial ? 0 : goods[edit.kind][1] * quantity;
    if (state.coins < cost) return;
    const items = state.items.filter((f) => f.id !== edit.id);
    items.push({ ...edit, id: edit.id || uid() });
    const label = name(edit);
    for (let i = 1; i < quantity; i++)
      items.push({ ...edit, id: uid(), placed: false });
    if (update({ ...state, items, coins: state.coins - cost }))
      status.textContent =
        label +
        " 已摆好" +
        (quantity > 1 ? " · 另 " + (quantity - 1) + " 件已收纳" : "");
  }
  function itemCard(f, owned) {
    const [label, price] = goods[f.kind];
    const b = B(label, () => select(f), "ph-card"),
      thumb = surface(100, 84);
    const [cx, cy] = xy(...mid(f));
    const context = thumb.getContext("2d");
    context.translate(50, 56);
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
    b.disabled = !trial && !owned && price > state.coins;
    return b;
  }
  function refresh() {
    roomButton.textContent = "小家 · " + ((state.roomId ?? 0) + 1) + " 号房 ▾";
    roomButton.disabled = !!edit;
    coins.textContent = trial ? "∞ 金币" : currency(state.coins);
    nav.replaceChildren();
    panel.replaceChildren();
    if (edit) {
      if (
        guest &&
        edit.id &&
        state.items.some(
          (o) =>
            o.id === edit.id &&
            o.placed &&
            (o.kind !== 8 || rugTiles(o).length),
        )
      )
        panel.append(
          B(
            "让小人互动",
            () => {
              const f = state.items.find((i) => i.id === edit.id);
              edit = null;
              startUse(f);
              refresh();
              speak(name(f));
            },
            "active",
          ),
        );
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
      if (!edit.id) {
        const step = el("div", "ph-quantity");
        const minus = B("减少数量", () => {
          quantity--;
          refresh();
        });
        const plus = B("增加数量", () => {
          quantity++;
          refresh();
        });
        minus.textContent = "−";
        plus.textContent = "＋";
        minus.disabled = quantity <= 1;
        plus.disabled =
          quantity >= 99 ||
          (!trial && (quantity + 1) * goods[edit.kind][1] > state.coins);
        step.append(minus, el("span", "", "购买 " + quantity + " 件"), plus);
        panel.append(step);
        if (quantity > 1)
          panel.append(
            el(
              "small",
              "ph-stock",
              "摆放 1 件，其余 " + (quantity - 1) + " 件收进「我的家具」",
            ),
          );
      }
      panel.append(
        B(
          edit.id
            ? "摆好"
            : trial
              ? "免费摆放"
              : "购买 · " + currency(goods[edit.kind][1] * quantity),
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
        const special = el("div", "ph-grid");
        goods.forEach((_, kind) => {
          if (kind < 12)
            grid.append(itemCard({ kind, x: 0, y: 0, theme, turn: 0 }, false));
          else if (Math.floor((kind - 12) / 5) === theme)
            special.append(
              itemCard({ kind, x: 0, y: 0, theme, turn: 0 }, false),
            );
        });
        panel.append(
          el("strong", "", themes[theme][0] + " · 特色家具"),
          special,
          el("strong", "", "基础家具"),
          grid,
        );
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
          const grid = el("div", "ph-grid");
          // Preserve the original finish IDs 0–6 in existing homes.
          const styles = [
            ...themes.slice(0, 3).map((t) => [t[0], 0]),
            ...finishes[key],
            [key === "wall" ? "江南花窗" : "青玉镶木", 0],
          ];
          styles.forEach(([label, price], i) => {
            const owned = !price || state.finishes?.[key]?.includes(i);
            const cost = trial || owned ? 0 : price;
            const card = B(
              label,
              () => {
                if (state.coins < cost) return;
                const inventory = { ...state.finishes };
                if (!owned) inventory[key] = [...(inventory[key] || []), i];
                if (
                  update({
                    ...state,
                    [key]: i,
                    coins: state.coins - cost,
                    finishes: inventory,
                  })
                )
                  status.textContent =
                    (owned ? "已使用" : "已购买并使用") + " · " + label;
              },
              "ph-card" + (state[key] === i ? " selected" : ""),
            );
            const swatch = surface(96, 54),
              sample = surface();
            room(
              sample,
              key === "wall" ? i : state.wall,
              key === "floor" ? i : state.floor,
            );
            swatch
              .getContext("2d")
              .drawImage(
                sample,
                ...(key === "wall" ? [186, 52] : [132, 164]),
                96,
                54,
                0,
                0,
                96,
                54,
              );
            card.replaceChildren(
              swatch,
              el("span", "", label),
              el(
                "small",
                "",
                state[key] === i
                  ? "使用中"
                  : owned
                    ? "使用"
                    : "购买 · " + price,
              ),
            );
            card.disabled = cost > state.coins;
            grid.append(card);
          });
          panel.append(grid);
        }
      } else {
        panel.append(el("strong", "", "邀请 QQ 秀入住 · 当前限一位"));
        if (guest && voice) {
          const button = B("小家气泡", voiceEditor, "ph-config");
          button.textContent = "小家气泡 · " + (ready() ? "已开启" : "设置");
          panel.append(button);
        }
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
  const chatter = setInterval(watchVoice, 1000);
  document.addEventListener("visibilitychange", clearVoice);
  function cleanup() {
    stopped = true;
    clearInterval(timer);
    clearInterval(chatter);
    document.removeEventListener("visibilitychange", clearVoice);
    clearVoice();
    settingsDialog?.close();
    pointers.clear();
  }
  return {
    cleanup,
    credit() {
      state = read();
      coins.textContent = trial ? "∞ 金币" : currency(state.coins);
      if (!edit) refresh();
    },
  };
}
