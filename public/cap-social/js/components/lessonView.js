/**
 * 課綱深度互動學習視圖（lessonView.js）
 * 整合：國七至國九課綱單元樹、重點圖文、斑馬紋比較表、八大動態視覺掛載、因果引導題、翻轉卡與隨堂精選練習
 * 遵循規範：繁體中文、零表情符號、零 Inline CSS
 */

import { getIconSvg } from './icons.js';
import { buildSvgProgressBar } from './kpiBanner.js';
import { GeoMapExplorer, ClimateChartWidget, GeoDiagramWidget } from '../modules/geoVisuals.js';
import { HistTimelineWidget, CausalGraphWidget, SourceCardViewer } from '../modules/histVisuals.js';

function escapeHtml(text) {
  return String(text ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function buildTableHtml(tableObj) {
  if (!tableObj || !Array.isArray(tableObj.headers) || !Array.isArray(tableObj.rows)) {
    return '';
  }
  const captionHtml = tableObj.caption ? `<caption>${escapeHtml(tableObj.caption)}</caption>` : '';
  const headersHtml = tableObj.headers.map((h) => `<th>${escapeHtml(h)}</th>`).join('');
  const rowsHtml = tableObj.rows
    .map((row) => `<tr>${(Array.isArray(row) ? row : []).map((cell) => `<td>${escapeHtml(cell)}</td>`).join('')}</tr>`)
    .join('');

  return `
    <div class="table-responsive">
      <table class="zebra-table">
        ${captionHtml}
        <thead><tr>${headersHtml}</tr></thead>
        <tbody>${rowsHtml}</tbody>
      </table>
    </div>
  `;
}

function instantiateVisualWidget(hostEl, visualSpec, context) {
  const rawType = String(visualSpec?.type || visualSpec?.visualType || visualSpec?.visual_type || '').toLowerCase();
  const payload = visualSpec?.data && typeof visualSpec.data === 'object'
    ? { ...visualSpec, ...visualSpec.data }
    : visualSpec;

  const opts = {
    data: payload,
    stateManager: context.stateManager,
    gamification: context.gamification,
    onNavigate: (hash) => context.router.navigate(hash),
    onNotify: (msg) => context.toast.show(msg)
  };

  if (rawType === 'geo_map') {
    const w = new GeoMapExplorer(hostEl, opts);
    w.render();
    return w;
  }
  if (rawType === 'climate_chart') {
    const w = new ClimateChartWidget(hostEl, opts);
    w.render();
    return w;
  }
  if (rawType === 'terrain_profile' || rawType === 'topo_contour') {
    const w = new GeoDiagramWidget(hostEl, { ...opts, subType: 'terrain_profile', lockTab: true });
    w.render();
    return w;
  }
  if (rawType === 'timezone' || rawType === 'timezone_calc') {
    const w = new GeoDiagramWidget(hostEl, { ...opts, subType: 'timezone', lockTab: true });
    w.render();
    return w;
  }
  if (rawType === 'population_pyramid' || rawType === 'pop_pyramid') {
    const w = new GeoDiagramWidget(hostEl, { ...opts, subType: 'population_pyramid', lockTab: true });
    w.render();
    return w;
  }
  if (rawType === 'hist_timeline') {
    const w = new HistTimelineWidget(hostEl, opts);
    w.render();
    return w;
  }
  if (rawType === 'causal_graph' || rawType === 'cause_effect_graph' || rawType === 'cause_effect_flow') {
    const w = new CausalGraphWidget(hostEl, opts);
    w.render();
    return w;
  }
  if (rawType === 'source_card') {
    const w = new SourceCardViewer(hostEl, opts);
    w.render();
    return w;
  }

  return null;
}

export function renderLessonView(container, context) {
  const { dataset, stateManager, gamification, route, router, toast } = context;
  const subjectId = route.params.subjectId || 'geography';
  const subjectMeta = (dataset.subjectsConfig.subjects || []).find((s) => s.id === subjectId);

  // 若為預留擴充科目（如公民、國文、英語、數學、自然），引導至跨科擴充說明卡
  if (!subjectMeta || subjectMeta.status !== 'active') {
    const displayName = subjectMeta ? subjectMeta.name : '擴充科目';
    container.innerHTML = `
      <section class="page-title-banner">
        <div>
          <div class="page-banner-meta">Subject Registry 跨科擴充預留模組</div>
          <h1 class="page-banner-heading">${escapeHtml(displayName)} — 課綱架構預覽</h1>
          <p class="page-banner-desc">
            本期核心實作為社會領域「地理科」與「歷史科」完整內容；「${escapeHtml(displayName)}」已完成路由、狀態儲存與題庫 Schema 對接預留。
          </p>
        </div>
        <div class="page-banner-actions">
          <a href="#/subjects?focus=${encodeURIComponent(subjectId)}" class="btn btn-primary">檢視跨科課綱藍圖</a>
          <a href="#/learn/geography" class="btn btn-outline">前往地理科</a>
          <a href="#/learn/history" class="btn btn-outline">前往歷史科</a>
        </div>
      </section>
    `;
    return null;
  }

  const lessons =
    subjectId === 'history' ? dataset.historyLessonsList : dataset.geographyLessonsList;
  const questions =
    subjectId === 'history' ? dataset.historyQuestionsList : dataset.geographyQuestionsList;

  if (!lessons || lessons.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <h2>正在準備${escapeHtml(subjectMeta.name)}課程資料</h2>
        <p>課綱單元資料尚未載入或建置中，請稍候重新整理或先體驗互動探索與闖關功能。</p>
        <div class="filter-row">
          <a href="#/explore/map" class="btn btn-primary">互動地圖探索</a>
          <a href="#/explore/timeline" class="btn btn-outline">三軸歷史時間軸</a>
        </div>
      </div>
    `;
    return null;
  }

  const state = stateManager.getState();
  const requestedUnitId =
    route.params.unitId || state.lastVisitedUnit?.[subjectId] || lessons[0].id;
  const currentIndex = Math.max(
    0,
    lessons.findIndex((u) => u.id === requestedUnitId)
  );
  const currentLesson = lessons[currentIndex];
  const prevLesson = currentIndex > 0 ? lessons[currentIndex - 1] : null;
  const nextLesson = currentIndex < lessons.length - 1 ? lessons[currentIndex + 1] : null;

  stateManager.setLastVisitedUnit(subjectId, currentLesson.id);

  let gradeFilter = route.query?.grade ? String(route.query.grade) : 'all';
  const mountedWidgets = [];

  const cleanupWidgets = () => {
    while (mountedWidgets.length > 0) {
      const w = mountedWidgets.pop();
      if (w && typeof w.destroy === 'function') {
        w.destroy();
      }
    }
  };

  const renderFullPage = () => {
    cleanupWidgets();
    const latestProgress = stateManager.getUnitProgress(currentLesson.id);
    const isRead = Boolean(latestProgress.read || latestProgress.readCompleted);

    // 依年級分組建立左側單元樹
    const gradesToShow = gradeFilter === 'all' ? [7, 8, 9] : [Number(gradeFilter)];
    const gradeLabels = {
      7: subjectId === 'history' ? '國七：台灣史' : '國七：台灣地理',
      8: subjectId === 'history' ? '國八：中國與東亞史' : '國八：中國與亞洲區域',
      9: subjectId === 'history' ? '國九：世界史' : '國九：歐美非澳與全球永續'
    };

    const unitTreeHtml = gradesToShow
      .map((g) => {
        const gUnits = lessons.filter((u) => Number(u.grade) === g);
        if (gUnits.length === 0) return '';
        const itemsHtml = gUnits
          .map((u) => {
            const prog = stateManager.getUnitProgress(u.id);
            const isActive = u.id === currentLesson.id;
            return `
              <li class="unit-tree-item">
                <a href="#/learn/${encodeURIComponent(subjectId)}/${encodeURIComponent(u.id)}${gradeFilter !== 'all' ? `?grade=${gradeFilter}` : ''}"
                   class="unit-tree-link${isActive ? ' is-active' : ''}"
                   data-active="${isActive}">
                  <span><strong>${escapeHtml(u.id)}</strong> ${escapeHtml(u.title)}</span>
                  <span class="unit-mastery-dot" data-mastery="${prog.status}">${escapeHtml(prog.statusLabel)}</span>
                </a>
              </li>
            `;
          })
          .join('');

        return `
          <div class="unit-tree-group">
            <div class="unit-grade-header">
              <span>${escapeHtml(gradeLabels[g] || `國${g}`)}</span>
              <span>${gUnits.length} 單元</span>
            </div>
            <ul class="unit-tree-list">${itemsHtml}</ul>
          </div>
        `;
      })
      .join('');

    // 正規化重點觀念（相容 keyPoints 與 key_concepts）
    const rawKeyPoints = currentLesson.keyPoints || currentLesson.key_concepts || [];
    const conceptsHtml = rawKeyPoints
      .map((kp, idx) => {
        const bullets = kp.highlights || kp.bullet_points || [];
        const tip = kp.examTip || kp.exam_tip || '';
        const tbl = kp.table || kp.comparison_table || null;
        return `
          <article class="concept-card" data-subject="${escapeHtml(subjectId)}">
            <h3 class="concept-title">${idx + 1}. ${escapeHtml(kp.title || '重點觀念')}</h3>
            <p class="concept-body">${escapeHtml(kp.content || kp.description || '')}</p>
            ${
              bullets.length > 0
                ? `<ul>${bullets.map((b) => `<li>${escapeHtml(b)}</li>`).join('')}</ul>`
                : ''
            }
            ${tbl ? buildTableHtml(tbl) : ''}
            ${
              tip
                ? `<div class="exam-tip-callout">
                    <div>${getIconSvg('lightbulb', 20)}</div>
                    <div><strong>會考破題關鍵：</strong>${escapeHtml(tip)}</div>
                  </div>`
                : ''
            }
          </article>
        `;
      })
      .join('');

    // 頂層獨立比較表（若有）
    const extraTables = Array.isArray(currentLesson.comparisonTables)
      ? currentLesson.comparisonTables.map((t) => buildTableHtml(t)).join('')
      : '';

    // 動態視覺容器插槽
    const visualsList = currentLesson.visuals || currentLesson.interactive_visuals || [];
    const visualSlotsHtml = visualsList
      .map(
        (vis, idx) => `
        <div class="lesson-visual-slot" id="lesson-visual-slot-${idx}"></div>
      `
      )
      .join('');

    // 因果思考引導題（相容 causalPrompts 與 causal_prompts）
    const causalPrompts = currentLesson.causalPrompts || currentLesson.causal_prompts || [];
    const causalHtml = causalPrompts
      .map((cp, idx) => {
        const steps = cp.steps || cp.reasoning_steps || [];
        return `
          <article class="causal-prompt-card" data-prompt-idx="${idx}">
            <span class="tag tag-warning">因果推論思辨題 ${idx + 1}</span>
            <h4>${escapeHtml(cp.question)}</h4>
            ${cp.hint ? `<p class="section-subtitle">思考線索：${escapeHtml(cp.hint)}</p>` : ''}
            <button type="button" class="btn btn-outline btn-sm js-toggle-causal" data-target="causal-ans-${idx}">
              展開完整因果推導解析
            </button>
            <div class="causal-answer-panel is-hidden" id="causal-ans-${idx}">
              ${
                steps.length > 0
                  ? `<ol>${steps.map((s) => `<li>${escapeHtml(s)}</li>`).join('')}</ol>`
                  : ''
              }
              ${cp.conclusion ? `<p><strong>核心結論：</strong>${escapeHtml(cp.conclusion)}</p>` : ''}
            </div>
          </article>
        `;
      })
      .join('');

    // 單元內嵌速記翻轉卡
    const flashcards = Array.isArray(currentLesson.flashcards) ? currentLesson.flashcards : [];
    const flashcardsHtml =
      flashcards.length > 0
        ? `
          <section class="card" aria-label="本單元重點速記翻轉卡">
            <div class="section-header">
              <div>
                <h2 class="section-title">${getIconSvg('layers', 22)} 核心知識速記翻轉卡（點擊卡片翻面）</h2>
                <p class="section-subtitle">共 ${flashcards.length} 張重點記憶卡，亦可進入全螢幕間隔記憶闖關模式</p>
              </div>
              <a href="#/arena/flashcard_memory?unit=${encodeURIComponent(currentLesson.id)}" class="btn btn-secondary btn-sm">
                全螢幕記憶闖關
              </a>
            </div>
            <div class="balanced-grid-2">
              ${flashcards
                .map(
                  (fc, idx) => `
                  <div class="flashcard-stage">
                    <div class="flashcard js-inline-flashcard" tabindex="0" role="button" data-flipped="false" aria-label="翻轉記憶卡 ${idx + 1}">
                      <div class="flashcard-face flashcard-front">
                        <span class="tag">${escapeHtml(fc.tag || fc.category || '核心概念')}</span>
                        <p>${escapeHtml(fc.front)}</p>
                        <span class="section-subtitle">點擊查看解答</span>
                      </div>
                      <div class="flashcard-face flashcard-back">
                        <p>${escapeHtml(fc.back)}</p>
                      </div>
                    </div>
                  </div>
                `
                )
                .join('')}
            </div>
          </section>
        `
        : '';

    // 篩選本單元對應之會考題庫題目（支援全部單元刷題或重抽，不再限縮於前 4 題）
    const unitQuestions = questions.filter((q) => (q.unitId || q.unit_id) === currentLesson.id);
    const unitQuizHtml =
      unitQuestions.length > 0
        ? `
          <section class="card" aria-label="本單元會考風格隨堂演練">
            <div class="section-header">
              <div>
                <h2 class="section-title">${getIconSvg('clipboard', 22)} 單元會考精選隨堂演練（共 ${unitQuestions.length} 題）</h2>
                <p class="section-subtitle">立即檢驗本單元全部會考精選試題，作答結果將同步更新單元熟練度、能力雷達與錯題本</p>
              </div>
              <a href="#/exam?preset=custom" class="btn btn-outline btn-sm">前往完整模擬考</a>
            </div>
            <div id="unit-inline-quiz-list" class="exam-shell">
              ${unitQuestions
                .map(
                  (q, qIdx) => `
                  <article class="question-card" data-qid="${escapeHtml(q.id)}">
                    <div class="filter-row">
                      <span class="tag ${subjectId === 'history' ? 'tag-hist' : 'tag-geo'}">第 ${qIdx + 1} 題</span>
                      ${q.examStyle ? `<span class="tag">${escapeHtml(q.examStyle)}</span>` : ''}
                    </div>
                    <p class="question-stem">${escapeHtml(q.stem)}</p>
                    <div class="game-options-list">
                      ${(q.options || [])
                        .map(
                          (opt) => `
                          <button type="button"
                                  class="game-option-btn js-unit-quiz-opt"
                                  data-qid="${escapeHtml(q.id)}"
                                  data-choice="${escapeHtml(opt.key)}"
                                  data-answer="${escapeHtml(q.answer)}">
                            (${escapeHtml(opt.key)}) ${escapeHtml(opt.text)}
                          </button>
                        `
                        )
                        .join('')}
                    </div>
                    <div class="explanation-panel is-hidden" id="quiz-exp-${escapeHtml(q.id)}">
                      <strong>標準答案：(${escapeHtml(q.answer)})</strong>
                      <p>${escapeHtml(typeof q.explanation === 'string' ? q.explanation : q.explanation?.core_reasoning || '')}</p>
                    </div>
                  </article>
                `
                )
                .join('')}
            </div>
          </section>
        `
        : '';

    const codesText = Array.isArray(currentLesson.curriculum_codes)
      ? currentLesson.curriculum_codes.join('、')
      : '';

    container.innerHTML = `
      <div class="learn-layout" data-subject-theme="${escapeHtml(subjectId)}">
        <!-- 左側課綱年級篩選與單元樹 -->
        <aside class="unit-sidebar" aria-label="${escapeHtml(subjectMeta.name)}課綱單元導覽">
          <div class="section-header">
            <h2 class="section-title">
              ${getIconSvg(subjectMeta.icon_id || 'book', 22)}
              <span>${escapeHtml(subjectMeta.name)}單元樹</span>
            </h2>
          </div>
          <div class="filter-row" role="tablist" aria-label="年級篩選">
            ${[
              { id: 'all', label: '全部' },
              { id: '7', label: '國七' },
              { id: '8', label: '國八' },
              { id: '9', label: '國九' }
            ]
              .map(
                (tab) => `
                <button type="button"
                        class="filter-chip js-grade-filter${gradeFilter === tab.id ? ' is-active' : ''}"
                        data-grade="${tab.id}"
                        data-active="${gradeFilter === tab.id}">
                  ${tab.label}
                </button>
              `
              )
              .join('')}
          </div>
          <hr />
          ${unitTreeHtml}
        </aside>

        <!-- 右側主課程圖文與動態互動區 -->
        <div class="lesson-main-column">
          <section class="page-title-banner" data-subject="${escapeHtml(subjectId)}">
            <div>
              <div class="page-banner-meta">
                <span>${escapeHtml(subjectMeta.name)} ・ 國${currentLesson.grade}（${escapeHtml(currentLesson.semester || '')}）</span>
                ${codesText ? `<span>・ 108課綱代碼：${escapeHtml(codesText)}</span>` : ''}
              </div>
              <h1 class="page-banner-heading">${escapeHtml(currentLesson.id)} ${escapeHtml(currentLesson.title)}</h1>
              <p class="page-banner-desc">${escapeHtml(currentLesson.summary || '')}</p>
              <div class="svg-progress-wrap">
                ${buildSvgProgressBar(latestProgress.masteryPct, subjectId === 'history' ? 'amber' : 'indigo')}
                <div class="kpi-subtext">
                  <span>本單元熟練度：${latestProgress.masteryPct}%（${escapeHtml(latestProgress.statusLabel)}）</span>
                </div>
              </div>
            </div>

            <div class="page-banner-actions">
              <button type="button" id="btn-mark-lesson-read" class="btn ${isRead ? 'btn-success' : 'btn-primary'}">
                ${getIconSvg('checkCircle', 19)}
                <span>${isRead ? '已完成重點閱讀' : '標記重點已讀 (+25 XP)'}</span>
              </button>
              <a href="#/arena/${subjectId === 'history' ? 'hist_detective' : 'geo_explorer'}" class="btn btn-outline">
                ${getIconSvg('gamepad', 19)}
                <span>進入${escapeHtml(subjectMeta.short_name)}闖關挑戰</span>
              </a>
            </div>
          </section>

          <!-- 核心圖文重點與斑馬紋比較表 -->
          <section class="card" aria-label="課綱重點知識與比較表">
            <div class="section-header">
              <div>
                <h2 class="section-title">${getIconSvg('book', 22)} 課綱結構化重點與圖表整理</h2>
                <p class="section-subtitle">對齊台灣 108 課綱學習內容與 108–115 會考高頻命題焦點</p>
              </div>
            </div>
            ${conceptsHtml}
            ${extraTables}
          </section>

          <!-- 動態互動視覺探索區 -->
          ${
            visualsList.length > 0
              ? `
                <section aria-label="動態視覺化互動探索">
                  <div class="section-header">
                    <h2 class="section-title">${getIconSvg(subjectId === 'history' ? 'timeline' : 'map', 22)} 動態視覺化互動探索</h2>
                  </div>
                  ${visualSlotsHtml}
                </section>
              `
              : ''
          }

          <!-- 因果思考引導題 -->
          ${
            causalPrompts.length > 0
              ? `
                <section class="card" aria-label="因果思考與素養推論引導">
                  <div class="section-header">
                    <h2 class="section-title">${getIconSvg('lightbulb', 22)} 因果思考與素養推論引導</h2>
                  </div>
                  ${causalHtml}
                </section>
              `
              : ''
          }

          <!-- 速記翻轉卡 -->
          ${flashcardsHtml}

          <!-- 單元隨堂演練 -->
          ${unitQuizHtml}

          <!-- 上一單元 / 下一單元導覽列 -->
          <nav class="card filter-row" aria-label="前後單元切換">
            ${
              prevLesson
                ? `<a href="#/learn/${encodeURIComponent(subjectId)}/${encodeURIComponent(prevLesson.id)}" class="btn btn-outline">
                    ${getIconSvg('arrowLeft', 18)}
                    <span>上一單元：${escapeHtml(prevLesson.id)} ${escapeHtml(prevLesson.title)}</span>
                  </a>`
                : '<span></span>'
            }
            ${
              nextLesson
                ? `<a href="#/learn/${encodeURIComponent(subjectId)}/${encodeURIComponent(nextLesson.id)}" class="btn btn-primary">
                    <span>下一單元：${escapeHtml(nextLesson.id)} ${escapeHtml(nextLesson.title)}</span>
                    ${getIconSvg('arrowRight', 18)}
                  </a>`
                : `<a href="#/exam" class="btn btn-success">
                    <span>已完成最後單元，前往模擬考驗收</span>
                    ${getIconSvg('arrowRight', 18)}
                  </a>`
            }
          </nav>
        </div>
      </div>
    `;

    // 1. 綁定左側年級篩選晶片
    container.querySelectorAll('.js-grade-filter').forEach((btn) => {
      btn.addEventListener('click', () => {
        gradeFilter = btn.getAttribute('data-grade') || 'all';
        renderFullPage();
      });
    });

    // 2. 綁定標記已讀按鈕
    const readBtn = container.querySelector('#btn-mark-lesson-read');
    if (readBtn) {
      readBtn.addEventListener('click', () => {
        const res = stateManager.markLessonRead(currentLesson.id);
        if (res && res.newlyRead) {
          gamification.evaluateBadges({ completedAny: true });
          toast.show({
            title: '完成單元重點閱讀',
            message: `已獲得 +25 XP，${currentLesson.id} 熟練度提升至 ${res.masteryPct}%！`,
            variant: 'success'
          });
        }
        renderFullPage();
      });
    }

    // 3. 掛載動態互動視覺元件
    visualsList.forEach((vis, idx) => {
      const slot = container.querySelector(`#lesson-visual-slot-${idx}`);
      if (slot) {
        const widget = instantiateVisualWidget(slot, vis, context);
        if (widget) {
          mountedWidgets.push(widget);
        }
      }
    });

    // 4. 綁定因果推論展開按鈕
    container.querySelectorAll('.js-toggle-causal').forEach((btn) => {
      btn.addEventListener('click', () => {
        const targetId = btn.getAttribute('data-target');
        const panel = targetId ? container.querySelector(`#${targetId}`) : null;
        if (panel) {
          const willShow = panel.classList.contains('is-hidden');
          panel.classList.toggle('is-hidden', !willShow);
          btn.textContent = willShow ? '收合因果推導解析' : '展開完整因果推導解析';
        }
      });
    });

    // 5. 綁定內嵌翻轉卡 3D 翻面
    container.querySelectorAll('.js-inline-flashcard').forEach((cardEl) => {
      const toggleFlip = () => {
        const cur = cardEl.getAttribute('data-flipped') === 'true';
        cardEl.setAttribute('data-flipped', String(!cur));
      };
      cardEl.addEventListener('click', toggleFlip);
      cardEl.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          toggleFlip();
        }
      });
    });

    // 6. 綁定單元隨堂演練作答事件
    container.querySelectorAll('.js-unit-quiz-opt').forEach((optBtn) => {
      optBtn.addEventListener('click', () => {
        const qid = optBtn.getAttribute('data-qid');
        const choice = optBtn.getAttribute('data-choice');
        const ans = optBtn.getAttribute('data-answer');
        const cardEl = optBtn.closest('.question-card');
        if (!cardEl || cardEl.getAttribute('data-answered') === 'true') return;

        cardEl.setAttribute('data-answered', 'true');
        const isCorrect = choice === ans;

        cardEl.querySelectorAll('.js-unit-quiz-opt').forEach((b) => {
          const bChoice = b.getAttribute('data-choice');
          b.disabled = true;
          if (bChoice === ans) {
            b.setAttribute('data-judge', 'correct');
          } else if (bChoice === choice) {
            b.setAttribute('data-judge', 'wrong');
          }
        });

        const expEl = container.querySelector(`#quiz-exp-${CSS.escape(qid || '')}`);
        if (expEl) {
          expEl.classList.remove('is-hidden');
        }

        const qObj = unitQuestions.find((item) => item.id === qid);
        const reward = gamification.awardAnswer({
          isCorrect,
          unitId: currentLesson.id,
          subject: subjectId,
          grade: currentLesson.grade,
          questionId: qid,
          userChoice: choice || '',
          combo: isCorrect ? 1 : 0,
          radarDimension: qObj?.radarDimension,
          reason: '單元隨堂演練'
        });

        if (isCorrect) {
          toast.show({
            title: '隨堂演練答對！',
            message: `獲得 +${reward.earnedXp} XP，單元熟練度同步提升。`,
            variant: 'success'
          });
        } else {
          toast.show({
            title: '本題已收錄至智慧錯題本',
            message: '請詳閱下方解析，稍後可至錯題本複習鞏固。',
            variant: 'warning'
          });
        }
      });
    });
  };

  renderFullPage();

  return () => {
    cleanupWidgets();
  };
}
