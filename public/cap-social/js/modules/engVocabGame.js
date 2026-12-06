/**
 * 4000 單字分級背誦、SM-2 間隔重複（SRS）、趣味闖關遊戲與段落故事記憶館（engVocabGame.js）
 * 匯出：EngVocabGame
 * 規範：純靜態 ES6 模組、零 Inline CSS、零 <style>、零 Emoji、純 SVG 與語意化 DOM、繁體中文（台灣）
 * 效能設計：針對 4,000+ 單字採取快取篩選與分頁渲染（每頁 24 筆），確保切換零卡頓
 */

import { engAudio, splitEnglishSentences } from "./engAudio.js";
import { createFourColorChoiceGrid, attachDigitShortcuts } from "./gamification.js";

const SVG_NS = "http://www.w3.org/2000/svg";
const STORY_BADGE_STORAGE_KEY = "cap_eng_story_badges_v1";
const SFX_PREF_STORAGE_KEY = "cap_eng_sfx_enabled_v1";

function createHtmlEl(tag, className = "", text = "") {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (text !== "") el.textContent = text;
  return el;
}

function createSvgEl(tag, attrs = {}) {
  const el = document.createElementNS(SVG_NS, tag);
  for (const [key, val] of Object.entries(attrs)) {
    if (val !== undefined && val !== null) {
      el.setAttribute(key, String(val));
    }
  }
  return el;
}

/**
 * 輕量 Web Audio API 遊戲微音效合成器（安全降級、不依賴外部音檔）
 */
class VocabSfxEngine {
  constructor() {
    this.enabled = true;
    this._ctx = null;
    try {
      const saved = window.localStorage.getItem(SFX_PREF_STORAGE_KEY);
      if (saved === "false") this.enabled = false;
    } catch (_err) {
      // 忽略瀏覽器隱私模式儲存限制
    }
  }

  toggle() {
    this.enabled = !this.enabled;
    try {
      window.localStorage.setItem(SFX_PREF_STORAGE_KEY, String(this.enabled));
    } catch (_err) {
      // 忽略儲存限制
    }
    if (this.enabled) {
      this.playClick();
    }
    return this.enabled;
  }

  _getContext() {
    if (!this.enabled || typeof window === "undefined") return null;
    try {
      if (!this._ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return null;
        this._ctx = new AudioCtx();
      }
      if (this._ctx.state === "suspended" && typeof this._ctx.resume === "function") {
        this._ctx.resume().catch(() => {});
      }
      return this._ctx;
    } catch (_err) {
      return null;
    }
  }

  _tone(freq, startOffset, duration, type = "sine", peakGain = 0.08, endFreq = null) {
    const ctx = this._getContext();
    if (!ctx) return;
    try {
      const now = ctx.currentTime + startOffset;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (endFreq && endFreq > 0) {
        osc.frequency.exponentialRampToValueAtTime(endFreq, now + duration);
      }
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(peakGain, now + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    } catch (_err) {
      // 瀏覽器音訊限制時靜默降級
    }
  }

  playClick() {
    this._tone(540, 0, 0.055, "triangle", 0.045, 680);
  }

  playCorrect(combo = 1) {
    const step = Math.min(8, Math.max(0, Number(combo) - 1));
    const base = 523.25 * Math.pow(1.045, step);
    this._tone(base, 0, 0.11, "sine", 0.08);
    this._tone(base * 1.25, 0.075, 0.16, "sine", 0.085);
  }

  playCrit() {
    this._tone(523.25, 0, 0.11, "triangle", 0.09);
    this._tone(659.25, 0.055, 0.12, "triangle", 0.095);
    this._tone(783.99, 0.11, 0.14, "sine", 0.1);
    this._tone(1046.5, 0.165, 0.24, "sine", 0.1);
  }

  playWrong() {
    this._tone(220, 0, 0.14, "triangle", 0.08, 155);
    this._tone(165, 0.09, 0.16, "sine", 0.06, 130);
  }

  playVictory() {
    const notes = [523.25, 587.33, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      this._tone(n, idx * 0.085, idx === notes.length - 1 ? 0.32 : 0.14, "sine", 0.085);
    });
  }
}

const VOCAB_BOSS_ROSTER = [
  {
    level: 1,
    id: "vocab_boss_lv1",
    name: "迷霧守衛",
    subtitle: "Level 1 基礎 1200 字守門將",
    titleEarned: "迷霧破陣見習官",
    maxHp: 100,
    taunt: "「先過我這關基本字彙陣，才談得上縱橫會考戰場！」",
    defeatQuote: "「基礎字彙已然穩固，前方高頻試煉正等著你！」",
    emblem: "mist_guard"
  },
  {
    level: 2,
    id: "vocab_boss_lv2",
    name: "高頻騎士",
    subtitle: "Level 2 會考高頻 2000 字鐵衛",
    titleEarned: "高頻騎士破陣者",
    maxHp: 120,
    taunt: "「會考閱讀與聽力陷阱重重，搭配詞與音義分辨可得接招了！」",
    defeatQuote: "「高頻詞彙與語境搭配無懈可擊，騎士為你開路！」",
    emblem: "freq_knight"
  },
  {
    level: 3,
    id: "vocab_boss_lv3",
    name: "素養詞靈",
    subtitle: "Level 3 素養進階 3000 字策靈",
    titleEarned: "素養詞靈征服者",
    maxHp: 140,
    taunt: "「長難單字與跨領域短文交錯，沒拆解詞根可別想輕易識破！」",
    defeatQuote: "「詞根拆解與語境推論神乎其技，素養試煉過關！」",
    emblem: "lit_spirit"
  },
  {
    level: 4,
    id: "vocab_boss_lv4",
    name: "終極詞宗",
    subtitle: "Level 4 銜接挑戰 4000 字宗師",
    titleEarned: "四千單字無雙宗師",
    maxHp: 160,
    taunt: "「形似字、進階搭配詞與詞族變體齊發，敢來挑戰詞彙巔峰嗎？」",
    defeatQuote: "「字根、詞族與易混辨析登峰造極，終極詞宗甘拜下風！」",
    emblem: "lex_master"
  }
];

const LEVEL_ADV_RECOMMENDATIONS = {
  2: {
    heading: "Lv.2 會考高頻 2000 字・進階記憶推薦",
    summary: "會考閱讀測驗與克漏字最常考高頻動詞搭配與形似字陷阱，別只死背中文，用遊戲建立語感與搭配反射！",
    tip: "推薦先用「易混字與搭配詞排雷」建立精準度，再挑戰「高頻騎士」奪雙倍 XP。"
  },
  3: {
    heading: "Lv.3 素養進階 3000 字・進階記憶推薦",
    summary: "進入長字與素養長文關鍵區！善用字首／字根積木（例如 en-、con-、-ment）和故事段落脈絡，記憶速度翻倍。",
    tip: "推薦啟動「字塊拼圖解碼」打開字根透視鏡，或至「故事闖關模式」一次串記整篇字彙。"
  },
  4: {
    heading: "Lv.4 銜接挑戰 4000 字・進階記憶推薦",
    summary: "高中銜接字彙強調詞族衍生（名詞／動詞／形容詞變化）與近義形似辨析，透過實戰對決才能記牢不混淆。",
    tip: "推薦挑戰「終極詞宗」或「易混字排雷」，把最易錯的長難字直接收入錯字特訓。"
  }
};

const COMMON_PREFIX_MAP = [
  { affix: "trans", meaning: "跨越、轉換" },
  { affix: "inter", meaning: "在……之間、互相" },
  { affix: "super", meaning: "超越、極度" },
  { affix: "under", meaning: "在……之下、不足" },
  { affix: "over", meaning: "過度、跨越" },
  { affix: "multi", meaning: "多重的" },
  { affix: "micro", meaning: "微小的" },
  { affix: "anti", meaning: "反對、對抗" },
  { affix: "auto", meaning: "自動、自我" },
  { affix: "semi", meaning: "一半、半個" },
  { affix: "tele", meaning: "遠距離" },
  { affix: "post", meaning: "在……之後" },
  { affix: "fore", meaning: "在……之前" },
  { affix: "pre", meaning: "預先、在前" },
  { affix: "pro", meaning: "向前、贊成" },
  { affix: "con", meaning: "共同、一起" },
  { affix: "com", meaning: "共同、一起" },
  { affix: "dis", meaning: "否定、分開" },
  { affix: "mis", meaning: "錯誤地" },
  { affix: "sub", meaning: "在……下方" },
  { affix: "out", meaning: "向外、勝過" },
  { affix: "un", meaning: "不、相反" },
  { affix: "re", meaning: "再次、回頭" },
  { affix: "en", meaning: "使成為……" },
  { affix: "im", meaning: "向內、否定" },
  { affix: "in", meaning: "向內、否定" },
  { affix: "ex", meaning: "向外、前任" },
  { affix: "de", meaning: "向下、去除" }
];

const COMMON_SUFFIX_MAP = [
  { affix: "ation", meaning: "名詞字尾（動作／狀態）" },
  { affix: "ition", meaning: "名詞字尾（過程／結果）" },
  { affix: "ment", meaning: "名詞字尾（行為／結果）" },
  { affix: "ness", meaning: "抽象名詞字尾（性質）" },
  { affix: "tion", meaning: "名詞字尾（行為／概念）" },
  { affix: "sion", meaning: "名詞字尾（行為／狀態）" },
  { affix: "able", meaning: "形容詞字尾（可……的）" },
  { affix: "ible", meaning: "形容詞字尾（能……的）" },
  { affix: "less", meaning: "形容詞字尾（無……的）" },
  { affix: "ful", meaning: "形容詞字尾（充滿……的）" },
  { affix: "ous", meaning: "形容詞字尾（具有……性質）" },
  { affix: "ive", meaning: "形容詞字尾（傾向……的）" },
  { affix: "ent", meaning: "形容詞／名詞字尾" },
  { affix: "ant", meaning: "形容詞／名詞字尾" },
  { affix: "ize", meaning: "動詞字尾（使……化）" },
  { affix: "ify", meaning: "動詞字尾（使成為）" },
  { affix: "ity", meaning: "名詞字尾（性質／程度）" },
  { affix: "ary", meaning: "形容詞／名詞字尾" },
  { affix: "ory", meaning: "名詞／形容詞字尾" },
  { affix: "ly", meaning: "副詞字尾（……地）" },
  { affix: "er", meaning: "執行者／比較級字尾" },
  { affix: "or", meaning: "執行者名詞字尾" },
  { affix: "al", meaning: "形容詞字尾（……的）" },
  { affix: "ic", meaning: "形容詞字尾（……的）" }
];

const FALLBACK_VOCAB_DATA = {
  levels: [
    { level: 1, band: "1200", name: "Level 1 基礎核心 1200 字" },
    { level: 2, band: "2000", name: "Level 2 會考高頻 2000 字" },
    { level: 3, band: "3000", name: "Level 3 素養進階 3000 字" },
    { level: 4, band: "4000", name: "Level 4 銜接挑戰 4000 字" }
  ],
  words: [
    {
      id: "VOC-DEMO-1",
      word: "schedule",
      phonetic: "/ˈskɛdʒul/",
      pos: "n.",
      level: 1,
      levelBand: "1200",
      theme: "校園學習",
      grade: 7,
      zhMeaning: "時間表；課表；行程",
      collocations: ["check the schedule", "on schedule"],
      confusableWords: ["school", "scheme"],
      exampleEn: "Every morning, Mina checks her schedule before leaving home.",
      exampleZh: "每天早上，米娜出門前都會檢查她的課表。",
      clozeSentence: "Every morning, Mina checks her ____ before leaving home.",
      paragraphId: "PARA-DEMO-1"
    },
    {
      id: "VOC-DEMO-2",
      word: "umbrella",
      phonetic: "/ʌmˈbrɛlə/",
      pos: "n.",
      level: 1,
      levelBand: "1200",
      theme: "家庭生活",
      grade: 7,
      zhMeaning: "雨傘",
      collocations: ["carry an umbrella", "open an umbrella"],
      exampleEn: "She always carries an umbrella when the sky looks dark.",
      exampleZh: "當天色陰暗時，她總是會帶一把傘。",
      clozeSentence: "She always carries an ____ when the sky looks dark.",
      paragraphId: "PARA-DEMO-1"
    },
    {
      id: "VOC-DEMO-3",
      word: "environment",
      phonetic: "/ɪnˈvaɪrənmənt/",
      pos: "n.",
      level: 2,
      levelBand: "2000",
      theme: "健康自然",
      grade: 8,
      zhMeaning: "環境",
      collocations: ["protect the environment", "natural environment"],
      confusableWords: ["government", "development", "equipment"],
      wordFamily: ["environmental", "environmentally"],
      wordBreakdown: {
        parts: [
          { text: "en-", meaning: "進入、包圍" },
          { text: "viron", meaning: "周圍（circle）" },
          { text: "-ment", meaning: "名詞字尾（狀態／場所）" }
        ],
        summary: "包圍在四周的空間，即「環境」。"
      },
      memoryTip: "en-（包圍）+ viron（周圍）+ -ment（名詞）= 周圍包圍著我們的環境。",
      exampleEn: "Recycling plastic bottles helps protect our environment.",
      exampleZh: "回收塑膠瓶有助於保護我們的環境。",
      clozeSentence: "Recycling plastic bottles helps protect our ____.",
      paragraphId: "PARA-DEMO-1"
    },
    {
      id: "VOC-DEMO-4",
      word: "convenient",
      phonetic: "/kənˈvinjənt/",
      pos: "adj.",
      level: 2,
      levelBand: "2000",
      theme: "交通旅遊",
      grade: 8,
      zhMeaning: "方便的；便利的",
      collocations: ["convenient store", "be convenient for"],
      confusableWords: ["confident", "content", "constant"],
      wordFamily: ["convenience", "conveniently", "inconvenient"],
      wordBreakdown: {
        parts: [
          { text: "con-", meaning: "共同、一起" },
          { text: "ven", meaning: "來到（come）" },
          { text: "-ient", meaning: "形容詞字尾" }
        ],
        summary: "各路線一起匯集到面前，自然「便利、方便」。"
      },
      memoryTip: "記住人不能當 convenient 的主詞，要寫 It is convenient for me to...！",
      exampleEn: "Taking the MRT to school is very convenient for students.",
      exampleZh: "搭捷運上學對學生來說非常方便。",
      clozeSentence: "Taking the MRT to school is very ____ for students.",
      paragraphId: "PARA-DEMO-1"
    },
    {
      id: "VOC-DEMO-5",
      word: "encourage",
      phonetic: "/ɪnˈkɝɪdʒ/",
      pos: "v.",
      level: 3,
      levelBand: "3000",
      theme: "校園學習",
      grade: 9,
      zhMeaning: "鼓勵；激勵",
      collocations: ["encourage someone to V", "encourage students"],
      confusableWords: ["discourage", "courage", "courtesy"],
      wordFamily: ["courage", "encouragement", "encouraging"],
      wordBreakdown: {
        parts: [
          { text: "en-", meaning: "使……注入" },
          { text: "courage", meaning: "勇氣" }
        ],
        summary: "把勇氣注入別人心中，就是「鼓勵」。"
      },
      memoryTip: "en-（使具備）+ courage（勇氣）→ encourage（鼓勵），反義字為 discourage（使洩氣）。",
      exampleEn: "Our teacher often encourages us to ask questions in class.",
      exampleZh: "我們老師常鼓勵我們在課堂上提問。",
      clozeSentence: "Our teacher often ____ us to ask questions in class.",
      paragraphId: "PARA-DEMO-1"
    },
    {
      id: "VOC-DEMO-6",
      word: "efficient",
      phonetic: "/ɪˈfɪʃənt/",
      pos: "adj.",
      level: 4,
      levelBand: "4000",
      theme: "科技社會",
      grade: 9,
      zhMeaning: "有效率的",
      collocations: ["an efficient way", "energy efficient"],
      confusableWords: ["effective", "sufficient", "deficient"],
      wordFamily: ["efficiency", "efficiently", "inefficient"],
      wordBreakdown: {
        parts: [
          { text: "ef-", meaning: "出、完成（ex-）" },
          { text: "fic", meaning: "做（make）" },
          { text: "-ient", meaning: "形容詞字尾" }
        ],
        summary: "能迅速做出成果，表示「有效率的」。"
      },
      memoryTip: "區辨：efficient 強調「省時省力有效率」，effective 強調「有效果、能解決問題」。",
      exampleEn: "Reviewing words in short paragraphs is an efficient way to remember them.",
      exampleZh: "透過短文脈絡複習單字是一種很有效率的記憶方法。",
      clozeSentence: "Reviewing words in short paragraphs is an ____ way to remember them.",
      paragraphId: "PARA-DEMO-1"
    }
  ],
  paragraphs: [
    {
      id: "PARA-DEMO-1",
      title: "A Smart and Green Morning",
      level: 2,
      theme: "校園學習",
      storyGenre: "校園生活",
      grade: 8,
      passageEn:
        "Every morning, Mina checks her [[VOC-DEMO-1|schedule]] and carries an [[VOC-DEMO-2|umbrella]] when it looks rainy. Taking public buses is [[VOC-DEMO-4|convenient]] and helps protect the [[VOC-DEMO-3|environment]]. Her teachers [[VOC-DEMO-5|encourage]] students to find an [[VOC-DEMO-6|efficient]] way to learn every day.",
      passageZh:
        "每天早上，米娜都會檢查課表，並在看起來快下雨時帶著雨傘。搭乘大眾公車既方便又能保護環境。她的老師們鼓勵學生每天找到有效率的學習方式。",
      wordIds: ["VOC-DEMO-1", "VOC-DEMO-2", "VOC-DEMO-3", "VOC-DEMO-4", "VOC-DEMO-5", "VOC-DEMO-6"],
      comprehensionTip: "透過「出門準備 → 搭車環保 → 課堂學習」的連貫情境，一次串記名詞、動詞與形容詞。",
      studyTip: "注意 convenient 主詞為事物（Taking buses is convenient），encourage 後方接 someone to V。"
    }
  ]
};

