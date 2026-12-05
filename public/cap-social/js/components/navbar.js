/**
 * 頂部明確標題列與跨科切換導覽元件（navbar.js）
 * 新增：每日連勝火焰徽章、3D 立體質感與 AERO-NEXUS /cap-social/ 雙向返回入口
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
    { id: 'explore-map', href: '#/explore/map', label: '地圖氣候室', icon: 'map', match: (p) => p === '/explore/map' },
    { id: 'explore-time', href: '#/explore/timeline', label: '三軸時間軸', icon: 'timeline', match: (p) => p === '/explore/timeline' },
    { id: 'arena', href: '#/arena', label: '山河闖關', icon: 'gamepad', match: (p) => p.startsWith('/arena') },
    { id: 'exam', href: '#/exam', label: '會考模擬考', icon: 'clipboard', match: (p) => p.startsWith('/exam') },
    {
      id: 'notebook',
      href: '#/notebook',
      label: pendingMistakes > 0 ? `錯題本 (${pendingMistakes})` : '錯題本',
      icon: 'notebook',
      match: (p) => p.startsWith('/notebook')
    }
  ];

  const navLinksHtml = navItems
    .map((item) => {
      const active = item.match(currentPath);
      return `
        <a href="${item.href}" class="nav-link${active ? ' is-active' : ''}" data-active="${active}">
          ${getIconSvg(item.icon, 18)}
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
          <span class="brand-main-title">台灣國中會考社會學園</span>
          <span class="brand-sub-title">新國風青綠山水 ・ 108 課綱 240 題精熟系統</span>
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
        <a href="#/profile" class="user-pill" title="檢視個人成就徽章與能力雷達">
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
        const isActive = currentPath.startsWith(`/learn/${subj.id}`);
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
          ${getIconSvg('layers', 17)}
          <span>跨科擴充架構總表</span>
        </a>
      </div>
    `;
  }
}
