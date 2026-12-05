/**
 * 智慧錯題本視圖與個人學習歷程暨成就中心視圖（profileView.js）
 * 串接 GamificationService.renderMistakeNotebook、renderBadgeGallery 與 RadarChartWidget
 */

import { getIconSvg } from './icons.js';
import { renderKpiCardsHtml } from './kpiBanner.js';
import { RadarChartWidget } from '../modules/gamification.js';

function escapeHtml(text) {
  return String(text ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function renderNotebookPage(container, context) {
  const { gamification, dataset, router } = context;
  const allQuestions = [
    ...(dataset.geographyQuestionsList || []),
    ...(dataset.historyQuestionsList || [])
  ];

  container.innerHTML = `
    <section class="page-title-banner">
      <div>
        <div class="page-banner-meta">
          ${getIconSvg('notebook', 18)}
          <span>個人化弱點診斷與間隔重練機制</span>
        </div>
        <h1 class="page-banner-heading">智慧錯題本與弱點複習中心</h1>
        <p class="page-banner-desc">
          凡於單元演練、遊戲闖關或會考模擬考答錯之試題皆自動收錄於此。啟動「錯題重練」連續答對 2 次即可將錯題標記為已克服，並累積「錯題終結者」徽章進度。
        </p>
      </div>
      <div class="page-banner-actions">
        <a href="#/exam" class="btn btn-primary">前往會考模擬考</a>
        <a href="#/home" class="btn btn-outline">返回總覽</a>
      </div>
    </section>

    <section class="card">
      <div id="notebook-module-mount"></div>
    </section>
  `;

  const mount = container.querySelector('#notebook-module-mount');
  if (mount) {
    gamification.renderMistakeNotebook(mount, {
      questions: allQuestions,
      onNavigate: (hash) => router.navigate(hash)
    });
  }

  return null;
}

export function renderProfilePage(container, context) {
  const { stateManager, gamification, dataset, toast } = context;
  let radarWidget = null;

  const draw = () => {
    if (radarWidget && typeof radarWidget.destroy === 'function') {
      radarWidget.destroy();
      radarWidget = null;
    }

    const state = stateManager.getState();
    const totalUnits =
      (dataset.geographyLessonsList?.length || 0) + (dataset.historyLessonsList?.length || 0);
    const exams = stateManager.getExamHistory();

    const examRowsHtml =
      exams.length > 0
        ? exams
            .map((rec, idx) => {
              const dateStr = rec.date
                ? new Date(rec.date).toLocaleString('zh-TW', { hour12: false })
                : '近期紀錄';
              return `
                <tr>
                  <td class="tabular-nums">#${exams.length - idx}</td>
                  <td>${escapeHtml(dateStr)}</td>
                  <td><strong>${escapeHtml(rec.modeName || '模擬測驗')}</strong></td>
                  <td class="tabular-nums">${rec.correctCount} / ${rec.total} 題（${rec.accuracyPct}%）</td>
                  <td><span class="tag tag-success">${escapeHtml(rec.grade)}</span></td>
                </tr>
              `;
            })
            .join('')
        : '';

    container.innerHTML = `
      <section class="page-title-banner">
        <div>
          <div class="page-banner-meta">
            ${getIconSvg('trophy', 18)}
            <span>個人學習歷程、六角素養雷達與成就徽章收藏</span>
          </div>
          <h1 class="page-banner-heading">學習成就與能力診斷中心</h1>
          <p class="page-banner-desc">
            完整追蹤你在台灣地理、世界區域、台灣史、中國東亞史、世界史與跨科史料素養六大維度的成長軌跡，並查閱歷次會考模擬測驗成績紀錄。
          </p>
        </div>
        <div class="page-banner-actions">
          <button type="button" id="btn-reset-progress" class="btn btn-danger btn-sm">
            ${getIconSvg('refresh', 17)}
            <span>重置本機學習紀錄</span>
          </button>
        </div>
      </section>

      ${renderKpiCardsHtml({ state, totalUnitsCount: totalUnits })}

      <section class="balanced-grid-2">
        <article class="card">
          <div class="section-header">
            <div>
              <h2 class="section-title">${getIconSvg('radar', 22)} 社會科六維度能力雷達與明細</h2>
              <p class="section-subtitle">綜合統計各課綱單元與模擬考答題精準度</p>
            </div>
          </div>
          <div id="profile-radar-mount"></div>
        </article>

        <article class="card">
          <div class="section-header">
            <div>
              <h2 class="section-title">${getIconSvg('award', 22)} 榮譽成就徽章收藏牆</h2>
              <p class="section-subtitle">透過單元探索、連擊挑戰、卡片記憶與模擬考解鎖全部 9 枚徽章</p>
            </div>
          </div>
          <div id="profile-badges-mount"></div>
        </article>
      </section>

      <section class="card" aria-label="歷次會考模擬測驗紀錄表">
        <div class="section-header">
          <div>
            <h2 class="section-title">${getIconSvg('clipboard', 22)} 歷次會考模擬測驗成績單（最近 20 筆）</h2>
          </div>
          <a href="#/exam" class="btn btn-primary btn-sm">新增一場模擬測驗</a>
        </div>
        ${
          exams.length > 0
            ? `
              <div class="table-responsive">
                <table class="zebra-table">
                  <thead>
                    <tr>
                      <th>場次</th>
                      <th>施測時間</th>
                      <th>測驗模式</th>
                      <th>答對題數與正確率</th>
                      <th>模擬估算等級</th>
                    </tr>
                  </thead>
                  <tbody>${examRowsHtml}</tbody>
                </table>
              </div>
            `
            : `<div class="empty-state">尚未有模擬考交卷紀錄，點擊右上方「新增一場模擬測驗」即可體驗仿 108–115 會考評量並取得 A++~C 等級診斷！</div>`
        }
      </section>
    `;

    const radarMount = container.querySelector('#profile-radar-mount');
    if (radarMount) {
      radarWidget = new RadarChartWidget(radarMount, {
        stateManager,
        gamification
      });
      radarWidget.render();
    }

    const badgeMount = container.querySelector('#profile-badges-mount');
    if (badgeMount) {
      gamification.renderBadgeGallery(badgeMount);
    }

    const resetBtn = container.querySelector('#btn-reset-progress');
    if (resetBtn) {
      let armed = false;
      resetBtn.addEventListener('click', () => {
        if (!armed) {
          armed = true;
          resetBtn.textContent = '請再次點擊以確認清空紀錄';
          return;
        }
        stateManager.resetProgress();
        toast.show({
          title: '學習紀錄已重置',
          message: '本機經驗值、熟練度、錯題本與模考紀錄已恢復初始狀態。',
          variant: 'info'
        });
        draw();
      });
    }
  };

  draw();

  return () => {
    if (radarWidget && typeof radarWidget.destroy === 'function') {
      radarWidget.destroy();
    }
  };
}