function shuffleArray(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function computeEditDistance(a, b) {
  const s1 = String(a || "").toLowerCase();
  const s2 = String(b || "").toLowerCase();
  const m = s1.length;
  const n = s2.length;
  if (m === 0) return n;
  if (n === 0) return m;
  const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
  for (let i = 0; i <= m; i += 1) dp[i][0] = i;
  for (let j = 0; j <= n; j += 1) dp[0][j] = j;
  for (let i = 1; i <= m; i += 1) {
    for (let j = 1; j <= n; j += 1) {
      const cost = s1[i - 1] === s2[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
    }
  }
  return dp[m][n];
}

function normalizeWordBreakdown(raw) {
  if (!raw || typeof raw !== "object") return null;
  const parts = Array.isArray(raw.parts)
    ? raw.parts
        .filter((p) => p && p.text)
        .map((p) => ({ text: String(p.text).trim(), meaning: String(p.meaning || "").trim() }))
    : [];
  const summary = String(raw.summary || "").trim();
  if (parts.length === 0 && !summary) return null;
  return { parts, summary };
}

function normalizeWordEntry(raw, idx) {
  const word = String(raw.word || "").trim();
  const exampleEn = String(raw.exampleEn || raw.example || "").trim();
  let cloze = String(raw.clozeSentence || "").trim();
  if (!cloze && exampleEn && word) {
    const re = new RegExp(`\\b${word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}[a-z]*\\b`, "i");
    cloze = re.test(exampleEn) ? exampleEn.replace(re, "____") : `${exampleEn} (Target: ____)`;
  }

  const rawConf = Array.isArray(raw.confusableWords)
    ? raw.confusableWords
    : Array.isArray(raw.synonyms)
      ? raw.synonyms
      : [];
  const confusableWords = rawConf
    .map((item) => (typeof item === "string" ? item.trim() : String(item?.word || "").trim()))
    .filter(Boolean);

  const rawFamily = Array.isArray(raw.wordFamily) ? raw.wordFamily : [];
  const wordFamily = rawFamily
    .map((item) => (typeof item === "string" ? item.trim() : String(item?.word || "").trim()))
    .filter(Boolean);

  return {
    id: raw.id || `VOC-AUTO-${idx + 1}`,
    word,
    phonetic: raw.phonetic || "",
    pos: raw.pos || "",
    level: Number(raw.level) || 1,
    levelBand: String(raw.levelBand || (Number(raw.level) === 2 ? "2000" : Number(raw.level) === 3 ? "3000" : Number(raw.level) === 4 ? "4000" : "1200")),
    theme: raw.theme || "綜合字彙",
    grade: Number(raw.grade) || 7,
    unitId: raw.unitId || "",
    zhMeaning: raw.zhMeaning || raw.zh || "",
    zhDetail: raw.zhDetail || raw.note || "",
    collocations: Array.isArray(raw.collocations) ? raw.collocations : [],
    confusableWords,
    confusableNote: String(raw.confusableNote || "").trim(),
    wordBreakdown: normalizeWordBreakdown(raw.wordBreakdown),
    memoryTip: String(raw.memoryTip || "").trim(),
    wordFamily,
    exampleEn,
    exampleZh: raw.exampleZh || "",
    clozeSentence: cloze,
    paragraphId: raw.paragraphId || ""
  };
}

function normalizeParagraphEntry(raw, idx) {
  return {
    ...raw,
    id: raw.id || `PARA-AUTO-${idx + 1}`,
    title: raw.title || "語境記憶短文",
    level: Number(raw.level) || 1,
    theme: raw.theme || "綜合主題",
    storyGenre: String(raw.storyGenre || raw.theme || "生活故事").trim(),
    studyTip: String(raw.studyTip || raw.comprehensionTip || "").trim(),
    comprehensionTip: String(raw.comprehensionTip || "").trim(),
    passageEn: String(raw.passageEn || raw.contentEn || ""),
    passageZh: String(raw.passageZh || raw.contentZh || ""),
    wordIds: Array.isArray(raw.wordIds) ? raw.wordIds : []
  };
}

/**
 * 解析段落中的 [[VOC-xxxx|表層詞形]] 標記，或於未標記時比對 wordIds 自動切分
 */
function parseParagraphSegments(passageEn, wordIds, wordMap) {
  const text = String(passageEn || "");
  if (!text) return [];

  const markerRe = /\[\[([^\]|]+)\|([^\]]+)\]\]/g;
  if (markerRe.test(text)) {
    markerRe.lastIndex = 0;
    const segments = [];
    let lastIndex = 0;
    let m;
    while ((m = markerRe.exec(text)) !== null) {
      if (m.index > lastIndex) {
        segments.push({ type: "text", text: text.slice(lastIndex, m.index) });
      }
      segments.push({
        type: "token",
        wordId: m[1].trim(),
        surface: m[2].trim(),
        text: m[2].trim()
      });
      lastIndex = markerRe.lastIndex;
    }
    if (lastIndex < text.length) {
      segments.push({ type: "text", text: text.slice(lastIndex) });
    }
    return segments;
  }

  const candidates = (wordIds || [])
    .map((id) => wordMap.get(id))
    .filter((w) => w && w.word);
  if (candidates.length === 0) {
    return [{ type: "text", text }];
  }

  const wordLookup = new Map();
  candidates.forEach((w) => wordLookup.set(w.word.toLowerCase(), w.id));
  const escapedWords = candidates
    .map((w) => w.word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))
    .sort((a, b) => b.length - a.length);
  const autoRe = new RegExp(`\\b(${escapedWords.join("|")})(?:s|es|ed|ing)?\\b`, "gi");

  const segments = [];
  let lastIndex = 0;
  let m;
  while ((m = autoRe.exec(text)) !== null) {
    if (m.index > lastIndex) {
      segments.push({ type: "text", text: text.slice(lastIndex, m.index) });
    }
    const baseKey = m[1].toLowerCase();
    segments.push({
      type: "token",
      wordId: wordLookup.get(baseKey) || "",
      surface: m[0],
      text: m[0]
    });
    lastIndex = autoRe.lastIndex;
  }
  if (lastIndex < text.length) {
    segments.push({ type: "text", text: text.slice(lastIndex) });
  }
  return segments;
}

/**
 * 拼字逐字母比對（用於聽音拼字回饋）
 */
function buildLetterDiff(inputStr, targetStr) {
  const a = String(inputStr || "").trim().toLowerCase();
  const b = String(targetStr || "").trim().toLowerCase();
  const maxLen = Math.max(a.length, b.length);
  const tokens = [];
  for (let i = 0; i < maxLen; i += 1) {
    const chA = a[i];
    const chB = b[i];
    if (chA && chB && chA === chB) {
      tokens.push({ token: b[i], status: "match" });
    } else if (chA && chB) {
      tokens.push({ token: `${chA}→${chB}`, status: "typo" });
    } else if (!chA && chB) {
      tokens.push({ token: "_", status: "missing" });
    } else if (chA && !chB) {
      tokens.push({ token: chA, status: "extra" });
    }
  }
  return tokens;
}

/**
 * 為未附帶 wordBreakdown 的單字自動推斷字首／字尾／音節切分
 */
function inferMorphOrSyllableBreakdown(wordObj) {
  if (wordObj.wordBreakdown && wordObj.wordBreakdown.parts.length > 0) {
    return {
      isNative: true,
      parts: wordObj.wordBreakdown.parts,
      summary: wordObj.wordBreakdown.summary
    };
  }
  const raw = String(wordObj.word || "").trim();
  const lower = raw.toLowerCase();
  if (!lower || lower.length < 4) {
    return {
      isNative: false,
      parts: [{ text: raw, meaning: wordObj.zhMeaning || "核心字根" }],
      summary: "短音節核心字彙，建議結合發音與例句直接記憶。"
    };
  }

  let prefixHit = null;
  for (const p of COMMON_PREFIX_MAP) {
    if (lower.startsWith(p.affix) && lower.length - p.affix.length >= 3) {
      prefixHit = p;
      break;
    }
  }
  let suffixHit = null;
  const stemAfterPrefix = prefixHit ? lower.slice(prefixHit.affix.length) : lower;
  for (const s of COMMON_SUFFIX_MAP) {
    if (stemAfterPrefix.endsWith(s.affix) && stemAfterPrefix.length - s.affix.length >= 2) {
      suffixHit = s;
      break;
    }
  }

  if (prefixHit || suffixHit) {
    const parts = [];
    let cursor = 0;
    if (prefixHit) {
      parts.push({ text: `${raw.slice(0, prefixHit.affix.length)}-`, meaning: prefixHit.meaning });
      cursor = prefixHit.affix.length;
    }
    const endIdx = suffixHit ? raw.length - suffixHit.affix.length : raw.length;
    const mid = raw.slice(cursor, endIdx);
    if (mid) {
      parts.push({ text: mid, meaning: "核心詞幹" });
    }
    if (suffixHit) {
      parts.push({ text: `-${raw.slice(endIdx)}`, meaning: suffixHit.meaning });
    }
    return {
      isNative: false,
      parts,
      summary: `詞構自動透視：將 ${raw} 拆為「${parts.map((x) => x.text).join(" + ")}」協助區塊記憶。`
    };
  }

  // 按母音群切分音節區塊
  const chunks = raw.match(/[^aeiouy]*[aeiouy]+(?:[^aeiouy](?![aeiouy]))*/gi) || [raw];
  const merged = [];
  chunks.forEach((c) => {
    if (merged.length > 0 && c.length === 1) {
      merged[merged.length - 1] += c;
    } else {
      merged.push(c);
    }
  });
  const finalChunks = merged.length >= 2 ? merged : [raw.slice(0, Math.ceil(raw.length / 2)), raw.slice(Math.ceil(raw.length / 2))];
  return {
    isNative: false,
    parts: finalChunks.map((ch, i) => ({ text: ch, meaning: `音節 ${i + 1}` })),
    summary: `音節節奏拆解：${finalChunks.join(" ・ ")}（共 ${raw.length} 字母）。`
  };
}

export class EngVocabGame {
  /**
   * @param {HTMLElement} container
   * @param {Object} [options]
   */
  constructor(container, options = {}) {
    this.container = container;
    this.options = options;

    // 同時支援 options 與 URL hash 查詢參數（如 #/english/vocab?mode=boss&level=2）
    const hashQuery = this._readHashQuery();
    const rawMode = options.mode !== undefined && options.mode !== null ? options.mode : (hashQuery.mode || "srs");
    const rawLevel = options.level !== undefined && options.level !== null ? options.level : hashQuery.level;
    const parsedLevel = Number(rawLevel);

    this.mode = this._normalizeMode(rawMode);
    this.levelFilter = [1, 2, 3, 4].includes(parsedLevel) ? parsedLevel : "all";
    this._explicitLevelEntry = [1, 2, 3, 4].includes(parsedLevel);
    this.themeFilter = "all";
    this.unitId = options.unitId || hashQuery.unit || null;
    this.searchQuery = "";
    this.dueOnly = this.mode === "srs";

    const rawData = options.vocabData && Array.isArray(options.vocabData.words) && options.vocabData.words.length > 0
      ? options.vocabData
      : FALLBACK_VOCAB_DATA;

    this.levelsMeta = Array.isArray(rawData.levels) && rawData.levels.length > 0
      ? rawData.levels
      : FALLBACK_VOCAB_DATA.levels;
    this.words = rawData.words.map((w, idx) => normalizeWordEntry(w, idx));
    this.paragraphs = (Array.isArray(rawData.paragraphs) && rawData.paragraphs.length > 0
      ? rawData.paragraphs
      : FALLBACK_VOCAB_DATA.paragraphs).map((p, idx) => normalizeParagraphEntry(p, idx));

    this.wordMap = new Map(this.words.map((w) => [w.id, w]));
    this.wordLowerMap = new Map(this.words.map((w) => [w.word.toLowerCase(), w]));
    this.themes = Array.from(new Set(this.words.map((w) => w.theme).filter(Boolean)));
    this.storyGenres = Array.from(new Set(this.paragraphs.map((p) => p.storyGenre).filter(Boolean)));

    this.stateManager = options.stateManager || null;
    this.gamification = options.gamification || null;
    this.audio = options.audioService || engAudio;
    this.onNavigate = options.onNavigate || null;
    this.onNotify = options.onNotify || null;
    this._sfx = new VocabSfxEngine();

    // 效能快取：篩選後陣列與分頁狀態
    this._filteredWordsCache = null;
    this._browsePage = 1;
    this._pageSize = 24;

    // 閃卡 / SRS 狀態
    this._cardQueue = [];
    this._cardIdx = 0;
    this._cardFlipped = false;

    // 段落與故事闖關狀態
    this._paraIdx = 0;
    this._paraSubMode = String(rawMode || "").toLowerCase().includes("story") ? "story" : "highlight";
    this._paraGenreFilter = "all";
    this._paraAdvOnly = false;
    this._paraActiveWordId = null;
    this._paraShowZh = true;
    this._paraActiveSentenceIdx = -1;
    this._paraBlankInputs = new Map();
    this._paraClozeChecked = false;
    this._storyActiveBlankKey = null;
    this._storySelectedAssignments = new Map(); // blankKey -> bankUid
    this._storyBankItems = [];
    this._storyBankParaId = "";
    this._storyChecked = false;
    this._storyPassed = false;
    this._storyUnlockedSet = this._loadStoryBadges();

    // (A) 字塊拼圖解碼狀態（Scramble）
    this._scrambleQueue = [];
    this._scrambleIdx = 0;
    this._scrambleTiles = []; // { uid, ch, used }
    this._scrambleSlots = []; // { pos, fixed, ch, tileUid }
    this._scrambleChecked = false;
    this._scrambleOk = false;
    this._scrambleHintUsed = false;
    this._scrambleRootLensOpen = false;
    this._scrambleCombo = 0;
    this._scrambleMaxCombo = 0;
    this._scrambleSolved = 0;

    // (B) 單字魔王對決狀態（Boss）
    this._bossActive = null;
    this._bossHp = 100;
    this._bossMaxHp = 100;
    this._bossHearts = 3;
    this._bossCombo = 0;
    this._bossMaxCombo = 0;
    this._bossEnergy = 0;
    this._bossQueue = [];
    this._bossIdx = 0;
    this._bossSelected = null;
    this._bossSubmitted = false;
    this._bossLastDamage = 0;
    this._bossWasCrit = false;
    this._bossHitAnim = false;
    this._bossCritAnim = false;

    // (C) 易混字排雷與搭配詞對決狀態（Radar）
    this._radarPhase = "setup"; // "setup" | "playing" | "done"
    this._radarFocus = "mixed"; // "mixed" | "confusable" | "collocation"
    this._radarTimeLeft = 60;
    this._radarPaused = false;
    this._radarTimerId = null;
    this._radarQueue = [];
    this._radarIdx = 0;
    this._radarSelected = null;
    this._radarSubmitted = false;
    this._radarCombo = 0;
    this._radarMaxCombo = 0;
    this._radarClearedCount = 0;
    this._radarTotalAnswered = 0;

    // 聽音拼字狀態
    this._spellQueue = [];
    this._spellIdx = 0;
    this._spellInput = "";
    this._spellChecked = false;
    this._spellHintLevel = 0;
    this._spellStreak = 0;

    // 連連看狀態
    this._matchTimerId = null;
    this._matchPhase = "setup";
    this._matchVariant = "zh";
    this._matchTiles = [];
    this._matchSelectedUid = null;
    this._matchMatchedCount = 0;
    this._matchTotalPairs = 6;
    this._matchElapsedDeci = 0;
    this._matchPenaltySec = 0;
    this._matchCombo = 0;
    this._matchWrongUids = new Set();

    // 語境測驗狀態
    this._clozeQueue = [];
    this._clozeIdx = 0;
    this._clozeSelected = null;
    this._clozeSubmitted = false;
    this._clozeCombo = 0;
    this._clozeCorrect = 0;
    this._cleanupKeyFn = null;

    this._destroyed = false;

    // 若網址顯式指定 mode=boss&level=2..4，直接啟動該分級魔王戰
    if (this.mode === "boss" && this._explicitLevelEntry) {
      const targetBoss = VOCAB_BOSS_ROSTER.find((b) => b.level === this.levelFilter);
      if (targetBoss) {
        this._initVocabBossFight(targetBoss);
      }
    }
  }

  _readHashQuery() {
    const out = {};
    if (typeof window === "undefined" || !window.location || !window.location.hash) return out;
    const idx = window.location.hash.indexOf("?");
    if (idx === -1) return out;
    const sp = new URLSearchParams(window.location.hash.slice(idx + 1));
    for (const [k, v] of sp.entries()) {
      out[k] = v;
    }
    return out;
  }

  _normalizeMode(raw) {
    const m = String(raw || "srs").toLowerCase().replace(/-/g, "_");
    const aliases = {
      flashcard: "srs",
      word_scramble: "scramble",
      puzzle: "scramble",
      vocab_boss: "boss",
      boss_battle: "boss",
      confusable: "radar",
      collocation: "radar",
      story: "paragraph",
      story_sprint: "paragraph"
    };
    const resolved = aliases[m] || m;
    const valid = ["srs", "scramble", "boss", "radar", "paragraph", "spelling", "match", "cloze", "mistake", "browse"];
    return valid.includes(resolved) ? resolved : "srs";
  }

  _loadStoryBadges() {
    try {
      const raw = window.localStorage.getItem(STORY_BADGE_STORAGE_KEY);
      if (!raw) return new Set();
      const arr = JSON.parse(raw);
      return Array.isArray(arr) ? new Set(arr.map((x) => String(x))) : new Set();
    } catch (_err) {
      return new Set();
    }
  }

  _saveStoryBadge(paraId) {
    if (!paraId) return;
    this._storyUnlockedSet.add(String(paraId));
    try {
      window.localStorage.setItem(STORY_BADGE_STORAGE_KEY, JSON.stringify(Array.from(this._storyUnlockedSet)));
    } catch (_err) {
      // 忽略儲存限制
    }
  }

  _clearTimersAndShortcuts() {
    if (this._matchTimerId !== null) {
      clearInterval(this._matchTimerId);
      this._matchTimerId = null;
    }
    if (this._radarTimerId !== null) {
      clearInterval(this._radarTimerId);
      this._radarTimerId = null;
    }
    if (typeof this._cleanupKeyFn === "function") {
      this._cleanupKeyFn();
      this._cleanupKeyFn = null;
    }
  }

  _getDueIdsSet() {
    const allIds = this.words.map((w) => w.id);
    if (this.stateManager && typeof this.stateManager.getDueVocabIds === "function") {
      return new Set(this.stateManager.getDueVocabIds(allIds));
    }
    const st = this.stateManager ? this.stateManager.getState() : {};
    const srs = st.engVocabSrs || {};
    const today = new Date().toISOString().slice(0, 10);
    const due = new Set();
    allIds.forEach((id) => {
      const entry = srs[id];
      if (!entry || !entry.nextReview || entry.nextReview <= today) {
        due.add(id);
      }
    });
    return due;
  }

  _getSrsEntry(wordId) {
    if (this.stateManager && typeof this.stateManager.getVocabSrsEntry === "function") {
      return this.stateManager.getVocabSrsEntry(wordId);
    }
    const st = this.stateManager ? this.stateManager.getState() : {};
    return (st.engVocabSrs && st.engVocabSrs[wordId]) || {
      easiness: 2.5,
      interval: 0,
      repetitions: 0,
      nextReview: null
    };
  }

  _recordSrs(wordId, quality, skipXp = false) {
    if (this.stateManager && typeof this.stateManager.recordVocabSrsReview === "function") {
      this.stateManager.recordVocabSrsReview(wordId, quality);
    }
    if (this.stateManager && typeof this.stateManager.recordUnitAnswer === "function") {
      const w = this.wordMap.get(wordId);
      this.stateManager.recordUnitAnswer(w?.unitId || "eng-vocab", quality >= 3, "eng_vocab");
    }
    if (!skipXp && this.gamification) {
      if (quality >= 3) {
        this.gamification.grantBonusXP(quality === 5 ? 18 : 12, "單字間隔重複記憶", { completedAny: true });
      }
      if (typeof this.gamification.recordDailyProgress === "function") {
        this.gamification.recordDailyProgress({ type: "challenge", correctDelta: quality >= 3 ? 1 : 0 });
      }
    }
  }

  _recordWordMistake(wordObj, userInput = "") {
    if (!wordObj) return;
    if (this.stateManager && typeof this.stateManager.recordVocabMistake === "function") {
      this.stateManager.recordVocabMistake(wordObj.id, wordObj.word, userInput);
    }
  }

  _resolveWordMistake(wordObj, isCorrect) {
    if (!wordObj) return;
    if (this.stateManager && typeof this.stateManager.resolveVocabMistake === "function") {
      this.stateManager.resolveVocabMistake(wordObj.id, isCorrect);
    }
  }

  _getVocabMistakesList() {
    if (this.stateManager && typeof this.stateManager.getVocabMistakes === "function") {
      return this.stateManager.getVocabMistakes({ status: "all" });
    }
    const st = this.stateManager ? this.stateManager.getState() : {};
    return Object.values(st.engVocabMistakes || {});
  }

  _invalidateCache() {
    this._filteredWordsCache = null;
    this._browsePage = 1;
    this._cardQueue = [];
    this._spellQueue = [];
    this._clozeQueue = [];
    this._scrambleQueue = [];
  }

  _getFilteredWords() {
    if (this._filteredWordsCache) return this._filteredWordsCache;

    const q = this.searchQuery.trim().toLowerCase();
    const dueSet = this.dueOnly ? this._getDueIdsSet() : null;

    const result = this.words.filter((w) => {
      if (this.levelFilter !== "all" && w.level !== Number(this.levelFilter)) return false;
      if (this.themeFilter !== "all" && w.theme !== this.themeFilter) return false;
      if (this.unitId && w.unitId && w.unitId !== this.unitId) return false;
      if (dueSet && !dueSet.has(w.id)) return false;
      if (q) {
        const hit =
          w.word.toLowerCase().includes(q) ||
          w.zhMeaning.toLowerCase().includes(q) ||
          w.theme.toLowerCase().includes(q);
        if (!hit) return false;
      }
      return true;
    });

    this._filteredWordsCache = result;
    return result;
  }

  _speak(text, opts = {}) {
    if (!this.audio) return;
    if (this.onNotify && typeof this.audio.setNotifyHandler === "function") {
      this.audio.setNotifyHandler(this.onNotify);
    }
    this.audio.speak(text, opts);
  }

  /* ---------- 純 SVG 遊戲視覺零件 ---------- */
  _createSoundIconSvg(enabled) {
    const svg = createSvgEl("svg", {
      class: "eng-svg-icon",
      viewBox: "0 0 24 24",
      width: 18,
      height: 18,
      "aria-hidden": "true"
    });
    svg.appendChild(createSvgEl("polygon", {
      points: "4,9 9,9 14,5 14,19 9,15 4,15",
      fill: "currentColor"
    }));
    if (enabled) {
      svg.appendChild(createSvgEl("path", {
        d: "M17 8.5 Q19.5 12 17 15.5 M19.5 6 Q23 12 19.5 18",
        fill: "none",
        stroke: "currentColor",
        "stroke-width": 2,
        "stroke-linecap": "round"
      }));
    } else {
      svg.appendChild(createSvgEl("path", {
        d: "M17 9 L21 15 M21 9 L17 15",
        fill: "none",
        stroke: "currentColor",
        "stroke-width": 2.2,
        "stroke-linecap": "round"
      }));
    }
    return svg;
  }

