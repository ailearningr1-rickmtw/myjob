/**
 * 仿 108–115 台灣國中教育會考模擬評量引擎（支援社會科與英語科全真聽讀）
 * 匯出：MockExamEngine, calculateCapGrade
 * 規範：純靜態 ES6 模組、零 Inline CSS、純 SVG 與語意化 DOM、繁體中文（台灣）
 */

import { GeoMapExplorer, ClimateChartWidget, GeoDiagramWidget } from "./geoVisuals.js";
import { SourceCardViewer } from "./histVisuals.js";
import { GamificationService, ENG_RADAR_DIMENSIONS, CHOICE_COLOR_MAP, attachDigitShortcuts } from "./gamification.js";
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

/**
 * 仿 108–115 國中教育會考社會科模擬等級換算
 * @param {number} correctCount
 * @param {number} totalCount
 * @returns {{ grade: string, label: string, accuracyPct: number, summary: string }}
 */
export function calculateCapGrade(correctCount, totalCount) {
  let accuracyPct = 0;
  if (typeof totalCount === "number" && totalCount > 0) {
    accuracyPct = (Number(correctCount) / totalCount) * 100;
  } else if (typeof correctCount === "number" && totalCount === undefined) {
    accuracyPct = Number(correctCount);
  }
  const pct = Math.round(accuracyPct * 10) / 10;

  if (pct >= 94) {
    return { grade: "A++", label: "精熟頂尖", accuracyPct: pct, summary: "表現極為優異，具備高度素養整合與圖表推論能力。" };
  }
  if (pct >= 89) {
    return { grade: "A+", label: "精熟優秀", accuracyPct: pct, summary: "觀念扎實穩健，僅少數高階跨單元細節可再精進。" };
  }
  if (pct >= 82) {
    return { grade: "A", label: "精熟", accuracyPct: pct, summary: "已達精熟門檻，建議針對錯題單元複習即可衝刺 A++。" };
  }
  if (pct >= 70) {
    return { grade: "B++", label: "基礎穩固", accuracyPct: pct, summary: "基礎觀念穩固，加強題組史料與圖表轉譯即可突破至 A 級。" };
  }
  if (pct >= 56) {
    return { grade: "B+", label: "基礎良好", accuracyPct: pct, summary: "掌握多數核心概念，建議回顧弱點單元並重練錯題本。" };
  }
  if (pct >= 38) {
    return { grade: "B", label: "基礎", accuracyPct: pct, summary: "具備基本概念，需系統性複習各年級重點表格與時間軸。" };
  }
  return { grade: "C", label: "待加強", accuracyPct: pct, summary: "建議從國七至國九基礎單元卡片與互動圖表重新打底。" };
}

export class MockExamEngine {
  /**
   * @param {HTMLElement} container
   * @param {Object} [options]
   */
  constructor(container, options = {}) {
    this.container = container;
    this.options = options;
    this.data = options.data || {};
    this.mode = options.mode || "lobby";
    this.stateManager = options.stateManager || null;
    this.gamification = options.gamification || new GamificationService(this.stateManager, options);
    this.audio = options.audioService || engAudio;
    this.onNavigate = options.onNavigate || null;

    this._timerId = null;
    this._childWidgets = [];
    this._cleanupKeyFn = null;
    this._audioPlayCounts = new Map();
    this._audioStatusText = "";
    this._revealedScripts = new Set();

    // 測驗狀態
    this.phase = options.mode && options.mode !== "lobby" && options.mode !== "custom" ? "setup_quick" : "lobby";
    this.samplingStrategy = "smart"; // "smart"（未作答／曾答錯優先且不重複）| "random"
    this.examConfig = {
      mode: options.mode || "full_cap",
      subject: String(options.mode || "").startsWith("english") ? "english" : "all",
      grades: [7, 8, 9],
      selectedUnitIds: [],
      examYear: options.yearFilter || "all",
      topicCluster: options.topicFilter || "all",
      customScope: "smart", // "smart" | "unseen_only" | "wrong_only"
      targetCount: 20,
      timed: true,
      durationSeconds: String(options.mode || "").startsWith("english") ? 60 * 60 : 70 * 60
    };
    this.paper = []; // 已組卷試題陣列
    this.groupMap = new Map(); // groupId -> groupMeta
    this.answers = new Map(); // index -> "A"|"B"|"C"|"D"
    this.flagged = new Set(); // index
    this.currentIndex = 0;
    this.remainingSeconds = 70 * 60;
    this.confirmModalOpen = false;
    this.report = null;
    this.reviewFilter = "all"; // "all" | "wrong" | "flagged"
  }

  _clearTimersAndWidgets() {
    if (this._timerId !== null) {
      clearInterval(this._timerId);
      this._timerId = null;
    }
    if (typeof this._cleanupKeyFn === "function") {
      this._cleanupKeyFn();
      this._cleanupKeyFn = null;
    }
    if (this.audio && typeof this.audio.stop === "function") {
      this.audio.stop();
    }
    this._childWidgets.forEach((w) => {
      if (w && typeof w.destroy === "function") w.destroy();
    });
    this._childWidgets = [];
  }

  _getQuestionPool() {
    const geoQ = Array.isArray(this.data.geographyQuestions) ? this.data.geographyQuestions : [];
    const histQ = Array.isArray(this.data.historyQuestions) ? this.data.historyQuestions : [];
    const engQ = Array.isArray(this.data.englishQuestions) ? this.data.englishQuestions : [];
    const geoGroups = Array.isArray(this.data.geographyGroups) ? this.data.geographyGroups : [];
    const histGroups = Array.isArray(this.data.historyGroups) ? this.data.historyGroups : [];
    const engGroups = Array.isArray(this.data.englishGroups) ? this.data.englishGroups : [];

    this.groupMap.clear();
    [...geoGroups, ...histGroups, ...engGroups].forEach((g) => {
      if (g && g.groupId) this.groupMap.set(g.groupId, g);
    });
    return [...geoQ, ...histQ, ...engQ];
  }

  _getAllLessons() {
    const geo = Array.isArray(this.data.geographyLessons) ? this.data.geographyLessons : [];
    const hist = Array.isArray(this.data.historyLessons) ? this.data.historyLessons : [];
    const eng = Array.isArray(this.data.englishLessons) ? this.data.englishLessons : [];
    return [...geo, ...hist, ...eng];
  }

