/**
 * 台灣國中教育會考整合學習平台 — 應用主控制器（app.js）
 * 職責：
 * 1. 非同步相對路徑讀取並正規化 subjects / lessons / vocab / questions JSON 資料集（含安全離線備援）
 * 2. 協調頂部明確標題導覽列、跨科切換列與個人即時 XP 狀態同步
 * 3. 完整串接路由與 geoVisuals、histVisuals、gamification、mockExam 及英語模組（engAudio、engGrammarLab、engVocabGame）
 * 嚴格遵守：繁體中文（台灣）、零表情符號、零 Inline CSS、全相對路徑
 */

import { stateManager } from './state.js';
import { HashRouter } from './router.js';
import { icons, getIconSvg } from './components/icons.js';
import { ToastService } from './components/toast.js';
import { renderNavbar } from './components/navbar.js';
import { renderHomeView } from './components/homeView.js';
import { renderSubjectHubView } from './components/subjectHub.js';
import { renderLessonView } from './components/lessonView.js';
import { renderNotebookPage, renderProfilePage } from './components/profileView.js';

import { GeoMapExplorer, ClimateChartWidget, GeoDiagramWidget } from './modules/geoVisuals.js';
import { HistTimelineWidget, CausalGraphWidget, SourceCardViewer } from './modules/histVisuals.js';
import { GamificationService, ChallengeRunner } from './modules/gamification.js';
import { MockExamEngine } from './modules/mockExam.js';