  _createHeartSvg(lost) {
    const svg = createSvgEl("svg", {
      class: "eng-vboss-heart-svg",
      viewBox: "0 0 24 24",
      width: 24,
      height: 24,
      "data-lost": String(Boolean(lost)),
      "aria-hidden": "true"
    });
    svg.appendChild(createSvgEl("path", {
      d: "M12 21 C12 21 4 15.2 4 9.2 C4 6.4 6.2 4.3 8.8 4.3 C10.4 4.3 11.4 5.1 12 6.2 C12.6 5.1 13.6 4.3 15.2 4.3 C17.8 4.3 20 6.4 20 9.2 C20 15.2 12 21 12 21 Z",
      fill: "currentColor"
    }));
    return svg;
  }

  _createSvgProgressBar(ratio, variant = "hp", ariaLabel = "進度條") {
    const clamped = Math.max(0, Math.min(1, Number(ratio) || 0));
    const width = 320;
    const fillW = Math.round(clamped * width);
    const svg = createSvgEl("svg", {
      class: "eng-vboss-svg-bar",
      viewBox: `0 0 ${width} 16`,
      role: "progressbar",
      "aria-label": ariaLabel,
      "aria-valuemin": 0,
      "aria-valuemax": 100,
      "aria-valuenow": Math.round(clamped * 100)
    });
    svg.appendChild(createSvgEl("rect", {
      class: "eng-svg-bar-track",
      x: 0,
      y: 0,
      width,
      height: 16,
      rx: 8
    }));
    if (fillW > 0) {
      svg.appendChild(createSvgEl("rect", {
        class: "eng-svg-bar-fill",
        "data-variant": variant,
        x: 0,
        y: 0,
        width: fillW,
        height: 16,
        rx: 8
      }));
    }
    return svg;
  }

  _createStoryBadgeSvg(unlocked) {
    const svg = createSvgEl("svg", {
      class: "eng-story-badge-svg",
      viewBox: "0 0 36 36",
      width: 28,
      height: 28,
      "data-unlocked": String(Boolean(unlocked)),
      "aria-hidden": "true"
    });
    svg.appendChild(createSvgEl("circle", {
      cx: 18,
      cy: 18,
      r: 15,
      class: "eng-story-badge-ring"
    }));
    svg.appendChild(createSvgEl("polygon", {
      points: "18,7 21,14 28.5,14.8 23,19.8 24.4,27 18,23.2 11.6,27 13,19.8 7.5,14.8 15,14",
      class: "eng-story-badge-star"
    }));
    return svg;
  }

  _createVocabBossSvg(emblem) {
    const svg = createSvgEl("svg", {
      class: "eng-vboss-emblem-svg",
      viewBox: "0 0 120 120",
      width: 112,
      height: 112,
      "aria-hidden": "true"
    });
    svg.appendChild(createSvgEl("circle", {
      cx: 60,
      cy: 60,
      r: 54,
      class: "eng-vboss-halo",
      "data-emblem": emblem
    }));
    svg.appendChild(createSvgEl("circle", {
      cx: 60,
      cy: 60,
      r: 43,
      class: "eng-vboss-core",
      "data-emblem": emblem
    }));
    if (emblem === "mist_guard") {
      svg.appendChild(createSvgEl("path", {
        d: "M36 36 L60 28 L84 36 L84 64 C84 80 60 92 60 92 C60 92 36 80 36 64 Z",
        class: "eng-vboss-glyph"
      }));
      svg.appendChild(createSvgEl("path", {
        d: "M44 58 Q60 48 76 58",
        class: "eng-vboss-accent"
      }));
    } else if (emblem === "freq_knight") {
      svg.appendChild(createSvgEl("polygon", {
        points: "60,24 72,48 92,48 76,65 82,90 60,76 38,90 44,65 28,48 48,48",
        class: "eng-vboss-glyph"
      }));
      svg.appendChild(createSvgEl("circle", { cx: 60, cy: 58, r: 9, class: "eng-vboss-accent" }));
    } else if (emblem === "lit_spirit") {
      svg.appendChild(createSvgEl("path", {
        d: "M60 24 C78 36 88 52 84 74 C76 86 68 90 60 94 C52 90 44 86 36 74 C32 52 42 36 60 24 Z",
        class: "eng-vboss-glyph"
      }));
      svg.appendChild(createSvgEl("circle", { cx: 50, cy: 56, r: 4.5, class: "eng-vboss-accent" }));
      svg.appendChild(createSvgEl("circle", { cx: 70, cy: 56, r: 4.5, class: "eng-vboss-accent" }));
    } else {
      svg.appendChild(createSvgEl("polygon", {
        points: "28,76 36,36 52,52 60,26 68,52 84,36 92,76",
        class: "eng-vboss-glyph"
      }));
      svg.appendChild(createSvgEl("rect", {
        x: 34,
        y: 80,
        width: 52,
        height: 10,
        rx: 4,
        class: "eng-vboss-accent"
      }));
    }
    return svg;
  }

  /**
   * 建構 LV2–LV4 字根記憶卡（字根拆解積木 + 詞族膠囊 + 記憶口訣）
   */
  _buildRootMemoryCard(wordObj, forceShow = false) {
    const hasNative = Boolean(
      (wordObj.wordBreakdown && wordObj.wordBreakdown.parts.length > 0) ||
      wordObj.memoryTip ||
      wordObj.wordFamily.length > 0
    );
    if (!hasNative && !forceShow && wordObj.level < 2) return null;

    const breakdown = inferMorphOrSyllableBreakdown(wordObj);
    const card = createHtmlEl("div", "eng-root-card");
    const head = createHtmlEl("div", "eng-root-card-head");
    head.appendChild(
      createHtmlEl(
        "strong",
        "",
        breakdown.isNative ? "字根透視鏡 & 詞族記憶卡" : "音節／詞構透視卡"
      )
    );
    head.appendChild(createHtmlEl("span", "eng-pos-badge", `Lv.${wordObj.level} (${wordObj.levelBand})`));
    card.appendChild(head);

    if (breakdown.parts.length > 0) {
      const partsRow = createHtmlEl("div", "eng-morpheme-row");
      breakdown.parts.forEach((pt, idx) => {
        if (idx > 0) {
          partsRow.appendChild(createHtmlEl("span", "eng-morpheme-plus", "+"));
        }
        const chip = createHtmlEl("span", "eng-morpheme-chip");
        chip.appendChild(createHtmlEl("strong", "eng-morpheme-text", pt.text));
        if (pt.meaning) {
          chip.appendChild(createHtmlEl("span", "eng-morpheme-meaning", pt.meaning));
        }
        partsRow.appendChild(chip);
      });
      card.appendChild(partsRow);
    }

    if (breakdown.summary) {
      card.appendChild(createHtmlEl("p", "geo-info-detail", breakdown.summary));
    }

    if (wordObj.memoryTip) {
      const tipBox = createHtmlEl("div", "eng-memory-tip-box");
      tipBox.appendChild(createHtmlEl("strong", "", "高分記憶秘訣："));
      tipBox.appendChild(document.createTextNode(wordObj.memoryTip));
      card.appendChild(tipBox);
    }

    if (wordObj.wordFamily.length > 0) {
      const famRow = createHtmlEl("div", "eng-collocation-row");
      famRow.appendChild(createHtmlEl("span", "timeline-filter-label", "詞族關聯（點擊發音）："));
      wordObj.wordFamily.forEach((fw) => {
        const fb = createHtmlEl("button", "eng-family-pill", fw);
        fb.type = "button";
        fb.addEventListener("click", () => this._speak(fw));
        famRow.appendChild(fb);
      });
      card.appendChild(famRow);
    }

    return card;
  }

  /**
   * 取得易混淆候選詞（優先讀取 confusableWords，不足時以編輯距離自動尋找形似字）
   */
  _getConfusableCandidates(targetWord, limit = 3) {
    const targetLower = targetWord.word.toLowerCase();
    const seen = new Set([targetLower]);
    const results = [];

    for (const cw of targetWord.confusableWords || []) {
      const clean = String(cw || "").trim();
      const lower = clean.toLowerCase();
      if (!lower || seen.has(lower)) continue;
      seen.add(lower);
      const found = this.wordLowerMap.get(lower);
      results.push(
        found || {
          id: `CONF-${lower}`,
          word: clean,
          pos: targetWord.pos || "",
          phonetic: "",
          zhMeaning: "（形似／易混淆詞）"
        }
      );
      if (results.length >= limit) return results;
    }

    // 依編輯距離與開頭字母尋找相似詞
    const candidates = this.words
      .filter((w) => {
        const lw = w.word.toLowerCase();
        if (seen.has(lw)) return false;
        if (Math.abs(lw.length - targetLower.length) > 3) return false;
        return lw[0] === targetLower[0] || lw.slice(-2) === targetLower.slice(-2);
      })
      .map((w) => ({
        wordObj: w,
        dist: computeEditDistance(targetLower, w.word.toLowerCase()) + (w.pos === targetWord.pos ? 0 : 0.5)
      }))
      .sort((a, b) => a.dist - b.dist);

    for (const item of candidates) {
      const lw = item.wordObj.word.toLowerCase();
      if (seen.has(lw)) continue;
      seen.add(lw);
      results.push(item.wordObj);
      if (results.length >= limit) break;
    }

    // 若仍不足 3 個，從同級字庫補齊
    if (results.length < limit) {
      const fallback = shuffleArray(this.words.filter((w) => !seen.has(w.word.toLowerCase())));
      for (const w of fallback) {
        seen.add(w.word.toLowerCase());
        results.push(w);
        if (results.length >= limit) break;
      }
    }

    return results.slice(0, limit);
  }

  /* ---------- 頂部篩選器與進階推薦導覽條 ---------- */
  _renderFilterBar(root) {
    const filterWrap = createHtmlEl("div", "eng-vocab-filters");

    // 1. 四級單字篩選膠囊（1200 / 2000 / 3000 / 4000）
    const levelRow = createHtmlEl("div", "geo-layer-group");
    const allPill = createHtmlEl("button", "eng-level-pill", `全部 (${this.words.length})`);
    allPill.type = "button";
    allPill.dataset.active = String(this.levelFilter === "all");
    allPill.addEventListener("click", () => {
      this.levelFilter = "all";
      this._invalidateCache();
      this.render();
    });
    levelRow.appendChild(allPill);

    [1, 2, 3, 4].forEach((lv) => {
      const meta = this.levelsMeta.find((m) => Number(m.level) === lv);
      const count = this.words.filter((w) => w.level === lv).length;
      const bandLabel = meta ? `Lv.${lv} (${meta.band}字)` : `Level ${lv}`;
      const pill = createHtmlEl("button", "eng-level-pill", `${bandLabel} ・ ${count}`);
      pill.type = "button";
      pill.dataset.level = String(lv);
      pill.dataset.active = String(this.levelFilter === lv);
      pill.addEventListener("click", () => {
        this.levelFilter = lv;
        this._invalidateCache();
        this.render();
      });
      levelRow.appendChild(pill);
    });
    filterWrap.appendChild(levelRow);

    // 2. 主題、到期切換、音效開關與關鍵字搜尋
    const rightRow = createHtmlEl("div", "geo-layer-group");

    if (this.unitId) {
      const clearUnitBtn = createHtmlEl("button", "geo-layer-btn", `單元限定：${this.unitId}（點此顯示全部）`);
      clearUnitBtn.type = "button";
      clearUnitBtn.dataset.active = "true";
      clearUnitBtn.addEventListener("click", () => {
        this.unitId = null;
        this._invalidateCache();
        this.render();
      });
      rightRow.appendChild(clearUnitBtn);
    }

    const themeSel = createHtmlEl("select", "eng-rate-btn");
    themeSel.setAttribute("aria-label", "依單字主題篩選");
    const allThemeOpt = document.createElement("option");
    allThemeOpt.value = "all";
    allThemeOpt.textContent = "全部主題分類";
    themeSel.appendChild(allThemeOpt);
    this.themes.forEach((th) => {
      const o = document.createElement("option");
      o.value = th;
      o.textContent = th;
      if (this.themeFilter === th) o.selected = true;
      themeSel.appendChild(o);
    });
    themeSel.addEventListener("change", (e) => {
      this.themeFilter = e.target.value;
      this._invalidateCache();
      this.render();
    });
    rightRow.appendChild(themeSel);

    const dueBtn = createHtmlEl("button", "geo-layer-btn", this.dueOnly ? "僅看今日到期複習" : "包含全部字詞");
    dueBtn.type = "button";
    dueBtn.dataset.active = String(this.dueOnly);
    dueBtn.addEventListener("click", () => {
      this.dueOnly = !this.dueOnly;
      this._invalidateCache();
      this.render();
    });
    rightRow.appendChild(dueBtn);

    const sfxBtn = createHtmlEl("button", "eng-sfx-btn");
    sfxBtn.type = "button";
    sfxBtn.dataset.active = String(this._sfx.enabled);
    sfxBtn.setAttribute("aria-label", "切換遊戲音效開關");
    sfxBtn.appendChild(this._createSoundIconSvg(this._sfx.enabled));
    sfxBtn.appendChild(createHtmlEl("span", "", this._sfx.enabled ? "音效：開啟" : "音效：靜音"));
    sfxBtn.addEventListener("click", () => {
      this._sfx.toggle();
      this.render();
    });
    rightRow.appendChild(sfxBtn);

    const searchInput = createHtmlEl("input", "eng-rate-btn");
    searchInput.type = "search";
    searchInput.placeholder = "搜尋英文或中文釋義...";
    searchInput.value = this.searchQuery;
    searchInput.addEventListener("input", (e) => {
      this.searchQuery = e.target.value;
      this._invalidateCache();
      this._renderWithSearchFocus();
    });
    rightRow.appendChild(searchInput);

    filterWrap.appendChild(rightRow);
    root.appendChild(filterWrap);

    // Level 2 / 3 / 4 主動呈現「進階記憶推薦」導覽條
    if ([2, 3, 4].includes(Number(this.levelFilter))) {
      this._renderAdvancedLevelBanner(root, Number(this.levelFilter));
    }
  }

  _renderAdvancedLevelBanner(root, lv) {
    const info = LEVEL_ADV_RECOMMENDATIONS[lv];
    if (!info) return;
    const banner = createHtmlEl("section", "eng-adv-banner");
    banner.dataset.level = String(lv);

    const textCol = createHtmlEl("div", "eng-adv-banner-body");
    textCol.appendChild(createHtmlEl("strong", "eng-adv-banner-title", info.heading));
    textCol.appendChild(createHtmlEl("p", "eng-adv-banner-desc", info.summary));
    textCol.appendChild(createHtmlEl("p", "geo-info-detail", info.tip));
    banner.appendChild(textCol);

    const actions = createHtmlEl("div", "geo-layer-group");
    [
      { mode: "scramble", label: "字塊拼圖解碼（詞根透視）" },
      { mode: "boss", label: `挑戰 Lv.${lv} 魔王` },
      { mode: "radar", label: "易混字與搭配詞排雷" },
      { mode: "story", label: `Lv.${lv} 故事闖關` }
    ].forEach((act) => {
      const btn = createHtmlEl("button", "eng-adv-launch-btn btn-3d", act.label);
      btn.type = "button";
      btn.dataset.active = String(
        (act.mode === "story" && this.mode === "paragraph" && this._paraSubMode === "story") ||
        (act.mode !== "story" && this.mode === act.mode)
      );
      btn.addEventListener("click", () => {
        this._sfx.playClick();
        this.audio.stop();
        this._clearTimersAndShortcuts();
        this.dueOnly = false;
        this._invalidateCache();
        if (act.mode === "story") {
          this.mode = "paragraph";
          this._paraSubMode = "story";
          this._paraAdvOnly = true;
        } else if (act.mode === "boss") {
          this.mode = "boss";
          const targetBoss = VOCAB_BOSS_ROSTER.find((b) => b.level === lv);
          if (targetBoss) this._initVocabBossFight(targetBoss);
        } else {
          this.mode = act.mode;
        }
        this.render();
      });
      actions.appendChild(btn);
    });
    banner.appendChild(actions);
    root.appendChild(banner);
  }

  _renderWithSearchFocus() {
    const activeVal = this.searchQuery;
    this.render();
    const inputEl = this.container ? this.container.querySelector('input[type="search"]') : null;
    if (inputEl) {
      inputEl.focus();
      inputEl.setSelectionRange(activeVal.length, activeVal.length);
    }
  }

  /* ---------- 模式 1：閃卡與 SM-2 間隔重複（Flashcard + SRS） ---------- */
  _renderFlashcardSrs(stage, filteredWords) {
    if (filteredWords.length === 0) {
      stage.appendChild(createHtmlEl("div", "diagram-info-box", "目前篩選條件下已無到期單字或符合字詞！可切換「包含全部字詞」或放寬分級篩選。"));
      return;
    }

    if (this._cardQueue.length === 0) {
      const dueSet = this._getDueIdsSet();
      const prioritized = [
        ...filteredWords.filter((w) => dueSet.has(w.id)),
        ...filteredWords.filter((w) => !dueSet.has(w.id))
      ];
      this._cardQueue = prioritized.slice(0, 30);
      this._cardIdx = 0;
      this._cardFlipped = false;
    }

    if (this._cardIdx >= this._cardQueue.length) {
      const box = createHtmlEl("div", "celebration-modal");
      box.appendChild(createHtmlEl("h3", "celebration-title", "本輪單字間隔重複複習完成！"));
      box.appendChild(createHtmlEl("p", "celebration-subtitle", `已推進 ${this._cardQueue.length} 個單字的記憶排程。`));
      const againBtn = createHtmlEl("button", "btn btn-turquoise btn-3d", "抽取下一組 30 個單字");
      againBtn.type = "button";
      againBtn.addEventListener("click", () => {
        this._cardQueue = [];
        this.render();
      });
      box.appendChild(againBtn);
      stage.appendChild(box);
      return;
    }

    const w = this._cardQueue[this._cardIdx];
    const srsEntry = this._getSrsEntry(w.id);

    const hud = createHtmlEl("div", "eng-audio-bar");
    hud.appendChild(createHtmlEl("span", "eng-pos-badge", `單字 ${this._cardIdx + 1} / ${this._cardQueue.length} ・ Lv.${w.level} (${w.levelBand}) ・ ${w.theme}`));
    hud.appendChild(createHtmlEl("span", "geo-info-detail", srsEntry.nextReview ? `下次預定複習：${srsEntry.nextReview}（連續記熟 ${srsEntry.repetitions} 次）` : "新字卡・尚未建立 SRS 排程"));
    stage.appendChild(hud);

    const card = createHtmlEl("article", "eng-vocab-card");
    const headRow = createHtmlEl("div", "eng-example-row");
    const leftHead = createHtmlEl("div");
    leftHead.appendChild(createHtmlEl("h3", "eng-word-head", w.word));
    const subMeta = createHtmlEl("div", "geo-layer-group");
    if (w.phonetic) subMeta.appendChild(createHtmlEl("span", "eng-phonetic", w.phonetic));
    if (w.pos) subMeta.appendChild(createHtmlEl("span", "eng-pos-badge", w.pos));
    leftHead.appendChild(subMeta);
    headRow.appendChild(leftHead);

    const audioBtns = createHtmlEl("div", "geo-layer-group");
    const speakWordBtn = createHtmlEl("button", "eng-audio-btn", "單字發音");
    speakWordBtn.type = "button";
    speakWordBtn.addEventListener("click", () => this._speak(w.word));
    audioBtns.appendChild(speakWordBtn);

    const speakSlowBtn = createHtmlEl("button", "eng-audio-btn", "0.75x 慢讀");
    speakSlowBtn.type = "button";
    speakSlowBtn.addEventListener("click", () => this._speak(w.word, { rate: 0.75 }));
    audioBtns.appendChild(speakSlowBtn);
    headRow.appendChild(audioBtns);
    card.appendChild(headRow);

    if (!this._cardFlipped) {
      const flipBtn = createHtmlEl("button", "btn btn-turquoise btn-3d", "翻開查看中文釋義、字根記憶卡與例句");
      flipBtn.type = "button";
      flipBtn.addEventListener("click", () => {
        this._sfx.playClick();
        this._cardFlipped = true;
        if (w.exampleEn) this._speak(w.exampleEn);
        this.render();
      });
      card.appendChild(flipBtn);
    } else {
      card.appendChild(createHtmlEl("h4", "geo-title", `核心釋義：${w.zhMeaning}`));
      if (w.zhDetail) {
        card.appendChild(createHtmlEl("p", "geo-info-detail", w.zhDetail));
      }

      const rootCard = this._buildRootMemoryCard(w, w.level >= 2);
      if (rootCard) card.appendChild(rootCard);

      if (w.collocations.length > 0) {
        const colRow = createHtmlEl("div", "eng-collocation-row");
        colRow.appendChild(createHtmlEl("span", "timeline-filter-label", "高頻搭配："));
        w.collocations.forEach((c) => {
          const cb = createHtmlEl("button", "eng-pos-badge", c);
          cb.type = "button";
          cb.addEventListener("click", () => this._speak(c));
          colRow.appendChild(cb);
        });
        card.appendChild(colRow);
      }

      if (w.confusableWords.length > 0) {
        card.appendChild(createHtmlEl("p", "geo-info-detail", `易混淆／相關字：${w.confusableWords.join(" / ")}`));
      }

      if (w.exampleEn) {
        const exRow = createHtmlEl("div", "eng-example-row");
        const exText = createHtmlEl("div");
        exText.appendChild(createHtmlEl("div", "eng-formula-pattern", w.exampleEn));
        if (w.exampleZh) exText.appendChild(createHtmlEl("div", "geo-info-detail", w.exampleZh));
        exRow.appendChild(exText);

        const exSpeak = createHtmlEl("button", "eng-audio-btn", "朗讀例句");
        exSpeak.type = "button";
        exSpeak.addEventListener("click", () => this._speak(w.exampleEn));
        exRow.appendChild(exSpeak);
        card.appendChild(exRow);
      }

      const srsBar = createHtmlEl("div", "eng-srs-actions");
      [
        { q: 1, label: "生疏 (1天後複習)", sub: "完全忘記・重新排程" },
        { q: 3, label: "模糊 (短期加強)", sub: "想了一下才記起" },
        { q: 4, label: "熟悉 (依曲線延長)", sub: "能順利說出意思" },
        { q: 5, label: "精熟 (長期間隔)", sub: "秒懂並能造句" }
      ].forEach((act) => {
        const b = createHtmlEl("button", "eng-srs-btn");
        b.type = "button";
        b.dataset.quality = String(act.q);
        b.appendChild(createHtmlEl("strong", "", act.label));
        b.appendChild(createHtmlEl("span", "geo-info-detail", act.sub));
        b.addEventListener("click", () => {
          if (act.q >= 4) this._sfx.playCorrect(1);
          else this._sfx.playClick();
          this._recordSrs(w.id, act.q);
          if (act.q < 3) this._recordWordMistake(w, "");
          else this._resolveWordMistake(w, true);
          this._cardIdx += 1;
          this._cardFlipped = false;
          this.render();
        });
        srsBar.appendChild(b);
      });
      card.appendChild(srsBar);
    }

    stage.appendChild(card);
  }

