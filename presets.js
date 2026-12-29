"use strict";
// Public, curated vocabulary only. Keep existing indexes stable for older links.
const AUTH = "https://github.com/kingmenHuang";
const REPO = AUTH + "/ai-atlas";
const SITE = "https://kingmenhuang.github.io/ai-atlas/";
const en = typeof document !== "undefined" && document.documentElement.lang === "en";
const palettes = [
  ["极夜星云", "#95eaff", "#c6a8ff", ["#50bfff", "#6dfbff", "#4e79ff", "#9e73ff", "#ff97d9", "#ffdcbd"]],
  ["琉璃海", "#95ffe2", "#68bbff", ["#27c3ff", "#86ffed", "#3edad0", "#446aff", "#9ffff1", "#f8edd9"]],
  ["落日熔金", "#ffdb8a", "#ffab9a", ["#fa682e", "#ffb559", "#de3f68", "#ff8069", "#ffe9be", "#ffb989"]],
  ["紫藤花火", "#ecbeff", "#feb4d9", ["#a764ed", "#f19dff", "#6a6dff", "#e95ebe", "#ffaaba", "#ffffda"]],
];

if (en)
  ["Midnight", "Sea Glass", "Sunset", "Wisteria"].forEach((name, i) => {
    palettes[i][0] = name;
  });
const phrases = en
  ? [
      [
        "One More Take",
        "Even my final draft got a sequel.",
        "The Alchemist",
        "One last tweak, then just one more.",
      ],
      [
        "First Light",
        "A working draft lights up the next step.",
        "The Maker",
        "Try it first. Then make it yours.",
      ],
      [
        "Tell Me More",
        "Every answer opens another sky.",
        "The Stargazer",
        "The best part is the next question.",
      ],
      [
        "Go Time",
        "An idea at sunrise. A prototype by lunch.",
        "The Starter",
        "I build while the spark is fresh.",
      ],
      ["What Else?", "One more path before I choose.", "The Scout", "I leave room for surprise."],
      ["Step by Step", "What once felt far away is in reach.", "The Voyager", "Small steps still count."],
      [
        "Take a Look",
        "A second glance changes the view.",
        "The Observer",
        "I catch the details in the margins.",
      ],
      ["Keep Going", "Some ideas outlast the stars.", "The Night Owl", "Curiosity keeps its own hours."],
      [
        "Begin Again",
        "Every detour gave me a new star.",
        "The Explorer",
        "A fresh start is still a step forward.",
      ],
      ["Show Me", "A little story makes a big idea click.", "The Translator", "Now let me try it myself."],
      [
        "Autopilot",
        "I saved the good hours for what I love.",
        "The Wizard",
        "Yesterday I automated today.",
      ],
      ["Imagine", "A universe can start with a what if.", "The Dreamer", "First, name the impossible."],
    ]
  : [
      ["再改一版", "今年的终稿，也有了续集。", "迭代炼金师", "终稿的尽头，还有终稿。"],
      ["先跑起来", "把第一步走完，第二步自然就有了。", "原型玩家", "有了第一版，才知道下一步。"],
      ["展开说说", "一个问题，常常通往下一片宇宙。", "星际研究员", "答案里还藏着一个问题。"],
      ["直接开始", "想法刚冒头，第一版已经在路上了。", "行动派", "今天的灵感，今天动手。"],
      ["还有别的", "再多看一种可能，才舍得做决定。", "可能性收藏家", "选项里总该有一个惊喜。"],
      ["一步一步", "从看不懂到做得出，我走了很远。", "长线筑梦人", "小小的进步也值得记下来。"],
      ["帮我看看", "换个角度，常常就看见了答案。", "细节观察员", "多一双眼睛，多一份安心。"],
      ["继续继续", "灵感来了，我和星星都不急着睡。", "灵感追光者", "好奇心没有下班时间。"],
      ["重新再来", "绕过的路，也让我认得更多星星。", "重启工程师", "重来也可以是一种前进。"],
      ["举个例子", "把抽象的事，装进一个小故事里。", "故事翻译官", "听懂了，还想亲手试一遍。"],
      ["自动执行", "我想把时间留给真正想做的事。", "自动化魔法师", "重复的工作，交给昨天的我。"],
      ["想象一下", "从一句如果开始，宇宙就有了轮廓。", "平行宇宙设计师", "先给还不存在的东西取个名字。"],
    ];
const defaults = () => ({ answer: 0, palette: 0, font: 0, style: 0 });
function decodeSky(hash) {
  const old = /^#s1-([0-5])([0-3])$/.exec(hash);
  if (old) return { ...defaults(), answer: +old[1], palette: +old[2] };
  const match = /^#v1-([0-9ab])([0-3])([01])([0-9a-z])$/.exec(hash);
  if (!match) return null;
  return {
    answer: parseInt(match[1], 36),
    palette: +match[2],
    font: +match[3],
    style: parseInt(match[4], 36),
  };
}
function encodeSky(s) {
  const n = [s.answer, s.palette, s.font, s.style];
  if (!n.every((x, i) => Number.isInteger(x) && x >= 0 && x < [phrases.length, palettes.length, 2, 36][i]))
    throw Error("Invalid preset");
  return "#v1-" + n.map((x) => x.toString(36)).join("");
}
const inkFamily = (s) => (en ? (s.font ? "AtlasHand" : "AtlasRoman") : s.font ? "AtlasBrush" : "AtlasSong");
