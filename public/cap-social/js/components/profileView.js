/**
 * 智慧錯題本視圖與個人學習歷程暨成就中心視圖（profileView.js）
 * 跨科整合：社會領域（地理、歷史）＋ 英語文科（試題錯題本、單字錯字本、聽寫寫作紀錄、英語六維度能力雷達）
 * 嚴禁表情符號、零 Inline CSS、純 SVG
 */

import { getIconSvg } from './icons.js';
import { renderKpiCardsHtml, buildSvgProgressBar } from './kpiBanner.js';
import { ENG_RADAR_DIMENSIONS } from '../state.js';
import { RadarChartWidget } from '../modules/gamification.js';

function escapeHtml(text) {
  return String(text ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function renderNotebookPage(container, context) {
  const { gamification, stateManager, dataset, router } = context;
  const allQuestions = [
    ...(dataset.geographyQuestionsList || []),
    ...(dataset.historyQuestionsList || []),
    ...(dataset.englishQuestionsList || [])
  ];

  const vocabMistakes = stateManager.getVocabMistakes({ status: 'pending' });
  const vocabWordsMap = new Map(
    (dataset.englishVocabData?.words || []).map((w) => [w.id, w])
  );

  const vocabMistakeRowsHtml = vocabMistakes
    .slice(0, 12)
    .map((vm) => {
      const wordObj = vocabWordsMap.get(vm.wordId);
      const meaning = wordObj ? wordObj.zhMeaning : '請至單字館檢視詳解';
      const phonetic = wordObj?.phonetic ? ` ${wordObj.phonetic}` : '';
      return `
        <tr>
          <td><strong>${escapeHtml(vm.word || vm.wordId)}</strong><span class="section-subtitle">${escapeHtml(phonetic)}</span></td>
          <td>${escapeHtml(meaning)}</td>
          <td class="tabular-nums">${Number(vm.wrongCount) || 1} 次</td>
          <td>${escapeHtml(vm.lastWrongInput || '未輸入')}</td>
          <td><span class="tag tag-warning">待重練 (${Number(vm.consecutiveCorrect) || 0}/2)</span></td>
        </tr>
      `;
    })
    .join('');

  container.innerHTML = `
    <section class="page-title-banner">
      <div>
        <div class="page-banner-meta">
          ${getIconSvg('notebook', 18)}
          <span>跨科個人化弱點診斷與間隔重練機制</span>
        </div>
        <h1 class="page-banner-heading">智慧錯題本與單字錯字複習中心</h1>
        <p class="page-banner-desc">
          凡於地理、歷史或英語單元演練、遊戲闖關及會考模擬考答錯之試題皆自動收錄於此；連續答對 2 次即可標記為已克服。
        </p>
      </div>
      <div class="page-banner-actions">
        <a href="#/english/vocab?mode=mistake" class="btn btn-turquoise">複習英語單字錯字本</a>
        <a href="#/exam" class="btn btn-primary">前往會考模擬考</a>
        <a href="#/home" class="btn btn-outline">返回總覽</a>
      </div>
    </section>

    <section class="card" aria-label="各科錯題重練區">
      <div id="notebook-module-mount"></div>
    </section>

    <section class="card card-english" aria-label="英語單字錯字本摘要">
      <div class="section-header">
        <div>
          <h2 class="section-title">${getIconSvg('cards', 22)} 英語 4000 單字錯字本（待克服 ${vocabMistakes.length} 字）</h2>
          <p class="section-subtitle">拼寫或語境測驗失誤之單字將自動記錄，連續拼對 2 次即可消除</p>
        </div>
        <a href="#/english/vocab?mode=mistake" class="btn btn-turquoise btn-sm">啟動單字錯字特訓</a>
      </div>
      ${
        vocabMistakes.length > 0
          ? `
            <div class="table-responsive">
              <table class="zebra-table">
                <thead>
                  <tr>
                    <th>單字與音標</th>
                    <th>中文釋義</th>
                    <th>錯誤次數</th>
                    <th>上次誤拼紀錄</th>
                    <th>複習狀態</th>
                  </tr>
                </thead>
                <tbody>${vocabMistakeRowsHtml}</tbody>
              </table>
            </div>
          `
          : `<div class="empty-state">目前尚無待克服的英語單字錯字！可前往「4000 單字記憶館」挑戰聽音拼寫與語境填空。</div>`
      }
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
  const mountedRadars = [];

  const cleanupRadars = () => {
    while (mountedRadars.length > 0) {
      const r = mountedRadars.pop();
      if (r && typeof r.destroy === 'function') {
        r.destroy();
      }
    }
  };

  const draw = () => {
    cleanupRadars();

    const state = stateManager.getState();
    const totalUnits =
      (dataset.geographyLessonsList?.length || 0) +
      (dataset.historyLessonsList?.length || 0) +
      (dataset.englishLessonsList?.length || 0);
    const exams = stateManager.getExamHistory();
    const writingLogs = stateManager.getEngWritingLog();
    const srsEntries = Object.values(state.engVocabSrs || {});
    const masteredVocabCount = srsEntries.filter((e) => Number(e.repetitions) >= 2).length;
    const dueVocabCount = stateManager.getDueVocabIds(
      (dataset.englishVocabData?.words || []).map((w) => w.id)
    ).length;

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

    const writingRowsHtml =
      writingLogs.length > 0
        ? writingLogs
            .slice(0, 10)
            .map((log) => {
              const dateStr = log.timestamp
                ? new Date(log.timestamp).toLocaleString('zh-TW', { hour12: false })
                : '近期紀錄';
              const modeLabel =
                log.mode === 'dictation' ? '聽音聽寫' : log.mode === 'syntax' ? '句構重組' : '造句校正';
              return `
                <tr>
                  <td>${escapeHtml(dateStr)}</td>
                  <td><span class="tag tag-english">${escapeHtml(modeLabel)}</span></td>
                  <td>${escapeHtml(log.userInput || '')}</td>
                  <td class="tabular-nums"><strong>${Number(log.score) || 0} 分</strong></td>
                  <td>${escapeHtml(log.feedbackSummary || '通過基本檢核')}</td>
                </tr>
              `;
            })
            .join('')
        : '';

    const engDimCardsHtml = ENG_RADAR_DIMENSIONS.map((dim) => {
      const stat = state.dimensionStats?.[dim.id] || { total: 0, correct: 0 };
      const total = Number(stat.total) || 0;
      const correct = Number(stat.correct) || 0;
      const acc = total > 0 ? Math.round((correct / total) * 100) : 0;
      return `
        <div class="daily-quest-card">
          <div class="daily-quest-top">
            <span>${escapeHtml(dim.label)}</span>
            <span class="tag tag-english">${total > 0 ? `${acc}% (${correct}/${total})` : '尚無作答'}</span>
          </div>
          ${buildSvgProgressBar(acc, 'turquoise')}
        </div>
      `;
    }).join('');

    container.innerHTML = `
      <section class="page-title-banner">
        <div>
          <div class="page-banner-meta">
            ${getIconSvg('trophy', 18)}
            <span>跨領域學習歷程、雙六角能力雷達與成就徽章收藏</span>
          </div>
          <h1 class="page-banner-heading">學習成就與能力診斷中心</h1>
          <p class="page-banner-desc">
            完整追蹤你在社會領域（地理、歷史）與英語文領域（字彙、文法、句型、聽力、閱讀、寫作）之精熟進度與歷次模擬測驗紀錄。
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
              <h2 class="section-title">${getIconSvg('radar', 22)} 社會科六維度能力雷達</h2>
              <p class="section-subtitle">統計地理與歷史各課綱單元及模擬考精準度</p>
            </div>
          </div>
          <div id="profile-radar-social-mount"></div>
        </article>

        <article class="card card-english">
          <div class="section-header">
            <div>
              <h2 class="section-title">${getIconSvg('language', 22)} 英語科六維度能力雷達與 SRS 統計</h2>
              <p class="section-subtitle">已複習單字 ${srsEntries.length} 字（穩定記憶 ${masteredVocabCount} 字）／今日待複習 ${dueVocabCount} 字</p>
            </div>
          </div>
          <div id="profile-radar-english-mount"></div>
          <div class="daily-quest-list">${engDimCardsHtml}</div>
        </article>
      </section>

      <section class="card" aria-label="榮譽成就徽章收藏牆">
        <div class="section-header">
          <div>
            <h2 class="section-title">${getIconSvg('award', 22)} 榮譽成就徽章收藏牆</h2>
            <p class="section-subtitle">透過單元探索、連擊挑戰、單字記憶、聽寫校正與模擬考解鎖成就徽章</p>
          </div>
        </div>
        <div id="profile-badges-mount"></div>
      </section>

      <section class="card card-english" aria-label="英語聽寫與寫作實驗室實作紀錄">
        <div class="section-header">
          <div>
            <h2 class="section-title">${getIconSvg('pen', 22)} 英語聽寫與寫作校正練習紀錄（最近 10 筆）</h2>
          </div>
          <a href="#/english/lab" class="btn btn-turquoise btn-sm">前往聽寫寫作實驗室</a>
        </div>
        ${
          writingLogs.length > 0
            ? `
              <div class="table-responsive">
                <table class="zebra-table">
                  <thead>
                    <tr>
                      <th>練習時間</th>
                      <th>模式</th>
                      <th>輸入作答內容</th>
                      <th>校正評分</th>
                      <th>診斷建議摘要</th>
                    </tr>
                  </thead>
                  <tbody>${writingRowsHtml}</tbody>
                </table>
              </div>
            `
            : `<div class="empty-state">尚未有聽寫或英語造句校正紀錄，前往「聽寫寫作實驗室」即可開始練習並取得即時修改建議！</div>`
        }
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

    const socialRadarMount = container.querySelector('#profile-radar-social-mount');
    if (socialRadarMount) {
      const rSocial = new RadarChartWidget(socialRadarMount, {
        stateManager,
        gamification,
        domain: 'social'
      });
      rSocial.render();
      mountedRadars.push(rSocial);
    }

    const engRadarMount = container.querySelector('#profile-radar-english-mount');
    if (engRadarMount) {
      const rEng = new RadarChartWidget(engRadarMount, {
        stateManager,
        gamification,
        domain: 'english'
      });
      rEng.render();
      mountedRadars.push(rEng);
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
          message: '本機經驗值、熟練度、錯題本、單字 SRS 與模考紀錄已恢復初始狀態。',
          variant: 'info'
        });
        draw();
      });
    }
  };

  draw();

  return () => {
    cleanupRadars();
  };
}
