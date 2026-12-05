/**
 * 全域學習狀態、經驗等級、單元熟練度、能力雷達、錯題本與模擬考紀錄管理（state.js）
 * 儲存機制：localStorage（鍵名 cap_social_state_v1）
 * 100% 對齊 GamificationService 與 MockExamEngine 之狀態結構（繁體中文、零表情符號、零 Inline CSS）
 */

const STORAGE_KEY = 'cap_social_state_v1';

export const LEVEL_LADDER = [
  { level: 1, minXp: 0, title: '社會科見習生' },
  { level: 2, minXp: 150, title: '史地探索員' },
  { level: 3, minXp: 400, title: '圖表判讀手' },
  { level: 4, minXp: 800, title: '經緯領航員' },
  { level: 5, minXp: 1300, title: '時空考據家' },
  { level: 6, minXp: 2000, title: '會考素養達人' },
  { level: 7, minXp: 3000, title: '全能社會宗師' }
];

export const RADAR_DIMENSIONS = [
  { id: 'tw_geo', label: '台灣地理判讀' },
  { id: 'world_geo', label: '世界區域圖表' },
  { id: 'tw_hist', label: '台灣史脈絡' },
  { id: 'ea_hist', label: '中國東亞史' },
  { id: 'world_hist', label: '世界史因果' },
  { id: 'civic_lit', label: '跨科史料素養' }
];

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

function createInitialState() {
  const initialDims = {};
  for (const dim of RADAR_DIMENSIONS) {
    initialDims[dim.id] = { total: 0, attempted: 0, correct: 0 };
  }

  return {
    version: '1.2.0',
    xp: 0,
    level: 1,
    levelTitle: '社會科見習生',
    currentCombo: 0,
    bestCombo: 0,
    cardsMastered: 0,
    lastVisitedUnit: {
      geography: 'G7-U1',
      history: 'H-7A-01'
    },
    badges: [],
    unitProgress: {},
    dimensionStats: initialDims,
    mistakeBook: [],
    examHistory: [],
    questionHistory: {},
    recentExamQuestionIds: [],
    streak: createDefaultStreakState(),
    stageStars: {},
    defeatedBosses: [],
    matchBestTimeSec: null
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
        matchBestTimeSec: typeof parsed.matchBestTimeSec === 'number' ? parsed.matchBestTimeSec : null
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

    if (radarDimension) {
      if (!this._state.dimensionStats[radarDimension]) {
        this._state.dimensionStats[radarDimension] = { total: 0, attempted: 0, correct: 0 };
      }
      const dimStat = this._state.dimensionStats[radarDimension];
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
      modeName: examReport.modeName || examReport.title || '國中會考社會科模擬測驗',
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
