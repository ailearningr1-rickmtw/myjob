/**
 * 遊戲化學習引擎與素養能力分析模組（高黏著度新國風跨科升級版）
 * 匯出：
 *   GamificationService, RadarChartWidget, ChallengeRunner,
 *   LEVEL_TABLE, RADAR_DIMENSIONS, ENG_RADAR_DIMENSIONS, BADGE_CATALOG,
 *   CHOICE_COLOR_MAP, createFourColorChoiceGrid, attachDigitShortcuts
 * 規範：純靜態 ES6 模組、零 Inline CSS、零 <style>、零 Emoji、純 SVG 與語意化 DOM、繁體中文（台灣）
 */

import { GeoMapExplorer } from "./geoVisuals.js";
import { engAudio } from "./engAudio.js";

const SVG_NS = "http://www.w3.org/2000/svg";

function createSvgEl(tag, attrs = {}) {
  const el = document.createElementNS(SVG_NS, tag);
  for (const [key, val] of Object.entries(attrs)) {
    if (val !== undefined && val !== null) {
      el.setAttribute(key, String(val));
    }
  }
  return el;
}

function createHtmlEl(tag, className = "", text = "") {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (text !== "") el.textContent = text;
  return el;
}

export const LEVEL_TABLE = [
  { level: 1, minXp: 0, title: "社會科見習生" },
  { level: 2, minXp: 150, title: "史地探索員" },
  { level: 3, minXp: 400, title: "圖表判讀手" },
  { level: 4, minXp: 800, title: "經緯領航員" },
  { level: 5, minXp: 1300, title: "時空考據家" },
  { level: 6, minXp: 2000, title: "會考素養達人" },
  { level: 7, minXp: 3000, title: "全能社會宗師" }
];

export const RADAR_DIMENSIONS = [
  { id: "tw_geo", label: "台灣地理判讀" },
  { id: "world_geo", label: "世界區域圖表" },
  { id: "tw_hist", label: "台灣史脈絡" },
  { id: "ea_hist", label: "中國東亞史" },
  { id: "world_hist", label: "世界史因果" },
  { id: "civic_lit", label: "跨科史料素養" }
];

export const ENG_RADAR_DIMENSIONS = [
  { id: "eng_vocab", label: "字彙搭配" },
  { id: "eng_grammar", label: "文法規則" },
  { id: "eng_syntax", label: "句型結構" },
  { id: "eng_listening", label: "聽力辨識" },
  { id: "eng_reading", label: "閱讀素養" },
  { id: "eng_writing", label: "聽寫與寫作" }
];

export const BADGE_CATALOG = [
  { id: "first_step", name: "初試啼聲", category: "啟程", desc: "完成首次單元學習或測驗作答。", shape: "diamond" },
  { id: "combo_5", name: "連擊五連星", category: "連擊", desc: "在闖關或搶答中達成 5 連擊。", shape: "star5" },
  { id: "combo_10", name: "思緒如泉湧", category: "連擊", desc: "在闖關或搶答中達成 10 連擊。", shape: "crown" },
  { id: "geo_navigator", name: "經緯無雙", category: "地理", desc: "地理探險定位賽獲得三星評價。", shape: "compass" },
  { id: "hist_detective", name: "斷代神探", category: "歷史", desc: "歷史時空斷代偵探獲得三星評價。", shape: "scroll" },
  { id: "eng_vocab_starter", name: "詞彙領航員", category: "英語", desc: "累計複習英語單字記憶卡達 15 次以上。", shape: "diamond" },
  { id: "eng_listening_ace", name: "會考順風耳", category: "英語", desc: "完成英語聽力閃電戰或聽力專項模擬。", shape: "star5" },
  { id: "eng_grammar_master", name: "句構建築師", category: "英語", desc: "完成英語文法快答或寫作校正練習。", shape: "shield" },
  { id: "card_master", name: "記憶領航者", category: "記憶", desc: "知識翻轉卡片累計記熟 20 張。", shape: "cards" },
  { id: "mistake_slayer", name: "錯題終結者", category: "複習", desc: "於錯題本成功複習並克服 10 道錯題。", shape: "shield" },
  { id: "cap_warrior", name: "模擬實戰家", category: "會考", desc: "完成至少 1 次完整仿會考模擬考。", shape: "medal" },
  { id: "cap_a_plus", name: "精熟頂尖", category: "榮耀", desc: "模擬考成績達到 A、A+ 或 A++ 等級。", shape: "seal" }
];

/**
 * Kahoot / Quizizz 風格國畫四色選項對照（石青 A、石綠 B、藤黃 C、硃砂 D）
 */
export const CHOICE_COLOR_MAP = {
  A: { color: "azure", num: "1", shape: "diamond", label: "石青" },
  B: { color: "emerald", num: "2", shape: "circle", label: "石綠" },
  C: { color: "gold", num: "3", shape: "triangle", label: "藤黃" },
  D: { color: "cinnabar", num: "4", shape: "square", label: "硃砂" }
};

/**
 * 建構四色幾何圖標純 SVG
 * @param {string} shape
 * @returns {SVGElement}
 */
function createChoiceShapeSvg(shape) {
  const svg = createSvgEl("svg", {
    class: "choice-shape-svg",
    viewBox: "0 0 24 24",
    width: 16,
    height: 16,
    "aria-hidden": "true"
  });
  if (shape === "diamond") {
    svg.appendChild(createSvgEl("polygon", { points: "12,3 21,12 12,21 3,12", fill: "currentColor" }));
  } else if (shape === "circle") {
    svg.appendChild(createSvgEl("circle", { cx: 12, cy: 12, r: 8, fill: "currentColor" }));
  } else if (shape === "triangle") {
    svg.appendChild(createSvgEl("polygon", { points: "12,4 21,20 3,20", fill: "currentColor" }));
  } else {
    svg.appendChild(createSvgEl("rect", { x: 4, y: 4, width: 16, height: 16, rx: 3, fill: "currentColor" }));
  }
  return svg;
}

/**
 * 建立 Kahoot / Quizizz 風格四色高辨識選項卡網格
 * @param {Array<{key: string, text: string}>} options
 * @param {Object} cfg
 * @returns {HTMLElement}
 */
export function createFourColorChoiceGrid(options, cfg = {}) {
  const {
    selectedKey = null,
    answerKey = null,
    submitted = false,
    disabled = false,
    onSelect = null
  } = cfg;

  const grid = createHtmlEl("div", "choice-4color-grid");
  (options || []).forEach((opt, idx) => {
    const fallbackLetters = ["A", "B", "C", "D"];
    const key = String(opt.key || fallbackLetters[idx] || "A");
    const meta = CHOICE_COLOR_MAP[key] || CHOICE_COLOR_MAP.A;

    const btn = createHtmlEl("button", "choice-card game-option-btn btn-3d");
    btn.type = "button";
    btn.dataset.color = meta.color;
    btn.dataset.choiceKey = key;

    if (submitted) {
      if (key === answerKey) {
        btn.dataset.judge = "correct";
      } else if (key === selectedKey) {
        btn.dataset.judge = "wrong";
      }
    } else {
      btn.dataset.selected = String(selectedKey === key);
    }
    btn.disabled = Boolean(submitted || disabled);

    const keyChip = createHtmlEl("span", "choice-key-chip");
    keyChip.appendChild(createChoiceShapeSvg(meta.shape));
    keyChip.appendChild(createHtmlEl("span", "choice-key-letter", `${key}`));
    btn.appendChild(keyChip);

    btn.appendChild(createHtmlEl("span", "choice-text", opt.text || ""));
    btn.appendChild(createHtmlEl("span", "choice-shortcut-hint", `[${meta.num}]`));

    if (typeof onSelect === "function") {
      btn.addEventListener("click", () => onSelect(key, opt));
    }
    grid.appendChild(btn);
  });
  return grid;
}

/**
 * 註冊鍵盤 1–4 快捷鍵選答 A–D，回傳移除函式
 * @param {(key: string) => void} onChoiceKey
 * @returns {() => void}
 */
export function attachDigitShortcuts(onChoiceKey) {
  const keyMap = { "1": "A", "2": "B", "3": "C", "4": "D" };
  const handler = (ev) => {
    const tag = ev.target && ev.target.tagName ? ev.target.tagName.toUpperCase() : "";
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
    const mapped = keyMap[ev.key];
    if (mapped && typeof onChoiceKey === "function") {
      ev.preventDefault();
      onChoiceKey(mapped);
    }
  };
  window.addEventListener("keydown", handler);
  return () => window.removeEventListener("keydown", handler);
}

/**
 * 魔王對決四大主題國風關主定義
 */
const BOSS_ROSTER = [
  {
    id: "monsoon_dragon",
    name: "季風龍王",
    title: "東海風雨試煉主",
    domainLabel: "地理：台灣地形、氣候與水文",
    subject: "geography",
    grades: [7],
    unitPrefixes: ["G7-U2", "G7-U3", "G7-U4"],
    hp: 100,
    taunt: "「東北季風與西南氣流翻山越嶺，汝能否辨明迎風背風之理？」",
    defeatQuote: "「地形雨與焚風成因盡在掌握，東海風雲已為汝開道！」",
    emblem: "dragon"
  },
  {
    id: "maritime_lord",
    name: "大航海霸主",
    title: "海洋貿易航道之主",
    domainLabel: "歷史：荷西鄭氏時期與大航海時代",
    subject: "history",
    grades: [7, 9],
    unitPrefixes: ["H-7A-02", "H-7A-03", "H-9A-04"],
    hp: 100,
    taunt: "「熱蘭遮城鐘聲響起，白銀、蔗糖與香料正航向四海，誰能識破貿易密碼？」",
    defeatQuote: "「重商浪潮與台灣海權脈絡無一遺漏，海上霸主甘拜下風！」",
    emblem: "ship"
  },
  {
    id: "treaty_examiner",
    name: "近代條約考官",
    title: "東亞變局殿試主考",
    domainLabel: "歷史：晚清變局、自強維新與近代東亞",
    subject: "history",
    grades: [8],
    unitPrefixes: ["H-8B-01", "H-8B-02", "H-8B-03"],
    hp: 100,
    taunt: "「五口通商、關稅協定與馬關條約接踵而至，時代因果豈容混淆！」",
    defeatQuote: "「史料真偽與條約脈絡毫釐不爽，殿試欽點神斷！」",
    emblem: "seal"
  },
  {
    id: "coldwar_strategist",
    name: "冷戰鐵幕策士",
    title: "世界格局與全球化智囊",
    domainLabel: "社會綜合：世界區域與當代國際秩序",
    subject: "all",
    grades: [9],
    unitPrefixes: ["G9-U", "H-9B-"],
    hp: 100,
    taunt: "「兩極陣營、碳關稅與全球供應鏈交錯縱橫，汝可看清大局走勢？」",
    defeatQuote: "「縱覽歐美亞非與世界秩序，當代智謀非汝莫屬！」",
    emblem: "globe"
  },
  {
    id: "grammar_archmage",
    name: "英語句構宗師",
    title: "跨時態與子句試煉官",
    domainLabel: "英語文科：字彙、文法時態與句型結構",
    subject: "english",
    grades: [7, 8, 9],
    unitPrefixes: ["eng-"],
    hp: 100,
    taunt: "「從現在完成式到關係代名詞，任何台式英文破綻皆無所遁形！」",
    defeatQuote: "「詞彙精準、語法無懈可擊，英語句構宗師之名實至名歸！」",
    emblem: "seal"
  }
];

const BUILTIN_GEO_EXPLORER_MISSION = {
  mapScope: "taiwan",
  regions: [
    { id: "taipei", name: "台北盆地", pin: { x: 422, y: 92 }, category: "地形" },
    { id: "keelung", name: "基隆海岸", pin: { x: 446, y: 78 }, category: "氣候" },
    { id: "yushan", name: "玉山與中央山脈", pin: { x: 404, y: 235 }, category: "地形" },
    { id: "jianan", name: "嘉南平原", pin: { x: 332, y: 288 }, category: "農業" },
    { id: "hualien", name: "花東縱谷", pin: { x: 440, y: 270 }, category: "板塊" },
    { id: "kaohsiung", name: "高雄港埠", pin: { x: 348, y: 372 }, category: "產業" },
    { id: "penghu", name: "澎湖群島", pin: { x: 238, y: 262 }, category: "離島" }
  ],
  tasks: [
    {
      prompt: "「冬季受東北季風迎風坡抬升影響，全年有雨、有雨港之稱，且為基隆火山與岬角灣澳海岸。」請在地圖上點選正確地點：",
      targetId: "keelung",
      hint: "位於台灣本島最北端沿海一帶。",
      explanation: "基隆位於台灣東北角，冬季東北季風迎風面多地形雨，為標準全年有雨區。"
    },
    {
      prompt: "「台灣面積最廣的沖積平原，嘉南大圳貫穿其中，但冬季背風少雨，呈現夏雨冬乾特徵。」請在地圖上定位：",
      targetId: "jianan",
      hint: "位於台灣西南部嘉義至台南沿海平原。",
      explanation: "嘉南平原由濁水溪、曾文溪等河川沖積而成，是台灣最重要的稻作與雜糧農業區。"
    },
    {
      prompt: "「位於歐亞板塊與菲律賓海板塊擠壓縫合帶，兩側山脈夾峙成狹長谷地。」請在地圖上定位：",
      targetId: "hualien",
      hint: "位於台灣東部中央山脈與海岸山脈之間。",
      explanation: "花東縱谷是兩大板塊碰撞形成之狹長構造谷地，地震頻繁且地形景觀壯麗。"
    },
    {
      prompt: "「由玄武岩熔岩流冷卻形成之方山地形群島，位於台灣海峽，冬季風力強勁且具柱狀節理。」請在地圖上定位：",
      targetId: "penghu",
      hint: "位於台灣本島西側海域的離島群島。",
      explanation: "澎湖群島屬玄武岩方山地形，冬季東北季風強勁（風櫃、菜宅景觀顯著）。"
    },
    {
      prompt: "「位於北回歸線以南，深水潟湖改建為台灣最大國際商港與重工業中心，冬季乾爽。」請在地圖上定位：",
      targetId: "kaohsiung",
      hint: "位於台灣西南部沿海港都。",
      explanation: "高雄港利用旗津沙洲形成的天然潟湖闢建，鄰近臨海工業區與高雄加工出口區。"
    }
  ]
};

const BUILTIN_HIST_DETECTIVE_CASES = [
  {
    id: "hd-1",
    clueTitle: "神秘貿易帳冊殘頁",
    excerpt: "「公司於大員築熱蘭遮城，向來台耕作之漢人徵收什一稅，並招攬社商競標各社鹿皮貿易權，輸往日本長崎換取白銀。」",
    question: "這份史料最可能記錄於台灣史哪一個時期？其制度名稱與世界脈絡為何？",
    options: [
      { key: "A", text: "大航海荷蘭統治時期；實行贌社制度與王田制，捲入全球重商貿易" },
      { key: "B", text: "清帝國治台後期；開港通商後由郊商獨占樟腦專賣" },
      { key: "C", text: "鄭氏時期；推行軍屯拓墾並與英國東印度公司簽約" },
      { key: "D", text: "日治時期初期；總督府推動糖業專賣與土地調查" }
    ],
    answer: "A",
    hint: "注意「大員」、「熱蘭遮城」、「社商競標鹿皮」。",
    explanation: "1624年荷蘭聯合東印度公司（VOC）於大員（安平）建熱蘭遮城，將土地列為王田，並以「贌社制度」發包原住民部落交易權，將鹿皮銷往日本、蔗糖銷往波斯與歐洲。"
  },
  {
    id: "hd-2",
    clueTitle: "失落的條約節錄",
    excerpt: "「茲因戰爭失利，除賠償巨額軍費二億兩白銀外，割讓遼東半島、台灣全島及所有附屬各島嶼與澎湖列島，並允許外國人在通商口岸設立工廠。」",
    question: "此份文件反映哪一場戰爭後的局勢？對中國與東亞造成何種關鍵轉折？",
    options: [
      { key: "A", text: "鴉片戰爭（1842）；確立五口通商與協定關稅" },
      { key: "B", text: "英法聯軍（1860）；台灣淡水與安平等四港開港" },
      { key: "C", text: "甲午戰爭（1895）；自強運動宣告失敗，列強隨即在華劃分勢力範圍" },
      { key: "D", text: "八國聯軍（1901）；清廷允許外國軍隊駐守北京至山海關沿線" }
    ],
    answer: "C",
    hint: "關鍵線索為「割讓台灣與澎湖」、「二億兩」、「允許設廠」。",
    explanation: "1895年《馬關條約》是甲午戰爭清敗日勝之結果，除割台澎外，「允許設廠」使列強由商品傾銷轉為資本輸出，壓迫中國民族工業，並引發清末維新變法與瓜分危機。"
  },
  {
    id: "hd-3",
    clueTitle: "海報與請願書摘要",
    excerpt: "「在第一次世界大戰後民族自決思潮鼓舞下，吾人主張撤廢總督專屬立法權之六三法，於台灣設置民選議會以監督總督府施政。」",
    question: "這份請願書對應日治時期哪一治台方針下的社會運動？主要推動者為誰？",
    options: [
      { key: "A", text: "武裝抗日時期；余清芳發動西來庵事件" },
      { key: "B", text: "內地延長主義時期；林獻堂與蔣渭水等人發起台灣議會設置請願運動" },
      { key: "C", text: "皇民化運動時期；台灣總督府推行國語家庭與改姓名" },
      { key: "D", text: "戰後戒嚴時期；雷震發行《自由中國》雜誌籌組反對黨" }
    ],
    answer: "B",
    hint: "年代緊接在一戰（1918結束）與民族自決之後，採取「非武裝請願」。",
    explanation: "1920年代日本在台改採「內地延長主義」，林獻堂、蔣渭水與蔡培火等知識分子受一戰後民族自決思潮啟發，成立台灣文化協會並發起長達十四年的台灣議會設置請願運動。"
  },
  {
    id: "hd-4",
    clueTitle: "歐洲莊園與思潮宣言",
    excerpt: "「人人出生皆享有不可轉讓的生命、自由與財產自然權利；政府權力來自人民契約同意，且立法、行政、司法三權必須分立制衡。」",
    question: "這段宣言最集中體現了歐洲哪一場思想運動的主張？並直接啟發了哪些革命？",
    options: [
      { key: "A", text: "文藝復興；促成義大利城邦商業繁榮與地理大發現" },
      { key: "B", text: "宗教改革；導致新教興起與三十年戰爭" },
      { key: "C", text: "啟蒙運動；洛克與孟德斯鳩學說直接影響美國獨立與法國大革命" },
      { key: "D", text: "工業革命；促成蒸汽機發明與社會主義興起" }
    ],
    answer: "C",
    hint: "關鍵詞為「自然權利」、「社會契約」、「三權分立」。",
    explanation: "17–18世紀啟蒙運動主張以理性批判專制，洛克提出天賦人權與政府契約論，孟德斯鳩提出三權分立，成為美國《獨立宣言》與法國《人權宣言》的核心理論基礎。"
  }
];