const FALLBACK_SUBJECTS_CONFIG = {
  schema_version: '1.1.0',
  curriculum_name: '十二年國民基本教育課程綱要（108課綱）',
  exam_name: '國民中學教育會考（CAP）',
  exam_year_alignment: '108-115',
  domains: [
    {
      domain_id: 'social_studies',
      name: '社會領域',
      exam_duration_minutes: 70,
      standard_question_count: 54,
      subject_ids: ['geography', 'history', 'civics']
    },
    {
      domain_id: 'chinese_lang',
      name: '語文領域（國語文）',
      exam_duration_minutes: 70,
      standard_question_count: 42,
      subject_ids: ['chinese']
    },
    {
      domain_id: 'english_lang',
      name: '語文領域（英語）',
      exam_duration_minutes: 60,
      standard_question_count: 43,
      subject_ids: ['english']
    },
    {
      domain_id: 'mathematics',
      name: '數學領域',
      exam_duration_minutes: 80,
      standard_question_count: 27,
      subject_ids: ['math']
    },
    {
      domain_id: 'natural_sciences',
      name: '自然科學領域',
      exam_duration_minutes: 70,
      standard_question_count: 50,
      subject_ids: ['science']
    }
  ],
  subjects: [
    {
      id: 'geography',
      domain_id: 'social_studies',
      name: '地理科',
      short_name: '地理',
      status: 'active',
      grades: [7, 8, 9],
      grade_themes: {
        7: '台灣地理：位置地圖、地形海岸、氣候水文、人口聚落產業與區域保育',
        8: '區域地理（一）：中國三級階梯與轉型、東北亞、東南亞、南亞、西亞與北非',
        9: '區域地理（二）與全球議題：歐俄、美洲、漠南非洲、大洋洲兩極與永續發展'
      },
      icon_id: 'globe',
      theme_token: 'geo',
      data_endpoints: {
        lessons: './data/geography_lessons.json',
        questions: './data/geography_questions.json'
      }
    },
    {
      id: 'history',
      domain_id: 'social_studies',
      name: '歷史科',
      short_name: '歷史',
      status: 'active',
      grades: [7, 8, 9],
      grade_themes: {
        7: '台灣史：史前原住民、大航海荷鄭、清帝國時期、日治時期至戰後民主化',
        8: '中國與東亞史：商周秦漢、魏晉隋唐東亞圈、宋元明清商貿、晚清至當代東亞',
        9: '世界史：古文明普世宗教、中古歐亞、近代科學啟蒙雙元革命、帝國主義至冷戰當代'
      },
      icon_id: 'scroll',
      theme_token: 'hist',
      data_endpoints: {
        lessons: './data/history_lessons.json',
        questions: './data/history_questions.json'
      }
    },
    {
      id: 'civics',
      domain_id: 'social_studies',
      name: '公民與社會科',
      short_name: '公民',
      status: 'planned',
      grades: [7, 8, 9],
      grade_themes: {
        7: '人性尊嚴、家庭平權、社會規範、團體志願結社與公共意見',
        8: '民主憲政、中央地方政府體制、法治人權與民刑行政少事法規',
        9: '誘因與機會成本、市場機能、貨幣貿易、勞動參與及全球公民責任'
      },
      icon_id: 'scale',
      theme_token: 'civics',
      data_endpoints: null
    },
    {
      id: 'chinese',
      domain_id: 'chinese_lang',
      name: '國語文科',
      short_name: '國文',
      status: 'planned',
      grades: [7, 8, 9],
      grade_themes: {
        7: '形音義辨析、成語語法修辭與白話記事抒情文理解',
        8: '文言經典選讀、議論說明文脈絡與非連續文本圖表判讀',
        9: '跨文本對讀思辨、古典韻文賞析與會考寫作測驗指引'
      },
      icon_id: 'book',
      theme_token: 'chinese',
      data_endpoints: null
    },
    {
      id: 'english',
      domain_id: 'english_lang',
      name: '英語文科',
      short_name: '英語',
      status: 'active',
      grades: [7, 8, 9],
      grade_themes: {
        7: '基礎核心字彙、be動詞與一般動詞時態、祈使句、疑問詞與日常溝通句型',
        8: '過去進行式與未來式、不定詞動名詞、比較級最高級、感官使役動詞與連接詞子句',
        9: '現在完成式、被動語態、關係代名詞、間接問句與會考長篇閱讀克漏字整合'
      },
      icon_id: 'language',
      theme_token: 'english',
      data_endpoints: {
        lessons: './data/english_lessons.json',
        vocab: './data/english_vocab.json',
        questions: './data/english_questions.json'
      },
      capabilities: [
        'unit_tree',
        'audio_tts',
        'sentence_blueprint',
        'grammar_lab',
        'vocab_srs',
        'paragraph_memory',
        'listening_exam',
        'flashcards',
        'mock_exam'
      ]
    },
    {
      id: 'math',
      domain_id: 'mathematics',
      name: '數學科',
      short_name: '數學',
      status: 'planned',
      grades: [7, 8, 9],
      grade_themes: {
        7: '數與式運算、一元一次與二元一次聯立方程式、直角坐標、比例與統計圖表',
        8: '乘法公式多項式、根式畢氏定理、一元二次方程式、等差數列與平面幾何性質',
        9: '相似形、圓形性質、幾何推理證明、二次函數、機率分布與非選擇題策略'
      },
      icon_id: 'compass',
      theme_token: 'math',
      data_endpoints: null
    },
    {
      id: 'science',
      domain_id: 'natural_sciences',
      name: '自然科學科',
      short_name: '自然',
      status: 'planned',
      grades: [7, 8, 9],
      grade_themes: {
        7: '生物：細胞構造、養分運輸、協調恆定、生殖遺傳、演化與生態保育',
        8: '理化（一）：測量密度、波動光學、溫度熱量、元素週期表、酸鹼氧化還原與力學浮力',
        9: '理化（二）與地科：直線運動功與能、電磁感應、板塊地質岩石、大氣鋒面與天文潮汐'
      },
      icon_id: 'atom',
      theme_token: 'science',
      data_endpoints: null
    }
  ]
};

async function fetchJsonSafe(relativeUrl, fallbackValue) {
  try {
    const res = await fetch(relativeUrl, { cache: 'no-cache' });
    if (!res.ok) return fallbackValue;
    return await res.json();
  } catch (_err) {
    return fallbackValue;
  }
}

async function importModuleSafe(relativeModulePath) {
  try {
    return await import(relativeModulePath);
  } catch (_err) {
    return null;
  }
}

function extractArray(rawObj, primaryKey, fallbackKeys = []) {
  if (Array.isArray(rawObj)) return rawObj;
  if (rawObj && typeof rawObj === 'object') {
    for (const k of [primaryKey, ...fallbackKeys]) {
      if (Array.isArray(rawObj[k])) return rawObj[k];
    }
  }
  return [];
}

