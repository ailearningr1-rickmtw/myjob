/**
 * 全站學習總覽儀表板視圖（homeView.js）
 * 新國風青綠山水大改版：
 * 1. SVG 青綠山水卷軸 Hero 主視覺 ＋ 今日連勝火焰 ＋ 每日三大任務進度與國風寶箱領取
 * 2. 一鍵「開始今日闖關」Duolingo 風格立體 3D 按鈕
 * 3. 四欄強化視覺 KPI 摘要卡片
 * 4. 四大直達競技卡（山河探索地圖、歷史時空卷軸、會考魔王對決、配對消消樂）
 * 5. 國七至國九課綱進度斑馬紋對照表 ＋ 六角 SVG 能力雷達圖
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

function buildLandscapeHeroSvg() {
  return `
    <svg class="hero-landscape-bg" viewBox="0 0 1200 380" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id="skyMistGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#1E4D6B" stop-opacity="0.65" />
          <stop offset="100%" stop-color="#2D6B59" stop-opacity="0.45" />
        </linearGradient>
        <linearGradient id="farPeakGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#4A8B7C" stop-opacity="0.7" />
          <stop offset="100%" stop-color="#1E3A5F" stop-opacity="0.2" />
        </linearGradient>
        <linearGradient id="nearPeakGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#3B826D" stop-opacity="0.92" />
          <stop offset="100%" stop-color="#132C44" stop-opacity="0.88" />
        </linearGradient>
      </defs>
      <rect x="0" y="0" width="1200" height="380" fill="url(#skyMistGrad)" />
      <!-- 赤金旭日與雲紋 -->
      <circle cx="960" cy="86" r="44" fill="#DBA242" opacity="0.55" />
      <circle cx="960" cy="86" r="62" fill="none" stroke="#FDEAA8" stroke-width="1.5" opacity="0.4" />
      <!-- 遠景疊嶂 -->
      <path d="M 0 260 Q 160 120 320 210 T 680 175 T 1020 205 L 1200 155 L 1200 380 L 0 380 Z" fill="url(#farPeakGrad)" />
      <!-- 中景青綠山峰與描金輪廓 -->
      <path d="M -20 380 L 140 190 Q 220 130 300 220 T 560 190 T 860 230 T 1120 165 L 1220 220 L 1220 380 Z" fill="url(#nearPeakGrad)" stroke="#DBA242" stroke-width="2" />
      <!-- 雲氣留白線 -->
      <path d="M 80 285 Q 240 260 420 290 T 820 275 T 1140 295" fill="none" stroke="#FDEAA8" stroke-width="1.6" opacity="0.45" />
    </svg>
  `;
}

export function renderHomeView(container, context) {
  const { stateManager, gamification, dataset, toast } = context;

  const draw = () => {
    const state = stateManager.getState();
    const geoLessons = dataset.geographyLessonsList || [];
    const histLessons = dataset.historyLessonsList || [];
    const geoQuestions = dataset.geographyQuestionsList || [];
    const histQuestions = dataset.historyQuestionsList || [];
    const totalUnits = geoLessons.length + histLessons.length;
    const totalQuestions = geoQuestions.length + histQuestions.length;

    const streak = state.streak || {
      count: 1,
      dailyQuests: { lessonOrChallenge: false, correctEight: 0, matchOrBoss: false },
      claimedChest: false
    };
    const dq = streak.dailyQuests || {};
    const correctEight = Math.min(8, Number(dq.correctEight) || 0);
    const allQuestsDone =
      Boolean(dq.lessonOrChallenge) && correctEight >= 8 && Boolean(dq.matchOrBoss);
    const chestClaimed = Boolean(streak.claimedChest);

    const questItems = [
      {
        title: '完成 1 次單元閱讀或關卡挑戰',
        progressText: dq.lessonOrChallenge ? '已完成' : '0 / 1',
        pct: dq.lessonOrChallenge ? 100 : 0,
        done: Boolean(dq.lessonOrChallenge)
      },
      {
        title: '累計答對 8 題會考精選試題',
        progressText: `${correctEight} / 8 題`,
        pct: Math.round((correctEight / 8) * 100),
        done: correctEight >= 8
      },
      {
        title: '挑戰 1 場「配對消消樂」或「魔王對決」',
        progressText: dq.matchOrBoss ? '已完成' : '0 / 1',
        pct: dq.matchOrBoss ? 100 : 0,
        done: Boolean(dq.matchOrBoss)
      }
    ];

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
      <!-- 1. 新國風青綠山水卷軸主視覺 Hero ＋ 今日連勝與每日三大任務面板 -->
      <section class="hero-landscape" aria-label="今日學習征途與每日任務">
        ${buildLandscapeHeroSvg()}
        <div class="hero-landscape-inner">
          <div>
            <div class="hero-landscape-badge">
              ${getIconSvg('academy', 18)}
              <span>新國風青綠山水學園 ・ 108 課綱 ${totalUnits} 單元 ・ ${totalQuestions} 題會考實戰庫</span>
            </div>
            <h1 class="hero-landscape-title">千里江山史地征途：每天闖關 10 分鐘，直取會考 A++</h1>
            <p class="hero-landscape-desc">
              透過重點高亮與一鍵遮罩背誦快速鎖定必考核心，再進入山河征途地圖、會考魔王對決與配對消消樂，邊玩邊掌握 108–115 會考素養關鍵！
            </p>
            <div class="filter-row">
              <a href="#/arena/quest_map" class="btn btn-gold btn-lg">
                ${getIconSvg('sword', 20)}
                <span>開始今日山河闖關</span>
              </a>
              <a href="#/exam" class="btn btn-success btn-lg">
                ${getIconSvg('clipboard', 20)}
                <span>挑戰 70 分鐘會考模擬</span>
              </a>
              <a href="#/learn/geography/${encodeURIComponent(state.lastVisitedUnit?.geography || 'G7-U1')}" class="btn btn-outline btn-lg">
                <span>接續上次單元進度</span>
              </a>
            </div>
          </div>

          <aside class="hero-daily-panel" aria-label="今日連勝與每日三大任務">
            <div class="section-header">
              <span class="streak-flame-badge">
                ${getIconSvg('flame', 19)}
                <span>連續學習 ${Math.max(1, Number(streak.count) || 1)} 天</span>
              </span>
              <span class="tag tag-warning">每日三大任務</span>
            </div>

            <div class="daily-quest-list">
              ${questItems
                .map(
                  (q) => `
                  <div class="daily-quest-card" data-done="${q.done}">
                    <div class="daily-quest-top">
                      <span>${escapeHtml(q.title)}</span>
                      <span class="tag ${q.done ? 'tag-success' : ''}">${escapeHtml(q.progressText)}</span>
                    </div>
                    ${buildSvgProgressBar(q.pct, q.done ? 'jade' : 'amber')}
                  </div>
                `
                )
                .join('')}
            </div>

            <div class="filter-row">
              <button type="button"
                      id="btn-claim-daily-chest"
                      class="quest-chest-btn"
                      data-ready="${allQuestsDone && !chestClaimed}"
                      data-claimed="${chestClaimed}"
                      ${!allQuestsDone || chestClaimed ? 'disabled' : ''}>
                ${getIconSvg('chest', 20)}
                <span>${chestClaimed ? '今日國風寶箱已領取 (+100 XP)' : allQuestsDone ? '開啟今日國風寶箱 (+100 XP)' : '完成三項任務即可開啟寶箱 (+100 XP)'}</span>
              </button>
            </div>
          </aside>
        </div>
      </section>

      <!-- 2. 四欄強化視覺 KPI 摘要卡片 -->
      ${renderKpiCardsHtml({ state, totalUnitsCount: totalUnits })}

      <!-- 3. 四大直達競技與探索卡片（分區色彩識別） -->
      <section class="balanced-grid-2" aria-label="四大主題探索與競技入口">
        <article class="card card-interactive card-geo">
          <div class="section-header">
            <div>
              <span class="tag tag-geo">青綠山水探索區 ・ ${geoLessons.length} 單元 / ${geoQuestions.length} 題</span>
              <h2 class="section-title">${getIconSvg('globe', 24)} 地理科課程與互動圖表探索</h2>
            </div>
            <span class="seal-tag" data-seal="core">必考圖表</span>
          </div>
          <p>
            結合 SVG 台灣與世界互動地圖、基隆高雄雙站動態氣候圖、等高線剖面與人口金字塔，搭配「一鍵遮罩背誦」秒記地形與季風考點！
          </p>
          <div class="svg-progress-wrap">
            ${buildSvgProgressBar(geoPct, 'jade')}
            <div class="kpi-subtext">
              <span>地理單元涵蓋進度：${geoProgressDone} / ${geoLessons.length} 單元（${geoPct}%）</span>
            </div>
          </div>
          <div class="filter-row">
            <a href="#/learn/geography/${encodeURIComponent(state.lastVisitedUnit?.geography || 'G7-U1')}" class="btn btn-success">
              <span>進入地理課程與遮罩背誦</span>
            </a>
            <a href="#/explore/map" class="btn btn-outline">
              <span>地圖氣候探索室</span>
            </a>
          </div>
        </article>

        <article class="card card-interactive card-hist">
          <div class="section-header">
            <div>
              <span class="tag tag-hist">靛青赤金卷軸 ・ ${histLessons.length} 單元 / ${histQuestions.length} 題</span>
              <h2 class="section-title">${getIconSvg('scroll', 24)} 歷史科課程與三軸同步時間軸</h2>
            </div>
            <span class="seal-tag" data-seal="highfreq">共時脈絡</span>
          </div>
          <p>
            涵蓋台灣史、中國與東亞史、世界史 32 個完整單元，提供「台灣 × 東亞 × 世界」三軌同步對照時間軸、因果展開圖與文獻史料判讀卡。
          </p>
          <div class="svg-progress-wrap">
            ${buildSvgProgressBar(histPct, 'amber')}
            <div class="kpi-subtext">
              <span>歷史單元涵蓋進度：${histProgressDone} / ${histLessons.length} 單元（${histPct}%）</span>
            </div>
          </div>
          <div class="filter-row">
            <a href="#/learn/history/${encodeURIComponent(state.lastVisitedUnit?.history || 'H-7A-01')}" class="btn btn-warning">
              <span>進入歷史課程與史料判讀</span>
            </a>
            <a href="#/explore/timeline" class="btn btn-outline">
              <span>開啟三軸時間軸</span>
            </a>
          </div>
        </article>

        <article class="card card-interactive card-arena">
          <div class="section-header">
            <div>
              <span class="tag tag-danger">硃砂赤金競技場 ・ 致敬 Duolingo &amp; Quizlet</span>
              <h2 class="section-title">${getIconSvg('sword', 24)} 會考魔王對決 × 配對消消樂</h2>
            </div>
            <span class="seal-tag" data-seal="core">雙倍 XP</span>
          </div>
          <p>
            挑戰「季風龍王、大航海霸主、近代條約考官、冷戰鐵幕策士」四大國風魔王觸發必殺一擊，或挑戰限時卡片配對消消樂刷新最佳秒數！
          </p>
          <div class="filter-row">
            <a href="#/arena/boss_battle" class="btn btn-danger">
              <span>會考魔王對決</span>
            </a>
            <a href="#/arena/match_rush" class="btn btn-primary">
              <span>配對消消樂</span>
            </a>
            <a href="#/arena/quest_map" class="btn btn-outline">
              <span>山河征途地圖</span>
            </a>
          </div>
        </article>

        <article class="card card-interactive card-exam">
          <div class="section-header">
            <div>
              <span class="tag tag-success">仿 108–115 會考雙欄考場 ・ 四色高辨識選項</span>
              <h2 class="section-title">${getIconSvg('clipboard', 24)} 國中教育會考模擬評量與錯題診斷</h2>
            </div>
            <span class="seal-tag" data-seal="trap">智慧組卷</span>
          </div>
          <p>
            優先抽取未作答與曾答錯題目，支援多回不重複 54 題模擬考與分單元深度刷題，交卷立即換算 A++~C 等級並自動收錄錯題本。
          </p>
          <div class="filter-row">
            <a href="#/exam" class="btn btn-primary">
              <span>進入模擬考中心</span>
            </a>
            <a href="#/notebook" class="btn btn-outline">
              <span>智慧錯題本重練</span>
            </a>
          </div>
        </article>
      </section>

      <!-- 4. 對稱雙欄：國七至國九課綱進度斑馬紋總表 + 社會科六角能力雷達圖 -->
      <section class="balanced-grid-2" aria-label="年級進度對照與能力雷達診斷">
        <article class="card">
          <div class="section-header">
            <div>
              <h2 class="section-title">${getIconSvg('layers', 22)} 國七至國九課綱學習進度對照表</h2>
              <p class="section-subtitle">點擊任一年級連結即可直接切入對應學年核心單元</p>
            </div>
            <a href="#/subjects" class="btn btn-outline btn-sm">檢視跨科擴充架構</a>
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
                    <td><strong>${escapeHtml(row.label)}</strong></td>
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

          <div class="cinnabar-callout">
            <div>${getIconSvg('lightbulb', 22)}</div>
            <div>
              <strong>高效衝刺建議：</strong>
              進入單元頁後，請善用頂部的「30秒必考速覽卡」與「一鍵遮罩背誦模式」，先翻開遮罩檢驗關鍵詞記憶，再到「山河闖關地圖」奪取 3 星征服領地！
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
    `;

    const claimBtn = container.querySelector('#btn-claim-daily-chest');
    if (claimBtn) {
      claimBtn.addEventListener('click', () => {
        const res = stateManager.claimDailyChest();
        if (res.ok) {
          toast.show({
            title: '國風寶箱開啟成功！',
            message: `恭喜達成今日三大任務，獲得 +${res.xpAdded} XP 獎勵！`,
            variant: 'achievement'
          });
          draw();
        }
      });
    }

    const radarMount = container.querySelector('#home-radar-mount');
    if (radarMount) {
      const radar = new RadarChartWidget(radarMount, { stateManager, gamification });
      radar.render();
    }
  };

  draw();
  return null;
}
