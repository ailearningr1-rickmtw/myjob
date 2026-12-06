/**
 * 4000 單字分級背誦、SM-2 間隔重複（SRS）與段落語境記憶館（engVocabGame.js）
 * 匯出：EngVocabGame
 * 規範：純靜態 ES6 模組、零 Inline CSS、零 <style>、零 Emoji、純 SVG 與語意化 DOM、繁體中文（台灣）
 * 效能設計：針對 4,000+ 單字採取快取篩選與分頁渲染（每頁 24 筆），確保切換零卡頓
 */

import { engAudio, splitEnglishSentences } from "./engAudio.js";
import { createFourColorChoiceGrid, attachDigitShortcuts } from "./gamification.js";

function createHtmlEl(tag, className = "", text = "") {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (text !== "") el.textContent = text;
  return el;
}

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
      collocations: ["encourage someone to V"],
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
      level: 1,
      theme: "校園學習",
      grade: 7,
      passageEn:
        "Every morning, Mina checks her [[VOC-DEMO-1|schedule]] and carries an [[VOC-DEMO-2|umbrella]] when it looks rainy. Taking public buses is [[VOC-DEMO-4|convenient]] and helps protect the [[VOC-DEMO-3|environment]]. Her teachers [[VOC-DEMO-5|encourage]] students to find an [[VOC-DEMO-6|efficient]] way to learn every day.",
      passageZh:
        "每天早上，米娜都會檢查課表，並在看起來快下雨時帶著雨傘。搭乘大眾公車既方便又能保護環境。她的老師們鼓勵學生每天找到有效率的學習方式。",
      wordIds: ["VOC-DEMO-1", "VOC-DEMO-2", "VOC-DEMO-3", "VOC-DEMO-4", "VOC-DEMO-5", "VOC-DEMO-6"],
      comprehensionTip: "透過「出門準備 → 搭車環保 → 課堂學習」的連貫情境，一次串記名詞、動詞與形容詞。"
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

function normalizeWordEntry(raw, idx) {
  const word = String(raw.word || "").trim();
  const exampleEn = String(raw.exampleEn || raw.example || "").trim();
  let cloze = String(raw.clozeSentence || "").trim();
  if (!cloze && exampleEn && word) {
    const re = new RegExp(`\\b${word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}[a-z]*\\b`, "i");
    cloze = re.test(exampleEn) ? exampleEn.replace(re, "____") : `${exampleEn} (Target: ____)`;
  }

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
    confusableWords: Array.isArray(raw.confusableWords) ? raw.confusableWords : Array.isArray(raw.synonyms) ? raw.synonyms : [],
    exampleEn,
    exampleZh: raw.exampleZh || "",
    clozeSentence: cloze,
    paragraphId: raw.paragraphId || ""
  };
}