  /* ---------- 新模式 A：字塊拼圖解碼（Word Scramble / 字母魔方） ---------- */
  _prepareScrambleWord(w) {
    const raw = String(w.word || "").trim();
    const chars = raw.split("");
    const letterPool = [];
    const slots = [];

    chars.forEach((ch, idx) => {
      if (/[a-zA-Z]/.test(ch)) {
        const uid = `t-${idx}-${ch.toLowerCase()}`;
        letterPool.push({ uid, ch: ch.toLowerCase(), used: false });
        slots.push({ pos: idx, fixed: false, ch: "", expected: ch.toLowerCase(), tileUid: null });
      } else {
        slots.push({ pos: idx, fixed: true, ch, expected: ch, tileUid: null });
      }
    });

    let shuffled = shuffleArray(letterPool);
    if (letterPool.length >= 3) {
      const origStr = letterPool.map((t) => t.ch).join("");
      let tries = 0;
      while (shuffled.map((t) => t.ch).join("") === origStr && tries < 6) {
        shuffled = shuffleArray(letterPool);
        tries += 1;
      }
    }

    this._scrambleTiles = shuffled;
    this._scrambleSlots = slots;
    this._scrambleChecked = false;
    this._scrambleOk = false;
    this._scrambleHintUsed = false;
    this._scrambleRootLensOpen = w.level >= 2 && Boolean(w.wordBreakdown);
  }

  _renderScrambleMode(stage, filteredWords) {
    const basePool = filteredWords.length > 0 ? filteredWords : this.words;
    const validPool = basePool.filter((w) => w.word && w.word.replace(/[^a-zA-Z]/g, "").length >= 3);
    const pool = validPool.length > 0 ? validPool : this.words;

    if (pool.length === 0) {
      stage.appendChild(createHtmlEl("div", "diagram-info-box", "目前篩選條件下尚無可解碼的單字。"));
      return;
    }

    if (this._scrambleQueue.length === 0) {
      const sorted = shuffleArray(pool).sort((a, b) => {
        const aRich = (a.wordBreakdown ? 2 : 0) + (a.level >= 2 ? 1 : 0);
        const bRich = (b.wordBreakdown ? 2 : 0) + (b.level >= 2 ? 1 : 0);
        return bRich - aRich;
      });
      this._scrambleQueue = sorted.slice(0, 10);
      this._scrambleIdx = 0;
      this._scrambleCombo = 0;
      this._scrambleMaxCombo = 0;
      this._scrambleSolved = 0;
      this._prepareScrambleWord(this._scrambleQueue[0]);
    }

    if (this._scrambleIdx >= this._scrambleQueue.length) {
      this._sfx.playVictory();
      const box = createHtmlEl("div", "celebration-modal");
      const seal = createHtmlEl("div", "seal-stamp", this._scrambleSolved >= 8 ? "解碼神手" : "過關");
      seal.dataset.rank = this._scrambleSolved >= 8 ? "dominate" : "great";
      box.appendChild(seal);
      box.appendChild(createHtmlEl("h3", "celebration-title", "字塊拼圖解碼通關！"));
      box.appendChild(createHtmlEl("p", "celebration-subtitle", `成功解碼 ${this._scrambleSolved} / ${this._scrambleQueue.length} 個單字 ・ 最高連擊 ${this._scrambleMaxCombo}`));
      const againBtn = createHtmlEl("button", "btn btn-turquoise btn-3d", "再挑戰一組 10 字魔方");
      againBtn.type = "button";
      againBtn.addEventListener("click", () => {
        this._scrambleQueue = [];
        this.render();
      });
      box.appendChild(againBtn);
      stage.appendChild(box);
      return;
    }

    const w = this._scrambleQueue[this._scrambleIdx];
    const mult = this._scrambleCombo >= 5 ? 3 : this._scrambleCombo >= 2 ? 2 : 1;

    const hud = createHtmlEl("div", "game-hud");
    hud.appendChild(createHtmlEl("strong", "", `字母魔方 第 ${this._scrambleIdx + 1} / ${this._scrambleQueue.length} 題`));
    const multBadge = createHtmlEl("span", "game-combo-badge", `連擊 ${this._scrambleCombo}（倍率 x${mult}）`);
    multBadge.dataset.comboPulse = String(this._scrambleCombo >= 2);
    hud.appendChild(multBadge);
    hud.appendChild(createHtmlEl("span", "eng-pos-badge", `Lv.${w.level} (${w.levelBand}) ・ ${w.theme}`));
    stage.appendChild(hud);

    const card = createHtmlEl("div", "eng-vocab-card");
    const clueHead = createHtmlEl("div", "eng-audio-bar");
    const clueLeft = createHtmlEl("div");
    clueLeft.appendChild(createHtmlEl("h4", "geo-title", `${w.pos ? `(${w.pos}) ` : ""}${w.zhMeaning}`));
    if (w.clozeSentence) {
      clueLeft.appendChild(createHtmlEl("p", "geo-info-detail", `語境線索：${w.clozeSentence}`));
    }
    clueHead.appendChild(clueLeft);

    const audioGrp = createHtmlEl("div", "geo-layer-group");
    const sayBtn = createHtmlEl("button", "eng-audio-btn", "聆聽發音");
    sayBtn.type = "button";
    sayBtn.addEventListener("click", () => this._speak(w.word));
    audioGrp.appendChild(sayBtn);

    const slowBtn = createHtmlEl("button", "eng-audio-btn", "0.75x 慢讀");
    slowBtn.type = "button";
    slowBtn.addEventListener("click", () => this._speak(w.word, { rate: 0.75 }));
    audioGrp.appendChild(slowBtn);

    const lensBtn = createHtmlEl("button", "geo-layer-btn", this._scrambleRootLensOpen ? "收合字根透視鏡" : "開啟字根透視鏡");
    lensBtn.type = "button";
    lensBtn.dataset.active = String(this._scrambleRootLensOpen);
    lensBtn.addEventListener("click", () => {
      this._sfx.playClick();
      this._scrambleRootLensOpen = !this._scrambleRootLensOpen;
      this.render();
    });
    audioGrp.appendChild(lensBtn);
    clueHead.appendChild(audioGrp);
    card.appendChild(clueHead);

    // 字根透視鏡與詞族關聯卡（LV2-LV4 亮點）
    if (this._scrambleRootLensOpen) {
      const rootCard = this._buildRootMemoryCard(w, true);
      if (rootCard) card.appendChild(rootCard);
    }

    // 拼字目標槽位區
    const slotsWrap = createHtmlEl("div", "eng-scramble-slots");
    slotsWrap.setAttribute("aria-label", "拼圖組裝槽位");
    this._scrambleSlots.forEach((slot) => {
      if (slot.fixed) {
        slotsWrap.appendChild(createHtmlEl("span", "eng-scramble-fixed", slot.ch));
        return;
      }
      const slotBtn = createHtmlEl("button", "eng-scramble-slot", slot.ch ? slot.ch : "_");
      slotBtn.type = "button";
      slotBtn.dataset.filled = String(Boolean(slot.ch));
      if (this._scrambleChecked) {
        slotBtn.dataset.state = slot.ch.toLowerCase() === slot.expected ? "correct" : "wrong";
      }
      slotBtn.disabled = this._scrambleChecked || !slot.ch;
      slotBtn.addEventListener("click", () => {
        if (this._scrambleChecked || !slot.tileUid) return;
        const tile = this._scrambleTiles.find((t) => t.uid === slot.tileUid);
        if (tile) tile.used = false;
        slot.ch = "";
        slot.tileUid = null;
        this._sfx.playClick();
        this.render();
      });
      slotsWrap.appendChild(slotBtn);
    });
    card.appendChild(slotsWrap);

    // 字母魔方備選方塊區
    const poolWrap = createHtmlEl("div", "eng-letter-pool");
    poolWrap.setAttribute("aria-label", "字母方塊池");
    this._scrambleTiles.forEach((tile) => {
      const cube = createHtmlEl("button", "eng-letter-cube btn-3d", tile.ch);
      cube.type = "button";
      cube.dataset.used = String(tile.used);
      cube.disabled = tile.used || this._scrambleChecked;
      cube.addEventListener("click", () => {
        if (tile.used || this._scrambleChecked) return;
        const nextEmpty = this._scrambleSlots.find((s) => !s.fixed && !s.ch);
        if (!nextEmpty) return;
        tile.used = true;
        nextEmpty.ch = tile.ch;
        nextEmpty.tileUid = tile.uid;
        this._sfx.playClick();
        this.render();
      });
      poolWrap.appendChild(cube);
    });
    card.appendChild(poolWrap);

    const submitScramble = () => {
      const assembled = this._scrambleSlots.map((s) => s.ch).join("").toLowerCase();
      const targetLower = w.word.toLowerCase();
      this._scrambleChecked = true;
      this._scrambleOk = assembled === targetLower;

      if (this._scrambleOk) {
        this._scrambleSolved += 1;
        this._scrambleCombo += 1;
        this._scrambleMaxCombo = Math.max(this._scrambleMaxCombo, this._scrambleCombo);
        const curMult = this._scrambleCombo >= 5 ? 3 : this._scrambleCombo >= 2 ? 2 : 1;
        const xpGain = this._scrambleHintUsed ? 12 : 15 * curMult;
        if (curMult >= 3) this._sfx.playCrit();
        else this._sfx.playCorrect(this._scrambleCombo);
        this._recordSrs(w.id, this._scrambleHintUsed ? 3 : 5, true);
        this._resolveWordMistake(w, true);
        if (this.gamification) {
          this.gamification.grantBonusXP(xpGain, "字塊拼圖解碼答對", { combo: this._scrambleCombo, completedAny: true });
          this.gamification.recordDailyProgress({ type: "challenge", correctDelta: 1 });
        }
      } else {
        this._scrambleCombo = 0;
        this._sfx.playWrong();
        this._recordSrs(w.id, 1, true);
        this._recordWordMistake(w, assembled);
      }
      this._speak(w.word);
      this.render();
    };

    const advanceScramble = () => {
      this._scrambleIdx += 1;
      if (this._scrambleIdx < this._scrambleQueue.length) {
        this._prepareScrambleWord(this._scrambleQueue[this._scrambleIdx]);
      }
      this.render();
    };

    // 操作列
    const ctrlRow = createHtmlEl("div", "geo-layer-group");
    if (!this._scrambleChecked) {
      const allFilled = this._scrambleSlots.every((s) => s.fixed || Boolean(s.ch));

      const undoBtn = createHtmlEl("button", "geo-layer-btn", "退格 (Backspace)");
      undoBtn.type = "button";
      undoBtn.addEventListener("click", () => {
        const filled = [...this._scrambleSlots].reverse().find((s) => !s.fixed && s.ch);
        if (!filled) return;
        const tile = this._scrambleTiles.find((t) => t.uid === filled.tileUid);
        if (tile) tile.used = false;
        filled.ch = "";
        filled.tileUid = null;
        this._sfx.playClick();
        this.render();
      });
      ctrlRow.appendChild(undoBtn);

      const clearBtn = createHtmlEl("button", "geo-layer-btn", "清空重組");
      clearBtn.type = "button";
      clearBtn.addEventListener("click", () => {
        this._scrambleSlots.forEach((s) => {
          if (!s.fixed) {
            s.ch = "";
            s.tileUid = null;
          }
        });
        this._scrambleTiles.forEach((t) => {
          t.used = false;
        });
        this._sfx.playClick();
        this.render();
      });
      ctrlRow.appendChild(clearBtn);

      const hintBtn = createHtmlEl("button", "geo-layer-btn", "字母提示（扣減倍率）");
      hintBtn.type = "button";
      hintBtn.addEventListener("click", () => {
        const emptySlot = this._scrambleSlots.find((s) => !s.fixed && !s.ch);
        if (!emptySlot) return;
        const matchTile = this._scrambleTiles.find((t) => !t.used && t.ch === emptySlot.expected);
        if (!matchTile) return;
        this._scrambleHintUsed = true;
        matchTile.used = true;
        emptySlot.ch = matchTile.ch;
        emptySlot.tileUid = matchTile.uid;
        this._sfx.playClick();
        this.render();
      });
      ctrlRow.appendChild(hintBtn);

      const checkBtn = createHtmlEl("button", "btn btn-turquoise btn-3d", "送出解碼 (Enter)");
      checkBtn.type = "button";
      checkBtn.disabled = !allFilled;
      checkBtn.addEventListener("click", submitScramble);
      ctrlRow.appendChild(checkBtn);
    } else {
      const fb = createHtmlEl("div", "eng-feedback-item");
      fb.dataset.severity = this._scrambleOk ? "tip" : "error";
      fb.appendChild(
        createHtmlEl(
          "strong",
          "",
          this._scrambleOk
            ? `解碼命中！${w.word} ${w.phonetic}（${w.zhMeaning}）`
            : `解碼偏差，正確拼寫為「${w.word}」${w.phonetic}`
        )
      );
      if (w.exampleEn) {
        fb.appendChild(createHtmlEl("p", "", `${w.exampleEn} — ${w.exampleZh || ""}`));
      }
      if (!this._scrambleRootLensOpen) {
        const autoRoot = this._buildRootMemoryCard(w, true);
        if (autoRoot) fb.appendChild(autoRoot);
      }
      card.appendChild(fb);

      if (!this._scrambleOk) {
        const retryBtn = createHtmlEl("button", "geo-layer-btn", "重新拼組一次");
        retryBtn.type = "button";
        retryBtn.addEventListener("click", () => {
          this._prepareScrambleWord(w);
          this.render();
        });
        ctrlRow.appendChild(retryBtn);
      }

      const nextBtn = createHtmlEl("button", "btn btn-turquoise btn-3d", "下一題字母魔方 (Enter)");
      nextBtn.type = "button";
      nextBtn.addEventListener("click", advanceScramble);
      ctrlRow.appendChild(nextBtn);
    }
    card.appendChild(ctrlRow);
    stage.appendChild(card);

    // 鍵盤直接敲字、退格與 Enter 送出支援
    const keyHandler = (ev) => {
      const tag = ev.target && ev.target.tagName ? ev.target.tagName.toUpperCase() : "";
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      if (ev.ctrlKey || ev.metaKey || ev.altKey) return;

      if (ev.key === "Enter") {
        ev.preventDefault();
        if (this._scrambleChecked) {
          advanceScramble();
        } else if (this._scrambleSlots.every((s) => s.fixed || Boolean(s.ch))) {
          submitScramble();
        }
        return;
      }
      if (this._scrambleChecked) return;

      if (ev.key === "Backspace") {
        ev.preventDefault();
        const filled = [...this._scrambleSlots].reverse().find((s) => !s.fixed && s.ch);
        if (!filled) return;
        const tile = this._scrambleTiles.find((t) => t.uid === filled.tileUid);
        if (tile) tile.used = false;
        filled.ch = "";
        filled.tileUid = null;
        this._sfx.playClick();
        this.render();
        return;
      }

      if (/^[a-zA-Z]$/.test(ev.key)) {
        const ch = ev.key.toLowerCase();
        const nextEmpty = this._scrambleSlots.find((s) => !s.fixed && !s.ch);
        if (!nextEmpty) return;
        const tile = this._scrambleTiles.find((t) => !t.used && t.ch === ch);
        if (!tile) return;
        ev.preventDefault();
        tile.used = true;
        nextEmpty.ch = tile.ch;
        nextEmpty.tileUid = tile.uid;
        this._sfx.playClick();
        this.render();
      }
    };
    window.addEventListener("keydown", keyHandler);
    this._cleanupKeyFn = () => window.removeEventListener("keydown", keyHandler);
  }

