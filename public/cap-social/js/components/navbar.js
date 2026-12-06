/**
 * 頂部明確標題列與跨科切換導覽元件（navbar.js）
 * 新增：英語課程、4000單字記憶館、聽寫與寫作實驗室入口，以及 AERO-NEXUS /cap-social/ 雙向返回入口
 * 遵循規範：繁體中文、零表情符號、零 Inline CSS
 */

import { getIconSvg } from './icons.js';
import { resolveLevelInfo } from '../state.js';

function escapeHtml(text) {
  return String(text ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function renderNavbar(headerEl, stripEl, { subjectsConfig, state, currentPath }) {
  if (!headerEl) return;

  const lvl = resolveLevelInfo(state.xp);
  const streakDays = Math.max(1, Number(state.streak?.count) || 1);
  const pendingMistakes = Array.isArray(state.mistakeBook)
    ? state.mistakeBook.filter((m) => !m.cleared).length
    : 0;
  const pendingVocabMistakes = state.engVocabMistakes
    ? Object.values(state.engVocabMistakes).filter((m) => m && !m.cleared).length
    : 0;
  const totalPendingMistakes = pendingMistakes + pendingVocabMistakes;

  const pathname = window.location.pathname || '';
  const isSubApp = pathname.includes('/cap-social');

  const navItems = [
    { id: 'home', href: '#/home', label: '學習總覽', icon: 'home', match: (p) => p === '/home' || p === '/' },
    {
      id: 'learn-geo',
      href: `#/learn/geography/${encodeURIComponent(state.lastVisitedUnit?.geography || 'G7-U1')}`,
      label: '地理課程',
      icon: 'globe',
      match: (p) => p.startsWith('/learn/geography')
    },
    {
      id: 'learn-hist',
      href: `#/learn/history/${encodeURIComponent(state.lastVisitedUnit?.history || 'H-7A-01')}`,
      label: '歷史課程',
      icon: 'scroll',
      match: (p) => p.startsWith('/learn/history')
    },
    {
      id: 'learn-eng',
      href: `#/learn/english/${encodeURIComponent(state.lastVisitedUnit?.english || 'eng-g7-u01')}`,
      label: '英語課程',
      icon: 'language',
      match: (p) => p.startsWith('/learn/english')
    },
    {
      id: 'eng-vocab',
      href: '#/english/vocab',
      label: '4000單字',
      icon: 'cards',
      match: (p) => p.startsWith('/english/vocab')
    },
    {
      id: 'eng-lab',
      href: '#/english/lab',
      label: '聽寫實驗',
      icon: 'headphones',
      match: (p) => p.startsWith('/english/lab')
    },
    { id: 'explore-map', href: '#/explore/map', label: '地圖氣候室', icon: 'map', match: (p) => p === '/explore/map' },
    { id: 'explore-time', href: '#/explore/timeline', label: '三軸時間軸', icon: 'timeline', match: (p) => p === '/explore/timeline' },
    { id: 'arena', href: '#/arena', label: '山河闖關', icon: 'gamepad', match: (p) => p.startsWith('/arena') },
    { id: 'exam', href: '#/exam', label: '會考模擬考', icon: 'clipboard', match: (p) => p.startsWith('/exam') },
    {
      id: 'notebook',
      href: '#/notebook',
      label: totalPendingMistakes > 0 ? `錯題本 (${totalPendingMistakes})` : '錯題本',
      icon: 'notebook',
      match: (p) => p.startsWith('/notebook')
    }
  ];

  const navLinksHtml = navItems
    .map((item) => {
      const active = item.match(currentPath);
      return `
        <a href="${item.href}" class="nav-link${active ? ' is-active' : ''}" data-active="${active}">
          ${getIconSvg(item.icon, 16)}
          <span>${escapeHtml(item.label)}</span>
        </a>
      `;
    })
    .join('');

  headerEl.innerHTML = `
    <div class="header-inner">
      <a href="#/home" class="brand-block">
        <span class="brand-emblem">${getIconSvg('academy', 24)}</span>
        <span class="brand-titles">
          <span class="brand-main-title">台灣國中會考整合學園</span>
          <span class="brand-sub-title">新國風青綠山水 ・ 108 課綱史地暨英語聽讀寫精熟系統</span>
        </span>
      </a>

      <nav class="primary-nav" aria-label="主要學習功能選單">
        ${navLinksHtml}
      </nav>

      <div class="header-status-group">
        ${
          isSubApp
            ? `<a href="../index.html" class="hub-return-link" title="返回 AERO-NEXUS 工作中樞">
                ${getIconSvg('arrowLeft', 17)}
                <span>返回工作中樞</span>
              </a>`
            : ''
        }
        <a href="#/arena/quest_map" class="streak-flame-badge" title="連續學習天數與每日任務">
          ${getIconSvg('flame', 18)}
          <span>連勝 ${streakDays} 天</span>
        </a>
        <a href="#/profile" class="user-pill" title="檢視個人成就徽章與雙領域能力雷達">
          <span class="user-pill-level">Lv.${lvl.level}</span>
          <span>${escapeHtml(lvl.levelTitle)}</span>
          <span>・</span>
          <strong class="tabular-nums">${lvl.currentXp} XP</strong>
        </a>
      </div>
    </div>
  `;

  if (stripEl && subjectsConfig && Array.isArray(subjectsConfig.subjects)) {
    const pillsHtml = subjectsConfig.subjects
      .map((subj) => {
        const isActive =
          currentPath.startsWith(`/learn/${subj.id}`) ||
          (subj.id === 'english' && currentPath.startsWith('/english/'));
        const href =
          subj.status === 'active'
            ? `#/learn/${subj.id}`
            : `#/subjects?focus=${encodeURIComponent(subj.id)}`;
        const statusSuffix = subj.status === 'active' ? '' : '（預留）';
        return `
          <a href="${href}" class="subject-pill${isActive ? ' is-active' : ''}" data-status="${escapeHtml(subj.status)}" data-active="${isActive}">
            ${getIconSvg(subj.icon_id || 'book', 17)}
            <span>${escapeHtml(subj.short_name || subj.name)}${statusSuffix}</span>
          </a>
        `;
      })
      .join('');

    stripEl.innerHTML = `
      <div class="subject-strip-inner">
        <div class="subject-pills-row">
          <span class="subject-strip-label">會考跨科導覽：</span>
          ${pillsHtml}
        </div>
        <a href="#/subjects" class="btn btn-outline btn-sm">
          ${getIconSvg('layers', 16)}
          <span>跨科擴充架構總表</span>
        </a>
      </div>
    `;
  }
}
