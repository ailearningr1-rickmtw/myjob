/**
 * 全站學習總覽儀表板視圖（homeView.js）
 * 跨領域整合：地理科、歷史科、英語文科（文法句構／4000 單字／聽寫寫作／聽讀模擬考）
 * 嚴禁表情符號、零 Inline CSS、純 SVG 進度條與雷達圖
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
      <circle cx="960" cy="86" r="44" fill="#DBA242" opacity="0.55" />
      <circle cx="960" cy="86" r="62" fill="none" stroke="#FDEAA8" stroke-width="1.5" opacity="0.4" />
      <path d="M 0 260 Q 160 120 320 210 T 680 175 T 1020 205 L 1200 155 L 1200 380 L 0 380 Z" fill="url(#farPeakGrad)" />
      <path d="M -20 380 L 140 190 Q 220 130 300 220 T 560 190 T 860 230 T 1120 165 L 1220 220 L 1220 380 Z" fill="url(#nearPeakGrad)" stroke="#DBA242" stroke-width="2" />
      <path d="M 80 285 Q 240 260 420 290 T 820 275 T 1140 295" fill="none" stroke="#FDEAA8" stroke-width="1.6" opacity="0.45" />
    </svg>
  `;
}

function countCompletedUnits(lessons, state) {
  return lessons.filter((u) => {
    const p = state.unitProgress?.[u.id];
    return p && (p.read || p.readCompleted || Number(p.total) > 0);
  }).length;
}

export function renderHomeView(container, context) {
  const { stateManager, gamification, dataset, toast } = context;
  let activeRadarTab = 'social';

  const draw = () => {
    const state = stateManager.getState();
    const geoLessons = dataset.geographyLessonsList || [];
    const histLessons = dataset.historyLessonsList || [];
    const engLessons = dataset.englishLessonsList || [];
    const geoQuestions = dataset.geographyQuestionsList || [];
    const histQuestions = dataset.historyQuestionsList || [];
    const engQuestions = dataset.englishQuestionsList || [];
    const engWords = dataset.englishVocabData?.words || [];

    const totalUnits = geoLessons.length + histLessons.length + engLessons.length;
    const totalQuestions = geoQuestions.length + histQuestions.length + engQuestions.length;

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
        title: '完成 1 次單元閱讀、單字複習或關卡挑戰',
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
      const eUnits = engLessons.filter((u) => Number(u.grade) === grade);

      const gDone = countCompletedUnits(gUnits, state);
      const hDone = countCompletedUnits(hUnits, state);
      const eDone = countCompletedUnits(eUnits, state);

      const gradeThemeMap = {
        7: {
          label: '國七（七上／七下）',
          geoTheme: '台灣自然環境、人口產業與區域特色',
          histTheme: '台灣史：史前原民、荷鄭、清治、日治與戰後',
          engTheme: 'be動詞與一般動詞時態、祈使句、疑問詞與基礎 1200 字'
        },
        8: {
          label: '國八（八上／八下）',
          geoTheme: '中國地理、東北亞、東南亞、南亞與西亞北非',
          histTheme: '中國與東亞史：商周隋唐、宋元明清至現代東亞',
          engTheme: '進行式／未來式、動狀詞、比較級、感官使役與連接詞子句'
        },
        9: {
          label: '國九（九上／九下）',
          geoTheme: '歐洲俄羅斯、美洲、非洲、大洋洲與全球永續',
          histTheme: '世界史：古典宗教、近代雙元革命至冷戰全球化',
          engTheme: '現在完成式、被動語態、關係代名詞與長篇克漏字整合'
        }
      };

      const gFirst = gUnits[0] ? gUnits[0].id : 'G7-U1';
      const hFirst = hUnits[0] ? hUnits[0].id : 'H-7A-01';
      const eFirst = eUnits[0] ? eUnits[0].id : `eng-g${grade}-u01`;

      return {
        grade,
        ...gradeThemeMap[grade],
        geoCountStr: `${gDone} / ${gUnits.length} 單元`,
        histCountStr: `${hDone} / ${hUnits.length} 單元`,
        engCountStr: eUnits.length > 0 ? `${eDone} / ${eUnits.length} 單元` : '教材同步建置中',
        geoLink: `#/learn/geography/${encodeURIComponent(gFirst)}?grade=${grade}`,
        histLink: `#/learn/history/${encodeURIComponent(hFirst)}?grade=${grade}`,
        engLink: `#/learn/english/${encodeURIComponent(eFirst)}?grade=${grade}`
      };
    });

    const geoProgressDone = countCompletedUnits(geoLessons, state);
    const histProgressDone = countCompletedUnits(histLessons, state);
    const engProgressDone = countCompletedUnits(engLessons, state);

    const geoPct = geoLessons.length > 0 ? Math.round((geoProgressDone / geoLessons.length) * 100) : 0;
    const histPct = histLessons.length > 0 ? Math.round((histProgressDone / histLessons.length) * 100) : 0;
    const engPct = engLessons.length > 0 ? Math.round((engProgressDone / engLessons.length) * 100) : 0;

    const srsReviewedCount = state.engVocabSrs ? Object.keys(state.engVocabSrs).length : 0;
    const vocabTotalCount = engWords.length > 0 ? engWords.length : 4000;
    const vocabPct = vocabTotalCount > 0 ? Math.min(100, Math.round((srsReviewedCount / vocabTotalCount) * 100)) : 0;
    const writingLogCount = Array.isArray(state.engWritingLog) ? state.engWritingLog.length : 0;

    const engDimSummaryHtml = ENG_RADAR_DIMENSIONS.map((dim) => {
      const stat = state.dimensionStats?.[dim.id] || { total: 0, correct: 0 };
      const total = Number(stat.total) || 0;
      const correct = Number(stat.correct) || 0;
      const acc = total > 0 ? Math.round((correct / total) * 100) : 0;
      return `
        <div class="daily-quest-card">
          <div class="daily-quest-top">
            <span>${escapeHtml(dim.label)}</span>
            <span class="tag tag-english">${total > 0 ? `${acc}% (${correct}/${total})` : '尚無紀錄'}</span>
          </div>
          ${buildSvgProgressBar(acc, 'turquoise')}
        </div>
      `;
    }).join('');

    container.innerHTML = `
      <!-- 1. 新國風青綠山水卷軸主視覺 Hero ＋ 今日連勝與每日三大任務面板 -->
      <section class="hero-landscape" aria-label="今日學習征途與每日任務">
        ${buildLandscapeHeroSvg()}
        <div class="hero-landscape-inner">
          <div>
            <div class="hero-landscape-badge">
              ${getIconSvg('academy', 18)}
              <span>新國風會考整合學園 ・ 108 課綱 ${totalUnits} 單元 ・ ${totalQuestions} 題實戰庫 ・ ${vocabTotalCount} 英語字彙</span>
            </div>
            <h1 class="hero-landscape-title">史地素養 × 英語聽讀寫：每天精進 15 分鐘，穩取會考 A++</h1>
            <p class="hero-landscape-desc">
              整合地理動態圖表、歷史三軸時空脈絡、英語文法句構理解與台式英文診斷、4000 單字間隔記憶館及仿會考全真聽力閱讀模擬考，一站達成跨科精熟！
            </p>
            <div class="filter-row">
              <a href="#/learn/english/${encodeURIComponent(state.lastVisitedUnit?.english || 'eng-g7-u01')}" class="btn btn-turquoise btn-lg">
                ${getIconSvg('language', 20)}
                <span>進入英語文法課程</span>
              </a>
              <a href="#/english/vocab" class="btn btn-gold btn-lg">
                ${getIconSvg('cards', 20)}
                <span>4000 單字記憶館</span>
              </a>
              <a href="#/arena/quest_map" class="btn btn-primary btn-lg">
                ${getIconSvg('sword', 20)}
                <span>山河史地闖關</span>
              </a>
              <a href="#/exam" class="btn btn-success btn-lg">
                ${getIconSvg('clipboard', 20)}
                <span>會考模擬評量</span>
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

      <!-- 3. 六大主題探索與實戰入口卡片（對稱雙欄三列） -->
      <section class="balanced-grid-2" aria-label="跨科學習與互動實戰入口">
        <article class="card card-interactive card-english">
          <div class="section-header">
            <div>
              <span class="tag tag-english">松石青碧聽讀寫 ・ ${engLessons.length} 單元 / ${engQuestions.length} 題</span>
              <h2 class="section-title">${getIconSvg('language', 24)} 英語文科文法句構與聽寫實驗室</h2>
            </div>
            <span class="seal-tag" data-seal="core">理解不死背</span>
          </div>
          <p>
            國七至國九循序漸進句型拆解、台式英文誤區對照、Web Speech 原音朗讀、聽音聽寫逐字比對與寫作即時校正建議（已累積 ${writingLogCount} 筆實作）。
          </p>
          <div class="svg-progress-wrap">
            ${buildSvgProgressBar(engPct, 'turquoise')}
            <div class="kpi-subtext">
              <span>英語單元進度：${engProgressDone} / ${engLessons.length} 單元（${engPct}%）</span>
            </div>
          </div>
          <div class="filter-row">
            <a href="#/learn/english/${encodeURIComponent(state.lastVisitedUnit?.english || 'eng-g7-u01')}" class="btn btn-turquoise">
              <span>進入英語文法課程</span>
            </a>
            <a href="#/english/lab" class="btn btn-outline">
              <span>聽寫與寫作實驗室</span>
            </a>
          </div>
        </article>

        <article class="card card-interactive card-english">
          <div class="section-header">
            <div>
              <span class="tag tag-english">分級詞彙記憶館 ・ 1200 / 2000 / 3000 / 4000</span>
              <h2 class="section-title">${getIconSvg('cards', 24)} 4000 單字遊戲與段落語境記憶館</h2>
            </div>
            <span class="seal-tag" data-seal="highfreq">SRS 間隔記憶</span>
          </div>
          <p>
            支援 1200 至 4000 單字分層複習、SM-2 智慧間隔排程與 84 篇故事段落記憶，並專為 LV2 至 LV4 打造字根拼圖解碼、單字魔王對決、易混字排雷與搭配詞快打。
          </p>
          <div class="svg-progress-wrap">
            ${buildSvgProgressBar(vocabPct, 'turquoise')}
            <div class="kpi-subtext">
              <span>已納入 SRS 複習字彙：${srsReviewedCount} / ${vocabTotalCount} 字</span>
            </div>
          </div>
          <div class="filter-row">
            <a href="#/english/vocab" class="btn btn-turquoise">
              <span>進入 4000 單字館</span>
            </a>
            <a href="#/english/vocab?mode=boss&level=2" class="btn btn-outline">
              <span>LV2–LV4 魔王對決</span>
            </a>
            <a href="#/exam/english_full" class="btn btn-outline">
              <span>英語聽讀全真模擬</span>
            </a>
          </div>
        </article>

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
            涵蓋台灣史、中國與東亞史、世界史完整單元，提供「台灣 × 東亞 × 世界」三軌同步對照時間軸、因果展開圖與文獻史料判讀卡。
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
            挑戰四大國風魔王觸發必殺一擊，或進入限時卡片配對消消樂刷新最佳秒數，累積連勝天數與榮譽徽章！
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
              <span class="tag tag-success">仿 108–115 會考雙欄考場 ・ 跨科整合評量</span>
              <h2 class="section-title">${getIconSvg('clipboard', 24)} 國中教育會考模擬評量與錯題診斷</h2>
            </div>
            <span class="seal-tag" data-seal="trap">智慧組卷</span>
          </div>
          <p>
            支援社會科全真模擬、英語聽力＋閱讀全真模擬、108–115 歷屆真題演練與跨單元主題測驗，交卷立即換算 A++~C 等級。
          </p>
          <div class="filter-row">
            <a href="#/exam" class="btn btn-primary">
              <span>進入模擬考中心</span>
            </a>
            <a href="#/exam/english_past" class="btn btn-outline">
              <span>英語歷屆真題</span>
            </a>
            <a href="#/notebook" class="btn btn-outline">
              <span>智慧錯題本重練</span>
            </a>
          </div>
        </article>
      </section>

      <!-- 4. 對稱雙欄：國七至國九跨科課綱進度斑馬紋總表 + 雙領域六維度能力雷達 -->
      <section class="balanced-grid-2" aria-label="年級進度對照與能力雷達診斷">
        <article class="card">
          <div class="section-header">
            <div>
              <h2 class="section-title">${getIconSvg('layers', 22)} 國七至國九跨科課綱學習進度對照表</h2>
              <p class="section-subtitle">點擊任一學年科目連結即可直接切入對應核心單元</p>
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
                  <th>英語科主題與進度</th>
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
                    <td>
                      <div>${escapeHtml(row.engTheme)}</div>
                      <div>
                        <span class="tag tag-english">${escapeHtml(row.engCountStr)}</span>
                        <a href="${row.engLink}">前往學習</a>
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
              <strong>跨科衝刺建議：</strong>
              史地單元善用「30秒必考速覽卡」與「一鍵遮罩背誦」；英語單元可透過「句型拆解圖」、「台式英文診斷表」與「聽寫造句即時校正」扎實理解語法邏輯！
            </div>
          </div>
        </article>

        <article class="card">
          <div class="section-header">
            <div>
              <h2 class="section-title">${getIconSvg('radar', 22)} 會考六維度素養能力雷達</h2>
              <p class="section-subtitle">切換檢視社會領域或英語聽讀寫能力分佈</p>
            </div>
            <div class="tab-group">
              <button type="button" class="tab-btn js-radar-tab" data-domain="social" data-active="${activeRadarTab === 'social'}">社會科</button>
              <button type="button" class="tab-btn js-radar-tab" data-domain="english" data-active="${activeRadarTab === 'english'}">英語科</button>
            </div>
          </div>
          <div id="home-radar-mount"></div>
          ${
            activeRadarTab === 'english'
              ? `<div class="daily-quest-list">${engDimSummaryHtml}</div>`
              : ''
          }
          <div class="filter-row">
            <a href="#/profile" class="btn btn-outline btn-sm">前往完整成績與成就中心</a>
          </div>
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

    container.querySelectorAll('.js-radar-tab').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeRadarTab = btn.getAttribute('data-domain') || 'social';
        draw();
      });
    });

    const radarMount = container.querySelector('#home-radar-mount');
    if (radarMount) {
      const radar = new RadarChartWidget(radarMount, {
        stateManager,
        gamification,
        domain: activeRadarTab
      });
      radar.render();
    }
  };

  draw();
  return null;
}