  /* ---------- 新模式 B：單字魔王對決（Vocab Boss Battle） ---------- */
  _buildBossQuestion(wordObj, roundIdx) {
    const qTypes = ["audio_meaning", "context_cloze", "collocation_pick", "confusable_pick"];
    let qType = qTypes[roundIdx % qTypes.length];

    if (qType === "collocation_pick" && (!wordObj.collocations || wordObj.collocations.length === 0)) {
      qType = "context_cloze";
    }
    if (qType === "confusable_pick" && (!wordObj.confusableWords || wordObj.confusableWords.length === 0) && wordObj.level === 1) {
      qType = roundIdx % 2 === 0 ? "audio_meaning" : "context_cloze";
    }

    const keys = ["A", "B", "C", "D"];

    if (qType === "audio_meaning") {
      const distractors = shuffleArray(this.words.filter((w) => w.id !== wordObj.id && w.zhMeaning)).slice(0, 3);
      const choices = shuffleArray([wordObj, ...distractors]);
      let answerKey = "A";
      const options = choices.map((item, i) => {
        if (item.id === wordObj.id) answerKey = keys[i];
        return { key: keys[i], text: `${item.pos ? `${item.pos} ` : ""}${item.zhMeaning}` };
      });
      return {
        qType,
        typeLabel: "聽音辨義斬",
        wordObj,
        stem: `請點擊播放「${wordObj.levelBand} 詞彙音訊」，選出正確的中文釋義：`,
        audioText: wordObj.word,
        autoSpeak: true,
        options,
        answerKey
      };
    }

    if (qType === "collocation_pick") {
      const rawCol = wordObj.collocations[0];
      const escaped = wordObj.word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const colRe = new RegExp(`\\b${escaped}[a-z]*\\b`, "i");
      const maskedCol = colRe.test(rawCol) ? rawCol.replace(colRe, "____") : `${rawCol}（對應：____）`;
      const samePos = this.words.filter((w) => w.id !== wordObj.id && w.pos === wordObj.pos);
      const distPool = samePos.length >= 3 ? samePos : this.words.filter((w) => w.id !== wordObj.id);
      const distractors = shuffleArray(distPool).slice(0, 3);
      const choices = shuffleArray([wordObj, ...distractors]);
      let answerKey = "A";
      const options = choices.map((item, i) => {
        if (item.id === wordObj.id) answerKey = keys[i];
        return { key: keys[i], text: `${item.word} (${item.pos || "字彙"})` };
      });
      return {
        qType,
        typeLabel: "搭配詞連擊",
        wordObj,
        stem: `高頻搭配詞快選：「${maskedCol}」（線索：${wordObj.zhMeaning}）`,
        audioText: rawCol,
        autoSpeak: false,
        options,
        answerKey
      };
    }

    if (qType === "confusable_pick") {
      const confCandidates = this._getConfusableCandidates(wordObj, 3);
      const choices = shuffleArray([wordObj, ...confCandidates]);
      let answerKey = "A";
      const options = choices.map((item, i) => {
        if (item.id === wordObj.id || item.word.toLowerCase() === wordObj.word.toLowerCase()) answerKey = keys[i];
        return { key: keys[i], text: item.word };
      });
      return {
        qType,
        typeLabel: "易混字破幻",
        wordObj,
        stem: wordObj.clozeSentence
          ? `請識破形似干擾字，填入最適合的單字：${wordObj.clozeSentence}`
          : `請從形似字中選出「${wordObj.zhMeaning}」的正確拼寫：`,
        audioText: wordObj.exampleEn || wordObj.word,
        autoSpeak: false,
        options,
        answerKey
      };
    }

    // 預設：語境克漏字
    const distractors = shuffleArray(this.words.filter((w) => w.id !== wordObj.id)).slice(0, 3);
    const choices = shuffleArray([wordObj, ...distractors]);
    let answerKey = "A";
    const options = choices.map((item, i) => {
      if (item.id === wordObj.id) answerKey = keys[i];
      return { key: keys[i], text: `${item.word} (${item.pos || "字彙"})` };
    });
    return {
      qType: "context_cloze",
      typeLabel: "語境克漏字",
      wordObj,
      stem: wordObj.clozeSentence || `選出最符合「${wordObj.zhMeaning}」的英文單字：`,
      audioText: wordObj.exampleEn || wordObj.word,
      autoSpeak: false,
      options,
      answerKey
    };
  }

  _initVocabBossFight(bossMeta) {
    this._bossActive = bossMeta;
    this._bossHp = bossMeta.maxHp;
    this._bossMaxHp = bossMeta.maxHp;
    this._bossHearts = 3;
    this._bossCombo = 0;
    this._bossMaxCombo = 0;
    this._bossEnergy = 0;

    const lvWords = this.words.filter((w) => w.level === bossMeta.level);
    const pool = lvWords.length >= 6 ? lvWords : this.words;
    const picked = shuffleArray(pool).slice(0, 14);
    this._bossQueue = picked.map((w, idx) => this._buildBossQuestion(w, idx));
    this._bossIdx = 0;
    this._bossSelected = null;
    this._bossSubmitted = false;
    this._bossLastDamage = 0;
    this._bossWasCrit = false;
    this._bossHitAnim = false;
    this._bossCritAnim = false;
  }

  _renderVocabBossMode(stage) {
    // 若尚未選擇魔王，展示四分級專屬關主殿堂
    if (!this._bossActive) {
      const intro = createHtmlEl("div", "diagram-info-box");
      intro.appendChild(createHtmlEl("strong", "", "單字魔王對決殿堂（LV1–LV4 分級挑戰）"));
      intro.appendChild(createHtmlEl("p", "geo-info-detail", "交替出招「聽音辨義」、「語境克漏字」、「搭配詞快選」與「易混字辨析」；連對 3 題立即觸發「語境暴擊（2 倍傷害）」！"));
      stage.appendChild(intro);

      const st = this.gamification ? this.gamification.getState() : {};
      const defeated = new Set(Array.isArray(st.defeatedBosses) ? st.defeatedBosses : []);

      const grid = createHtmlEl("div", "challenge-mode-grid");
      VOCAB_BOSS_ROSTER.forEach((boss) => {
        const isDefeated = defeated.has(boss.id);
        const card = createHtmlEl("article", "boss-select-card");
        card.dataset.defeated = String(isDefeated);
        card.appendChild(this._createVocabBossSvg(boss.emblem));
        card.appendChild(createHtmlEl("span", "eng-pos-badge", isDefeated ? `Lv.${boss.level} 已制霸 ・ 稱號：${boss.titleEarned}` : boss.subtitle));
        card.appendChild(createHtmlEl("h4", "challenge-mode-title", boss.name));
        card.appendChild(createHtmlEl("p", "challenge-mode-desc", boss.taunt));
        const btn = createHtmlEl("button", "btn btn-turquoise btn-3d", isDefeated ? `再次挑戰 Lv.${boss.level} ${boss.name}` : `迎戰 Lv.${boss.level} ${boss.name}`);
        btn.type = "button";
        btn.addEventListener("click", () => {
          this._sfx.playClick();
          this.levelFilter = boss.level;
          this._invalidateCache();
          this._initVocabBossFight(boss);
          this.render();
        });
        card.appendChild(btn);
        grid.appendChild(card);
      });
      stage.appendChild(grid);
      return;
    }

    const boss = this._bossActive;

    // 結算畫面
    if (this._bossHp <= 0 || this._bossHearts <= 0 || this._bossIdx >= this._bossQueue.length) {
      const won = this._bossHp <= 0 || (this._bossHearts > 0 && this._bossHp <= Math.round(boss.maxHp * 0.35));
      if (won) {
        this._sfx.playVictory();
        const xpReward = 100 + boss.level * 30;
        if (this.gamification) {
          this.gamification.recordBossVictory(boss.id);
          this.gamification.grantBonusXP(xpReward, `擊敗單字魔王：${boss.name}`, {
            combo: this._bossMaxCombo,
            completedAny: true
          });
        }
        const modal = createHtmlEl("div", "celebration-modal");
        const seal = createHtmlEl("div", "seal-stamp", boss.titleEarned);
        seal.dataset.rank = "dominate";
        modal.appendChild(seal);
        modal.appendChild(createHtmlEl("h3", "celebration-title", `擊敗「${boss.name}」過關！`));
        modal.appendChild(createHtmlEl("p", "celebration-subtitle", `${boss.defeatQuote}（最高連擊 ${this._bossMaxCombo} ・ 剩餘愛心 ${this._bossHearts}/3 ・ 獲得 +${xpReward} XP）`));

        const actRow = createHtmlEl("div", "geo-layer-group");
        const nextLv = boss.level < 4 ? boss.level + 1 : 1;
        const nextBoss = VOCAB_BOSS_ROSTER.find((b) => b.level === nextLv);
        if (nextBoss) {
          const nextLvBtn = createHtmlEl("button", "btn btn-turquoise btn-3d", `挑戰 Lv.${nextBoss.level} ${nextBoss.name}`);
          nextLvBtn.type = "button";
          nextLvBtn.addEventListener("click", () => {
            this.levelFilter = nextBoss.level;
            this._initVocabBossFight(nextBoss);
            this.render();
          });
          actRow.appendChild(nextLvBtn);
        }
        const hallBtn = createHtmlEl("button", "geo-layer-btn", "返回單字魔王殿堂");
        hallBtn.type = "button";
        hallBtn.addEventListener("click", () => {
          this._bossActive = null;
          this.render();
        });
        actRow.appendChild(hallBtn);
        modal.appendChild(actRow);
        stage.appendChild(modal);
      } else {
        this._sfx.playWrong();
        const modal = createHtmlEl("div", "celebration-modal");
        modal.appendChild(createHtmlEl("h3", "celebration-title", `遭「${boss.name}」反擊退場`));
        modal.appendChild(createHtmlEl("p", "celebration-subtitle", "本次答錯的單字已自動收入「單字錯字本」，先到錯字本或字塊拼圖解碼暖身後再戰！"));
        const actRow = createHtmlEl("div", "geo-layer-group");
        const retryBtn = createHtmlEl("button", "btn btn-turquoise btn-3d", `重戰 ${boss.name}`);
        retryBtn.type = "button";
        retryBtn.addEventListener("click", () => {
          this._initVocabBossFight(boss);
          this.render();
        });
        actRow.appendChild(retryBtn);
        const goMistakeBtn = createHtmlEl("button", "geo-layer-btn", "前往單字錯字本特訓");
        goMistakeBtn.type = "button";
        goMistakeBtn.addEventListener("click", () => {
          this.mode = "mistake";
          this._bossActive = null;
          this.render();
        });
        actRow.appendChild(goMistakeBtn);
        const hallBtn = createHtmlEl("button", "geo-layer-btn", "更換關主");
        hallBtn.type = "button";
        hallBtn.addEventListener("click", () => {
          this._bossActive = null;
          this.render();
        });
        actRow.appendChild(hallBtn);
        modal.appendChild(actRow);
        stage.appendChild(modal);
      }
      return;
    }

    const qItem = this._bossQueue[this._bossIdx];
    const w = qItem.wordObj;

    const arena = createHtmlEl("div", "eng-vboss-arena");
    const statusBar = createHtmlEl("section", "eng-vboss-stage");
    if (this._bossHitAnim) statusBar.dataset.hit = "true";
    if (this._bossCritAnim) statusBar.dataset.crit = "true";

    const emblemCol = createHtmlEl("div", "eng-vboss-emblem-col");
    emblemCol.appendChild(this._createVocabBossSvg(boss.emblem));
    statusBar.appendChild(emblemCol);

    const hudCol = createHtmlEl("div", "eng-vboss-hud-col");
    const titleRow = createHtmlEl("div", "eng-example-row");
    const titleMeta = createHtmlEl("div");
    titleMeta.appendChild(createHtmlEl("span", "eng-pos-badge", boss.subtitle));
    titleMeta.appendChild(createHtmlEl("h4", "eng-vboss-name", `${boss.name}（HP ${this._bossHp} / ${boss.maxHp}）`));
    titleRow.appendChild(titleMeta);

    const switchBtn = createHtmlEl("button", "geo-layer-btn", "更換魔王");
    switchBtn.type = "button";
    switchBtn.addEventListener("click", () => {
      this._bossActive = null;
      this.render();
    });
    titleRow.appendChild(switchBtn);
    hudCol.appendChild(titleRow);

    // 純 SVG 魔王血量條
    hudCol.appendChild(this._createSvgProgressBar(this._bossHp / boss.maxHp, "hp", `${boss.name} 血量`));

    // 玩家 3 顆純 SVG 愛心 ＋ 連擊必殺能量條
    const playerStatsRow = createHtmlEl("div", "eng-vboss-player-row");
    const heartsWrap = createHtmlEl("div", "eng-vboss-hearts");
    heartsWrap.appendChild(createHtmlEl("span", "eng-vboss-stat-label", "生命愛心："));
    for (let h = 1; h <= 3; h += 1) {
      heartsWrap.appendChild(this._createHeartSvg(h > this._bossHearts));
    }
    playerStatsRow.appendChild(heartsWrap);

    const energyWrap = createHtmlEl("div", "eng-vboss-energy");
    const energyMod = this._bossEnergy % 3;
    const isCharged = this._bossCombo > 0 && energyMod === 2;
    energyWrap.appendChild(
      createHtmlEl(
        "span",
        "eng-vboss-stat-label",
        isCharged ? "必殺能量：蓄滿（下題命中觸發 2 倍暴擊！）" : `必殺能量：${energyMod} / 3（連對 3 題暴擊）`
      )
    );
    energyWrap.appendChild(this._createSvgProgressBar((isCharged ? 3 : energyMod) / 3, "energy", "連擊必殺能量條"));
    playerStatsRow.appendChild(energyWrap);
    hudCol.appendChild(playerStatsRow);

    if (this._bossSubmitted && this._bossWasCrit) {
      const critSeal = createHtmlEl("div", "eng-crit-banner", `語境暴擊！造成 ${this._bossLastDamage} 點雙倍傷害！`);
      hudCol.appendChild(critSeal);
    }
    statusBar.appendChild(hudCol);
    arena.appendChild(statusBar);

    // 戰鬥出題區
    const qCard = createHtmlEl("div", "eng-vocab-card");
    const qTop = createHtmlEl("div", "eng-audio-bar");
    const qMeta = createHtmlEl("div", "geo-layer-group");
    qMeta.appendChild(createHtmlEl("span", "eng-pos-badge", `出招題型：${qItem.typeLabel}`));
    qMeta.appendChild(createHtmlEl("span", "eng-pos-badge", `第 ${this._bossIdx + 1} / ${this._bossQueue.length} 回合 ・ 連擊 ${this._bossCombo}`));
    qTop.appendChild(qMeta);

    const listenBtn = createHtmlEl("button", "eng-audio-btn", "播放題目發音");
    listenBtn.type = "button";
    listenBtn.addEventListener("click", () => this._speak(qItem.audioText));
    qTop.appendChild(listenBtn);
    qCard.appendChild(qTop);

    qCard.appendChild(createHtmlEl("h4", "game-question-stem", qItem.stem));

    if (!this._bossSubmitted && qItem.autoSpeak) {
      this._speak(qItem.audioText);
    }

    const handleBossPick = (chosenKey) => {
      if (this._bossSubmitted) return;
      this._bossSelected = chosenKey;
      this._bossSubmitted = true;
      const isOk = chosenKey === qItem.answerKey;

      if (isOk) {
        this._bossCombo += 1;
        this._bossMaxCombo = Math.max(this._bossMaxCombo, this._bossCombo);
        this._bossEnergy += 1;
        const isCrit = this._bossCombo % 3 === 0;
        const dmg = isCrit ? 40 : 20;
        this._bossLastDamage = dmg;
        this._bossWasCrit = isCrit;
        this._bossHitAnim = true;
        this._bossCritAnim = isCrit;
        this._bossHp = Math.max(0, this._bossHp - dmg);
        if (isCrit) this._sfx.playCrit();
        else this._sfx.playCorrect(this._bossCombo);
        this._recordSrs(w.id, isCrit ? 5 : 4, true);
        this._resolveWordMistake(w, true);
        if (this.gamification) {
          this.gamification.grantBonusXP(isCrit ? 30 : 18, "單字魔王對決命中", { combo: this._bossCombo, completedAny: true });
          this.gamification.recordDailyProgress({ type: "challenge", correctDelta: 1 });
        }
      } else {
        this._bossCombo = 0;
        this._bossEnergy = 0;
        this._bossLastDamage = 0;
        this._bossWasCrit = false;
        this._bossHitAnim = false;
        this._bossCritAnim = false;
        this._bossHearts = Math.max(0, this._bossHearts - 1);
        this._sfx.playWrong();
        this._recordSrs(w.id, 1, true);
        this._recordWordMistake(w, chosenKey);
        this._speak(w.word);
      }
      this.render();
    };

    qCard.appendChild(
      createFourColorChoiceGrid(qItem.options, {
        selectedKey: this._bossSelected,
        answerKey: qItem.answerKey,
        submitted: this._bossSubmitted,
        onSelect: handleBossPick
      })
    );

    const advanceBoss = () => {
      this._bossIdx += 1;
      this._bossSelected = null;
      this._bossSubmitted = false;
      this._bossHitAnim = false;
      this._bossCritAnim = false;
      this.render();
    };

    if (!this._bossSubmitted) {
      this._cleanupKeyFn = attachDigitShortcuts(handleBossPick);
    } else {
      const isOk = this._bossSelected === qItem.answerKey;
      const fb = createHtmlEl("div", "eng-feedback-item");
      fb.dataset.severity = isOk ? "tip" : "error";
      fb.appendChild(
        createHtmlEl(
          "strong",
          "",
          isOk
            ? `攻擊命中！對 ${boss.name} 造成 ${this._bossLastDamage} 點傷害！${w.word} ${w.phonetic}（${w.zhMeaning}）`
            : `遭 ${boss.name} 反擊！已收入錯字本。正解：(${qItem.answerKey}) ${w.word} ${w.phonetic} — ${w.zhMeaning}`
        )
      );
      if (w.exampleEn) {
        fb.appendChild(createHtmlEl("p", "", `例句：${w.exampleEn}（${w.exampleZh || ""}）`));
      }
      const rootCard = this._buildRootMemoryCard(w, !isOk || w.level >= 2);
      if (rootCard) fb.appendChild(rootCard);

      const actRow = createHtmlEl("div", "geo-layer-group");
      const sayWordBtn = createHtmlEl("button", "eng-audio-btn", "聆聽單字與例句");
      sayWordBtn.type = "button";
      sayWordBtn.addEventListener("click", () => this._speak(w.exampleEn || w.word));
      actRow.appendChild(sayWordBtn);

      const nextBtn = createHtmlEl(
        "button",
        "btn btn-turquoise btn-3d",
        this._bossHp <= 0 || this._bossHearts <= 0 || this._bossIdx + 1 >= this._bossQueue.length ? "查看魔王對決結算" : "繼續下一招 (Enter)"
      );
      nextBtn.type = "button";
      nextBtn.addEventListener("click", advanceBoss);
      actRow.appendChild(nextBtn);
      fb.appendChild(actRow);
      qCard.appendChild(fb);

      const enterHandler = (ev) => {
        if (ev.key === "Enter") {
          ev.preventDefault();
          advanceBoss();
        }
      };
      window.addEventListener("keydown", enterHandler);
      this._cleanupKeyFn = () => window.removeEventListener("keydown", enterHandler);
    }

    arena.appendChild(qCard);
    stage.appendChild(arena);
  }

  /* ---------- 新模式 C：易混字排雷與搭配詞對決（Radar） ---------- */
  _buildRadarQuestions(filteredWords) {
    // 若全域篩選為 all，優先抽取 LV2-LV4 字彙；否則依照篩選
    let pool = filteredWords.length >= 4 ? filteredWords : this.words;
    if (this.levelFilter === "all") {
      const adv = pool.filter((w) => w.level >= 2);
      if (adv.length >= 6) pool = adv;
    }

    const withConf = pool.filter((w) => w.confusableWords.length > 0);
    const withCol = pool.filter((w) => w.collocations.length > 0);
    const orderedPool = shuffleArray(pool);

    const buildConfusableQ = (target) => {
      const confs = this._getConfusableCandidates(target, 3);
      const keys = ["A", "B", "C", "D"];
      const choices = shuffleArray([target, ...confs]);
      let answerKey = "A";
      const options = choices.map((item, i) => {
        if (item.id === target.id || item.word.toLowerCase() === target.word.toLowerCase()) answerKey = keys[i];
        return { key: keys[i], text: item.word };
      });
      return {
        kind: "confusable",
        kindLabel: "易混淆字排雷",
        wordObj: target,
        stem: target.clozeSentence
          ? `形似字辨析（中文線索：${target.zhMeaning}）：${target.clozeSentence}`
          : `請選出「${target.pos} ${target.zhMeaning}」的正確拼寫：`,
        options,
        answerKey,
        contrastWords: [target, ...confs]
      };
    };

    const buildCollocationQ = (target) => {
      const col = target.collocations[0] || `${target.word}`;
      const escaped = target.word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const colRe = new RegExp(`\\b${escaped}[a-z]*\\b`, "i");
      const masked = colRe.test(col) ? col.replace(colRe, "____") : `${col}（線索：____）`;
      const confs = this._getConfusableCandidates(target, 3);
      const keys = ["A", "B", "C", "D"];
      const choices = shuffleArray([target, ...confs]);
      let answerKey = "A";
      const options = choices.map((item, i) => {
        if (item.id === target.id) answerKey = keys[i];
        return { key: keys[i], text: `${item.word} (${item.pos || "詞彙"})` };
      });
      return {
        kind: "collocation",
        kindLabel: "搭配詞實戰填空",
        wordObj: target,
        collocationFull: col,
        stem: `真實搭配詞填空：「${masked}」（中文：${target.zhMeaning}）`,
        options,
        answerKey,
        contrastWords: [target, ...confs]
      };
    };

    const items = [];
    for (let i = 0; i < 24; i += 1) {
      let useCol = this._radarFocus === "collocation" || (this._radarFocus === "mixed" && i % 2 === 1);
      if (useCol && withCol.length === 0) useCol = false;
      if (useCol) {
        const w = withCol[i % withCol.length];
        items.push(buildCollocationQ(w));
      } else {
        const src = withConf.length > 0 && i % 3 !== 2 ? withConf : orderedPool;
        const w = src[i % src.length];
        items.push(buildConfusableQ(w));
      }
    }
    return shuffleArray(items);
  }

