/**
 * 十二年國教會考跨科擴充註冊表視圖（subjectHub.js）
 * 展示社會領域（地理、歷史、公民）及語文領域（英語、國文）、數學、自然之 Subject Registry 架構
 */

import { getIconSvg } from './icons.js';

function escapeHtml(text) {
  return String(text ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function buildSubjectActionButtons(subj) {
  if (subj.status !== 'active') {
    return `<span class="tag tag-warning">已於 Subject Registry 完成路由、能力標籤與資料介面預留</span>`;
  }
  if (subj.id === 'english') {
    return `
      <a href="#/learn/english" class="btn btn-turquoise">
        ${getIconSvg('language', 18)}
        <span>進入英語文法課程</span>
      </a>
      <a href="#/english/vocab" class="btn btn-outline">
        <span>4000 單字記憶館</span>
      </a>
      <a href="#/english/lab" class="btn btn-outline">
        <span>聽寫寫作實驗室</span>
      </a>
      <a href="#/exam/english_full" class="btn btn-outline">
        <span>英語聽讀模考</span>
      </a>
    `;
  }
  const examPreset = subj.id === 'geography' ? 'subject_geo' : 'subject_hist';
  return `
    <a href="#/learn/${encodeURIComponent(subj.id)}" class="btn btn-primary">
      ${getIconSvg('book', 18)}
      <span>進入${escapeHtml(subj.short_name)}課程學習</span>
    </a>
    <a href="#/exam?preset=${examPreset}" class="btn btn-outline">
      <span>${escapeHtml(subj.short_name)}分科模擬測驗</span>
    </a>
  `;
}

export function renderSubjectHubView(container, context) {
  const { dataset, route } = context;
  const subjectsConfig = dataset.subjectsConfig;
  const domains = subjectsConfig.domains || [];
  const subjects = subjectsConfig.subjects || [];
  const focusId = route.query?.focus || '';

  const domainMap = new Map(domains.map((d) => [d.domain_id, d]));

  const cardsHtml = subjects
    .map((subj) => {
      const domain = domainMap.get(subj.domain_id);
      const isActive = subj.status === 'active';
      const isFocused = focusId === subj.id;
      const gradeThemes = subj.grade_themes || {};
      const accentClass = subj.id === 'english' ? ' card-english' : '';

      return `
        <article class="subject-hub-card${accentClass}${isFocused ? ' card-interactive' : ''}" data-status="${escapeHtml(subj.status)}" id="subj-card-${escapeHtml(subj.id)}">
          <div>
            <div class="section-header">
              <div>
                <span class="tag ${isActive ? 'tag-success' : ''}">${isActive ? '完整開放實作' : '跨科擴充預留架構'}</span>
                <h3 class="section-title">
                  ${getIconSvg(subj.icon_id || 'book', 24)}
                  <span>${escapeHtml(subj.name)}</span>
                </h3>
              </div>
              <span class="tag">${escapeHtml(domain ? domain.name : '')}</span>
            </div>

            <ul>
              <li><strong>國七進度：</strong>${escapeHtml(gradeThemes['7'] || '')}</li>
              <li><strong>國八進度：</strong>${escapeHtml(gradeThemes['8'] || '')}</li>
              <li><strong>國九進度：</strong>${escapeHtml(gradeThemes['9'] || '')}</li>
            </ul>
          </div>

          <div class="filter-row">
            ${buildSubjectActionButtons(subj)}
          </div>
        </article>
      `;
    })
    .join('');

  const domainRowsHtml = domains
    .map((dom) => {
      const subNames = (dom.subject_ids || [])
        .map((id) => subjects.find((s) => s.id === id)?.name || id)
        .join('、');
      const activeNames = (dom.subject_ids || [])
        .filter((id) => subjects.find((s) => s.id === id)?.status === 'active')
        .map((id) => subjects.find((s) => s.id === id)?.short_name || id);
      const plannedNames = (dom.subject_ids || [])
        .filter((id) => subjects.find((s) => s.id === id)?.status !== 'active')
        .map((id) => subjects.find((s) => s.id === id)?.short_name || id);

      let statusBadgeHtml = `<span class="tag">模組介面已就緒（待掛載題庫）</span>`;
      if (activeNames.length > 0) {
        const suffix = plannedNames.length > 0 ? `（${plannedNames.join('、')}預留）` : '（全功能啟用）';
        statusBadgeHtml = `<span class="tag tag-success">已啟用：${escapeHtml(activeNames.join('、'))}${escapeHtml(suffix)}</span>`;
      }

      return `
        <tr>
          <td><strong>${escapeHtml(dom.name)}</strong></td>
          <td>${escapeHtml(subNames)}</td>
          <td class="tabular-nums">${dom.exam_duration_minutes} 分鐘</td>
          <td class="tabular-nums">${dom.standard_question_count} 題</td>
          <td>${statusBadgeHtml}</td>
        </tr>
      `;
    })
    .join('');

  container.innerHTML = `
    <section class="page-title-banner">
      <div>
        <div class="page-banner-meta">
          ${getIconSvg('layers', 18)}
          <span>Subject Registry 跨領域模組化架構 ・ 108 課綱五科七學科擴充藍圖</span>
        </div>
        <h1 class="page-banner-heading">國民中學教育會考跨科學習註冊中心</h1>
        <p class="page-banner-desc">
          本平台採用資料驅動之 Subject Registry 設計：目前完整開放社會領域「地理科」、「歷史科」及語文領域「英語文科」（含文法句構、4000 單字記憶、聽寫寫作實驗室與聽讀模擬考），並預留「公民」、「國文」、「數學」、「自然」擴充插槽。
        </p>
      </div>
      <div class="page-banner-actions">
        <a href="#/home" class="btn btn-outline">返回學習總覽</a>
      </div>
    </section>

    <section class="card" aria-label="國中教育會考各領域考試規格對照表">
      <div class="section-header">
        <h2 class="section-title">${getIconSvg('clipboard', 22)} 國中教育會考（CAP）各領域測驗規格與系統支援狀態表</h2>
      </div>
      <div class="table-responsive">
        <table class="zebra-table">
          <thead>
            <tr>
              <th>會考評量領域</th>
              <th>涵蓋學科</th>
              <th>正式考試時間</th>
              <th>參考總題數</th>
              <th>平台模組狀態</th>
            </tr>
          </thead>
          <tbody>
            ${domainRowsHtml}
          </tbody>
        </table>
      </div>
    </section>

    <section class="balanced-grid-2" aria-label="各學科課綱進度與入口卡片">
      ${cardsHtml}
    </section>
  `;
}