function normalizeQuestionItem(q, defaultSubject) {
  const rawOptions = Array.isArray(q.options) ? q.options : [];
  const letterKeys = ['A', 'B', 'C', 'D'];
  const normalizedOptions = rawOptions.map((opt, idx) => {
    if (typeof opt === 'string') {
      return { key: letterKeys[idx] || String(idx + 1), text: opt };
    }
    return {
      key: String(opt.key || opt.id || letterKeys[idx] || 'A').trim(),
      text: String(opt.text || opt.label || '').trim()
    };
  });

  const expText =
    typeof q.explanation === 'string'
      ? q.explanation
      : q.explanation?.core_reasoning || q.analysis || '';

  return {
    ...q,
    subject: q.subject || q.subject_id || defaultSubject,
    grade: Number(q.grade) || 7,
    unitId: q.unitId || q.unit_id || '',
    unitName: q.unitName || q.unit_name || q.unitId || q.unit_id || '',
    type: q.type || q.question_type || (q.groupId || q.group_id ? 'group' : 'single'),
    groupId: q.groupId || q.group_id || null,
    groupOrder: q.groupOrder ?? q.group_sub_order ?? null,
    visual: q.visual || q.stimulus_visual || null,
    quote: q.quote || q.stem_quote?.text || null,
    options: normalizedOptions,
    answer: String(q.answer ?? 'A').trim(),
    explanation: expText
  };
}

function normalizeGroupItem(g, defaultSubject) {
  return {
    ...g,
    groupId: g.groupId || g.group_id || '',
    subject: g.subject || g.subject_id || defaultSubject,
    visual: g.visual || g.stimulus_visual || null,
    questionIds: g.questionIds || g.question_ids || []
  };
}

function normalizeLessonItem(ls, defaultSubject) {
  return {
    ...ls,
    subject: ls.subject || ls.subject_id || defaultSubject,
    grade: Number(ls.grade) || 7
  };
}

async function loadAllDatasets() {
  const [
    subjectsRaw,
    geoLessonsRaw,
    geoQuestionsRaw,
    histLessonsRaw,
    histQuestionsRaw,
    engLessonsRaw,
    engQuestionsRaw,
    engVocabRaw
  ] = await Promise.all([
    fetchJsonSafe('./data/subjects.json', FALLBACK_SUBJECTS_CONFIG),
    fetchJsonSafe('./data/geography_lessons.json', { lessons: [] }),
    fetchJsonSafe('./data/geography_questions.json', { question_groups: [], questions: [] }),
    fetchJsonSafe('./data/history_lessons.json', { lessons: [] }),
    fetchJsonSafe('./data/history_questions.json', { question_groups: [], questions: [] }),
    fetchJsonSafe('./data/english_lessons.json', { lessons: [] }),
    fetchJsonSafe('./data/english_questions.json', { question_groups: [], questions: [] }),
    fetchJsonSafe('./data/english_vocab.json', { levels: [], paragraphs: [], words: [] })
  ]);

  const subjectsConfig =
    subjectsRaw && Array.isArray(subjectsRaw.subjects) ? subjectsRaw : FALLBACK_SUBJECTS_CONFIG;

  const geographyLessonsList = extractArray(geoLessonsRaw, 'lessons', ['units', 'data']).map((u) =>
    normalizeLessonItem(u, 'geography')
  );
  const historyLessonsList = extractArray(histLessonsRaw, 'lessons', ['units', 'data']).map((u) =>
    normalizeLessonItem(u, 'history')
  );
  const englishLessonsList = extractArray(engLessonsRaw, 'lessons', ['units', 'data']).map((u) =>
    normalizeLessonItem(u, 'english')
  );

  const geographyQuestionsList = extractArray(geoQuestionsRaw, 'questions', ['items', 'data']).map(
    (q) => normalizeQuestionItem(q, 'geography')
  );
  const historyQuestionsList = extractArray(histQuestionsRaw, 'questions', ['items', 'data']).map(
    (q) => normalizeQuestionItem(q, 'history')
  );
  const englishQuestionsList = extractArray(engQuestionsRaw, 'questions', ['items', 'data']).map(
    (q) => normalizeQuestionItem(q, 'english')
  );

  const geographyGroupsList = extractArray(geoQuestionsRaw, 'question_groups', [
    'questionGroups',
    'groups'
  ]).map((g) => normalizeGroupItem(g, 'geography'));
  const historyGroupsList = extractArray(histQuestionsRaw, 'question_groups', [
    'questionGroups',
    'groups'
  ]).map((g) => normalizeGroupItem(g, 'history'));
  const englishGroupsList = extractArray(engQuestionsRaw, 'question_groups', [
    'questionGroups',
    'groups'
  ]).map((g) => normalizeGroupItem(g, 'english'));

  const englishVocabData = {
    levels: Array.isArray(engVocabRaw?.levels) ? engVocabRaw.levels : [],
    paragraphs: Array.isArray(engVocabRaw?.paragraphs) ? engVocabRaw.paragraphs : [],
    words: extractArray(engVocabRaw, 'words', ['vocab', 'items', 'data'])
  };

  return {
    subjectsConfig,
    geographyLessonsList,
    historyLessonsList,
    englishLessonsList,
    geographyQuestionsList,
    historyQuestionsList,
    englishQuestionsList,
    geographyGroupsList,
    historyGroupsList,
    englishGroupsList,
    englishVocabData
  };
}

