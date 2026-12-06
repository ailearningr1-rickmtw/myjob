/**
 * 全域學習狀態、經驗等級、單元熟練度、能力雷達、錯題本與英語學習歷程管理（state.js）
 * 儲存機制：localStorage（鍵名 cap_social_state_v1）
 * 擴充支援：英語單字 SRS 間隔重複、單字錯字本、聽寫與寫作紀錄、英語六維度能力指標
 * 100% 對齊 GamificationService、MockExamEngine 與英語模組契約（繁體中文、零表情符號、零 Inline CSS）
 */

const STORAGE_KEY = 'cap_social_state_v1';

export const LEVEL_LADDER = [
  { level: 1, minXp: 0, title: '會考見習生' },
  { level: 2, minXp: 150, title: '跨科探索員' },
  { level: 3, minXp: 400, title: '圖表語法手' },
  { level: 4, minXp: 800, title: '經緯詞彙航員' },
  { level: 5, minXp: 1300, title: '時空文獻考據家' },
  { level: 6, minXp: 2000, title: '會考素養達人' },
  { level: 7, minXp: 3000, title: '全能會考宗師' }
];

export const RADAR_DIMENSIONS = [
  { id: 'tw_geo', label: '台灣地理判讀' },
  { id: 'world_geo', label: '世界區域圖表' },
  { id: 'tw_hist', label: '台灣史脈絡' },
  { id: 'ea_hist', label: '中國東亞史' },
  { id: 'world_hist', label: '世界史因果' },
  { id: 'civic_lit', label: '跨科史料素養' }
];

export const ENG_RADAR_DIMENSIONS = [
  { id: 'eng_vocab', label: '字彙搭配' },
  { id: 'eng_grammar', label: '文法規則' },
  { id: 'eng_syntax', label: '句型結構' },
  { id: 'eng_listening', label: '聽力辨識' },
  { id: 'eng_reading', label: '閱讀素養' },
  { id: 'eng_writing', label: '聽寫與寫作' }
];

const SKILL_DIM_ALIAS_MAP = {
  vocabulary: 'eng_vocab',
  vocab: 'eng_vocab',
  grammar: 'eng_grammar',
  sentence: 'eng_syntax',
  syntax: 'eng_syntax',
  listening: 'eng_listening',
  reading: 'eng_reading',
  writing: 'eng_writing'
};

function normalizeRadarDim(dim) {
  if (!dim) return '';
  const key = String(dim).trim();
  return SKILL_DIM_ALIAS_MAP[key] || key;
}

