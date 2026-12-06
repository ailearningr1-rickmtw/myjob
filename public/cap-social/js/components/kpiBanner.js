/**
 * 對稱四欄式 KPI 摘要卡片橫幅元件（kpiBanner.js）
 * 即時統計：1. 課綱單元學習進度  2. 模擬考預估等級  3. 經驗等級與最高連擊  4. 待克服錯題與單字複習
 * 嚴禁 Inline CSS，進度條採用純 SVG 幾何屬性繪製
 */

import { getIconSvg } from './icons.js';
import { resolveLevelInfo } from '../state.js';

export function buildSvgProgressBar(pct, tone = 'indigo') {
  const safePct = Math.max(0, Math.min(100, Math.round(Number(pct) || 0)));
  return `
    <svg class="svg-progress" data-tone="${tone}" viewBox="0 0 100 8" preserveAspectRatio="none" role="img" aria-label="進度 ${safePct}%">
      <rect class="svg-progress-track" x="0" y="0" width="100" height="8" rx="4"></rect>
      <rect class="svg-progress-fill" x="0" y="0" width="${safePct}" height="8" rx="4"></rect>
    </svg>
  `;
}

export function renderKpiCardsHtml({ state, totalUnitsCount }) {
  const safeTotalUnits = Math.max(1, Number(totalUnitsCount) || 1);
  const unitEntries = Object.values(state.unitProgress || {});
  const startedOrReadCount = unitEntries.filter(
    (u) => u && (u.read || u.readCompleted || Number(u.total) > 0)
  ).length;
  const masteredUnitsCount = unitEntries.filter((u) => {
    const readScore = u.read || u.readCompleted ? 30 : 0;
    const total = Number(u.total) || 0;
    const correct = Number(u.correct) || 0;
    const quizScore = total > 0 ? Math.round((correct / total) * 70 * Math.min(1, total / 3)) : 0;
    return readScore + quizScore >= 85;
  }).length;

  const progressPct = Math.min(100, Math.round((startedOrReadCount / safeTotalUnits) * 100));

  const exams = Array.isArray(state.examHistory) ? state.examHistory : [];
  const latestExam = exams[0] || null;
  const estGrade = latestExam ? latestExam.grade : '尚未施測';
  const estSub = latestExam
    ? `最近模考正確率 ${latestExam.accuracyPct}%（共 ${exams.length} 次紀錄）`
    : '完成首次模擬考即產出 A++~C 估算';

  const lvl = resolveLevelInfo(state.xp);
  const bestCombo = Number(state.bestCombo) || 0;
  const badgeCount = Array.isArray(state.badges) ? state.badges.length : 0;
  const srsCount = state.engVocabSrs ? Object.keys(state.engVocabSrs).length : 0;

  const mistakes = Array.isArray(state.mistakeBook) ? state.mistakeBook : [];
  const pendingMistakes = mistakes.filter((m) => !m.cleared).length;
  const clearedMistakes = mistakes.filter((m) => m.cleared).length;
  const vocabMistakes = state.engVocabMistakes ? Object.values(state.engVocabMistakes) : [];
  const pendingVocabMistakes = vocabMistakes.filter((m) => m && !m.cleared).length;

  return `
    <section class="kpi-grid" aria-label="學習成效關鍵指標摘要">
      <article class="kpi-card">
        <div>
          <div class="kpi-card-top">
            <span class="kpi-label">全科課綱學習進度</span>
            <span class="kpi-icon-box">${getIconSvg('book', 22)}</span>
          </div>
          <div class="kpi-value">${startedOrReadCount} / ${safeTotalUnits} 單元</div>
        </div>
        <div class="svg-progress-wrap">
          ${buildSvgProgressBar(progressPct, 'indigo')}
          <div class="kpi-subtext">
            <span>涵蓋率 ${progressPct}%</span>
            <span>精熟 ${masteredUnitsCount} 單元</span>
          </div>
        </div>
      </article>

      <article class="kpi-card" data-tone="jade">
        <div>
          <div class="kpi-card-top">
            <span class="kpi-label">會考模擬預估等級</span>
            <span class="kpi-icon-box">${getIconSvg('award', 22)}</span>
          </div>
          <div class="kpi-value">${estGrade}</div>
        </div>
        <div class="kpi-subtext">
          <span>${estSub}</span>
        </div>
      </article>

      <article class="kpi-card" data-tone="amber">
        <div>
          <div class="kpi-card-top">
            <span class="kpi-label">經驗等級與單字積累</span>
            <span class="kpi-icon-box">${getIconSvg('zap', 22)}</span>
          </div>
          <div class="kpi-value">Lv.${lvl.level} ・ ${bestCombo} 連擊</div>
        </div>
        <div class="svg-progress-wrap">
          ${buildSvgProgressBar(lvl.progressPct, 'amber')}
          <div class="kpi-subtext">
            <span>${lvl.currentXp} XP ・ 徽章 ${badgeCount}</span>
            <span>單字 SRS ${srsCount} 字</span>
          </div>
        </div>
      </article>

      <article class="kpi-card" data-tone="cinnabar">
        <div>
          <div class="kpi-card-top">
            <span class="kpi-label">待克服錯題與錯字</span>
            <span class="kpi-icon-box">${getIconSvg('notebook', 22)}</span>
          </div>
          <div class="kpi-value">${pendingMistakes + pendingVocabMistakes} 題</div>
        </div>
        <div class="kpi-subtext">
          <span>試題錯題 ${pendingMistakes} ／ 單字錯字 ${pendingVocabMistakes}（已克服 ${clearedMistakes}）</span>
          <a href="#/notebook">前往複習</a>
        </div>
      </article>
    </section>
  `;
}