/* ---------- 地理探索室整合頁（#/explore/map） ---------- */
function renderGeoExplorePage(container, context) {
  const { dataset, stateManager, gamification, router, toast } = context;
  const widgets = [];

  const collectedStations = [];
  for (const ls of dataset.geographyLessonsList) {
    const visuals = ls.visuals || ls.interactive_visuals || [];
    for (const v of visuals) {
      if ((v.type || v.visualType) === 'climate_chart') {
        if (Array.isArray(v.stations)) {
          collectedStations.push(...v.stations);
        } else if (v.stationName && Array.isArray(v.tempC)) {
          collectedStations.push(v);
        }
      }
    }
  }

  container.innerHTML = `
    <section class="page-title-banner" data-subject="geography">
      <div>
        <div class="page-banner-meta">
          ${getIconSvg('map', 18)}
          <span>地理空間定位與動態圖表判讀實驗室</span>
        </div>
        <h1 class="page-banner-heading">台灣與世界互動地圖暨動態氣候圖探索室</h1>
        <p class="page-banner-desc">
          自由切換台灣、東亞與世界七大洲地圖圖層，並實地操作雙測站氣候圖對比、等高線地形剖面、世界時區換算與人口金字塔演化判讀器。
        </p>
      </div>
      <div class="page-banner-actions">
        <a href="#/arena/geo_explorer" class="btn btn-primary">挑戰地理探險定位賽</a>
        <a href="#/learn/geography" class="btn btn-outline">返回地理課程</a>
      </div>
    </section>

    <div id="explore-geo-map-mount"></div>
    <div id="explore-climate-mount"></div>
    <div id="explore-diagram-mount"></div>
  `;

  const baseOpts = {
    stateManager,
    gamification,
    onNavigate: (h) => router.navigate(h),
    onNotify: (m) => toast.show(m)
  };

  const mapMount = container.querySelector('#explore-geo-map-mount');
  if (mapMount) {
    const mapWidget = new GeoMapExplorer(mapMount, {
      ...baseOpts,
      data: {
        title: '台灣、東亞與世界重點區域互動地圖',
        mapScope: context.route.query?.scope || 'taiwan'
      }
    });
    mapWidget.render();
    widgets.push(mapWidget);
  }

  const climateMount = container.querySelector('#explore-climate-mount');
  if (climateMount) {
    const climateData =
      collectedStations.length >= 2
        ? {
            title: '台灣與世界典型氣候圖動態對比判讀器',
            caption: '可單獨檢視氣溫折線、雨量長條或開啟雙測站並排比較模式。',
            stations: collectedStations.slice(0, 6)
          }
        : {
            title: '典型季風與世界氣候圖動態判讀器',
            caption: '點選月份觀察氣溫與雨量季節分布特徵。'
          };
    const climateWidget = new ClimateChartWidget(climateMount, {
      ...baseOpts,
      data: climateData
    });
    climateWidget.render();
    widgets.push(climateWidget);
  }

  const diagramMount = container.querySelector('#explore-diagram-mount');
  if (diagramMount) {
    const diagWidget = new GeoDiagramWidget(diagramMount, {
      ...baseOpts,
      subType: 'terrain_profile',
      data: {
        title: '地形剖面、時區換算與人口金字塔綜合判讀器'
      }
    });
    diagWidget.render();
    widgets.push(diagWidget);
  }

  return () => {
    widgets.forEach((w) => {
      if (w && typeof w.destroy === 'function') w.destroy();
    });
  };
}

