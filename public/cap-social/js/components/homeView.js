/**
 * 全站學習總覽儀表板視圖（homeView.js）
 * 呈現：明確標題橫幅、四欄對稱 KPI 摘要卡、國七至國九課綱進度斑馬紋總表、六維度能力雷達圖與快速行動入口
 */

import { getIconSvg } from './icons.js';
import { renderKpiCardsHtml, buildSvgProgressBar } from './kpiBanner.js';
import { RadarChartWidget } from '../modules/gamification.js';

function escapeHtml(text) {
  return String(text ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function renderHomeView(container, context) {
  const { stateManager, gamification, dataset } = context;
  const state = stateManager.getState();

  const geoLessons = dataset.geographyLessonsList || [];
  const histLessons = dataset.historyLessonsList || [];
  const geoQuestions = dataset.geographyQuestionsList || [];
  const histQuestions = dataset.historyQuestionsList || [];
  const totalUnits = geoLessons.length + histLessons.length;

  // 計算國七、國八、國九兩科進度彙整列（供斑馬紋進度對照表顯示）
  const gradeSummaryRows = [7, 8, 9].map((grade) => {
    const gUnits = geoLessons.filter((u) => Number(u.grade) === grade);
    const hUnits = histLessons.filter((u) => Number(u.grade) === grade);
    const gDone = gUnits.filter((u) => {
      const p = state.unitProgress?.[u.id];
      return p && (p.read || p.readCompleted || Number(p.total) > 0);
    }).length;
    const hDone = hUnits.filter((u) => {
      const p = state.unitProgress?.[u.id];
      return p && (p.read || p.readCompleted || Number(p.total) > 0);
    }).length;

    const gradeThemeMap = {
      7: { label: '國七（七上／七下）', geoTheme: '台灣自然環境、人口產業與區域特色', histTheme: '台灣史：史前原民、荷鄭、清治、日治與戰後' },
      8: { label: '國八（八上／八下）', geoTheme: '中國地理、東北亞、東南亞、南亞與西亞北非', histTheme: '中國與東亞史：商周隋唐、宋元明清至現代東亞' },
      9: { label: '國九（九上／九下）', geoTheme: '歐洲俄羅斯、美洲、非洲、大洋洲與全球永續', histTheme: '世界史：古典宗教、近代雙元革命至冷戰全球化' }
    };

    const gFirst = gUnits[0] ? gUnits[0].id : 'G7-U1';
    const hFirst = hUnits[0] ? hUnits[0].id : 'H-7A-01';

    return {
      grade,
      ...gradeThemeMap[grade],
      geoCountStr: `${gDone} / ${gUnits.length} 單元`,
      histCountStr: `${hDone} / ${hUnits.length} 單元`,
      geoLink: `#/learn/geography/${encodeURIComponent(gFirst)}?grade=${grade}`,
      histLink: `#/learn/history/${encodeURIComponent(hFirst)}?grade=${grade}`
    };
  });

  const geoProgressDone = geoLessons.filter((u) => {
    const p = state.unitProgress?.[u.id];
    return p && (p.read || p.readCompleted || Number(p.total) > 0);
  }).length;
  const histProgressDone = histLessons.filter((u) => {
    const p = state.unitProgress?.[u.id];
    return p && (p.read || p.readCompleted || Number(p.total) > 0);
  }).length;

  const geoPct = geoLessons.length > 0 ? Math.round((geoProgressDone / geoLessons.length) * 100) : 0;
  const histPct = histLessons.length > 0 ? Math.round((histProgressDone / histLessons.length) * 100) : 0;

  container.innerHTML = `
    <section class="page-title-banner">
      <div>
        <div class="page-banner-meta">
          ${getIconSvg('academy', 18)}
          <span>十二年國教 108 課綱對齊 ・ 108–115 年國中教育會考（CAP）趨勢精熟系統</span>
        </div>
        <h1 class="page-banner-heading">社會領域地理與歷史整合學習總覽</h1>
        <p class="page-banner-desc">
          結合結構化重點圖文、SVG 互動地圖與動態氣候圖、三軸同步歷史時間軸、四大遊戲闖關挑戰及完整 70 分鐘會考模擬考系統，循序漸進培養圖表轉譯與史料因果推論素養。
        </p>
      </div>
      <div class="page-banner-actions">
        <a href="#/exam" class="btn btn-primary btn-lg">
          ${getIconSvg('clipboard', 20)}
          <span>開始會考模擬測驗</span>
        </a>
        <a href="#/arena" class="btn btn-outline btn-lg">
          ${getIconSvg('gamepad', 20)}
          <span>進入遊戲闖關區</span>
        </a>
      </div>
    </section>

    ${renderKpiCardsHtml({ state, totalUnitsCount: totalUnits })}

    <!-- 對稱雙欄：核心學科入口卡片 -->
    <section class="balanced-grid-2" aria-label="社會領域核心學科入口">
      <article class="card card-interactive" data-subject-theme="geography">
        <div class="section-header">
          <div>
            <span class="tag tag-geo">社會領域核心主軸（一）</span>
            <h2 class="section-title">${getIconSvg('globe', 24)} 地理科（國七至國九完整進度）</h2>
          </div>
          <span class="tag">${geoLessons.length} 單元 ・ ${geoQuestions.length} 道會考題</span>
        </div>
        <p>
          從台灣地形海岸、冬夏季風降水與人口金字塔出發，延伸至中國三級階梯、亞洲季風與石油航道、歐美非澳區域特色及全球氣候永續議題，全面強化空間圖表判讀能力。
        </p>
        <div class="svg-progress-wrap">
          ${buildSvgProgressBar(geoPct, 'indigo')}
          <div class="kpi-subtext">
            <span>目前學習進度：${geoProgressDone} / ${geoLessons.length} 單元（${geoPct}%）</span>
          </div>
        </div>
        <div class="filter-row" data-role="actions">
          <a href="#/learn/geography/${encodeURIComponent(state.lastVisitedUnit?.geography || (geoLessons[0]?.id ?? 'G7-U1'))}" class="btn btn-primary">
            ${getIconSvg('book', 18)}
            <span>進入地理課程單元</span>
          </a>
          <a href="#/explore/map" class="btn btn-secondary">
            ${getIconSvg('map', 18)}
            <span>互動地圖與氣候圖室</span>
          </a>
          <a href="#/arena/geo_explorer" class="btn btn-outline">
            <span>地理探險定位賽</span>
          </a>
        </div>
      </article>

      <article class="card card-interactive" data-subject-theme="history">
        <div class="section-header">
          <div>
            <span class="tag tag-hist">社會領域核心主軸（二）</span>
            <h2 class="section-title">${getIconSvg('scroll', 24)} 歷史科（國七至國九完整進度）</h2>
          </div>
          <span class="tag">${histLessons.length} 單元 ・ ${histQuestions.length} 道會考題</span>
        </div>
        <p>
          依 108 課綱「台灣史、中國與東亞史、世界史」三大分域編排，透過跨區域共時性時間軸、事件因果脈絡圖與文獻史料放大判讀卡，精準掌握時代轉折與條約制度脈絡。
        </p>
        <div class="svg-progress-wrap">
          ${buildSvgProgressBar(histPct, 'amber')}
          <div class="kpi-subtext">
            <span>目前學習進度：${histProgressDone} / ${histLessons.length} 單元（${histPct}%）</span>
          </div>
        </div>
        <div class="filter-row" data-role="actions">
          <a href="#/learn/history/${encodeURIComponent(state.lastVisitedUnit?.history || (histLessons[0]?.id ?? 'H-7A-01'))}" class="btn btn-primary">
            ${getIconSvg('book', 18)}
            <span>進入歷史課程單元</span>
          </a>
          <a href="#/explore/timeline" class="btn btn-secondary">
            ${getIconSvg('timeline', 18)}
            <span>台灣東亞世界同步時間軸</span>
          </a>
          <a href="#/arena/hist_detective" class="btn btn-outline">
            <span>歷史時空斷代偵探</span>
          </a>
        </div>
      </article>
    </section>

    <!-- 對稱雙欄：左欄國七至國九課綱進度斑馬紋總表 + 右欄社會科六角能力雷達圖 -->
    <section class="balanced-grid-2" aria-label="年級進度對照與能力雷達診斷">
      <article class="card">
        <div class="section-header">
          <div>
            <h2 class="section-title">${getIconSvg('layers', 22)} 國七至國九課綱學習進度對照表</h2>
            <p class="section-subtitle">點擊任一年級連結即可直接切入對應學年核心單元</p>
          </div>
          <a href="#/subjects" class="btn btn-outline btn-sm">檢視五科擴充藍圖</a>
        </div>

        <div class="table-responsive">
          <table class="zebra-table">
            <thead>
              <tr>
                <th>學年階段</th>
                <th>地理科主題與進度</th>
                <th>歷史科主題與進度</th>
              </tr>
            </thead>
            <tbody>
              ${gradeSummaryRows
                .map(
                  (row) => `
                <tr>
                  <td>
                    <strong>${escapeHtml(row.label)}</strong>
                  </td>
                  <td>
                    <div>${escapeHtml(row.geoTheme)}</div>
                    <div>
                      <span class="tag tag-geo">${escapeHtml(row.geoCountStr)}</span>
                      <a href="${row.geoLink}">前往學習</a>
                    </div>
                  </td>
                  <td>
                    <div>${escapeHtml(row.histTheme)}</div>
                    <div>
                      <span class="tag tag-hist">${escapeHtml(row.histCountStr)}</span>
                      <a href="${row.histLink}">前往學習</a>
                    </div>
                  </td>
                </tr>
              `
                )
                .join('')}
            </tbody>
          </table>
        </div>

        <div class="exam-tip-callout">
          <div>${getIconSvg('lightbulb', 22)}</div>
          <div>
            <strong>108–115 會考衝刺建議：</strong>
            近年社會科試題高度重視「氣候圖與經緯度結合」、「台灣史與東亞世界共時對照」及「長文圖表題組轉譯」。建議先瀏覽單元互動視覺元件，再透過模擬考檢驗 A++ 實力。
          </div>
        </div>
      </article>

      <article class="card">
        <div class="section-header">
          <div>
            <h2 class="section-title">${getIconSvg('radar', 22)} 社會科六維度素養能力雷達</h2>
            <p class="section-subtitle">依據闖關挑戰與模擬考作答紀錄即時動態演算</p>
          </div>
          <a href="#/profile" class="btn btn-outline btn-sm">成就徽章與詳情</a>
        </div>
        <div id="home-radar-mount"></div>
      </article>
    </section>

    <!-- 對稱三欄：互動探索、遊戲闖關與模擬評量特色捷徑 -->
    <section class="balanced-grid-3" aria-label="互動學習與評量模組捷徑">
      <article class="card card-interactive">
        <span class="tag tag-geo">動態圖表判讀</span>
        <h3>地理地圖、氣候圖與人口金字塔</h3>
        <p>自由切換台灣與世界分區地圖、基隆與高雄雙測站氣候圖對比、等高線地形剖面與時區換算器。</p>
        <a href="#/explore/map" class="btn btn-outline">開啟地理探索室</a>
      </article>

      <article class="card card-interactive">
        <span class="tag tag-warning">遊戲化記憶與連擊</span>
        <h3>90秒限時連擊搶答與知識翻牌</h3>
        <p>透過間隔重複翻轉記憶卡與快節奏連擊問答累積 XP 經驗值，解鎖「全能社會宗師」稱號與專屬徽章。</p>
        <a href="#/arena" class="btn btn-outline">前往四大闖關模式</a>
      </article>

      <article class="card card-interactive">
        <span class="tag tag-success">擬真會考實戰</span>
        <h3>108–115 會考模擬考與弱點診斷</h3>
        <p>完整支援單題與閱讀圖表題組、擬真題號作答卡、70分鐘計時與 A++ 至 C 七等級換算及錯題自動收錄。</p>
        <a href="#/exam" class="btn btn-outline">進入模擬考中心</a>
      </article>
    </section>
  `;

  const radarMount = container.querySelector('#home-radar-mount');
  let radarInstance = null;
  if (radarMount) {
    radarInstance = new RadarChartWidget(radarMount, {
      stateManager,
      gamification
    });
    radarInstance.render();
  }

  return () => {
    if (radarInstance && typeof radarInstance.destroy === 'function') {
      radarInstance.destroy();
    }
  };
}