  _shuffle(arr) {
    const copy = [...arr];
    for (let i = copy.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  /**
   * 依模式、智慧優先抽題策略與題組完整性進行組卷
   */
  _assemblePaper(config) {
    const all = this._getQuestionPool();
    const cov = this.gamification.getPoolCoverageStats(all);
    const st = this.gamification.getState();
    const recentSet = new Set(Array.isArray(st.recentExamQuestionIds) ? st.recentExamQuestionIds : []);
    const strategy = config.strategy || this.samplingStrategy || "smart";

    const isListeningItem = (q) => {
      const sec = String(q.examSection || "").toLowerCase();
      const grp = q.groupId ? this.groupMap.get(q.groupId) : null;
      return sec.startsWith("listening_") || Boolean(q.audioPrompt) || Boolean(grp && Array.isArray(grp.audioScript) && grp.audioScript.length > 0);
    };

    let eligible = all.filter((q) => {
      if (config.mode === "full_cap" && q.subject === "english") return false;
      if (config.mode === "subject_geo" && q.subject !== "geography") return false;
      if (config.mode === "subject_hist" && q.subject !== "history") return false;
      if (config.mode === "english_full" && q.subject !== "english") return false;
      if (config.mode === "english_listening" && (q.subject !== "english" || !isListeningItem(q))) return false;
      if (config.mode === "english_reading" && (q.subject !== "english" || isListeningItem(q))) return false;
      if (config.mode === "english_past") {
        if (q.subject !== "english") return false;
        if (config.examYear && config.examYear !== "all" && String(q.examYear || "") !== String(config.examYear)) {
          return false;
        }
      }
      if (config.mode === "english_topic") {
        if (q.subject !== "english") return false;
        if (config.topicCluster && config.topicCluster !== "all") {
          const clusters = Array.isArray(q.topicCluster) ? q.topicCluster : [q.topicCluster];
          if (!clusters.includes(config.topicCluster)) return false;
        }
        if (Array.isArray(config.grades) && config.grades.length > 0 && !config.grades.includes(Number(q.grade))) {
          return false;
        }
        if (Array.isArray(config.selectedUnitIds) && config.selectedUnitIds.length > 0 && !config.selectedUnitIds.includes(q.unitId)) {
          return false;
        }
      }
      if (config.mode === "custom") {
        if (config.subject === "all" && q.subject === "english") return false;
        if (config.subject !== "all" && q.subject !== config.subject) return false;
        if (Array.isArray(config.grades) && config.grades.length > 0 && !config.grades.includes(Number(q.grade))) {
          return false;
        }
        if (Array.isArray(config.selectedUnitIds) && config.selectedUnitIds.length > 0 && !config.selectedUnitIds.includes(q.unitId)) {
          return false;
        }
      }
      return true;
    });

    if (config.mode === "custom" || config.mode === "english_topic") {
      if (config.customScope === "unseen_only") {
        eligible = eligible.filter((q) => cov.unseenIds.has(q.id));
      } else if (config.customScope === "wrong_only") {
        eligible = eligible.filter((q) => cov.wrongIds.has(q.id));
      }
    }

    if (eligible.length === 0) return [];

    const singles = [];
    const groups = new Map();
    for (const q of eligible) {
      if (q.type === "group" && q.groupId) {
        if (!groups.has(q.groupId)) groups.set(q.groupId, []);
        groups.get(q.groupId).push(q);
      } else {
        singles.push(q);
      }
    }

    // 題組內子題排序
    for (const list of groups.values()) {
      list.sort((a, b) => (Number(a.groupOrder) || 0) - (Number(b.groupOrder) || 0));
    }

    const rawTarget = config.targetCount === "all" ? eligible.length : Number(config.targetCount) || 20;
    const target = Math.min(rawTarget, eligible.length);

    // 依智慧抽題策略排序題組（優先選未作答／曾答錯且非上回剛考過之題組）
    const scoreGroup = (grp) => {
      if (strategy === "random") {
        const recentPenalty = grp.some((q) => recentSet.has(q.id)) ? -100 : 0;
        return recentPenalty + Math.random();
      }
      const wrongCnt = grp.filter((q) => cov.wrongIds.has(q.id)).length;
      const unseenCnt = grp.filter((q) => cov.unseenIds.has(q.id)).length;
      const nonRecent = grp.every((q) => !recentSet.has(q.id)) ? 1000 : 0;
      return nonRecent + wrongCnt * 40 + unseenCnt * 25 + Math.random();
    };

    const orderedGroups = Array.from(groups.values()).sort((a, b) => scoreGroup(b) - scoreGroup(a));
    const orderedSingles = (list) =>
      this.gamification.selectSmartQuestions(list, {
        count: list.length,
        priorityMode: strategy === "random" ? "random" : "smart",
        recentIds: recentSet
      });

    const chosenGroups = [];
    const chosenSingles = [];

    if (config.mode === "english_full") {
      // 英語全真模擬考：先排 Part 1 聽力（單題與對話題組），再排 Part 2 閱讀（單題＋克漏字與閱讀題組）
      const listenSingles = orderedSingles(singles.filter((q) => isListeningItem(q)));
      const readSingles = orderedSingles(singles.filter((q) => !isListeningItem(q)));
      const listenGroups = orderedGroups.filter((g) => isListeningItem(g[0] || {}));
      const readGroups = orderedGroups.filter((g) => !isListeningItem(g[0] || {}));

      const listenBudget = Math.min(Math.round(target * 0.35), listenSingles.length + listenGroups.reduce((a, g) => a + g.length, 0));
      const pickedListen = [];
      for (const s of listenSingles) {
        if (pickedListen.length >= Math.ceil(listenBudget * 0.65)) break;
        pickedListen.push(s);
      }
      for (const grp of listenGroups) {
        if (pickedListen.length + grp.length <= listenBudget + 1) {
          pickedListen.push(...grp);
        }
      }

      const remainingBudget = Math.max(0, target - pickedListen.length);
      const readGroupGoal = Math.floor(remainingBudget * 0.4);
      const pickedReadGroups = [];
      for (const grp of readGroups) {
        if (pickedReadGroups.length + grp.length <= readGroupGoal + 2 && pickedReadGroups.length + grp.length <= remainingBudget) {
          pickedReadGroups.push(...grp);
        }
      }
      const readSingleNeed = Math.max(0, remainingBudget - pickedReadGroups.length);
      const pickedReadSingles = readSingles.slice(0, readSingleNeed);

      const resultPaper = [...pickedListen, ...pickedReadSingles, ...pickedReadGroups];
      const usedSet = new Set(resultPaper.map((q) => q.id));
      for (const s of [...readSingles, ...listenSingles]) {
        if (resultPaper.length >= target) break;
        if (!usedSet.has(s.id)) {
          resultPaper.push(s);
          usedSet.add(s.id);
        }
      }
      return resultPaper;
    }

    if (config.mode === "full_cap") {
      // 完整會考模擬考：先依地理與歷史交錯挑選約 30% 題組，再以 70% 平衡單題補滿至精確 target 題數
      const groupQuota = Math.round(target * 0.32);
      const geoGrps = orderedGroups.filter((g) => g[0]?.subject === "geography");
      const histGrps = orderedGroups.filter((g) => g[0]?.subject === "history");
      const interleavedGrps = [];
      const maxLen = Math.max(geoGrps.length, histGrps.length);
      for (let i = 0; i < maxLen; i += 1) {
        if (geoGrps[i]) interleavedGrps.push(geoGrps[i]);
        if (histGrps[i]) interleavedGrps.push(histGrps[i]);
      }

      for (const grp of interleavedGrps) {
        if (chosenGroups.length + grp.length <= groupQuota + 1 && chosenGroups.length + grp.length <= target) {
          chosenGroups.push(...grp);
        }
      }

      const singleNeed = Math.max(0, target - chosenGroups.length);
      const geoSingles = orderedSingles(singles.filter((q) => q.subject === "geography"));
      const histSingles = orderedSingles(singles.filter((q) => q.subject === "history"));
      const halfNeed = Math.ceil(singleNeed / 2);

      const pickedGeo = geoSingles.slice(0, halfNeed);
      const pickedHist = histSingles.slice(0, singleNeed - pickedGeo.length);
      chosenSingles.push(...pickedGeo, ...pickedHist);

      // 若任一科單題略少，從另一科單題或剩餘題組補足至 target
      const usedIds = new Set([...chosenSingles, ...chosenGroups].map((q) => q.id));
      for (const s of orderedSingles(singles)) {
        if (chosenSingles.length + chosenGroups.length >= target) break;
        if (!usedIds.has(s.id)) {
          chosenSingles.push(s);
          usedIds.add(s.id);
        }
      }
      if (chosenSingles.length + chosenGroups.length < target) {
        for (const grp of interleavedGrps) {
          if (grp.some((q) => usedIds.has(q.id))) continue;
          if (chosenSingles.length + chosenGroups.length + grp.length <= target) {
            chosenGroups.push(...grp);
            grp.forEach((q) => usedIds.add(q.id));
          }
        }
      }
      return [...chosenSingles, ...chosenGroups];
    }

    // 分科與自訂測驗：若為「全部可用題數」深度刷題，涵蓋所有單題與題組
    if (config.targetCount === "all") {
      for (const grp of orderedGroups) chosenGroups.push(...grp);
      chosenSingles.push(...orderedSingles(singles));
      return [...chosenSingles, ...chosenGroups];
    }

    // 分科與指定題數自訂測驗：約 30–35% 題組 + 其餘智慧優先單題
    const groupGoal = Math.floor(target * 0.35);
    let groupCount = 0;
    for (const grp of orderedGroups) {
      if (groupCount + grp.length <= groupGoal + 2 && groupCount + grp.length <= target) {
        chosenGroups.push(...grp);
        groupCount += grp.length;
      }
    }
    const singleNeed = Math.max(0, target - chosenGroups.length);
    chosenSingles.push(...orderedSingles(singles).slice(0, singleNeed));

    // 若單題不足再由剩餘題組補足
    const usedIds = new Set([...chosenSingles, ...chosenGroups].map((q) => q.id));
    if (chosenSingles.length + chosenGroups.length < target) {
      for (const grp of orderedGroups) {
        if (grp.some((q) => usedIds.has(q.id))) continue;
        if (chosenSingles.length + chosenGroups.length + grp.length <= target + 2) {
          chosenGroups.push(...grp);
        }
      }
    }

    return [...chosenSingles, ...chosenGroups];
  }

  _startExam(config) {
    this.examConfig = { ...config };
    this.paper = this._assemblePaper(config);
    if (this.paper.length === 0) {
      if (typeof this.options.onNotify === "function") {
        this.options.onNotify({ title: "查無符合條件試題", message: "請放寬年級或單元篩選條件。", variant: "warning" });
      }
      return;
    }
    this.answers.clear();
    this.flagged.clear();
    this._audioPlayCounts.clear();
    this._audioStatusText = "";
    this._revealedScripts.clear();
    this.currentIndex = 0;
    this.confirmModalOpen = false;
    this.report = null;
    this.remainingSeconds = config.timed ? config.durationSeconds : 0;
    this.phase = "testing";
    this.render();

    if (config.timed) {
      this._timerId = setInterval(() => {
        this.remainingSeconds -= 1;
        this._updateTimerDom();
        if (this.remainingSeconds <= 0) {
          this._submitExam(true);
        }
      }, 1000);
    }
  }

  _formatTime(totalSec) {
    const safe = Math.max(0, totalSec);
    const m = Math.floor(safe / 60);
    const s = safe % 60;
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  }

  _updateTimerDom() {
    const el = this.container ? this.container.querySelector(".exam-timer") : null;
    if (!el) return;
    el.textContent = `剩餘時間 ${this._formatTime(this.remainingSeconds)}`;
    const urgency = this.remainingSeconds <= 60 ? "critical" : this.remainingSeconds <= 300 ? "warning" : "normal";
    el.dataset.urgency = urgency;
  }

  _submitExam(autoTriggered = false) {
    this._clearTimersAndWidgets();
    const total = this.paper.length;
    let correctCount = 0;
    const subjectStats = {
      geography: { label: "地理科", total: 0, correct: 0 },
      history: { label: "歷史科", total: 0, correct: 0 },
      english: { label: "英語文科", total: 0, correct: 0 }
    };
    const engDimMap = new Map(
      ENG_RADAR_DIMENSIONS.map((d) => [d.id, { id: d.id, label: d.label, total: 0, correct: 0 }])
    );
    const gradeStats = {
      7: { label: "國七（七上/七下）", total: 0, correct: 0 },
      8: { label: "國八（八上/八下）", total: 0, correct: 0 },
      9: { label: "國九（九上/九下）", total: 0, correct: 0 }
    };
    const unitStats = new Map();

    const itemResults = this.paper.map((q, idx) => {
      const userChoice = this.answers.get(idx) || null;
      const isCorrect = userChoice === q.answer;
      if (isCorrect) correctCount += 1;

      if (subjectStats[q.subject]) {
        subjectStats[q.subject].total += 1;
        if (isCorrect) subjectStats[q.subject].correct += 1;
      }
      if (gradeStats[q.grade]) {
        gradeStats[q.grade].total += 1;
        if (isCorrect) gradeStats[q.grade].correct += 1;
      }

      const dim = this.gamification.inferRadarDimension(q);
      if (q.subject === "english" && engDimMap.has(dim)) {
        const entry = engDimMap.get(dim);
        entry.total += 1;
        if (isCorrect) entry.correct += 1;
      }

      const uKey = q.unitId || "OTHER";
      if (!unitStats.has(uKey)) {
        unitStats.set(uKey, { unitId: uKey, unitName: q.unitName || uKey, subject: q.subject, total: 0, correct: 0 });
      }
      const uEntry = unitStats.get(uKey);
      uEntry.total += 1;
      if (isCorrect) uEntry.correct += 1;

      // 寫入學習狀態與錯題本
      if (this.stateManager) {
        if (typeof this.stateManager.recordUnitAnswer === "function") {
          this.stateManager.recordUnitAnswer(q.unitId, isCorrect, dim);
        }
        if (!isCorrect && typeof this.stateManager.addOrUpdateMistake === "function") {
          this.stateManager.addOrUpdateMistake({
            questionId: q.id,
            subject: q.subject,
            grade: q.grade,
            unitId: q.unitId,
            userChoice: userChoice || "未作答"
          });
        }
      }

      return {
        index: idx,
        question: q,
        userChoice,
        isCorrect,
        isFlagged: this.flagged.has(idx)
      };
    });

    const cap = calculateCapGrade(correctCount, total);
    const modeNames = {
      full_cap: "完整社會科模擬考",
      subject_geo: "地理科分科測驗",
      subject_hist: "歷史科分科測驗",
      english_full: "英語科全真聽讀模擬考",
      english_listening: "英語聽力專項模擬考",
      english_reading: "英語閱讀素養模擬考",
      english_past: "英語 108–115 歷屆真題演練",
      english_topic: "英語跨單元主題綜合測驗",
      custom: "課綱單元自訂測驗"
    };

    const elapsedSeconds = this.examConfig.timed
      ? Math.max(0, this.examConfig.durationSeconds - this.remainingSeconds)
      : 0;

    const isEnglishPaper =
      String(this.examConfig.mode || "").startsWith("english") ||
      this.examConfig.subject === "english" ||
      (subjectStats.english.total > 0 && subjectStats.geography.total === 0 && subjectStats.history.total === 0);

    this.report = {
      id: `exam-${Date.now()}`,
      date: new Date().toISOString(),
      mode: this.examConfig.mode,
      modeName: modeNames[this.examConfig.mode] || "模擬測驗",
      subject: isEnglishPaper ? "english" : "social",
      autoSubmitted: autoTriggered,
      total,
      answeredCount: this.answers.size,
      correctCount,
      grade: cap.grade,
      gradeLabel: cap.label,
      accuracyPct: cap.accuracyPct,
      summary: cap.summary,
      elapsedSeconds,
      subjectStats: Object.values(subjectStats).filter((s) => s.total > 0),
      englishDimBreakdown: Array.from(engDimMap.values())
        .filter((d) => d.total > 0)
        .map((d) => ({ ...d, accuracyPct: Math.round((d.correct / d.total) * 100) })),
      gradeStats: Object.values(gradeStats).filter((g) => g.total > 0),
      unitBreakdown: Array.from(unitStats.values()).map((u) => ({
        ...u,
        accuracyPct: Math.round((u.correct / u.total) * 100)
      })),
      itemResults
    };

    if (this.stateManager && typeof this.stateManager.addExamRecord === "function") {
      this.stateManager.addExamRecord({
        id: this.report.id,
        date: this.report.date,
        modeName: this.report.modeName,
        subject: this.report.subject,
        total: this.report.total,
        correctCount: this.report.correctCount,
        accuracyPct: this.report.accuracyPct,
        grade: this.report.grade
      });
    }

    // 批次記錄各題作答履歷與本次題號，供下回多回不重複與智慧優先抽題使用
    this.gamification.recordBatchQuestionAttempts(
      itemResults.map((it) => ({ questionId: it.question.id, isCorrect: it.isCorrect })),
      itemResults.map((it) => it.question.id)
    );

    const xpReward = 120 + (["A", "A+", "A++"].includes(cap.grade) ? 80 : 0);
    this.gamification.grantBonusXP(xpReward, `完成${this.report.modeName}`, {
      completedExam: true,
      examGrade: cap.grade,
      engListeningDone: this.examConfig.mode === "english_listening" || this.examConfig.mode === "english_full",
      completedAny: true
    });

    this.phase = "report";
    this.render();
  }

  render() {
    if (!this.container) return;
    if (this.phase !== "testing") {
      this._clearTimersAndWidgets();
    }
    this.container.innerHTML = "";

    if (this.phase === "lobby" || this.phase === "setup_quick") {
      this._renderLobby();
    } else if (this.phase === "testing") {
      this._renderTesting();
    } else if (this.phase === "report") {
      this._renderReport();
    }
  }

  /* ---------- 階段一：考場大廳與自訂組卷 ---------- */
  _renderLobby() {
    const pool = this._getQuestionPool();
    const lessons = this._getAllLessons();
    const geoPool = pool.filter((q) => q.subject === "geography");
    const histPool = pool.filter((q) => q.subject === "history");
    const engPool = pool.filter((q) => q.subject === "english");
    const socialPool = [...geoPool, ...histPool];
    const cov = this.gamification.getPoolCoverageStats(pool);
    const geoCov = this.gamification.getPoolCoverageStats(geoPool);
    const histCov = this.gamification.getPoolCoverageStats(histPool);
    const engCov = this.gamification.getPoolCoverageStats(engPool);
    const socialCov = this.gamification.getPoolCoverageStats(socialPool);

    const engListenPool = engPool.filter((q) => {
      const sec = String(q.examSection || "").toLowerCase();
      const grp = q.groupId ? this.groupMap.get(q.groupId) : null;
      return sec.startsWith("listening_") || Boolean(q.audioPrompt) || Boolean(grp?.audioScript?.length);
    });
    const engReadPool = engPool.filter((q) => !engListenPool.includes(q));

    const root = createHtmlEl("div", "exam-shell");

    // 題庫總量與掌握比例儀表板
    const kpiRow = createHtmlEl("div", "kpi-grid");
    [
      {
        label: "全站題庫總量",
        val: `${cov.total} 題`,
        sub: `地理 ${geoPool.length} ／ 歷史 ${histPool.length} ／ 英語 ${engPool.length}`
      },
      {
        label: "尚未作答新題",
        val: `${cov.unseenCount} 題`,
        sub: `社會未練 ${socialCov.unseenCount} ／ 英語未練 ${engCov.unseenCount}`
      },
      {
        label: "曾答錯待補強",
        val: `${cov.wrongCount} 題`,
        sub: "智慧抽題將自動優先納入複習"
      },
      {
        label: "題庫已掌握比例",
        val: `${cov.masteredPct}%`,
        sub: `已掌握 ${cov.masteredCount} / ${cov.total} 題`
      }
    ].forEach((k) => {
      const card = createHtmlEl("div", "kpi-card");
      card.appendChild(createHtmlEl("span", "kpi-label", k.label));
      card.appendChild(createHtmlEl("strong", "kpi-value", k.val));
      card.appendChild(createHtmlEl("span", "kpi-subtext", k.sub));
      kpiRow.appendChild(card);
    });
    root.appendChild(kpiRow);

    // 若由英語專屬路由（#/exam/english_*）進入，置頂呈現英語精準配置快選盒
    if (String(this.mode || "").startsWith("english")) {
      const engQuick = createHtmlEl("section", "exam-custom-panel eng-vocab-card");
      engQuick.appendChild(createHtmlEl("span", "eng-pos-badge", "英語文科會考模擬考專區"));
      engQuick.appendChild(createHtmlEl("h3", "geo-title", "英語科聽讀模擬、歷屆真題與主題特訓設定"));

      if (this.mode === "english_past") {
        const yrRow = createHtmlEl("div", "geo-layer-group");
        yrRow.appendChild(createHtmlEl("span", "timeline-filter-label", "篩選會考年份："));
        ["all", "108", "109", "110", "111", "112", "113", "114", "115"].forEach((yr) => {
          const b = createHtmlEl("button", "geo-layer-btn", yr === "all" ? "108–115 綜合" : `${yr} 年`);
          b.type = "button";
          b.dataset.active = String((this.examConfig.examYear || "all") === yr);
          b.addEventListener("click", () => {
            this.examConfig.examYear = yr;
            this.render();
          });
          yrRow.appendChild(b);
        });
        engQuick.appendChild(yrRow);
      }

      if (this.mode === "english_topic") {
        const topicRow = createHtmlEl("div", "geo-layer-group");
        topicRow.appendChild(createHtmlEl("span", "timeline-filter-label", "跨單元主題："));
        [
          { id: "all", label: "綜合全主題" },
          { id: "tense", label: "時態總體檢" },
          { id: "verb_pattern", label: "動狀詞與感官使役" },
          { id: "clause", label: "子句與關係代名詞" },
          { id: "passive", label: "被動與完成式" },
          { id: "comparison", label: "比較級與最高級" },
          { id: "preposition", label: "介系詞與片語" },
          { id: "reading_literacy", label: "素養長文閱讀" }
        ].forEach((tp) => {
          const b = createHtmlEl("button", "geo-layer-btn", tp.label);
          b.type = "button";
          b.dataset.active = String((this.examConfig.topicCluster || "all") === tp.id);
          b.addEventListener("click", () => {
            this.examConfig.topicCluster = tp.id;
            this.render();
          });
          topicRow.appendChild(b);
        });
        engQuick.appendChild(topicRow);
      }

      const previewEng = this._assemblePaper({
        ...this.examConfig,
        mode: this.mode,
        targetCount: "all"
      });
      const quickStartRow = createHtmlEl("div", "geo-layer-group");
      const quickBtn = createHtmlEl(
        "button",
        "btn btn-turquoise btn-3d",
        `立即進入英語考場（符合條件共 ${previewEng.length} 題）`
      );
      quickBtn.type = "button";
      quickBtn.addEventListener("click", () => {
        const maxCount = this.mode === "english_full" ? 45 : 24;
        const count = Math.min(maxCount, previewEng.length);
        this._startExam({
          ...this.examConfig,
          mode: this.mode,
          subject: "english",
          strategy: this.samplingStrategy,
          targetCount: Math.max(1, count),
          timed: true,
          durationSeconds: this.mode === "english_full" ? 60 * 60 : Math.max(600, count * 90)
        });
      });
      quickStartRow.appendChild(quickBtn);
      engQuick.appendChild(quickStartRow);
      root.appendChild(engQuick);
    }

    // 抽題策略與掌握進度 bar
    const strategyBar = createHtmlEl("div", "geo-toolbar");
    const stratInfo = createHtmlEl("div", "geo-toolbar-title");
    stratInfo.appendChild(createHtmlEl("h4", "geo-title", `模擬組卷策略與進度（已掌握 ${cov.masteredCount}/${cov.total} 題）`));
    const masterProg = createHtmlEl("progress", "game-xp-bar");
    masterProg.max = 100;
    masterProg.value = cov.masteredPct;
    stratInfo.appendChild(masterProg);
    strategyBar.appendChild(stratInfo);

    const stratBtns = createHtmlEl("div", "geo-layer-group");
    [
      { id: "smart", label: "智慧優先（未作答與錯題優先・多回不重複）" },
      { id: "random", label: "全題庫隨機組卷（仍避開上回題目）" }
    ].forEach((stOpt) => {
      const sb = createHtmlEl("button", "geo-layer-btn", stOpt.label);
      sb.type = "button";
      sb.dataset.active = String(this.samplingStrategy === stOpt.id);
      sb.addEventListener("click", () => {
        this.samplingStrategy = stOpt.id;
        this.render();
      });
      stratBtns.appendChild(sb);
    });
    strategyBar.appendChild(stratBtns);
    root.appendChild(strategyBar);

    const modeCards = [
      {
        mode: "full_cap",
        title: "完整社會科模擬考（仿會考編排）",
        tag: "70 分鐘 ・ 單題＋閱讀圖表題組",
        desc: "依據 108–115 會考社會科比例組卷，支援多回不重複模擬考，優先抽取尚未作答或曾答錯之題目，完卷後自動換算模擬等級並產出弱點診斷。",
        targetCount: Math.min(54, socialPool.length),
        unseenCount: socialCov.unseenCount,
        durationSeconds: 70 * 60
      },
      {
        mode: "subject_geo",
        title: "地理科分科精熟測驗",
        tag: "35 分鐘 ・ 台灣與世界區域地理",
        desc: "聚焦等高線、氣候圖、人口金字塔、經緯時區與區域發展比較，附完整圖表判讀詳解。",
        targetCount: Math.min(28, geoPool.length),
        unseenCount: geoCov.unseenCount,
        durationSeconds: 35 * 60
      },
      {
        mode: "subject_hist",
        title: "歷史科分科精熟測驗",
        tag: "35 分鐘 ・ 台灣史／東亞史／世界史",
        desc: "聚焦史料文獻閱讀、年代時序推演、重大條約影響與跨區歷史脈絡比較。",
        targetCount: Math.min(28, histPool.length),
        unseenCount: histCov.unseenCount,
        durationSeconds: 35 * 60
      },
      {
        mode: "english_full",
        title: "英語科全真聽讀模擬考（仿會考）",
        tag: "60 分鐘 ・ 聽力三大題＋閱讀單題題組",
        desc: "仿照會考英語聽力（辨識句意、基本問答、言談理解）與閱讀單題、克漏字、素養長文配置，內建語音播報與六維度弱點診斷。",
        targetCount: Math.min(45, engPool.length),
        unseenCount: engCov.unseenCount,
        durationSeconds: 60 * 60,
        isEnglish: true
      },
      {
        mode: "english_listening",
        title: "英語聽力專項模擬測驗",
        tag: "25 分鐘 ・ Web Speech 雙人對話播報",
        desc: "專攻聽力基本問答與言談理解題組，支援連播 2 遍、語速調整與播畢逐字稿對照複習。",
        targetCount: Math.min(21, engListenPool.length),
        unseenCount: this.gamification.getPoolCoverageStats(engListenPool).unseenCount,
        durationSeconds: 25 * 60,
        isEnglish: true
      },
      {
        mode: "english_reading",
        title: "英語閱讀與語法素養測驗",
        tag: "40 分鐘 ・ 文法單題、克漏字與圖表長文",
        desc: "強化會考閱讀單題文法陷阱、跨時態克漏字與生活公告圖表推論能力。",
        targetCount: Math.min(30, engReadPool.length),
        unseenCount: this.gamification.getPoolCoverageStats(engReadPool).unseenCount,
        durationSeconds: 40 * 60,
        isEnglish: true
      }
    ];

    const grid = createHtmlEl("div", "challenge-mode-grid");
    for (const mc of modeCards) {
      const card = createHtmlEl("article", mc.isEnglish ? "challenge-mode-card card-english" : "challenge-mode-card");
      card.appendChild(createHtmlEl("span", mc.isEnglish ? "eng-pos-badge" : "geo-info-tag", mc.tag));
      card.appendChild(createHtmlEl("h4", "challenge-mode-title", mc.title));
      card.appendChild(createHtmlEl("p", "challenge-mode-desc", mc.desc));
      card.appendChild(createHtmlEl("p", "geo-info-detail", `本回出題 ${mc.targetCount} 題（待探索新題尚有 ${mc.unseenCount} 題）`));

      const btn = createHtmlEl("button", mc.isEnglish ? "btn btn-turquoise btn-3d" : "btn btn-primary btn-3d", "進入考場開始測驗");
      btn.type = "button";
      btn.addEventListener("click", () => {
        this._startExam({
          mode: mc.mode,
          subject: mc.isEnglish ? "english" : mc.mode === "subject_geo" ? "geography" : mc.mode === "subject_hist" ? "history" : "all",
          grades: [7, 8, 9],
          selectedUnitIds: [],
          examYear: "all",
          topicCluster: "all",
          strategy: this.samplingStrategy,
          targetCount: Math.max(1, mc.targetCount),
          timed: true,
          durationSeconds: mc.durationSeconds
        });
      });
      card.appendChild(btn);
      grid.appendChild(card);
    }
    root.appendChild(grid);

    // 英語 108-115 歷屆真題與跨主題快速入口列
    const engExtraBar = createHtmlEl("section", "exam-custom-panel");
    engExtraBar.appendChild(createHtmlEl("h3", "geo-title", "英語科歷屆真題（108–115）與跨單元主題捷徑"));
    const engYearLinks = createHtmlEl("div", "geo-layer-group");
    ["108", "109", "110", "111", "112", "113", "114", "115"].forEach((yr) => {
      const yCount = engPool.filter((q) => String(q.examYear || "") === yr).length;
      const yb = createHtmlEl("button", "geo-layer-btn", `${yr} 年真題 (${yCount}題)`);
      yb.type = "button";
      yb.addEventListener("click", () => {
        this._startExam({
          mode: "english_past",
          subject: "english",
          examYear: yr,
          grades: [7, 8, 9],
          selectedUnitIds: [],
          strategy: this.samplingStrategy,
          targetCount: Math.max(1, yCount || 20),
          timed: true,
          durationSeconds: Math.max(600, (yCount || 15) * 90)
        });
      });
      engYearLinks.appendChild(yb);
    });
    engExtraBar.appendChild(engYearLinks);

    const engTopicLinks = createHtmlEl("div", "geo-layer-group");
    [
      { id: "tense", label: "主題：時態總體檢" },
      { id: "clause", label: "主題：子句與關係代名詞" },
      { id: "verb_pattern", label: "主題：不定詞/動名詞/感官使役" },
      { id: "passive", label: "主題：被動語態" }
    ].forEach((tp) => {
      const tb = createHtmlEl("button", "eng-level-pill", tp.label);
      tb.type = "button";
      tb.addEventListener("click", () => {
        this._startExam({
          mode: "english_topic",
          subject: "english",
          topicCluster: tp.id,
          grades: [7, 8, 9],
          selectedUnitIds: [],
          strategy: this.samplingStrategy,
          targetCount: 20,
          timed: true,
          durationSeconds: 30 * 60
        });
      });
      engTopicLinks.appendChild(tb);
    });
    engExtraBar.appendChild(engTopicLinks);
    root.appendChild(engExtraBar);

    // 自訂課綱年級與單元測驗配置器（支援分單元深度刷題）
    const customBox = createHtmlEl("section", "exam-custom-panel");
    customBox.appendChild(createHtmlEl("h3", "geo-title", "依課綱年級與單元自訂測驗（分單元深度刷題）"));
    customBox.appendChild(createHtmlEl("p", "geo-caption", "自由勾選特定科目、年級或重點單元，並可選擇僅抽未作答新題、僅練錯題或一口氣刷完該單元全部試題。"));

    const formRow = createHtmlEl("div", "exam-custom-controls");

    // 科目選擇
    const subjGroup = createHtmlEl("div", "geo-layer-group");
    subjGroup.appendChild(createHtmlEl("span", "timeline-filter-label", "科目："));
    [
      { id: "all", label: "地理＋歷史" },
      { id: "geography", label: "僅地理科" },
      { id: "history", label: "僅歷史科" },
      { id: "english", label: "僅英語科（跨單元）" }
    ].forEach((s) => {
      const b = createHtmlEl("button", "geo-layer-btn", s.label);
      b.type = "button";
      b.dataset.active = String(this.examConfig.subject === s.id);
      b.addEventListener("click", () => {
        this.examConfig.subject = s.id;
        this.examConfig.selectedUnitIds = [];
        this.render();
      });
      subjGroup.appendChild(b);
    });
    formRow.appendChild(subjGroup);

    // 年級複選
    const gradeGroup = createHtmlEl("div", "geo-layer-group");
    gradeGroup.appendChild(createHtmlEl("span", "timeline-filter-label", "年級："));
    [7, 8, 9].forEach((g) => {
      const active = this.examConfig.grades.includes(g);
      const b = createHtmlEl("button", "geo-layer-btn", `國${g === 7 ? "七" : g === 8 ? "八" : "九"}`);
      b.type = "button";
      b.dataset.active = String(active);
      b.addEventListener("click", () => {
        if (active && this.examConfig.grades.length > 1) {
          this.examConfig.grades = this.examConfig.grades.filter((x) => x !== g);
        } else if (!active) {
          this.examConfig.grades = [...this.examConfig.grades, g].sort();
        }
        this.examConfig.selectedUnitIds = [];
        this.render();
      });
      gradeGroup.appendChild(b);
    });
    formRow.appendChild(gradeGroup);

    // 抽題篩選來源
    const scopeGroup = createHtmlEl("div", "geo-layer-group");
    scopeGroup.appendChild(createHtmlEl("span", "timeline-filter-label", "抽題優先級："));
    [
      { id: "smart", label: "未作答／錯題優先" },
      { id: "unseen_only", label: "僅抽未作答新題" },
      { id: "wrong_only", label: "僅抽曾答錯題目" }
    ].forEach((sc) => {
      const b = createHtmlEl("button", "geo-layer-btn", sc.label);
      b.type = "button";
      b.dataset.active = String((this.examConfig.customScope || "smart") === sc.id);
      b.addEventListener("click", () => {
        this.examConfig.customScope = sc.id;
        this.render();
      });
      scopeGroup.appendChild(b);
    });
    formRow.appendChild(scopeGroup);

    // 題數與計時
    const countGroup = createHtmlEl("div", "geo-layer-group");
    countGroup.appendChild(createHtmlEl("span", "timeline-filter-label", "題數："));
    [
      { val: 10, label: "10 題" },
      { val: 20, label: "20 題" },
      { val: 30, label: "30 題" },
      { val: "all", label: "全部可用題數（深度刷題）" }
    ].forEach((cnt) => {
      const b = createHtmlEl("button", "geo-layer-btn", cnt.label);
      b.type = "button";
      b.dataset.active = String(this.examConfig.targetCount === cnt.val);
      b.addEventListener("click", () => {
        this.examConfig.targetCount = cnt.val;
        this.render();
      });
      countGroup.appendChild(b);
    });
    const timerToggle = createHtmlEl("button", "geo-layer-btn", this.examConfig.timed ? "計時模式：開啟" : "計時模式：不限時");
    timerToggle.type = "button";
    timerToggle.dataset.active = String(this.examConfig.timed);
    timerToggle.addEventListener("click", () => {
      this.examConfig.timed = !this.examConfig.timed;
      this.render();
    });
    countGroup.appendChild(timerToggle);
    formRow.appendChild(countGroup);

    customBox.appendChild(formRow);

    // 單元篩選晶片（顯示每單元題數與掌握比例）
    const availableUnits = lessons.filter((ls) => {
      if (this.examConfig.subject === "all" && ls.subject === "english") return false;
      if (this.examConfig.subject !== "all" && ls.subject !== this.examConfig.subject) return false;
      return this.examConfig.grades.includes(Number(ls.grade));
    });
    if (availableUnits.length > 0) {
      const unitBox = createHtmlEl("div", "exam-unit-chips");
      const unitHeaderRow = createHtmlEl("div", "geo-layer-group");
      unitHeaderRow.appendChild(createHtmlEl("span", "timeline-filter-label", "指定單元（不選則涵蓋上述年級全部單元）："));
      if (this.examConfig.selectedUnitIds.length > 0) {
        const clearBtn = createHtmlEl("button", "geo-layer-btn", "清除單元選取");
        clearBtn.type = "button";
        clearBtn.addEventListener("click", () => {
          this.examConfig.selectedUnitIds = [];
          this.render();
        });
        unitHeaderRow.appendChild(clearBtn);
      }
      unitBox.appendChild(unitHeaderRow);

      const chipWrap = createHtmlEl("div", "geo-layer-group");
      for (const ls of availableUnits) {
        const unitQs = pool.filter((q) => q.unitId === ls.id);
        const unitCov = this.gamification.getPoolCoverageStats(unitQs);
        const isSel = this.examConfig.selectedUnitIds.includes(ls.id);
        const ub = createHtmlEl(
          "button",
          "geo-layer-btn",
          `${ls.id} ${ls.title} (${unitQs.length}題・掌握${unitCov.masteredCount})`
        );
        ub.type = "button";
        ub.dataset.active = String(isSel);
        ub.addEventListener("click", () => {
          if (isSel) {
            this.examConfig.selectedUnitIds = this.examConfig.selectedUnitIds.filter((id) => id !== ls.id);
          } else {
            this.examConfig.selectedUnitIds = [...this.examConfig.selectedUnitIds, ls.id];
          }
          this.render();
        });
        chipWrap.appendChild(ub);
      }
      unitBox.appendChild(chipWrap);
      customBox.appendChild(unitBox);
    }

    // 預估符合條件題數
    const previewMatching = this._assemblePaper({
      ...this.examConfig,
      mode: "custom",
      targetCount: "all"
    });

    const startRow = createHtmlEl("div", "geo-layer-group");
    const startCustomBtn = createHtmlEl(
      "button",
      "btn btn-primary btn-3d",
      `開始自訂測驗（符合範圍共 ${previewMatching.length} 題）`
    );
    startCustomBtn.type = "button";
    startCustomBtn.addEventListener("click", () => {
      const estCount = this.examConfig.targetCount === "all"
        ? previewMatching.length
        : Math.min(Number(this.examConfig.targetCount) || 20, previewMatching.length);
      this._startExam({
        ...this.examConfig,
        mode: "custom",
        strategy: this.samplingStrategy,
        durationSeconds: Math.max(300, Math.round(estCount * 80))
      });
    });
    startRow.appendChild(startCustomBtn);
    customBox.appendChild(startRow);

    root.appendChild(customBox);
    this.container.appendChild(root);
  }

  /* ---------- 階段二：雙欄考場與作答卡 ---------- */
  _renderTesting() {
    if (typeof this._cleanupKeyFn === "function") {
      this._cleanupKeyFn();
      this._cleanupKeyFn = null;
    }
    this._childWidgets.forEach((w) => {
      if (w && typeof w.destroy === "function") w.destroy();
    });
    this._childWidgets = [];

    const root = createHtmlEl("div", "exam-shell");
    const q = this.paper[this.currentIndex];
    const groupMeta = q.groupId ? this.groupMap.get(q.groupId) : null;

    // 考場頂部列
    const header = createHtmlEl("div", "exam-header");
    header.appendChild(createHtmlEl("strong", "exam-title-text", `第 ${this.currentIndex + 1} / ${this.paper.length} 題（已作答 ${this.answers.size} 題）`));

    const rightBar = createHtmlEl("div", "exam-header-actions");
    if (this.examConfig.timed) {
      const timerEl = createHtmlEl("span", "exam-timer", `剩餘時間 ${this._formatTime(this.remainingSeconds)}`);
      timerEl.dataset.urgency = this.remainingSeconds <= 60 ? "critical" : this.remainingSeconds <= 300 ? "warning" : "normal";
      rightBar.appendChild(timerEl);
    } else {
      rightBar.appendChild(createHtmlEl("span", "exam-timer", "自由練習模式（不計時）"));
    }

    const submitTrigger = createHtmlEl("button", "btn btn-primary btn-3d", "交卷結算");
    submitTrigger.type = "button";
    submitTrigger.addEventListener("click", () => {
      this.confirmModalOpen = true;
      this.render();
    });
    rightBar.appendChild(submitTrigger);
    header.appendChild(rightBar);
    root.appendChild(header);

    // 雙欄主要考場（左側文本/圖表 + 右側題幹選項 + 作答卡）
    const layout = createHtmlEl("div", "exam-layout");
    const passageText = (groupMeta && groupMeta.passage) || q.passage || q.quote || "";
    const visualSpec = (groupMeta && groupMeta.visual) || q.visual || null;

    if (passageText || visualSpec) {
      const passagePane = createHtmlEl("aside", "exam-passage-pane");
      if (groupMeta && groupMeta.title) {
        passagePane.appendChild(createHtmlEl("h4", "exam-passage-title", groupMeta.title));
      }
      if (passageText) {
        passagePane.appendChild(createHtmlEl("div", "exam-passage-body", passageText));
      }
      if (visualSpec) {
        const visHost = createHtmlEl("div", "exam-visual-host");
        passagePane.appendChild(visHost);
        this._mountExamVisual(visHost, visualSpec);
      }
      layout.appendChild(passagePane);
    }

    // 主作答面板
    const qPane = createHtmlEl("section", "exam-question-pane");
    const qMeta = createHtmlEl("div", "exam-q-meta");
    qMeta.appendChild(createHtmlEl("span", "geo-info-tag", q.type === "group" ? "閱讀／圖表題組" : "獨立單題"));
    if (q.examStyle) {
      qMeta.appendChild(createHtmlEl("span", "geo-info-tag", q.examStyle));
    }

    const flagBtn = createHtmlEl(
      "button",
      "geo-layer-btn",
      this.flagged.has(this.currentIndex) ? "已標記待檢查" : "標記待檢查"
    );
    flagBtn.type = "button";
    flagBtn.dataset.active = String(this.flagged.has(this.currentIndex));
    flagBtn.addEventListener("click", () => {
      if (this.flagged.has(this.currentIndex)) this.flagged.delete(this.currentIndex);
      else this.flagged.add(this.currentIndex);
      this.render();
    });
    qMeta.appendChild(flagBtn);
    qPane.appendChild(qMeta);

    // 英語聽力題與對話群組專屬音訊播報控制列（.exam-audio-player）
    const hasAudioGroup = Boolean(groupMeta && Array.isArray(groupMeta.audioScript) && groupMeta.audioScript.length > 0);
    const hasAudioPrompt = Boolean(q.audioPrompt) || String(q.examSection || "").toLowerCase().startsWith("listening_");
    if (hasAudioGroup || hasAudioPrompt) {
      const audioKey = groupMeta?.groupId || q.id || `q-${this.currentIndex}`;
      const playCount = this._audioPlayCounts.get(audioKey) || 0;
      const player = createHtmlEl("div", "exam-audio-player");

      const leftBar = createHtmlEl("div", "geo-layer-group");
      const play2xBtn = createHtmlEl("button", "eng-audio-btn", `播放聽力音檔（連播 2 遍・已播 ${playCount} 次）`);
      play2xBtn.type = "button";
      play2xBtn.addEventListener("click", () => {
        this._audioPlayCounts.set(audioKey, playCount + 1);
        const payload = hasAudioGroup ? groupMeta : (typeof q.audioPrompt === "string" ? q.audioPrompt : q.audioPrompt?.text || q.stem);
        this.audio.speakListeningItem(payload, {
          repeats: 2,
          onPlayCountChange: (round, totalRounds) => {
            this._audioStatusText = `正在播音：第 ${round} / ${totalRounds} 遍`;
            const stEl = player.querySelector(".exam-audio-status");
            if (stEl) stEl.textContent = this._audioStatusText;
            play2xBtn.dataset.speaking = "true";
          },
          onComplete: () => {
            this._audioStatusText = "本題播音完畢";
            const stEl = player.querySelector(".exam-audio-status");
            if (stEl) stEl.textContent = this._audioStatusText;
            play2xBtn.dataset.speaking = "false";
          }
        });
      });
      leftBar.appendChild(play2xBtn);

      const stopAudioBtn = createHtmlEl("button", "geo-layer-btn", "停止播音");
      stopAudioBtn.type = "button";
      stopAudioBtn.addEventListener("click", () => {
        if (this.audio) this.audio.stop();
        play2xBtn.dataset.speaking = "false";
        this._audioStatusText = "已暫停播音";
        const stEl = player.querySelector(".exam-audio-status");
        if (stEl) stEl.textContent = this._audioStatusText;
      });
      leftBar.appendChild(stopAudioBtn);

      const scriptToggleBtn = createHtmlEl(
        "button",
        "geo-layer-btn",
        this._revealedScripts.has(audioKey) ? "隱藏文字腳本" : "文字腳本備援"
      );
      scriptToggleBtn.type = "button";
      scriptToggleBtn.dataset.active = String(this._revealedScripts.has(audioKey));
      scriptToggleBtn.addEventListener("click", () => {
        if (this._revealedScripts.has(audioKey)) this._revealedScripts.delete(audioKey);
        else this._revealedScripts.add(audioKey);
        this.render();
      });
      leftBar.appendChild(scriptToggleBtn);
      player.appendChild(leftBar);

      const rateBar = createHtmlEl("div", "eng-rate-group");
      rateBar.appendChild(createHtmlEl("span", "exam-audio-status", this._audioStatusText || "標準會考語速"));
      [0.75, 1.0, 1.15].forEach((r) => {
        const rb = createHtmlEl("button", "eng-rate-btn", `${r}x`);
        rb.type = "button";
        rb.dataset.active = String(Math.abs((this.audio?.getState().rate ?? 1.0) - r) < 0.05);
        rb.addEventListener("click", () => {
          if (this.audio) this.audio.setRate(r);
          this.render();
        });
        rateBar.appendChild(rb);
      });
      player.appendChild(rateBar);
      qPane.appendChild(player);

      if (this._revealedScripts.has(audioKey)) {
        const scriptBox = createHtmlEl("div", "diagram-info-box");
        scriptBox.appendChild(createHtmlEl("strong", "", "聽力文字腳本備援："));
        if (hasAudioGroup) {
          groupMeta.audioScript.forEach((turn) => {
            scriptBox.appendChild(createHtmlEl("p", "", `${turn.speaker || "Speaker"}: ${turn.text || ""}`));
          });
        } else {
          const txt = typeof q.audioPrompt === "string" ? q.audioPrompt : q.audioPrompt?.text || q.stem;
          scriptBox.appendChild(createHtmlEl("p", "", txt));
        }
        qPane.appendChild(scriptBox);
      }
    }

    qPane.appendChild(createHtmlEl("h4", "exam-question-stem", `${this.currentIndex + 1}. ${q.stem}`));

    const currentAns = this.answers.get(this.currentIndex) || null;
    const optList = createHtmlEl("div", "exam-options-list");
    (q.options || []).forEach((opt) => {
      const colorMeta = CHOICE_COLOR_MAP[opt.key] || CHOICE_COLOR_MAP.A;
      const btn = createHtmlEl("button", "exam-option-btn choice-card btn-3d");
      btn.type = "button";
      btn.dataset.color = colorMeta.color;
      btn.dataset.selected = String(currentAns === opt.key);

      const chip = createHtmlEl("span", "choice-key-chip", opt.key);
      btn.appendChild(chip);
      btn.appendChild(createHtmlEl("span", "choice-text", opt.text || ""));
      btn.appendChild(createHtmlEl("span", "choice-shortcut-hint", `[${colorMeta.num}]`));

      btn.addEventListener("click", () => {
        this.answers.set(this.currentIndex, opt.key);
        this.render();
      });
      optList.appendChild(btn);
    });
    qPane.appendChild(optList);

    if (!this.confirmModalOpen) {
      this._cleanupKeyFn = attachDigitShortcuts((mappedKey) => {
        if ((q.options || []).some((o) => o.key === mappedKey)) {
          this.answers.set(this.currentIndex, mappedKey);
          this.render();
        }
      });
    }

    // 導覽按鈕列
    const navRow = createHtmlEl("div", "exam-nav-row");
    const prevBtn = createHtmlEl("button", "geo-layer-btn", "上一題");
    prevBtn.type = "button";
    prevBtn.disabled = this.currentIndex === 0;
    prevBtn.addEventListener("click", () => {
      if (this.currentIndex > 0) {
        if (this.audio) this.audio.stop();
        this._audioStatusText = "";
        this.currentIndex -= 1;
        this.render();
      }
    });

    const nextUnansBtn = createHtmlEl("button", "geo-layer-btn", "下一題未作答");
    nextUnansBtn.type = "button";
    nextUnansBtn.addEventListener("click", () => {
      for (let offset = 1; offset <= this.paper.length; offset += 1) {
        const candidate = (this.currentIndex + offset) % this.paper.length;
        if (!this.answers.has(candidate)) {
          if (this.audio) this.audio.stop();
          this._audioStatusText = "";
          this.currentIndex = candidate;
          this.render();
          return;
        }
      }
    });

    const nextBtn = createHtmlEl("button", "geo-layer-btn", "下一題");
    nextBtn.type = "button";
    nextBtn.disabled = this.currentIndex >= this.paper.length - 1;
    nextBtn.addEventListener("click", () => {
      if (this.currentIndex < this.paper.length - 1) {
        if (this.audio) this.audio.stop();
        this._audioStatusText = "";
        this.currentIndex += 1;
        this.render();
      }
    });

    navRow.appendChild(prevBtn);
    navRow.appendChild(nextUnansBtn);
    navRow.appendChild(nextBtn);
    qPane.appendChild(navRow);

    // 擬真題號作答卡
    const sheet = createHtmlEl("aside", "exam-answer-sheet");
    sheet.appendChild(createHtmlEl("h5", "exam-sheet-title", "擬真題號作答卡（點擊題號快速跳轉）"));
    const legend = createHtmlEl("p", "exam-sheet-legend", "狀態說明：目前題號／已作答／標記待檢查／未作答");
    sheet.appendChild(legend);

    const bubblesGrid = createHtmlEl("div", "exam-bubbles-grid");
    this.paper.forEach((_, idx) => {
      const ans = this.answers.get(idx);
      const isCur = idx === this.currentIndex;
      const isFlag = this.flagged.has(idx);
      const state = isCur ? "current" : isFlag ? "flagged" : ans ? "answered" : "unanswered";

      const bubble = createHtmlEl("button", "exam-bubble", ans ? `${idx + 1}:${ans}` : `${idx + 1}`);
      bubble.type = "button";
      bubble.dataset.answerState = state;
      bubble.setAttribute("aria-label", `第 ${idx + 1} 題，狀態：${state}`);
      bubble.addEventListener("click", () => {
        if (this.audio) this.audio.stop();
        this._audioStatusText = "";
        this.currentIndex = idx;
        this.render();
      });
      bubblesGrid.appendChild(bubble);
    });
    sheet.appendChild(bubblesGrid);
    qPane.appendChild(sheet);

    layout.appendChild(qPane);
    root.appendChild(layout);

    // 交卷確認 Modal
    const backdrop = createHtmlEl("div", "exam-modal-backdrop");
    backdrop.dataset.open = String(this.confirmModalOpen);
    if (this.confirmModalOpen) {
      const modal = createHtmlEl("div", "exam-modal");
      modal.setAttribute("role", "dialog");
      modal.setAttribute("aria-modal", "true");
      modal.appendChild(createHtmlEl("h4", "", "確認結束測驗並交卷？"));
      const unansCount = this.paper.length - this.answers.size;
      modal.appendChild(
        createHtmlEl(
          "p",
          "",
          `目前總題數 ${this.paper.length} 題：已作答 ${this.answers.size} 題、未作答 ${unansCount} 題、標記待檢查 ${this.flagged.size} 題。交卷後系統將立即批改並將錯題自動收錄至錯題本。`
        )
      );
      const modalBtns = createHtmlEl("div", "exam-modal-actions");
      const cancelBtn = createHtmlEl("button", "geo-layer-btn", "繼續作答檢查");
      cancelBtn.type = "button";
      cancelBtn.addEventListener("click", () => {
        this.confirmModalOpen = false;
        this.render();
      });
      const confirmBtn = createHtmlEl("button", "btn btn-primary btn-3d", "確定交卷批改");
      confirmBtn.type = "button";
      confirmBtn.dataset.active = "true";
      confirmBtn.addEventListener("click", () => this._submitExam(false));
      modalBtns.appendChild(cancelBtn);
      modalBtns.appendChild(confirmBtn);
      modal.appendChild(modalBtns);
      backdrop.appendChild(modal);
    }
    root.appendChild(backdrop);

    this.container.appendChild(root);
  }

  /**
   * 依試題附圖型別掛載對應純 SVG 圖表或表格
   * @param {HTMLElement} host
   * @param {Object} visual
   */
  _mountExamVisual(host, visual) {
    if (!host || !visual) return;
    const type = String(visual.type || "").toLowerCase();

    if (type === "data_table" || type === "table") {
      if (visual.title) host.appendChild(createHtmlEl("h5", "exam-visual-title", visual.title));
      const table = createHtmlEl("table", "zebra-table");
      const thead = createHtmlEl("thead");
      const hr = createHtmlEl("tr");
      (visual.headers || []).forEach((h) => hr.appendChild(createHtmlEl("th", "", h)));
      thead.appendChild(hr);
      table.appendChild(thead);
      const tbody = createHtmlEl("tbody");
      (visual.rows || []).forEach((r) => {
        const tr = createHtmlEl("tr");
        r.forEach((cell) => tr.appendChild(createHtmlEl("td", "", cell)));
        tbody.appendChild(tr);
      });
      table.appendChild(tbody);
      host.appendChild(table);
      return;
    }

    if (type === "climate_chart") {
      const w = new ClimateChartWidget(host, { data: visual });
      w.render();
      this._childWidgets.push(w);
      return;
    }

    if (type === "pop_pyramid" || type === "population_pyramid") {
      const w = new GeoDiagramWidget(host, {
        subType: "population_pyramid",
        data: {
          title: visual.title || "人口年齡結構圖",
          profiles: [
            {
              id: "exam-pop",
              region: visual.title || "題目附圖",
              year: "統計資料",
              stageLabel: "人口結構判讀",
              ageGroups: visual.ageGroups || []
            }
          ]
        }
      });
      w.render();
      this._childWidgets.push(w);
      return;
    }

    if (type === "geo_map") {
      const w = new GeoMapExplorer(host, { data: visual });
      w.render();
      this._childWidgets.push(w);
      return;
    }

    if (type === "source_card") {
      const w = new SourceCardViewer(host, { data: visual });
      w.render();
      this._childWidgets.push(w);
      return;
    }

    if (type === "hist_timeline" && Array.isArray(visual.points)) {
      if (visual.title) host.appendChild(createHtmlEl("h5", "exam-visual-title", visual.title));
      const table = createHtmlEl("table", "zebra-table");
      const thead = createHtmlEl("thead");
      const hr = createHtmlEl("tr");
      ["代號", "年代 / 時期", "關鍵事件敘述"].forEach((t) => hr.appendChild(createHtmlEl("th", "", t)));
      thead.appendChild(hr);
      table.appendChild(thead);
      const tbody = createHtmlEl("tbody");
      visual.points.forEach((pt) => {
        const tr = createHtmlEl("tr");
        tr.appendChild(createHtmlEl("td", "", pt.code || ""));
        tr.appendChild(createHtmlEl("td", "", pt.yearLabel || ""));
        tr.appendChild(createHtmlEl("td", "", pt.text || ""));
        tbody.appendChild(tr);
      });
      table.appendChild(tbody);
      host.appendChild(table);
      return;
    }

    // 簡圖：topo_contour 或 bar_line_chart 採純 SVG 繪製
    if (type === "topo_contour" && Array.isArray(visual.features)) {
      if (visual.title) host.appendChild(createHtmlEl("h5", "exam-visual-title", visual.title));
      const maxX = Math.max(540, ...visual.features.map((f) => (Number(f.x) || 0) + 120));
      const maxY = Math.max(340, ...visual.features.map((f) => (Number(f.y) || 0) + 70));
      const cx = maxX / 2;
      const cy = maxY / 2;
      const svg = createSvgEl("svg", {
        class: "diagram-svg",
        viewBox: `0 0 ${maxX} ${maxY}`,
        role: "img",
        "aria-label": visual.title || "等高線地形示意圖"
      });
      [130, 95, 60].forEach((r, idx) => {
        svg.appendChild(createSvgEl("ellipse", { cx, cy, rx: r * 1.8, ry: r, class: "climate-grid-line" }));
        const t = createSvgEl("text", { x: cx + r * 1.8 + 6, y: cy + 4, class: "climate-axis-label" });
        t.textContent = `${(idx + 1) * (visual.contourIntervalM || 50)}m`;
        svg.appendChild(t);
      });
      visual.features.forEach((ft) => {
        const x = Number(ft.x) || cx;
        const y = Number(ft.y) || cy;
        svg.appendChild(createSvgEl("circle", { cx: x, cy: y, r: 7, class: "geo-pin-dot" }));
        const lbl = createSvgEl("text", { x: x + 11, y: y + 5, class: "geo-pin-label" });
        lbl.textContent = `${ft.code || ""} (${ft.elevationM || 0}m)`;
        svg.appendChild(lbl);
      });
      host.appendChild(svg);

      const tbl = createHtmlEl("table", "zebra-table");
      const th = createHtmlEl("thead");
      const htr = createHtmlEl("tr");
      ["點位代號", "海拔高度", "等高線地形特徵"].forEach((t) => htr.appendChild(createHtmlEl("th", "", t)));
      th.appendChild(htr);
      tbl.appendChild(th);
      const tb = createHtmlEl("tbody");
      visual.features.forEach((ft) => {
        const tr = createHtmlEl("tr");
        tr.appendChild(createHtmlEl("td", "", ft.code || ""));
        tr.appendChild(createHtmlEl("td", "", `${ft.elevationM || 0} 公尺`));
        tr.appendChild(createHtmlEl("td", "", ft.terrain || ""));
        tb.appendChild(tr);
      });
      tbl.appendChild(tb);
      host.appendChild(tbl);
      return;
    }

    if (type === "bar_line_chart" && Array.isArray(visual.categories)) {
      if (visual.title) host.appendChild(createHtmlEl("h5", "exam-visual-title", visual.title));
      const cats = visual.categories;
      const series = Array.isArray(visual.series) ? visual.series : [];
      const allVals = series.flatMap((s) => s.values || []).map(Number);
      const maxVal = Math.max(10, ...allVals);
      const W = 580;
      const H = 260;
      const padL = 56;
      const padT = 28;
      const padB = 42;
      const plotW = W - padL - 28;
      const plotH = H - padT - padB;
      const svg = createSvgEl("svg", {
        class: "climate-svg",
        viewBox: `0 0 ${W} ${H}`,
        role: "img",
        "aria-label": visual.title || "統計圖表"
      });
      const colW = plotW / Math.max(1, cats.length);

      // 水平格線與 Y 軸刻度
      for (let i = 0; i <= 4; i += 1) {
        const val = Math.round((maxVal / 4) * i);
        const y = padT + ((maxVal - val) / maxVal) * plotH;
        svg.appendChild(createSvgEl("line", { class: "climate-grid-line", x1: padL, y1: y, x2: W - 24, y2: y }));
        const t = createSvgEl("text", { x: padL - 8, y: y + 4, "text-anchor": "end", class: "climate-axis-label" });
        t.textContent = `${val}${visual.yUnit ? ` ${visual.yUnit}` : ""}`;
        svg.appendChild(t);
      }

      series.forEach((s, sIdx) => {
        if (s.chartType === "line") {
          const pts = (s.values || []).map((v, idx) => ({
            x: padL + colW * (idx + 0.5),
            y: padT + ((maxVal - Number(v)) / maxVal) * plotH,
            v: Number(v)
          }));
          const d = pts.map((p, idx) => `${idx === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(" ");
          svg.appendChild(
            createSvgEl("path", {
              class: sIdx === 0 ? "climate-line" : "terrain-ridge-line",
              d
            })
          );
          pts.forEach((p) => {
            svg.appendChild(createSvgEl("circle", { class: "climate-point", cx: p.x, cy: p.y, r: 4.5 }));
          });
        } else {
          (s.values || []).forEach((v, idx) => {
            const x = padL + colW * (idx + 0.25);
            const h = (Number(v) / maxVal) * plotH;
            const y = padT + plotH - h;
            svg.appendChild(createSvgEl("rect", { class: "climate-bar", x, y, width: colW * 0.5, height: Math.max(2, h), rx: 3 }));
          });
        }
      });
      cats.forEach((c, idx) => {
        const t = createSvgEl("text", { x: padL + colW * (idx + 0.5), y: H - 14, "text-anchor": "middle", class: "climate-axis-label" });
        t.textContent = c;
        svg.appendChild(t);
      });
      host.appendChild(svg);

      // 數值明細斑馬紋表，確保多序列圖表數值判讀無誤差
      if (series.length > 0) {
        const tbl = createHtmlEl("table", "zebra-table");
        const th = createHtmlEl("thead");
        const htr = createHtmlEl("tr");
        htr.appendChild(createHtmlEl("th", "", "資料數列"));
        cats.forEach((c) => htr.appendChild(createHtmlEl("th", "", c)));
        th.appendChild(htr);
        tbl.appendChild(th);
        const tb = createHtmlEl("tbody");
        series.forEach((s) => {
          const tr = createHtmlEl("tr");
          tr.appendChild(createHtmlEl("td", "", s.name || "數值"));
          (s.values || []).forEach((v) => tr.appendChild(createHtmlEl("td", "", `${v}${visual.yUnit ? ` ${visual.yUnit}` : ""}`)));
          tb.appendChild(tr);
        });
        tbl.appendChild(tb);
        host.appendChild(tbl);
      }
    }
  }

  /* ---------- 階段三：等級換算、弱點診斷與逐題詳解 ---------- */
  _renderReport() {
    const r = this.report;
    if (!r) return;

    const root = createHtmlEl("div", "exam-report");

    const covAfter = this.gamification.getPoolCoverageStats(this._getQuestionPool());

    // 成績與等級摘要橫幅
    const hero = createHtmlEl("section", "exam-report-hero");
    const badge = createHtmlEl("div", "exam-grade-badge", r.grade);
    badge.dataset.grade = r.grade;
    hero.appendChild(badge);

    const meta = createHtmlEl("div", "exam-report-meta");
    meta.appendChild(createHtmlEl("span", "geo-info-tag", `${r.modeName} ・ 模擬估算等級`));
    meta.appendChild(createHtmlEl("h3", "exam-report-title", `${r.grade}（${r.gradeLabel}）— 正確率 ${r.accuracyPct}%`));
    meta.appendChild(createHtmlEl("p", "exam-report-summary", r.summary));
    meta.appendChild(
      createHtmlEl(
        "p",
        "geo-info-detail",
        `目前全站題庫掌握進度：${covAfter.masteredCount} / ${covAfter.total} 題（${covAfter.masteredPct}%），尚有 ${covAfter.unseenCount} 題未作答新題。`
      )
    );
    if (r.autoSubmitted) {
      meta.appendChild(createHtmlEl("p", "geo-info-detail", "作答時間結束，系統已自動完成收卷與批改。"));
    }
    hero.appendChild(meta);

    const actions = createHtmlEl("div", "exam-report-actions");
    const nextRoundBtn = createHtmlEl("button", "geo-layer-btn", "再戰一回（優先抽新題與錯題）");
    nextRoundBtn.type = "button";
    nextRoundBtn.dataset.active = "true";
    nextRoundBtn.addEventListener("click", () => {
      this._startExam({ ...this.examConfig, strategy: "smart" });
    });
    actions.appendChild(nextRoundBtn);

    const retryBtn = createHtmlEl("button", "geo-layer-btn", "返回模擬考大廳");
    retryBtn.type = "button";
    retryBtn.addEventListener("click", () => {
      this.phase = "lobby";
      this.render();
    });
    actions.appendChild(retryBtn);

    if (typeof this.onNavigate === "function") {
      const nbBtn = createHtmlEl("button", "geo-layer-btn", "前往錯題本複習");
      nbBtn.type = "button";
      nbBtn.addEventListener("click", () => this.onNavigate("#/notebook"));
      actions.appendChild(nbBtn);
    }
    hero.appendChild(actions);
    root.appendChild(hero);

    // 四格 KPI 摘要卡
    const kpiGrid = createHtmlEl("div", "kpi-grid");
    [
      { label: "答對題數", val: `${r.correctCount} / ${r.total}`, sub: `實際作答 ${r.answeredCount} 題` },
      { label: "模擬估算等級", val: r.grade, sub: r.gradeLabel },
      { label: "錯題自動收錄", val: `${r.total - r.correctCount} 題`, sub: "已同步至個人錯題本" },
      { label: "作答耗時", val: this.examConfig.timed ? this._formatTime(r.elapsedSeconds) : "自由練習", sub: "108–115 會考評量標準" }
    ].forEach((k) => {
      const card = createHtmlEl("div", "kpi-card");
      card.appendChild(createHtmlEl("span", "kpi-label", k.label));
      card.appendChild(createHtmlEl("strong", "kpi-value", k.val));
      card.appendChild(createHtmlEl("span", "kpi-subtext", k.sub));
      kpiGrid.appendChild(card);
    });
    root.appendChild(kpiGrid);

    // 弱點診斷：科目與課綱單元表現（純 SVG 長條圖 + 斑馬紋表格）
    const diagSection = createHtmlEl("section", "exam-diagnosis-section");
    diagSection.appendChild(createHtmlEl("h4", "geo-title", "各課綱單元弱點診斷報表"));

    const weakUnits = r.unitBreakdown.filter((u) => u.accuracyPct < 60);
    if (weakUnits.length > 0) {
      const alertBox = createHtmlEl("div", "diagram-info-box");
      alertBox.appendChild(createHtmlEl("strong", "", "優先補強建議單元（正確率低於 60%）："));
      const chips = createHtmlEl("div", "geo-layer-group");
      weakUnits.forEach((wu) => {
        const jumpBtn = createHtmlEl("button", "geo-layer-btn", `${wu.unitId} ${wu.unitName} (${wu.accuracyPct}%) — 前往複習`);
        jumpBtn.type = "button";
        jumpBtn.addEventListener("click", () => {
          if (typeof this.onNavigate === "function") {
            this.onNavigate(`#/learn/${wu.subject}/${wu.unitId}`);
          }
        });
        chips.appendChild(jumpBtn);
      });
      alertBox.appendChild(chips);
      diagSection.appendChild(alertBox);
    }

    // SVG 單元正確率橫向長條圖
    const units = r.unitBreakdown;
    const barSvgH = Math.max(120, units.length * 36 + 24);
    const barSvg = createSvgEl("svg", {
      class: "exam-diagnosis-bars",
      viewBox: `0 0 680 ${barSvgH}`,
      role: "img",
      "aria-label": "各單元正確率長條圖"
    });
    units.forEach((u, idx) => {
      const y = 16 + idx * 36;
      const lbl = createSvgEl("text", { x: 8, y: y + 17, class: "climate-axis-label" });
      lbl.textContent = `${u.unitId} ${u.unitName.slice(0, 10)}`;
      barSvg.appendChild(lbl);

      barSvg.appendChild(createSvgEl("rect", { x: 220, y: y + 4, width: 360, height: 18, rx: 4, class: "diag-bar-bg" }));
      barSvg.appendChild(
        createSvgEl("rect", {
          x: 220,
          y: y + 4,
          width: Math.max(4, (u.accuracyPct / 100) * 360),
          height: 18,
          rx: 4,
          class: "diag-bar-fill",
          "data-level": u.accuracyPct >= 80 ? "high" : u.accuracyPct >= 60 ? "mid" : "low"
        })
      );
      const pctTxt = createSvgEl("text", { x: 592, y: y + 17, class: "climate-axis-label" });
      pctTxt.textContent = `${u.accuracyPct}% (${u.correct}/${u.total})`;
      barSvg.appendChild(pctTxt);
    });
    diagSection.appendChild(barSvg);

    // 斑馬紋詳細統計表
    const table = createHtmlEl("table", "zebra-table");
    const thead = createHtmlEl("thead");
    const hr = createHtmlEl("tr");
    ["科目", "課綱單元", "答對 / 題數", "正確率", "診斷狀態"].forEach((t) => hr.appendChild(createHtmlEl("th", "", t)));
    thead.appendChild(hr);
    table.appendChild(thead);
    const tbody = createHtmlEl("tbody");
    for (const u of units) {
      const tr = createHtmlEl("tr");
      tr.appendChild(createHtmlEl("td", "", u.subject === "english" ? "英語文科" : u.subject === "history" ? "歷史科" : "地理科"));
      tr.appendChild(createHtmlEl("td", "", `${u.unitId} ${u.unitName}`));
      tr.appendChild(createHtmlEl("td", "", `${u.correct} / ${u.total}`));
      tr.appendChild(createHtmlEl("td", "", `${u.accuracyPct}%`));
      tr.appendChild(createHtmlEl("td", "", u.accuracyPct >= 80 ? "精熟穩健" : u.accuracyPct >= 60 ? "尚可，建議再鞏固" : "優先補強"));
      tbody.appendChild(tr);
    }
    table.appendChild(tbody);
    diagSection.appendChild(table);
    root.appendChild(diagSection);

    // 若含英語科試題，追加「英語六維度弱點分析與補救捷徑」
    if (Array.isArray(r.englishDimBreakdown) && r.englishDimBreakdown.length > 0) {
      const engDiag = createHtmlEl("section", "exam-diagnosis-section card-english");
      engDiag.appendChild(createHtmlEl("h4", "geo-title", "英語科六大能力維度弱點診斷（字彙／文法／句型／聽力／閱讀／寫作）"));
      const engTbl = createHtmlEl("table", "zebra-table");
      const eth = createHtmlEl("thead");
      const ehr = createHtmlEl("tr");
      ["英語能力維度", "答對 / 題數", "正確率", "補強建議"].forEach((t) => ehr.appendChild(createHtmlEl("th", "", t)));
      eth.appendChild(ehr);
      engTbl.appendChild(eth);
      const etb = createHtmlEl("tbody");
      r.englishDimBreakdown.forEach((d) => {
        const tr = createHtmlEl("tr");
        tr.appendChild(createHtmlEl("td", "", d.label));
        tr.appendChild(createHtmlEl("td", "", `${d.correct} / ${d.total}`));
        tr.appendChild(createHtmlEl("td", "", `${d.accuracyPct}%`));
        const advice = d.accuracyPct >= 80
          ? "表現穩健，可挑戰 Lv.3–4 進階素養"
          : d.id === "eng_vocab"
            ? "建議前往「4000 單字記憶館」加強 SRS 複習"
            : d.id === "eng_listening"
              ? "建議至「聽寫實驗室」以 0.75x 慢速練習聽音辨識"
              : "建議重讀對應文法單元圖解與台式英文誤區";
        tr.appendChild(createHtmlEl("td", "", advice));
        etb.appendChild(tr);
      });
      engTbl.appendChild(etb);
      engDiag.appendChild(engTbl);

      if (typeof this.onNavigate === "function") {
        const jumpBar = createHtmlEl("div", "geo-layer-group");
        const vocabJump = createHtmlEl("button", "btn btn-turquoise btn-sm", "前往 4000 單字記憶館補強");
        vocabJump.type = "button";
        vocabJump.addEventListener("click", () => this.onNavigate("#/english/vocab"));
        const labJump = createHtmlEl("button", "geo-layer-btn", "前往聽寫與寫作實驗室");
        labJump.type = "button";
        labJump.addEventListener("click", () => this.onNavigate("#/english/lab"));
        jumpBar.appendChild(vocabJump);
        jumpBar.appendChild(labJump);
        engDiag.appendChild(jumpBar);
      }
      root.appendChild(engDiag);
    }

    // 逐題詳解檢視
    const reviewSection = createHtmlEl("section", "exam-review-section");
    const revHeader = createHtmlEl("div", "geo-toolbar");
    revHeader.appendChild(createHtmlEl("h4", "geo-title", "逐題詳解與考點解析"));
    const revFilters = createHtmlEl("div", "geo-layer-group");
    [
      { id: "all", label: `全部試題 (${r.itemResults.length})` },
      { id: "wrong", label: `僅看錯題 (${r.itemResults.filter((x) => !x.isCorrect).length})` },
      { id: "flagged", label: `已標記題 (${r.itemResults.filter((x) => x.isFlagged).length})` }
    ].forEach((f) => {
      const b = createHtmlEl("button", "geo-layer-btn", f.label);
      b.type = "button";
      b.dataset.active = String(this.reviewFilter === f.id);
      b.addEventListener("click", () => {
        this.reviewFilter = f.id;
        this.render();
      });
      revFilters.appendChild(b);
    });
    revHeader.appendChild(revFilters);
    reviewSection.appendChild(revHeader);

    const visibleItems = r.itemResults.filter((item) => {
      if (this.reviewFilter === "wrong") return !item.isCorrect;
      if (this.reviewFilter === "flagged") return item.isFlagged;
      return true;
    });

    for (const item of visibleItems) {
      const q = item.question;
      const card = createHtmlEl("article", "exam-review-item");
      card.dataset.correct = String(item.isCorrect);

      const metaRow = createHtmlEl("div", "exam-q-meta");
      metaRow.appendChild(createHtmlEl("span", "geo-info-tag", `第 ${item.index + 1} 題 ・ ${q.unitId} ${q.unitName}`));
      metaRow.appendChild(
        createHtmlEl(
          "span",
          "mistake-status",
          item.isCorrect ? "答對" : `答錯（你選 ${item.userChoice || "未作答"} ／ 正解 ${q.answer}）`
        )
      );
      card.appendChild(metaRow);

      card.appendChild(createHtmlEl("h5", "exam-question-stem", q.stem));

      const opts = createHtmlEl("div", "exam-review-options");
      (q.options || []).forEach((opt) => {
        const line = createHtmlEl("div", "exam-option-btn", `(${opt.key}) ${opt.text}`);
        if (opt.key === q.answer) line.dataset.judge = "correct";
        else if (opt.key === item.userChoice) line.dataset.judge = "wrong";
        opts.appendChild(line);
      });
      card.appendChild(opts);

      const expBox = createHtmlEl("div", "diagram-info-box");
      expBox.appendChild(createHtmlEl("strong", "", "試題詳解："));
      expBox.appendChild(createHtmlEl("p", "", q.explanation || ""));
      if (q.audioPrompt) {
        const revAudio = createHtmlEl("button", "eng-audio-btn", "重聽本題英語題音");
        revAudio.type = "button";
        const rawAudioTxt = typeof q.audioPrompt === "string" ? q.audioPrompt : q.audioPrompt.text || "";
        revAudio.addEventListener("click", () => this.audio.speak(rawAudioTxt));
        expBox.appendChild(revAudio);
        expBox.appendChild(createHtmlEl("p", "geo-info-detail", `聽力腳本：${rawAudioTxt}`));
      }
      if (q.optionAnalysis) {
        const ul = createHtmlEl("ul", "timeline-causal-list");
        for (const [k, desc] of Object.entries(q.optionAnalysis)) {
          ul.appendChild(createHtmlEl("li", "", `(${k}) ${desc}`));
        }
        expBox.appendChild(ul);
      }
      card.appendChild(expBox);
      reviewSection.appendChild(card);
    }

    root.appendChild(reviewSection);
    this.container.appendChild(root);
  }

  destroy() {
    this._clearTimersAndWidgets();
    if (this.container) {
      this.container.innerHTML = "";
    }
  }
}