/* ---------- 歷史跨時代三軌同步時間軸探索頁（#/explore/timeline） ---------- */
function renderHistExplorePage(container, context) {
  const { dataset, stateManager, gamification, router, toast } = context;
  const widgets = [];

  const mergedEvents = [];
  const seenIds = new Set();
  let sampleCausal = null;
  const collectedSources = [];

  for (const ls of dataset.historyLessonsList) {
    const visuals = ls.visuals || ls.interactive_visuals || [];
    for (const v of visuals) {
      const tp = v.type || v.visualType;
      if (tp === 'hist_timeline' && Array.isArray(v.events)) {
        for (const ev of v.events) {
          const eid = ev.id || ev.event_id || `${ls.id}-${ev.year}-${ev.title}`;
          if (!seenIds.has(eid)) {
            seenIds.add(eid);
            mergedEvents.push({ ...ev, id: eid });
          }
        }
      } else if ((tp === 'causal_graph' || tp === 'cause_effect_graph') && !sampleCausal) {
        sampleCausal = v;
      } else if (tp === 'source_card') {
        if (Array.isArray(v.sources)) {
          collectedSources.push(...v.sources);
        } else if (v.excerpt) {
          collectedSources.push(v);
        }
      }
    }
  }

  container.innerHTML = `
    <section class="page-title-banner" data-subject="history">
      <div>
        <div class="page-banner-meta">
          ${getIconSvg('timeline', 18)}
          <span>108課綱跨分域共時性史觀訓練專區</span>
        </div>
        <h1 class="page-banner-heading">台灣史 × 中國東亞史 × 世界史 三軸同步對照時間軸</h1>
        <p class="page-banner-desc">
          打破單一區域孤立記憶，點擊任一歷史事件即可自動串聯同一時期東亞與世界發生的重大變局，並搭配因果脈絡展開圖與史料關鍵詞判讀卡。
        </p>
      </div>
      <div class="page-banner-actions">
        <a href="#/arena/hist_detective" class="btn btn-primary">挑戰歷史時空斷代偵探</a>
        <a href="#/learn/history" class="btn btn-outline">返回歷史課程</a>
      </div>
    </section>

    <div id="explore-timeline-mount"></div>
    <div id="explore-causal-mount"></div>
    <div id="explore-source-mount"></div>
  `;

  const baseOpts = {
    stateManager,
    gamification,
    onNavigate: (h) => router.navigate(h),
    onNotify: (m) => toast.show(m)
  };

  const tlMount = container.querySelector('#explore-timeline-mount');
  if (tlMount) {
    const tlWidget = new HistTimelineWidget(tlMount, {
      ...baseOpts,
      data: {
        title: '台灣、東亞與世界跨時代同步對照時間軸',
        events: mergedEvents.length > 0 ? mergedEvents : undefined
      }
    });
    tlWidget.render();
    widgets.push(tlWidget);
  }

  const causalMount = container.querySelector('#explore-causal-mount');
  if (causalMount) {
    const causalWidget = new CausalGraphWidget(causalMount, {
      ...baseOpts,
      data: sampleCausal || {
        title: '歷史重大變局因果推演互動圖（可切換逐步推演模式）'
      }
    });
    causalWidget.render();
    widgets.push(causalWidget);
  }

  const sourceMount = container.querySelector('#explore-source-mount');
  if (sourceMount) {
    const sourceWidget = new SourceCardViewer(sourceMount, {
      ...baseOpts,
      data:
        collectedSources.length > 0
          ? { title: '會考精選文獻史料放大判讀卡', sources: collectedSources.slice(0, 6) }
          : { title: '會考精選文獻史料放大判讀卡' }
    });
    sourceWidget.render();
    widgets.push(sourceWidget);
  }

  return () => {
    widgets.forEach((w) => {
      if (w && typeof w.destroy === 'function') w.destroy();
    });
  };
}