function getTodayDateString() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function getYesterdayDateString() {
  const dt = new Date(Date.now() - 86400000);
  const y = dt.getFullYear();
  const m = String(dt.getMonth() + 1).padStart(2, "0");
  const d = String(dt.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

/* ==========================================================================
 * 1. GamificationService：XP、等級、連勝與每日任務、熟練度、徽章、智慧抽題
 * ========================================================================== */
export class GamificationService {
  /**
   * @param {Object} stateManager
   * @param {Object} [options]
   */
  constructor(stateManager, options = {}) {
    this.stateManager = stateManager;
    this.options = options;
    this.onNotify = options.onNotify || null;
  }

  getState() {
    if (this.stateManager && typeof this.stateManager.getState === "function") {
      return this.stateManager.getState();
    }
    return {
      xp: 0,
      level: 1,
      bestCombo: 0,
      badges: [],
      unitProgress: {},
      dimensionStats: {},
      mistakeBook: [],
      examHistory: [],
      cardsMastered: 0,
      questionHistory: {},
      recentExamQuestionIds: [],
      streak: null,
      stageStars: {},
      defeatedBosses: [],
      matchBestTimeSec: null
    };
  }

  /**
   * 取得或初始化今日連勝與三大每日任務狀態
   */
  getDailyStreakStatus() {
    const st = this.getState();
    const today = getTodayDateString();
    const yesterday = getYesterdayDateString();
    const raw = st.streak && typeof st.streak === "object" ? st.streak : {};
    const isSameDay = raw.todayQuestDate === today;
    const isStreakAlive = raw.lastActiveDate === today || raw.lastActiveDate === yesterday;

    const dailyQuests = isSameDay && raw.dailyQuests
      ? {
          lessonOrChallenge: Boolean(raw.dailyQuests.lessonOrChallenge),
          correctEight: Math.min(8, Number(raw.dailyQuests.correctEight) || 0),
          matchOrBoss: Boolean(raw.dailyQuests.matchOrBoss)
        }
      : { lessonOrChallenge: false, correctEight: 0, matchOrBoss: false };

    const count = isStreakAlive ? Math.max(0, Number(raw.count) || 0) : 0;
    const claimedChest = isSameDay ? Boolean(raw.claimedChest) : false;
    const allDone = dailyQuests.lessonOrChallenge && dailyQuests.correctEight >= 8 && dailyQuests.matchOrBoss;

    return {
      count,
      lastActiveDate: raw.lastActiveDate || "",
      todayQuestDate: today,
      dailyQuests,
      claimedChest,
      allDone
    };
  }

  /**
   * 推進今日連勝天數與三大任務進度
   * @param {{ type?: string, correctDelta?: number }} payload
   */
  recordDailyProgress(payload = {}) {
    if (!this.stateManager || typeof this.stateManager.updateState !== "function") return;
    const today = getTodayDateString();
    const yesterday = getYesterdayDateString();
    const { type = "challenge", correctDelta = 0 } = payload;

    this.stateManager.updateState((prev) => {
      const raw = prev.streak && typeof prev.streak === "object" ? prev.streak : {};
      const isSameDay = raw.todayQuestDate === today;
      const quests = isSameDay && raw.dailyQuests
        ? { ...raw.dailyQuests }
        : { lessonOrChallenge: false, correctEight: 0, matchOrBoss: false };

      if (type === "lesson" || type === "challenge" || type === "stage" || type === "boss" || type === "match") {
        quests.lessonOrChallenge = true;
      }
      if (type === "boss" || type === "match") {
        quests.matchOrBoss = true;
      }
      if (correctDelta > 0) {
        quests.correctEight = Math.min(8, (Number(quests.correctEight) || 0) + correctDelta);
      }

      let nextCount = Number(raw.count) || 0;
      if (raw.lastActiveDate !== today) {
        nextCount = raw.lastActiveDate === yesterday ? nextCount + 1 : 1;
      } else if (nextCount === 0) {
        nextCount = 1;
      }

      return {
        ...prev,
        streak: {
          count: nextCount,
          lastActiveDate: today,
          todayQuestDate: today,
          dailyQuests: quests,
          claimedChest: isSameDay ? Boolean(raw.claimedChest) : false
        }
      };
    });
  }

  /**
   * 領取每日三大任務全達成寶箱 (+100 XP)
   */
  claimDailyChest() {
    if (this.stateManager && typeof this.stateManager.claimDailyChest === "function") {
      const res = this.stateManager.claimDailyChest();
      if (!res || !res.ok) return false;
      this.evaluateBadges({ completedAny: true });
      if (typeof this.onNotify === "function") {
        this.onNotify({
          title: "開啟每日學習寶箱！",
          message: "完成今日三大任務，獲得 +100 XP 獎勵！",
          variant: "success"
        });
      }
      return true;
    }
    const status = this.getDailyStreakStatus();
    if (!status.allDone || status.claimedChest) return false;
    if (this.stateManager && typeof this.stateManager.updateState === "function") {
      this.stateManager.updateState((prev) => ({
        ...prev,
        streak: {
          ...status,
          claimedChest: true
        }
      }));
    }
    this.grantBonusXP(100, "開啟今日三大任務國風寶箱", { completedAny: true });
    if (typeof this.onNotify === "function") {
      this.onNotify({
        title: "開啟每日學習寶箱！",
        message: "完成今日三大任務，獲得 +100 XP 獎勵！",
        variant: "success"
      });
    }
    return true;
  }

  /**
   * 記錄山河征途單元關卡星等（保留最高星等）
   * @param {string} unitId
   * @param {number} stars
   */
  recordStageStars(unitId, stars) {
    if (!unitId || !this.stateManager || typeof this.stateManager.updateState !== "function") return;
    const safeStars = Math.max(0, Math.min(3, Number(stars) || 0));
    this.stateManager.updateState((prev) => {
      const current = prev.stageStars && typeof prev.stageStars === "object" ? prev.stageStars : {};
      const best = Math.max(Number(current[unitId]) || 0, safeStars);
      return {
        ...prev,
        stageStars: { ...current, [unitId]: best }
      };
    });
    this.recordDailyProgress({ type: "stage" });
  }

  /**
   * 記錄擊敗魔王關主
   * @param {string} bossId
   */
  recordBossVictory(bossId) {
    if (!bossId || !this.stateManager || typeof this.stateManager.updateState !== "function") return;
    this.stateManager.updateState((prev) => {
      const list = Array.isArray(prev.defeatedBosses) ? prev.defeatedBosses : [];
      if (list.includes(bossId)) return prev;
      return {
        ...prev,
        defeatedBosses: [...list, bossId]
      };
    });
    this.recordDailyProgress({ type: "boss" });
  }

  /**
   * 記錄配對消消樂個人最佳秒數
   * @param {number} seconds
   */
  recordMatchBestTime(seconds) {
    const sec = Math.round(Number(seconds) * 10) / 10;
    if (!Number.isFinite(sec) || sec <= 0 || !this.stateManager || typeof this.stateManager.updateState !== "function") {
      return false;
    }
    let isNewRecord = false;
    this.stateManager.updateState((prev) => {
      const oldBest = prev.matchBestTimeSec !== null && prev.matchBestTimeSec !== undefined
        ? Number(prev.matchBestTimeSec)
        : null;
      if (oldBest === null || sec < oldBest) {
        isNewRecord = true;
        return { ...prev, matchBestTimeSec: sec };
      }
      return prev;
    });
    this.recordDailyProgress({ type: "match" });
    return isNewRecord;
  }

  /**
   * 建立純 SVG 火焰圖示
   */
  _createFlameSvg() {
    const svg = createSvgEl("svg", {
      class: "streak-flame-svg",
      viewBox: "0 0 32 32",
      width: 28,
      height: 28,
      "aria-hidden": "true"
    });
    svg.appendChild(createSvgEl("path", {
      class: "flame-outer",
      fill: "#D96B27",
      d: "M16 3 C18 8 24 11 24 19 C24 24.5 20.5 29 16 29 C11.5 29 8 24.5 8 19 C8 14 11 11 12 8 C13 10.5 14.5 11.5 15 10 C15.8 8 15.5 5.5 16 3 Z"
    }));
    svg.appendChild(createSvgEl("path", {
      class: "flame-inner",
      fill: "#FDEAA8",
      d: "M16 14 C18 17 20 19 20 22.5 C20 25.5 18.2 27.5 16 27.5 C13.8 27.5 12 25.5 12 22.5 C12 20 13.8 18 16 14 Z"
    }));
    return svg;
  }

  /**
   * 渲染每日連勝與三大任務面板（可用於闖關大廳與首頁整合）
   * @param {HTMLElement} container
   * @param {Object} [opts]
   */
  renderDailyQuestPanel(container, opts = {}) {
    if (!container) return;
    container.innerHTML = "";
    const status = this.getDailyStreakStatus();

    const panel = createHtmlEl("section", "daily-quest-panel");

    // 左側連勝火焰徽章
    const streakBox = createHtmlEl("div", "streak-flame-badge");
    streakBox.dataset.active = String(status.count > 0);
    streakBox.appendChild(this._createFlameSvg());
    const streakMeta = createHtmlEl("div", "streak-meta");
    streakMeta.appendChild(createHtmlEl("span", "streak-label", "連續學習連勝"));
    streakMeta.appendChild(createHtmlEl("strong", "streak-days", `${status.count} 天`));
    streakBox.appendChild(streakMeta);
    panel.appendChild(streakBox);

    // 中間三大每日任務
    const questsWrap = createHtmlEl("div", "daily-quest-list");
    const items = [
      {
        title: "探索一關或學習單元",
        progress: status.dailyQuests.lessonOrChallenge ? "1 / 1" : "0 / 1",
        done: status.dailyQuests.lessonOrChallenge
      },
      {
        title: "今日累計答對 8 題",
        progress: `${status.dailyQuests.correctEight} / 8`,
        done: status.dailyQuests.correctEight >= 8
      },
      {
        title: "完成配對消消樂或魔王戰",
        progress: status.dailyQuests.matchOrBoss ? "1 / 1" : "0 / 1",
        done: status.dailyQuests.matchOrBoss
      }
    ];

    for (const qItem of items) {
      const card = createHtmlEl("div", "daily-quest-card");
      card.dataset.done = String(qItem.done);
      const topRow = createHtmlEl("div", "daily-quest-top");
      topRow.appendChild(createHtmlEl("span", "daily-quest-title", qItem.title));
      topRow.appendChild(createHtmlEl("strong", "daily-quest-progress", qItem.done ? "已達成" : qItem.progress));
      card.appendChild(topRow);
      questsWrap.appendChild(card);
    }
    panel.appendChild(questsWrap);

    // 右側寶箱領獎鈕
    const chestBtn = createHtmlEl(
      "button",
      "quest-chest-btn btn-3d",
      status.claimedChest
        ? "今日寶箱已領取"
        : status.allDone
          ? "開啟寶箱領 +100 XP"
          : "完成三任務開啟寶箱"
    );
    chestBtn.type = "button";
    chestBtn.dataset.ready = String(status.allDone && !status.claimedChest);
    chestBtn.dataset.claimed = String(status.claimedChest);
    chestBtn.disabled = !status.allDone || status.claimedChest;
    chestBtn.addEventListener("click", () => {
      if (this.claimDailyChest()) {
        this.renderDailyQuestPanel(container, opts);
        if (typeof opts.onUpdate === "function") opts.onUpdate();
      }
    });
    panel.appendChild(chestBtn);

    container.appendChild(panel);
  }

  getLevelInfo(xp = 0) {
    const safeXp = Math.max(0, Number(xp) || 0);
    let current = LEVEL_TABLE[0];
    let next = LEVEL_TABLE[1];
    for (let i = 0; i < LEVEL_TABLE.length; i += 1) {
      if (safeXp >= LEVEL_TABLE[i].minXp) {
        current = LEVEL_TABLE[i];
        next = LEVEL_TABLE[i + 1] || null;
      }
    }
    const span = next ? next.minXp - current.minXp : 1;
    const progressPct = next ? Math.min(100, Math.round(((safeXp - current.minXp) / span) * 100)) : 100;
    return {
      level: current.level,
      title: current.title,
      currentXp: safeXp,
      nextLevelXp: next ? next.minXp : current.minXp,
      isMaxLevel: !next,
      progressPct
    };
  }

  inferRadarDimension(question) {
    if (!question) return "civic_lit";
    const subj = String(question.subject || "").toLowerCase();

    if (subj === "english") {
      const aliasMap = {
        vocabulary: "eng_vocab",
        vocab: "eng_vocab",
        grammar: "eng_grammar",
        sentence: "eng_syntax",
        syntax: "eng_syntax",
        listening: "eng_listening",
        reading: "eng_reading",
        writing: "eng_writing"
      };
      const rawDim = String(question.skillDimension || question.radarDimension || "").trim();
      const mapped = aliasMap[rawDim] || rawDim;
      if (ENG_RADAR_DIMENSIONS.some((d) => d.id === mapped)) {
        return mapped;
      }
      const sec = String(question.examSection || "").toLowerCase();
      if (sec.startsWith("listening_")) return "eng_listening";
      if (sec === "reading_passage" || sec === "reading_cloze") return "eng_reading";
      const clusters = Array.isArray(question.topicCluster) ? question.topicCluster.join(" ").toLowerCase() : "";
      const tagsStr = Array.isArray(question.tags) ? question.tags.join(" ").toLowerCase() : "";
      if (clusters.includes("clause") || tagsStr.includes("句型") || tagsStr.includes("語序")) return "eng_syntax";
      if (clusters.includes("vocab") || tagsStr.includes("單字") || tagsStr.includes("字彙")) return "eng_vocab";
      return "eng_grammar";
    }

    if (question.radarDimension && RADAR_DIMENSIONS.some((d) => d.id === question.radarDimension)) {
      return question.radarDimension;
    }
    const grade = Number(question.grade) || 7;
    if (question.type === "group" && question.visual && question.quote) {
      return "civic_lit";
    }
    if (subj === "geography") {
      return grade === 7 ? "tw_geo" : "world_geo";
    }
    if (subj === "history") {
      if (grade === 7) return "tw_hist";
      if (grade === 8) return "ea_hist";
      return "world_hist";
    }
    return "civic_lit";
  }

  getRadarScores(customState, domain = "social") {
    const st = customState || this.getState();
    const stats = st.dimensionStats || {};
    const dims = domain === "english" ? ENG_RADAR_DIMENSIONS : RADAR_DIMENSIONS;
    return dims.map((dim) => {
      const entry = stats[dim.id] || { total: 0, correct: 0 };
      const total = Number(entry.total) || 0;
      const correct = Number(entry.correct) || 0;
      if (total === 0) {
        return { id: dim.id, label: dim.label, score: 20, answered: 0, correct: 0 };
      }
      const accuracy = correct / total;
      const confidence = Math.min(1, total / 6);
      const score = Math.round(20 + accuracy * 80 * (0.45 + 0.55 * confidence));
      return { id: dim.id, label: dim.label, score: Math.min(100, Math.max(15, score)), answered: total, correct };
    });
  }

  computeUnitMastery(entry) {
    if (!entry) {
      return { pct: 0, status: "unstarted", statusLabel: "未開始" };
    }
    const readScore = entry.read ? 30 : 0;
    const total = Number(entry.total) || 0;
    const correct = Number(entry.correct) || 0;
    const quizScore = total > 0 ? Math.round((correct / total) * 70 * Math.min(1, total / 3)) : 0;
    const pct = Math.min(100, readScore + quizScore);
    if (pct === 0) return { pct: 0, status: "unstarted", statusLabel: "未開始" };
    if (pct < 60) return { pct, status: "learning", statusLabel: "學習中" };
    if (pct < 85) return { pct, status: "familiar", statusLabel: "熟練" };
    return { pct, status: "mastered", statusLabel: "精熟" };
  }

  awardAnswer(payload) {
    const {
      isCorrect,
      unitId,
      subject,
      grade,
      questionId,
      userChoice = "",
      combo = 0,
      radarDimension,
      reason = "測驗作答"
    } = payload;

    const dim = radarDimension || this.inferRadarDimension({ subject, grade });
    let earnedXp = 0;

    if (this.stateManager) {
      if (unitId && typeof this.stateManager.recordUnitAnswer === "function") {
        this.stateManager.recordUnitAnswer(unitId, isCorrect, dim);
      }
      if (questionId) {
        this.recordQuestionAttempt(questionId, isCorrect);
      }
      if (isCorrect) {
        const comboBonus = Math.min(combo, 5) * 5;
        earnedXp = 15 + comboBonus;
        if (typeof this.stateManager.addXP === "function") {
          this.stateManager.addXP(earnedXp, reason);
        }
        if (typeof this.stateManager.updateCombo === "function") {
          this.stateManager.updateCombo(combo);
        }
        // state.js recordUnitAnswer 已於 unitId 存在時自動累加 correctEight，避免重複計算
        this.recordDailyProgress({ type: "challenge", correctDelta: unitId ? 0 : 1 });
      } else if (questionId && typeof this.stateManager.addOrUpdateMistake === "function") {
        this.stateManager.addOrUpdateMistake({
          questionId,
          subject: subject || "geography",
          grade: grade || 7,
          unitId: unitId || "",
          userChoice
        });
        this.recordDailyProgress({ type: "challenge", correctDelta: 0 });
      }
    }

    this.evaluateBadges({ combo });
    return { earnedXp };
  }

  recordQuestionAttempt(questionId, isCorrect) {
    if (!questionId || !this.stateManager || typeof this.stateManager.updateState !== "function") return;
    this.recordBatchQuestionAttempts([{ questionId, isCorrect }]);
  }

  recordBatchQuestionAttempts(entries, recentPaperIds = null) {
    if (!this.stateManager || typeof this.stateManager.updateState !== "function") return;
    const now = Date.now();
    this.stateManager.updateState((prev) => {
      const nextHistory = { ...(prev.questionHistory || {}) };
      for (const item of entries || []) {
        if (!item || !item.questionId) continue;
        const old = nextHistory[item.questionId] || { attempts: 0, correct: 0, wrong: 0 };
        nextHistory[item.questionId] = {
          attempts: (Number(old.attempts) || 0) + 1,
          correct: (Number(old.correct) || 0) + (item.isCorrect ? 1 : 0),
          wrong: (Number(old.wrong) || 0) + (item.isCorrect ? 0 : 1),
          lastResult: item.isCorrect ? "correct" : "wrong",
          lastSeenAt: now
        };
      }

      let nextRecent = Array.isArray(prev.recentExamQuestionIds) ? [...prev.recentExamQuestionIds] : [];
      if (Array.isArray(recentPaperIds) && recentPaperIds.length > 0) {
        const merged = [...recentPaperIds, ...nextRecent.filter((id) => !recentPaperIds.includes(id))];
        nextRecent = merged.slice(0, 110);
      }

      return {
        ...prev,
        questionHistory: nextHistory,
        recentExamQuestionIds: nextRecent
      };
    });
  }

  getPoolCoverageStats(questions) {
    const list = Array.isArray(questions) ? questions : [];
    const st = this.getState();
    const history = st.questionHistory || {};
    const pendingMistakes = new Set(
      (st.mistakeBook || []).filter((m) => !m.cleared).map((m) => m.questionId)
    );

    const unseenIds = new Set();
    const wrongIds = new Set();
    const masteredIds = new Set();

    for (const q of list) {
      if (!q || !q.id) continue;
      const rec = history[q.id];
      const isPendingMistake = pendingMistakes.has(q.id);
      if (isPendingMistake || (rec && rec.lastResult === "wrong")) {
        wrongIds.add(q.id);
      } else if (!rec || !rec.attempts) {
        unseenIds.add(q.id);
      } else {
        masteredIds.add(q.id);
      }
    }

    const total = list.length;
    const masteredCount = masteredIds.size;
    const unseenCount = unseenIds.size;
    const wrongCount = wrongIds.size;
    const masteredPct = total > 0 ? Math.round((masteredCount / total) * 100) : 0;

    return {
      total,
      unseenCount,
      wrongCount,
      masteredCount,
      attemptedCount: total - unseenCount,
      masteredPct,
      unseenIds,
      wrongIds,
      masteredIds
    };
  }

  selectSmartQuestions(questions, opts = {}) {
    const list = Array.isArray(questions) ? [...questions] : [];
    if (list.length === 0) return [];

    const {
      count = list.length,
      priorityMode = "smart",
      recentIds = null,
      strictFilter = false
    } = opts;

    const st = this.getState();
    const history = st.questionHistory || {};
    const coverage = this.getPoolCoverageStats(list);
    const recentSet = recentIds instanceof Set
      ? recentIds
      : new Set(Array.isArray(recentIds) ? recentIds : st.recentExamQuestionIds || []);

    const shuffleArr = (arr) => {
      const copy = [...arr];
      for (let i = copy.length - 1; i > 0; i -= 1) {
        const j = Math.floor(Math.random() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
      }
      return copy;
    };

    let candidates = list;
    if (priorityMode === "unseen_only") {
      const filtered = list.filter((q) => coverage.unseenIds.has(q.id));
      candidates = filtered.length > 0 || strictFilter ? filtered : list;
    } else if (priorityMode === "wrong_only") {
      const filtered = list.filter((q) => coverage.wrongIds.has(q.id));
      candidates = filtered.length > 0 || strictFilter ? filtered : list;
    }

    if (candidates.length === 0) return [];

    if (priorityMode === "random") {
      const fresh = shuffleArr(candidates.filter((q) => !recentSet.has(q.id)));
      const recent = shuffleArr(candidates.filter((q) => recentSet.has(q.id)));
      return [...fresh, ...recent].slice(0, count);
    }

    const buckets = [[], [], [], [], [], []];
    for (const q of candidates) {
      const isRecent = recentSet.has(q.id);
      if (coverage.wrongIds.has(q.id)) {
        buckets[isRecent ? 2 : 0].push(q);
      } else if (coverage.unseenIds.has(q.id)) {
        buckets[isRecent ? 3 : 1].push(q);
      } else {
        buckets[isRecent ? 5 : 4].push(q);
      }
    }

    const orderedMasteredFresh = shuffleArr(buckets[4]).sort(
      (a, b) => (Number(history[a.id]?.lastSeenAt) || 0) - (Number(history[b.id]?.lastSeenAt) || 0)
    );

    const ordered = [
      ...shuffleArr(buckets[0]),
      ...shuffleArr(buckets[1]),
      ...shuffleArr(buckets[2]),
      ...shuffleArr(buckets[3]),
      ...orderedMasteredFresh,
      ...shuffleArr(buckets[5])
    ];
    return ordered.slice(0, count);
  }

  grantBonusXP(amount, reason, badgeContext = {}) {
    if (this.stateManager && typeof this.stateManager.addXP === "function" && amount > 0) {
      this.stateManager.addXP(amount, reason);
    }
    this.evaluateBadges(badgeContext);
  }

  evaluateBadges(context = {}) {
    if (!this.stateManager || typeof this.stateManager.unlockBadge !== "function") return [];
    const st = this.getState();
    const unlocked = new Set(st.badges || []);
    const newlyUnlocked = [];

    const tryUnlock = (badgeId) => {
      if (unlocked.has(badgeId)) return;
      const result = this.stateManager.unlockBadge(badgeId);
      if (result !== false) {
        unlocked.add(badgeId);
        newlyUnlocked.push(badgeId);
        const badgeMeta = BADGE_CATALOG.find((b) => b.id === badgeId);
        if (badgeMeta && typeof this.onNotify === "function") {
          this.onNotify({
            title: `解鎖成就徽章：${badgeMeta.name}`,
            message: badgeMeta.desc,
            variant: "success"
          });
        }
      }
    };

    const totalAnswered = Object.values(st.unitProgress || {}).reduce((acc, u) => acc + (Number(u.total) || 0), 0);
    if (totalAnswered >= 1 || context.completedAny) tryUnlock("first_step");

    const bestCombo = Math.max(Number(st.bestCombo) || 0, Number(context.combo) || 0);
    if (bestCombo >= 5) tryUnlock("combo_5");
    if (bestCombo >= 10) tryUnlock("combo_10");

    if (context.geoStars === 3) tryUnlock("geo_navigator");
    if (context.histStars === 3) tryUnlock("hist_detective");

    const cardsMastered = Number(st.cardsMastered) || Number(context.cardsMastered) || 0;
    if (cardsMastered >= 20) tryUnlock("card_master");

    const clearedMistakes = (st.mistakeBook || []).filter((m) => m.cleared).length;
    if (clearedMistakes >= 10) tryUnlock("mistake_slayer");

    const exams = st.examHistory || [];
    if (exams.length >= 1 || context.completedExam) tryUnlock("cap_warrior");
    if (exams.some((e) => ["A", "A+", "A++"].includes(e.grade)) || ["A", "A+", "A++"].includes(context.examGrade)) {
      tryUnlock("cap_a_plus");
    }

    const srsCount = Object.keys(st.engVocabSrs || {}).length;
    if (srsCount >= 15) tryUnlock("eng_vocab_starter");

    const engListenStat = st.dimensionStats?.eng_listening;
    if ((engListenStat && Number(engListenStat.total) >= 5) || context.engListeningDone) {
      tryUnlock("eng_listening_ace");
    }

    const engWriteLog = Array.isArray(st.engWritingLog) ? st.engWritingLog : [];
    const engGramStat = st.dimensionStats?.eng_grammar;
    if (engWriteLog.some((l) => Number(l.score) >= 80) || (engGramStat && Number(engGramStat.correct) >= 8) || context.engGrammarDone) {
      tryUnlock("eng_grammar_master");
    }

    return newlyUnlocked;
  }

  _createBadgeIconSvg(shape) {
    const svg = createSvgEl("svg", { class: "badge-icon-svg", viewBox: "0 0 48 48", "aria-hidden": "true" });
    svg.appendChild(createSvgEl("circle", { cx: 24, cy: 24, r: 21, class: "badge-ring" }));
    if (shape === "star5") {
      svg.appendChild(createSvgEl("polygon", { points: "24,9 28,18 38,19 30,26 32,36 24,31 16,36 18,26 10,19 20,18", class: "badge-glyph" }));
    } else if (shape === "crown") {
      svg.appendChild(createSvgEl("path", { d: "M 11 33 L 13 17 L 20 24 L 24 14 L 28 24 L 35 17 L 37 33 Z", class: "badge-glyph" }));
    } else if (shape === "compass") {
      svg.appendChild(createSvgEl("polygon", { points: "24,9 29,24 24,39 19,24", class: "badge-glyph" }));
      svg.appendChild(createSvgEl("circle", { cx: 24, cy: 24, r: 3, class: "badge-center-dot" }));
    } else if (shape === "shield") {
      svg.appendChild(createSvgEl("path", { d: "M 14 13 L 24 10 L 34 13 L 34 25 C 34 32 24 38 24 38 C 24 38 14 32 14 25 Z", class: "badge-glyph" }));
    } else {
      svg.appendChild(createSvgEl("polygon", { points: "24,10 36,24 24,38 12,24", class: "badge-glyph" }));
    }
    return svg;
  }

  renderBadgeGallery(container) {
    if (!container) return;
    container.innerHTML = "";
    const st = this.getState();
    const unlockedSet = new Set(st.badges || []);

    const grid = createHtmlEl("div", "badge-grid");
    for (const badge of BADGE_CATALOG) {
      const isUnlocked = unlockedSet.has(badge.id);
      const card = createHtmlEl("article", "badge-card");
      card.dataset.unlocked = String(isUnlocked);

      const iconWrap = createHtmlEl("div", "badge-icon-wrap");
      iconWrap.appendChild(this._createBadgeIconSvg(badge.shape));
      card.appendChild(iconWrap);

      const body = createHtmlEl("div", "badge-body");
      body.appendChild(createHtmlEl("span", "badge-category", `${badge.category} ・ ${isUnlocked ? "已獲得" : "未解鎖"}`));
      body.appendChild(createHtmlEl("h5", "badge-name", badge.name));
      body.appendChild(createHtmlEl("p", "badge-desc", badge.desc));
      card.appendChild(body);
      grid.appendChild(card);
    }
    container.appendChild(grid);
  }

  renderMistakeNotebook(container, opts = {}) {
    if (!container) return;
    const allQuestions = Array.isArray(opts.questions) ? opts.questions : [];
    const qMap = new Map(allQuestions.map((q) => [q.id, q]));

    let filterSubject = "all";
    let filterStatus = "pending";
    let reviewQueue = [];
    let reviewIdx = 0;
    let reviewSelected = null;
    let reviewSubmitted = false;

    const draw = () => {
      container.innerHTML = "";
      const st = this.getState();
      const mistakes = Array.isArray(st.mistakeBook) ? st.mistakeBook : [];

      if (reviewQueue.length > 0 && reviewIdx < reviewQueue.length) {
        const entry = reviewQueue[reviewIdx];
        const q = qMap.get(entry.questionId);
        if (!q) {
          reviewIdx += 1;
          draw();
          return;
        }
        const wrap = createHtmlEl("div", "mistake-review-stage");
        const hud = createHtmlEl("div", "game-hud");
        hud.appendChild(createHtmlEl("strong", "", `錯題特訓第 ${reviewIdx + 1} / ${reviewQueue.length} 題（連續答對 2 次自動克服）`));
        const exitBtn = createHtmlEl("button", "geo-layer-btn", "返回錯題清單");
        exitBtn.type = "button";
        exitBtn.addEventListener("click", () => {
          reviewQueue = [];
          draw();
        });
        hud.appendChild(exitBtn);
        wrap.appendChild(hud);

        const card = createHtmlEl("div", "game-stage");
        card.appendChild(createHtmlEl("span", "geo-info-tag", `${q.unitName || q.unitId} ・ 已連續答對 ${entry.consecutiveCorrect || 0}/2 次`));
        card.appendChild(createHtmlEl("h4", "game-question-stem", q.stem));

        const choiceGrid = createFourColorChoiceGrid(q.options || [], {
          selectedKey: reviewSelected,
          answerKey: q.answer,
          submitted: reviewSubmitted,
          onSelect: (chosenKey) => {
            if (reviewSubmitted) return;
            reviewSelected = chosenKey;
            reviewSubmitted = true;
            const isOk = chosenKey === q.answer;
            if (this.stateManager && typeof this.stateManager.recordMistakeReview === "function") {
              this.stateManager.recordMistakeReview(q.id, isOk);
            }
            this.recordQuestionAttempt(q.id, isOk);
            if (isOk) {
              this.grantBonusXP(20, "錯題複習答對");
              this.recordDailyProgress({ type: "challenge", correctDelta: 1 });
            }
            draw();
          }
        });
        card.appendChild(choiceGrid);

        if (reviewSubmitted) {
          const isOk = reviewSelected === q.answer;
          const fb = createHtmlEl("div", "diagram-info-box");
          fb.appendChild(createHtmlEl("strong", "", isOk ? "答對了！本題克服進度推進。" : `答錯了，正確答案為 (${q.answer})，連續答對歸零。`));
          fb.appendChild(createHtmlEl("p", "", q.explanation || ""));
          const nextBtn = createHtmlEl("button", "geo-layer-btn btn-3d", reviewIdx + 1 < reviewQueue.length ? "下一題錯題" : "完成本次複習");
          nextBtn.type = "button";
          nextBtn.dataset.active = "true";
          nextBtn.addEventListener("click", () => {
            reviewIdx += 1;
            reviewSelected = null;
            reviewSubmitted = false;
            if (reviewIdx >= reviewQueue.length) {
              reviewQueue = [];
            }
            draw();
          });
          fb.appendChild(nextBtn);
          card.appendChild(fb);
        }

        wrap.appendChild(card);
        container.appendChild(wrap);
        return;
      }

      const root = createHtmlEl("div", "mistake-notebook");
      const toolbar = createHtmlEl("div", "geo-toolbar");
      const titleBox = createHtmlEl("div", "geo-toolbar-title");
      const pendingCount = mistakes.filter((m) => !m.cleared).length;
      const clearedCount = mistakes.filter((m) => m.cleared).length;
      titleBox.appendChild(createHtmlEl("h3", "geo-title", `智慧錯題本（待克服 ${pendingCount} 題 ／ 已克服 ${clearedCount} 題）`));
      toolbar.appendChild(titleBox);

      const ctrl = createHtmlEl("div", "geo-layer-group");
      [
        { id: "pending", label: "待克服錯題" },
        { id: "cleared", label: "已克服紀錄" },
        { id: "all", label: "全部錯題" }
      ].forEach((f) => {
        const b = createHtmlEl("button", "geo-layer-btn", f.label);
        b.type = "button";
        b.dataset.active = String(filterStatus === f.id);
        b.addEventListener("click", () => {
          filterStatus = f.id;
          draw();
        });
        ctrl.appendChild(b);
      });

      [
        { id: "all", label: "全部科目" },
        { id: "geography", label: "地理" },
        { id: "history", label: "歷史" },
        { id: "english", label: "英語" }
      ].forEach((s) => {
        const b = createHtmlEl("button", "geo-layer-btn", s.label);
        b.type = "button";
        b.dataset.active = String(filterSubject === s.id);
        b.addEventListener("click", () => {
          filterSubject = s.id;
          draw();
        });
        ctrl.appendChild(b);
      });

      if (pendingCount > 0 && qMap.size > 0) {
        const startBtn = createHtmlEl("button", "geo-layer-btn btn-3d", "開始錯題重練");
        startBtn.type = "button";
        startBtn.dataset.active = "true";
        startBtn.addEventListener("click", () => {
          reviewQueue = mistakes.filter((m) => !m.cleared && qMap.has(m.questionId));
          reviewIdx = 0;
          reviewSelected = null;
          reviewSubmitted = false;
          draw();
        });
        ctrl.appendChild(startBtn);
      }

      toolbar.appendChild(ctrl);
      root.appendChild(toolbar);

      const filtered = mistakes.filter((m) => {
        if (filterSubject !== "all" && m.subject !== filterSubject) return false;
        if (filterStatus === "pending" && m.cleared) return false;
        if (filterStatus === "cleared" && !m.cleared) return false;
        return true;
      });

      if (filtered.length === 0) {
        root.appendChild(createHtmlEl("div", "diagram-info-box", "目前此篩選條件下沒有錯題紀錄。保持練習或前往模擬考自我挑戰！"));
      } else {
        const table = createHtmlEl("table", "zebra-table");
        const thead = createHtmlEl("thead");
        const hr = createHtmlEl("tr");
        ["科目與單元", "題幹摘要", "累計錯誤 / 連對", "狀態"].forEach((t) => hr.appendChild(createHtmlEl("th", "", t)));
        thead.appendChild(hr);
        table.appendChild(thead);

        const tbody = createHtmlEl("tbody");
        for (const item of filtered) {
          const q = qMap.get(item.questionId);
          const tr = createHtmlEl("tr", "mistake-item");
          const subjLabel = item.subject === "english" ? "英語" : item.subject === "history" ? "歷史" : "地理";
          tr.appendChild(createHtmlEl("td", "", `${subjLabel} ・ ${q ? q.unitName : item.unitId}`));
          tr.appendChild(createHtmlEl("td", "", q ? q.stem : `題目代碼：${item.questionId}`));
          tr.appendChild(createHtmlEl("td", "", `錯 ${item.wrongCount || 1} 次 ／ 連對 ${item.consecutiveCorrect || 0}/2`));
          const stCell = createHtmlEl("td");
          const stTag = createHtmlEl("span", "mistake-status", item.cleared ? "已克服" : "待複習");
          stTag.dataset.cleared = String(Boolean(item.cleared));
          stCell.appendChild(stTag);
          tr.appendChild(stCell);
          tbody.appendChild(tr);
        }
        table.appendChild(tbody);
        root.appendChild(table);
      }

      container.appendChild(root);
    };

    draw();
  }
}

/* ==========================================================================
 * 2. RadarChartWidget：純 SVG 六角形能力雷達圖（支援社會科與英語科雙領域）
 * ========================================================================== */
export class RadarChartWidget {
  constructor(container, options = {}) {
    this.container = container;
    this.options = options;
    this.domain = options.domain === "english" ? "english" : "social";
    this.gamification = options.gamification || new GamificationService(options.stateManager, options);
  }

  render() {
    if (!this.container) return;
    this.container.innerHTML = "";

    const scores = Array.isArray(this.options.data?.scores)
      ? this.options.data.scores
      : this.gamification.getRadarScores(null, this.domain);

    const wrap = createHtmlEl("div", "radar-widget");
    const svgW = 560;
    const svgH = 380;
    const cx = svgW / 2;
    const cy = svgH / 2;
    const radius = 112;
    const n = scores.length;

    const svg = createSvgEl("svg", {
      class: "radar-svg",
      "data-domain": this.domain,
      viewBox: `0 0 ${svgW} ${svgH}`,
      role: "img",
      "aria-label": this.domain === "english" ? "英語科六維度能力雷達圖" : "社會科六維度能力雷達圖"
    });

    const getPoint = (idx, pct) => {
      const angle = (Math.PI * 2 * idx) / n - Math.PI / 2;
      const r = (pct / 100) * radius;
      return {
        x: cx + r * Math.cos(angle),
        y: cy + r * Math.sin(angle)
      };
    };

    [20, 40, 60, 80, 100].forEach((ring) => {
      const pts = scores.map((_, idx) => {
        const p = getPoint(idx, ring);
        return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
      }).join(" ");
      svg.appendChild(createSvgEl("polygon", { class: "radar-grid", points: pts }));
    });

    scores.forEach((dim, idx) => {
      const outer = getPoint(idx, 100);
      svg.appendChild(createSvgEl("line", { class: "radar-axis", x1: cx, y1: cy, x2: outer.x, y2: outer.y }));

      const lblPos = getPoint(idx, 118);
      const anchor = Math.abs(lblPos.x - cx) < 15 ? "middle" : lblPos.x > cx ? "start" : "end";
      const lbl = createSvgEl("text", {
        class: "radar-label",
        x: lblPos.x,
        y: lblPos.y + 4,
        "text-anchor": anchor
      });
      lbl.textContent = `${dim.label} (${dim.score})`;
      svg.appendChild(lbl);
    });

    const dataPts = scores.map((dim, idx) => {
      const p = getPoint(idx, dim.score);
      return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
    }).join(" ");
    svg.appendChild(createSvgEl("polygon", { class: "radar-polygon", points: dataPts }));

    scores.forEach((dim, idx) => {
      const p = getPoint(idx, dim.score);
      svg.appendChild(createSvgEl("circle", { class: "radar-point radar-dot", cx: p.x, cy: p.y, r: 4.5 }));
    });

    wrap.appendChild(svg);

    const table = createHtmlEl("table", "zebra-table radar-table");
    const thead = createHtmlEl("thead");
    const hr = createHtmlEl("tr");
    ["素養維度", "能力分數", "累計答對 / 總題數"].forEach((t) => hr.appendChild(createHtmlEl("th", "", t)));
    thead.appendChild(hr);
    table.appendChild(thead);

    const tbody = createHtmlEl("tbody");
    for (const dim of scores) {
      const tr = createHtmlEl("tr");
      tr.appendChild(createHtmlEl("td", "", dim.label));
      tr.appendChild(createHtmlEl("td", "", `${dim.score} / 100`));
      tr.appendChild(createHtmlEl("td", "", dim.answered > 0 ? `${dim.correct} / ${dim.answered} 題` : "尚待測驗累積"));
      tbody.appendChild(tr);
    }
    table.appendChild(tbody);
    wrap.appendChild(table);

    this.container.appendChild(wrap);
  }

  destroy() {
    if (this.container) {
      this.container.innerHTML = "";
    }
  }
}

let _cachedEngQuestionGroups = null;

const FALLBACK_ENG_HUNTER_GROUPS = [
  {
    groupId: "ENG-HUNTER-FB-1",
    groupMode: "reading_passage",
    examYear: "113",
    title: "閱讀線索 1：校園圖書館延長開放公告",
    passage: "Greenhill Junior High Library will stay open until 20:30 from Monday to Thursday during exam weeks. Students must sign in with their student ID card at the front desk after 17:30. Snacks are not allowed inside, but water bottles with tight caps are welcome.",
    visual: null,
    questions: [
      {
        id: "ENG-HF-Q1",
        subject: "english",
        grade: 8,
        unitId: "eng-g8-u03",
        skillDimension: "eng_reading",
        stem: "What do students need to enter the library after 17:30 during exam weeks?",
        options: [
          { key: "A", text: "A teacher's note." },
          { key: "B", text: "Their student ID card." },
          { key: "C", text: "A reading passport." },
          { key: "D", text: "A parent's signature." }
        ],
        answer: "B",
        explanation: "公告第二句指出：Students must sign in with their student ID card at the front desk after 17:30。"
      },
      {
        id: "ENG-HF-Q2",
        subject: "english",
        grade: 8,
        unitId: "eng-g8-u03",
        skillDimension: "eng_reading",
        stem: "Which of the following is allowed inside the library?",
        options: [
          { key: "A", text: "Hot noodles in a paper bowl." },
          { key: "B", text: "Cookies and potato chips." },
          { key: "C", text: "A water bottle with a tight cap." },
          { key: "D", text: "Staying until 21:00 on Friday." }
        ],
        answer: "C",
        explanation: "末句提到 water bottles with tight caps are welcome，零食不可帶入，且週五未延長至 21:00。"
      }
    ]
  },
  {
    groupId: "ENG-HUNTER-FB-2",
    groupMode: "reading_cloze",
    examYear: "112",
    title: "克漏字線索 2：單車友善城市計畫",
    passage: "More cities are building safe bike lanes so people can choose bicycles for short trips. Riding a bike ___(1)___ less air pollution than driving a car and keeps riders healthy at the same time. ___(2)___, riders should always wear a helmet and follow traffic lights.",
    visual: null,
    questions: [
      {
        id: "ENG-HF-Q3",
        subject: "english",
        grade: 8,
        unitId: "eng-g8-u05",
        skillDimension: "eng_reading",
        stem: "請選出空格 (1) 最適合的動詞：",
        options: [
          { key: "A", text: "causes" },
          { key: "B", text: "collects" },
          { key: "C", text: "borrows" },
          { key: "D", text: "invents" }
        ],
        answer: "A",
        explanation: "causes less air pollution 意為「造成較少的空氣汙染」，符合騎單車與開車的比較。"
      },
      {
        id: "ENG-HF-Q4",
        subject: "english",
        grade: 8,
        unitId: "eng-g8-u05",
        skillDimension: "eng_syntax",
        stem: "請選出空格 (2) 最適合的轉折語氣副詞：",
        options: [
          { key: "A", text: "Besides" },
          { key: "B", text: "However" },
          { key: "C", text: "Finally" },
          { key: "D", text: "For example" }
        ],
        answer: "B",
        explanation: "前句講好處，後句提醒「仍須戴安全帽並遵守號誌」，語氣轉折提醒用 However。"
      }
    ]
  },
  {
    groupId: "ENG-HUNTER-FB-3",
    groupMode: "listening_talk",
    examYear: "114",
    title: "聽力線索 3：雨天野餐備案討論",
    passage: "請聆聽兩位同學討論校外野餐時間與雨天備案的對話，解鎖以下線索：",
    audioScript: [
      { speaker: "W", text: "Alex, the weather report says it might rain this Saturday morning." },
      { speaker: "M", text: "Really? If it rains, we can move our picnic to the covered pavilion near the lake." },
      { speaker: "W", text: "Good idea! Let's meet at nine thirty instead of nine so everyone has time to bring a raincoat." }
    ],
    visual: null,
    questions: [
      {
        id: "ENG-HF-Q5",
        subject: "english",
        grade: 8,
        unitId: "eng-g8-u05",
        skillDimension: "eng_listening",
        stem: "Where will they hold the picnic if it rains on Saturday?",
        options: [
          { key: "A", text: "In the school library." },
          { key: "B", text: "At the covered pavilion near the lake." },
          { key: "C", text: "Inside a coffee shop." },
          { key: "D", text: "At Alex's living room." }
        ],
        answer: "B",
        explanation: "男生提出 If it rains, we can move our picnic to the covered pavilion near the lake。"
      },
      {
        id: "ENG-HF-Q6",
        subject: "english",
        grade: 8,
        unitId: "eng-g8-u05",
        skillDimension: "eng_listening",
        stem: "What time do they decide to meet?",
        options: [
          { key: "A", text: "At 8:30." },
          { key: "B", text: "At 9:00." },
          { key: "C", text: "At 9:30." },
          { key: "D", text: "At 10:00." }
        ],
        answer: "C",
        explanation: "女生最後提議 Let's meet at nine thirty instead of nine，故約在 9:30。"
      }
    ]
  }
];

/* ==========================================================================
 * 3. ChallengeRunner：高黏著度遊戲化關卡執行器
 * ========================================================================== */
export class ChallengeRunner {
  constructor(container, options = {}) {
    this.container = container;
    this.options = options;
    this.data = options.data || {};
    this.mode = this._normalizeMode(options.mode || "hub");
    this.stateManager = options.stateManager || null;
    this.gamification = options.gamification || new GamificationService(this.stateManager, options);
    this.onNavigate = options.onNavigate || null;
    this._timerId = null;
    this._childWidgets = [];
    this._cleanupKeyFn = null;
  }

  _normalizeMode(raw) {
    const s = String(raw || "hub").toLowerCase().replace(/-/g, "_");
    const aliases = {
      geo_expedition: "geo_explorer",
      blitz: "speed_combo",
      flashcards: "flashcard_memory",
      boss: "boss_battle",
      match: "match_rush",
      map: "quest_map"
    };
    return aliases[s] || s;
  }

  _clearTimersAndChildren() {
    if (this._timerId !== null) {
      clearInterval(this._timerId);
      this._timerId = null;
    }
    if (typeof this._cleanupKeyFn === "function") {
      this._cleanupKeyFn();
      this._cleanupKeyFn = null;
    }
    engAudio.stop();
    this._childWidgets.forEach((w) => {
      if (w && typeof w.destroy === "function") w.destroy();
    });
    this._childWidgets = [];
  }

  _getAllLessons() {
    const geo = Array.isArray(this.data.geographyLessons) ? this.data.geographyLessons : [];
    const hist = Array.isArray(this.data.historyLessons) ? this.data.historyLessons : [];
    const eng = Array.isArray(this.data.englishLessons) ? this.data.englishLessons : [];
    return [...geo, ...hist, ...eng];
  }

  _getAllQuestions() {
    const geo = Array.isArray(this.data.geographyQuestions) ? this.data.geographyQuestions : [];
    const hist = Array.isArray(this.data.historyQuestions) ? this.data.historyQuestions : [];
    const eng = Array.isArray(this.data.englishQuestions) ? this.data.englishQuestions : [];
    return [...geo, ...hist, ...eng];
  }

  /**
   * 僅篩選不依賴題組文本與外部附圖之獨立單題（供魔王對決、山河快戰與搶答使用）
   * @param {(q: Object) => boolean} [predicate]
   * @returns {Array<Object>}
   */
  _getStandaloneSingleQuestions(predicate = null) {
    return this._getAllQuestions().filter((q) => {
      if (!q || q.type === "group" || q.groupId || q.passage || q.visual) return false;
      return typeof predicate === "function" ? predicate(q) : true;
    });
  }

  render() {
    if (!this.container) return;
    this._clearTimersAndChildren();
    this.container.innerHTML = "";

    const validModes = [
      "quest_map",
      "boss_battle",
      "match_rush",
      "geo_explorer",
      "hist_detective",
      "speed_combo",
      "flashcard_memory",
      "eng_grammar_blitz",
      "eng_listening_blitz",
      "eng_vocab_combo",
      "eng_passage_hunter"
    ];
    if (!validModes.includes(this.mode)) {
      this._renderHub();
      return;
    }

    if (this.mode === "quest_map") this._startQuestMap();
    else if (this.mode === "boss_battle") this._startBossBattle();
    else if (this.mode === "match_rush") this._startMatchRush();
    else if (this.mode === "geo_explorer") this._startGeoExplorer();
    else if (this.mode === "hist_detective") this._startHistDetective();
    else if (this.mode === "speed_combo") this._startSpeedCombo();
    else if (this.mode === "flashcard_memory") this._startFlashcardMemory();
    else if (this.mode === "eng_grammar_blitz") this._startEngGrammarBlitz();
    else if (this.mode === "eng_listening_blitz") this._startEngListeningBlitz();
    else if (this.mode === "eng_vocab_combo") this._startEngVocabCombo();
    else if (this.mode === "eng_passage_hunter") this._startEngPassageHunter();
  }

  _buildStarSvg(filled) {
    const svg = createSvgEl("svg", {
      class: "star-icon-svg",
      viewBox: "0 0 24 24",
      width: 24,
      height: 24,
      "aria-hidden": "true"
    });
    svg.appendChild(
      createSvgEl("polygon", {
        points: "12,2 15,8.5 22,9.3 17,14 18.2,21 12,17.5 5.8,21 7,14 2,9.3 9,8.5",
        fill: filled ? "#DBA242" : "#D4D8DC",
        stroke: filled ? "#9E6A12" : "#AEB6BF",
        "stroke-width": 1.2,
        class: filled ? "star-filled" : "star-empty"
      })
    );
    return svg;
  }

  _buildCelebrationCard({ title, subtitle, stars = 3, xpText = "", onPrimary, primaryLabel = "再戰一回合" }) {
    const modal = createHtmlEl("div", "celebration-modal");
    const seal = createHtmlEl("div", "seal-stamp", stars >= 3 ? "制霸" : stars === 2 ? "妙解" : "神斷");
    seal.dataset.rank = stars >= 3 ? "dominate" : stars === 2 ? "great" : "godly";
    modal.appendChild(seal);

    const starRow = createHtmlEl("div", "celebration-stars");
    for (let i = 1; i <= 3; i += 1) {
      starRow.appendChild(this._buildStarSvg(i <= stars));
    }
    modal.appendChild(starRow);
    modal.appendChild(createHtmlEl("h3", "celebration-title", title));
    modal.appendChild(createHtmlEl("p", "celebration-subtitle", subtitle));
    if (xpText) {
      modal.appendChild(createHtmlEl("span", "geo-info-tag", xpText));
    }

    const actions = createHtmlEl("div", "geo-layer-group");
    const pBtn = createHtmlEl("button", "geo-layer-btn btn-3d", primaryLabel);
    pBtn.type = "button";
    pBtn.dataset.active = "true";
    pBtn.addEventListener("click", onPrimary);
    actions.appendChild(pBtn);

    const backBtn = createHtmlEl("button", "geo-layer-btn", "返回競技大廳");
    backBtn.type = "button";
    backBtn.addEventListener("click", () => {
      this.mode = "hub";
      this.render();
    });
    actions.appendChild(backBtn);
    modal.appendChild(actions);
    return modal;
  }

  _renderHub() {
    const root = createHtmlEl("div", "challenge-hub");

    // 頂部：今日連勝火焰＋三大每日任務＋寶箱獎勵
    const dailyMount = createHtmlEl("div", "daily-quest-mount");
    this.gamification.renderDailyQuestPanel(dailyMount, {
      onUpdate: () => {}
    });
    root.appendChild(dailyMount);

    const st = this.gamification.getState();
    const defeatedCount = Array.isArray(st.defeatedBosses) ? st.defeatedBosses.length : 0;
    const bestMatch = st.matchBestTimeSec ? `個人最佳 ${st.matchBestTimeSec} 秒` : "尚未刷新紀錄";

    const modes = [
      {
        id: "quest_map",
        title: "山河征途・時空闖關地圖",
        tag: "Duolingo 蛇形路線 × PaGamO 領地征服",
        desc: "55 個國七至國九地理與歷史單元化為互動山水關卡路徑，逐關奪星征服領地並挑戰魔王關。",
        featured: true
      },
      {
        id: "boss_battle",
        title: "會考魔王對決（Boss Battle）",
        tag: `雙倍 XP ・ 已擊敗 ${defeatedCount} / ${BOSS_ROSTER.length} 位關主`,
        desc: "迎戰季風龍王、大航海霸主、近代條約考官與冷戰策士，累積 Combo 倍率施展必殺一擊！",
        featured: true
      },
      {
        id: "match_rush",
        title: "配對消消樂（Match Rush）",
        tag: `限時記憶競速 ・ ${bestMatch}`,
        desc: "從 55 單元核心考點與條約動態出題，限時點擊配對發光消除，衝刺最短通關秒數！",
        featured: true
      },
      {
        id: "speed_combo",
        title: "90秒限時連擊搶答",
        tag: "四色選項卡 × 1-4 鍵盤極速反應",
        desc: "優先抽取未作答與曾答錯題目，連續答對累積倍率，衝刺全站連擊最高紀錄。",
        featured: false
      },
      {
        id: "geo_explorer",
        title: "地理探險定位賽",
        tag: "台灣與世界空間定位任務",
        desc: "根據台灣地形、氣候與產業線索，在互動 SVG 地圖上精準點擊定位目標區域。",
        featured: false
      },
      {
        id: "hist_detective",
        title: "歷史時空斷代偵探",
        tag: "史料推理與年代判定",
        desc: "閱讀歷史文獻殘頁與條約線索，推斷所屬歷史時期與關鍵因果轉折。",
        featured: false
      },
      {
        id: "flashcard_memory",
        title: "知識卡片翻轉記憶",
        tag: "間隔重複記憶訓練",
        desc: "翻轉課綱核心概念卡，依熟練程度標記需再複習或已記熟，扎實建立考前記憶庫。",
        featured: false
      },
      {
        id: "eng_grammar_blitz",
        title: "英語文法極速快答",
        tag: "英語文專場 ・ 時態／子句／詞類四色快選",
        desc: "限時 60 秒挑戰會考英語單題語法陷阱與高頻句型，支援 1-4 快捷鍵與即時文法解析。",
        featured: true
      },
      {
        id: "eng_listening_blitz",
        title: "英語聽力閃電戰",
        tag: "英語聽力專場 ・ Web Speech 原音播報",
        desc: "聆聽會考風格英語句子與問答，選取最適當的回應並檢視逐字稿解析，訓練耳感反應。",
        featured: false
      },
      {
        id: "eng_vocab_combo",
        title: "英語單字連擊挑戰",
        tag: "英語字彙專場 ・ 搭配詞與例句發音",
        desc: "依單元核心字彙與高頻詞組進行連擊測驗，累積 Combo 倍率並同步強化英語字彙雷達。",
        featured: false
      },
      {
        id: "eng_passage_hunter",
        title: "英語題組線索獵人",
        tag: "英語題組專場 ・ 閱讀／克漏字／聽力限時破關",
        desc: "從會考題組庫隨機抽取短文、圖表克漏字與雙人聽力對話，限時解鎖線索累積連擊與 XP！",
        featured: true
      }
    ];

    const navigateTo = (targetHash) => {
      if (typeof this.onNavigate === "function") {
        this.onNavigate(targetHash);
      } else if (typeof window !== "undefined") {
        window.location.hash = targetHash;
      }
    };

    // 英語 LV2–LV4 單字記憶遊戲直達快捷卡片列
    const shortcutBand = createHtmlEl("section", "arena-vocab-shortcuts");
    const shortcutCards = [
      {
        tag: "LV2–LV4 單字魔王殿堂 ・ 語境暴擊雙倍傷害",
        title: "LV2–LV4 單字魔王對決",
        desc: "直達高頻騎士（Lv.2）、素養詞靈（Lv.3）與終極詞宗（Lv.4），交替考驗聽音、克漏字、搭配詞與易混字！",
        primaryLabel: "立即挑戰 Lv.2 高頻騎士",
        primaryHref: "#/english/vocab?mode=boss&level=2",
        levels: [
          { lv: 2, label: "Lv.2 高頻騎士", href: "#/english/vocab?mode=boss&level=2" },
          { lv: 3, label: "Lv.3 素養詞靈", href: "#/english/vocab?mode=boss&level=3" },
          { lv: 4, label: "Lv.4 終極詞宗", href: "#/english/vocab?mode=boss&level=4" }
        ]
      },
      {
        tag: "字根透視鏡 × 詞族關聯卡",
        title: "字塊拼圖解碼（字母魔方）",
        desc: "點擊字母方塊或鍵盤直接敲字解碼單字，開啟字根透視鏡把 LV2–LV4 長單字拆成好記的詞根積木！",
        primaryLabel: "啟動 Lv.2 字塊拼圖解碼",
        primaryHref: "#/english/vocab?mode=scramble&level=2",
        levels: [
          { lv: 2, label: "Lv.2 2000字", href: "#/english/vocab?mode=scramble&level=2" },
          { lv: 3, label: "Lv.3 3000字", href: "#/english/vocab?mode=scramble&level=3" },
          { lv: 4, label: "Lv.4 4000字", href: "#/english/vocab?mode=scramble&level=4" }
        ]
      }
    ];
    for (const sc of shortcutCards) {
      const sCard = createHtmlEl("article", "arena-shortcut-card");
      sCard.appendChild(createHtmlEl("span", "eng-pos-badge", sc.tag));
      sCard.appendChild(createHtmlEl("h4", "challenge-mode-title", sc.title));
      sCard.appendChild(createHtmlEl("p", "challenge-mode-desc", sc.desc));
      const lvGroup = createHtmlEl("div", "geo-layer-group");
      for (const lvItem of sc.levels) {
        const lvBtn = createHtmlEl("button", "geo-layer-btn", lvItem.label);
        lvBtn.type = "button";
        lvBtn.addEventListener("click", () => navigateTo(lvItem.href));
        lvGroup.appendChild(lvBtn);
      }
      sCard.appendChild(lvGroup);
      const goBtn = createHtmlEl("button", "btn btn-turquoise btn-3d", sc.primaryLabel);
      goBtn.type = "button";
      goBtn.addEventListener("click", () => navigateTo(sc.primaryHref));
      sCard.appendChild(goBtn);
      shortcutBand.appendChild(sCard);
    }
    root.appendChild(shortcutBand);

    const grid = createHtmlEl("div", "challenge-mode-grid");
    for (const m of modes) {
      const card = createHtmlEl("article", "challenge-mode-card");
      card.dataset.featured = String(Boolean(m.featured));
      card.appendChild(createHtmlEl("span", "geo-info-tag", m.tag));
      card.appendChild(createHtmlEl("h4", "challenge-mode-title", m.title));
      card.appendChild(createHtmlEl("p", "challenge-mode-desc", m.desc));
      const btn = createHtmlEl("button", "btn btn-primary btn-3d", "進入關卡挑戰");
      btn.type = "button";
      btn.addEventListener("click", () => {
        this.mode = m.id;
        this.render();
      });
      card.appendChild(btn);
      grid.appendChild(card);
    }
    root.appendChild(grid);
    this.container.appendChild(root);
  }

  _buildModeHeader(title, onBack) {
    const bar = createHtmlEl("div", "geo-toolbar");
    bar.appendChild(createHtmlEl("h3", "geo-title", title));
    const backBtn = createHtmlEl("button", "geo-layer-btn", "返回關卡大廳");
    backBtn.type = "button";
    backBtn.addEventListener("click", () => {
      if (typeof onBack === "function") onBack();
      this.mode = "hub";
      this.render();
    });
    bar.appendChild(backBtn);
    return bar;
  }

  /* ---------- 新模式 A：山河征途 / 時空闖關地圖 ---------- */
  _startQuestMap() {
    let activeSubject = "geography";
    let selectedUnitId = null;
    let battleState = null; // 若啟動關卡戰則進入該單元 5 題奪星

    const getUnits = () => {
      const all = this._getAllLessons().filter((l) => l.subject === activeSubject);
      if (all.length > 0) return all;
      return [
        { id: "G7-U1", subject: "geography", grade: 7, title: "位置與地圖判讀", summary: "經緯度、比例尺與時區換算" },
        { id: "G7-U2", subject: "geography", grade: 7, title: "地形與海岸島嶼", summary: "五大地形與台灣海岸特徵" },
        { id: "G7-U4", subject: "geography", grade: 7, title: "氣候與水文", summary: "季風降水與荒溪型河川" }
      ];
    };

    const launchUnitBattle = (unit) => {
      const unitSingles = this._getStandaloneSingleQuestions((q) => q.unitId === unit.id);
      const gradeSingles = this._getStandaloneSingleQuestions(
        (q) => q.subject === unit.subject && Number(q.grade) === Number(unit.grade) && q.unitId !== unit.id
      );
      const subjSingles = this._getStandaloneSingleQuestions(
        (q) => q.subject === unit.subject && Number(q.grade) !== Number(unit.grade)
      );

      const pickedUnit = this.gamification.selectSmartQuestions(unitSingles, { count: 5, priorityMode: "smart" });
      const needed = Math.max(0, 5 - pickedUnit.length);
      const supplement = needed > 0
        ? this.gamification.selectSmartQuestions([...gradeSingles, ...subjSingles], { count: needed, priorityMode: "smart" })
        : [];
      const picked = [...pickedUnit, ...supplement];
      if (picked.length === 0) return;

      battleState = {
        unit,
        questions: picked,
        idx: 0,
        correctCount: 0,
        combo: 0,
        selectedKey: null,
        submitted: false
      };
      draw();
    };

    const draw = () => {
      this._clearTimersAndChildren();
      this.container.innerHTML = "";
      const root = createHtmlEl("div", "challenge-stage-wrap");
      root.appendChild(this._buildModeHeader("山河征途・時空闖關地圖"));

      // 若正在進行單元奪星關卡
      if (battleState) {
        const bs = battleState;
        if (bs.idx >= bs.questions.length) {
          const acc = bs.correctCount / bs.questions.length;
          const stars = acc >= 0.85 ? 3 : acc >= 0.6 ? 2 : acc >= 0.35 ? 1 : 0;
          if (stars > 0) {
            this.gamification.recordStageStars(bs.unit.id, stars);
            this.gamification.grantBonusXP(stars * 35, `征服領地 ${bs.unit.id}`, { completedAny: true });
          }
          root.appendChild(
            this._buildCelebrationCard({
              title: stars > 0 ? `成功攻略「${bs.unit.title}」！` : `領地攻略尚未過關`,
              subtitle: `本關答對 ${bs.correctCount} / ${bs.questions.length} 題，獲得 ${stars} 星領地評價`,
              stars,
              xpText: stars > 0 ? `領地獎勵 +${stars * 35} XP` : "再複習重點卡片後重新進攻！",
              primaryLabel: "返回征途地圖",
              onPrimary: () => {
                battleState = null;
                draw();
              }
            })
          );
          this.container.appendChild(root);
          return;
        }

        const q = bs.questions[bs.idx];
        const hud = createHtmlEl("div", "game-hud");
        hud.appendChild(createHtmlEl("strong", "", `攻略領地：${bs.unit.id} ${bs.unit.title}（第 ${bs.idx + 1}/${bs.questions.length} 題）`));
        const comboBadge = createHtmlEl("span", "game-combo-badge", `連擊 ${bs.combo}`);
        comboBadge.dataset.comboPulse = String(bs.combo >= 2);
        hud.appendChild(comboBadge);
        root.appendChild(hud);

        const stage = createHtmlEl("div", "game-stage");
        stage.appendChild(createHtmlEl("h4", "game-question-stem", q.stem));

        const handlePick = (chosenKey) => {
          if (bs.submitted) return;
          bs.selectedKey = chosenKey;
          bs.submitted = true;
          const isOk = chosenKey === q.answer;
          if (isOk) {
            bs.correctCount += 1;
            bs.combo += 1;
          } else {
            bs.combo = 0;
          }
          this.gamification.awardAnswer({
            isCorrect: isOk,
            subject: q.subject,
            grade: q.grade,
            unitId: q.unitId,
            questionId: q.id,
            userChoice: chosenKey,
            combo: bs.combo,
            radarDimension: this.gamification.inferRadarDimension(q),
            reason: "山河征途關卡戰"
          });
          draw();
        };

        stage.appendChild(
          createFourColorChoiceGrid(q.options || [], {
            selectedKey: bs.selectedKey,
            answerKey: q.answer,
            submitted: bs.submitted,
            onSelect: handlePick
          })
        );
        if (!bs.submitted) {
          this._cleanupKeyFn = attachDigitShortcuts(handlePick);
        } else {
          const fb = createHtmlEl("div", "diagram-info-box");
          fb.appendChild(createHtmlEl("strong", "", bs.selectedKey === q.answer ? "進攻命中！" : `防禦失誤，正解為 (${q.answer})`));
          fb.appendChild(createHtmlEl("p", "", q.explanation || ""));
          const nextBtn = createHtmlEl("button", "geo-layer-btn btn-3d", bs.idx + 1 < bs.questions.length ? "前進下一題" : "結算領地星等");
          nextBtn.type = "button";
          nextBtn.dataset.active = "true";
          nextBtn.addEventListener("click", () => {
            bs.idx += 1;
            bs.selectedKey = null;
            bs.submitted = false;
            draw();
          });
          fb.appendChild(nextBtn);
          stage.appendChild(fb);
        }
        root.appendChild(stage);
        this.container.appendChild(root);
        return;
      }

      // 每日任務與連勝欄
      const dailyMount = createHtmlEl("div", "daily-quest-mount");
      this.gamification.renderDailyQuestPanel(dailyMount, { onUpdate: draw });
      root.appendChild(dailyMount);

      // 切換地理山河 / 歷史長卷 / 英語文法星圖
      const switchBar = createHtmlEl("div", "geo-toolbar");
      const tabs = createHtmlEl("div", "geo-layer-group");
      [
        { id: "geography", label: "地理山河征途" },
        { id: "history", label: "歷史時空長卷" },
        { id: "english", label: "英語文法星圖" }
      ].forEach((tab) => {
        const b = createHtmlEl("button", "geo-layer-btn btn-3d", tab.label);
        b.type = "button";
        b.dataset.active = String(activeSubject === tab.id);
        b.addEventListener("click", () => {
          activeSubject = tab.id;
          selectedUnitId = null;
          draw();
        });
        tabs.appendChild(b);
      });
      switchBar.appendChild(tabs);

      const units = getUnits();
      const st = this.gamification.getState();
      const stageStars = st.stageStars || {};
      const conqueredTotal = units.filter((u) => (Number(stageStars[u.id]) || 0) > 0).length;
      switchBar.appendChild(createHtmlEl("span", "geo-info-tag", `已征服領地：${conqueredTotal} / ${units.length} 關`));
      root.appendChild(switchBar);

      if (!selectedUnitId || !units.some((u) => u.id === selectedUnitId)) {
        const firstUnconquered = units.find((u) => !(Number(stageStars[u.id]) || 0));
        selectedUnitId = (firstUnconquered || units[0]).id;
      }

      // SVG 蛇形關卡地圖（每 6 關插一個會考魔王關）
      const mapWrap = createHtmlEl("div", "quest-path-wrap");
      mapWrap.dataset.subject = activeSubject;

      const rowH = 104;
      const svgW = 760;
      const totalNodes = units.length;
      const svgH = Math.max(360, totalNodes * rowH + 80);

      const coords = units.map((u, idx) => {
        const wave = Math.sin(idx * 0.95) * 195;
        return {
          unit: u,
          idx,
          x: svgW / 2 + wave,
          y: 62 + idx * rowH,
          isBossMilestone: (idx + 1) % 6 === 0 || idx === units.length - 1
        };
      });

      const svg = createSvgEl("svg", {
        class: "quest-path-svg",
        viewBox: `0 0 ${svgW} ${svgH}`,
        role: "img",
        "aria-label": activeSubject === "geography" ? "地理山河闖關路徑圖" : "歷史時空闖關路徑圖"
      });

      // 背景山水層次剪影（純 SVG 裝飾）
      svg.appendChild(
        createSvgEl("path", {
          class: "quest-bg-mountain",
          fill: activeSubject === "geography" ? "#C8E0D4" : "#E6DEC8",
          opacity: "0.55",
          d: `M 0 ${svgH} L 0 ${svgH - 180} Q 180 ${svgH - 290} 360 ${svgH - 160} T 760 ${svgH - 220} L 760 ${svgH} Z`
        })
      );

      // 蛇形連線路徑
      for (let i = 0; i < coords.length - 1; i += 1) {
        const a = coords[i];
        const b = coords[i + 1];
        const midY = (a.y + b.y) / 2;
        const d = `M ${a.x} ${a.y} C ${a.x} ${midY}, ${b.x} ${midY}, ${b.x} ${b.y}`;
        const aStars = Number(stageStars[a.unit.id]) || 0;
        svg.appendChild(
          createSvgEl("path", {
            class: "quest-path-segment",
            fill: "none",
            stroke: aStars > 0 ? "#2D7D5E" : "#9EB4C4",
            "stroke-width": aStars > 0 ? 7 : 5,
            "stroke-dasharray": aStars > 0 ? "none" : "10 6",
            d,
            "data-conquered": String(aStars > 0)
          })
        );
      }

      // 繪製節點
      const activeFrontier = units.find((u) => !(Number(stageStars[u.id]) || 0)) || units[0];
      for (const node of coords) {
        const stars = Number(stageStars[node.unit.id]) || 0;
        let status = "available";
        if (stars > 0) status = "conquered";
        else if (node.unit.id === activeFrontier.id) status = "active";
        else if (node.isBossMilestone) status = "boss";

        const g = createSvgEl("g", {
          class: "quest-node",
          transform: `translate(${node.x}, ${node.y})`,
          tabindex: "0",
          role: "button",
          "aria-label": `${node.unit.id} ${node.unit.title}，目前 ${stars} 星`,
          "data-status": status,
          "data-selected": String(node.unit.id === selectedUnitId)
        });

        g.appendChild(createSvgEl("circle", { cx: 0, cy: 0, r: 28, class: "quest-node-ring" }));

        const numTxt = createSvgEl("text", { x: 0, y: 5, "text-anchor": "middle", class: "quest-node-code" });
        numTxt.textContent = node.isBossMilestone ? "王" : String(node.idx + 1);
        g.appendChild(numTxt);

        // 節點標籤（放在左側或右側避免重疊）
        const labelOnRight = node.x <= svgW / 2;
        const lbl = createSvgEl("text", {
          x: labelOnRight ? 38 : -38,
          y: -2,
          "text-anchor": labelOnRight ? "start" : "end",
          class: "quest-node-label"
        });
        lbl.textContent = `${node.unit.id} ${node.unit.title.slice(0, 10)}`;
        g.appendChild(lbl);

        const starTxt = createSvgEl("text", {
          x: labelOnRight ? 38 : -38,
          y: 18,
          "text-anchor": labelOnRight ? "start" : "end",
          class: "quest-node-label"
        });
        starTxt.textContent = stars > 0 ? `已奪 ${stars} 星` : status === "active" ? "推薦進攻" : node.isBossMilestone ? "關卡魔王駐守" : "點擊挑戰";
        g.appendChild(starTxt);

        g.addEventListener("click", () => {
          selectedUnitId = node.unit.id;
          draw();
        });
        g.addEventListener("keydown", (e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            selectedUnitId = node.unit.id;
            draw();
          }
        });
        svg.appendChild(g);
      }

      mapWrap.appendChild(svg);

      // 右側 / 下方關卡詳細進攻面板
      const activeUnit = units.find((u) => u.id === selectedUnitId) || units[0];
      const activeStars = Number(stageStars[activeUnit.id]) || 0;
      const drawer = createHtmlEl("aside", "quest-stage-drawer");
      drawer.appendChild(createHtmlEl("span", "geo-info-tag", `國${activeUnit.grade === 7 ? "七" : activeUnit.grade === 8 ? "八" : "九"} ・ ${activeUnit.id}`));
      drawer.appendChild(createHtmlEl("h4", "geo-title", activeUnit.title));

      const starRow = createHtmlEl("div", "celebration-stars");
      for (let i = 1; i <= 3; i += 1) {
        starRow.appendChild(this._buildStarSvg(i <= activeStars));
      }
      drawer.appendChild(starRow);
      drawer.appendChild(createHtmlEl("p", "geo-info-summary", activeUnit.summary || "完成本單元 5 題領地挑戰即可奪星征服！"));

      const actionCol = createHtmlEl("div", "geo-layer-group");
      const attackBtn = createHtmlEl("button", "btn btn-primary btn-3d", activeStars > 0 ? "重戰本關刷滿三星" : "發起領地進攻（5題）");
      attackBtn.type = "button";
      attackBtn.addEventListener("click", () => launchUnitBattle(activeUnit));
      actionCol.appendChild(attackBtn);

      if (typeof this.onNavigate === "function") {
        const learnBtn = createHtmlEl("button", "geo-layer-btn", "先閱讀重點高亮教材");
        learnBtn.type = "button";
        learnBtn.addEventListener("click", () => {
          this.onNavigate(`#/learn/${activeUnit.subject}/${encodeURIComponent(activeUnit.id)}`);
        });
        actionCol.appendChild(learnBtn);
      }
      drawer.appendChild(actionCol);
      mapWrap.appendChild(drawer);

      root.appendChild(mapWrap);
      this.container.appendChild(root);
    };

    draw();
  }

  /* ---------- 新模式 B：會考魔王對決（Boss Battle） ---------- */
  _createBossEmblemSvg(emblem) {
    const svg = createSvgEl("svg", {
      class: "boss-emblem-svg",
      viewBox: "0 0 120 120",
      width: 120,
      height: 120,
      "aria-hidden": "true"
    });
    svg.appendChild(createSvgEl("circle", { cx: 60, cy: 60, r: 54, fill: "#1E3A5F", stroke: "#DBA242", "stroke-width": 3, class: "boss-halo-ring" }));
    svg.appendChild(createSvgEl("circle", { cx: 60, cy: 60, r: 44, fill: "#3A1C22", stroke: "#FDEAA8", "stroke-width": 1.5, class: "boss-core-disc" }));
    if (emblem === "dragon") {
      svg.appendChild(createSvgEl("path", { fill: "#DBA242", class: "boss-glyph", d: "M 32 75 Q 40 42 60 36 Q 82 42 88 75 L 72 68 L 60 84 L 48 68 Z" }));
      svg.appendChild(createSvgEl("circle", { cx: 50, cy: 56, r: 4, fill: "#B83B3B", class: "boss-eye" }));
      svg.appendChild(createSvgEl("circle", { cx: 70, cy: 56, r: 4, fill: "#B83B3B", class: "boss-eye" }));
    } else if (emblem === "ship") {
      svg.appendChild(createSvgEl("path", { fill: "#DBA242", stroke: "#FDEAA8", "stroke-width": 2, class: "boss-glyph", d: "M 60 24 L 60 72 M 60 28 L 86 58 L 60 58 Z M 30 74 L 90 74 L 78 90 L 42 90 Z" }));
    } else if (emblem === "seal") {
      svg.appendChild(createSvgEl("rect", { x: 36, y: 36, width: 48, height: 48, rx: 6, fill: "#B83B3B", stroke: "#FDEAA8", "stroke-width": 2, class: "boss-glyph" }));
      svg.appendChild(createSvgEl("path", { stroke: "#FCFBF8", "stroke-width": 3.5, fill: "none", class: "boss-eye", d: "M 46 50 L 74 50 M 60 44 L 60 76 M 46 66 L 74 66" }));
    } else {
      svg.appendChild(createSvgEl("circle", { cx: 60, cy: 60, r: 24, fill: "#2F4F6F", stroke: "#FDEAA8", "stroke-width": 2.5, class: "boss-glyph" }));
      svg.appendChild(createSvgEl("path", { stroke: "#DBA242", "stroke-width": 2.5, fill: "none", class: "boss-eye", d: "M 36 60 L 84 60 M 60 36 L 60 84" }));
    }
    return svg;
  }

  _startBossBattle() {
    let selectedBoss = null;
    let bossHp = 100;
    let playerHearts = 3;
    let combo = 0;
    let maxCombo = 0;
    let qPool = [];
    let qIdx = 0;
    let selectedKey = null;
    let submitted = false;
    let lastHitSeal = "";
    let lastDamage = 0;

    const startFight = (boss) => {
      selectedBoss = boss;
      bossHp = boss.hp;
      playerHearts = 3;
      combo = 0;
      maxCombo = 0;
      qIdx = 0;
      selectedKey = null;
      submitted = false;
      lastHitSeal = "";
      lastDamage = 0;

      const all = this._getStandaloneSingleQuestions((q) => {
        if (boss.subject !== "all" && q.subject !== boss.subject) return false;
        const unitMatch = boss.unitPrefixes.some((p) => String(q.unitId || "").startsWith(p));
        const gradeMatch = boss.grades.includes(Number(q.grade));
        return unitMatch || gradeMatch;
      });
      const fallbackAll = this._getStandaloneSingleQuestions();
      qPool = this.gamification.selectSmartQuestions(all.length > 0 ? all : fallbackAll, {
        count: 14,
        priorityMode: "smart"
      });
      draw();
    };

    const draw = () => {
      this._clearTimersAndChildren();
      this.container.innerHTML = "";
      const root = createHtmlEl("div", "challenge-stage-wrap");
      root.appendChild(this._buildModeHeader("會考魔王對決（Boss Battle）"));

      // 關主挑選畫面
      if (!selectedBoss) {
        const st = this.gamification.getState();
        const defeated = new Set(st.defeatedBosses || []);
        const grid = createHtmlEl("div", "challenge-mode-grid");
        for (const boss of BOSS_ROSTER) {
          const isDefeated = defeated.has(boss.id);
          const card = createHtmlEl("article", "boss-select-card challenge-mode-card");
          card.dataset.featured = "true";
          card.dataset.defeated = String(isDefeated);
          card.appendChild(this._createBossEmblemSvg(boss.emblem));
          card.appendChild(createHtmlEl("span", "geo-info-tag", isDefeated ? "已制霸關主" : boss.title));
          card.appendChild(createHtmlEl("h4", "challenge-mode-title", boss.name));
          card.appendChild(createHtmlEl("p", "challenge-mode-desc", `${boss.domainLabel} — ${boss.taunt}`));
          const btn = createHtmlEl("button", "btn btn-primary btn-3d", isDefeated ? "再次討伐關主" : "迎戰此魔王（雙倍 XP）");
          btn.type = "button";
          btn.addEventListener("click", () => startFight(boss));
          card.appendChild(btn);
          grid.appendChild(card);
        }
        root.appendChild(grid);
        this.container.appendChild(root);
        return;
      }

      // 結算畫面（勝利或敗北）
      if (bossHp <= 0 || playerHearts <= 0 || qIdx >= qPool.length) {
        const won = bossHp <= 0 || (playerHearts > 0 && qIdx >= qPool.length && bossHp <= 40);
        const stars = !won ? 0 : playerHearts === 3 ? 3 : playerHearts === 2 ? 2 : 1;
        if (won) {
          this.gamification.recordBossVictory(selectedBoss.id);
          this.gamification.grantBonusXP(160, `擊敗魔王：${selectedBoss.name}`, {
            combo: maxCombo,
            completedAny: true
          });
        }
        root.appendChild(
          this._buildCelebrationCard({
            title: won ? `擊敗「${selectedBoss.name}」大獲全勝！` : `護心玉耗盡，遭「${selectedBoss.name}」擊退`,
            subtitle: won
              ? `${selectedBoss.defeatQuote}（最高連擊 ${maxCombo}，剩餘護心玉 ${playerHearts}/3）`
              : "建議先複習錯題本或單元重點後捲土重來！",
            stars,
            xpText: won ? "雙倍魔王懸賞 +160 XP！" : "繼續累積實力再戰！",
            primaryLabel: "挑戰其他魔王",
            onPrimary: () => {
              selectedBoss = null;
              draw();
            }
          })
        );
        this.container.appendChild(root);
        return;
      }

      const q = qPool[qIdx];
      const arena = createHtmlEl("div", "boss-arena");

      // 雙方血條與印章狀態列（左欄 140px 魔王徽記，右欄 1fr 血條與護心玉）
      const statusCard = createHtmlEl("section", "boss-card");
      statusCard.appendChild(this._createBossEmblemSvg(selectedBoss.emblem));

      const bossRight = createHtmlEl("div", "boss-right-col");
      const bossMeta = createHtmlEl("div", "boss-meta");
      bossMeta.appendChild(createHtmlEl("span", "geo-info-tag", selectedBoss.title));
      bossMeta.appendChild(createHtmlEl("h4", "", `${selectedBoss.name}（HP ${Math.max(0, bossHp)} / 100）`));
      const hpProg = createHtmlEl("progress", "boss-hp-bar");
      hpProg.max = 100;
      hpProg.value = Math.max(0, bossHp);
      bossMeta.appendChild(hpProg);
      bossMeta.appendChild(createHtmlEl("p", "", selectedBoss.taunt));
      bossRight.appendChild(bossMeta);

      if (lastHitSeal) {
        const sealEl = createHtmlEl("div", "seal-stamp", lastHitSeal);
        sealEl.dataset.rank = combo >= 4 ? "dominate" : combo >= 2 ? "great" : "godly";
        bossRight.appendChild(sealEl);
      }

      // 玩家護心玉與連擊倍率
      const playerHud = createHtmlEl("div", "game-hud");
      const heartsBar = createHtmlEl("div", "player-hearts-bar");
      heartsBar.appendChild(createHtmlEl("span", "", "護心玉："));
      for (let h = 1; h <= 3; h += 1) {
        const jade = createSvgEl("svg", {
          class: "heart-jade",
          viewBox: "0 0 24 24",
          width: 22,
          height: 22,
          "data-lost": String(h > playerHearts),
          "aria-hidden": "true"
        });
        jade.appendChild(createSvgEl("polygon", { points: "12,2 21,9 17,21 7,21 3,9", fill: "currentColor", class: "jade-fill" }));
        heartsBar.appendChild(jade);
      }
      playerHud.appendChild(heartsBar);

      const multLabel = combo >= 4 ? "x3.0 必殺" : combo >= 2 ? "x2.0 強擊" : combo >= 1 ? "x1.5" : "x1.0";
      const multSeal = createHtmlEl("span", "combo-multiplier-seal game-combo-badge", `連擊 ${combo}（${multLabel}）`);
      multSeal.dataset.comboPulse = String(combo >= 2);
      playerHud.appendChild(multSeal);
      bossRight.appendChild(playerHud);

      statusCard.appendChild(bossRight);
      arena.appendChild(statusCard);

      // 題目作答區（四色選項卡＋1-4快捷鍵）
      const qStage = createHtmlEl("div", "game-stage");
      qStage.appendChild(createHtmlEl("span", "geo-info-tag", `${q.unitId} ${q.unitName || ""}`));
      qStage.appendChild(createHtmlEl("h4", "game-question-stem", q.stem));

      const handleAnswer = (chosenKey) => {
        if (submitted) return;
        selectedKey = chosenKey;
        submitted = true;
        const isOk = chosenKey === q.answer;
        if (isOk) {
          combo += 1;
          maxCombo = Math.max(maxCombo, combo);
          const mult = combo >= 4 ? 3 : combo >= 2 ? 2 : combo >= 1 ? 1.5 : 1;
          lastDamage = Math.round(18 * mult);
          bossHp = Math.max(0, bossHp - lastDamage);
          lastHitSeal = combo >= 4 ? "制霸" : combo >= 2 ? "妙解" : "神斷";
        } else {
          combo = 0;
          playerHearts = Math.max(0, playerHearts - 1);
          lastDamage = 0;
          lastHitSeal = "";
        }
        this.gamification.awardAnswer({
          isCorrect: isOk,
          subject: q.subject,
          grade: q.grade,
          unitId: q.unitId,
          questionId: q.id,
          userChoice: chosenKey,
          combo,
          radarDimension: this.gamification.inferRadarDimension(q),
          reason: "魔王對決作答"
        });
        draw();
      };

      qStage.appendChild(
        createFourColorChoiceGrid(q.options || [], {
          selectedKey,
          answerKey: q.answer,
          submitted,
          onSelect: handleAnswer
        })
      );
      if (!submitted) {
        this._cleanupKeyFn = attachDigitShortcuts(handleAnswer);
      } else {
        const isOk = selectedKey === q.answer;
        const fb = createHtmlEl("div", "diagram-info-box");
        fb.appendChild(
          createHtmlEl(
            "strong",
            "",
            isOk
              ? `發動「${lastHitSeal}」攻擊，對魔王造成 ${lastDamage} 點傷害！`
              : `遭受魔王反擊損失 1 顆護心玉！正確答案為 (${q.answer})。`
          )
        );
        fb.appendChild(createHtmlEl("p", "", q.explanation || ""));
        const nextBtn = createHtmlEl("button", "geo-layer-btn btn-3d", bossHp <= 0 || playerHearts <= 0 ? "查看對決結算" : "繼續下一回合");
        nextBtn.type = "button";
        nextBtn.dataset.active = "true";
        nextBtn.addEventListener("click", () => {
          qIdx += 1;
          selectedKey = null;
          submitted = false;
          draw();
        });
        fb.appendChild(nextBtn);
        qStage.appendChild(fb);
      }

      arena.appendChild(qStage);
      root.appendChild(arena);
      this.container.appendChild(root);
    };

    draw();
  }

  /* ---------- 新模式 C：配對消消樂（Match Rush） ---------- */
  _startMatchRush() {
    let subjFilter = "all";
    let phase = "setup"; // "setup" | "playing" | "done"
    let tiles = [];
    let selectedTileId = null;
    let matchedPairCount = 0;
    let totalPairs = 6;
    let elapsedDeci = 0; // 0.1 秒單位
    let penaltySec = 0;
    let combo = 0;
    let wrongTileIds = new Set();

    const shuffle = (arr) => {
      const copy = [...arr];
      for (let i = copy.length - 1; i > 0; i -= 1) {
        const j = Math.floor(Math.random() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
      }
      return copy;
    };

    const buildPairs = () => {
      const lessons = this._getAllLessons().filter((l) => subjFilter === "all" || l.subject === subjFilter);
      const rawPairs = [];
      const seenFronts = new Set();
      for (const ls of shuffle(lessons)) {
        if (!Array.isArray(ls.flashcards)) continue;
        for (const fc of ls.flashcards) {
          const term = String(fc.front || "").trim();
          const descRaw = String(fc.back || "").trim();
          if (!term || !descRaw || seenFronts.has(term)) continue;
          seenFronts.add(term);
          const shortDesc = descRaw.length > 42 ? `${descRaw.slice(0, 42)}...` : descRaw;
          rawPairs.push({
            pairId: `${ls.id}-${fc.id || rawPairs.length}`,
            term,
            desc: shortDesc,
            tag: ls.subject === "english" ? "英語" : ls.subject === "history" ? "歷史" : "地理"
          });
        }
      }
      const picked = rawPairs.slice(0, 6);
      if (picked.length < 4) {
        return [
          { pairId: "m1", term: "北回歸線（23.5°N）", desc: "橫越嘉義水上與花蓮瑞穗、豐濱", tag: "地理" },
          { pairId: "m2", term: "贌社制度", desc: "荷蘭時期發包原住民部落鹿皮貿易權", tag: "歷史" },
          { pairId: "m3", term: "地中海型氣候", desc: "夏乾冬雨，冬季受西風帶來降水", tag: "地理" },
          { pairId: "m4", term: "1895《馬關條約》", desc: "甲午戰敗割讓台灣澎湖予日本並允許設廠", tag: "歷史" },
          { pairId: "m5", term: "秦嶺－淮河界線", desc: "1月均溫0°C與年雨量約750mm南稻北麥界線", tag: "地理" },
          { pairId: "m6", term: "台灣議會設置請願運動", desc: "1920年代林獻堂蔣渭水發起非武裝自治運動", tag: "歷史" }
        ];
      }
      return picked;
    };

    const startGame = () => {
      const pairs = buildPairs();
      totalPairs = pairs.length;
      const list = [];
      pairs.forEach((p) => {
        list.push({ uid: `${p.pairId}-term`, pairId: p.pairId, side: "概念", text: p.term, tag: p.tag, matched: false });
        list.push({ uid: `${p.pairId}-desc`, pairId: p.pairId, side: "特徵", text: p.desc, tag: p.tag, matched: false });
      });
      tiles = shuffle(list);
      selectedTileId = null;
      matchedPairCount = 0;
      elapsedDeci = 0;
      penaltySec = 0;
      combo = 0;
      wrongTileIds.clear();
      phase = "playing";
      draw();

      this._timerId = setInterval(() => {
        elapsedDeci += 1;
        const timerPill = this.container.querySelector(".match-timer-pill");
        if (timerPill) {
          const totalSec = (elapsedDeci / 10 + penaltySec).toFixed(1);
          timerPill.textContent = `計時 ${totalSec} 秒（罰時 +${penaltySec.toFixed(1)} 秒）`;
        }
      }, 100);
    };

    const draw = () => {
      if (phase !== "playing") {
        this._clearTimersAndChildren();
      }
      this.container.innerHTML = "";
      const root = createHtmlEl("div", "challenge-stage-wrap");
      root.appendChild(this._buildModeHeader("配對消消樂（Match Rush）"));

      if (phase === "setup") {
        const best = this.gamification.getState().matchBestTimeSec;
        const card = createHtmlEl("div", "game-stage");
        card.appendChild(createHtmlEl("h4", "", "選擇配對題庫範圍（點擊兩張對應概念與特徵極速消除）"));
        card.appendChild(
          createHtmlEl(
            "p",
            "geo-info-detail",
            best ? `個人最佳通關紀錄：${best} 秒` : "尚未寫下紀錄，完成 6 組配對即可寫入個人最佳秒數！"
          )
        );
        const row = createHtmlEl("div", "geo-layer-group");
        [
          { id: "all", label: "跨科全選（史地英）" },
          { id: "geography", label: "地理核心考點" },
          { id: "history", label: "歷史條約與脈絡" },
          { id: "english", label: "英語文法記憶卡" }
        ].forEach((s) => {
          const b = createHtmlEl("button", "geo-layer-btn", s.label);
          b.type = "button";
          b.dataset.active = String(subjFilter === s.id);
          b.addEventListener("click", () => {
            subjFilter = s.id;
            draw();
          });
          row.appendChild(b);
        });
        card.appendChild(row);
        const startBtn = createHtmlEl("button", "btn btn-primary btn-3d", "開始計時配對消消樂");
        startBtn.type = "button";
        startBtn.addEventListener("click", startGame);
        card.appendChild(startBtn);
        root.appendChild(card);
        this.container.appendChild(root);
        return;
      }

      if (phase === "done") {
        const finalSec = Number((elapsedDeci / 10 + penaltySec).toFixed(1));
        const isRecord = this.gamification.recordMatchBestTime(finalSec);
        const stars = finalSec <= 25 ? 3 : finalSec <= 45 ? 2 : 1;
        this.gamification.grantBonusXP(80, "完成配對消消樂", { completedAny: true });

        root.appendChild(
          this._buildCelebrationCard({
            title: isRecord ? `刷新個人最佳紀錄：${finalSec} 秒！` : `配對全清完成：${finalSec} 秒`,
            subtitle: `成功消除 ${totalPairs} 組核心考點（含錯誤罰時 +${penaltySec.toFixed(1)} 秒）`,
            stars,
            xpText: "獲得 +80 XP 記憶獎勵！",
            primaryLabel: "再玩一局挑戰更快秒數",
            onPrimary: startGame
          })
        );
        this.container.appendChild(root);
        return;
      }

      // 遊玩進行中
      const hud = createHtmlEl("div", "game-hud");
      const totalSecStr = (elapsedDeci / 10 + penaltySec).toFixed(1);
      hud.appendChild(createHtmlEl("span", "match-timer-pill", `計時 ${totalSecStr} 秒（罰時 +${penaltySec.toFixed(1)} 秒）`));
      hud.appendChild(createHtmlEl("span", "", `已消除：${matchedPairCount} / ${totalPairs} 組`));
      const comboBadge = createHtmlEl("span", "game-combo-badge", `連消 ${combo}`);
      comboBadge.dataset.comboPulse = String(combo >= 2);
      hud.appendChild(comboBadge);
      root.appendChild(hud);

      const grid = createHtmlEl("div", "match-grid");
      for (const tile of tiles) {
        let state = "idle";
        if (tile.matched) state = "matched";
        else if (wrongTileIds.has(tile.uid)) state = "wrong";
        else if (selectedTileId === tile.uid) state = "selected";

        const btn = createHtmlEl("button", "match-tile btn-3d");
        btn.type = "button";
        btn.dataset.state = state;
        btn.disabled = tile.matched;
        btn.appendChild(createHtmlEl("span", "match-tile-tag", `${tile.tag}・${tile.side}`));
        btn.appendChild(createHtmlEl("span", "match-tile-text", tile.text));

        btn.addEventListener("click", () => {
          if (tile.matched) return;
          wrongTileIds.clear();
          if (!selectedTileId) {
            selectedTileId = tile.uid;
            draw();
            return;
          }
          if (selectedTileId === tile.uid) {
            selectedTileId = null;
            draw();
            return;
          }
          const firstTile = tiles.find((t) => t.uid === selectedTileId);
          selectedTileId = null;
          if (firstTile && firstTile.pairId === tile.pairId && firstTile.side !== tile.side) {
            firstTile.matched = true;
            tile.matched = true;
            matchedPairCount += 1;
            combo += 1;
            if (matchedPairCount >= totalPairs) {
              this._clearTimersAndChildren();
              phase = "done";
            }
          } else {
            combo = 0;
            penaltySec += 1.5;
            if (firstTile) wrongTileIds.add(firstTile.uid);
            wrongTileIds.add(tile.uid);
          }
          draw();
        });
        grid.appendChild(btn);
      }
      root.appendChild(grid);
      this.container.appendChild(root);
    };

    draw();
  }

  /* ---------- 模式四：地理探險定位賽 ---------- */
  _startGeoExplorer() {
    const tasks = [...BUILTIN_GEO_EXPLORER_MISSION.tasks];
    let idx = 0;
    let hearts = 3;
    let score = 0;
    let combo = 0;
    let feedbackMsg = "請閱讀線索後，點擊右側地圖上最符合之位置圓點。";
    let isLocked = false;
    let finished = false;

    const draw = () => {
      this._clearTimersAndChildren();
      this.container.innerHTML = "";
      const root = createHtmlEl("div", "challenge-stage-wrap");
      root.appendChild(this._buildModeHeader("地理探險定位賽"));

      if (finished || hearts <= 0 || idx >= tasks.length) {
        const passed = hearts > 0;
        const stars = !passed ? 0 : hearts === 3 ? 3 : hearts === 2 ? 2 : 1;
        const bonusXp = stars * 50;
        if (stars > 0) {
          this.gamification.grantBonusXP(bonusXp, "完成地理探險定位賽", { geoStars: stars, completedAny: true });
        }
        root.appendChild(
          this._buildCelebrationCard({
            title: passed ? `探險任務完成！獲得 ${stars} 星評價` : "體力耗盡，探險暫停",
            subtitle: `答對關卡：${score} / ${tasks.length} ｜ 剩餘體力：${hearts} / 3`,
            stars,
            xpText: stars > 0 ? `獲得探險獎勵 +${bonusXp} XP` : "再試一次奪取三星！",
            primaryLabel: "再次挑戰地理探險",
            onPrimary: () => this._startGeoExplorer()
          })
        );
        this.container.appendChild(root);
        return;
      }

      const task = tasks[idx];
      const hud = createHtmlEl("div", "game-hud");
      hud.appendChild(createHtmlEl("span", "", `第 ${idx + 1} / ${tasks.length} 關`));
      hud.appendChild(createHtmlEl("span", "game-hearts", `護心玉：${hearts} / 3`));
      const comboBadge = createHtmlEl("span", "game-combo-badge", `連擊 ${combo}`);
      comboBadge.dataset.comboPulse = String(combo >= 2);
      hud.appendChild(comboBadge);
      root.appendChild(hud);

      const promptBox = createHtmlEl("div", "diagram-info-box");
      promptBox.appendChild(createHtmlEl("h4", "game-question-stem", task.prompt));
      promptBox.appendChild(createHtmlEl("p", "geo-info-detail", feedbackMsg));
      root.appendChild(promptBox);

      const mapHost = createHtmlEl("div", "geo-explorer-host");
      root.appendChild(mapHost);

      const explorer = new GeoMapExplorer(mapHost, {
        data: {
          title: "台灣地理定位挑戰地圖",
          mapScope: BUILTIN_GEO_EXPLORER_MISSION.mapScope,
          regions: BUILTIN_GEO_EXPLORER_MISSION.regions
        }
      });
      explorer.setTargetMode(task.targetId, (selectedId) => {
        if (isLocked) return;
        if (selectedId === task.targetId) {
          isLocked = true;
          explorer.setItemState(selectedId, "correct");
          score += 1;
          combo += 1;
          this.gamification.awardAnswer({
            isCorrect: true,
            subject: "geography",
            grade: 7,
            unitId: "G7-U2",
            combo,
            radarDimension: "tw_geo",
            reason: "地理探險定位命中"
          });
          feedbackMsg = `定位正確！${task.explanation}`;
          const nextRow = createHtmlEl("div", "game-next-row");
          const nextBtn = createHtmlEl("button", "geo-layer-btn btn-3d", idx + 1 < tasks.length ? "前往下一站" : "檢視探險結算");
          nextBtn.type = "button";
          nextBtn.dataset.active = "true";
          nextBtn.addEventListener("click", () => {
            idx += 1;
            isLocked = false;
            feedbackMsg = "請閱讀線索後，點擊地圖上最符合之位置圓點。";
            draw();
          });
          nextRow.appendChild(nextBtn);
          promptBox.appendChild(nextRow);
          promptBox.querySelector(".geo-info-detail").textContent = feedbackMsg;
        } else {
          hearts -= 1;
          combo = 0;
          explorer.setItemState(selectedId, "wrong");
          feedbackMsg = `位置不符！提示：${task.hint}`;
          promptBox.querySelector(".geo-info-detail").textContent = feedbackMsg;
          hud.querySelector(".game-hearts").textContent = `護心玉：${hearts} / 3`;
          if (hearts <= 0) {
            finished = true;
            draw();
          }
        }
      });
      explorer.render();
      this._childWidgets.push(explorer);
      this.container.appendChild(root);
    };

    draw();
  }

  /* ---------- 模式五：歷史時空斷代偵探（升級四色選項卡） ---------- */
  _startHistDetective() {
    const cases = [...BUILTIN_HIST_DETECTIVE_CASES];
    let idx = 0;
    let correctCount = 0;
    let combo = 0;
    let selectedKey = null;
    let submitted = false;
    let showHint = false;

    const draw = () => {
      this._clearTimersAndChildren();
      this.container.innerHTML = "";
      const root = createHtmlEl("div", "challenge-stage-wrap");
      root.appendChild(this._buildModeHeader("歷史時空斷代偵探"));

      if (idx >= cases.length) {
        const stars = correctCount >= cases.length ? 3 : correctCount >= 3 ? 2 : correctCount >= 1 ? 1 : 0;
        const bonusXp = stars * 50;
        if (stars > 0) {
          this.gamification.grantBonusXP(bonusXp, "完成歷史時空斷代偵探", { histStars: stars, completedAny: true });
        }
        root.appendChild(
          this._buildCelebrationCard({
            title: `斷代偵探結案！獲得 ${stars} 星評價`,
            subtitle: `成功破案：${correctCount} / ${cases.length} 件史料`,
            stars,
            xpText: stars > 0 ? `獲得破案獎勵 +${bonusXp} XP` : "再挑戰一次！",
            primaryLabel: "重新挑戰偵探案件",
            onPrimary: () => this._startHistDetective()
          })
        );
        this.container.appendChild(root);
        return;
      }

      const item = cases[idx];
      const hud = createHtmlEl("div", "game-hud");
      hud.appendChild(createHtmlEl("span", "", `案件進度：${idx + 1} / ${cases.length}`));
      hud.appendChild(createHtmlEl("span", "", `已破案：${correctCount}`));
      const comboBadge = createHtmlEl("span", "game-combo-badge", `推理連擊 ${combo}`);
      comboBadge.dataset.comboPulse = String(combo >= 2);
      hud.appendChild(comboBadge);
      root.appendChild(hud);

      const stage = createHtmlEl("div", "game-stage");
      const srcBox = createHtmlEl("div", "source-card");
      srcBox.appendChild(createHtmlEl("h4", "geo-title", item.clueTitle));
      srcBox.appendChild(createHtmlEl("blockquote", "source-body", item.excerpt));
      if (showHint) {
        srcBox.appendChild(createHtmlEl("p", "geo-exam-tip", `線索提示：${item.hint}`));
      } else {
        const hintBtn = createHtmlEl("button", "geo-layer-btn", "檢視時代線索提示");
        hintBtn.type = "button";
        hintBtn.addEventListener("click", () => {
          showHint = true;
          draw();
        });
        srcBox.appendChild(hintBtn);
      }
      stage.appendChild(srcBox);

      stage.appendChild(createHtmlEl("h5", "game-question-stem", item.question));
      const handlePick = (chosenKey) => {
        if (submitted) return;
        selectedKey = chosenKey;
        submitted = true;
        const isOk = chosenKey === item.answer;
        if (isOk) {
          correctCount += 1;
          combo += 1;
        } else {
          combo = 0;
        }
        this.gamification.awardAnswer({
          isCorrect: isOk,
          subject: "history",
          grade: idx < 3 ? 7 : 9,
          unitId: idx === 0 ? "H-7A-02" : idx === 1 ? "H-7B-01" : idx === 2 ? "H-7B-03" : "H-9B-01",
          combo,
          radarDimension: idx === 3 ? "world_hist" : "tw_hist",
          reason: "歷史斷代偵探作答"
        });
        draw();
      };

      stage.appendChild(
        createFourColorChoiceGrid(item.options || [], {
          selectedKey,
          answerKey: item.answer,
          submitted,
          onSelect: handlePick
        })
      );

      if (!submitted) {
        this._cleanupKeyFn = attachDigitShortcuts(handlePick);
      } else {
        const isOk = selectedKey === item.answer;
        const fb = createHtmlEl("div", "diagram-info-box");
        fb.appendChild(createHtmlEl("strong", "", isOk ? "斷代正確！" : `判斷有誤，正確選項為 (${item.answer})。`));
        fb.appendChild(createHtmlEl("p", "", item.explanation));
        const nextBtn = createHtmlEl("button", "geo-layer-btn btn-3d", idx + 1 < cases.length ? "偵辦下一件史料" : "檢視結案報告");
        nextBtn.type = "button";
        nextBtn.dataset.active = "true";
        nextBtn.addEventListener("click", () => {
          idx += 1;
          selectedKey = null;
          submitted = false;
          showHint = false;
          draw();
        });
        fb.appendChild(nextBtn);
        stage.appendChild(fb);
      }

      root.appendChild(stage);
      this.container.appendChild(root);
    };

    draw();
  }

  /* ---------- 模式六：限時連擊搶答（升級四色選項卡＋1-4快捷鍵） ---------- */
  _startSpeedCombo() {
    let subjectFilter = "all";
    let gradeFilter = "all";
    let phase = "setup";
    let pool = [];
    let qIdx = 0;
    let timeLeft = 90;
    let combo = 0;
    let maxCombo = 0;
    let correctCount = 0;
    let totalAnswered = 0;
    let earnedSessionXp = 0;
    let lastFeedback = null;
    const sessionSeenIds = new Set();

    const getEligiblePool = () => {
      const all = this._getStandaloneSingleQuestions((q) => {
        if (subjectFilter !== "all" && q.subject !== subjectFilter) return false;
        if (gradeFilter !== "all" && Number(q.grade) !== Number(gradeFilter)) return false;
        return true;
      });
      return all.length > 0 ? all : this._getStandaloneSingleQuestions();
    };

    const startRound = () => {
      const eligible = getEligiblePool();
      pool = this.gamification.selectSmartQuestions(eligible, {
        count: eligible.length,
        priorityMode: "smart",
        recentIds: sessionSeenIds
      });
      qIdx = 0;
      timeLeft = 90;
      combo = 0;
      maxCombo = 0;
      correctCount = 0;
      totalAnswered = 0;
      earnedSessionXp = 0;
      lastFeedback = null;
      phase = "running";
      draw();

      this._timerId = setInterval(() => {
        timeLeft -= 1;
        const timerEl = this.container.querySelector(".game-timer-text");
        const barEl = this.container.querySelector(".game-timer-bar");
        if (timerEl) timerEl.textContent = `剩餘 ${timeLeft} 秒`;
        if (barEl) barEl.value = timeLeft;
        if (timeLeft <= 0) {
          this._clearTimersAndChildren();
          phase = "result";
          draw();
        }
      }, 1000);
    };

    const draw = () => {
      if (phase !== "running") {
        this._clearTimersAndChildren();
      } else if (typeof this._cleanupKeyFn === "function") {
        this._cleanupKeyFn();
        this._cleanupKeyFn = null;
      }
      this.container.innerHTML = "";
      const root = createHtmlEl("div", "challenge-stage-wrap");
      root.appendChild(this._buildModeHeader("限時連擊搶答賽"));

      if (phase === "setup") {
        const eligible = getEligiblePool();
        const cov = this.gamification.getPoolCoverageStats(eligible);
        const card = createHtmlEl("div", "game-stage");
        card.appendChild(createHtmlEl("h4", "", "選擇搶答科目與年級範圍（限時 90 秒・四色選項卡＋1-4快捷鍵）"));

        const covBox = createHtmlEl("div", "diagram-info-box");
        covBox.appendChild(
          createHtmlEl(
            "p",
            "",
            `範圍題庫總量：${cov.total} 題 ｜ 未作答：${cov.unseenCount} 題 ｜ 曾答錯待補強：${cov.wrongCount} 題 ｜ 已掌握：${cov.masteredCount} 題（${cov.masteredPct}%）`
          )
        );
        const covBar = createHtmlEl("progress", "game-xp-bar");
        covBar.max = 100;
        covBar.value = cov.masteredPct;
        covBox.appendChild(covBar);
        card.appendChild(covBox);

        const row = createHtmlEl("div", "geo-layer-group");
        [
          { id: "all", label: "全科混合（史地英）" },
          { id: "geography", label: "地理科專場" },
          { id: "history", label: "歷史科專場" },
          { id: "english", label: "英語科專場" }
        ].forEach((s) => {
          const b = createHtmlEl("button", "geo-layer-btn", s.label);
          b.type = "button";
          b.dataset.active = String(subjectFilter === s.id);
          b.addEventListener("click", () => {
            subjectFilter = s.id;
            draw();
          });
          row.appendChild(b);
        });
        card.appendChild(row);

        const gradeRow = createHtmlEl("div", "geo-layer-group");
        [
          { id: "all", label: "國七至國九全範圍" },
          { id: "7", label: "國七（台灣史地）" },
          { id: "8", label: "國八（中國與東亞）" },
          { id: "9", label: "國九（世界與全球）" }
        ].forEach((g) => {
          const b = createHtmlEl("button", "geo-layer-btn", g.label);
          b.type = "button";
          b.dataset.active = String(gradeFilter === g.id);
          b.addEventListener("click", () => {
            gradeFilter = g.id;
            draw();
          });
          gradeRow.appendChild(b);
        });
        card.appendChild(gradeRow);

        const goBtn = createHtmlEl("button", "btn btn-primary btn-3d", "開始 90 秒搶答");
        goBtn.type = "button";
        goBtn.addEventListener("click", startRound);
        card.appendChild(goBtn);
        root.appendChild(card);
        this.container.appendChild(root);
        return;
      }

      if (phase === "result") {
        this.gamification.grantBonusXP(0, "限時連擊搶答結算", { combo: maxCombo, completedAny: true });
        const acc = totalAnswered > 0 ? Math.round((correctCount / totalAnswered) * 100) : 0;
        const stars = acc >= 85 && correctCount >= 6 ? 3 : acc >= 60 && correctCount >= 3 ? 2 : 1;
        root.appendChild(
          this._buildCelebrationCard({
            title: "限時搶答戰績結算！",
            subtitle: `共作答 ${totalAnswered} 題 ｜ 答對 ${correctCount} 題（正確率 ${acc}%）｜ 最高連擊 ${maxCombo}`,
            stars,
            xpText: `本回合累積獲得 +${earnedSessionXp} XP`,
            primaryLabel: "再挑戰一回合",
            onPrimary: startRound
          })
        );
        this.container.appendChild(root);
        return;
      }

      if (qIdx >= pool.length && pool.length > 0) {
        const eligible = getEligiblePool();
        pool = this.gamification.selectSmartQuestions(eligible, {
          count: eligible.length,
          priorityMode: "smart"
        });
        qIdx = 0;
      }
      const q = pool[qIdx];
      if (!q) {
        phase = "result";
        draw();
        return;
      }
      sessionSeenIds.add(q.id);

      const hud = createHtmlEl("div", "game-hud");
      hud.appendChild(createHtmlEl("span", "game-timer-text", `剩餘 ${timeLeft} 秒`));
      const progress = createHtmlEl("progress", "game-timer-bar");
      progress.max = 90;
      progress.value = timeLeft;
      hud.appendChild(progress);

      const mult = combo >= 6 ? "x2.0" : combo >= 3 ? "x1.5" : "x1.0";
      const comboBadge = createHtmlEl("span", "game-combo-badge", `連擊 ${combo}（倍率 ${mult}）`);
      comboBadge.dataset.comboPulse = String(combo >= 3);
      hud.appendChild(comboBadge);
      root.appendChild(hud);

      const stage = createHtmlEl("div", "game-stage");
      if (lastFeedback) {
        const fbPill = createHtmlEl("span", "geo-info-tag", lastFeedback.text);
        fbPill.dataset.feedback = lastFeedback.ok ? "correct" : "wrong";
        stage.appendChild(fbPill);
      }
      stage.appendChild(createHtmlEl("span", "geo-info-tag", `${q.subject === "english" ? "英語" : q.subject === "history" ? "歷史" : "地理"} ・ ${q.unitName || q.unitId}`));
      stage.appendChild(createHtmlEl("h4", "game-question-stem", q.stem));

      const handlePick = (chosenKey) => {
        totalAnswered += 1;
        const isOk = chosenKey === q.answer;
        if (isOk) {
          correctCount += 1;
          combo += 1;
          maxCombo = Math.max(maxCombo, combo);
        } else {
          combo = 0;
        }
        const res = this.gamification.awardAnswer({
          isCorrect: isOk,
          subject: q.subject,
          grade: q.grade,
          unitId: q.unitId,
          questionId: q.id,
          userChoice: chosenKey,
          combo,
          radarDimension: this.gamification.inferRadarDimension(q),
          reason: "限時連擊搶答"
        });
        earnedSessionXp += res.earnedXp;
        lastFeedback = {
          ok: isOk,
          text: isOk ? `上一題命中！+${res.earnedXp} XP` : `上一題正解為 (${q.answer})，已收入錯題本`
        };
        qIdx += 1;
        draw();
      };

      stage.appendChild(createFourColorChoiceGrid(q.options || [], { onSelect: handlePick }));
      this._cleanupKeyFn = attachDigitShortcuts(handlePick);
      root.appendChild(stage);
      this.container.appendChild(root);
    };

    draw();
  }

  /* ---------- 模式七：知識卡片翻轉記憶 ---------- */
  _startFlashcardMemory() {
    const lessons = this._getAllLessons();
    let subjFilter = "all";
    let gradeFilter = "all";
    let queue = [];
    let masteredCount = 0;
    let totalCards = 0;
    let totalAvailableCards = 0;
    let flipped = false;

    const shuffleCards = (arr) => {
      const copy = [...arr];
      for (let i = copy.length - 1; i > 0; i -= 1) {
        const j = Math.floor(Math.random() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
      }
      return copy;
    };

    const buildQueue = () => {
      const targetLessons = this.options.unitId
        ? lessons.filter((l) => l.id === this.options.unitId)
        : lessons.filter((l) => {
            if (subjFilter !== "all" && l.subject !== subjFilter) return false;
            if (gradeFilter !== "all" && Number(l.grade) !== Number(gradeFilter)) return false;
            return true;
          });

      const cards = [];
      for (const ls of targetLessons) {
        if (Array.isArray(ls.flashcards)) {
          ls.flashcards.forEach((fc) => {
            cards.push({ ...fc, unitTitle: ls.title, subject: ls.subject });
          });
        }
      }
      totalAvailableCards = cards.length;
      queue = this.options.unitId ? cards : shuffleCards(cards).slice(0, 15);
      if (queue.length === 0) {
        queue = [
          {
            id: "fc-demo-1",
            front: "台灣最南端與北回歸線通過縣市",
            back: "北回歸線（23.5°N）通過嘉義水上與花蓮瑞穗、豐濱；極南為屏東鵝鑾鼻。",
            tag: "台灣地理"
          },
          {
            id: "fc-demo-2",
            front: "1895年《馬關條約》關鍵影響",
            back: "割讓台澎予日本、賠銀二億兩並允許設廠，使中國進入資本輸出與列強瓜分階段。",
            tag: "台灣與東亞史"
          },
          {
            id: "fc-demo-3",
            front: "地中海型氣候特徵",
            back: "夏乾冬雨：夏季受副熱帶高氣壓籠罩乾燥炎熱，冬季受西風吹拂溫和有雨。",
            tag: "氣候判讀"
          }
        ];
      }
      totalCards = queue.length;
      masteredCount = 0;
      flipped = false;
    };

    buildQueue();

    const draw = () => {
      this._clearTimersAndChildren();
      this.container.innerHTML = "";
      const root = createHtmlEl("div", "challenge-stage-wrap");
      root.appendChild(this._buildModeHeader("知識卡片翻轉記憶"));

      if (!this.options.unitId) {
        const filterRow = createHtmlEl("div", "geo-layer-group");
        [
          { id: "all", label: "跨科全選" },
          { id: "geography", label: "地理精選" },
          { id: "history", label: "歷史精選" },
          { id: "english", label: "英語精選" }
        ].forEach((f) => {
          const b = createHtmlEl("button", "geo-layer-btn", f.label);
          b.type = "button";
          b.dataset.active = String(subjFilter === f.id);
          b.addEventListener("click", () => {
            subjFilter = f.id;
            buildQueue();
            draw();
          });
          filterRow.appendChild(b);
        });
        [
          { id: "all", label: "全年級" },
          { id: "7", label: "國七" },
          { id: "8", label: "國八" },
          { id: "9", label: "國九" }
        ].forEach((g) => {
          const b = createHtmlEl("button", "geo-layer-btn", g.label);
          b.type = "button";
          b.dataset.active = String(gradeFilter === g.id);
          b.addEventListener("click", () => {
            gradeFilter = g.id;
            buildQueue();
            draw();
          });
          filterRow.appendChild(b);
        });
        if (totalAvailableCards > 0) {
          filterRow.appendChild(
            createHtmlEl("span", "geo-info-tag", `範圍共 ${totalAvailableCards} 張卡片（本回精選 ${totalCards} 張）`)
          );
        }
        root.appendChild(filterRow);
      }

      if (queue.length === 0) {
        const prevMastered = Number(this.gamification.getState().cardsMastered) || 0;
        const newTotal = prevMastered + masteredCount;
        if (this.stateManager && typeof this.stateManager.updateState === "function") {
          this.stateManager.updateState((s) => ({ ...s, cardsMastered: newTotal }));
        }
        this.gamification.grantBonusXP(60, "完成一組知識翻轉記憶", { cardsMastered: newTotal, completedAny: true });
        this.gamification.recordDailyProgress({ type: "challenge" });

        root.appendChild(
          this._buildCelebrationCard({
            title: "本組知識卡片已全部記熟！",
            subtitle: `本次完成 ${masteredCount} 張核心卡片記憶，累計已熟記 ${newTotal} 張`,
            stars: 3,
            xpText: "獲得 +60 XP 記憶獎勵！",
            primaryLabel: "重新抽選一組卡片",
            onPrimary: () => {
              buildQueue();
              draw();
            }
          })
        );
        this.container.appendChild(root);
        return;
      }

      const card = queue[0];
      const hud = createHtmlEl("div", "game-hud");
      hud.appendChild(createHtmlEl("span", "", `已記熟：${masteredCount} / ${totalCards} 張（剩餘佇列 ${queue.length} 張）`));
      const prog = createHtmlEl("progress", "game-xp-bar");
      prog.max = Math.max(1, totalCards);
      prog.value = masteredCount;
      hud.appendChild(prog);
      root.appendChild(hud);

      const stage = createHtmlEl("div", "flashcard-stage");
      const flashEl = createHtmlEl("div", "flashcard");
      flashEl.tabIndex = 0;
      flashEl.setAttribute("role", "button");
      flashEl.setAttribute("aria-label", "點擊翻轉知識卡片");
      flashEl.dataset.flipped = String(flipped);

      const front = createHtmlEl("div", "flashcard-face flashcard-front");
      front.appendChild(createHtmlEl("span", "geo-info-tag", card.tag || card.unitTitle || "重點速記"));
      front.appendChild(createHtmlEl("h4", "flashcard-heading", card.front));
      if (card.phonetic) {
        front.appendChild(createHtmlEl("span", "eng-phonetic", card.phonetic));
      }
      if (card.hint) {
        front.appendChild(createHtmlEl("p", "flashcard-hint", `提示：${card.hint}`));
      }
      front.appendChild(createHtmlEl("span", "flashcard-tip", "點擊卡片查看背面解析"));

      const back = createHtmlEl("div", "flashcard-face flashcard-back");
      back.appendChild(createHtmlEl("span", "geo-info-tag", "重點解答與考點"));
      back.appendChild(createHtmlEl("p", "flashcard-answer", card.back));

      flashEl.appendChild(front);
      flashEl.appendChild(back);
      flashEl.addEventListener("click", () => {
        flipped = !flipped;
        flashEl.dataset.flipped = String(flipped);
      });
      flashEl.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          flipped = !flipped;
          flashEl.dataset.flipped = String(flipped);
        }
      });
      stage.appendChild(flashEl);

      const actionRow = createHtmlEl("div", "flashcard-actions");
      if (card.audioText) {
        const speakBtn = createHtmlEl("button", "eng-audio-btn", "聆聽英語發音");
        speakBtn.type = "button";
        speakBtn.addEventListener("click", () => engAudio.speak(card.audioText));
        actionRow.appendChild(speakBtn);
      }
      const againBtn = createHtmlEl("button", "geo-layer-btn", "需再複習（稍後重現）");
      againBtn.type = "button";
      againBtn.addEventListener("click", () => {
        const current = queue.shift();
        queue.push(current);
        flipped = false;
        draw();
      });

      const gotItBtn = createHtmlEl("button", "geo-layer-btn btn-3d", "已記熟（完成本卡）");
      gotItBtn.type = "button";
      gotItBtn.dataset.active = "true";
      gotItBtn.addEventListener("click", () => {
        queue.shift();
        masteredCount += 1;
        flipped = false;
        draw();
      });
      actionRow.appendChild(againBtn);
      actionRow.appendChild(gotItBtn);
      stage.appendChild(actionRow);

      root.appendChild(stage);
      this.container.appendChild(root);
    };

    draw();
  }

  /* ---------- 英語闖關模式 1：英語文法極速快答 ---------- */
  _startEngGrammarBlitz() {
    const fallbackQuestions = [
      {
        id: "ENG-BLITZ-G1",
        subject: "english",
        grade: 8,
        unitId: "eng-g8-u02",
        unitName: "不定詞與動名詞",
        skillDimension: "eng_grammar",
        stem: "Please remember ______ off the lights before you leave the classroom.",
        options: [
          { key: "A", text: "turn" },
          { key: "B", text: "to turn" },
          { key: "C", text: "turning" },
          { key: "D", text: "turned" }
        ],
        answer: "B",
        explanation: "remember to V 表示「記得去做尚未發生的事」，離開前關燈是提醒尚未執行的動作，故選 to turn。"
      },
      {
        id: "ENG-BLITZ-G2",
        subject: "english",
        grade: 9,
        unitId: "eng-g9-u01",
        unitName: "現在完成式",
        skillDimension: "eng_grammar",
        stem: "Mia ______ in Tainan since she was ten years old.",
        options: [
          { key: "A", text: "lives" },
          { key: "B", text: "lived" },
          { key: "C", text: "has lived" },
          { key: "D", text: "will live" }
        ],
        answer: "C",
        explanation: "since + 過去時間點搭配主句「現在完成式 (have/has + Vpp)」表示從過去持續至今。"
      },
      {
        id: "ENG-BLITZ-G3",
        subject: "english",
        grade: 8,
        unitId: "eng-g8-u05",
        unitName: "連接詞與附屬子句",
        skillDimension: "eng_syntax",
        stem: "______ it was raining heavily, they still went hiking in Yangmingshan.",
        options: [
          { key: "A", text: "Although" },
          { key: "B", text: "Because" },
          { key: "C", text: "But" },
          { key: "D", text: "So" }
        ],
        answer: "A",
        explanation: "前後兩句為讓步語意，且後方無 but，故句首選用從屬連接詞 Although（不可與 but 並用）。"
      },
      {
        id: "ENG-BLITZ-G4",
        subject: "english",
        grade: 9,
        unitId: "eng-g9-u02",
        unitName: "被動語態",
        skillDimension: "eng_grammar",
        stem: "The old bridge ______ last year because of the typhoon.",
        options: [
          { key: "A", text: "rebuilt" },
          { key: "B", text: "was rebuilt" },
          { key: "C", text: "is rebuilding" },
          { key: "D", text: "has rebuilt" }
        ],
        answer: "B",
        explanation: "主詞 The old bridge 為被重建的對象，加上過去時間 last year，須用過去被動語態 was rebuilt。"
      }
    ];

    const engSingles = this._getStandaloneSingleQuestions(
      (q) => q.subject === "english" && !String(q.examSection || "").startsWith("listening_")
    );
    const pool = this.gamification.selectSmartQuestions(
      engSingles.length > 0 ? engSingles : fallbackQuestions,
      { count: 10, priorityMode: "smart" }
    );

    let qIdx = 0;
    let timeLeft = 60;
    let combo = 0;
    let maxCombo = 0;
    let correctCount = 0;
    let selectedKey = null;
    let submitted = false;
    let finished = false;

    const startTimer = () => {
      this._timerId = setInterval(() => {
        timeLeft -= 1;
        const timerEl = this.container ? this.container.querySelector(".game-timer-text") : null;
        const barEl = this.container ? this.container.querySelector(".game-timer-bar") : null;
        if (timerEl) timerEl.textContent = `剩餘 ${timeLeft} 秒`;
        if (barEl) barEl.value = timeLeft;
        if (timeLeft <= 0) {
          finished = true;
          draw();
        }
      }, 1000);
    };

    const draw = () => {
      if (finished || qIdx >= pool.length) {
        this._clearTimersAndChildren();
      } else if (typeof this._cleanupKeyFn === "function") {
        this._cleanupKeyFn();
        this._cleanupKeyFn = null;
      }
      this.container.innerHTML = "";
      const root = createHtmlEl("div", "challenge-stage-wrap");
      root.appendChild(this._buildModeHeader("英語文法極速快答"));

      if (finished || qIdx >= pool.length) {
        const acc = pool.length > 0 ? Math.round((correctCount / pool.length) * 100) : 0;
        const stars = acc >= 85 ? 3 : acc >= 60 ? 2 : 1;
        const xp = correctCount * 15 + stars * 25;
        this.gamification.grantBonusXP(stars * 25, "完成英語文法極速快答", {
          combo: maxCombo,
          engGrammarDone: acc >= 70,
          completedAny: true
        });
        root.appendChild(
          this._buildCelebrationCard({
            title: "英語文法極速快答結算！",
            subtitle: `答對 ${correctCount} / ${pool.length} 題（正確率 ${acc}%）｜ 最高連擊 ${maxCombo}`,
            stars,
            xpText: `累積戰利品 +${xp} XP`,
            primaryLabel: "再戰一回合英語快答",
            onPrimary: () => this._startEngGrammarBlitz()
          })
        );
        this.container.appendChild(root);
        return;
      }

      const q = pool[qIdx];
      const hud = createHtmlEl("div", "game-hud");
      hud.appendChild(createHtmlEl("span", "game-timer-text", `剩餘 ${timeLeft} 秒`));
      const prog = createHtmlEl("progress", "game-timer-bar");
      prog.max = 60;
      prog.value = timeLeft;
      hud.appendChild(prog);
      const comboBadge = createHtmlEl("span", "game-combo-badge", `連擊 ${combo}（第 ${qIdx + 1}/${pool.length} 題）`);
      comboBadge.dataset.comboPulse = String(combo >= 2);
      hud.appendChild(comboBadge);
      root.appendChild(hud);

      const stage = createHtmlEl("div", "game-stage");
      stage.appendChild(createHtmlEl("span", "eng-pos-badge", `${q.unitId || "英語"} ・ ${q.unitName || "文法快答"}`));
      stage.appendChild(createHtmlEl("h4", "game-question-stem", q.stem));

      const handlePick = (chosenKey) => {
        if (submitted) return;
        selectedKey = chosenKey;
        submitted = true;
        const isOk = chosenKey === q.answer;
        if (isOk) {
          correctCount += 1;
          combo += 1;
          maxCombo = Math.max(maxCombo, combo);
        } else {
          combo = 0;
        }
        this.gamification.awardAnswer({
          isCorrect: isOk,
          subject: "english",
          grade: q.grade || 8,
          unitId: q.unitId || "eng-blitz",
          questionId: q.id,
          userChoice: chosenKey,
          combo,
          radarDimension: this.gamification.inferRadarDimension(q),
          reason: "英語文法極速快答"
        });
        draw();
      };

      stage.appendChild(
        createFourColorChoiceGrid(q.options || [], {
          selectedKey,
          answerKey: q.answer,
          submitted,
          onSelect: handlePick
        })
      );

      if (!submitted) {
        this._cleanupKeyFn = attachDigitShortcuts(handlePick);
      } else {
        const isOk = selectedKey === q.answer;
        const fb = createHtmlEl("div", "eng-feedback-item");
        fb.dataset.severity = isOk ? "tip" : "error";
        fb.appendChild(createHtmlEl("strong", "", isOk ? "文法精準命中！" : `再留意一下！正解為 (${q.answer})`));
        fb.appendChild(createHtmlEl("p", "", q.explanation || ""));
        const nextBtn = createHtmlEl("button", "btn btn-turquoise btn-3d", qIdx + 1 < pool.length ? "下一題英語快答" : "檢視戰績結算");
        nextBtn.type = "button";
        nextBtn.addEventListener("click", () => {
          qIdx += 1;
          selectedKey = null;
          submitted = false;
          draw();
        });
        fb.appendChild(nextBtn);
        stage.appendChild(fb);
      }

      root.appendChild(stage);
      this.container.appendChild(root);
    };

    startTimer();
    draw();
  }

  /* ---------- 英語闖關模式 2：英語聽力閃電戰 ---------- */
  _startEngListeningBlitz() {
    const fallbackListen = [
      {
        id: "ENG-LISTEN-B1",
        subject: "english",
        grade: 7,
        unitId: "eng-g7-u03",
        unitName: "日常問候與時間問答",
        examSection: "listening_qa",
        skillDimension: "eng_listening",
        audioPrompt: "Excuse me, what time does the museum close on Sundays?",
        stem: "請聆聽語音提問後，選出最適合的回應：",
        options: [
          { key: "A", text: "It closes at five thirty in the afternoon." },
          { key: "B", text: "I went there by MRT yesterday." },
          { key: "C", text: "Yes, it is a very famous art museum." },
          { key: "D", text: "I usually go jogging on Sunday mornings." }
        ],
        answer: "A",
        explanation: "聽力問句問及「星期天博物館幾點關門 (what time does ... close)」，故應回答關門時間 (A)。"
      },
      {
        id: "ENG-LISTEN-B2",
        subject: "english",
        grade: 8,
        unitId: "eng-g8-u04",
        unitName: "助動詞請求與邀約",
        examSection: "listening_qa",
        skillDimension: "eng_listening",
        audioPrompt: "Would you mind turning down the music? I am studying for tomorrow's test.",
        stem: "請聆聽語音請求後，選出最恰當的回應：",
        options: [
          { key: "A", text: "Sure, the test was very easy." },
          { key: "B", text: "Not at all. Sorry for the noise." },
          { key: "C", text: "Yes, I like listening to rock music." },
          { key: "D", text: "Thank you for inviting me to the party." }
        ],
        answer: "B",
        explanation: "Would you mind...? 問「你介意……嗎？」，答應配合時應回答「Not at all.（一點也不介意）」。"
      },
      {
        id: "ENG-LISTEN-B3",
        subject: "english",
        grade: 9,
        unitId: "eng-g9-u02",
        unitName: "完成式與生活溝通",
        examSection: "listening_qa",
        skillDimension: "eng_listening",
        audioPrompt: "How long have you learned to play the guitar?",
        stem: "請聆聽語音提問後，選出最適合的回應：",
        options: [
          { key: "A", text: "For about three years." },
          { key: "B", text: "It is two meters long." },
          { key: "C", text: "Tomorrow afternoon at three." },
          { key: "D", text: "I bought it at a music shop." }
        ],
        answer: "A",
        explanation: "How long 詢問時間長度，搭配現在完成式可用「For + 一段時間」回答。"
      }
    ];

    const listenQs = this._getStandaloneSingleQuestions(
      (q) => q.subject === "english" && (String(q.examSection || "").startsWith("listening_") || Boolean(q.audioPrompt))
    );
    const pool = this.gamification.selectSmartQuestions(
      listenQs.length > 0 ? listenQs : fallbackListen,
      { count: 8, priorityMode: "smart" }
    );

    let qIdx = 0;
    let correctCount = 0;
    let combo = 0;
    let selectedKey = null;
    let submitted = false;
    let showScript = false;

    const draw = () => {
      this._clearTimersAndChildren();
      this.container.innerHTML = "";
      const root = createHtmlEl("div", "challenge-stage-wrap");
      root.appendChild(this._buildModeHeader("英語聽力閃電戰"));

      if (qIdx >= pool.length) {
        const acc = pool.length > 0 ? Math.round((correctCount / pool.length) * 100) : 0;
        const stars = acc >= 85 ? 3 : acc >= 60 ? 2 : 1;
        this.gamification.grantBonusXP(stars * 30, "完成英語聽力閃電戰", {
          combo,
          engListeningDone: true,
          completedAny: true
        });
        root.appendChild(
          this._buildCelebrationCard({
            title: "英語聽力閃電戰完成！",
            subtitle: `聽力答對 ${correctCount} / ${pool.length} 題（正確率 ${acc}%）`,
            stars,
            xpText: `獲得聽力獎勵 +${stars * 30} XP`,
            primaryLabel: "再挑戰一回聽力",
            onPrimary: () => this._startEngListeningBlitz()
          })
        );
        this.container.appendChild(root);
        return;
      }

      const q = pool[qIdx];
      const audioScriptText = typeof q.audioPrompt === "string"
        ? q.audioPrompt
        : q.audioPrompt?.text || q.stem;

      const hud = createHtmlEl("div", "game-hud");
      hud.appendChild(createHtmlEl("strong", "", `聽力第 ${qIdx + 1} / ${pool.length} 題`));
      const comboBadge = createHtmlEl("span", "game-combo-badge", `聽力連擊 ${combo}`);
      comboBadge.dataset.comboPulse = String(combo >= 2);
      hud.appendChild(comboBadge);
      root.appendChild(hud);

      const stage = createHtmlEl("div", "game-stage");
      const audioBar = createHtmlEl("div", "eng-audio-bar");
      const leftBtns = createHtmlEl("div", "geo-layer-group");

      const playBtn = createHtmlEl("button", "eng-audio-btn", "播放會考聽力題音（連播2遍）");
      playBtn.type = "button";
      playBtn.addEventListener("click", () => {
        engAudio.speakListeningItem(audioScriptText, { repeats: 2 });
      });
      leftBtns.appendChild(playBtn);

      const slowBtn = createHtmlEl("button", "eng-audio-btn", "0.75x 慢速播放1遍");
      slowBtn.type = "button";
      slowBtn.addEventListener("click", () => {
        engAudio.speak(audioScriptText, { rate: 0.75 });
      });
      leftBtns.appendChild(slowBtn);

      const scriptBtn = createHtmlEl("button", "geo-layer-btn", showScript ? "隱藏聽力文字腳本" : "無語音時檢視文字備援");
      scriptBtn.type = "button";
      scriptBtn.dataset.active = String(showScript);
      scriptBtn.addEventListener("click", () => {
        showScript = !showScript;
        draw();
      });
      leftBtns.appendChild(scriptBtn);
      audioBar.appendChild(leftBtns);
      stage.appendChild(audioBar);

      if (showScript || submitted) {
        const scrBox = createHtmlEl("div", "diagram-info-box");
        scrBox.appendChild(createHtmlEl("strong", "", `聽力原文：${audioScriptText}`));
        stage.appendChild(scrBox);
      }

      stage.appendChild(createHtmlEl("h4", "game-question-stem", q.stem));

      const handlePick = (chosenKey) => {
        if (submitted) return;
        selectedKey = chosenKey;
        submitted = true;
        const isOk = chosenKey === q.answer;
        if (isOk) {
          correctCount += 1;
          combo += 1;
        } else {
          combo = 0;
        }
        this.gamification.awardAnswer({
          isCorrect: isOk,
          subject: "english",
          grade: q.grade || 8,
          unitId: q.unitId || "eng-listen",
          questionId: q.id,
          userChoice: chosenKey,
          combo,
          radarDimension: "eng_listening",
          reason: "英語聽力閃電戰"
        });
        draw();
      };

      stage.appendChild(
        createFourColorChoiceGrid(q.options || [], {
          selectedKey,
          answerKey: q.answer,
          submitted,
          onSelect: handlePick
        })
      );

      if (!submitted) {
        this._cleanupKeyFn = attachDigitShortcuts(handlePick);
      } else {
        const isOk = selectedKey === q.answer;
        const fb = createHtmlEl("div", "eng-feedback-item");
        fb.dataset.severity = isOk ? "tip" : "error";
        fb.appendChild(createHtmlEl("strong", "", isOk ? "聽辨正確！" : `聽辨有誤，正解為 (${q.answer})`));
        fb.appendChild(createHtmlEl("p", "", q.explanation || ""));
        const nextBtn = createHtmlEl("button", "btn btn-turquoise btn-3d", qIdx + 1 < pool.length ? "下一題聽力" : "檢視聽力結算");
        nextBtn.type = "button";
        nextBtn.addEventListener("click", () => {
          qIdx += 1;
          selectedKey = null;
          submitted = false;
          showScript = false;
          draw();
        });
        fb.appendChild(nextBtn);
        stage.appendChild(fb);
      }

      root.appendChild(stage);
      this.container.appendChild(root);
    };

    draw();
  }

  /* ---------- 英語闖關模式 3：英語單字連擊挑戰 ---------- */
  _startEngVocabCombo() {
    const engQs = this._getStandaloneSingleQuestions(
      (q) => q.subject === "english" && (q.skillDimension === "eng_vocab" || (q.tags || []).some((t) => String(t).includes("字彙") || String(t).includes("單字")))
    );
    const fallbackVocabQs = [
      {
        id: "ENG-VOC-C1",
        subject: "english",
        grade: 7,
        unitId: "eng-g7-u01",
        skillDimension: "eng_vocab",
        stem: "Please check your ______ before you go to school so you don't forget your math book.",
        options: [
          { key: "A", text: "schedule" },
          { key: "B", text: "umbrella" },
          { key: "C", text: "weather" },
          { key: "D", text: "kitchen" }
        ],
        answer: "A",
        explanation: "schedule 意為「課表、行程表」，上學前檢查課表才不會忘記帶數學課本。"
      },
      {
        id: "ENG-VOC-C2",
        subject: "english",
        grade: 8,
        unitId: "eng-g8-u03",
        skillDimension: "eng_vocab",
        stem: "Taking the MRT to the city center is much more ______ than driving during rush hour.",
        options: [
          { key: "A", text: "dangerous" },
          { key: "B", text: "convenient" },
          { key: "C", text: "expensive" },
          { key: "D", text: "nervous" }
        ],
        answer: "B",
        explanation: "convenient 意為「方便的」，尖峰時段搭捷運比開車方便得多。"
      },
      {
        id: "ENG-VOC-C3",
        subject: "english",
        grade: 9,
        unitId: "eng-g9-u03",
        skillDimension: "eng_vocab",
        stem: "Our science teacher always ______ us to do experiments and ask why.",
        options: [
          { key: "A", text: "encourages" },
          { key: "B", text: "forgets" },
          { key: "C", text: "punishes" },
          { key: "D", text: "cancels" }
        ],
        answer: "A",
        explanation: "encourage + 受詞 + to V 表示「鼓勵某人去做某事」。"
      }
    ];

    const pool = this.gamification.selectSmartQuestions(
      engQs.length > 0 ? engQs : fallbackVocabQs,
      { count: 10, priorityMode: "smart" }
    );

    let qIdx = 0;
    let combo = 0;
    let maxCombo = 0;
    let correctCount = 0;
    let selectedKey = null;
    let submitted = false;

    const draw = () => {
      this._clearTimersAndChildren();
      this.container.innerHTML = "";
      const root = createHtmlEl("div", "challenge-stage-wrap");
      root.appendChild(this._buildModeHeader("英語單字連擊挑戰"));

      if (qIdx >= pool.length) {
        const acc = pool.length > 0 ? Math.round((correctCount / pool.length) * 100) : 0;
        const stars = acc >= 85 ? 3 : acc >= 60 ? 2 : 1;
        this.gamification.grantBonusXP(stars * 25, "完成英語單字連擊挑戰", { combo: maxCombo, completedAny: true });
        root.appendChild(
          this._buildCelebrationCard({
            title: "英語單字連擊挑戰完成！",
            subtitle: `答對 ${correctCount} / ${pool.length} 題（最高連擊 ${maxCombo}）`,
            stars,
            xpText: `獲得單字連擊獎勵 +${stars * 25} XP`,
            primaryLabel: "再戰一回合",
            onPrimary: () => this._startEngVocabCombo()
          })
        );
        this.container.appendChild(root);
        return;
      }

      const q = pool[qIdx];
      const hud = createHtmlEl("div", "game-hud");
      hud.appendChild(createHtmlEl("strong", "", `第 ${qIdx + 1} / ${pool.length} 題`));
      const comboBadge = createHtmlEl("span", "game-combo-badge", `連擊 ${combo}`);
      comboBadge.dataset.comboPulse = String(combo >= 2);
      hud.appendChild(comboBadge);
      root.appendChild(hud);

      const stage = createHtmlEl("div", "game-stage");
      const audioRow = createHtmlEl("div", "eng-audio-bar");
      const sayBtn = createHtmlEl("button", "eng-audio-btn", "朗讀題目語境");
      sayBtn.type = "button";
      sayBtn.addEventListener("click", () => engAudio.speak(q.stem));
      audioRow.appendChild(sayBtn);
      if (typeof this.onNavigate === "function") {
        const goVocab = createHtmlEl("button", "geo-layer-btn", "前往 4000 單字記憶館");
        goVocab.type = "button";
        goVocab.addEventListener("click", () => this.onNavigate("#/english/vocab"));
        audioRow.appendChild(goVocab);
      }
      stage.appendChild(audioRow);

      stage.appendChild(createHtmlEl("h4", "game-question-stem", q.stem));

      const handlePick = (chosenKey) => {
        if (submitted) return;
        selectedKey = chosenKey;
        submitted = true;
        const isOk = chosenKey === q.answer;
        if (isOk) {
          correctCount += 1;
          combo += 1;
          maxCombo = Math.max(maxCombo, combo);
        } else {
          combo = 0;
        }
        this.gamification.awardAnswer({
          isCorrect: isOk,
          subject: "english",
          grade: q.grade || 7,
          unitId: q.unitId || "eng-vocab",
          questionId: q.id,
          userChoice: chosenKey,
          combo,
          radarDimension: "eng_vocab",
          reason: "英語單字連擊挑戰"
        });
        draw();
      };

      stage.appendChild(
        createFourColorChoiceGrid(q.options || [], {
          selectedKey,
          answerKey: q.answer,
          submitted,
          onSelect: handlePick
        })
      );

      if (!submitted) {
        this._cleanupKeyFn = attachDigitShortcuts(handlePick);
      } else {
        const isOk = selectedKey === q.answer;
        const fb = createHtmlEl("div", "eng-feedback-item");
        fb.dataset.severity = isOk ? "tip" : "error";
        fb.appendChild(createHtmlEl("strong", "", isOk ? "字彙精準命中！" : `再記一下！正解為 (${q.answer})`));
        fb.appendChild(createHtmlEl("p", "", q.explanation || ""));
        const nextBtn = createHtmlEl("button", "btn btn-turquoise btn-3d", qIdx + 1 < pool.length ? "下一題單字" : "檢視戰績結算");
        nextBtn.type = "button";
        nextBtn.addEventListener("click", () => {
          qIdx += 1;
          selectedKey = null;
          submitted = false;
          draw();
        });
        fb.appendChild(nextBtn);
        stage.appendChild(fb);
      }

      root.appendChild(stage);
      this.container.appendChild(root);
    };

    draw();
  }

  /* ---------- 英語闖關模式 4：英語題組線索獵人（eng_passage_hunter） ---------- */
  async _loadEngPassageHunterGroups() {
    if (_cachedEngQuestionGroups && _cachedEngQuestionGroups.length > 0) {
      return _cachedEngQuestionGroups;
    }

    const qList = Array.isArray(this.data.englishQuestions) ? [...this.data.englishQuestions] : [];
    const qMap = new Map(qList.map((q) => [q.id, q]));

    if (Array.isArray(this.data.englishGroups) && this.data.englishGroups.length > 0) {
      const built = this.data.englishGroups
        .map((g) => {
          const gQs = (g.questionIds || []).map((id) => qMap.get(id)).filter(Boolean);
          return gQs.length > 0 ? { ...g, questions: gQs } : null;
        })
        .filter(Boolean);
      if (built.length > 0) {
        _cachedEngQuestionGroups = built;
        return built;
      }
    }

    try {
      const res = await fetch("./data/english_questions.json", { cache: "no-cache" });
      if (res.ok) {
        const raw = await res.json();
        const rawGroups = Array.isArray(raw.question_groups) ? raw.question_groups : [];
        const rawQs = Array.isArray(raw.questions) ? raw.questions : [];
        const fullMap = new Map([...rawQs.map((q) => [q.id, q]), ...qList.map((q) => [q.id, q])]);
        const built = rawGroups
          .map((g) => {
            const ids = g.questionIds || g.question_ids || [];
            const gQs = ids.map((id) => fullMap.get(id)).filter(Boolean);
            return gQs.length > 0 ? { ...g, questions: gQs } : null;
          })
          .filter(Boolean);
        if (built.length > 0) {
          _cachedEngQuestionGroups = built;
          return built;
        }
      }
    } catch (_err) {
      // 離線或讀取失敗時降級至內建題組
    }

    return FALLBACK_ENG_HUNTER_GROUPS;
  }

  _renderHunterVisual(visual) {
    if (!visual || typeof visual !== "object") return null;
    const box = createHtmlEl("div", "hunter-visual-box");
    if (visual.title) {
      box.appendChild(createHtmlEl("h5", "geo-title", visual.title));
    }

    if (visual.type === "data_table" && Array.isArray(visual.headers) && Array.isArray(visual.rows)) {
      const tbl = createHtmlEl("table", "zebra-table");
      const thead = createHtmlEl("thead");
      const hr = createHtmlEl("tr");
      visual.headers.forEach((h) => hr.appendChild(createHtmlEl("th", "", String(h))));
      thead.appendChild(hr);
      tbl.appendChild(thead);

      const tbody = createHtmlEl("tbody");
      visual.rows.forEach((row) => {
        const tr = createHtmlEl("tr");
        (Array.isArray(row) ? row : []).forEach((cell) => {
          tr.appendChild(createHtmlEl("td", "", String(cell)));
        });
        tbody.appendChild(tr);
      });
      tbl.appendChild(tbody);
      box.appendChild(tbl);
      return box;
    }

    if (visual.type === "bar_line_chart" && Array.isArray(visual.categories) && Array.isArray(visual.series)) {
      const tbl = createHtmlEl("table", "zebra-table");
      const thead = createHtmlEl("thead");
      const hr = createHtmlEl("tr");
      hr.appendChild(createHtmlEl("th", "", "項目"));
      visual.categories.forEach((cat) => hr.appendChild(createHtmlEl("th", "", String(cat))));
      thead.appendChild(hr);
      tbl.appendChild(thead);

      const tbody = createHtmlEl("tbody");
      visual.series.forEach((s) => {
        const tr = createHtmlEl("tr");
        const unitStr = visual.yUnit ? ` (${visual.yUnit})` : "";
        tr.appendChild(createHtmlEl("td", "", `${s.name || "數值"}${unitStr}`));
        (Array.isArray(s.values) ? s.values : []).forEach((val) => {
          tr.appendChild(createHtmlEl("td", "", String(val)));
        });
        tbody.appendChild(tr);
      });
      tbl.appendChild(tbody);
      box.appendChild(tbl);
      return box;
    }

    return null;
  }

  _createCluePipSvg(status) {
    const svg = createSvgEl("svg", {
      class: "hunter-clue-pip-svg",
      viewBox: "0 0 24 24",
      width: 22,
      height: 22,
      "data-state": status,
      "aria-hidden": "true"
    });
    svg.appendChild(createSvgEl("circle", { cx: 12, cy: 12, r: 9, class: "hunter-pip-ring" }));
    if (status === "solved") {
      svg.appendChild(createSvgEl("path", {
        d: "M7.5 12.2 L10.6 15.2 L16.8 8.8",
        fill: "none",
        stroke: "currentColor",
        "stroke-width": 2.4,
        "stroke-linecap": "round",
        "stroke-linejoin": "round"
      }));
    } else if (status === "current") {
      svg.appendChild(createSvgEl("circle", { cx: 12, cy: 12, r: 4, fill: "currentColor" }));
    }
    return svg;
  }

  _startEngPassageHunter() {
    let allGroups = [];
    let loading = true;
    let modeFilter = "all";
    let phase = "setup"; // "setup" | "playing" | "done"
    let runGroups = [];
    let gIdx = 0;
    let qInGroupIdx = 0;
    let timeLeft = 120;
    let combo = 0;
    let maxCombo = 0;
    let cluesSolved = 0;
    let totalCluesAnswered = 0;
    let groupsCracked = 0;
    let earnedSessionXp = 0;
    let selectedKey = null;
    let submitted = false;
    let showTranscript = false;
    let destroyedLocal = false;

    const shuffleArr = (arr) => {
      const copy = [...arr];
      for (let i = copy.length - 1; i > 0; i -= 1) {
        const j = Math.floor(Math.random() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
      }
      return copy;
    };

    const getMatchingGroups = () => {
      const filtered = allGroups.filter((g) => modeFilter === "all" || g.groupMode === modeFilter);
      return filtered.length > 0 ? filtered : allGroups;
    };

    const startHunt = () => {
      const pool = shuffleArr(getMatchingGroups());
      runGroups = pool.slice(0, 3);
      gIdx = 0;
      qInGroupIdx = 0;
      timeLeft = 120;
      combo = 0;
      maxCombo = 0;
      cluesSolved = 0;
      totalCluesAnswered = 0;
      groupsCracked = 0;
      earnedSessionXp = 0;
      selectedKey = null;
      submitted = false;
      showTranscript = false;
      phase = "playing";
      draw();

      this._timerId = setInterval(() => {
        timeLeft -= 1;
        const tEl = this.container ? this.container.querySelector(".game-timer-text") : null;
        const bEl = this.container ? this.container.querySelector(".game-timer-bar") : null;
        if (tEl) tEl.textContent = `剩餘 ${timeLeft} 秒`;
        if (bEl) bEl.value = timeLeft;
        if (timeLeft <= 0) {
          this._clearTimersAndChildren();
          phase = "done";
          draw();
        }
      }, 1000);
    };

    const draw = () => {
      if (destroyedLocal || !this.container) return;
      if (phase !== "playing") {
        this._clearTimersAndChildren();
      } else {
        if (typeof this._cleanupKeyFn === "function") {
          this._cleanupKeyFn();
          this._cleanupKeyFn = null;
        }
        engAudio.stop();
      }

      this.container.innerHTML = "";
      const root = createHtmlEl("div", "challenge-stage-wrap");
      root.appendChild(
        this._buildModeHeader("英語題組線索獵人", () => {
          destroyedLocal = true;
        })
      );

      if (loading) {
        const box = createHtmlEl("div", "diagram-info-box");
        box.appendChild(createHtmlEl("strong", "", "正在載入會考英語題組與閱讀對話資料庫..."));
        root.appendChild(box);
        this.container.appendChild(root);
        return;
      }

      if (phase === "setup") {
        const matched = getMatchingGroups();
        const card = createHtmlEl("div", "game-stage");
        card.appendChild(createHtmlEl("span", "eng-pos-badge", `已收錄 ${allGroups.length} 組會考級題組`));
        card.appendChild(createHtmlEl("h4", "geo-title", "英語題組線索獵人（120 秒限時解鎖）"));
        card.appendChild(
          createHtmlEl(
            "p",
            "geo-info-detail",
            "每局隨機抽取 3 組會考閱讀短文、圖表克漏字或聽力言談理解，逐一解鎖題組線索累積連擊倍率！全部解鎖該篇再加贈 +30 XP 破解獎賞。"
          )
        );

        const filterRow = createHtmlEl("div", "geo-layer-group");
        [
          { id: "all", label: `全題組混戰 (${allGroups.length})` },
          { id: "reading_passage", label: "閱讀素養短文" },
          { id: "reading_cloze", label: "克漏字實戰" },
          { id: "listening_talk", label: "聽力言談對話" }
        ].forEach((f) => {
          const b = createHtmlEl("button", "geo-layer-btn", f.label);
          b.type = "button";
          b.dataset.active = String(modeFilter === f.id);
          b.addEventListener("click", () => {
            modeFilter = f.id;
            draw();
          });
          filterRow.appendChild(b);
        });
        card.appendChild(filterRow);
        card.appendChild(createHtmlEl("p", "geo-info-detail", `目前篩選範圍共有 ${matched.length} 組題組可供抽取。`));

        const goBtn = createHtmlEl("button", "btn btn-turquoise btn-3d", "立即出發狩獵線索（120 秒）");
        goBtn.type = "button";
        goBtn.addEventListener("click", startHunt);
        card.appendChild(goBtn);
        root.appendChild(card);
        this.container.appendChild(root);
        return;
      }

      if (phase === "done" || gIdx >= runGroups.length) {
        const acc = totalCluesAnswered > 0 ? Math.round((cluesSolved / totalCluesAnswered) * 100) : 0;
        const stars = acc >= 85 && cluesSolved >= 4 ? 3 : acc >= 60 && cluesSolved >= 2 ? 2 : 1;
        this.gamification.grantBonusXP(stars * 25, "完成英語題組線索獵人", {
          combo: maxCombo,
          completedAny: true
        });
        const totalBonus = earnedSessionXp + stars * 25;
        root.appendChild(
          this._buildCelebrationCard({
            title: "英語題組線索狩獵結算！",
            subtitle: `破解 ${groupsCracked} 組題組 ｜ 解鎖線索 ${cluesSolved} / ${totalCluesAnswered} 題（正確率 ${acc}%）｜ 最高連擊 ${maxCombo}`,
            stars,
            xpText: `累積狩獵獎勵 +${totalBonus} XP`,
            primaryLabel: "再獵一批新題組",
            onPrimary: startHunt
          })
        );
        this.container.appendChild(root);
        return;
      }

      const grp = runGroups[gIdx];
      const q = grp.questions[qInGroupIdx];
      if (!q) {
        gIdx += 1;
        qInGroupIdx = 0;
        draw();
        return;
      }

      const modeNameMap = {
        reading_passage: "閱讀素養題組",
        reading_cloze: "克漏字題組",
        listening_talk: "聽力言談題組"
      };

      const hud = createHtmlEl("div", "game-hud");
      hud.appendChild(createHtmlEl("span", "game-timer-text", `剩餘 ${timeLeft} 秒`));
      const prog = createHtmlEl("progress", "game-timer-bar");
      prog.max = 120;
      prog.value = timeLeft;
      hud.appendChild(prog);
      const comboBadge = createHtmlEl("span", "game-combo-badge", `連擊 ${combo} ・ 題組 ${gIdx + 1}/${runGroups.length}`);
      comboBadge.dataset.comboPulse = String(combo >= 2);
      hud.appendChild(comboBadge);
      root.appendChild(hud);

      // 題組文章與圖表／音訊卡片
      const passageCard = createHtmlEl("section", "hunter-passage-card");
      const pTop = createHtmlEl("div", "eng-example-row");
      const pTitleGrp = createHtmlEl("div");
      pTitleGrp.appendChild(createHtmlEl("span", "eng-pos-badge", `${modeNameMap[grp.groupMode] || "英語題組"} ・ ${grp.examYear || "會考"}`));
      pTitleGrp.appendChild(createHtmlEl("h4", "geo-title", grp.title || "英語題組短文"));
      pTop.appendChild(pTitleGrp);

      // 純 SVG 線索進度點
      const clueTrack = createHtmlEl("div", "hunter-clue-track");
      clueTrack.appendChild(createHtmlEl("span", "geo-info-detail", "本篇線索："));
      grp.questions.forEach((_item, idx) => {
        const pipState = idx < qInGroupIdx ? "solved" : idx === qInGroupIdx ? "current" : "locked";
        clueTrack.appendChild(this._createCluePipSvg(pipState));
      });
      pTop.appendChild(clueTrack);
      passageCard.appendChild(pTop);

      // 若為聽力題組，提供雙人對話播放器與逐字稿切換
      if (Array.isArray(grp.audioScript) && grp.audioScript.length > 0) {
        const audioBar = createHtmlEl("div", "eng-audio-bar");
        const aBtns = createHtmlEl("div", "geo-layer-group");
        const playDlg = createHtmlEl("button", "eng-audio-btn", "播放題組雙人對話");
        playDlg.type = "button";
        playDlg.addEventListener("click", () => {
          engAudio.speakDialogue(grp.audioScript);
        });
        aBtns.appendChild(playDlg);

        const slowDlg = createHtmlEl("button", "eng-audio-btn", "0.8x 慢速播放");
        slowDlg.type = "button";
        slowDlg.addEventListener("click", () => {
          const prevRate = engAudio.getState().rate;
          engAudio.setRate(0.8);
          engAudio.speakDialogue(grp.audioScript, {
            onComplete: () => engAudio.setRate(prevRate)
          });
        });
        aBtns.appendChild(slowDlg);

        const trBtn = createHtmlEl("button", "geo-layer-btn", showTranscript ? "隱藏對話逐字稿" : "查看對話逐字稿");
        trBtn.type = "button";
        trBtn.dataset.active = String(showTranscript);
        trBtn.addEventListener("click", () => {
          showTranscript = !showTranscript;
          draw();
        });
        aBtns.appendChild(trBtn);
        audioBar.appendChild(aBtns);
        passageCard.appendChild(audioBar);

        if (showTranscript || submitted) {
          const trBox = createHtmlEl("div", "diagram-info-box");
          grp.audioScript.forEach((turn) => {
            const spk = turn.speaker === "W" ? "Woman" : turn.speaker === "M" ? "Man" : turn.speaker;
            trBox.appendChild(createHtmlEl("p", "", `${spk}: ${turn.text}`));
          });
          passageCard.appendChild(trBox);
        }
      }

      if (grp.passage) {
        const passageBody = createHtmlEl("div", "eng-paragraph-box");
        String(grp.passage)
          .split(/\n+/)
          .filter(Boolean)
          .forEach((paraLine) => {
            passageBody.appendChild(createHtmlEl("p", "", paraLine));
          });
        passageCard.appendChild(passageBody);
      }

      const visualEl = this._renderHunterVisual(grp.visual);
      if (visualEl) {
        passageCard.appendChild(visualEl);
      }
      root.appendChild(passageCard);

      // 題目作答區
      const qStage = createHtmlEl("div", "game-stage");
      qStage.appendChild(createHtmlEl("span", "eng-pos-badge", `線索 ${qInGroupIdx + 1} / ${grp.questions.length} ・ ${q.unitName || q.unitId || "英語素養"}`));
      qStage.appendChild(createHtmlEl("h4", "game-question-stem", q.stem));

      const handlePick = (chosenKey) => {
        if (submitted) return;
        selectedKey = chosenKey;
        submitted = true;
        totalCluesAnswered += 1;
        const isOk = chosenKey === q.answer;
        if (isOk) {
          cluesSolved += 1;
          combo += 1;
          maxCombo = Math.max(maxCombo, combo);
        } else {
          combo = 0;
        }
        const res = this.gamification.awardAnswer({
          isCorrect: isOk,
          subject: "english",
          grade: q.grade || 8,
          unitId: q.unitId || "eng-reading",
          questionId: q.id,
          userChoice: chosenKey,
          combo,
          radarDimension: grp.groupMode === "listening_talk" ? "eng_listening" : "eng_reading",
          reason: "英語題組線索獵人"
        });
        earnedSessionXp += res.earnedXp;
        draw();
      };

      qStage.appendChild(
        createFourColorChoiceGrid(q.options || [], {
          selectedKey,
          answerKey: q.answer,
          submitted,
          onSelect: handlePick
        })
      );

      const advanceHunter = () => {
        selectedKey = null;
        submitted = false;
        if (qInGroupIdx + 1 < grp.questions.length) {
          qInGroupIdx += 1;
        } else {
          groupsCracked += 1;
          earnedSessionXp += 30;
          this.gamification.grantBonusXP(30, `破解英語題組：${grp.title}`, { completedAny: true });
          gIdx += 1;
          qInGroupIdx = 0;
          showTranscript = false;
          if (gIdx >= runGroups.length) {
            this._clearTimersAndChildren();
            phase = "done";
          }
        }
        draw();
      };

      if (!submitted) {
        this._cleanupKeyFn = attachDigitShortcuts(handlePick);
      } else {
        const isOk = selectedKey === q.answer;
        const fb = createHtmlEl("div", "eng-feedback-item");
        fb.dataset.severity = isOk ? "tip" : "error";
        fb.appendChild(createHtmlEl("strong", "", isOk ? "線索解鎖成功！" : `線索誤判，正解為 (${q.answer})`));
        fb.appendChild(createHtmlEl("p", "", q.explanation || ""));
        const nextLabel = qInGroupIdx + 1 < grp.questions.length
          ? "解鎖下一條線索 (Enter)"
          : gIdx + 1 < runGroups.length
            ? "破解本題組 (+30 XP) 並前往下一篇 (Enter)"
            : "完成狩獵結算 (Enter)";
        const nextBtn = createHtmlEl("button", "btn btn-turquoise btn-3d", nextLabel);
        nextBtn.type = "button";
        nextBtn.addEventListener("click", advanceHunter);
        fb.appendChild(nextBtn);
        qStage.appendChild(fb);

        const enterFn = (ev) => {
          if (ev.key === "Enter") {
            ev.preventDefault();
            advanceHunter();
          }
        };
        window.addEventListener("keydown", enterFn);
        this._cleanupKeyFn = () => window.removeEventListener("keydown", enterFn);
      }

      root.appendChild(qStage);
      this.container.appendChild(root);
    };

    draw();
    this._loadEngPassageHunterGroups().then((groups) => {
      if (destroyedLocal) return;
      allGroups = groups;
      loading = false;
      draw();
    });
  }

  destroy() {
    this._clearTimersAndChildren();
    if (this.container) {
      this.container.innerHTML = "";
    }
  }
}
