/**
 * 課綱深度互動學習視圖（lessonView.js）
 * 跨科支援：地理科、歷史科、英語文科（文法句構理解、台式英文診斷、語音朗讀、內嵌聽寫造句校正）
 * 遵循規範：繁體中文、零表情符號、零 Inline CSS、全相對路徑
 */

import { getIconSvg } from './icons.js';
import { buildSvgProgressBar } from './kpiBanner.js';
import { GeoMapExplorer, ClimateChartWidget, GeoDiagramWidget } from '../modules/geoVisuals.js';
import { HistTimelineWidget, CausalGraphWidget, SourceCardViewer } from '../modules/histVisuals.js';

let cachedEngAudioMod = null;
let cachedEngLabMod = null;

async function loadEngAudioModule() {
  if (cachedEngAudioMod !== null) return cachedEngAudioMod;
  try {
    cachedEngAudioMod = await import('../modules/engAudio.js');
  } catch (_err) {
    cachedEngAudioMod = false;
  }
  return cachedEngAudioMod;
}

async function loadEngLabModule() {
  if (cachedEngLabMod !== null) return cachedEngLabMod;
  try {
    cachedEngLabMod = await import('../modules/engGrammarLab.js');
  } catch (_err) {
    cachedEngLabMod = false;
  }
  return cachedEngLabMod;
}

async function speakEnglishFallback(text, rate = 0.95) {
  const cleanText = String(text || '').trim();
  if (!cleanText) return false;
  const mod = await loadEngAudioModule();
  if (mod && mod.engAudio && typeof mod.engAudio.speak === 'function') {
    await mod.engAudio.speak(cleanText, { rate });
    return true;
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(cleanText);
      utter.lang = 'en-US';
      utter.rate = rate;
      window.speechSynthesis.speak(utter);
      return true;
    } catch (_err) {
      return false;
    }
  }
  return false;
}

function stopEnglishSpeech() {
  if (cachedEngAudioMod && cachedEngAudioMod.engAudio && typeof cachedEngAudioMod.engAudio.stop === 'function') {
    cachedEngAudioMod.engAudio.stop();
  } else if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch (_err) {
      // 忽略環境不支援錯誤
    }
  }
}