  _renderRadarMode(stage, filteredWords) {
    const startRadar = () => {
      this._clearTimersAndShortcuts();
      this._radarQueue = this._buildRadarQuestions(filteredWords);
      this._radarIdx = 0;
      this._radarSelected = null;
      this._radarSubmitted = false;
      this._radarPaused = false;
      this._radarTimeLeft = 60;
      this._radarCombo = 0;
      this._radarMaxCombo = 0;
      this._radarClearedCount = 0;
      this._radarTotalAnswered = 0;
      this._radarPhase = "playing";
      this.render();

      this._radarTimerId = setInterval(() => {
        if (this._radarPaused || this._radarPhase !== "playing") return;
        this._radarTimeLeft -= 1;
        const timerText = this.container ? this.container.querySelector(".eng-radar-timer-text") : null;
        const timerBar = this.container ? this.container.querySelector(".eng-radar-timer-bar") : null;
        if (timerText) timerText.textContent = `剩餘 ${this._radarTimeLeft} 秒`;
        if (timerBar) timerBar.value = this._radarTimeLeft;
        if (this._radarTimeLeft <= 0) {
          this._clearTimersAndShortcuts();
          this._radarPhase = "done";
          this.render();
        }
      }, 1000);
    };

    if (this._radarPhase === "setup") {
      const card = createHtmlEl("div", "eng-vocab-card");
      card.appendChild(createHtmlEl("span", "eng-pos-badge", "專攻 LV2–LV4 高頻陷阱"));
      card.appendChild(createHtmlEl("h4", "geo-title", "易混字排雷與搭配詞對決（60 秒極限辨析）"));
      card.appendChild(createHtmlEl("p", "geo-info-detail", "專治形似字（如 adapt / adopt、efficient / effective）與真實搭配詞！作答後計時會自動暫停，讓你安心檢視「易混對比卡」並聆聽發音。"));

      const focusRow = createHtmlEl("div", "geo-layer-group");
      [
        { id: "mixed", label: "綜合排雷（易混字 + 搭配詞）" },
        { id: "confusable", label: "專攻易混淆字辨析" },
        { id: "collocation", label: "專攻真實搭配詞填空" }
      ].forEach((f) => {
        const b = createHtmlEl("button", "geo-layer-btn", f.label);
        b.type = "button";
        b.dataset.active = String(this._radarFocus === f.id);
        b.addEventListener("click", () => {
          this._radarFocus = f.id;
          this.render();
        });
        focusRow.appendChild(b);
      });
      card.appendChild(focusRow);

      const goBtn = createHtmlEl("button", "btn btn-turquoise btn-3d", "啟動 60 秒排雷對決");
      goBtn.type = "button";
      goBtn.addEventListener("click", () => {
        this._sfx.playClick();
        startRadar();
      });
      card.appendChild(goBtn);
      stage.appendChild(card);
      return;
    }

    if (this._radarPhase === "done") {
      this._sfx.playVictory();
      const acc = this._radarTotalAnswered > 0 ? Math.round((this._radarClearedCount / this._radarTotalAnswered) * 100) : 0;
      const xpEarned = this._radarClearedCount * 14 + (acc >= 80 ? 35 : 15);
      if (this.gamification) {
        this.gamification.grantBonusXP(xpEarned, "完成易混字與搭配詞排雷", {
          combo: this._radarMaxCombo,
          completedAny: true
        });
      }
      const box = createHtmlEl("div", "celebration-modal");
      const seal = createHtmlEl("div", "seal-stamp", acc >= 85 ? "排雷宗師" : "精準辨析");
      seal.dataset.rank = acc >= 85 ? "dominate" : "great";
      box.appendChild(seal);
      box.appendChild(createHtmlEl("h3", "celebration-title", "排雷對決結算！"));
      box.appendChild(createHtmlEl("p", "celebration-subtitle", `成功排除 ${this._radarClearedCount} / ${this._radarTotalAnswered} 題地雷（正確率 ${acc}% ・ 最高連擊 ${this._radarMaxCombo} ・ 獲得 +${xpEarned} XP）`));
      const actRow = createHtmlEl("div", "geo-layer-group");
      const againBtn = createHtmlEl("button", "btn btn-turquoise btn-3d", "再來一局 60 秒排雷");
      againBtn.type = "button";
      againBtn.addEventListener("click", startRadar);
      actRow.appendChild(againBtn);
      const backBtn = createHtmlEl("button", "geo-layer-btn", "調整排雷題型");
      backBtn.type = "button";
      backBtn.addEventListener("click", () => {
        this._radarPhase = "setup";
        this.render();
      });
      actRow.appendChild(backBtn);
      box.appendChild(actRow);
      stage.appendChild(box);
      return;
    }

    if (this._radarIdx >= this._radarQueue.length) {
      this._radarQueue = this._buildRadarQuestions(filteredWords);
      this._radarIdx = 0;
    }

    const qItem = this._radarQueue[this._radarIdx];
    const w = qItem.wordObj;

    const hud = createHtmlEl("div", "game-hud");
    hud.appendChild(
      createHtmlEl(
        "span",
        "eng-radar-timer-text",
        this._radarPaused ? `剩餘 ${this._radarTimeLeft} 秒（檢視對比卡・計時暫停）` : `剩餘 ${this._radarTimeLeft} 秒`
      )
    );
    const bar = createHtmlEl("progress", "game-timer-bar eng-radar-timer-bar");
    bar.max = 60;
    bar.value = this._radarTimeLeft;
    hud.appendChild(bar);
    const comboBadge = createHtmlEl("span", "game-combo-badge", `連擊 ${this._radarCombo} ・ 排雷 ${this._radarClearedCount}`);
    comboBadge.dataset.comboPulse = String(this._radarCombo >= 2);
    hud.appendChild(comboBadge);
    stage.appendChild(hud);

    const card = createHtmlEl("div", "eng-vocab-card");
    const topMeta = createHtmlEl("div", "eng-audio-bar");
    const metaGrp = createHtmlEl("div", "geo-layer-group");
    metaGrp.appendChild(createHtmlEl("span", "eng-pos-badge", qItem.kindLabel));
    metaGrp.appendChild(createHtmlEl("span", "eng-pos-badge", `Lv.${w.level} (${w.levelBand}) ・ ${w.theme}`));
    topMeta.appendChild(metaGrp);

    const endEarlyBtn = createHtmlEl("button", "geo-layer-btn", "提前結算本局");
    endEarlyBtn.type = "button";
    endEarlyBtn.addEventListener("click", () => {
      this._clearTimersAndShortcuts();
      this._radarPhase = "done";
      this.render();
    });
    topMeta.appendChild(endEarlyBtn);
    card.appendChild(topMeta);

    card.appendChild(createHtmlEl("h4", "game-question-stem", qItem.stem));

    const handleRadarPick = (chosenKey) => {
      if (this._radarSubmitted) return;
      this._radarSelected = chosenKey;
      this._radarSubmitted = true;
      this._radarPaused = true;
      this._radarTotalAnswered += 1;
      const isOk = chosenKey === qItem.answerKey;
      if (isOk) {
        this._radarClearedCount += 1;
        this._radarCombo += 1;
        this._radarMaxCombo = Math.max(this._radarMaxCombo, this._radarCombo);
        this._sfx.playCorrect(this._radarCombo);
        this._recordSrs(w.id, 4, true);
        this._resolveWordMistake(w, true);
      } else {
        this._radarCombo = 0;
        this._sfx.playWrong();
        this._recordSrs(w.id, 1, true);
        this._recordWordMistake(w, chosenKey);
      }
      this._speak(qItem.collocationFull || w.word);
      this.render();
    };

    card.appendChild(
      createFourColorChoiceGrid(qItem.options, {
        selectedKey: this._radarSelected,
        answerKey: qItem.answerKey,
        submitted: this._radarSubmitted,
        onSelect: handleRadarPick
      })
    );

    const advanceRadar = () => {
      this._radarIdx += 1;
      this._radarSelected = null;
      this._radarSubmitted = false;
      this._radarPaused = false;
      this.render();
    };

    if (!this._radarSubmitted) {
      this._cleanupKeyFn = attachDigitShortcuts(handleRadarPick);
    } else {
      const isOk = this._radarSelected === qItem.answerKey;
      const fb = createHtmlEl("div", "eng-feedback-item");
      fb.dataset.severity = isOk ? "tip" : "error";
      fb.appendChild(
        createHtmlEl(
          "strong",
          "",
          isOk
            ? `成功排雷！正解：(${qItem.answerKey}) ${w.word} ${w.phonetic}`
            : `踩到干擾項！正解為 (${qItem.answerKey}) ${w.word} ${w.phonetic}`
        )
      );
      if (w.exampleEn) {
        fb.appendChild(createHtmlEl("p", "", `例句：${w.exampleEn}（${w.exampleZh || ""}）`));
      }

      // 易混對比卡
      const contrastCard = createHtmlEl("div", "eng-radar-contrast-card");
      contrastCard.appendChild(createHtmlEl("strong", "", "易混對比卡（點擊各單字聆聽區辨發音）："));
      const contrastGrid = createHtmlEl("div", "eng-radar-contrast-grid");
      qItem.contrastWords.forEach((cw) => {
        const isTarget = cw.word.toLowerCase() === w.word.toLowerCase();
        const item = createHtmlEl("button", "eng-radar-contrast-item");
        item.type = "button";
        item.dataset.target = String(isTarget);
        item.appendChild(createHtmlEl("strong", "", `${cw.word} ${cw.pos || ""}`));
        item.appendChild(createHtmlEl("span", "geo-info-detail", cw.zhMeaning || "形似易混字"));
        item.addEventListener("click", () => this._speak(cw.word));
        contrastGrid.appendChild(item);
      });
      contrastCard.appendChild(contrastGrid);
      if (w.confusableNote) {
        contrastCard.appendChild(createHtmlEl("p", "eng-memory-tip-box", `易混區辨重點：${w.confusableNote}`));
      }
      if (w.memoryTip) {
        contrastCard.appendChild(createHtmlEl("p", "geo-info-detail", `記憶對照提示：${w.memoryTip}`));
      }
      fb.appendChild(contrastCard);

      const nextBtn = createHtmlEl("button", "btn btn-turquoise btn-3d", "繼續下一題排雷 (Enter)");
      nextBtn.type = "button";
      nextBtn.addEventListener("click", advanceRadar);
      fb.appendChild(nextBtn);
      card.appendChild(fb);

      const enterHandler = (ev) => {
        if (ev.key === "Enter" || ev.key === " ") {
          ev.preventDefault();
          advanceRadar();
        }
      };
      window.addEventListener("keydown", enterHandler);
      this._cleanupKeyFn = () => window.removeEventListener("keydown", enterHandler);
    }

    stage.appendChild(card);
  }

  /* ---------- 模式 2：段落與故事闖關記憶（Paragraph + Story Sprint） ---------- */
  _prepareStoryBank(para, segments) {
    if (this._storyBankParaId === para.id && this._storyBankItems.length > 0) return;
    const tokenSegs = segments.filter((s) => s.type === "token");
    this._storyBankItems = shuffleArray(
      tokenSegs.map((seg, i) => ({
        uid: `${para.id}-bank-${i}`,
        surface: seg.surface,
        wordId: seg.wordId
      }))
    );
    this._storyBankParaId = para.id;
    this._storySelectedAssignments.clear();
    this._storyActiveBlankKey = tokenSegs.length > 0 ? `${para.id}-sb-0` : null;
    this._storyChecked = false;
    this._storyPassed = false;
  }