/* ---------- 英語 4000 單字遊戲與段落記憶館（#/english/vocab） ---------- */
async function renderEnglishVocabPage(container, context) {
  const { dataset, stateManager, gamification, route, router, toast } = context;
  const mode = route.params.mode || route.query?.mode || 'srs';
  const level = route.query?.level || 'all';
  const unitId = route.query?.unit || null;

  container.innerHTML = `
    <section class="page-title-banner" data-subject="english">
      <div>
        <div class="page-banner-meta">
          ${getIconSvg('cards', 18)}
          <span>1200 / 2000 / 3000 / 4000 分級詞彙 ・ LV2–LV4 字根魔王對決 × 84 篇故事段落記憶</span>
        </div>
        <h1 class="page-banner-heading">英語 4000 單字遊戲與段落記憶館</h1>
        <p class="page-banner-desc">
          整合 4,000 分級單字與 84 篇情境故事段落，並專為 LV2 至 LV4 進階字彙提供「單字魔王對決」、「字塊拼圖解碼（字根透視鏡）」、「易混字與搭配詞排雷」、SM-2 間隔重複與聽音拼字特訓。
        </p>
      </div>
      <div class="page-banner-actions">
        <a href="#/english/vocab?mode=boss&level=2" class="btn btn-gold">單字魔王對決（LV2+）</a>
        <a href="#/english/vocab?mode=scramble&level=2" class="btn btn-turquoise">字塊拼圖解碼（LV2+）</a>
        <a href="#/english/vocab?mode=radar&level=2" class="btn btn-outline">易混字排雷（LV2+）</a>
        <a href="#/learn/english" class="btn btn-outline">英語文法課程</a>
      </div>
    </section>
    <div id="english-vocab-mount"></div>
  `;

  const mount = container.querySelector('#english-vocab-mount');
  if (!mount) return null;

  const [vocabMod, audioMod] = await Promise.all([
    importModuleSafe('./modules/engVocabGame.js'),
    importModuleSafe('./modules/engAudio.js')
  ]);

  if (!vocabMod || typeof vocabMod.EngVocabGame !== 'function') {
    mount.innerHTML = `
      <div class="empty-state">
        <h3>正在初始化 4000 單字遊戲與段落記憶引擎</h3>
        <p>單字遊戲互動模組（engVocabGame.js）尚未載入或同步建置中，請稍候重新整理，或先前往英語課程與模擬評量中心。</p>
      </div>
    `;
    return null;
  }

  const game = new vocabMod.EngVocabGame(mount, {
    mode,
    level,
    unitId,
    vocabData: dataset.englishVocabData,
    lessons: dataset.englishLessonsList,
    stateManager,
    gamification,
    audioService: audioMod?.engAudio || null,
    onNavigate: (h) => router.navigate(h),
    onNotify: (m) => toast.show(m)
  });
  game.render();
  return game;
}

/* ---------- 英語聽寫與寫作校正實驗室（#/english/lab） ---------- */
async function renderEnglishLabPage(container, context) {
  const { dataset, stateManager, gamification, route, router, toast } = context;
  const mode = route.params.mode || route.query?.mode || 'dictation';
  const unitId = route.query?.unit || stateManager.getState().lastVisitedUnit?.english || null;
  const lessons = dataset.englishLessonsList || [];
  const activeLesson = unitId ? lessons.find((l) => l.id === unitId) || null : null;

  container.innerHTML = `
    <section class="page-title-banner" data-subject="english">
      <div>
        <div class="page-banner-meta">
          ${getIconSvg('headphones', 18)}
          <span>Web Speech 原音朗讀 ・ 逐字聽寫比對 ・ 即時規則式語法與台式英文校正</span>
        </div>
        <h1 class="page-banner-heading">英語聽寫與寫作校正實驗室</h1>
        <p class="page-banner-desc">
          透過慢速與常速語音重複聆聽句子進行聽寫訓練，並練習英語造句與句子重組，系統即時偵測主詞動詞一致、時態標記、冠詞與常見台式英文並給予具體修改建議。
        </p>
      </div>
      <div class="page-banner-actions">
        <a href="#/learn/english" class="btn btn-turquoise">返回英語文法課程</a>
        <a href="#/english/vocab" class="btn btn-outline">4000 單字記憶館</a>
        <a href="#/profile" class="btn btn-outline">查看寫作練習紀錄</a>
      </div>
    </section>
    <div id="english-lab-mount"></div>
  `;

  const mount = container.querySelector('#english-lab-mount');
  if (!mount) return null;

  const [labMod, audioMod] = await Promise.all([
    importModuleSafe('./modules/engGrammarLab.js'),
    importModuleSafe('./modules/engAudio.js')
  ]);

  if (!labMod || typeof labMod.EngGrammarLab !== 'function') {
    mount.innerHTML = `
      <div class="empty-state">
        <h3>正在初始化英語聽寫與寫作校正實驗室</h3>
        <p>文法實驗室模組（engGrammarLab.js）尚未載入或同步建置中，請稍候重新整理。</p>
      </div>
    `;
    return null;
  }

  const lab = new labMod.EngGrammarLab(mount, {
    mode,
    unitId,
    lesson: activeLesson,
    lessons,
    stateManager,
    gamification,
    audioService: audioMod?.engAudio || null,
    onNavigate: (h) => router.navigate(h),
    onNotify: (m) => toast.show(m)
  });
  lab.render();
  return lab;
}