function escapeHtml(text) {
  return String(text ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function buildKeywordDictionary(lesson, subjectId) {
  const dict = new Set();

  if (Array.isArray(lesson.tags)) {
    lesson.tags.forEach((t) => {
      if (t && t.length >= 2) dict.add(String(t).trim());
    });
  }
  if (Array.isArray(lesson.flashcards)) {
    lesson.flashcards.forEach((fc) => {
      if (fc.tag && fc.tag.length >= 2) dict.add(String(fc.tag).trim());
    });
  }

  if (subjectId === 'english') {
    const englishTerms = [
      '主詞', 'be動詞', '一般動詞', '助動詞', '現在簡單式', '過去簡單式', '現在進行式',
      '過去進行式', '未來式', '現在完成式', '被動語態', '關係代名詞', '名詞子句',
      '間接問句', '不定詞', '動名詞', '感官動詞', '使役動詞', '比較級', '最高級',
      '附和句', '附加問句', '條件句', '連接詞', '介系詞', '可數名詞', '不可數名詞',
      '第三人稱單數', '過去分詞', '現在分詞', '先行詞', '受格', '所有格'
    ];
    englishTerms.forEach((term) => dict.add(term));
  } else {
    const commonExamTerms = [
      '北回歸線', '東北季風', '西南季風', '迎風面', '背風面', '焚風', '地形雨',
      '中央山脈', '雪山山脈', '花東縱谷', '嘉南平原', '沙岸', '岬灣海岸', '珊瑚礁海岸', '斷層海岸',
      '等高線', '山脊', '山谷', '鞍部', '比例尺', '經緯度', '國際換日線', '扶養比', '人口金字塔',
      '少子化', '高齡化', '集村', '散村', '地層下陷', '土石流', '三級階梯', '秦嶺－淮河',
      '黑河－騰衝線', '經濟特區', '熱帶栽培業', '麻六甲海峽', '荷姆茲海峽', '蘇伊士運河',
      '地中海型氣候', '溫帶海洋性氣候', '溫帶大陸性氣候', '熱帶莽原氣候', '北大西洋暖流',
      '垂直氣候帶', '微笑曲線', '碳足跡', '長濱文化', '大坌坑文化', '卑南文化', '十三行文化',
      '南島語族', '熱蘭遮城', '贌社', '王田制', '屯田制', '渡台禁令', '劃界封山', '土牛紅線',
      '一府二鹿三艋舺', '開港通商', '牡丹社事件', '開山撫番', '六三法', '保甲制度', '嘉南大圳',
      '蓬萊米', '皇民化運動', '台灣文化協會', '二二八事件', '三七五減租', '耕者有其田', '加工出口區',
      '十大建設', '新竹科學園區', '解除戒嚴', '封建制度', '郡縣制', '百家爭鳴', '科舉制',
      '東亞文化圈', '市舶司', '行省制', '隆慶開關', '廣州一口通商', '南京條約', '馬關條約',
      '辛丑和約', '自強運動', '戊戌變法', '武昌起義', '五四運動', '文藝復興', '地理大發現',
      '宗教改革', '科學革命', '啟蒙運動', '三權分立', '工業革命', '法國大革命', '新帝國主義',
      '凡爾賽條約', '經濟大恐慌', '冷戰', '馬歇爾計畫'
    ];
    commonExamTerms.forEach((term) => dict.add(term));
  }

  return Array.from(dict)
    .filter((w) => w.length >= 2 && w.length <= 14)
    .sort((a, b) => b.length - a.length);
}

function highlightExamText(rawText, keywordsList) {
  const escaped = escapeHtml(rawText);
  if (!escaped) return '';

  const patternParts = [
    '《[^《》]{2,18}》',
    '『[^『』]{2,16}』',
    '「[^「」]{2,16}」',
    '\\b\\d{3,4}年\\b',
    '(?:1[0-9]{3}|20[0-2][0-9])年'
  ];

  for (const kw of keywordsList.slice(0, 45)) {
    const safeKw = escapeHtml(kw).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    patternParts.push(safeKw);
  }

  const combinedRe = new RegExp(`(${patternParts.join('|')})`, 'g');
  let markCounter = 0;

  return escaped.replace(combinedRe, (matched) => {
    markCounter += 1;
    return `<mark class="kw-highlight" tabindex="0" role="button" data-revealed="false" data-mark-id="${markCounter}" title="遮罩背誦模式下點擊翻開核對">${matched}</mark>`;
  });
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

function renderFallbackEnglishVisual(hostEl, visualSpec) {
  const type = String(visualSpec?.type || visualSpec?.visualType || '').toLowerCase();
  const title = escapeHtml(visualSpec?.title || '英語句構邏輯圖解');
  const caption = escapeHtml(visualSpec?.caption || '');
  let bodyHtml = '';

  if (type === 'sentence_blueprint' && Array.isArray(visualSpec.tokens)) {
    const chips = visualSpec.tokens
      .map(
        (tk) => `
          <div class="eng-slot-chip" data-role="${escapeHtml(tk.role || 'modifier')}">
            <strong>${escapeHtml(tk.text || '')}</strong>
            <span class="section-subtitle">${escapeHtml(tk.labelZh || tk.role || '')}</span>
          </div>
        `
      )
      .join('');
    bodyHtml = `
      ${visualSpec.pattern ? `<p class="eng-formula-pattern">${escapeHtml(visualSpec.pattern)}</p>` : ''}
      <div class="eng-formula-slots">${chips}</div>
    `;
  } else if (type === 'grammar_matrix' && Array.isArray(visualSpec.axes)) {
    const nodes = visualSpec.axes
      .map(
        (ax) => `
          <div class="eng-tense-node">
            <strong>${escapeHtml(ax.tenseOrRule || '')}</strong>
            <div class="section-subtitle">${escapeHtml(ax.formula || '')}</div>
            <p>${escapeHtml(ax.exampleEn || '')}</p>
            <div class="section-subtitle">${escapeHtml(ax.exampleZh || '')}</div>
          </div>
        `
      )
      .join('');
    bodyHtml = `<div class="eng-tense-axis">${nodes}</div>`;
  } else if (type === 'error_clinic' && Array.isArray(visualSpec.cases)) {
    const cards = visualSpec.cases
      .map(
        (c) => `
          <div class="eng-error-case-card">
            <div><span class="eng-chinglish-wrong">${escapeHtml(c.wrongEn || '')}</span></div>
            <div><span class="eng-chinglish-right">${escapeHtml(c.rightEn || '')}</span></div>
            <p>${escapeHtml(c.diagnosisZh || '')}</p>
          </div>
        `
      )
      .join('');
    bodyHtml = `<div>${cards}</div>`;
  } else if (type === 'dialogue_lab' && Array.isArray(visualSpec.turns)) {
    const turns = visualSpec.turns
      .map(
        (t) => `
          <div class="eng-example-row">
            <div>
              <strong>${escapeHtml(t.name || t.speaker || 'Speaker')}:</strong>
              <span>${escapeHtml(t.en || '')}</span>
              <div class="section-subtitle">${escapeHtml(t.zh || '')}</div>
            </div>
            <button type="button" class="eng-audio-btn js-eng-speak-btn" data-speak="${escapeHtml(t.en || '')}">
              ${getIconSvg('volume', 16)}
              <span>朗讀</span>
            </button>
          </div>
        `
      )
      .join('');
    bodyHtml = `<div>${turns}</div>`;
  }

  hostEl.innerHTML = `
    <div class="eng-diagram-stage">
      <div class="section-header">
        <div>
          <h3 class="section-title">${title}</h3>
          ${caption ? `<p class="section-subtitle">${caption}</p>` : ''}
        </div>
      </div>
      ${bodyHtml}
    </div>
  `;
}

async function instantiateVisualWidget(hostEl, visualSpec, context, audioMod) {
  const rawType = String(visualSpec?.type || visualSpec?.visualType || visualSpec?.visual_type || '').toLowerCase();
  const payload = visualSpec?.data && typeof visualSpec.data === 'object'
    ? { ...visualSpec, ...visualSpec.data }
    : visualSpec;

  const opts = {
    data: payload,
    stateManager: context.stateManager,
    gamification: context.gamification,
    audioService: audioMod && audioMod.engAudio ? audioMod.engAudio : null,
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

  if (['sentence_blueprint', 'grammar_matrix', 'error_clinic', 'dialogue_lab'].includes(rawType)) {
    const labMod = await loadEngLabModule();
    if (labMod && typeof labMod.EngSentenceDiagramWidget === 'function') {
      const w = new labMod.EngSentenceDiagramWidget(hostEl, opts);
      w.render();
      return w;
    }
    renderFallbackEnglishVisual(hostEl, payload);
    return null;
  }

  return null;
}

function buildEnglishFormulasHtml(lesson) {
  const formulas = Array.isArray(lesson.sentenceFormulas) ? lesson.sentenceFormulas : [];
  if (formulas.length === 0) return '';

  const cardsHtml = formulas
    .map((f) => {
      const slotsHtml = Array.isArray(f.breakdown)
        ? `<div class="eng-formula-slots">${f.breakdown
            .map(
              (b) => `
              <div class="eng-slot-chip" data-role="${escapeHtml(b.roleKey || 'modifier')}">
                <strong>${escapeHtml(b.slot || '')}</strong>
                <span class="section-subtitle">${escapeHtml(b.role || '')}</span>
                <span>${escapeHtml(b.example || '')}</span>
              </div>
            `
            )
            .join('')}</div>`
        : '';

      const examplesHtml = Array.isArray(f.examples)
        ? f.examples
            .map(
              (ex) => `
              <div class="eng-example-row">
                <div>
                  <strong>${escapeHtml(ex.en || '')}</strong>
                  <div class="section-subtitle">${escapeHtml(ex.zh || '')}</div>
                </div>
                <button type="button" class="eng-audio-btn js-eng-speak-btn" data-speak="${escapeHtml(ex.en || '')}">
                  ${getIconSvg('volume', 16)}
                  <span>朗讀例句</span>
                </button>
              </div>
            `
            )
            .join('')
        : '';

      return `
        <article class="eng-formula-card">
          <span class="tag tag-english">${escapeHtml(f.label || '句型結構')}</span>
          <div class="eng-formula-pattern">${escapeHtml(f.pattern || '')}</div>
          ${slotsHtml}
          ${examplesHtml}
        </article>
      `;
    })
    .join('');

  return `
    <section class="card card-english" aria-label="核心句型公式拆解與語音示範">
      <div class="section-header">
        <div>
          <h2 class="section-title">${getIconSvg('puzzle', 22)} 句型結構公式拆解與原音示範</h2>
          <p class="section-subtitle">透過語意積木理解句子組成位置，點擊右側按鈕可聆聽自然發音</p>
        </div>
      </div>
      ${cardsHtml}
    </section>
  `;
}

function buildEnglishTrapsHtml(lesson) {
  const traps = Array.isArray(lesson.chinglishTraps) ? lesson.chinglishTraps : [];
  if (traps.length === 0) return '';

  const rowsHtml = traps
    .map(
      (t) => `
        <tr>
          <td><span class="eng-chinglish-wrong">${escapeHtml(t.wrongEn || '')}</span></td>
          <td>
            <div class="filter-row">
              <span class="eng-chinglish-right">${escapeHtml(t.rightEn || '')}</span>
              <button type="button" class="eng-audio-btn js-eng-speak-btn" data-speak="${escapeHtml(t.rightEn || '')}">
                ${getIconSvg('volume', 15)}
                <span>聽正解</span>
              </button>
            </div>
          </td>
          <td>
            <div>${escapeHtml(t.reasonZh || '')}</div>
            ${t.tipZh ? `<div class="section-subtitle">破題提醒：${escapeHtml(t.tipZh)}</div>` : ''}
          </td>
        </tr>
      `
    )
    .join('');

  return `
    <section class="card" aria-label="台式英文易錯陷阱對照表">
      <div class="section-header">
        <div>
          <h2 class="section-title">${getIconSvg('alertTriangle', 22)} 台式英文常見誤區與正確句型對照表</h2>
          <p class="section-subtitle">辨識中式直譯錯誤，避開會考高頻誘答選項</p>
        </div>
        <span class="seal-tag" data-seal="trap">必避陷阱</span>
      </div>
      <div class="table-responsive">
        <table class="zebra-table">
          <thead>
            <tr>
              <th>台式英文誤寫</th>
              <th>道地正確寫法</th>
              <th>語法成因與破解提示</th>
            </tr>
          </thead>
          <tbody>${rowsHtml}</tbody>
        </table>
      </div>
    </section>
  `;
}

export function renderLessonView(container, context) {
  const { dataset, stateManager, gamification, route, toast } = context;
  const subjectId = route.params.subjectId || 'geography';
  const subjectMeta = (dataset.subjectsConfig.subjects || []).find((s) => s.id === subjectId);

  if (!subjectMeta || subjectMeta.status !== 'active') {
    const displayName = subjectMeta ? subjectMeta.name : '擴充科目';
    container.innerHTML = `
      <section class="page-title-banner">
        <div>
          <div class="page-banner-meta">Subject Registry 跨科擴充預留模組</div>
          <h1 class="page-banner-heading">${escapeHtml(displayName)} — 課綱架構預覽</h1>
          <p class="page-banner-desc">
            目前開放完整內容為社會領域「地理科」、「歷史科」與語文領域「英語文科」；「${escapeHtml(displayName)}」已完成路由與題庫介面預留。
          </p>
        </div>
        <div class="page-banner-actions">
          <a href="#/subjects?focus=${encodeURIComponent(subjectId)}" class="btn btn-primary">檢視跨科課綱藍圖</a>
          <a href="#/learn/english" class="btn btn-turquoise">前往英語科</a>
          <a href="#/learn/geography" class="btn btn-outline">前往地理科</a>
          <a href="#/learn/history" class="btn btn-outline">前往歷史科</a>
        </div>
      </section>
    `;
    return null;
  }

  let lessons = dataset.geographyLessonsList || [];
  let questions = dataset.geographyQuestionsList || [];
  if (subjectId === 'history') {
    lessons = dataset.historyLessonsList || [];
    questions = dataset.historyQuestionsList || [];
  } else if (subjectId === 'english') {
    lessons = dataset.englishLessonsList || [];
    questions = dataset.englishQuestionsList || [];
  }

  if (!lessons || lessons.length === 0) {
    container.innerHTML = `
      <section class="page-title-banner" data-subject="${escapeHtml(subjectId)}">
        <div>
          <div class="page-banner-meta">${escapeHtml(subjectMeta.name)}教材同步準備中</div>
          <h1 class="page-banner-heading">正在準備${escapeHtml(subjectMeta.name)}課綱單元資料</h1>
          <p class="page-banner-desc">
            英語單元教材檔案尚未載入完成；您可先前往 4000 單字遊戲館、聽寫寫作實驗室，或切換至地理與歷史課程。
          </p>
        </div>
        <div class="page-banner-actions">
          <a href="#/english/vocab" class="btn btn-turquoise">前往 4000 單字記憶館</a>
          <a href="#/english/lab" class="btn btn-primary">前往聽寫寫作實驗室</a>
          <a href="#/home" class="btn btn-outline">返回總覽</a>
        </div>
      </section>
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
  let clozeMode = false;
  const mountedWidgets = [];

  const cleanupWidgets = () => {
    stopEnglishSpeech();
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
    const keywordsDict = buildKeywordDictionary(currentLesson, subjectId);

    const gradesToShow = gradeFilter === 'all' ? [7, 8, 9] : [Number(gradeFilter)];
    const gradeLabelsBySubject = {
      geography: {
        7: '國七：台灣地理',
        8: '國八：中國與亞洲區域',
        9: '國九：歐美非澳與全球永續'
      },
      history: {
        7: '國七：台灣史',
        8: '國八：中國與東亞史',
        9: '國九：世界史'
      },
      english: {
        7: '國七：基礎核心與時態',
        8: '國八：動狀詞與子句',
        9: '國九：完成式與長文素養'
      }
    };
    const gradeLabels = gradeLabelsBySubject[subjectId] || gradeLabelsBySubject.geography;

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

    const rawKeyPoints = currentLesson.keyPoints || currentLesson.key_concepts || [];

    const quickBriefItems = rawKeyPoints.slice(0, 4).map((kp, i) => {
      const tip = kp.examTip || kp.exam_tip || kp.content || '';
      return `
        <li class="unit-quick-brief-item">
          <div>
            <span class="seal-tag" data-seal="${i === 0 ? 'core' : i === 1 ? 'highfreq' : 'trap'}">
              ${i === 0 ? '必考核心' : i === 1 ? '歷屆高頻' : '關鍵辨析'}
            </span>
            <strong> ${escapeHtml(kp.title || '')}</strong>
          </div>
          <p>${highlightExamText(tip, keywordsDict)}</p>
        </li>
      `;
    });

    const conceptsHtml = rawKeyPoints
      .map((kp, idx) => {
        const bullets = kp.highlights || kp.bullet_points || [];
        const tip = kp.examTip || kp.exam_tip || '';
        const tbl = kp.table || kp.comparison_table || null;
        const sealType = idx === 0 ? 'core' : idx === 1 ? 'highfreq' : 'trap';
        const sealLabel = idx === 0 ? '必考核心' : idx === 1 ? '歷屆高頻' : '易錯陷阱';

        return `
          <article class="concept-card" data-subject="${escapeHtml(subjectId)}">
            <div class="concept-header-row">
              <h3 class="concept-title">${idx + 1}. ${escapeHtml(kp.title || '重點觀念')}</h3>
              <span class="seal-tag" data-seal="${sealType}">${sealLabel}</span>
            </div>
            <p class="concept-body">${highlightExamText(kp.content || kp.description || '', keywordsDict)}</p>
            ${
              bullets.length > 0
                ? `<ul class="concept-bullets-list">${bullets
                    .map((b) => `<li class="concept-bullet-item">${highlightExamText(b, keywordsDict)}</li>`)
                    .join('')}</ul>`
                : ''
            }
            ${tbl ? buildTableHtml(tbl) : ''}
            ${
              tip
                ? `<div class="cinnabar-callout">
                    <div>${getIconSvg('alertTriangle', 20)}</div>
                    <div><strong>朱筆易錯提醒：</strong>${highlightExamText(tip, keywordsDict)}</div>
                  </div>`
                : ''
            }
          </article>
        `;
      })
      .join('');

    const extraTables = Array.isArray(currentLesson.comparisonTables)
      ? currentLesson.comparisonTables.map((t) => buildTableHtml(t)).join('')
      : '';

    const visualsList = currentLesson.visuals || currentLesson.interactive_visuals || [];
    const visualSlotsHtml = visualsList
      .map(
        (_vis, idx) => `<div class="lesson-visual-slot" id="lesson-visual-slot-${idx}"></div>`
      )
      .join('');

    const causalPrompts = currentLesson.causalPrompts || currentLesson.causal_prompts || [];
    const causalHtml = causalPrompts
      .map((cp, idx) => {
        const steps = cp.steps || cp.reasoning_steps || [];
        return `
          <article class="causal-prompt-card" data-prompt-idx="${idx}">
            <span class="seal-tag" data-seal="highfreq">${subjectId === 'english' ? '語法邏輯推導' : '因果推論思辨題'} ${idx + 1}</span>
            <h4>${escapeHtml(cp.question)}</h4>
            ${cp.hint ? `<p class="section-subtitle">思考線索：${escapeHtml(cp.hint)}</p>` : ''}
            <button type="button" class="btn btn-outline btn-sm js-toggle-causal" data-target="causal-ans-${idx}">
              展開分步驟推導流程
            </button>
            <div class="causal-answer-panel is-hidden" id="causal-ans-${idx}">
              ${
                steps.length > 0
                  ? `<ol class="causal-step-list">${steps
                      .map(
                        (s, sIdx) => `
                        <li class="causal-step-item">
                          <span class="causal-step-num">${sIdx + 1}</span>
                          <span>${highlightExamText(s, keywordsDict)}</span>
                        </li>
                      `
                      )
                      .join('')}</ol>`
                  : ''
              }
              ${
                cp.conclusion
                  ? `<p><strong>核心結論：</strong>${highlightExamText(cp.conclusion, keywordsDict)}</p>`
                  : ''
              }
            </div>
          </article>
        `;
      })
      .join('');

    const flashcards = Array.isArray(currentLesson.flashcards) ? currentLesson.flashcards : [];
    const flashcardsHtml =
      flashcards.length > 0
        ? `
          <section class="card" aria-label="本單元重點速記翻轉卡">
            <div class="section-header">
              <div>
                <h2 class="section-title">${getIconSvg('layers', 22)} 核心知識速記翻轉卡（點擊卡片翻面）</h2>
                <p class="section-subtitle">共 ${flashcards.length} 張重點記憶卡${subjectId === 'english' ? '，可點擊發音鈕聆聽英文例句' : '，亦可進入全螢幕間隔記憶闖關模式'}</p>
              </div>
              <a href="${subjectId === 'english' ? `#/english/vocab?mode=flashcard&unit=${encodeURIComponent(currentLesson.id)}` : `#/arena/flashcard_memory?unit=${encodeURIComponent(currentLesson.id)}`}" class="btn btn-secondary btn-sm">
                ${subjectId === 'english' ? '前往 4000 單字記憶館' : '全螢幕記憶闖關'}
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
                        ${fc.phonetic ? `<span class="eng-phonetic">${escapeHtml(fc.phonetic)}</span>` : ''}
                        ${
                          fc.audioText
                            ? `<button type="button" class="eng-audio-btn js-eng-speak-btn" data-speak="${escapeHtml(fc.audioText)}">
                                ${getIconSvg('volume', 16)}
                                <span>朗讀示範</span>
                              </button>`
                            : ''
                        }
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

    const unitQuestions = questions.filter(
      (q) => (q.unitId || q.unit_id) === currentLesson.id && q.type !== 'group' && !q.groupId
    );
    const colorOrder = ['azure', 'emerald', 'gold', 'cinnabar'];
    const unitQuizHtml =
      unitQuestions.length > 0
        ? `
          <section class="card" aria-label="本單元會考風格隨堂演練">
            <div class="section-header">
              <div>
                <h2 class="section-title">${getIconSvg('clipboard', 22)} 單元會考精選隨堂演練（共 ${unitQuestions.length} 題）</h2>
                <p class="section-subtitle">採用高辨識國畫四色選項卡，作答結果同步更新單元熟練度、每日任務與錯題本</p>
              </div>
              <a href="${subjectId === 'english' ? '#/exam/english_topic' : '#/exam?preset=custom'}" class="btn btn-outline btn-sm">前往進階模擬考</a>
            </div>
            <div id="unit-inline-quiz-list" class="exam-shell">
              ${unitQuestions
                .map(
                  (q, qIdx) => `
                  <article class="question-card" data-qid="${escapeHtml(q.id)}">
                    <div class="filter-row">
                      <span class="tag ${subjectId === 'history' ? 'tag-hist' : subjectId === 'english' ? 'tag-english' : 'tag-geo'}">第 ${qIdx + 1} 題</span>
                      ${q.examStyle ? `<span class="tag">${escapeHtml(q.examStyle)}</span>` : ''}
                      ${
                        q.audioPrompt
                          ? `<button type="button" class="eng-audio-btn js-eng-speak-btn" data-speak="${escapeHtml(typeof q.audioPrompt === 'string' ? q.audioPrompt : q.audioPrompt.text || '')}">
                              ${getIconSvg('headphones', 16)}
                              <span>播放題目語音</span>
                            </button>`
                          : ''
                      }
                    </div>
                    <p class="question-stem">${escapeHtml(q.stem)}</p>
                    <div class="choice-4color-grid">
                      ${(q.options || [])
                        .map(
                          (opt, optIdx) => `
                          <button type="button"
                                  class="choice-card js-unit-quiz-opt"
                                  data-color="${colorOrder[optIdx % 4]}"
                                  data-qid="${escapeHtml(q.id)}"
                                  data-choice="${escapeHtml(opt.key)}"
                                  data-answer="${escapeHtml(q.answer)}">
                            <span class="choice-key-chip">${escapeHtml(opt.key)}</span>
                            <span>${escapeHtml(opt.text)}</span>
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

    const prereqLinksHtml =
      subjectId === 'english' && Array.isArray(currentLesson.prerequisites) && currentLesson.prerequisites.length > 0
        ? `<div class="filter-row">
            <span class="section-subtitle">先備基礎單元：</span>
            ${currentLesson.prerequisites
              .map(
                (pid) => `<a href="#/learn/english/${encodeURIComponent(pid)}" class="tag tag-english">${escapeHtml(pid)}</a>`
              )
              .join('')}
          </div>`
        : '';

    const pastYearsHtml =
      subjectId === 'english' && Array.isArray(currentLesson.pastExamYears) && currentLesson.pastExamYears.length > 0
        ? `<div class="filter-row">
            <span class="section-subtitle">歷屆會考對應年份：</span>
            ${currentLesson.pastExamYears
              .map((yr) => `<span class="seal-tag" data-seal="highfreq">${escapeHtml(yr)} 會考</span>`)
              .join('')}
          </div>`
        : '';

    const coreLogicHtml =
      subjectId === 'english' && currentLesson.coreLogic
        ? `<div class="eng-core-logic-box">
            <strong>理解不死背・核心語法邏輯：</strong>
            <span>${escapeHtml(currentLesson.coreLogic)}</span>
          </div>`
        : '';

    const engLabSectionHtml =
      subjectId === 'english'
        ? `<section class="card card-english" aria-label="本單元聽寫與造句即時校正實驗室">
            <div class="section-header">
              <div>
                <h2 class="section-title">${getIconSvg('pen', 22)} 單元聽寫與造句即時校正演練</h2>
                <p class="section-subtitle">結合語音聽寫比對與台式英文規則診斷，寫完立即獲得繁體中文修改建議</p>
              </div>
              <a href="#/english/lab?unit=${encodeURIComponent(currentLesson.id)}" class="btn btn-turquoise btn-sm">
                開啟全螢幕聽寫寫作實驗室
              </a>
            </div>
            <div id="lesson-eng-lab-mount"></div>
          </section>`
        : '';

    const progressTone = subjectId === 'history' ? 'amber' : subjectId === 'english' ? 'turquoise' : 'jade';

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

        <!-- 右側主課程圖文與重點聚焦學習區 -->
        <div class="lesson-main-column" id="lesson-main-column">
          <section class="page-title-banner" data-subject="${escapeHtml(subjectId)}">
            <div>
              <div class="page-banner-meta">
                <span>${escapeHtml(subjectMeta.name)} ・ 國${currentLesson.grade}（${escapeHtml(currentLesson.semester || '')}）</span>
                ${codesText ? `<span>・ 108課綱代碼：${escapeHtml(codesText)}</span>` : ''}
                ${currentLesson.grammarFocus ? `<span class="tag tag-english">${escapeHtml(currentLesson.grammarFocus)}</span>` : ''}
              </div>
              <h1 class="page-banner-heading">${escapeHtml(currentLesson.id)} ${escapeHtml(currentLesson.title)}</h1>
              <p class="page-banner-desc">${escapeHtml(currentLesson.summary || '')}</p>
              ${prereqLinksHtml}
              ${pastYearsHtml}
              <div class="svg-progress-wrap">
                ${buildSvgProgressBar(latestProgress.masteryPct, progressTone)}
                <div class="kpi-subtext">
                  <span>本單元熟練度：${latestProgress.masteryPct}%（${escapeHtml(latestProgress.statusLabel)}）</span>
                </div>
              </div>
            </div>

            <div class="page-banner-actions">
              <button type="button" id="btn-mark-lesson-read" class="btn ${isRead ? 'btn-success' : subjectId === 'english' ? 'btn-turquoise' : 'btn-primary'}">
                ${getIconSvg('checkCircle', 19)}
                <span>${isRead ? '已完成重點閱讀' : '標記重點已讀 (+25 XP)'}</span>
              </button>
              ${
                subjectId === 'english'
                  ? `<a href="#/english/vocab?unit=${encodeURIComponent(currentLesson.id)}" class="btn btn-gold">
                      ${getIconSvg('cards', 19)}
                      <span>本單元單字練習</span>
                    </a>`
                  : `<a href="#/arena/quest_map" class="btn btn-gold">
                      ${getIconSvg('sword', 19)}
                      <span>前往本單元闖關奪星</span>
                    </a>`
              }
            </div>
          </section>

          <!-- 本單元 30 秒必考速覽卡 -->
          ${
            quickBriefItems.length > 0
              ? `
                <section class="unit-quick-brief" aria-label="本單元30秒必考速覽卡">
                  <div class="unit-quick-brief-header">
                    <div>
                      <h2 class="section-title">${getIconSvg('zap', 22)} 本單元 30 秒必考速覽卡</h2>
                      <p class="section-subtitle">快速掌握必考核心與會考出題陷阱</p>
                    </div>
                    <span class="seal-tag" data-seal="core">考前必讀</span>
                  </div>
                  <ul class="unit-quick-brief-list">
                    ${quickBriefItems.join('')}
                  </ul>
                </section>
              `
              : ''
          }

          ${subjectId === 'english' ? buildEnglishFormulasHtml(currentLesson) : ''}

          <!-- 核心圖文重點 ＋ 一鍵遮罩背誦模式切換 -->
          <section class="card ${clozeMode ? 'is-cloze-mode' : ''}" id="lesson-concepts-section" aria-label="課綱重點知識與遮罩背誦">
            <div class="section-header">
              <div>
                <h2 class="section-title">${getIconSvg('book', 22)} 課綱重點精讀與比較表</h2>
                <p class="section-subtitle">所有必考核心觀念與關鍵詞彙皆以秋香螢光底線自動標示</p>
              </div>
            </div>

            ${coreLogicHtml}

            <div class="cloze-toolbar">
              <div>
                <strong>重點記憶法：</strong>
                <span>${clozeMode ? '已開啟「遮罩背誦模式」，請點擊下方深藍色遮罩方塊，翻開核對關鍵詞記憶！' : '可切換「遮罩背誦模式」，將全部螢光高亮關鍵詞隱藏進行自我挖空檢測。'}</span>
              </div>
              <div class="filter-row">
                <button type="button" id="btn-toggle-cloze" class="btn ${clozeMode ? 'btn-warning' : 'btn-primary'} btn-sm">
                  ${getIconSvg(clozeMode ? 'eye' : 'eyeOff', 18)}
                  <span>${clozeMode ? '關閉遮罩（顯示全部重點）' : '開啟一鍵遮罩背誦模式'}</span>
                </button>
                ${
                  clozeMode
                    ? `<button type="button" id="btn-reveal-all-cloze" class="btn btn-outline btn-sm">全部翻開核對</button>`
                    : ''
                }
              </div>
            </div>

            ${conceptsHtml}
            ${extraTables}
          </section>

          ${subjectId === 'english' ? buildEnglishTrapsHtml(currentLesson) : ''}

          <!-- 動態互動視覺探索區 -->
          ${
            visualsList.length > 0
              ? `
                <section aria-label="動態視覺化互動探索">
                  <div class="section-header">
                    <h2 class="section-title">${getIconSvg(subjectId === 'history' ? 'timeline' : subjectId === 'english' ? 'puzzle' : 'map', 22)} 動態視覺化互動探索</h2>
                  </div>
                  ${visualSlotsHtml}
                </section>
              `
              : ''
          }

          ${engLabSectionHtml}

          <!-- 因果思考／語法邏輯引導題 -->
          ${
            causalPrompts.length > 0
              ? `
                <section class="card" aria-label="核心推論引導">
                  <div class="section-header">
                    <h2 class="section-title">${getIconSvg('lightbulb', 22)} ${subjectId === 'english' ? '語法邏輯與語意推導引導' : '因果思考與素養推論引導'}</h2>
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
                : `<a href="${subjectId === 'english' ? '#/exam/english_full' : '#/exam'}" class="btn btn-success">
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

    // 2. 綁定一鍵遮罩背誦模式切換與單詞點擊翻開
    const clozeBtn = container.querySelector('#btn-toggle-cloze');
    if (clozeBtn) {
      clozeBtn.addEventListener('click', () => {
        clozeMode = !clozeMode;
        renderFullPage();
      });
    }

    const revealAllBtn = container.querySelector('#btn-reveal-all-cloze');
    if (revealAllBtn) {
      revealAllBtn.addEventListener('click', () => {
        container.querySelectorAll('.kw-highlight').forEach((markEl) => {
          markEl.setAttribute('data-revealed', 'true');
        });
      });
    }

    container.querySelectorAll('.kw-highlight').forEach((markEl) => {
      const toggleReveal = () => {
        if (!clozeMode) return;
        const cur = markEl.getAttribute('data-revealed') === 'true';
        markEl.setAttribute('data-revealed', String(!cur));
      };
      markEl.addEventListener('click', toggleReveal);
      markEl.addEventListener('keydown', (e) => {
        if (clozeMode && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault();
          toggleReveal();
        }
      });
    });

    // 3. 綁定標記已讀按鈕
    const readBtn = container.querySelector('#btn-mark-lesson-read');
    if (readBtn) {
      readBtn.addEventListener('click', () => {
        const res = stateManager.markLessonRead(currentLesson.id);
        if (res && res.newlyRead) {
          gamification.evaluateBadges({ completedAny: true });
          toast.show({
            title: '完成單元重點閱讀',
            message: `已獲得 +25 XP，並推進今日任務進度！`,
            variant: 'success'
          });
        }
        renderFullPage();
      });
    }

    // 4. 綁定英語朗讀按鈕
    container.querySelectorAll('.js-eng-speak-btn').forEach((btn) => {
      btn.addEventListener('click', async (ev) => {
        ev.stopPropagation();
        const text = btn.getAttribute('data-speak') || '';
        btn.setAttribute('data-speaking', 'true');
        await speakEnglishFallback(text, 0.95);
        setTimeout(() => {
          btn.setAttribute('data-speaking', 'false');
        }, 1200);
      });
    });

    // 5. 掛載動態互動視覺元件
    (async () => {
      const audioMod = subjectId === 'english' ? await loadEngAudioModule() : null;
      for (let idx = 0; idx < visualsList.length; idx += 1) {
        const slot = container.querySelector(`#lesson-visual-slot-${idx}`);
        if (slot) {
          const widget = await instantiateVisualWidget(slot, visualsList[idx], context, audioMod);
          if (widget) {
            mountedWidgets.push(widget);
          }
        }
      }

      if (subjectId === 'english') {
        const labMount = container.querySelector('#lesson-eng-lab-mount');
        if (labMount) {
          const labMod = await loadEngLabModule();
          if (labMod && typeof labMod.EngGrammarLab === 'function') {
            const labWidget = new labMod.EngGrammarLab(labMount, {
              mode: 'embedded',
              unitId: currentLesson.id,
              lesson: currentLesson,
              lessons,
              stateManager,
              gamification,
              audioService: audioMod && audioMod.engAudio ? audioMod.engAudio : null,
              onNavigate: (hash) => context.router.navigate(hash),
              onNotify: (msg) => toast.show(msg)
            });
            labWidget.render();
            mountedWidgets.push(labWidget);
          } else {
            labMount.innerHTML = `
              <div class="eng-dictation-box">
                <p>聽寫與寫作即時校正模組正在初始化，您也可以直接前往獨立實驗室頁面進行完整演練。</p>
                <a href="#/english/lab?unit=${encodeURIComponent(currentLesson.id)}" class="btn btn-turquoise btn-sm">前往英語聽寫與寫作實驗室</a>
              </div>
            `;
          }
        }
      }
    })();

    // 6. 綁定推導流程展開按鈕
    container.querySelectorAll('.js-toggle-causal').forEach((btn) => {
      btn.addEventListener('click', () => {
        const targetId = btn.getAttribute('data-target');
        const panel = targetId ? container.querySelector(`#${targetId}`) : null;
        if (panel) {
          const willShow = panel.classList.contains('is-hidden');
          panel.classList.toggle('is-hidden', !willShow);
          btn.textContent = willShow ? '收合推導流程' : '展開分步驟推導流程';
        }
      });
    });

    // 7. 綁定內嵌翻轉卡 3D 翻面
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

    // 8. 綁定單元四色高辨識隨堂演練作答事件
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
          radarDimension: qObj?.skillDimension || qObj?.radarDimension,
          reason: '單元隨堂演練'
        });

        if (isCorrect) {
          toast.show({
            title: '隨堂演練答對！',
            message: `獲得 +${reward.earnedXp} XP，單元熟練度與每日任務同步推進。`,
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