/**
 * 解析段落中的 [[VOC-xxxx|表層詞形]] 標記，或於未標記時比對 wordIds 自動切分
 * @param {string} passageEn
 * @param {string[]} wordIds
 * @param {Map<string, Object>} wordMap
 * @returns {Array<{ type: 'text'|'token', text: string, wordId?: string, surface?: string }>}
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

  // 未含明確標記時，根據 wordIds 嘗試比對單字詞形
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
      tokens.push({ token: `_`, status: "missing" });
    } else if (chA && !chB) {
      tokens.push({ token: chA, status: "extra" });
    }
  }
  return tokens;
}

export class EngVocabGame {
  /**
   * @param {HTMLElement} container
   * @param {Object} [options]
   */
  constructor(container, options = {}) {
    this.container = container;
    this.options = options;
    this.mode = this._normalizeMode(options.mode || "srs");
    this.levelFilter = options.level !== undefined && options.level !== null && options.level !== "all"
      ? Number(options.level)
      : "all";
    this.themeFilter = "all";
    this.unitId = options.unitId || null;
    this.searchQuery = "";
    this.dueOnly = this.mode === "srs";

    const rawData = options.vocabData && Array.isArray(options.vocabData.words) && options.vocabData.words.length > 0
      ? options.vocabData
      : FALLBACK_VOCAB_DATA;

    this.levelsMeta = Array.isArray(rawData.levels) && rawData.levels.length > 0
      ? rawData.levels
      : FALLBACK_VOCAB_DATA.levels;
    this.words = rawData.words.map((w, idx) => normalizeWordEntry(w, idx));
    this.paragraphs = Array.isArray(rawData.paragraphs) && rawData.paragraphs.length > 0
      ? rawData.paragraphs
      : FALLBACK_VOCAB_DATA.paragraphs;

    this.wordMap = new Map(this.words.map((w) => [w.id, w]));
    this.themes = Array.from(new Set(this.words.map((w) => w.theme).filter(Boolean)));

    this.stateManager = options.stateManager || null;
    this.gamification = options.gamification || null;
    this.audio = options.audioService || engAudio;
    this.onNavigate = options.onNavigate || null;
    this.onNotify = options.onNotify || null;

    // 效能快取：篩選後陣列與分頁狀態
    this._filteredWordsCache = null;
    this._browsePage = 1;
    this._pageSize = 24;

    // 閃卡 / SRS 狀態
    this._cardQueue = [];
    this._cardIdx = 0;
    this._cardFlipped = false;

    // 段落記憶狀態
    this._paraIdx = 0;
    this._paraSubMode = "highlight"; // "highlight" | "shadowing" | "cloze"
    this._paraActiveWordId = null;
    this._paraShowZh = true;
    this._paraActiveSentenceIdx = -1;
    this._paraBlankInputs = new Map();
    this._paraClozeChecked = false;

    // 聽音拼字狀態
    this._spellQueue = [];
    this._spellIdx = 0;
    this._spellInput = "";
    this._spellChecked = false;
    this._spellHintLevel = 0;
    this._spellStreak = 0;

    // 連連看狀態
    this._matchTimerId = null;
    this._matchPhase = "setup"; // "setup" | "playing" | "done"
    this._matchVariant = "zh"; // "zh" | "cloze"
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
  }

  _normalizeMode(raw) {
    const m = String(raw || "srs").toLowerCase();
    const valid = ["srs", "flashcard", "paragraph", "spelling", "match", "cloze", "mistake", "browse"];
    return valid.includes(m) ? m : "srs";
  }

  _clearTimersAndShortcuts() {
    if (this._matchTimerId !== null) {
      clearInterval(this._matchTimerId);
      this._matchTimerId = null;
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
    // 備援檢查 state.engVocabSrs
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

  _recordSrs(wordId, quality) {
    if (this.stateManager && typeof this.stateManager.recordVocabSrsReview === "function") {
      this.stateManager.recordVocabSrsReview(wordId, quality);
    }
    if (this.stateManager && typeof this.stateManager.recordUnitAnswer === "function") {
      const w = this.wordMap.get(wordId);
      this.stateManager.recordUnitAnswer(w?.unitId || "eng-vocab", quality >= 3, "eng_vocab");
    }
    if (this.gamification) {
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

  /* ---------- 頂部篩選器與分級統計 ---------- */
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

    // 2. 主題、到期切換與關鍵字搜尋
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

    const searchInput = createHtmlEl("input", "eng-rate-btn");
    searchInput.type = "search";
    searchInput.placeholder = "搜尋英文或中文釋義...";
    searchInput.value = this.searchQuery;
    searchInput.addEventListener("input", (e) => {
      this.searchQuery = e.target.value;
      this._invalidateCache();
      // 僅更新列表/目前階段，避免失去輸入框焦點，延遲重繪或保留焦點
      this._renderWithSearchFocus();
    });
    rightRow.appendChild(searchInput);

    filterWrap.appendChild(rightRow);
    root.appendChild(filterWrap);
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
      const flipBtn = createHtmlEl("button", "btn btn-turquoise btn-3d", "翻開查看中文釋義、搭配詞與例句");
      flipBtn.type = "button";
      flipBtn.addEventListener("click", () => {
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

      // SM-2 四段記憶回饋按鈕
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

  /* ---------- 模式 2：段落複習與語境記憶（Paragraph Review） ---------- */
  _renderParagraphMode(stage) {
    const matchedParas = this.paragraphs.filter((p) => {
      if (this.levelFilter !== "all" && Number(p.level) !== Number(this.levelFilter)) return false;
      if (this.themeFilter !== "all" && p.theme !== this.themeFilter) return false;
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

    // 段落切換與三大記憶子模式控制列
    const topCtrl = createHtmlEl("div", "eng-audio-bar");
    const subTabs = createHtmlEl("div", "geo-layer-group");
    [
      { id: "highlight", label: "高亮點字查義模式" },
      { id: "shadowing", label: "全段逐句語音跟讀" },
      { id: "cloze", label: "段落克漏字記憶測驗" }
    ].forEach((sm) => {
      const b = createHtmlEl("button", "eng-rate-btn", sm.label);
      b.type = "button";
      b.dataset.active = String(this._paraSubMode === sm.id);
      b.addEventListener("click", () => {
        this.audio.stop();
        this._paraSubMode = sm.id;
        this._paraActiveSentenceIdx = -1;
        this._paraClozeChecked = false;
        this.render();
      });
      subTabs.appendChild(b);
    });
    topCtrl.appendChild(subTabs);

    // 段落選單
    const paraNav = createHtmlEl("div", "geo-layer-group");
    const prevP = createHtmlEl("button", "geo-layer-btn", "上一篇");
    prevP.type = "button";
    prevP.addEventListener("click", () => {
      this.audio.stop();
      this._paraIdx = (this._paraIdx - 1 + list.length) % list.length;
      this._paraActiveWordId = null;
      this._paraBlankInputs.clear();
      this._paraClozeChecked = false;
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
      this.render();
    });
    paraNav.appendChild(prevP);
    paraNav.appendChild(createHtmlEl("span", "eng-pos-badge", `第 ${this._paraIdx + 1} / ${list.length} 篇`));
    paraNav.appendChild(nextP);
    topCtrl.appendChild(paraNav);
    stage.appendChild(topCtrl);

    const card = createHtmlEl("article", "eng-vocab-card");
    card.appendChild(createHtmlEl("span", "eng-pos-badge", `Lv.${para.level || 1} ・ ${para.theme || "主題短文"}`));
    card.appendChild(createHtmlEl("h4", "geo-title", para.title || "語境記憶短文"));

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

    // 段落主文渲染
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

      // 提示詞庫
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
          if (this.gamification && correctCnt > 0) {
            this.gamification.grantBonusXP(correctCnt * 10, "完成段落語境填空記憶", { completedAny: true });
          }
          this.render();
        });
        checkWrap.appendChild(checkBtn);
        card.appendChild(checkWrap);
      }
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
    }
    card.appendChild(paraBox);

    // 點選段落字詞後彈出即時釋義卡片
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
    input.addEventListener("keydown", (e) => {
      if (e.key === "Enter" && !this._spellChecked) {
        e.preventDefault();
        checkSpelling();
      }
    });
    card.appendChild(input);

    const checkSpelling = () => {
      this._spellChecked = true;
      const isOk = this._spellInput.trim().toLowerCase() === w.word.toLowerCase();
      if (isOk) {
        this._spellStreak += 1;
        this._recordSrs(w.id, 4);
        this._resolveWordMistake(w, true);
      } else {
        this._spellStreak = 0;
        this._recordSrs(w.id, 1);
        this._recordWordMistake(w, this._spellInput.trim());
      }
      this.render();
    };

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
          if (this._matchMatchedCount >= this._matchTotalPairs) {
            this._clearTimersAndShortcuts();
            this._matchPhase = "done";
          }
        } else {
          this._matchCombo = 0;
          this._matchPenaltySec += 1.5;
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
        const distractors = shuffleArray(this.words.filter((w) => w.id !== target.id))
          .slice(0, 3);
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
        this._recordSrs(w.id, 4);
        this._resolveWordMistake(w, true);
      } else {
        this._clozeCombo = 0;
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
        stage.appendChild(createHtmlEl("div", "diagram-info-box", "目前尚無單字錯字紀錄！進行「聽音拼字」或「語境測驗」時，答錯字詞將自動收錄於此。"));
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

    // 4000 單字分頁快速總覽（每頁 24 字，確保 4,000 字效能零卡頓）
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
    if (this.mode !== "match") {
      this._clearTimersAndShortcuts();
    } else if (typeof this._cleanupKeyFn === "function") {
      this._cleanupKeyFn();
      this._cleanupKeyFn = null;
    }
    this.container.innerHTML = "";

    const shell = createHtmlEl("div", "eng-vocab-shell");
    const filteredWords = this._getFilteredWords();
    const dueCount = this._getDueIdsSet().size;

    // 頂部模式切換列
    const tabsBar = createHtmlEl("div", "eng-lab-tabs");
    const modesGroup = createHtmlEl("div", "geo-layer-group");
    [
      { id: "srs", label: `閃卡與 SRS 記憶 (${dueCount} 待複習)` },
      { id: "paragraph", label: `段落語境記憶 (${this.paragraphs.length} 篇)` },
      { id: "spelling", label: "聽音拼字聽寫" },
      { id: "match", label: "詞義連連看" },
      { id: "cloze", label: "語境單字測驗" },
      { id: "mistake", label: "單字錯字本" },
      { id: "browse", label: "4000 單分頁總覽" }
    ].forEach((m) => {
      const b = createHtmlEl("button", "eng-level-pill", m.label);
      b.type = "button";
      b.dataset.active = String(this.mode === m.id || (this.mode === "flashcard" && m.id === "srs"));
      b.addEventListener("click", () => {
        this.audio.stop();
        this._clearTimersAndShortcuts();
        this.mode = m.id;
        if (m.id === "srs") {
          this.dueOnly = true;
          this._invalidateCache();
        } else if (m.id === "browse" || m.id === "spelling" || m.id === "cloze" || m.id === "match") {
          if (this.dueOnly && filteredWords.length < 6) {
            this.dueOnly = false;
            this._invalidateCache();
          }
        }
        this.render();
      });
      modesGroup.appendChild(b);
    });
    tabsBar.appendChild(modesGroup);
    shell.appendChild(tabsBar);

    this._renderFilterBar(shell);

    const stage = createHtmlEl("div", "eng-lab-stage");
    if (this.mode === "paragraph") {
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