/* ---------- 遊戲闖關區（#/arena 與 #/arena/:mode） ---------- */
function renderArenaPage(container, context) {
  const { dataset, stateManager, gamification, route, router, toast } = context;
  const rawMode = route.params.mode || 'hub';
  const modeAliasMap = {
    'geo-expedition': 'geo_explorer',
    'hist-detective': 'hist_detective',
    blitz: 'speed_combo',
    flashcards: 'flashcard_memory',
    quest: 'quest_map',
    boss: 'boss_battle',
    match: 'match_rush'
  };
  const resolvedMode = modeAliasMap[rawMode] || rawMode;

  container.innerHTML = `
    <section class="page-title-banner">
      <div>
        <div class="page-banner-meta">
          ${getIconSvg('gamepad', 18)}
          <span>新國風高黏著度遊戲化引擎 ・ 致敬 Duolingo / PaGamO / Quizlet / Kahoot</span>
        </div>
        <h1 class="page-banner-heading">千里江山史地闖關競技場</h1>
        <p class="page-banner-desc">
          挑戰「山河征途／時空闖關地圖」、「會考魔王對決」、「配對消消樂」及「限時連擊／翻轉記憶」，累積連勝天數、解鎖每日國風寶箱與雙倍 XP 稱號！
        </p>
      </div>
      <div class="page-banner-actions">
        <a href="#/arena/quest_map" class="btn btn-gold btn-sm">山河征途地圖</a>
        <a href="#/arena/boss_battle" class="btn btn-danger btn-sm">會考魔王對決</a>
        <a href="#/arena/match_rush" class="btn btn-primary btn-sm">配對消消樂</a>
        <a href="#/english/vocab" class="btn btn-turquoise btn-sm">英語單字記憶館</a>
      </div>
    </section>
    <div id="arena-runner-mount"></div>
  `;

  const mount = container.querySelector('#arena-runner-mount');
  if (!mount) return null;

  const runner = new ChallengeRunner(mount, {
    mode: resolvedMode,
    unitId: route.query?.unit || null,
    stateManager,
    gamification,
    data: {
      geographyLessons: dataset.geographyLessonsList,
      historyLessons: dataset.historyLessonsList,
      englishLessons: dataset.englishLessonsList,
      geographyQuestions: dataset.geographyQuestionsList,
      historyQuestions: dataset.historyQuestionsList,
      englishQuestions: dataset.englishQuestionsList
    },
    onNavigate: (h) => router.navigate(h),
    onNotify: (m) => toast.show(m)
  });
  runner.render();

  return runner;
}