  _renderParagraphMode(stage) {
    const matchedParas = this.paragraphs.filter((p) => {
      if (this.levelFilter !== "all" && Number(p.level) !== Number(this.levelFilter)) return false;
      if (this.themeFilter !== "all" && p.theme !== this.themeFilter) return false;
      if (this._paraGenreFilter !== "all" && p.storyGenre !== this._paraGenreFilter) return false;
      if (this._paraAdvOnly && Number(p.level) < 2) return false;
      return true;
    });
    const list = matchedParas.length > 0 ? matchedParas : this.paragraphs;
    if (list.length === 0) {
      stage.appendChild(createHtmlEl("div", "diagram-info-box", "目前尚無段落複習資料。"));
      return;
    }
    if (this._paraIdx >= list.length) this._paraIdx = 0;
    const para = list[this._paraIdx];
    const segments = parseParagraphSegments(para.passageEn, para.wordIds, this.wordMap);

    // 故事闖關篩選與徽章進度條
    const storyFilterBar = createHtmlEl("div", "eng-story-genre-bar");
    const badgeSummary = createHtmlEl("div", "geo-layer-group");
    badgeSummary.appendChild(this._createStoryBadgeSvg(this._storyUnlockedSet.size > 0));
    badgeSummary.appendChild(
      createHtmlEl("strong", "", `故事徽章收集：${this._storyUnlockedSet.size} / ${this.paragraphs.length} 篇`)
    );
    storyFilterBar.appendChild(badgeSummary);

    const genreGroup = createHtmlEl("div", "geo-layer-group");
    const advBtn = createHtmlEl("button", "geo-layer-btn", "專攻 LV2–LV4 進階篇章");
    advBtn.type = "button";
    advBtn.dataset.active = String(this._paraAdvOnly);
    advBtn.addEventListener("click", () => {
      this._paraAdvOnly = !this._paraAdvOnly;
      this._paraIdx = 0;
      this._storyBankParaId = "";
      this.render();
    });
    genreGroup.appendChild(advBtn);

    const genreSel = createHtmlEl("select", "eng-rate-btn");
    genreSel.setAttribute("aria-label", "依故事類型篩選");
    const allGenreOpt = document.createElement("option");
    allGenreOpt.value = "all";
    allGenreOpt.textContent = "全部故事類型";
    genreSel.appendChild(allGenreOpt);
    this.storyGenres.forEach((g) => {
      const o = document.createElement("option");
      o.value = g;
      o.textContent = g;
      if (this._paraGenreFilter === g) o.selected = true;
      genreSel.appendChild(o);
    });
    genreSel.addEventListener("change", (e) => {
      this._paraGenreFilter = e.target.value;
      this._paraIdx = 0;
      this._storyBankParaId = "";
      this.render();
    });
    genreGroup.appendChild(genreSel);
    storyFilterBar.appendChild(genreGroup);
    stage.appendChild(storyFilterBar);

    // 篇章快速選擇徽章列（顯示進度徽章）
    const chapterStrip = createHtmlEl("div", "eng-story-chapter-grid");
    list.slice(0, 18).forEach((item, idx) => {
      const isDone = this._storyUnlockedSet.has(item.id);
      const chip = createHtmlEl("button", "eng-story-chapter-chip");
      chip.type = "button";
      chip.dataset.active = String(idx === this._paraIdx);
      chip.dataset.unlocked = String(isDone);
      chip.appendChild(this._createStoryBadgeSvg(isDone));
      const meta = createHtmlEl("span", "eng-story-chapter-meta");
      meta.appendChild(createHtmlEl("strong", "", `Lv.${item.level} ${item.title}`));
      meta.appendChild(createHtmlEl("span", "", `${item.storyGenre}${isDone ? " ・ 已解鎖徽章" : ""}`));
      chip.appendChild(meta);
      chip.addEventListener("click", () => {
        this.audio.stop();
        this._paraIdx = idx;
        this._paraActiveWordId = null;
        this._paraBlankInputs.clear();
        this._paraClozeChecked = false;
        this._storyBankParaId = "";
        this._sfx.playClick();
        this.render();
      });
      chapterStrip.appendChild(chip);
    });
    stage.appendChild(chapterStrip);

    // 段落切換與四大記憶子模式控制列（保留既有三模式＋新增故事闖關模式）
    const topCtrl = createHtmlEl("div", "eng-audio-bar");
    const subTabs = createHtmlEl("div", "geo-layer-group");
    [
      { id: "highlight", label: "高亮點字查義模式" },
      { id: "shadowing", label: "全段逐句語音跟讀" },
      { id: "cloze", label: "段落克漏字記憶測驗" },
      { id: "story", label: "故事闖關挑戰 (Story Sprint)" }
    ].forEach((sm) => {
      const b = createHtmlEl("button", "eng-rate-btn", sm.label);
      b.type = "button";
      b.dataset.active = String(this._paraSubMode === sm.id);
      b.addEventListener("click", () => {
        this.audio.stop();
        this._paraSubMode = sm.id;
        this._paraActiveSentenceIdx = -1;
        this._paraClozeChecked = false;
        if (sm.id === "story") {
          this._storyBankParaId = "";
        }
        this._sfx.playClick();
        this.render();
      });
      subTabs.appendChild(b);
    });
    topCtrl.appendChild(subTabs);

    const paraNav = createHtmlEl("div", "geo-layer-group");
    const prevP = createHtmlEl("button", "geo-layer-btn", "上一篇");
    prevP.type = "button";
    prevP.addEventListener("click", () => {
      this.audio.stop();
      this._paraIdx = (this._paraIdx - 1 + list.length) % list.length;
      this._paraActiveWordId = null;
      this._paraBlankInputs.clear();
      this._paraClozeChecked = false;
      this._storyBankParaId = "";
      this.render();
    });
    const nextP = createHtmlEl("button", "geo-layer-btn", "下一篇");
    nextP.type = "button";
    nextP.addEventListener("click", () => {
      this.audio.stop();
      this._paraIdx = (this._paraIdx + 1) % list.length;
      this._paraActiveWordId = null;
      this._paraBlankInputs.clear();
      this._paraClozeChecked = false;
      this._storyBankParaId = "";
      this.render();
    });
    paraNav.appendChild(prevP);
    paraNav.appendChild(createHtmlEl("span", "eng-pos-badge", `第 ${this._paraIdx + 1} / ${list.length} 篇`));
    paraNav.appendChild(nextP);
    topCtrl.appendChild(paraNav);
    stage.appendChild(topCtrl);

    const card = createHtmlEl("article", "eng-vocab-card");
    const badgeRow = createHtmlEl("div", "geo-layer-group");
    badgeRow.appendChild(createHtmlEl("span", "eng-pos-badge", `Lv.${para.level || 1} ・ ${para.storyGenre || para.theme || "主題短文"}`));
    if (this._storyUnlockedSet.has(para.id)) {
      badgeRow.appendChild(createHtmlEl("span", "eng-pos-badge", "已取得本篇故事徽章"));
    }
    card.appendChild(badgeRow);
    card.appendChild(createHtmlEl("h4", "geo-title", para.title || "語境記憶短文"));

    if (para.studyTip) {
      const tipBox = createHtmlEl("div", "eng-memory-tip-box");
      tipBox.appendChild(createHtmlEl("strong", "", "篇章攻略（Study Tip）："));
      tipBox.appendChild(document.createTextNode(para.studyTip));
      card.appendChild(tipBox);
    }

    // 語音跟讀列
    const audioBar = createHtmlEl("div", "eng-audio-bar");
    const audioLeft = createHtmlEl("div", "geo-layer-group");
    const playParaBtn = createHtmlEl("button", "eng-audio-btn", "全段逐句朗讀");
    playParaBtn.type = "button";
    playParaBtn.addEventListener("click", () => {
      this.audio.speakParagraphSentences(para.passageEn, {
        onSentenceStart: (sIdx) => {
          this._paraActiveSentenceIdx = sIdx;
          const sentEls = card.querySelectorAll(".eng-shadow-sentence");
          sentEls.forEach((el, idx) => {
            el.dataset.active = String(idx === sIdx);
          });
        },
        onComplete: () => {
          this._paraActiveSentenceIdx = -1;
          const sentEls = card.querySelectorAll(".eng-shadow-sentence");
          sentEls.forEach((el) => {
            el.dataset.active = "false";
          });
        }
      });
    });
    audioLeft.appendChild(playParaBtn);

    const stopBtn = createHtmlEl("button", "geo-layer-btn", "停止朗讀");
    stopBtn.type = "button";
    stopBtn.addEventListener("click", () => {
      this.audio.stop();
      this._paraActiveSentenceIdx = -1;
    });
    audioLeft.appendChild(stopBtn);

    const zhToggleBtn = createHtmlEl("button", "geo-layer-btn", this._paraShowZh ? "隱藏中文翻譯" : "顯示中文翻譯");
    zhToggleBtn.type = "button";
    zhToggleBtn.dataset.active = String(this._paraShowZh);
    zhToggleBtn.addEventListener("click", () => {
      this._paraShowZh = !this._paraShowZh;
      this.render();
    });
    audioLeft.appendChild(zhToggleBtn);
    audioBar.appendChild(audioLeft);

    const rateGroup = createHtmlEl("div", "eng-rate-group");
    [0.75, 1.0, 1.15].forEach((r) => {
      const rb = createHtmlEl("button", "eng-rate-btn", `${r}x`);
      rb.type = "button";
      rb.dataset.active = String(Math.abs(this.audio.getState().rate - r) < 0.05);
      rb.addEventListener("click", () => {
        this.audio.setRate(r);
        this.render();
      });
      rateGroup.appendChild(rb);
    });
    audioBar.appendChild(rateGroup);
    card.appendChild(audioBar);

    const paraBox = createHtmlEl("div", "eng-paragraph-box");

    if (this._paraSubMode === "shadowing") {
      const sentences = splitEnglishSentences(para.passageEn);
      sentences.forEach((sent, idx) => {
        const sRow = createHtmlEl("div", "eng-example-row eng-shadow-sentence");
        sRow.dataset.active = String(this._paraActiveSentenceIdx === idx);
        sRow.appendChild(createHtmlEl("span", "", `${idx + 1}. ${sent}`));
        const sBtn = createHtmlEl("button", "eng-audio-btn", "跟讀此句");
        sBtn.type = "button";
        sBtn.addEventListener("click", () => this._speak(sent));
        sRow.appendChild(sBtn);
        paraBox.appendChild(sRow);
      });
      card.appendChild(paraBox);
    } else if (this._paraSubMode === "cloze") {
      let blankCounter = 0;
      const tokenItems = [];
      segments.forEach((seg) => {
        if (seg.type === "text") {
          paraBox.appendChild(document.createTextNode(seg.text));
        } else {
          const bKey = `${para.id}-b-${blankCounter}`;
          blankCounter += 1;
          tokenItems.push({ key: bKey, answer: seg.surface, wordId: seg.wordId });

          const input = createHtmlEl("input", "eng-para-blank");
          input.type = "text";
          input.placeholder = `${seg.surface[0]}${"_".repeat(Math.max(2, seg.surface.length - 1))}`;
          input.value = this._paraBlankInputs.get(bKey) || "";
          if (this._paraClozeChecked) {
            const isOk = input.value.trim().toLowerCase() === seg.surface.toLowerCase();
            input.dataset.state = isOk ? "correct" : "wrong";
          }
          input.addEventListener("input", (e) => {
            this._paraBlankInputs.set(bKey, e.target.value);
          });
          paraBox.appendChild(input);
        }
      });
      card.appendChild(paraBox);

      if (tokenItems.length > 0) {
        const bankRow = createHtmlEl("div", "eng-collocation-row");
        bankRow.appendChild(createHtmlEl("span", "timeline-filter-label", "本篇詞庫參考："));
        const uniqueHints = Array.from(new Set(tokenItems.map((t) => t.answer)));
        uniqueHints.forEach((ans) => {
          bankRow.appendChild(createHtmlEl("span", "eng-pos-badge", ans));
        });
        card.appendChild(bankRow);

        const checkWrap = createHtmlEl("div", "geo-layer-group");
        const checkBtn = createHtmlEl("button", "btn btn-turquoise btn-3d", "批改段落克漏字");
        checkBtn.type = "button";
        checkBtn.addEventListener("click", () => {
          this._paraClozeChecked = true;
          let correctCnt = 0;
          tokenItems.forEach((item) => {
            const userVal = (this._paraBlankInputs.get(item.key) || "").trim().toLowerCase();
            const ok = userVal === item.answer.toLowerCase();
            if (ok) correctCnt += 1;
            const wObj = this.wordMap.get(item.wordId);
            if (wObj) {
              if (ok) this._resolveWordMistake(wObj, true);
              else this._recordWordMistake(wObj, userVal);
            }
          });
          if (correctCnt === tokenItems.length) this._sfx.playVictory();
          else if (correctCnt > 0) this._sfx.playCorrect(1);
          else this._sfx.playWrong();
          if (this.gamification && correctCnt > 0) {
            this.gamification.grantBonusXP(correctCnt * 10, "完成段落語境填空記憶", { completedAny: true });
          }
          this.render();
        });
        checkWrap.appendChild(checkBtn);
        card.appendChild(checkWrap);
      }
    } else if (this._paraSubMode === "story") {
      // 故事記憶挑戰（Story Sprint：點擊空格＋詞彙膠囊組裝，全對批次加入 SRS）
      this._prepareStoryBank(para, segments);
      const storyBlanks = [];
      let sIdx = 0;
      const usedBankUids = new Set(this._storySelectedAssignments.values());

      segments.forEach((seg) => {
        if (seg.type === "text") {
          paraBox.appendChild(document.createTextNode(seg.text));
        } else {
          const bKey = `${para.id}-sb-${sIdx}`;
          const blankNum = sIdx + 1;
          sIdx += 1;
          const assignedUid = this._storySelectedAssignments.get(bKey);
          const bankItem = assignedUid ? this._storyBankItems.find((b) => b.uid === assignedUid) : null;
          storyBlanks.push({ key: bKey, answer: seg.surface, wordId: seg.wordId, filled: bankItem ? bankItem.surface : "" });

          const bBtn = createHtmlEl(
            "button",
            "eng-story-blank",
            bankItem ? bankItem.surface : `(${blankNum}) ______`
          );
          bBtn.type = "button";
          bBtn.dataset.active = String(this._storyActiveBlankKey === bKey);
          bBtn.dataset.filled = String(Boolean(bankItem));
          if (this._storyChecked) {
            const ok = bankItem && bankItem.surface.toLowerCase() === seg.surface.toLowerCase();
            bBtn.dataset.state = ok ? "correct" : "wrong";
          }
          bBtn.addEventListener("click", () => {
            this._sfx.playClick();
            if (bankItem && !this._storyPassed) {
              this._storySelectedAssignments.delete(bKey);
              this._storyChecked = false;
            }
            this._storyActiveBlankKey = bKey;
            this.render();
          });
          paraBox.appendChild(bBtn);
        }
      });
      card.appendChild(paraBox);

      // 詞彙線索庫（點擊填寫目標空格）
      const bankZone = createHtmlEl("div", "eng-story-bank");
      bankZone.appendChild(createHtmlEl("span", "timeline-filter-label", "點擊詞塊填入故事空格（再點空格可退回）："));
      const chipsWrap = createHtmlEl("div", "eng-collocation-row");
      this._storyBankItems.forEach((bItem) => {
        const isUsed = usedBankUids.has(bItem.uid);
        const chip = createHtmlEl("button", "eng-word-tile", bItem.surface);
        chip.type = "button";
        chip.dataset.placed = String(isUsed);
        chip.disabled = isUsed || this._storyPassed;
        chip.addEventListener("click", () => {
          let targetKey = this._storyActiveBlankKey;
          if (!targetKey || this._storySelectedAssignments.has(targetKey)) {
            const firstEmpty = storyBlanks.find((sb) => !this._storySelectedAssignments.has(sb.key));
            targetKey = firstEmpty ? firstEmpty.key : storyBlanks[0]?.key;
          }
          if (!targetKey) return;
          this._storySelectedAssignments.set(targetKey, bItem.uid);
          this._storyChecked = false;
          const nextEmpty = storyBlanks.find((sb) => !this._storySelectedAssignments.has(sb.key));
          this._storyActiveBlankKey = nextEmpty ? nextEmpty.key : null;
          this._sfx.playClick();
          this._speak(bItem.surface);
          this.render();
        });
        chipsWrap.appendChild(chip);
      });
      bankZone.appendChild(chipsWrap);
      card.appendChild(bankZone);

      const actRow = createHtmlEl("div", "geo-layer-group");
      if (!this._storyPassed) {
        const checkStoryBtn = createHtmlEl("button", "btn btn-turquoise btn-3d", "完成故事闖關結算");
        checkStoryBtn.type = "button";
        checkStoryBtn.addEventListener("click", () => {
          this._storyChecked = true;
          let correctCnt = 0;
          storyBlanks.forEach((sb) => {
            const ok = sb.filled.toLowerCase() === sb.answer.toLowerCase();
            if (ok) correctCnt += 1;
            const wObj = this.wordMap.get(sb.wordId);
            if (wObj && !ok) {
              this._recordWordMistake(wObj, sb.filled);
            }
          });

          if (storyBlanks.length > 0 && correctCnt === storyBlanks.length) {
            this._storyPassed = true;
            this._saveStoryBadge(para.id);
            this._sfx.playVictory();
            const uniqueIds = Array.from(
              new Set([
                ...(para.wordIds || []),
                ...storyBlanks.map((sb) => sb.wordId).filter(Boolean)
              ])
            );
            uniqueIds.forEach((wid) => {
              this._recordSrs(wid, 5, true);
              const wObj = this.wordMap.get(wid);
              if (wObj) this._resolveWordMistake(wObj, true);
            });
            if (this.gamification) {
              this.gamification.grantBonusXP(80, `通關故事記憶挑戰：${para.title}`, { completedAny: true });
              this.gamification.recordDailyProgress({ type: "challenge", correctDelta: uniqueIds.length });
            }
            if (this.onNotify) {
              this.onNotify({
                title: "解鎖故事篇章徽章！",
                message: `「${para.title}」全對通關，已將本篇 ${uniqueIds.length} 個目標字全部推升 SRS 熟練度並獲得 +80 XP！`,
                variant: "success"
              });
            }
          } else {
            this._sfx.playWrong();
          }
          this.render();
        });
        actRow.appendChild(checkStoryBtn);

        const resetStoryBtn = createHtmlEl("button", "geo-layer-btn", "清空重填本篇");
        resetStoryBtn.type = "button";
        resetStoryBtn.addEventListener("click", () => {
          this._storySelectedAssignments.clear();
          this._storyChecked = false;
          this._storyActiveBlankKey = storyBlanks[0]?.key || null;
          this.render();
        });
        actRow.appendChild(resetStoryBtn);
      } else {
        const winBanner = createHtmlEl("div", "eng-feedback-item");
        winBanner.dataset.severity = "tip";
        winBanner.appendChild(createHtmlEl("strong", "", `故事篇章「${para.title}」全對通關！已解鎖徽章並將全篇目標字推升至 SRS 精熟進度！`));
        const nextChapBtn = createHtmlEl("button", "btn btn-turquoise btn-3d", "挑戰下一篇故事");
        nextChapBtn.type = "button";
        nextChapBtn.addEventListener("click", () => {
          this._paraIdx = (this._paraIdx + 1) % list.length;
          this._storyBankParaId = "";
          this.render();
        });
        winBanner.appendChild(nextChapBtn);
        card.appendChild(winBanner);
      }
      card.appendChild(actRow);
    } else {
      // 高亮對讀模式
      segments.forEach((seg) => {
        if (seg.type === "text") {
          paraBox.appendChild(document.createTextNode(seg.text));
        } else {
          const btn = createHtmlEl("button", "eng-para-token", seg.surface);
          btn.type = "button";
          btn.dataset.active = String(this._paraActiveWordId === seg.wordId);
          btn.addEventListener("click", () => {
            this._paraActiveWordId = seg.wordId;
            this._speak(seg.surface);
            this.render();
          });
          paraBox.appendChild(btn);
        }
      });
      card.appendChild(paraBox);
    }

    // 點選段落字詞後彈出即時釋義與字根卡片
    if (this._paraSubMode === "highlight" && this._paraActiveWordId) {
      const targetWord = this.wordMap.get(this._paraActiveWordId);
      if (targetWord) {
        const pop = createHtmlEl("div", "eng-feedback-item");
        pop.dataset.severity = "tip";
        const head = createHtmlEl("div", "eng-example-row");
        head.appendChild(createHtmlEl("strong", "", `${targetWord.word} ${targetWord.phonetic} (${targetWord.pos}) — ${targetWord.zhMeaning}`));
        const addSrsBtn = createHtmlEl("button", "eng-audio-btn", "標記已掌握 (+SRS)");
        addSrsBtn.type = "button";
        addSrsBtn.addEventListener("click", () => {
          this._sfx.playCorrect(1);
          this._recordSrs(targetWord.id, 4);
          if (this.onNotify) {
            this.onNotify({ title: "單字已排入記憶曲線", message: `${targetWord.word} 已完成複習排程。`, variant: "success" });
          }
        });
        head.appendChild(addSrsBtn);
        pop.appendChild(head);
        if (targetWord.exampleEn) {
          pop.appendChild(createHtmlEl("p", "geo-info-detail", `例句：${targetWord.exampleEn}（${targetWord.exampleZh}）`));
        }
        const rootCard = this._buildRootMemoryCard(targetWord, false);
        if (rootCard) pop.appendChild(rootCard);
        card.appendChild(pop);
      }
    }

    if (this._paraShowZh && para.passageZh) {
      const zhBox = createHtmlEl("div", "diagram-info-box");
      zhBox.appendChild(createHtmlEl("strong", "", "中文語境對照："));
      zhBox.appendChild(createHtmlEl("p", "", para.passageZh));
      if (para.comprehensionTip) {
        zhBox.appendChild(createHtmlEl("p", "geo-info-detail", `記憶策略：${para.comprehensionTip}`));
      }
      card.appendChild(zhBox);
    }

    stage.appendChild(card);
  }

  /* ---------- 模式 3：聽音拼字聽寫（Listen & Spell） ---------- */
  _renderSpellingMode(stage, filteredWords) {
    if (filteredWords.length === 0) {
      stage.appendChild(createHtmlEl("div", "diagram-info-box", "目前篩選範圍尚無單字可練習拼寫。"));
      return;
    }

    if (this._spellQueue.length === 0) {
      this._spellQueue = shuffleArray(filteredWords).slice(0, 20);
      this._spellIdx = 0;
      this._spellInput = "";
      this._spellChecked = false;
      this._spellHintLevel = 0;
    }

    if (this._spellIdx >= this._spellQueue.length) {
      this._sfx.playVictory();
      const doneBox = createHtmlEl("div", "celebration-modal");
      doneBox.appendChild(createHtmlEl("h3", "celebration-title", "本組聽音拼字特訓完成！"));
      doneBox.appendChild(createHtmlEl("p", "celebration-subtitle", `共完成 ${this._spellQueue.length} 個單字聽寫訓練。`));
      const nextRound = createHtmlEl("button", "btn btn-turquoise btn-3d", "再練習下一組 20 字");
      nextRound.type = "button";
      nextRound.addEventListener("click", () => {
        this._spellQueue = [];
        this.render();
      });
      doneBox.appendChild(nextRound);
      stage.appendChild(doneBox);
      return;
    }

    const w = this._spellQueue[this._spellIdx];
    const card = createHtmlEl("div", "eng-vocab-card");

    const hud = createHtmlEl("div", "eng-audio-bar");
    hud.appendChild(createHtmlEl("span", "eng-pos-badge", `拼字第 ${this._spellIdx + 1} / ${this._spellQueue.length} 題 ・ 連對 ${this._spellStreak}`));
    hud.appendChild(createHtmlEl("span", "geo-info-detail", `${w.pos} ${w.zhMeaning}`));
    card.appendChild(hud);

    const audioRow = createHtmlEl("div", "eng-audio-bar");
    const btns = createHtmlEl("div", "geo-layer-group");
    const sayWord = createHtmlEl("button", "eng-audio-btn", "聆聽單字發音");
    sayWord.type = "button";
    sayWord.addEventListener("click", () => this._speak(w.word));
    btns.appendChild(sayWord);

    const saySlow = createHtmlEl("button", "eng-audio-btn", "0.75x 拆解慢讀");
    saySlow.type = "button";
    saySlow.addEventListener("click", () => this._speak(w.word, { rate: 0.75 }));
    btns.appendChild(saySlow);

    if (w.exampleEn) {
      const sayEx = createHtmlEl("button", "eng-audio-btn", "聆聽語境例句");
      sayEx.type = "button";
      sayEx.addEventListener("click", () => this._speak(w.exampleEn));
      btns.appendChild(sayEx);
    }
    audioRow.appendChild(btns);

    const hintBtn = createHtmlEl("button", "geo-layer-btn", this._spellHintLevel === 0 ? "顯示首字母與音節提示" : "提示已展開");
    hintBtn.type = "button";
    hintBtn.addEventListener("click", () => {
      this._spellHintLevel = Math.min(2, this._spellHintLevel + 1);
      this.render();
    });
    audioRow.appendChild(hintBtn);
    card.appendChild(audioRow);

    if (w.clozeSentence) {
      card.appendChild(createHtmlEl("p", "eng-formula-pattern", `語境句：${w.clozeSentence}`));
    }

    if (this._spellHintLevel >= 1) {
      const masked = `${w.word[0]}${" _".repeat(Math.max(1, w.word.length - 1))}（共 ${w.word.length} 個字母，音標 ${w.phonetic || "見解答"}）`;
      card.appendChild(createHtmlEl("p", "geo-info-detail", `拼字提示：${masked}`));
    }

    const input = createHtmlEl("input", "eng-spelling-input");
    input.type = "text";
    input.autocomplete = "off";
    input.spellcheck = false;
    input.placeholder = "請聽發音後輸入英文單字拼法，按 Enter 核對...";
    input.value = this._spellInput;
    if (this._spellChecked) {
      const isOk = this._spellInput.trim().toLowerCase() === w.word.toLowerCase();
      input.dataset.state = isOk ? "correct" : "wrong";
    }
    input.addEventListener("input", (e) => {
      this._spellInput = e.target.value;
    });
    const checkSpelling = () => {
      this._spellChecked = true;
      const isOk = this._spellInput.trim().toLowerCase() === w.word.toLowerCase();
      if (isOk) {
        this._spellStreak += 1;
        this._sfx.playCorrect(this._spellStreak);
        this._recordSrs(w.id, 4);
        this._resolveWordMistake(w, true);
      } else {
        this._spellStreak = 0;
        this._sfx.playWrong();
        this._recordSrs(w.id, 1);
        this._recordWordMistake(w, this._spellInput.trim());
      }
      this.render();
    };

    input.addEventListener("keydown", (e) => {
      if (e.key === "Enter" && !this._spellChecked) {
        e.preventDefault();
        checkSpelling();
      }
    });
    card.appendChild(input);

    const actRow = createHtmlEl("div", "geo-layer-group");
    if (!this._spellChecked) {
      const subBtn = createHtmlEl("button", "btn btn-turquoise btn-3d", "送出拼寫核對");
      subBtn.type = "button";
      subBtn.addEventListener("click", checkSpelling);
      actRow.appendChild(subBtn);
    } else {
      const isOk = this._spellInput.trim().toLowerCase() === w.word.toLowerCase();
      const diffRow = createHtmlEl("div", "eng-diff-row");
      buildLetterDiff(this._spellInput, w.word).forEach((d) => {
        const sp = createHtmlEl("span", "eng-diff-token", d.token);
        sp.dataset.diff = d.status;
        diffRow.appendChild(sp);
      });
      card.appendChild(diffRow);

      const fb = createHtmlEl("div", "eng-feedback-item");
      fb.dataset.severity = isOk ? "tip" : "error";
      fb.appendChild(createHtmlEl("strong", "", isOk ? `拼寫完全正確！${w.word} ${w.phonetic}` : `拼寫有誤，正確拼法為「${w.word}」${w.phonetic}`));
      fb.appendChild(createHtmlEl("p", "", `中文釋義：${w.zhMeaning}。建議邊唸音標邊默寫兩遍加深音形連結。`));
      card.appendChild(fb);

      const nextBtn = createHtmlEl("button", "btn btn-turquoise btn-3d", "下一題拼寫");
      nextBtn.type = "button";
      nextBtn.addEventListener("click", () => {
        this._spellIdx += 1;
        this._spellInput = "";
        this._spellChecked = false;
        this._spellHintLevel = 0;
        this.render();
      });
      actRow.appendChild(nextBtn);
    }
    card.appendChild(actRow);
    stage.appendChild(card);
  }

