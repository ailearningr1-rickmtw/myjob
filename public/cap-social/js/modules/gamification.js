/**
 * 遊戲化學習引擎與素養能力分析模組
 * 匯出：GamificationService, RadarChartWidget, ChallengeRunner
 * 規範：純靜態 ES6 模組、零 Inline CSS、純 SVG 與語意化 DOM、繁體中文（台灣）
 */

import { GeoMapExplorer } from "./geoVisuals.js";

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

export const BADGE_CATALOG = [
  { id: "first_step", name: "初試啼聲", category: "啟程", desc: "完成首次單元學習或測驗作答。", shape: "diamond" },
  { id: "combo_5", name: "連擊五連星", category: "連擊", desc: "在闖關或搶答中達成 5 連擊。", shape: "star5" },
  { id: "combo_10", name: "思緒如泉湧", category: "連擊", desc: "在闖關或搶答中達成 10 連擊。", shape: "crown" },
  { id: "geo_navigator", name: "經緯無雙", category: "地理", desc: "地理探險定位賽獲得三星評價。", shape: "compass" },
  { id: "hist_detective", name: "斷代神探", category: "歷史", desc: "歷史時空斷代偵探獲得三星評價。", shape: "scroll" },
  { id: "card_master", name: "記憶領航者", category: "記憶", desc: "知識翻轉卡片累計記熟 20 張。", shape: "cards" },
  { id: "mistake_slayer", name: "錯題終結者", category: "複習", desc: "於錯題本成功複習並克服 10 道錯題。", shape: "shield" },
  { id: "cap_warrior", name: "模擬實戰家", category: "會考", desc: "完成至少 1 次完整仿會考模擬考。", shape: "medal" },
  { id: "cap_a_plus", name: "精熟頂尖", category: "榮耀", desc: "模擬考成績達到 A、A+ 或 A++ 等級。", shape: "seal" }
];