function getTodayIsoDate() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getYesterdayIsoDate() {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function addDaysIsoDate(days) {
  const d = new Date();
  d.setDate(d.getDate() + Math.max(0, Math.round(Number(days) || 0)));
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function createDefaultStreakState() {
  const today = getTodayIsoDate();
  return {
    count: 1,
    lastActiveDate: today,
    todayQuestDate: today,
    dailyQuests: {
      lessonOrChallenge: false,
      correctEight: 0,
      matchOrBoss: false
    },
    claimedChest: false
  };
}

function createInitialDimensionStats() {
  const initialDims = {};
  for (const dim of [...RADAR_DIMENSIONS, ...ENG_RADAR_DIMENSIONS]) {
    initialDims[dim.id] = { total: 0, attempted: 0, correct: 0 };
  }
  return initialDims;
}

function createInitialState() {
  return {
    version: '1.3.0',
    xp: 0,
    level: 1,
    levelTitle: '會考見習生',
    currentCombo: 0,
    bestCombo: 0,
    cardsMastered: 0,
    lastVisitedUnit: {
      geography: 'G7-U1',
      history: 'H-7A-01',
      english: 'eng-g7-u01'
    },
    badges: [],
    unitProgress: {},
    dimensionStats: createInitialDimensionStats(),
    mistakeBook: [],
    examHistory: [],
    questionHistory: {},
    recentExamQuestionIds: [],
    streak: createDefaultStreakState(),
    stageStars: {},
    defeatedBosses: [],
    matchBestTimeSec: null,
    engVocabSrs: {},
    engVocabMistakes: {},
    engWritingLog: []
  };
}

export function resolveLevelInfo(xp) {
  const safeXp = Math.max(0, Number(xp) || 0);
  let current = LEVEL_LADDER[0];
  let next = null;

  for (let i = 0; i < LEVEL_LADDER.length; i += 1) {
    if (safeXp >= LEVEL_LADDER[i].minXp) {
      current = LEVEL_LADDER[i];
      next = LEVEL_LADDER[i + 1] || null;
    }
  }

  const floorXp = current.minXp;
  const ceilingXp = next ? next.minXp : current.minXp + 1000;
  const progressPct = next
    ? Math.min(100, Math.round(((safeXp - floorXp) / (ceilingXp - floorXp)) * 100))
    : 100;

  return {
    level: current.level,
    levelTitle: current.title,
    currentXp: safeXp,
    nextLevelXp: next ? next.minXp : null,
    progressPct
  };
}

export class StateManager {
  constructor() {
    this._listeners = new Set();
    this._state = this._loadFromStorage();
  }

  _loadFromStorage() {
    const fallback = createInitialState();
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return fallback;
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') return fallback;

      // 正規化 badges 為字串陣列
      let badgesArr = [];
      if (Array.isArray(parsed.badges)) {
        badgesArr = parsed.badges.filter((b) => typeof b === 'string');
      } else if (parsed.badges && typeof parsed.badges === 'object') {
        badgesArr = Object.keys(parsed.badges);
      }

      // 正規化 mistakeBook 為陣列
      let mistakesArr = [];
      if (Array.isArray(parsed.mistakeBook)) {
        mistakesArr = parsed.mistakeBook;
      } else if (parsed.mistakeBook && typeof parsed.mistakeBook === 'object') {
        mistakesArr = Object.values(parsed.mistakeBook);
      }

      const mergedDims = { ...fallback.dimensionStats };
      if (parsed.dimensionStats && typeof parsed.dimensionStats === 'object') {
        for (const [k, val] of Object.entries(parsed.dimensionStats)) {
          if (val && typeof val === 'object') {
            const total = Number(val.total ?? val.attempted ?? 0);
            const correct = Number(val.correct ?? 0);
            mergedDims[k] = { total, attempted: total, correct };
          }
        }
      }

      const today = getTodayIsoDate();
      const yesterday = getYesterdayIsoDate();
      const rawStreak = parsed.streak && typeof parsed.streak === 'object' ? parsed.streak : {};
      let streakCount = Math.max(1, Number(rawStreak.count) || 1);
      if (rawStreak.lastActiveDate && rawStreak.lastActiveDate !== today) {
        streakCount = rawStreak.lastActiveDate === yesterday ? streakCount + 1 : 1;
      }
      const isSameQuestDay = rawStreak.todayQuestDate === today;

      const merged = {
        ...fallback,
        ...parsed,
        version: '1.3.0',
        xp: Math.max(0, Number(parsed.xp) || 0),
        bestCombo: Math.max(0, Number(parsed.bestCombo) || 0),
        cardsMastered: Math.max(0, Number(parsed.cardsMastered) || 0),
        lastVisitedUnit: {
          ...fallback.lastVisitedUnit,
          ...(parsed.lastVisitedUnit || {})
        },
        badges: Array.from(new Set(badgesArr)),
        unitProgress: parsed.unitProgress && typeof parsed.unitProgress === 'object' ? parsed.unitProgress : {},
        dimensionStats: mergedDims,
        mistakeBook: mistakesArr,
        examHistory: Array.isArray(parsed.examHistory) ? parsed.examHistory : [],
        questionHistory: parsed.questionHistory && typeof parsed.questionHistory === 'object' ? parsed.questionHistory : {},
        recentExamQuestionIds: Array.isArray(parsed.recentExamQuestionIds) ? parsed.recentExamQuestionIds : [],
        streak: {
          count: streakCount,
          lastActiveDate: today,
          todayQuestDate: today,
          dailyQuests: isSameQuestDay && rawStreak.dailyQuests
            ? {
                lessonOrChallenge: Boolean(rawStreak.dailyQuests.lessonOrChallenge),
                correctEight: Number(rawStreak.dailyQuests.correctEight) || 0,
                matchOrBoss: Boolean(rawStreak.dailyQuests.matchOrBoss)
              }
            : { lessonOrChallenge: false, correctEight: 0, matchOrBoss: false },
          claimedChest: isSameQuestDay ? Boolean(rawStreak.claimedChest) : false
        },
        stageStars: parsed.stageStars && typeof parsed.stageStars === 'object' ? parsed.stageStars : {},
        defeatedBosses: Array.isArray(parsed.defeatedBosses) ? parsed.defeatedBosses : [],
        matchBestTimeSec: typeof parsed.matchBestTimeSec === 'number' ? parsed.matchBestTimeSec : null,
        engVocabSrs: parsed.engVocabSrs && typeof parsed.engVocabSrs === 'object' ? parsed.engVocabSrs : {},
        engVocabMistakes: parsed.engVocabMistakes && typeof parsed.engVocabMistakes === 'object' ? parsed.engVocabMistakes : {},
        engWritingLog: Array.isArray(parsed.engWritingLog) ? parsed.engWritingLog : []
      };

      const lvl = resolveLevelInfo(merged.xp);
      merged.level = lvl.level;
      merged.levelTitle = lvl.levelTitle;
      return merged;
    } catch (_err) {
      return fallback;
    }
  }

  _persist() {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(this._state));
    } catch (_err) {
      // 瀏覽器隱私模式儲存滿載時仍維持記憶體正常運作
    }
    const snapshot = this.getState();
    for (const fn of this._listeners) {
      try {
        fn(snapshot);
      } catch (_cbErr) {
        // 忽略單一監聽器錯誤
      }
    }
  }

  getState() {
    return JSON.parse(JSON.stringify(this._state));
  }

  getSnapshot() {
    return this.getState();
  }

  subscribe(listenerFn) {
    if (typeof listenerFn !== 'function') return () => {};
    this._listeners.add(listenerFn);
    return () => {
      this._listeners.delete(listenerFn);
    };
  }

  updateState(updaterFn) {
    if (typeof updaterFn === 'function') {
      const next = updaterFn(this.getState());
      if (next && typeof next === 'object') {
        this._state = next;
        const lvl = resolveLevelInfo(this._state.xp);
        this._state.level = lvl.level;
        this._state.levelTitle = lvl.levelTitle;
        this._persist();
      }
    }
    return this.getState();
  }

  setLastVisitedUnit(subject, unitId) {
    if (!subject || !unitId) return;
    if (!this._state.lastVisitedUnit || typeof this._state.lastVisitedUnit !== 'object') {
      this._state.lastVisitedUnit = {};
    }
    this._state.lastVisitedUnit[subject] = unitId;
    this._persist();
  }

  addXP(amount, _reason = '') {
    const delta = Math.max(0, Math.round(Number(amount) || 0));
    const prevLevel = this._state.level;
    this._state.xp += delta;

    const lvl = resolveLevelInfo(this._state.xp);
    this._state.level = lvl.level;
    this._state.levelTitle = lvl.levelTitle;

    this._persist();
    return {
      totalXp: this._state.xp,
      level: lvl.level,
      levelTitle: lvl.levelTitle,
      nextLevelXp: lvl.nextLevelXp,
      progressPct: lvl.progressPct,
      leveledUp: lvl.level > prevLevel
    };
  }

  addXp(amount, reason = '') {
    return this.addXP(amount, reason);
  }

  updateCombo(comboCount) {
    const count = Math.max(0, Math.round(Number(comboCount) || 0));
    this._state.currentCombo = count;
    if (count > this._state.bestCombo) {
      this._state.bestCombo = count;
    }
    this._persist();
    return { currentCombo: count, bestCombo: this._state.bestCombo };
  }

  recordCombo(comboCount) {
    return this.updateCombo(comboCount);
  }

  _ensureUnitEntry(unitId) {
    if (!this._state.unitProgress[unitId]) {
      this._state.unitProgress[unitId] = {
        read: false,
        readCompleted: false,
        total: 0,
        attemptedCount: 0,
        correct: 0,
        correctCount: 0,
        masteryPct: 0
      };
    }
    return this._state.unitProgress[unitId];
  }

  _recalcUnitMastery(entry) {
    const isRead = Boolean(entry.read || entry.readCompleted);
    const total = Number(entry.total ?? entry.attemptedCount ?? 0);
    const correct = Number(entry.correct ?? entry.correctCount ?? 0);
    const readScore = isRead ? 30 : 0;
    const quizScore = total > 0 ? Math.round((correct / total) * 70 * Math.min(1, total / 3)) : 0;
    entry.masteryPct = Math.min(100, readScore + quizScore);
    return entry.masteryPct;
  }

  getUnitProgress(unitId) {
    const entry = this._state.unitProgress[unitId];
    if (!entry) {
      return {
        read: false,
        readCompleted: false,
        total: 0,
        correct: 0,
        masteryPct: 0,
        status: 'unstarted',
        statusLabel: '未開始'
      };
    }
    const pct = this._recalcUnitMastery(entry);
    let status = 'unstarted';
    let statusLabel = '未開始';
    if (pct >= 85) {
      status = 'mastered';
      statusLabel = '精熟';
    } else if (pct >= 60) {
      status = 'familiar';
      statusLabel = '熟練';
    } else if (pct > 0) {
      status = 'learning';
      statusLabel = '學習中';
    }
    return { ...entry, masteryPct: pct, status, statusLabel };
  }

  markLessonRead(unitId) {
    if (!unitId) return null;
    const entry = this._ensureUnitEntry(unitId);
    const alreadyRead = Boolean(entry.read || entry.readCompleted);
    entry.read = true;
    entry.readCompleted = true;
    this._recalcUnitMastery(entry);
    if (!alreadyRead) {
      this._state.xp += 25;
      const lvl = resolveLevelInfo(this._state.xp);
      this._state.level = lvl.level;
      this._state.levelTitle = lvl.levelTitle;
      if (!this._state.badges.includes('first_step')) {
        this._state.badges.push('first_step');
      }
    }
    if (this._state.streak && this._state.streak.dailyQuests) {
      this._state.streak.dailyQuests.lessonOrChallenge = true;
    }
    this._persist();
    return { ...this.getUnitProgress(unitId), newlyRead: !alreadyRead };
  }

  recordUnitAnswer(unitId, isCorrect, radarDimension) {
    if (unitId) {
      const entry = this._ensureUnitEntry(unitId);
      entry.total = (Number(entry.total) || 0) + 1;
      entry.attemptedCount = entry.total;
      if (isCorrect) {
        entry.correct = (Number(entry.correct) || 0) + 1;
        entry.correctCount = entry.correct;
      }
      this._recalcUnitMastery(entry);
    }

    const normalizedDim = normalizeRadarDim(radarDimension);
    if (normalizedDim) {
      if (!this._state.dimensionStats[normalizedDim]) {
        this._state.dimensionStats[normalizedDim] = { total: 0, attempted: 0, correct: 0 };
      }
      const dimStat = this._state.dimensionStats[normalizedDim];
      dimStat.total = (Number(dimStat.total) || 0) + 1;
      dimStat.attempted = dimStat.total;
      if (isCorrect) {
        dimStat.correct = (Number(dimStat.correct) || 0) + 1;
      }
    }
    if (isCorrect && this._state.streak && this._state.streak.dailyQuests) {
      this._state.streak.dailyQuests.correctEight = Math.min(
        8,
        (Number(this._state.streak.dailyQuests.correctEight) || 0) + 1
      );
    }
    this._persist();
  }

  claimDailyChest() {
    const st = this._state.streak;
    if (!st || !st.dailyQuests) return { ok: false, xpAdded: 0 };
    const allDone =
      Boolean(st.dailyQuests.lessonOrChallenge) &&
      (Number(st.dailyQuests.correctEight) || 0) >= 8 &&
      Boolean(st.dailyQuests.matchOrBoss);
    if (!allDone || st.claimedChest) {
      return { ok: false, xpAdded: 0 };
    }
    st.claimedChest = true;
    this.addXP(100, '領取今日國風寶箱獎勵');
    return { ok: true, xpAdded: 100 };
  }

  addOrUpdateMistake({ questionId, subject, grade, unitId, userChoice }) {
    if (!questionId) return;
    if (!Array.isArray(this._state.mistakeBook)) {
      this._state.mistakeBook = [];
    }
    const existingIdx = this._state.mistakeBook.findIndex((m) => m.questionId === questionId);
    if (existingIdx >= 0) {
      const prev = this._state.mistakeBook[existingIdx];
      this._state.mistakeBook[existingIdx] = {
        ...prev,
        subject: subject || prev.subject || 'geography',
        grade: Number(grade || prev.grade || 7),
        unitId: unitId || prev.unitId || '',
        wrongCount: (Number(prev.wrongCount) || 0) + 1,
        consecutiveCorrect: 0,
        cleared: false,
        userLastChoice: userChoice || prev.userLastChoice || '',
        lastWrongAt: new Date().toISOString()
      };
    } else {
      this._state.mistakeBook.unshift({
        questionId,
        subject: subject || 'geography',
        grade: Number(grade || 7),
        unitId: unitId || '',
        wrongCount: 1,
        consecutiveCorrect: 0,
        cleared: false,
        userLastChoice: userChoice || '',
        lastWrongAt: new Date().toISOString()
      });
    }
    this._persist();
  }

  recordMistakeReview(questionId, isCorrect) {
    if (!Array.isArray(this._state.mistakeBook)) return null;
    const item = this._state.mistakeBook.find((m) => m.questionId === questionId);
    if (!item) return null;

    if (isCorrect) {
      item.consecutiveCorrect = (Number(item.consecutiveCorrect) || 0) + 1;
      if (item.consecutiveCorrect >= 2) {
        item.cleared = true;
      }
    } else {
      item.wrongCount = (Number(item.wrongCount) || 0) + 1;
      item.consecutiveCorrect = 0;
      item.cleared = false;
      item.lastWrongAt = new Date().toISOString();
    }
    this._persist();
    return { ...item };
  }

  getMistakes(filters = {}) {
    const list = Array.isArray(this._state.mistakeBook) ? this._state.mistakeBook : [];
    return list.filter((m) => {
      if (filters.subject && filters.subject !== 'all' && m.subject !== filters.subject) return false;
      if (filters.status === 'pending' && m.cleared) return false;
      if (filters.status === 'active' && m.cleared) return false;
      if (filters.status === 'cleared' && !m.cleared) return false;
      return true;
    });
  }

  /* ---------- 英語單字 SRS 間隔重複與單字錯字本 ---------- */

  getVocabSrsEntry(wordId) {
    const map = this._state.engVocabSrs || {};
    const entry = map[wordId];
    if (!entry) {
      return {
        wordId,
        easiness: 2.5,
        interval: 0,
        repetitions: 0,
        nextReview: null,
        lastReviewedAt: null,
        lastQuality: null
      };
    }
    return { ...entry };
  }

  recordVocabSrsReview(wordId, quality = 4) {
    if (!wordId) return null;
    if (!this._state.engVocabSrs || typeof this._state.engVocabSrs !== 'object') {
      this._state.engVocabSrs = {};
    }

    const q = Math.max(0, Math.min(5, Math.round(Number(quality) || 0)));
    const prev = this.getVocabSrsEntry(wordId);
    let easiness = Number(prev.easiness) || 2.5;
    let interval = Number(prev.interval) || 0;
    let repetitions = Number(prev.repetitions) || 0;

    if (q < 3) {
      repetitions = 0;
      interval = 1;
    } else {
      if (repetitions === 0) {
        interval = 1;
      } else if (repetitions === 1) {
        interval = 6;
      } else {
        interval = Math.max(1, Math.round(interval * easiness));
      }
      repetitions += 1;
    }

    easiness = easiness + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02));
    if (easiness < 1.3) easiness = 1.3;
    easiness = Math.round(easiness * 100) / 100;

    const updated = {
      wordId,
      easiness,
      interval,
      repetitions,
      nextReview: addDaysIsoDate(interval),
      lastReviewedAt: new Date().toISOString(),
      lastQuality: q
    };
    this._state.engVocabSrs[wordId] = updated;

    // 同步紀錄英語字彙維度與每日進度
    const isCorrect = q >= 3;
    this.recordUnitAnswer('', isCorrect, 'eng_vocab');
    if (isCorrect) {
      this._state.cardsMastered = (Number(this._state.cardsMastered) || 0) + 1;
    }
    if (this._state.streak && this._state.streak.dailyQuests) {
      this._state.streak.dailyQuests.lessonOrChallenge = true;
    }
    this._persist();
    return { ...updated };
  }

  getDueVocabIds(wordIds = []) {
    const today = getTodayIsoDate();
    const map = this._state.engVocabSrs || {};
    return (Array.isArray(wordIds) ? wordIds : []).filter((id) => {
      const entry = map[id];
      if (!entry || !entry.nextReview) return true;
      return entry.nextReview <= today;
    });
  }

  recordVocabMistake(wordId, word = '', userInput = '') {
    if (!wordId) return null;
    if (!this._state.engVocabMistakes || typeof this._state.engVocabMistakes !== 'object') {
      this._state.engVocabMistakes = {};
    }
    const prev = this._state.engVocabMistakes[wordId];
    const next = {
      wordId,
      word: word || prev?.word || '',
      wrongCount: (Number(prev?.wrongCount) || 0) + 1,
      consecutiveCorrect: 0,
      cleared: false,
      lastWrongInput: String(userInput || prev?.lastWrongInput || ''),
      lastWrongAt: new Date().toISOString()
    };
    this._state.engVocabMistakes[wordId] = next;
    this._persist();
    return { ...next };
  }

  resolveVocabMistake(wordId, isCorrect) {
    if (!wordId || !this._state.engVocabMistakes) return null;
    const item = this._state.engVocabMistakes[wordId];
    if (!item) return null;
    if (isCorrect) {
      item.consecutiveCorrect = (Number(item.consecutiveCorrect) || 0) + 1;
      if (item.consecutiveCorrect >= 2) {
        item.cleared = true;
      }
    } else {
      item.wrongCount = (Number(item.wrongCount) || 0) + 1;
      item.consecutiveCorrect = 0;
      item.cleared = false;
      item.lastWrongAt = new Date().toISOString();
    }
    this._persist();
    return { ...item };
  }

  getVocabMistakes(filters = {}) {
    const list = Object.values(this._state.engVocabMistakes || {});
    return list.filter((item) => {
      if (filters.status === 'pending' && item.cleared) return false;
      if (filters.status === 'cleared' && !item.cleared) return false;
      return true;
    });
  }

  /* ---------- 英語聽寫、造句與句構實驗室紀錄 ---------- */

  recordEngWriting(entry) {
    if (!entry || typeof entry !== 'object') return null;
    if (!Array.isArray(this._state.engWritingLog)) {
      this._state.engWritingLog = [];
    }
    const score = Math.max(0, Math.min(100, Math.round(Number(entry.score) || 0)));
    const record = {
      id: entry.id || `eng-write-${Date.now()}`,
      timestamp: entry.timestamp || new Date().toISOString(),
      mode: entry.mode || 'writing',
      unitId: entry.unitId || '',
      prompt: String(entry.prompt || ''),
      userInput: String(entry.userInput || ''),
      score,
      issuesCount: Number(entry.issuesCount) || 0,
      feedbackSummary: String(entry.feedbackSummary || '')
    };

    this._state.engWritingLog.unshift(record);
    if (this._state.engWritingLog.length > 50) {
      this._state.engWritingLog = this._state.engWritingLog.slice(0, 50);
    }

    const skillDim = entry.mode === 'dictation' ? 'eng_listening' : entry.mode === 'syntax' ? 'eng_syntax' : 'eng_writing';
    this.recordUnitAnswer(entry.unitId || '', score >= 70, skillDim);
    if (entry.mode === 'dictation') {
      this.recordUnitAnswer('', score >= 70, 'eng_writing');
    }

    this._persist();
    return record;
  }

  getEngWritingLog() {
    return Array.isArray(this._state.engWritingLog) ? [...this._state.engWritingLog] : [];
  }

  unlockBadge(badgeId) {
    if (!badgeId) return false;
    if (!Array.isArray(this._state.badges)) {
      this._state.badges = [];
    }
    if (this._state.badges.includes(badgeId)) {
      return false;
    }
    this._state.badges.push(badgeId);
    this._persist();
    return true;
  }

  addExamRecord(examReport) {
    if (!examReport || typeof examReport !== 'object') return null;
    const total = Number(examReport.total ?? examReport.totalCount ?? 0);
    const correctCount = Number(examReport.correctCount ?? 0);
    const record = {
      id: examReport.id || `exam-${Date.now()}`,
      date: examReport.date || examReport.timestamp || new Date().toISOString(),
      modeName: examReport.modeName || examReport.title || '國中會考模擬測驗',
      subject: examReport.subject || 'social',
      total,
      totalCount: total,
      correctCount,
      accuracyPct: Number(examReport.accuracyPct ?? 0),
      grade: examReport.grade || examReport.capGrade || 'B'
    };

    this._state.examHistory.unshift(record);
    if (this._state.examHistory.length > 20) {
      this._state.examHistory = this._state.examHistory.slice(0, 20);
    }
    this._persist();
    return record;
  }

  getExamHistory() {
    return [...this._state.examHistory];
  }

  resetProgress() {
    this._state = createInitialState();
    this._persist();
  }
}

export const stateManager = new StateManager();