  /* ---------- 模式 4：詞義連連看（Match Mania） ---------- */
  _renderMatchMania(stage, filteredWords) {
    const startMatchGame = () => {
      const pool = filteredWords.length >= 6 ? filteredWords : this.words;
      const chosen = shuffleArray(pool).slice(0, 6);
      this._matchTotalPairs = chosen.length;
      const tiles = [];
      chosen.forEach((w) => {
        tiles.push({ uid: `${w.id}-en`, pairId: w.id, side: "en", label: `英文 (${w.pos})`, text: w.word, matched: false });
        const targetText = this._matchVariant === "cloze" && w.clozeSentence
          ? w.clozeSentence
          : w.zhMeaning;
        tiles.push({
          uid: `${w.id}-zh`,
          pairId: w.id,
          side: "meaning",
          label: this._matchVariant === "cloze" ? "語境挖空" : "中文釋義",
          text: targetText,
          matched: false
        });
      });

      this._matchTiles = shuffleArray(tiles);
      this._matchSelectedUid = null;
      this._matchMatchedCount = 0;
      this._matchElapsedDeci = 0;
      this._matchPenaltySec = 0;
      this._matchCombo = 0;
      this._matchWrongUids.clear();
      this._matchPhase = "playing";
      this.render();

      this._matchTimerId = setInterval(() => {
        this._matchElapsedDeci += 1;
        const pill = this.container ? this.container.querySelector(".match-timer-pill") : null;
        if (pill) {
          const totalSec = (this._matchElapsedDeci / 10 + this._matchPenaltySec).toFixed(1);
          pill.textContent = `計時 ${totalSec} 秒（罰時 +${this._matchPenaltySec.toFixed(1)} 秒）`;
        }
      }, 100);
    };

    if (this._matchPhase === "setup") {
      const card = createHtmlEl("div", "eng-vocab-card");
      card.appendChild(createHtmlEl("h4", "geo-title", "詞義連連看（Match Mania）"));
      card.appendChild(createHtmlEl("p", "geo-info-detail", "從目前篩選單字抽出 6 組進行極速配對消除，配對錯字將罰時 +1.5 秒。"));
      const varRow = createHtmlEl("div", "geo-layer-group");
      [
        { id: "zh", label: "英文單字 ↔ 中文釋義" },
        { id: "cloze", label: "英文單字 ↔ 例句語境填空" }
      ].forEach((v) => {
        const b = createHtmlEl("button", "geo-layer-btn", v.label);
        b.type = "button";
        b.dataset.active = String(this._matchVariant === v.id);
        b.addEventListener("click", () => {
          this._matchVariant = v.id;
          this.render();
        });
        varRow.appendChild(b);
      });
      card.appendChild(varRow);

      const startBtn = createHtmlEl("button", "btn btn-turquoise btn-3d", "開始限時配對消消樂");
      startBtn.type = "button";
      startBtn.addEventListener("click", startMatchGame);
      card.appendChild(startBtn);
      stage.appendChild(card);
      return;
    }

    if (this._matchPhase === "done") {
      this._sfx.playVictory();
      const finalSec = Number((this._matchElapsedDeci / 10 + this._matchPenaltySec).toFixed(1));
      if (this.gamification) {
        this.gamification.recordMatchBestTime(finalSec);
        this.gamification.grantBonusXP(65, "完成英語詞義連連看", { completedAny: true });
      }
      const box = createHtmlEl("div", "celebration-modal");
      box.appendChild(createHtmlEl("h3", "celebration-title", `配對全清完成：${finalSec} 秒！`));
      box.appendChild(createHtmlEl("p", "celebration-subtitle", `成功配對 ${this._matchTotalPairs} 組詞彙（罰時 +${this._matchPenaltySec.toFixed(1)} 秒），獲得 +65 XP。`));
      const againBtn = createHtmlEl("button", "btn btn-turquoise btn-3d", "再玩一局刷新紀錄");
      againBtn.type = "button";
      againBtn.addEventListener("click", startMatchGame);
      box.appendChild(againBtn);
      stage.appendChild(box);
      return;
    }

    const hud = createHtmlEl("div", "game-hud");
    const totalStr = (this._matchElapsedDeci / 10 + this._matchPenaltySec).toFixed(1);
    hud.appendChild(createHtmlEl("span", "match-timer-pill", `計時 ${totalStr} 秒（罰時 +${this._matchPenaltySec.toFixed(1)} 秒）`));
    hud.appendChild(createHtmlEl("span", "", `已配對 ${this._matchMatchedCount} / ${this._matchTotalPairs} 組`));
    const comboBadge = createHtmlEl("span", "game-combo-badge", `連消 ${this._matchCombo}`);
    comboBadge.dataset.comboPulse = String(this._matchCombo >= 2);
    hud.appendChild(comboBadge);
    stage.appendChild(hud);

    const grid = createHtmlEl("div", "match-grid");
    this._matchTiles.forEach((tile) => {
      let state = "idle";
      if (tile.matched) state = "matched";
      else if (this._matchWrongUids.has(tile.uid)) state = "wrong";
      else if (this._matchSelectedUid === tile.uid) state = "selected";

      const btn = createHtmlEl("button", "match-tile btn-3d");
      btn.type = "button";
      btn.dataset.state = state;
      btn.disabled = tile.matched;
      btn.appendChild(createHtmlEl("span", "match-tile-tag", tile.label));
      btn.appendChild(createHtmlEl("span", "match-tile-text", tile.text));

      btn.addEventListener("click", () => {
        if (tile.matched) return;
        this._matchWrongUids.clear();
        if (tile.side === "en") this._speak(tile.text, { rate: 1.05 });

        if (!this._matchSelectedUid) {
          this._matchSelectedUid = tile.uid;
          this._sfx.playClick();
          this.render();
          return;
        }
        if (this._matchSelectedUid === tile.uid) {
          this._matchSelectedUid = null;
          this.render();
          return;
        }
        const first = this._matchTiles.find((t) => t.uid === this._matchSelectedUid);
        this._matchSelectedUid = null;
        if (first && first.pairId === tile.pairId && first.side !== tile.side) {
          first.matched = true;
          tile.matched = true;
          this._matchMatchedCount += 1;
          this._matchCombo += 1;
          this._sfx.playCorrect(this._matchCombo);
          if (this._matchMatchedCount >= this._matchTotalPairs) {
            this._clearTimersAndShortcuts();
            this._matchPhase = "done";
          }
        } else {
          this._matchCombo = 0;
          this._matchPenaltySec += 1.5;
          this._sfx.playWrong();
          if (first) this._matchWrongUids.add(first.uid);
          this._matchWrongUids.add(tile.uid);
        }
        this.render();
      });
      grid.appendChild(btn);
    });
    stage.appendChild(grid);
  }

  /* ---------- 模式 5：語境單字測驗（Context Cloze） ---------- */
  _renderContextCloze(stage, filteredWords) {
    const pool = filteredWords.length >= 4 ? filteredWords : this.words;
    if (pool.length < 4) {
      stage.appendChild(createHtmlEl("div", "diagram-info-box", "字彙量不足 4 字，無法組成四選一題組。"));
      return;
    }

    if (this._clozeQueue.length === 0) {
      this._clozeQueue = shuffleArray(pool).slice(0, 15).map((target) => {
        const distractors = shuffleArray(this.words.filter((w) => w.id !== target.id)).slice(0, 3);
        const rawOpts = shuffleArray([target, ...distractors]);
        const keys = ["A", "B", "C", "D"];
        let answerKey = "A";
        const options = rawOpts.map((item, i) => {
          if (item.id === target.id) answerKey = keys[i];
          return { key: keys[i], text: `${item.word} (${item.pos})` };
        });
        return { wordObj: target, options, answerKey };
      });
      this._clozeIdx = 0;
      this._clozeSelected = null;
      this._clozeSubmitted = false;
      this._clozeCombo = 0;
      this._clozeCorrect = 0;
    }

    if (this._clozeIdx >= this._clozeQueue.length) {
      this._sfx.playVictory();
      const box = createHtmlEl("div", "celebration-modal");
      box.appendChild(createHtmlEl("h3", "celebration-title", "語境單字測驗結算！"));
      box.appendChild(createHtmlEl("p", "celebration-subtitle", `答對 ${this._clozeCorrect} / ${this._clozeQueue.length} 題，最高連擊記錄推進中。`));
      const restart = createHtmlEl("button", "btn btn-turquoise btn-3d", "再測驗一組 15 題");
      restart.type = "button";
      restart.addEventListener("click", () => {
        this._clozeQueue = [];
        this.render();
      });
      box.appendChild(restart);
      stage.appendChild(box);
      return;
    }

    const qItem = this._clozeQueue[this._clozeIdx];
    const w = qItem.wordObj;

    const hud = createHtmlEl("div", "game-hud");
    hud.appendChild(createHtmlEl("strong", "", `語境填空第 ${this._clozeIdx + 1} / ${this._clozeQueue.length} 題`));
    const comboBadge = createHtmlEl("span", "game-combo-badge", `連擊 ${this._clozeCombo}`);
    comboBadge.dataset.comboPulse = String(this._clozeCombo >= 2);
    hud.appendChild(comboBadge);
    stage.appendChild(hud);

    const card = createHtmlEl("div", "eng-vocab-card");
    card.appendChild(createHtmlEl("span", "eng-pos-badge", `Lv.${w.level} ・ ${w.theme}`));
    card.appendChild(createHtmlEl("h4", "game-question-stem", w.clozeSentence || `Choose the right word for: ${w.zhMeaning}`));

    const handlePick = (chosenKey) => {
      if (this._clozeSubmitted) return;
      this._clozeSelected = chosenKey;
      this._clozeSubmitted = true;
      const isOk = chosenKey === qItem.answerKey;
      if (isOk) {
        this._clozeCorrect += 1;
        this._clozeCombo += 1;
        this._sfx.playCorrect(this._clozeCombo);
        this._recordSrs(w.id, 4);
        this._resolveWordMistake(w, true);
      } else {
        this._clozeCombo = 0;
        this._sfx.playWrong();
        this._recordSrs(w.id, 1);
        this._recordWordMistake(w, chosenKey);
      }
      if (w.exampleEn) this._speak(w.exampleEn);
      this.render();
    };

    card.appendChild(
      createFourColorChoiceGrid(qItem.options, {
        selectedKey: this._clozeSelected,
        answerKey: qItem.answerKey,
        submitted: this._clozeSubmitted,
        onSelect: handlePick
      })
    );

    if (!this._clozeSubmitted) {
      this._cleanupKeyFn = attachDigitShortcuts(handlePick);
    } else {
      const isOk = this._clozeSelected === qItem.answerKey;
      const fb = createHtmlEl("div", "eng-feedback-item");
      fb.dataset.severity = isOk ? "tip" : "error";
      fb.appendChild(createHtmlEl("strong", "", isOk ? `答對了！(${qItem.answerKey}) ${w.word} ${w.phonetic}` : `答錯了，正解為 (${qItem.answerKey}) ${w.word} ${w.phonetic}`));
      fb.appendChild(createHtmlEl("p", "", `釋義：${w.zhMeaning} ｜ 中文句意：${w.exampleZh || ""}`));

      const btnRow = createHtmlEl("div", "geo-layer-group");
      if (w.exampleEn) {
        const audioBtn = createHtmlEl("button", "eng-audio-btn", "再聽一次完整例句");
        audioBtn.type = "button";
        audioBtn.addEventListener("click", () => this._speak(w.exampleEn));
        btnRow.appendChild(audioBtn);
      }
      const nextBtn = createHtmlEl("button", "btn btn-turquoise btn-3d", "下一題語境題");
      nextBtn.type = "button";
      nextBtn.addEventListener("click", () => {
        this._clozeIdx += 1;
        this._clozeSelected = null;
        this._clozeSubmitted = false;
        this.render();
      });
      btnRow.appendChild(nextBtn);
      fb.appendChild(btnRow);
      card.appendChild(fb);
    }

    stage.appendChild(card);
  }

  /* ---------- 模式 6：單字錯字加強與 4000 單分頁字庫總覽 ---------- */
  _renderMistakeOrBrowse(stage, filteredWords, isMistakeMode) {
    if (isMistakeMode) {
      const mistakes = this._getVocabMistakesList();
      const pending = mistakes.filter((m) => !m.cleared);
      const header = createHtmlEl("div", "eng-audio-bar");
      header.appendChild(createHtmlEl("h4", "geo-title", `單字錯字本（待克服 ${pending.length} 字 ／ 總紀錄 ${mistakes.length} 字）`));
      if (pending.length > 0) {
        const drillBtn = createHtmlEl("button", "btn btn-turquoise btn-3d", "立即啟動錯字聽音拼寫特訓");
        drillBtn.type = "button";
        drillBtn.addEventListener("click", () => {
          const mistakeWords = pending
            .map((m) => this.wordMap.get(m.wordId))
            .filter(Boolean);
          if (mistakeWords.length > 0) {
            this.mode = "spelling";
            this._spellQueue = mistakeWords;
            this._spellIdx = 0;
            this._spellInput = "";
            this._spellChecked = false;
            this.render();
          }
        });
        header.appendChild(drillBtn);
      }
      stage.appendChild(header);

      if (mistakes.length === 0) {
        stage.appendChild(createHtmlEl("div", "diagram-info-box", "目前尚無單字錯字紀錄！進行「字塊拼圖解碼」、「魔王對決」或「聽音拼字」時，答錯字詞將自動收錄於此。"));
        return;
      }

      const tbl = createHtmlEl("table", "zebra-table");
      const thead = createHtmlEl("thead");
      const hr = createHtmlEl("tr");
      ["單字", "詞性與中文釋義", "錯誤次數 / 連對", "狀態", "發音"].forEach((t) => hr.appendChild(createHtmlEl("th", "", t)));
      thead.appendChild(hr);
      tbl.appendChild(thead);

      const tbody = createHtmlEl("tbody");
      mistakes.forEach((m) => {
        const w = this.wordMap.get(m.wordId);
        const tr = createHtmlEl("tr");
        tr.appendChild(createHtmlEl("td", "", w ? `${w.word} ${w.phonetic}` : m.word || m.wordId));
        tr.appendChild(createHtmlEl("td", "", w ? `${w.pos} ${w.zhMeaning}` : ""));
        tr.appendChild(createHtmlEl("td", "", `錯 ${m.wrongCount || 1} 次 ／ 連對 ${m.consecutiveCorrect || 0}/2`));
        const stCell = createHtmlEl("td");
        const stSpan = createHtmlEl("span", "mistake-status", m.cleared ? "已克服" : "待補強");
        stSpan.dataset.cleared = String(Boolean(m.cleared));
        stCell.appendChild(stSpan);
        tr.appendChild(stCell);

        const audioCell = createHtmlEl("td");
        const sb = createHtmlEl("button", "eng-audio-btn", "發音");
        sb.type = "button";
        sb.addEventListener("click", () => this._speak(w ? w.word : m.word));
        audioCell.appendChild(sb);
        tr.appendChild(audioCell);
        tbody.appendChild(tr);
      });
      tbl.appendChild(tbody);
      stage.appendChild(tbl);
      return;
    }

    const total = filteredWords.length;
    const totalPages = Math.max(1, Math.ceil(total / this._pageSize));
    if (this._browsePage > totalPages) this._browsePage = totalPages;
    const startIdx = (this._browsePage - 1) * this._pageSize;
    const pageSlice = filteredWords.slice(startIdx, startIdx + this._pageSize);

    const pagerBar = createHtmlEl("div", "eng-audio-bar");
    pagerBar.appendChild(createHtmlEl("span", "", `共篩選 ${total} 字（第 ${this._browsePage} / ${totalPages} 頁，每頁 ${this._pageSize} 字）`));
    const pBtns = createHtmlEl("div", "geo-layer-group");
    const prevBtn = createHtmlEl("button", "geo-layer-btn", "上一頁");
    prevBtn.type = "button";
    prevBtn.disabled = this._browsePage <= 1;
    prevBtn.addEventListener("click", () => {
      this._browsePage -= 1;
      this.render();
    });
    const nextBtn = createHtmlEl("button", "geo-layer-btn", "下一頁");
    nextBtn.type = "button";
    nextBtn.disabled = this._browsePage >= totalPages;
    nextBtn.addEventListener("click", () => {
      this._browsePage += 1;
      this.render();
    });
    pBtns.appendChild(prevBtn);
    pBtns.appendChild(nextBtn);
    pagerBar.appendChild(pBtns);
    stage.appendChild(pagerBar);

    if (pageSlice.length === 0) {
      stage.appendChild(createHtmlEl("div", "diagram-info-box", "查無符合篩選或搜尋條件的單字。"));
      return;
    }

    const tbl = createHtmlEl("table", "zebra-table");
    const thead = createHtmlEl("thead");
    const hr = createHtmlEl("tr");
    ["分級", "英文單字與音標", "詞性", "中文釋義", "例句與朗讀"].forEach((t) => hr.appendChild(createHtmlEl("th", "", t)));
    thead.appendChild(hr);
    tbl.appendChild(thead);
    const tbody = createHtmlEl("tbody");
    pageSlice.forEach((w) => {
      const tr = createHtmlEl("tr");
      tr.appendChild(createHtmlEl("td", "", `Lv.${w.level} (${w.levelBand})`));
      tr.appendChild(createHtmlEl("td", "", `${w.word} ${w.phonetic}`));
      tr.appendChild(createHtmlEl("td", "", w.pos));
      tr.appendChild(createHtmlEl("td", "", w.zhMeaning));
      const exCell = createHtmlEl("td");
      const row = createHtmlEl("div", "geo-layer-group");
      const sayBtn = createHtmlEl("button", "eng-audio-btn", "讀字");
      sayBtn.type = "button";
      sayBtn.addEventListener("click", () => this._speak(w.word));
      row.appendChild(sayBtn);
      if (w.exampleEn) {
        row.appendChild(createHtmlEl("span", "geo-info-detail", w.exampleEn));
      }
      exCell.appendChild(row);
      tr.appendChild(exCell);
      tbody.appendChild(tr);
    });
    tbl.appendChild(tbody);
    stage.appendChild(tbl);
  }

  render() {
    if (!this.container || this._destroyed) return;
    if (this.mode !== "match" && this.mode !== "radar") {
      this._clearTimersAndShortcuts();
    } else if (typeof this._cleanupKeyFn === "function") {
      this._cleanupKeyFn();
      this._cleanupKeyFn = null;
    }
    this.container.innerHTML = "";

    const shell = createHtmlEl("div", "eng-vocab-shell");
    const filteredWords = this._getFilteredWords();
    const dueCount = this._getDueIdsSet().size;

    const tabsBar = createHtmlEl("div", "eng-lab-tabs");
    const modesGroup = createHtmlEl("div", "geo-layer-group");
    [
      { id: "srs", label: `閃卡與 SRS 記憶 (${dueCount})` },
      { id: "scramble", label: "字塊拼圖解碼" },
      { id: "boss", label: "單字魔王對決" },
      { id: "radar", label: "易混字與搭配詞排雷" },
      { id: "paragraph", label: `段落與故事闖關 (${this.paragraphs.length})` },
      { id: "spelling", label: "聽音拼字聽寫" },
      { id: "match", label: "詞義連連看" },
      { id: "cloze", label: "語境單字測驗" },
      { id: "mistake", label: "單字錯字本" },
      { id: "browse", label: "4000 單分頁總覽" }
    ].forEach((m) => {
      const b = createHtmlEl("button", "eng-level-pill", m.label);
      b.type = "button";
      b.dataset.active = String(this.mode === m.id);
      b.addEventListener("click", () => {
        this._sfx.playClick();
        this.audio.stop();
        this._clearTimersAndShortcuts();
        this.mode = m.id;
        if (m.id === "srs") {
          this.dueOnly = true;
          this._invalidateCache();
        } else if (this.dueOnly && m.id !== "mistake") {
          this.dueOnly = false;
          this._invalidateCache();
        }
        this.render();
      });
      modesGroup.appendChild(b);
    });
    tabsBar.appendChild(modesGroup);
    shell.appendChild(tabsBar);

    this._renderFilterBar(shell);

    const stage = createHtmlEl("div", "eng-lab-stage");
    if (this.mode === "scramble") {
      this._renderScrambleMode(stage, filteredWords);
    } else if (this.mode === "boss") {
      this._renderVocabBossMode(stage);
    } else if (this.mode === "radar") {
      this._renderRadarMode(stage, filteredWords);
    } else if (this.mode === "paragraph") {
      this._renderParagraphMode(stage);
    } else if (this.mode === "spelling") {
      this._renderSpellingMode(stage, filteredWords);
    } else if (this.mode === "match") {
      this._renderMatchMania(stage, filteredWords);
    } else if (this.mode === "cloze") {
      this._renderContextCloze(stage, filteredWords);
    } else if (this.mode === "mistake") {
      this._renderMistakeOrBrowse(stage, filteredWords, true);
    } else if (this.mode === "browse") {
      this._renderMistakeOrBrowse(stage, filteredWords, false);
    } else {
      this._renderFlashcardSrs(stage, filteredWords);
    }

    shell.appendChild(stage);
    this.container.appendChild(shell);
  }

  destroy() {
    this._destroyed = true;
    this._clearTimersAndShortcuts();
    if (this.audio) this.audio.stop();
    if (this.container) {
      this.container.innerHTML = "";
    }
  }
}