const BUILTIN_GEO_EXPLORER_MISSION = {
  mapScope: "taiwan",
  regions: [
    { id: "taipei", name: "台北盆地", pin: { x: 422, y: 92 }, category: "地形" },
    { id: "keelung", name: "基隆海岸", pin: { x: 446, y: 78 }, category: "氣候" },
    { id: "yushan", name: "玉山與中央山脈", pin: { x: 404, y: 235 }, category: "地形" },
    { id: "jianan", name: "嘉南平原", pin: { x: 332, y: 288 }, category: "農業" },
    { id: "hualien", name: "花東縱谷", pin: 440, y: 270, pinObj: { x: 440, y: 270 }, category: "板塊" },
    { id: "kaohsiung", name: "高雄港埠", pin: { x: 348, y: 372 }, category: "產業" },
    { id: "penghu", name: "澎湖群島", pin: { x: 238, y: 262 }, category: "離島" }
  ].map((r) => ({ ...r, pin: r.pinObj || r.pin })),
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

/* ==========================================================================
 * 1. GamificationService：XP、等級、熟練度、徽章、雷達分數與錯題本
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

  /**
   * 取得目前狀態物件
   * @returns {Object}
   */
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
      cardsMastered: 0
    };
  }

  /**
   * 計算 XP 所屬等級與進度百分比
   * @param {number} xp
   */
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

  /**
   * 自動推斷試題所屬六角能力維度
   * @param {Object} question
   * @returns {string}
   */
  inferRadarDimension(question) {
    if (!question) return "civic_lit";
    if (question.radarDimension && RADAR_DIMENSIONS.some((d) => d.id === question.radarDimension)) {
      return question.radarDimension;
    }
    const subj = String(question.subject || "").toLowerCase();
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

  /**
   * 計算六大素養維度雷達分數（0-100）
   * @param {Object} [customState]
   * @returns {Array<{id: string, label: string, score: number, answered: number, correct: number}>}
   */
  getRadarScores(customState) {
    const st = customState || this.getState();
    const stats = st.dimensionStats || {};
    return RADAR_DIMENSIONS.map((dim) => {
      const entry = stats[dim.id] || { total: 0, correct: 0 };
      const total = Number(entry.total) || 0;
      const correct = Number(entry.correct) || 0;
      if (total === 0) {
        return { id: dim.id, label: dim.label, score: 20, answered: 0, correct: 0 };
      }
      // 基礎 20 分 + 正確率與樣本信心加權，最高 100 分
      const accuracy = correct / total;
      const confidence = Math.min(1, total / 6);
      const score = Math.round(20 + accuracy * 80 * (0.45 + 0.55 * confidence));
      return { id: dim.id, label: dim.label, score: Math.min(100, Math.max(15, score)), answered: total, correct };
    });
  }

  /**
   * 計算單元熟練度（閱讀 30% + 答題 70%）
   * @param {Object} entry
   */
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

  /**
   * 記錄單題作答（加 XP、更新熟練度、更新連擊、錯題自動收入錯題本、檢查徽章）
   * @param {Object} payload
   */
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
      } else if (questionId && typeof this.stateManager.addOrUpdateMistake === "function") {
        this.stateManager.addOrUpdateMistake({
          questionId,
          subject: subject || "geography",
          grade: grade || 7,
          unitId: unitId || "",
          userChoice
        });
      }
    }

    this.evaluateBadges({ combo });
    return { earnedXp };
  }

  /**
   * 記錄單題作答履歷於 state.questionHistory
   * @param {string} questionId
   * @param {boolean} isCorrect
   */
  recordQuestionAttempt(questionId, isCorrect) {
    if (!questionId || !this.stateManager || typeof this.stateManager.updateState !== "function") return;
    this.recordBatchQuestionAttempts([{ questionId, isCorrect }]);
  }

  /**
   * 批次記錄多題作答履歷並更新最近一次測驗題號（避免多回連續重複）
   * @param {Array<{questionId: string, isCorrect: boolean}>} entries
   * @param {Array<string>|null} [recentPaperIds]
   */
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

  /**
   * 統計指定題庫集合的作答覆蓋率與掌握比例
   * @param {Array<Object>} questions
   */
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

  /**
   * 智慧優先抽題排序器：優先抽取「曾答錯」與「尚未作答」題目，並避開近期剛考過題號
   * @param {Array<Object>} questions
   * @param {Object} [opts]
   * @returns {Array<Object>}
   */
  selectSmartQuestions(questions, opts = {}) {
    const list = Array.isArray(questions) ? [...questions] : [];
    if (list.length === 0) return [];

    const {
      count = list.length,
      priorityMode = "smart", // "smart" | "unseen_only" | "wrong_only" | "random"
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

    // 依優先級分桶：0=錯題(非近期) 1=未作答(非近期) 2=錯題(近期) 3=未作答(近期) 4=已掌握(非近期,依最久未練) 5=已掌握(近期)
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

  /**
   * 給予探索或闖關獎勵並檢查徽章
   * @param {number} amount
   * @param {string} reason
   * @param {Object} [badgeContext]
   */
  grantBonusXP(amount, reason, badgeContext = {}) {
    if (this.stateManager && typeof this.stateManager.addXP === "function" && amount > 0) {
      this.stateManager.addXP(amount, reason);
    }
    this.evaluateBadges(badgeContext);
  }

  /**
   * 檢查並解鎖符合條件之成就徽章
   * @param {Object} context
   */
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

    return newlyUnlocked;
  }

  /**
   * 建構純 SVG 徽章圖示
   * @param {string} shape
   * @returns {SVGElement}
   */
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

  /**
   * 渲染個人成就徽章牆
   * @param {HTMLElement} container
   */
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

  /**
   * 渲染智慧錯題本與一鍵複習介面
   * @param {HTMLElement} container
   * @param {Object} opts - { questions: Array<Object>, onNavigate }
   */
  renderMistakeNotebook(container, opts = {}) {
    if (!container) return;
    const allQuestions = Array.isArray(opts.questions) ? opts.questions : [];
    const qMap = new Map(allQuestions.map((q) => [q.id, q]));

    let filterSubject = "all";
    let filterStatus = "pending"; // "pending" | "cleared" | "all"
    let reviewQueue = [];
    let reviewIdx = 0;
    let reviewSelected = null;
    let reviewSubmitted = false;

    const draw = () => {
      container.innerHTML = "";
      const st = this.getState();
      const mistakes = Array.isArray(st.mistakeBook) ? st.mistakeBook : [];

      // 若處於錯題複習作答模式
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

        const optList = createHtmlEl("div", "game-options-list");
        (q.options || []).forEach((opt) => {
          const btn = createHtmlEl("button", "game-option-btn", `(${opt.key}) ${opt.text}`);
          btn.type = "button";
          if (reviewSubmitted) {
            if (opt.key === q.answer) btn.dataset.judge = "correct";
            else if (opt.key === reviewSelected) btn.dataset.judge = "wrong";
          } else {
            btn.dataset.selected = String(reviewSelected === opt.key);
          }
          btn.disabled = reviewSubmitted;
          btn.addEventListener("click", () => {
            if (reviewSubmitted) return;
            reviewSelected = opt.key;
            reviewSubmitted = true;
            const isOk = opt.key === q.answer;
            if (this.stateManager && typeof this.stateManager.recordMistakeReview === "function") {
              this.stateManager.recordMistakeReview(q.id, isOk);
            }
            this.recordQuestionAttempt(q.id, isOk);
            if (isOk) {
              this.grantBonusXP(20, "錯題複習答對");
            }
            draw();
          });
          optList.appendChild(btn);
        });
        card.appendChild(optList);

        if (reviewSubmitted) {
          const isOk = reviewSelected === q.answer;
          const fb = createHtmlEl("div", "diagram-info-box");
          fb.appendChild(createHtmlEl("strong", "", isOk ? "答對了！本題克服進度推進。" : `答錯了，正確答案為 (${q.answer})，連續答對歸零。`));
          fb.appendChild(createHtmlEl("p", "", q.explanation || ""));
          const nextBtn = createHtmlEl("button", "geo-layer-btn", reviewIdx + 1 < reviewQueue.length ? "下一題錯題" : "完成本次複習");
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

      // 錯題清單總覽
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
        { id: "history", label: "歷史" }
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
        const startBtn = createHtmlEl("button", "geo-layer-btn", "開始錯題重練");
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
          const subjLabel = item.subject === "history" ? "歷史" : "地理";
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
 * 2. RadarChartWidget：純 SVG 六角形社會科能力雷達圖
 * ========================================================================== */
export class RadarChartWidget {
  /**
   * @param {HTMLElement} container
   * @param {Object} [options]
   */
  constructor(container, options = {}) {
    this.container = container;
    this.options = options;
    this.gamification = options.gamification || new GamificationService(options.stateManager, options);
  }

  render() {
    if (!this.container) return;
    this.container.innerHTML = "";

    const scores = Array.isArray(this.options.data?.scores)
      ? this.options.data.scores
      : this.gamification.getRadarScores();

    const wrap = createHtmlEl("div", "radar-widget");
    const size = 380;
    const cx = size / 2;
    const cy = size / 2;
    const radius = 120;
    const n = scores.length;

    const svg = createSvgEl("svg", {
      class: "radar-svg",
      viewBox: `0 0 ${size} ${size}`,
      role: "img",
      "aria-label": "社會科六維度能力雷達圖"
    });

    const getPoint = (idx, pct) => {
      const angle = (Math.PI * 2 * idx) / n - Math.PI / 2;
      const r = (pct / 100) * radius;
      return {
        x: cx + r * Math.cos(angle),
        y: cy + r * Math.sin(angle)
      };
    };

    // 5 層同心六角格網
    [20, 40, 60, 80, 100].forEach((ring) => {
      const pts = scores.map((_, idx) => {
        const p = getPoint(idx, ring);
        return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
      }).join(" ");
      svg.appendChild(createSvgEl("polygon", { class: "radar-grid", points: pts }));
    });

    // 放射軸線與標籤
    scores.forEach((dim, idx) => {
      const outer = getPoint(idx, 100);
      svg.appendChild(createSvgEl("line", { class: "radar-axis", x1: cx, y1: cy, x2: outer.x, y2: outer.y }));

      const lblPos = getPoint(idx, 122);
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

    // 能力數據多邊形
    const dataPts = scores.map((dim, idx) => {
      const p = getPoint(idx, dim.score);
      return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
    }).join(" ");
    svg.appendChild(createSvgEl("polygon", { class: "radar-polygon", points: dataPts }));

    scores.forEach((dim, idx) => {
      const p = getPoint(idx, dim.score);
      svg.appendChild(createSvgEl("circle", { class: "radar-dot", cx: p.x, cy: p.y, r: 4.5 }));
    });

    wrap.appendChild(svg);

    // 能力維度數值斑馬紋明細表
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

/* ==========================================================================
 * 3. ChallengeRunner：四大遊戲化學習關卡執行器
 * 模式：geo_explorer | hist_detective | speed_combo | flashcard_memory
 * ========================================================================== */
export class ChallengeRunner {
  /**
   * @param {HTMLElement} container
   * @param {Object} [options]
   */
  constructor(container, options = {}) {
    this.container = container;
    this.options = options;
    this.data = options.data || {};
    this.mode = options.mode || "hub";
    this.stateManager = options.stateManager || null;
    this.gamification = options.gamification || new GamificationService(this.stateManager, options);
    this._timerId = null;
    this._childWidgets = [];
    this._session = null;
  }

  _clearTimersAndChildren() {
    if (this._timerId !== null) {
      clearInterval(this._timerId);
      this._timerId = null;
    }
    this._childWidgets.forEach((w) => {
      if (w && typeof w.destroy === "function") w.destroy();
    });
    this._childWidgets = [];
  }

  _getAllLessons() {
    const geo = Array.isArray(this.data.geographyLessons) ? this.data.geographyLessons : [];
    const hist = Array.isArray(this.data.historyLessons) ? this.data.historyLessons : [];
    return [...geo, ...hist];
  }

  _getAllQuestions() {
    const geo = Array.isArray(this.data.geographyQuestions) ? this.data.geographyQuestions : [];
    const hist = Array.isArray(this.data.historyQuestions) ? this.data.historyQuestions : [];
    return [...geo, ...hist];
  }

  render() {
    if (!this.container) return;
    this._clearTimersAndChildren();
    this.container.innerHTML = "";

    const validModes = ["geo_explorer", "hist_detective", "speed_combo", "flashcard_memory"];
    if (!validModes.includes(this.mode)) {
      this._renderHub();
      return;
    }

    if (this.mode === "geo_explorer") this._startGeoExplorer();
    else if (this.mode === "hist_detective") this._startHistDetective();
    else if (this.mode === "speed_combo") this._startSpeedCombo();
    else if (this.mode === "flashcard_memory") this._startFlashcardMemory();
  }

  _renderHub() {
    const root = createHtmlEl("div", "challenge-hub");
    const modes = [
      {
        id: "geo_explorer",
        title: "地理探險定位賽",
        tag: "空間定位與地圖判讀",
        desc: "根據台灣地形、氣候與產業線索，在互動 SVG 地圖上精準定位目標區域，考驗空間敏銳度。"
      },
      {
        id: "hist_detective",
        title: "歷史時空斷代偵探",
        tag: "史料推理與年代判定",
        desc: "閱讀歷史文獻殘頁與條約線索，推斷所屬歷史時期與關鍵因果轉折，奪取三星榮譽。"
      },
      {
        id: "speed_combo",
        title: "限時連擊搶答賽",
        tag: "90秒極速反應挑戰",
        desc: "90秒限時社會科快問快答，連續答對累積連擊倍率，衝刺經驗值與連擊徽章。"
      },
      {
        id: "flashcard_memory",
        title: "知識卡片翻轉記憶",
        tag: "間隔重複記憶訓練",
        desc: "翻轉課綱核心概念卡，依熟練程度標記需再複習或已記熟，扎實建立考前記憶庫。"
      }
    ];

    const grid = createHtmlEl("div", "challenge-mode-grid");
    for (const m of modes) {
      const card = createHtmlEl("article", "challenge-mode-card");
      card.appendChild(createHtmlEl("span", "geo-info-tag", m.tag));
      card.appendChild(createHtmlEl("h4", "challenge-mode-title", m.title));
      card.appendChild(createHtmlEl("p", "challenge-mode-desc", m.desc));
      const btn = createHtmlEl("button", "geo-layer-btn", "進入關卡挑戰");
      btn.type = "button";
      btn.dataset.active = "true";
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

  /* ---------- 模式一：地理探險定位賽 ---------- */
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
        const summary = createHtmlEl("div", "game-stage");
        summary.appendChild(createHtmlEl("h4", "", passed ? `探險任務完成！獲得 ${stars} 星評價` : "體力耗盡，探險暫停"));
        summary.appendChild(createHtmlEl("p", "", `答對關卡：${score} / ${tasks.length} ｜ 剩餘體力：${hearts} ｜ 獲得獎勵：+${bonusXp} XP`));
        const retryBtn = createHtmlEl("button", "geo-layer-btn", "再次挑戰");
        retryBtn.type = "button";
        retryBtn.dataset.active = "true";
        retryBtn.addEventListener("click", () => this._startGeoExplorer());
        summary.appendChild(retryBtn);
        root.appendChild(summary);
        this.container.appendChild(root);
        return;
      }

      const task = tasks[idx];
      const hud = createHtmlEl("div", "game-hud");
      hud.appendChild(createHtmlEl("span", "", `第 ${idx + 1} / ${tasks.length} 關`));
      hud.appendChild(createHtmlEl("span", "game-hearts", `剩餘體力：${hearts} / 3`));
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
          const nextBtn = createHtmlEl("button", "geo-layer-btn", idx + 1 < tasks.length ? "前往下一站" : "檢視探險結算");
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
          hud.querySelector(".game-hearts").textContent = `剩餘體力：${hearts} / 3`;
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

  /* ---------- 模式二：歷史時空斷代偵探 ---------- */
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
        const summary = createHtmlEl("div", "game-stage");
        summary.appendChild(createHtmlEl("h4", "", `斷代偵探結案！獲得 ${stars} 星評價`));
        summary.appendChild(createHtmlEl("p", "", `成功破案：${correctCount} / ${cases.length} 件史料 ｜ 獲得獎勵：+${bonusXp} XP`));
        const retryBtn = createHtmlEl("button", "geo-layer-btn", "重新挑戰偵探案件");
        retryBtn.type = "button";
        retryBtn.dataset.active = "true";
        retryBtn.addEventListener("click", () => this._startHistDetective());
        summary.appendChild(retryBtn);
        root.appendChild(summary);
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
      const optList = createHtmlEl("div", "game-options-list");
      item.options.forEach((opt) => {
        const btn = createHtmlEl("button", "game-option-btn", `(${opt.key}) ${opt.text}`);
        btn.type = "button";
        if (submitted) {
          if (opt.key === item.answer) btn.dataset.judge = "correct";
          else if (opt.key === selectedKey) btn.dataset.judge = "wrong";
        } else {
          btn.dataset.selected = String(selectedKey === opt.key);
        }
        btn.disabled = submitted;
        btn.addEventListener("click", () => {
          if (submitted) return;
          selectedKey = opt.key;
          submitted = true;
          const isOk = opt.key === item.answer;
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
        });
        optList.appendChild(btn);
      });
      stage.appendChild(optList);

      if (submitted) {
        const isOk = selectedKey === item.answer;
        const fb = createHtmlEl("div", "diagram-info-box");
        fb.appendChild(createHtmlEl("strong", "", isOk ? "斷代正確！" : `判斷有誤，正確選項為 (${item.answer})。`));
        fb.appendChild(createHtmlEl("p", "", item.explanation));
        const nextBtn = createHtmlEl("button", "geo-layer-btn", idx + 1 < cases.length ? "偵辦下一件史料" : "檢視結案報告");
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

  /* ---------- 模式三：限時連擊搶答 ---------- */
  _startSpeedCombo() {
    let subjectFilter = "all";
    let gradeFilter = "all";
    let phase = "setup"; // "setup" | "running" | "result"
    let pool = [];
    let qIdx = 0;
    let timeLeft = 90;
    let combo = 0;
    let maxCombo = 0;
    let correctCount = 0;
    let totalAnswered = 0;
    let earnedSessionXp = 0;
    let sessionSeenIds = new Set();

    const getEligiblePool = () => {
      const all = this._getAllQuestions().filter((q) => {
        if (subjectFilter !== "all" && q.subject !== subjectFilter) return false;
        if (gradeFilter !== "all" && Number(q.grade) !== Number(gradeFilter)) return false;
        return q.type === "single" || !q.passage;
      });
      return all.length > 0 ? all : this._getAllQuestions();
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
      }
      this.container.innerHTML = "";
      const root = createHtmlEl("div", "challenge-stage-wrap");
      root.appendChild(this._buildModeHeader("限時連擊搶答賽"));

      if (phase === "setup") {
        const eligible = getEligiblePool();
        const cov = this.gamification.getPoolCoverageStats(eligible);
        const card = createHtmlEl("div", "game-stage");
        card.appendChild(createHtmlEl("h4", "", "選擇搶答科目與年級範圍（限時 90 秒・優先抽取未作答與錯題）"));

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
          { id: "all", label: "社會混合（地理＋歷史）" },
          { id: "geography", label: "地理科專場" },
          { id: "history", label: "歷史科專場" }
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

        const goBtn = createHtmlEl("button", "geo-layer-btn", "開始 90 秒搶答");
        goBtn.type = "button";
        goBtn.dataset.active = "true";
        goBtn.addEventListener("click", startRound);
        card.appendChild(goBtn);
        root.appendChild(card);
        this.container.appendChild(root);
        return;
      }

      if (phase === "result") {
        this.gamification.grantBonusXP(0, "限時連擊搶答結算", { combo: maxCombo, completedAny: true });
        const acc = totalAnswered > 0 ? Math.round((correctCount / totalAnswered) * 100) : 0;
        const card = createHtmlEl("div", "game-stage");
        card.appendChild(createHtmlEl("h4", "", "限時搶答時間到！戰績結算"));
        card.appendChild(
          createHtmlEl(
            "p",
            "",
            `共作答 ${totalAnswered} 題 ｜ 答對 ${correctCount} 題（正確率 ${acc}%）｜ 最高連擊 ${maxCombo} ｜ 本回合獲得 +${earnedSessionXp} XP`
          )
        );
        const againBtn = createHtmlEl("button", "geo-layer-btn", "再挑戰一回合");
        againBtn.type = "button";
        againBtn.dataset.active = "true";
        againBtn.addEventListener("click", startRound);
        card.appendChild(againBtn);
        root.appendChild(card);
        this.container.appendChild(root);
        return;
      }

      // 進行中畫面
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
      stage.appendChild(createHtmlEl("span", "geo-info-tag", `${q.subject === "history" ? "歷史" : "地理"} ・ ${q.unitName || q.unitId}`));
      stage.appendChild(createHtmlEl("h4", "game-question-stem", q.stem));

      const optList = createHtmlEl("div", "game-options-list");
      (q.options || []).forEach((opt) => {
        const btn = createHtmlEl("button", "game-option-btn", `(${opt.key}) ${opt.text}`);
        btn.type = "button";
        btn.addEventListener("click", () => {
          totalAnswered += 1;
          const isOk = opt.key === q.answer;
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
            userChoice: opt.key,
            combo,
            radarDimension: q.radarDimension,
            reason: "限時連擊搶答"
          });
          earnedSessionXp += res.earnedXp;
          qIdx += 1;
          draw();
        });
        optList.appendChild(btn);
      });
      stage.appendChild(optList);
      root.appendChild(stage);
      this.container.appendChild(root);
    };

    draw();
  }

  /* ---------- 模式四：知識卡片翻轉記憶 ---------- */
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
          { id: "all", label: "社會全科" },
          { id: "geography", label: "地理精選" },
          { id: "history", label: "歷史精選" }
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

        const doneBox = createHtmlEl("div", "game-stage");
        doneBox.appendChild(createHtmlEl("h4", "", "恭喜！本組知識卡片已全部記熟！"));
        doneBox.appendChild(createHtmlEl("p", "", `本次完成 ${masteredCount} 張核心卡片記憶，獲得 +60 XP！`));
        const restartBtn = createHtmlEl("button", "geo-layer-btn", "重新抽選一組卡片");
        restartBtn.type = "button";
        restartBtn.dataset.active = "true";
        restartBtn.addEventListener("click", () => {
          buildQueue();
          draw();
        });
        doneBox.appendChild(restartBtn);
        root.appendChild(doneBox);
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
      const againBtn = createHtmlEl("button", "geo-layer-btn", "需再複習（稍後重現）");
      againBtn.type = "button";
      againBtn.addEventListener("click", () => {
        const current = queue.shift();
        queue.push(current);
        flipped = false;
        draw();
      });

      const gotItBtn = createHtmlEl("button", "geo-layer-btn", "已記熟（完成本卡）");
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

  destroy() {
    this._clearTimersAndChildren();
    if (this.container) {
      this.container.innerHTML = "";
    }
  }
}
