// One 40 × 56 pixel sprite, drawn back to front. No image requests.
// Base cut, matching bottom and shoes, then the three fabric colors.
const modernSets = {
  宽松连帽卫衣: [
    "卫衣",
    "工装裤",
    "运动鞋",
    "#7294bd",
    "#495569",
    "#f7e4c3",
  ],
  针织马甲: ["毛衣", "长裤", "皮鞋", "#bd8d63", "#5a4645", "#6d4436"],
  高领长风衣: ["西装", "长裤", "靴子", "#b38a62", "#343245", "#493640"],
  水手服: ["衬衫", "百褶裙", "皮鞋", "#fff7eb", "#35467c", "#423747"],
  吊带裙开衫: ["毛衣", "吊带裙摆", "皮鞋", "#f6e6cb", "#d47591", "#994d60"],
  兔耳毛绒睡衣: ["毛衣", "睡裤", "拖鞋", "#f2b8c7", "#f2b8c7", "#fff6ef"],
  浴袍: ["毛衣", "浴袍下摆", "拖鞋", "#b9dae7", "#b9dae7", "#679eb8"],
  围巾针织衫: ["毛衣", "长裤", "靴子", "#e7cba3", "#5c6580", "#895542"],
  猫咪连体睡衣: ["毛衣", "睡裤", "拖鞋", "#827a9e", "#827a9e", "#584f71"],
  奶油雪兔: ["毛衣", "加绒格裙", "雪地靴", "#fff1d9", "#bf7684", "#b97d69"],
  冬日可可: ["西装", "保暖长裤", "系带短靴", "#a87050", "#524453", "#634339"],
};
const classicSets = {
  银纹玄衣: [
    "窄袖劲装",
    "暗纹袍摆",
    "皂靴",
    "#353751",
    "#252338",
    "#282436",
  ],
  青竹长衫: [
    "交领长衫",
    "暗纹袍摆",
    "皂靴",
    "#a9d7c1",
    "#76aca0",
    "#426961",
  ],
  狐裘披风: [
    "云纹披风",
    "暗纹袍摆",
    "皂靴",
    "#813755",
    "#54354c",
    "#4a3141",
  ],
  红衣劲装: ["窄袖劲装", "束脚裤", "皂靴", "#cc423c", "#483448", "#352735"],
  云肩马面裙: [
    "广袖襦衫",
    "马面裙",
    "绣鞋",
    "#f3ddae",
    "#92444b",
    "#9b4958",
  ],
  飘带齐胸襦裙: [
    "广袖襦衫",
    "齐胸裙",
    "绣鞋",
    "#ffd5d6",
    "#ac8bc9",
    "#c57baa",
  ],
  汤泉浴衣: [
    "交领长衫",
    "暗纹袍摆",
    "绣鞋",
    "#eee8df",
    "#d2e3e3",
    "#968376",
  ],
  踏雪斗篷: [
    "云纹披风",
    "绣花长裙",
    "皂靴",
    "#6080ab",
    "#364675",
    "#483451",
  ],
  凤冠婚服: ["广袖襦衫", "马面裙", "绣鞋", "#cc303d", "#ad2035", "#98182d"],
};
function drawShow(
  canvas,
  wear,
  blink = false,
  edge = "",
  peek = false,
  pose = "",
  tick = 0,
) {
  const g = canvas.getContext("2d");
  g.clearRect(0, 0, 40, 56);
  const sleeping = pose === "sleep",
    resting = pose === "sit" || sleeping;
  g.save();
  if (resting) g.translate(0, 6);
  if (pose === "walk" && tick % 4 === 2) g.translate(0, -1);
  if (pose === "lift")
    g.translate(tick % 4 === 0 ? 1 : tick % 4 === 2 ? -1 : 0, -1);
  const ink = "#32283f",
    white = "#fffaf2";
  function tint(c, t) {
    const n = parseInt(c.slice(1), 16);
    return (
      "rgb(" +
      [16, 8, 0]
        .map((k) =>
          Math.round(
            ((n >> k) & 255) * (1 - Math.abs(t)) + (t > 0 ? 255 * t : 0),
          ),
        )
        .join(",") +
      ")"
    );
  }
  function r(c, x, y, w = 1, h = 1) {
    g.fillStyle = c;
    g.fillRect(x, y, w, h);
  }
  function block(c, x, y, w, h) {
    r(ink, x - 1, y, w + 2, h);
    r(ink, x, y - 1, w, h + 2);
    r(c, x, y, w, h);
  }
  function stamp(x, y, rows, palette) {
    rows.forEach((line, j) =>
      [...line].forEach((p, i) => {
        if (palette[p]) r(palette[p], x + i, y + j);
      }),
    );
  }
  const [
    [hair, h],
    [eye, e],
    [mouth, m],
    [acc, a],
    [style, s],
    [bottom, p],
    [shoe, b],
    [, skin],
  ] = Object.values(wear);
  const shirt = (modernSets[style] || classicSets[style])?.[0] || style,
    pants =
      {
        加绒格裙: "百褶裙",
        保暖长裤: "长裤",
        工装裤: "长裤",
        睡裤: "长裤",
        浴袍下摆: "短裤",
        吊带裙摆: "双层花边裙",
        马面裙: "绣花长裙",
        齐胸裙: "绣花长裙",
      }[bottom] || bottom;
  const hd = tint(h, -0.28),
    hl = tint(h, 0.27),
    sd = tint(s, -0.22),
    pd = tint(p, -0.24),
    bl = tint(b, 0.48),
    shadow = tint(skin, -0.12);
  const hairPaint = {
    k: ink,
    h,
    d: hd,
    l: hl,
    v: tint(h, -0.46),
    g: tint(h, 0.5),
    s,
    t: sd,
    w: white,
  };
  function mirror(x, y, rows, palette = hairPaint) {
    stamp(x, y, rows, palette);
    stamp(
      40 - x - rows[0].length,
      y,
      rows.map((row) => [...row].reverse().join("")),
      palette,
    );
  }
  if (hair === "人鱼波浪卷") {
    mirror(2, 11, [
      "......kkkkk",".....khhhhd","....khllhhd","....khhhhdv",
      "....khhhdvv","...khhhdvvv","..khhhdvvvd",".khllhdvvdd",
      ".klghhhdvdd",".khhlhhdddd",".kdhhlhhddd","..kddhhhdvd",
      "...kddhhdvd","...khhhhdvv","..khllhhddv",".khglhhdvvd",
      "khllhhdvvdd","khhhhdvvddd","kdhhhhdvddd",".kdhhlhhddd",
      "..kddhlhhdd","...kdhhhhdv","...khhhlhdv","..khhlghhdv",
      ".khhllhhdvd",".khhhhdvddk",".kdhhhdvdk.","..kdhhhdvk.",
      "...kkdhhhk.",".....kkdhhk",".......kkk.",
    ]);
  }
  if (hair === "狼尾") {
    // Short crown, layered nape, outward flicks behind the ears.
    r(hd, 10, 18, 20, 12);
    mirror(5, 19, [
      "..khhhhhhh",
      "..klhhhhhd",
      "..khhhhdhd",
      "..khhhddhd",
      ".khhhdhdhd",
      "khhdhhdhhd",
      ".kdhhdhhdd",
      "..khhdhhdd",
      "..khdhhddv",
      ".khhdhhdvd",
      "khhdhhdvdd",
      ".kdhhdvdhd",
      "..khdvdkhd",
      ".kddkkdk.k",
      "kkk..kk...",
    ]);
  }
  if (hair === "长直发") {
    block(hd, 7, 13, 26, 27);
    mirror(6, 19, [
      "khhdv",
      "khhdv",
      "klhdv",
      "klhdv",
      "klhdv",
      "khhdv",
      "khhdv",
      "khldv",
      "khldv",
      "khhdv",
      "khhdv",
      "khhdv",
      "khhdv",
      "khdhv",
      "khdhv",
      "khdhv",
      "khdhv",
      "kddhv",
      "kdddv",
      "kvvdv",
      "kdkvk",
      ".k.k.",
    ]);
  }
  if (hair === "马尾") {
    stamp(
      26,
      2,
      [
        "..kkkkk.......",
        ".khhhhlkk.....",
        "khhllhhhlk....",
        "khhdhhddhhk...",
        "khhdkkhhdhlk..",
        "kddk..khdhhk..",
        ".kk....khlhhk.",
        ".......khhlhk.",
        ".......khdhhlk",
        ".......khdhhlk",
        ".......khdhhlk",
        ".......khhdhk.",
        ".......khdhhlk",
        ".......khdhhlk",
        "......khhdhhlk",
        "......khhdhk..",
        "......khlhhk..",
        ".....khlhddk..",
        "....khhddhk...",
        "....khdhhk....",
        "...khhdhhk....",
        "...kddhhdhk...",
        "...kkdkdhhkk..",
        ".....k.kkdddk.",
        ".........kkk..",
      ],
      hairPaint,
    );
  }
  if (hair === "双马尾") {
    mirror(1, 10, [
      "...kkk....",
      "..ksssk...",
      "..kttskk..",
      ".khhhhhlk.",
      "khlhhddhk.",
      "khhhdhhhk.",
      "khlhdhlhk.",
      "khlhdhlhk.",
      "khlhdhhhk.",
      "khhhdhhk..",
      "khhdhhdk..",
      ".khhdhdk..",
      ".khhhdhk..",
      ".klhhdhk..",
      ".khhlhhk..",
      "..khhlhhk.",
      "..kdhhhhk.",
      "...kdhhhk.",
      "..kddhhdk.",
      "..khhdkk..",
      ".khhdkk...",
      "kddkk.....",
      ".kk.......",
    ]);
  }
  if (hair === "侧编发") block(hd, 8, 13, 24, 14);
  const han = ["交领长衫", "窄袖劲装", "广袖襦衫", "云纹披风"].includes(
    shirt,
  );
  const gold = "#ebbc69",
    jade = "#8cdac5",
    wine = "#bd4352";
  const silk = {
    ...hairPaint,
    g: gold,
    j: jade,
    f: wine,
    u: tint(h, 0.17),
  };
  if (hair === "玉冠束发" || hair === "半束披发") {
    const long = hair === "半束披发";
    block(hd, 7, 16, 26, long ? 26 : 18);
    mirror(
      5,
      21,
      [
        "..khdd",
        "..khhd",
        ".khlhd",
        ".khhdd",
        ".khdhd",
        "khlhdd",
        "khhhdd",
        "khhddd",
        "khdhdd",
        "khddhd",
        "khdhdd",
        "khhddd",
        ".khddd",
        "..kddk",
      ],
      silk,
    );
    if (long)
      mirror(
        4,
        32,
        [
          ".khhdd",
          ".klhdd",
          ".khhdd",
          "khhddd",
          "khddhd",
          "khdhdd",
          "khdhdd",
          "kdhdhv",
          "kdhdhv",
          "kdhddk",
          "kdkkdk",
          "kk..k.",
        ],
        silk,
      );
  }
  if (hair === "高马尾束带") {
    stamp(
      27,
      1,
      [
        "..kkkkkk....",
        ".khllhhhkk..",
        "khhhddhhhhk.",
        "khdkkkhhlhhk",
        "kk....khdhlk",
        "......khdhhk",
        "......khhdhk",
        ".....khlhdhk",
        ".....khhhddk",
        ".....khhddhk",
        ".....khhdhhk",
        ".....khdhhk.",
        ".....khdhhk.",
        ".....khhlhk.",
        ".....khhlhhk",
        ".....khhdhhk",
        ".....khdhhhk",
        ".....khdhhdk",
        ".....khhdhdk",
        ".....khhdhdk",
        ".....khhdhk.",
        "....khhdhdk.",
        "....khdhhk..",
        "...khdhhk...",
        "..khhdhk....",
        ".khdhdk.....",
        "kdhdk.......",
        "kkk.........",
      ],
      silk,
    );
    stamp(
      30,
      18,
      [
        "..khdhlhk",
        "..khdhlhk",
        "..khdhhdk",
        "..khhdhdk",
        "..khhddk.",
        ".khhddhk.",
        ".khlhdhk.",
        "khhhdhdk.",
        "khhdhdk..",
        "kdhhdk...",
        ".kddhk...",
        "..kkdk...",
        "....kk...",
      ],
      silk,
    );
    stamp(
      27,
      5,
      [
        "ggg......",
        "fffg.....",
        ".fffgg...",
        "...fffg..",
        ".....fffg",
        "...fff...",
        "..ff.....",
      ],
      silk,
    );
  }
  if (hair === "双环髻")
    mirror(
      3,
      2,
      [
        "..kkkkkk..",
        ".khhllhhk.",
        "khhdkkdhhk",
        "khlk..kdhk",
        "khhk..kdhk",
        "kdhhkkhhdk",
        ".kdhhhddk.",
        "..kkggkk..",
        "...fffg...",
        "..ff.ff...",
      ],
      silk,
    );
  if (!edge && han) {
    const pl = tint(p, 0.28),
      trim = tint(s, 0.32),
      tight = shirt === "窄袖劲装",
      wide = shirt === "广袖襦衫",
      cloak = shirt === "云纹披风";
    const palette = {
      k: ink,
      b,
      d: tint(b, -0.35),
      l: bl,
      w: white,
      g: gold,
      f: wine,
      p,
      dark: pd,
    };
    mirror(
      11,
      shoe === "皂靴" ? 45 : 49,
      shoe === "皂靴"
        ? [
            ".kkkkkkk",
            ".kgggggk",
            ".kbbbbbk",
            ".klbbbdk",
            ".klbbbdk",
            "kkbbbbdk",
            "kblbbbdk",
            "kddddddk",
            "kwwwwwwk",
            "kkkkkkkk",
          ]
        : [
            "..kkkkkk",
            ".kbbfgbk",
            "kblgfbbk",
            "kbbbbbdk",
            "kwwwwwwk",
            "kkkkkkkk",
          ],
      palette,
    );
    if (pants === "束脚裤") {
      for (const x of [12, 21]) {
        block(p, x, 40, 7, 6);
        r(pd, x + 4, 42, 3, 4);
        r(pl, x + 1, 43, 2);
        r(pd, x, 45, 7);
        if (shoe !== "皂靴") {
          block(pd, x + 1, 47, 5, 2);
          r(pl, x + 1, 48, 5);
        }
      }
    } else {
      const skirt = pants === "绣花长裙";
      for (let j = 0; j < 9; j++) {
        const left = 12 - Math.floor(j * (skirt ? 0.79 : 0.5));
        r(ink, left - 1, 41 + j, 42 - 2 * left);
        r(j === 8 ? pd : p, left, 41 + j, 40 - 2 * left);
        for (const n of [1, 5]) {
          const x = 16 + n - Math.floor(j * 0.34);
          r(pd, x, 41 + j);
          r(pl, x + 1, 41 + j);
        }
      }
      r(ink, skirt ? 6 : 8, 50, skirt ? 28 : 24);
      if (skirt) {
        mirror(8, 45, ["..w...", "wfgw..", ".wf..g", "g....w"], {
          w: white,
          g: gold,
          f: pl,
        });
        r(pl, 6, 48, 28);
      } else {
        r(gold, 9, 48, 22);
        r(p, 16, 42, 8, 7);
        r(pd, 15, 42, 1, 8);
        r(pd, 24, 42, 1, 8);
        stamp(17, 45, ["..gg..", ".g..g.", "gggggg"], { g: pl });
      }
    }
    block(tint(skin, -0.22), 17, 28, 6, 5);
    for (let j = 0; j < 9; j++) {
      const x = Math.max(11, 14 - j);
      r(ink, x - 1, 32 + j, 42 - x * 2);
      r(s, x, 32 + j, 40 - x * 2);
      r(sd, x, 32 + j, 2);
      r(trim, 38 - x, 32 + j, 2);
    }
    for (let j = 0; j < 6; j++) {
      r(sd, 14 + j, 32 + j, 4);
      r(white, 15 + j, 32 + j, 2);
      r(sd, 22 - j, 32 + j, 4);
      r(white, 22 - j, 32 + j, 2);
    }
    mirror(
      6,
      33,
      tight
        ? [
            "....kkk",
            "...ksst",
            "..kslst",
            "..kssst",
            "..kssst",
            "..ktttt",
            "..kgggg",
            "..ktttt",
            "..ktttt",
            "..kgggg",
            "...kcck",
            "...kkkk",
          ]
        : wide
          ? [
              "....kkk",
              "..kkssl",
              ".ksslsl",
              ".ksslsl",
              "kssslst",
              "kssslst",
              "klsssst",
              "klsssst",
              "ksslsst",
              "ksswsst",
              "kwwgwwt",
              "ksswsst",
              "ktttttt",
              "kgggggg",
              "kkkkkkk",
            ]
          : [
              "....kkk",
              "...kssl",
              "..kslsl",
              ".ksslsl",
              ".ksssst",
              ".klssst",
              ".ksssst",
              ".ksssst",
              ".kttttt",
              ".kggggg",
              ".kwwwww",
              "..kkkkk",
            ],
      { k: ink, s, t: sd, l: trim, g: gold, c: skin, w: white },
    );
    if (wide)
      mirror(
        4,
        36,
        [
          ".kss",
          "kssl",
          "ksls",
          "ksls",
          "kssl",
          "kssl",
          "ksls",
          "kssl",
          "kwws",
          "ktts",
          "kggg",
          ".kkk",
        ],
        { k: ink, s, l: trim, w: white, g: gold, t: sd },
      );
    if (cloak) {
      mirror(
        6,
        31,
        [
          "......kkk",
          "....kkwww",
          "...kwwwwg",
          "..kwwggss",
          ".kwwgssst",
          "kwgsssstt",
          "ksssttstt",
          "ksggstsst",
          "kgssgssst",
          "kssgggsst",
          "ksssttsst",
          "ksssttsst",
          "ktttttttt",
          "kkkkkkkkk",
        ],
        { k: ink, s, t: sd, g: gold, w: white },
      );
    }
    if (!wide)
      mirror(cloak ? 6 : 8, cloak ? 44 : 43, ["kccck", ".kkk."], {
        k: ink,
        c: skin,
      });
    r(ink, 12, 39, 16, 3);
    r(tight ? pd : sd, 12, 40, 16);
    r(gold, 18, 39, 4, 3);
    r(jade, 19, 40, 2);
    if (wide || cloak) {
      r(wine, 21, 42, 2, 5);
      r(gold, 21, 46, 2);
    } else if (!tight) {
      r(gold, 25, 41, 1, 4);
      block(jade, 24, 45, 3, 2);
    }
  } else if (!edge) {
    // Keep the head and back hair fixed while making room for the neck.
    g.save();
    g.translate(0, 4);
    for (const x of [12, 21]) {
      block(bottom === "加绒格裙" ? "#594458" : skin, x + 1, 39, 5, 8);
      const shoePaint = {
        k: ink,
        b,
        l: bl,
        d: tint(b, -0.3),
        w: white,
        s: skin,
        g: "#e8bb67",
      };
      const foot =
        shoe === "靴子"
          ? [
              ".kkkkkkk.",
              ".kbbbbbk.",
              ".kldddgk.",
              ".klbbbbk.",
              ".kbbbbdk.",
              ".klddddk.",
              "kbbbbbdk.",
              "kbbbbbdk.",
              "kddddddk.",
              "kkk..kkk.",
            ]
          : shoe === "运动鞋"
            ? [
                "..kkkkk..",
                ".kbwwbbk.",
                "kbbwbbdk.",
                "kllbbbdk.",
                "kwwwwwwk.",
                "kkkkkkkk.",
              ]
            : shoe === "皮鞋"
              ? [
                  ".kkkkkkk.",
                  "kbbllbbk.",
                  "kbbbbbdk.",
                  "kddddddk.",
                  "kkkkkkkk.",
                ]
              : [
                  ".ksssssk.",
                  "kbbllbbk.",
                  "kbbbbbkk.",
                  "kddddddk.",
                  "kkkkkkkk.",
                ];
      stamp(
        x - 1,
        52 - foot.length,
        x === 12 ? foot : foot.map((v) => [...v].reverse().join("")),
        shoePaint,
      );
    }
    const pl = tint(p, 0.27);
    if (pants === "双层花边裙") {
      for (let j = 0; j < 8; j++) {
        const x = 11 - Math.floor(j * 0.55);
        r(ink, x - 1, 38 + j, 42 - x * 2);
        r(j === 4 ? pd : p, x, 38 + j, 40 - x * 2);
      }
      for (let i = 0; i < 6; i++) {
        const x = 8 + i * 4;
        r(pd, x, 42, 1, 3);
        r(pl, x + 1, 43, 1, 2);
        stamp(x, 45, ["wwlw", "kwwk", ".kk."], { w: white, l: pl, k: ink });
      }
      for (let i = 0; i < 5; i++)
        stamp(10 + i * 4, 39, ["dlpp", "dlpp", "lwwl", ".dd."], {
          d: pd,
          l: pl,
          p,
          w: white,
        });
    } else if (pants === "百褶裙") {
      block(p, 11, 37, 18, 5);
      block(p, 10, 40, 20, 3);
      for (let i = 12; i < 30; i += 4) {
        r(pd, i, 39, 1, 5);
        r(pl, i + 1, 40, 1, 3);
      }
      r(pl, 10, 43, 20);
    } else
      for (const x of [12, 21]) {
        const height = pants === "长裤" ? 9 : 5;
        block(p, x, 37, 7, height);
        r(pd, x + 5, 37, 2, height);
        r(pl, x, 36 + height, 7);
        r(pl, x + 1, 39, 1, 2);
        r(pd, x + 2, 40, 2);
        if (height === 9) {
          r(pd, x + 1, 43, 3);
          r(pd, x, 44, 2);
          r(pd, x, 46, 7);
        }
      }
    for (const x of [8, 27]) {
      block(skin, x, 36, 5, 4);
      block(s, x, 30, 5, 7);
      r(sd, x, 35, 5, 2);
      r(white, x + 1, 36, 3);
    }
    // Build the neck first, then wrap the collar over it.
    const neck = tint(skin, -0.24);
    r(ink, 16, 25, 8, 6);
    r(neck, 17, 26, 6, 5);
    r(shadow, 18, 28, 4, 3);
    const trim = tint(s, 0.25);
    for (const [y, inset] of [
      [27, 13],
      [28, 11],
      [29, 9],
      [30, 9],
    ]) {
      for (let x = inset; x < 17; x++) {
        const tone = x === inset || (y < 30 && x === inset + 1) ? ink : sd;
        r(tone, x, y);
        r(tone, 39 - x, y);
      }
    }
    pair(ink, 10, 29, 2);
    pair(ink, 12, 28, 2);
    pair(ink, 13, 27, 2);
    r(s, 11, 30, 18, 8);
    pair(ink, 11, 32, 1, 6);
    r(ink, 12, 38, 16);
    r(sd, 12, 37, 16);
    r(sd, 26, 31, 2, 6);
    function pair(c, x, y, w, h = 1) {
      r(c, x, y, w, h);
      r(c, 40 - x - w, y, w, h);
    }
    if (shirt === "卫衣") {
      pair(ink, 11, 26, 5);
      pair(ink, 10, 27, 7, 4);
      pair(sd, 11, 27, 5, 3);
      pair(trim, 12, 27, 3);
      pair(s, 12, 28, 4, 2);
      pair(s, 13, 30, 5);
      pair(sd, 15, 31, 4);
      r(sd, 18, 32, 4);
      for (const x of [17, 22]) r(white, x, 31, 1, 4);
      r(sd, 16, 36, 8);
    } else if (shirt === "毛衣") {
      pair(sd, 14, 27, 3, 3);
      pair(trim, 15, 28, 2, 2);
      r(sd, 16, 30, 8, 2);
      r(trim, 17, 30, 6);
      for (let x = 13; x < 27; x += 3) {
        r(white, x, 33);
        r(white, x + 1, 34);
      }
      r(sd, 12, 36, 16);
    } else {
      const suit = shirt === "西装";
      r(suit ? white : sd, 18, 30, 4, 8);
      for (let y = 31; y < 38; y += 3) r(ink, 20, y);
      pair(sd, 13, 29, 4, 3);
      for (let j = 0; j < 4; j++) {
        pair(suit ? sd : tint(s, -0.14), 13 + j, 30 + j, 4);
        pair(suit ? white : trim, 14 + j, 28 + j, 3);
      }
      if (suit) {
        r("#ad375b", 19, 31, 2, 6);
        r(sd, 15, 34, 2, 3);
      }
    }
    pair(trim, 9, 31, 2, 1);
    pair(sd, 9, 34, 2);
    pair(trim, 9, 36, 3);
    if (shirt === "卫衣") {
      r(sd, 15, 36, 10);
      pair(sd, 14, 37, 2);
      r(trim, 16, 36, 8);
      pair("#e8bb67", 17, 31, 1);
    } else if (shirt === "衬衫") {
      r(sd, 22, 34, 4);
      r(trim, 22, 35, 4);
      r(sd, 23, 36, 2);
    } else if (shirt === "毛衣") {
      for (let j = 12; j < 28; j += 2) r(sd, j, 37);
      pair(trim, 12, 32, 2);
    } else {
      r(white, 23, 34, 3);
      r("#efc275", 23, 32);
      r("#f16272", 19, 31, 2);
    }
    if (pants === "背带裤") {
      for (const x of [14, 24]) {
        r(p, x, 29, 2, 8);
        r("#ffcd59", x, 34, 2, 2);
      }
      r(p, 14, 35, 12, 4);
      r(pd, 17, 36, 6, 3);
      r(pl, 18, 37, 4);
      r("#ffcd59", 19, 38, 2);
    }
    if (pants === "双层花边裙") {
      r(pd, 12, 38, 16);
      stamp(16, 37, ["ll...ll", "lpwgwpl", "dd.w.dd", "..w.w.."], {
        l: pl,
        p,
        d: pd,
        w: white,
        g: "#ffcd59",
      });
    }
    g.restore();
  }
  // Details follow the selected pieces even after a partial change.
  if (!edge) {
    const cloth = {
      k: ink,
      s,
      d: sd,
      l: tint(s, 0.44),
      p,
      b: pd,
      t: tint(p, 0.43),
      w: white,
      g: "#ffcf69",
      a: "#e75560",
      v: "#37436b",
      j: "#497f77",
    };
    const trim = (x, y, ...rows) => mirror(x, y, rows, cloth);
    const motif = (x, y, ...rows) => stamp(x, y, rows, cloth);
    if (bottom === "工装裤")
      trim(11, 44, "kkkkk", "ktttk", "kpbpk", "kpppk", "kbbbk");
    if (bottom === "睡裤") trim(12, 47, ".t...t.", "ttttttt", "wwwwwww");
    if (bottom === "吊带裙摆")
      trim(12, 44, "..w...w.", ".wgw.wgw", "..w...w.");
    if (bottom === "浴袍下摆") {
      block(p, 11, 42, 18, 5);
      r(pd, 11, 46, 18);
      r(white, 12, 45, 16);
      r(pd, 17, 42, 2, 5);
    }
    if (bottom === "马面裙") {
      r(pd, 15, 42, 10, 7);
      r(p, 16, 42, 8, 7);
      trim(
        10,
        43,
        ".g..g....g",
        ".g..g...gg",
        ".g..g..g.g",
        "ggggg.g.g.",
        "g..gg..g.g",
        "gggggggggg",
      );
    }
    if (bottom === "齐胸裙")
      trim(
        10,
        42,
        "...t.pppt.",
        "...tppppt.",
        "..tppppt.p",
        "..tppppt.p",
        ".tppppt.pp",
        ".tppppt.pp",
        "twwwwwwwww",
      );
    if (bottom === "加绒格裙") {
      trim(10, 44, "btpbptpbpt","btpbptpbpt","ttwttwttwt","btpbptpbpt");
    }
    if (bottom === "保暖长裤") trim(12, 45, "btppppb","btppppb","bbbbbbb","tpppppb");
    if (shoe === "雪地靴" || shoe === "系带短靴") {
      mirror(11, 48, shoe === "雪地靴"
        ? [".kwwwwwk.", "kwwlwwwwk", "kllbbbbdk", ".klbbbbdk", "klbbbbbdk", "kbbbbbbdk", "kdddddddk", ".kkkkkkk."]
        : [".kkkkkkk.", ".kdbwbdk.", ".kbwbwdk.", ".kdbwbdk.", "klbwbwdk.", "kbbbbbdk.", "kddddddk.", ".kkkkkk.."],
        {k:ink,b,l:bl,d:tint(b,-.3),w:white});
    }
    switch (style) {
      case "奶油雪兔":
        trim(6, 32,
          "....kkwwwlllll","..kkwwlwwwwwww",".klsssdssssssd","klssssdlllllld",
          "klssssdssssssd","ksssssdssssssg","kdssssdldddddd","ksssssdssssssd",
          "klssssdssllssg","kwwlwwdslddssd",".kwwwkdssssssd","..kkkklwwlwwww",
          "......kkkkkkkk");
        mirror(10, 30, ["..kkrrrrrr","kkrllrrrll","krlrrrrrrr",".kdrrrllrr","..kddddddd",
          "....klrd..","....krrd..","....krrd..","...kwwwk..","...kwlwk..","....kkk..."],
          {k:ink,r:"#f18ca0",l:"#ffc4cd",d:"#bb5068",w:white});
        break;
      case "冬日可可":
        trim(7, 33, ".kkldssssddww","kllldslssddww","klssdsslsddss",
          "klssdssslsdss","klssdssssdsss","ksssdsssssssd","ksssdsssdsssd",
          "ksssdkdddsssd","kddsdksssdssd","kllldksssdsdd","kkkkkdssssssd",
          "....kdssssssd","....kdssssssd","....kdddddddd",".....kkkkkkkk");
        motif(17, 37,"kgwwgk","......","......","kgwwgk","......","......","kgwwgk");
        mirror(11, 30, ["..kkwwwww",".kvvavvav","kvvvaavav","kwwwwwwww",".kavvvavv","..kkkkkkk"],cloth);
        motif(13,35,"vavv","vavv","wwww","vavv","vavv","w.w.");
        break;
      case "宽松连帽卫衣":
        trim(
          7,
          33,
          ".kkkkdss...s.",
          "klllsdsll..w.",
          "klsssdsss..w.",
          "klsssds..s.w.",
          "kssssds....g.",
          "kdsssds..dddd",
          "kddddd..dssss",
          ".kkkkk.dsssss",
        );
        break;
      case "针织马甲":
        trim(
          8,
          34,
          ".wwwdsll.wwk",
          "wwwwdssl..ww",
          "www.dsssl..k",
          "www.dlsdsl.l",
          "www.dsldlsss",
          "www.dslgldsl",
          "lll.dldslsdl",
          "www.dsssssss",
        );
        trim(13, 41, "dldldld");
        break;
      case "高领长风衣":
        trim(
          10,
          33,
          "..dlllkkkk",
          "..dslldkkk",
          "..dssldkkk",
          "..dsllldkk",
          "..dssldkkk",
          "..dssldkkk",
          "..dsgsdk.k",
          "..dsssdkkk",
          "..dsgsdk.k",
          "..dsssdkkk",
          "..dslssdk.",
          "..dslssdk.",
          ".kdslssdk.",
          ".kdslssdk.",
          "..kkkkkkk.",
        );
        break;
      case "水手服":
        trim(
          12,
          33,
          "vvvvv...",
          "vwwvvv..",
          "vvvwvvv.",
          "ssvvwvvv",
          "ssssvvvv",
          "ssssssvv",
        );
        trim(8, 39, "vvvvv", "wwwww", "vvvvv");
        motif(16, 37, "aa....aa", "aaaaaaaa", "kkaaaakk", ".aa..aa.");
        break;
      case "吊带裙开衫":
        trim(
          12,
          34,
          "ssdlpp..",
          "ssdlwppp",
          "ssdlpppp",
          "ssdlpppp",
          "ssdlpppp",
          "ssdlpppp",
          "ssdlgppp",
          "ssdlpppp",
        );
        break;
      case "兔耳毛绒睡衣":
      case "猫咪连体睡衣":
        trim(8, 39, "wwwww", "lwlwl", "wwwww");
        trim(
          15,
          34,
          "...www",
          "..wwww",
          ".wwwwd",
          ".wwwww",
          "wwwwwd",
          "wwwwww",
          ".wwwwd",
          "..wwww",
        );
        if (style === "猫咪连体睡衣")
          motif(
            29,
            38,
            "....kkk",
            "....kwk",
            "....klk",
            "....ksk",
            "...kssk",
            "..kssk.",
            "kkssk..",
            "sssk...",
            "kkk....",
          );
        break;
      case "浴袍":
      case "汤泉浴衣":
        trim(
          13,
          33,
          "wwl....",
          ".wwl...",
          "..wwl..",
          "...wwl.",
          "....wwl",
          ".....ww",
        );
        r(sd, 13, 39, 14, 3);
        r(white, 13, 39, 14);
        motif(
          15,
          39,
          ".www..ww.",
          ".ldwwwdl.",
          "..llwll..",
          "..ld.ld..",
          ".lw..ld..",
          ".ld...w..",
        );
        break;
      case "围巾针织衫":
        trim(
          12,
          32,
          "..kkkkkk",
          ".kaaaaaa",
          "kaggaaaa",
          "kaaaagga",
          ".kkkkkkk",
        );
        motif(
          13,
          36,
          "kaaaak",
          "kggggk",
          "kaaaak",
          "kaaaak",
          "kggggk",
          "kaaaak",
          ".w.ww.",
        );
        trim(8, 37, ".l.l.", "l.l.l", ".l.l.");
        break;
      case "银纹玄衣":
        trim(
          9,
          34,
          "..l.l...w..",
          "..lw.l...w.",
          "..l.l.l...w",
          "..w..l...w.",
          ".ll.....w..",
        );
        trim(
          11,
          43,
          "...l..w..",
          "..l..l.w.",
          "..w...l..",
          ".l.l...l.",
          "l...lllll",
        );
        break;
      case "青竹长衫":
        motif(
          11,
          40,
          "......j..",
          "..jj..j..",
          "...jjj.jj",
          ".....jjj.",
          "....j....",
          ".jj.j.j..",
          "...jjj...",
          "...j.....",
          "..j......",
        );
        trim(9, 36, ".j..j", ".jjj.", "..j..");
        break;
      case "狐裘披风":
        trim(
          6,
          32,
          "....wwwwl.....",
          "..wwwwwwwl....",
          ".wwlwwwwwwwl..",
          "kwlwwwwwlwwwww",
          "kwwwwlw..lwwwl",
          ".wlwl.....lwl.",
          ".wd.......w...",
        );
        motif(18, 36, ".gg.", "gaag", ".gg.");
        break;
      case "红衣劲装":
        trim(8, 36, "kkkkk", "ggggg", "kkkkk", "kdddk", "ggggg");
        r(ink, 13, 39, 14, 3);
        block("#f6b741", 19, 39, 2, 2);
        motif(11, 40, ".gaaa", "..aad", ".aad.", ".ad..", "aa...", "d....");
        break;
      case "云肩马面裙":
        trim(
          7,
          33,
          "...jjjjgg....",
          "..jggjjjjgg..",
          ".jgwgjwgjjjgg",
          "..jgjjjjjwgjj",
          "...g..jgjjjjg",
          ".......g.jgj.",
          "..........g..",
        );
        break;
      case "飘带齐胸襦裙":
        r(pd, 13, 36, 14, 6);
        r(white, 13, 37, 14);
        r(p, 13, 38, 14, 4);
        trim(
          4,
          36,
          "...wwll.........",
          "..wll......aa..g",
          ".wll.......laaaa",
          ".wl.........laaa",
          ".wl........al...",
          "..wl......al....",
          "...wlllllal.....",
          "....lllaal......",
          "......al........",
          ".....al.........",
        );
        break;
      case "踏雪斗篷":
        trim(
          8,
          32,
          "..wwwwwwwwww",
          ".wlssssssllw",
          "wlsswssssssl",
          "wsswwwsslllw",
          "wlsswssllwws",
          "wsssssllwsss",
          "wllssllw....",
          "wsslllw.....",
          "wllwww......",
        );
        motif(18, 35, "gggg", "gwwg", ".gg.");
        break;
      case "凤冠婚服":
        trim(
          7,
          33,
          "...ggggkk....",
          "..ggsgsggk...",
          ".ggsgwgsagk..",
          "..ggsgsgkagk.",
          "...ggggk.agkk",
          "....ggk...agg",
          "....g......gg",
        );
        trim(6, 41, ".gggggg", "..gsgsg", "..ggggg");
        break;
    }
  }

  g.save();
  if (sleeping) {
    blink = true;
    g.translate(0, Math.round(1 - Math.cos((tick * Math.PI) / 9)));
  }
  // Hair silhouette and face.
  block(h, 7, 9, 26, 14);
  block(h, 9, 6, 22, 10);
  block(h, 13, 4, 14, 9);
  r(h, 8, 9, 24, 6);
  r(h, 10, 6, 20, 5);
  if (hair === "短卷发")
    for (const x of [6, 11, 17, 23, 28])
      block(h, x, x === 6 || x === 28 ? 10 : 5, 6, 5);
  for (const x of [6, 30]) block(shadow, x, 19, 4, 5);
  block(skin, 9, 14, 22, 11);
  // A stepped jaw with a warm shadow below the cheeks.
  [10, 11, 12, 14, 16, 18].forEach((x, j) => {
    r(ink, x - 1, 25 + j, 42 - 2 * x);
    if (j === 5) r(ink, 16, 30, 8);
    if (j < 5) {
      r(shadow, x, 25 + j, 40 - 2 * x);
      if (j < 4) r(skin, x + 1, 25 + j, 38 - 2 * x);
    }
  });
  r(shadow, 10, 14, 20, 2);
  for (const x of [10, 26]) r("#ed9a92", x, 23, 4, 2);
  r(h, 8, 10, 24, 5);
  // Lower contour of the fringe, one entry per pixel column.
  const fringe = {
    双丸子头: [9,6,3,1,2,3,3,2,1,3,3,3,3,3,3,1,2,3,3,2,1,3,6,9],
    人鱼波浪卷: [10,7,4,3,3,2,2,1,1,0,0,0,0,0,1,1,2,2,3,3,3,4,7,10],
    偏分短发: [6,4,2,1,0,0,0,1,2,3,4,2,3,4,3,2,1,3,3,2,1,2,4,6],
    玉冠束发: [
      8, 5, 3, 2, 2, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 2, 2, 3, 5,
      8,
    ],
    高马尾束带: [
      8, 6, 3, 4, 2, 3, 3, 2, 2, 1, 1, 0, 0, 1, 2, 2, 3, 1, 2, 3, 4, 4, 6,
      8,
    ],
    半束披发: [
      9, 6, 4, 4, 3, 3, 2, 2, 2, 1, 1, 0, 1, 1, 2, 2, 2, 3, 3, 3, 4, 4, 6,
      9,
    ],
    双环髻: [
      9, 6, 4, 4, 3, 3, 2, 2, 3, 3, 3, 3, 3, 2, 2, 2, 3, 3, 3, 4, 4, 4, 6,
      9,
    ],
    碎发: [
      9, 7, 5, 4, 3, 2, 3, 3, 2, 1, 2, 3, 5, 3, 2, 3, 1, 2, 3, 3, 4, 5, 5,
      8,
    ],
    狼尾: [
      10, 8, 5, 5, 3, 2, 3, 2, 1, 1, 0, 1, 2, 3, 5, 3, 1, 1, 2, 3, 4, 5, 8,
      10,
    ],
    马尾: [
      8, 6, 4, 5, 4, 3, 3, 2, 2, 1, 1, 0, 0, 0, 0, 1, 2, 2, 3, 3, 4, 5, 6,
      8,
    ],
    双马尾: [
      9, 6, 4, 4, 3, 3, 3, 2, 3, 3, 3, 3, 2, 3, 3, 3, 3, 2, 3, 3, 4, 4, 6,
      9,
    ],
    长直发: [
      11, 10, 5, 4, 4, 4, 4, 4, 3, 4, 4, 4, 4, 4, 4, 4, 3, 4, 4, 4, 4, 5,
      10, 11,
    ],
    短卷发: [
      7, 6, 4, 5, 5, 4, 3, 4, 4, 3, 2, 3, 4, 4, 3, 2, 3, 4, 5, 5, 4, 5, 6,
      7,
    ],
    侧编发: [
      9, 7, 5, 4, 4, 4, 3, 3, 3, 2, 2, 2, 1, 1, 0, 0, 1, 2, 2, 3, 4, 5, 6,
      9,
    ],
  }[hair];
  fringe.forEach((n, i) => {
    r(h, i + 8, 12, 1, n + 1);
    r(hd, i + 8, 13 + n);
    r(ink, i + 8, 14 + n);
    if (i > 0 && n > fringe[i - 1] + 1) r(hd, i + 8, 12 + n, 1, 2);
  });
  const shine = hair === "侧编发" || hair === "马尾";
  stamp(
    10,
    7,
    shine
      ? [
          "..........llh",
          ".......lllh..",
          "....lllgh....",
          "..lllgh......",
          "lllh.........",
        ]
      : [
          ".....llll....",
          "..llghhh..l..",
          ".lghh..l.....",
          "lh..l........",
        ],
    hairPaint,
  );
  stamp(24, 8, [".ll...", "..hgl.", "....ll"], hairPaint);
  if (hair === "双丸子头") {
    mirror(1, 0, [
      "...kkkkkk...",".kkhhllhhkk.","khhlgghhhddk","khlghhhddhdk",
      "khhhhddhhldk","kdhddhhllhhk","kddhhhllhhd.","kdhhhhhdppp.",
      ".kdhddppwp..","..kkppwpp...","...p.p......","..p..p......",
    ], { ...hairPaint, p: "#f2829e" });
  }
  if (hair === "偏分短发") {
    stamp(9, 1, [
      "........kkkkkk.....",".....kkkhhllhhkk...","..kkkhhhlghhhhhdkk.",
      ".khhhdhhhhhhllhhhhh","khhhdvhhllghhhhhhhd","hhhdvdhlghhhhhhddhh",
      "hldvdhlhhhhhdddhhhh","ldvdhhhhhhhhhhhlghh","dvdhhhhhhllghhhhlhh",
      "vdhhhhllhhhhhhhhhhh",
    ], hairPaint);
  }
  if (hair === "人鱼波浪卷") {
    mirror(6, 6, [".........hhhd",".....hhllhhdv","...hlgghhhdvh",
      "..hlhhhhhhdhh",".hhhhllhhdhhh",".hhlghhddhhhh","hhlhhddhhhhhh",
      "hhhddhh......","hhdhh........","lhh..........","ghh..........",
      "hhd..........","dhh..........","kdhh.........",".kdhk........"], hairPaint);
  }
  if (hair === "狼尾" || hair === "碎发") {
    stamp(
      12,
      1,
      hair === "狼尾"
        ? ["........kkk", "..kk..kkhk.", ".khhkkhhk..", "..khhhhhhh."]
        : [".kkk....", "..khk.kk", "...khkhk", "...hhhhh"],
      hairPaint,
    );
    mirror(4, 11, [
      ".k..",
      "khkk",
      ".khh",
      "..kh",
      ".khh",
      "khhd",
      ".khd",
      "..kd",
    ]);
    if (hair === "狼尾") {
      stamp(
        16,
        5,
        ["....dd", "...ddh", "..ddhh", ".ddhh.", "dhhh.."],
        hairPaint,
      );
      mirror(7, 16, [
        "khhd",
        "khhd",
        "khdk",
        "khd.",
        "khd.",
        "kd..",
        "k...",
      ]);
    }
  }
  if (hair === "短卷发") {
    mirror(5, 12, [
      "..kk.",
      ".khlh",
      "khhhd",
      "khddh",
      ".kdhh",
      ".khld",
      ".khhd",
      "..kk.",
    ]);
    stamp(
      14,
      4,
      [".kkk...kkk.", "khhhkkkhhhk", "khlhhkhhlhh", ".kdhhhhdhh."],
      hairPaint,
    );
  }
  if (hair === "长直发")
    mirror(7, 14, [
      "khhd",
      "klhd",
      "khhd",
      "khhd",
      "khhd",
      "khhd",
      "khhd",
      "khd.",
      "khd.",
      "khd.",
      "khd.",
      "khd.",
      "kdd.",
      "kd..",
      "k...",
    ]);
  if (hair === "侧编发") {
    stamp(
      27,
      17,
      [
        "....khhd",
        "....khld",
        "....khhd",
        "....khd.",
        "...khhd.",
        "...khd..",
        "..khhd..",
        ".khhd...",
      ],
      hairPaint,
    );
    for (let i = 0; i < (edge ? 2 : 4); i++)
      stamp(
        28 - (i % 2),
        24 + i * 3,
        [".khhddk", "khlhhdk", "kdhhhlk", ".kddhhk", "..kkdk."],
        hairPaint,
      );
    if (!edge)
      stamp(
        26,
        36,
        [
          "ss..ss",
          "stwwts",
          ".skks.",
          "skhlks",
          ".khdk.",
          "khdhk.",
          ".kk.k.",
        ],
        hairPaint,
      );
    stamp(8, 12, ["w...w", ".w.w.", "..w..", ".w.w.", "w...w"], hairPaint);
  }
  for (const x of [13, 23]) {
    if (blink || eye === "眯眯眼") {
      r(ink, x, 21, 4);
      r(e, x + 1, 20, 2);
      r(ink, x === 13 ? x - 1 : x + 4, 20);
      continue;
    }
    if (eye === "桃花眼" || eye === "丹凤眼") {
      if (x === 13) mirror(11, 17, eye === "桃花眼"
        ? [".k.....","k.kkkk.",".kkdddk",".kwwdek",".deewlk",".delll.","..ddd.."]
        : [".......","k......",".kkk...","..kkkkk","..dwedk","...del.","....k.."],
        { k: ink, e, w: white, d: tint(e, -0.35), l: tint(e, 0.5) });
      continue;
    }
    if (eye === "豆豆眼") {
      block(e, x + 1, 20, 2, 2);
      r(white, x + 1, 20);
      r(tint(e, 0.35), x + 2, 21);
      continue;
    }
    const iris =
      eye === "星星眼"
        ? [".kkk.", "keeek", "kewek", "ewwwe", "dewed", ".ddd."]
        : eye === "下垂眼"
          ? ["..kkk", ".kddd", "kweed", "keeld", ".dlll", "..dd."]
          : [".kkk.", "kwddd", "kweed", "keelw", "kllld", ".ddd."];
    stamp(
      x - 1,
      18,
      x === 23 ? iris.map((v) => [...v].reverse().join("")) : iris,
      {
        k: ink,
        e,
        w: white,
        d: tint(e, -0.35),
        l: tint(e, 0.45),
      },
    );
    if (eye === "下垂眼") r(ink, x === 13 ? x - 2 : x + 4, 20);
    if (eye === "圆眼") r(ink, x === 13 ? x + 4 : x - 2, 19, 1, 4);
  }
  stamp(
    17,
    24,
    {
      嘟嘟嘴: [".k.k.", "..dmk", ".kmk."],
      勾唇笑: ["....k", "...k.", "kkk.."],
      微笑: ["k...k", ".kkk."],
      猫猫嘴: ["k.k.k", ".k.k."],
      撇嘴: [".kkk.", "k...k"],
      露虎牙: ["kkkkk", "kwmdk", "kmmmk", ".kkk."],
      惊讶: [".kkk.", ".kdk.", ".kmk.", ".kkk."],
    }[mouth],
    { k: ink, w: white, m, d: tint(m, -0.35) },
  );
  if (["微笑", "猫猫嘴", "撇嘴"].includes(mouth))
    r(m, 19, mouth === "撇嘴" ? 24 : 25);
  const detail = {
    k: ink,
    a,
    d: tint(a, -0.32),
    l: tint(a, 0.37),
    w: white,
    g: "#ffcf75",
    p: "#f599a2",
  };
  if (hair === "高马尾束带")
    stamp(
      28,
      3,
      [
        "ggff.......",
        ".ggff......",
        "..ggff.....",
        "...ggff....",
        "....ffgg...",
        ".....fffg..",
        "......fffg.",
        ".......gffg",
        ".......g..f",
        "........g..",
        "........ff.",
        ".........f.",
      ],
      silk,
    );
  if (hair === "玉冠束发") {
    stamp(
      13,
      0,
      [
        "....kkkkkk....",
        "...khllllhk...",
        "...khdhhddk...",
        "...kggggggk...",
        "ggggjwwwwjgggg",
        "...kgjjjjgk...",
        "....kkkkkk....",
      ],
      silk,
    );
  }
  if (hair === "半束披发" || hair === "玉冠束发") {
    mirror(
      7,
      13,
      [
        ".khh",
        ".khl",
        ".khh",
        ".khd",
        ".khd",
        ".khd",
        ".khd",
        ".khk",
        ".kdk",
        "khd.",
        "kd..",
        "k...",
      ],
      silk,
    );
  }
  if (hair === "双环髻") {
    mirror(
      3,
      10,
      [
        "..fwwf.",
        ".wfggfw",
        "..wffw.",
        "...g...",
        "...w...",
        "...g...",
        "...f...",
        "...f...",
      ],
      silk,
    );
  }
  if (hair === "半束披发") {
    stamp(8, 8, [".......gg", "....gjg..", ".gjg.....", "j........"], silk);
    mirror(
      5,
      22,
      [
        "khhd",
        "klhd",
        "khhd",
        "khhd",
        "khdk",
        "khd.",
        "khk.",
        "khd.",
        "khd.",
        ".kd.",
        ".k..",
      ],
      silk,
    );
  }
  if (acc === "步摇")
    stamp(
      26,
      6,
      [
        ".....ggww",
        "...ggwaaw",
        "..g.waala",
        ".g...wadw",
        "g....wg.g",
        "......a.g",
        "......g.a",
        "......w.g",
        "......a.w",
        "........a",
        "........a",
      ],
      detail,
    );
  if (acc === "花钿") stamp(18, 16, [".a.", "ala", ".a."], detail);
  if (acc === "猫耳")
    mirror(
      7,
      1,
      [
        ".kk......",
        "klakk....",
        "klhaak...",
        "klapaak..",
        "kapppakk.",
        "kappppak.",
        "kdppppddk",
        "kdddddkkk",
      ],
      { ...detail, h: a },
    );
  if (acc === "毛绒耳罩") {
    r(ink,12,2,16); r(a,11,3,18,2); r(detail.l,14,3,12);
    mirror(2, 3, ["........kkk","......kklaa",".....klakkk","....klak...",
      "...klak....","...kak.....","..klak.....","..kak......","..kak......",
      "..kak......","..kak......","..kak......",".kkwkk.....","kwlllwk....",
      "kwlaaawk...","kwalaladk..","kwlaaadk...","kwllladk...","kwlaaadk...",
      ".kwlldk....","..kkwk....."],detail);
  }
  if (acc === "毛球针织帽") {
    mirror(4, 0, [".............kkk","............kwww","...........kwlww","........kkkkwwlw",
      ".....kkkaladkwww","....kalaaaladkkk","...kalaadlaadlaa","..kalaaadlaadlaa",
      "..klaaaadlaadlaa",".klaaaadlaaadlaa",".kdddddddddddddd","klllllllllllllll",
      "kalaalaalaalaala","kadaadaadaadaada","kddddddddddddddd",".kkkkkkkkkkkkkkk"],detail);
    stamp(26,11,[".www.","wwgww",".www."],detail);
  }
  if (acc === "耳机") {
    r(ink, 12, 3, 16);
    r(a, 11, 4, 18, 2);
    r(detail.l, 14, 4, 12);
    mirror(
      4,
      5,
      [
        ".....kkka",
        "....kaalk",
        "...kalk..",
        "..kalk...",
        "..kak....",
        "..kak....",
        "..kak....",
        "..kak....",
        "..kak....",
        "..kak....",
        ".kkkkk...",
        "klllaak..",
        "klaaakk..",
        "klaaadk..",
        "kawawdk..",
        "kaawadk..",
        "kaaaadk..",
        "kdaaadk..",
        ".kdddk...",
        "..kkk....",
      ],
      detail,
    );
  }
  if (acc === "蝴蝶结")
    stamp(
      22,
      4,
      [
        "kkk......kkk",
        "klakk..kkalk",
        "klaaakkaaalk",
        "kaddaggaaddk",
        "kaadaggadaak",
        "kdakkkkkkadk",
        "kkkd....dkkk",
        "..da....ad..",
        ".ad......da.",
      ],
      detail,
    );
  if (acc === "眼镜") {
    mirror(
      9,
      17,
      [
        "..aaaaaaa.",
        "kaaw....ak",
        "ka......ak",
        ".a......a.",
        ".a......a.",
        ".a......a.",
        "..adddda..",
      ],
      detail,
    );
    r(a, 18, 20, 4);
    r(detail.l, 19, 20, 2);
  }
  if (acc === "腮红") mirror(10, 23, [".aaaa", "alal.", "aaa.."], detail);
  if (style === "兔耳毛绒睡衣" || style === "猫咪连体睡衣") {
    const cap = {
      k: ink,
      s,
      d: sd,
      l: tint(s, 0.5),
      w: white,
      a: "#e78799",
    };
    g.clearRect(8, 0, 24, 5);
    r(ink, 12, 3, 16, 2);
    r(cap.l, 13, 4, 14);
    mirror(
      4,
      4,
      [
        "........kkkkkkkk",
        "......kkllllllll",
        "....kkllssssssss",
        "...klsssdddddddd",
        "..klssddkkkkkkkk",
        ".klssdkk........",
        ".klldk..........",
        "klssk...........",
        "klssk...........",
        "klsdk...........",
        "klsdk...........",
        "klsdk...........",
        "klsdk...........",
        "kssdk...........",
        "kssdk...........",
        "kssdk...........",
        "kssdk...........",
        "kssdk...........",
        "kdddk...........",
        ".kkk............",
      ],
      cap,
    );
    if (style === "兔耳毛绒睡衣")
      mirror(
        6,
        0,
        [
          "..kkkk...",
          ".klllk...",
          "klssssk..",
          "klsaask..",
          "klssaask.",
          ".kssaask.",
          ".kdssassk",
          "..kdssssk",
          "...kddddk",
        ],
        cap,
      );
    else
      mirror(
        5,
        1,
        [
          ".kk......",
          ".klk.....",
          ".kslk....",
          ".ksask...",
          ".ksaask..",
          "klsaaask.",
          "klssssssk",
          "kssdddssk",
        ],
        cap,
      );
  }
  if (style === "凤冠婚服") {
    const gold = {
      k: "#7c3827",
      g: "#efac32",
      w: "#fff0a1",
      a: "#c62642",
      j: "#6fd4bd",
    };
    mirror(
      5,
      1,
      [
        "..............k",
        ".....kgk.....kg",
        "..kgk.g...g.kgw",
        "...gwggk.gwgkga",
        "..kgggggggjggga",
        "...kgakgggwgggw",
        "..ggggggkgkgkgg",
        ".kgwgaggggggggg",
        "..gkgkgkgkgkgkg",
        "..g.g..........",
        "..w.g..........",
        "..g.w..........",
        "..a.g..........",
        "..a.a..........",
        "....a..........",
      ],
      gold,
    );
  }

  g.restore();
  if (edge) {
    // Reuse the dressed head only. Pivot it above a fixed shoulder and grip.
    const head = document.createElement("canvas");
    head.width = 40;
    head.height = 56;
    head.getContext("2d").drawImage(canvas, 0, 0);
    g.clearRect(0, 0, 40, 56);
    g.save();
    if (edge === "right") {
      g.translate(40, 0);
      g.scale(-1, 1);
    }
    g.translate(12, 0);
    g.beginPath();
    g.rect(0, 0, 28, 56);
    g.clip();
    const reach = peek ? 2 : 0;
    for (let i = 0; i < 13; i++) {
      const w = 12 - Math.floor((i * i) / 14);
      r(ink, 0, 34 + i, w);
      r(i < 6 ? sd : s, 0, 34 + i, w - 1);
    }
    r(ink, 0, 47, 2);
    r(shadow, 1, 34, 5, 4);
    r(skin, 2, 37, 4);
    if (han || shirt === "西装" || shirt === "衬衫") {
      r(white, 4, 38, 4, 2);
      r(white, 4, 40, 2);
      r(sd, 6, 41, 2);
    }
    g.save();
    g.imageSmoothingEnabled = false;
    g.translate(8 + reach, 23);
    g.rotate(peek ? 0.3 : 0.22);
    g.drawImage(head, -20, -16);
    g.restore();
    // Raised fingers curl over the edge. The lower sleeve bends back.
    r(ink, 0, 8, 3, 6);
    r(sd, 0, 9, 2, 4);
    r(ink, 2, 39, 8, 5);
    r(ink, 3, 38, 6);
    r(ink, 3, 44, 6);
    r(s, 3, 39, 6, 5);
    r(sd, 3, 43, 6);
    r(sd, 6, 39, 1, 4);
    const fingers = [
      "kkkkk..",
      "hssssk.",
      "ssssssk",
      "ddsssdk",
      "sssssk.",
      "ddsssdk",
      "ssssssk",
      "dddddk.",
      "kkkkk..",
    ];
    const palette = {
      k: ink,
      h: tint(skin, 0.45),
      s: skin,
      d: tint(skin, -0.23),
    };
    stamp(0, 11, fingers, palette);
    stamp(0, 37, [...fingers].reverse(), palette);
    g.restore();
  }
  // Articulate the limbs on the same pixel grid as the wardrobe.
  if (pose && !edge) {
    const cloth = {
      k: ink,
      s,
      d: sd,
      l: tint(s, 0.35),
      f: skin,
      h: shadow,
      w: white,
      b,
      c: bl,
      v: tint(b, -0.33),
      p,
      t: pd,
      u: tint(p, 0.32),
      g: gold,
    };
    const robe = han && pants !== "束脚裤";
    const skirt = robe || pants.includes("裙") || bottom === "浴袍下摆";
    const short = pants === "短裤" || (skirt && bottom !== "加绒格裙");
    const high = ["靴子","皂靴","雪地靴","系带短靴"].includes(shoe);
    const sole = shoe === "运动鞋" ? white : cloth.v;
    if (resting) {
      // Knees bend forward, soles face the viewer, hands rest on the lap.
      g.clearRect(0, 43, 40, 14);
      block(pd, 11, 42, 18, 5);
      mirror(
        9,
        41,
        ["..kkkkkkk", "..kuuuupk", ".kupppppt", ".kppppppt", ".kttttttt"],
        cloth,
      );
      if (skirt) {
        r(p, 12, 42, 16, 3);
        r(robe ? gold : white, 12, 44, 16);
        mirror(12, 42, [".t..u...", ".t..u..."], cloth);
      }
      mirror(
        7,
        38,
        [
          ".kllssk..",
          ".kssssk..",
          ".kssddkk.",
          ".kddkffhk",
          "..kkkffhk",
          ".....kkk.",
        ],
        cloth,
      );
      mirror(
        9,
        43,
        [
          "..kkkkkk.",
          ".kbccbbk.",
          "kbbbbbbbk",
          "kvvvvvvvk",
          "kvccvccvk",
          ".kvvvvvk.",
          "..kkkkk..",
        ],
        cloth,
      );
      if (sleeping) {
        const rise = Math.floor(tick / 3) % 6;
        const z = (x, y) =>
          stamp(
            x,
            y,
            [
              "wwwww.",
              "kkkkkw",
              "...kw.",
              "..kw..",
              ".kw...",
              "kkkkkw",
              ".wwwww",
            ],
            { k: "#596587", w: white },
          );
        z(33, -1 - rise);
        if (rise < 4) z(30, 7 - rise);
      }
    } else {
      const lift = pose === "lift";
      const stride = (lift ? [1, 0, -1, 0] : [0, 1, 1, 0, 0, -1, -1, 0])[
        tick % (lift ? 4 : 8)
      ];
      const cut = robe ? 50 : skirt ? 48 : 45;
      g.clearRect(0, cut, 40, 56 - cut);
      if (lift && robe) {
        g.clearRect(0, 45, 12, 5);
        g.clearRect(28, 45, 12, 5);
        mirror(11, 45, ["k", "k", "k", "k", "k"], cloth);
      }
      for (const side of [-1, 1]) {
        const swing = stride * side;
        const raised = swing > 0;
        const outward = lift
          ? raised
            ? 5
            : 2
          : swing === 0
            ? 0
            : raised
              ? 2
              : -1;
        const x = (side < 0 ? 12 : 21) + side * outward;
        const y = 50 - (raised ? (lift ? 4 : 2) : lift ? 1 : 0);
        // Segment the knee and shin so lifted boots stay attached.
        if (raised && lift && !skirt) {
          block(short ? skin : p, side < 0 ? 9 : 24, 44, 7, 3);
        }
        if (!robe) {
          for (let j = cut; j <= y + 1; j++) {
            const left =
              x -
              side *
                Math.round(
                  (outward * Math.max(0, y - j)) / Math.max(1, y - cut + 1),
                );
            const tone = high && j >= y - 3 ? b : bottom === "加绒格裙" ? "#594458" : short ? skin : p;
            r(ink, left - 1, j, 9);
            r(tone, left, j, 7);
            r(tone === b ? cloth.v : short ? shadow : pd, left + 5, j, 2);
          }
        }
        const shoeRows = [
          ".kkkkkkk.",
          "kbbccbbbk",
          "kbbbbbbvk",
          "kvvvvvvvk",
          "kwwwwwwwk",
          ".kkkkkkk.",
        ];
        if (shoe === "雪地靴") shoeRows[0] = "kzzzzzzzk";
        if (shoe === "系带短靴") shoeRows[1] = "kbbzczbbk";
        if (shoe === "拖鞋") shoeRows[1] = "kffffffhk";
        if (shoe === "绣鞋") shoeRows[2] = "kbbgwgbvk";
        stamp(x - 1, y, shoeRows, { ...cloth, w: sole, z: white });
        g.save();
        if (side > 0) {
          g.translate(40, 0);
          g.scale(-1, 1);
        }
        if (lift) {
          // Above the elbow the sleeve stays attached to the shoulder.
          g.clearRect(0, 35, 12, 10);
          stamp(
            4,
            34,
            [
              "....kkkkk",
              "...klsssk",
              "..klssssk",
              ".kssssdkk",
              "kssssdkk.",
              "kddddk...",
              "kkkkk....",
            ],
            cloth,
          );
          if (raised)
            stamp(
              0,
              33,
              [
                ".kkk.....",
                "kfffkk...",
                "kffhkskk.",
                ".kkkdlssk",
                "...kddssk",
                "....kkksk",
                ".......kk",
              ],
              cloth,
            );
          else
            stamp(
              2,
              38,
              ["..ksssk", ".kdddk.", "kfffk..", "kffhk..", ".kkk..."],
              cloth,
            );
        } else if (swing !== 0) {
          const reach = raised ? 1 : -1;
          if (!han) {
            g.clearRect(6, 37, 7, 8);
            r(ink, 7, 37, 7);
            r(s, 8, 37, 5);
            r(ink, 12, 38, 1, 7);
          }
          stamp(
            7 + reach,
            raised ? 37 : 38,
            [
              ".kllssk",
              ".kssssk",
              ".ksssdk",
              ".kddddk",
              ".kfffhk",
              ".khhhhk",
              "..kkkk.",
            ],
            cloth,
          );
        }
        g.restore();
      }
      if (lift) {
        const yy = 24 + (tick % 3);
        mirror(1, yy, [".ww..", "...ww", ".....", "ww..."], cloth);
      }
    }
  }
  g.restore();
}

export { modernSets, classicSets, drawShow };