/* ---------- 仿 108–115 國中會考模擬考系統（#/exam 與 #/exam/:mode） ---------- */
async function renderExamPage(container, context) {
  const { dataset, stateManager, gamification, route, router, toast } = context;
  const presetMode = route.params.mode || route.query?.preset || 'lobby';
  const isEnglishPreset = String(presetMode).startsWith('english');

  container.innerHTML = `
    <section class="page-title-banner" data-subject="${isEnglishPreset ? 'english' : 'social'}">
      <div>
        <div class="page-banner-meta">
          ${getIconSvg('clipboard', 18)}
          <span>108–115 年國民中學教育會考（CAP）擬真評量與七等級估算系統</span>
        </div>
        <h1 class="page-banner-heading">國中教育會考跨科模擬評量中心</h1>
        <p class="page-banner-desc">
          支援社會科全真模擬考（地理＋歷史），以及英語科全真聽力閱讀模擬、108–115 歷屆真題演練與跨單元文法主題測驗，交卷即時換算 A++ 至 C 等級與弱點診斷。
        </p>
      </div>
      <div class="page-banner-actions">
        <a href="#/exam/english_full" class="btn btn-turquoise btn-sm">英語全真聽讀模考</a>
        <a href="#/exam/english_past" class="btn btn-outline btn-sm">英語歷屆真題</a>
        <a href="#/notebook" class="btn btn-outline btn-sm">開啟智慧錯題本</a>
      </div>
    </section>
    <div id="mock-exam-mount"></div>
  `;

  const mount = container.querySelector('#mock-exam-mount');
  if (!mount) return null;

  const audioMod = await importModuleSafe('./modules/engAudio.js');

  const engine = new MockExamEngine(mount, {
    mode: presetMode,
    yearFilter: route.query?.year || null,
    topicFilter: route.query?.topic || null,
    stateManager,
    gamification,
    audioService: audioMod?.engAudio || null,
    data: {
      geographyLessons: dataset.geographyLessonsList,
      historyLessons: dataset.historyLessonsList,
      englishLessons: dataset.englishLessonsList,
      geographyQuestions: dataset.geographyQuestionsList,
      historyQuestions: dataset.historyQuestionsList,
      englishQuestions: dataset.englishQuestionsList,
      geographyGroups: dataset.geographyGroupsList,
      historyGroups: dataset.historyGroupsList,
      englishGroups: dataset.englishGroupsList
    },
    onNavigate: (h) => router.navigate(h),
    onNotify: (m) => toast.show(m)
  });
  engine.render();

  return engine;
}

/* ---------- 應用程式啟動主流程 ---------- */
async function bootstrapApp() {
  const headerEl = document.getElementById('site-header');
  const stripEl = document.getElementById('subject-strip');
  const mainEl = document.getElementById('main-workspace');
  const toastEl = document.getElementById('toast-container');

  const toast = new ToastService(toastEl);
  const gamification = new GamificationService(stateManager, {
    onNotify: (payload) => toast.show(payload)
  });
  const router = new HashRouter();

  const dataset = await loadAllDatasets();

  let latestRoutePath = '/home';
  const refreshHeader = () => {
    renderNavbar(headerEl, stripEl, {
      subjectsConfig: dataset.subjectsConfig,
      state: stateManager.getState(),
      currentPath: latestRoutePath
    });
  };

  stateManager.subscribe(() => {
    refreshHeader();
  });

  router.onRouteChanged((routeCtx) => {
    latestRoutePath = routeCtx.path;
    refreshHeader();
  });

  const buildContext = (routeCtx) => ({
    dataset,
    stateManager,
    gamification,
    router,
    route: routeCtx,
    icons,
    toast
  });

  router
    .register('/home', (r) => renderHomeView(mainEl, buildContext(r)))
    .register('/subjects', (r) => renderSubjectHubView(mainEl, buildContext(r)))
    .register('/learn/:subjectId', (r) => renderLessonView(mainEl, buildContext(r)))
    .register('/learn/:subjectId/:unitId', (r) => renderLessonView(mainEl, buildContext(r)))
    .register('/english/vocab', (r) => renderEnglishVocabPage(mainEl, buildContext(r)))
    .register('/english/vocab/:mode', (r) => renderEnglishVocabPage(mainEl, buildContext(r)))
    .register('/english/lab', (r) => renderEnglishLabPage(mainEl, buildContext(r)))
    .register('/english/lab/:mode', (r) => renderEnglishLabPage(mainEl, buildContext(r)))
    .register('/explore/map', (r) => renderGeoExplorePage(mainEl, buildContext(r)))
    .register('/explore/timeline', (r) => renderHistExplorePage(mainEl, buildContext(r)))
    .register('/arena', (r) => renderArenaPage(mainEl, buildContext(r)))
    .register('/arena/:mode', (r) => renderArenaPage(mainEl, buildContext(r)))
    .register('/exam', (r) => renderExamPage(mainEl, buildContext(r)))
    .register('/exam/:mode', (r) => renderExamPage(mainEl, buildContext(r)))
    .register('/notebook', (r) => renderNotebookPage(mainEl, buildContext(r)))
    .register('/profile', (r) => renderProfilePage(mainEl, buildContext(r)))
    .setNotFound((r) => renderHomeView(mainEl, buildContext(r)));

  refreshHeader();
  router.start();
}

bootstrapApp();
