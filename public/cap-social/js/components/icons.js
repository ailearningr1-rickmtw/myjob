/**
 * 全站純 SVG 向量圖示庫（icons.js）
 * 嚴格遵守零表情符號（Zero Emojis）、零 Inline CSS、零 <style> 標籤規範
 */

const ICON_PATHS = {
  academy: `
    <path d="M12 3L2 8l10 5 10-5-10-5z"></path>
    <path d="M6 10.5v5.5c0 1.8 2.7 3.5 6 3.5s6-1.7 6-3.5v-5.5"></path>
    <line x1="22" y1="8" x2="22" y2="15"></line>
  `,
  home: `
    <path d="M3 10.5L12 3l9 7.5"></path>
    <path d="M5 9.5V20h14V9.5"></path>
    <path d="M9.5 20v-6h5v6"></path>
  `,
  globe: `
    <circle cx="12" cy="12" r="9"></circle>
    <line x1="3" y1="12" x2="21" y2="12"></line>
    <path d="M12 3a14.5 14.5 0 0 1 0 18 14.5 14.5 0 0 1 0-18"></path>
  `,
  scroll: `
    <path d="M6 4h11a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z"></path>
    <line x1="8" y1="8" x2="15" y2="8"></line>
    <line x1="8" y1="12" x2="15" y2="12"></line>
    <line x1="8" y1="16" x2="12" y2="16"></line>
  `,
  scale: `
    <line x1="12" y1="3" x2="12" y2="21"></line>
    <line x1="5" y1="7" x2="19" y2="7"></line>
    <path d="M5 7l-3 6h6l-3-6z"></path>
    <path d="M19 7l-3 6h6l-3-6z"></path>
    <line x1="8" y1="21" x2="16" y2="21"></line>
  `,
  book: `
    <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path>
    <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path>
  `,
  language: `
    <path d="M5 8l6 6"></path>
    <path d="M4 14l6-6 2-3"></path>
    <path d="M2 5h12"></path>
    <path d="M7 2h1"></path>
    <path d="M22 22l-5-10-5 10"></path>
    <path d="M14 18h6"></path>
  `,
  compass: `
    <circle cx="12" cy="12" r="9"></circle>
    <polygon points="16.2 7.8 14.1 14.1 7.8 16.2 9.9 9.9 16.2 7.8"></polygon>
  `,
  atom: `
    <circle cx="12" cy="12" r="2"></circle>
    <ellipse cx="12" cy="12" rx="9" ry="4" transform="rotate(30 12 12)"></ellipse>
    <ellipse cx="12" cy="12" rx="9" ry="4" transform="rotate(150 12 12)"></ellipse>
    <ellipse cx="12" cy="12" rx="9" ry="4" transform="rotate(90 12 12)"></ellipse>
  `,
  map: `
    <polygon points="3 6 9 3 15 6 21 3 21 18 15 21 9 18 3 21 3 6"></polygon>
    <line x1="9" y1="3" x2="9" y2="18"></line>
    <line x1="15" y1="6" x2="15" y2="21"></line>
  `,
  timeline: `
    <line x1="3" y1="12" x2="21" y2="12"></line>
    <circle cx="7" cy="12" r="2.5"></circle>
    <circle cx="12" cy="12" r="2.5"></circle>
    <circle cx="17" cy="12" r="2.5"></circle>
    <line x1="7" y1="9.5" x2="7" y2="5"></line>
    <line x1="17" y1="14.5" x2="17" y2="19"></line>
  `,
  gamepad: `
    <rect x="2" y="6" width="20" height="12" rx="4"></rect>
    <line x1="6" y1="12" x2="10" y2="12"></line>
    <line x1="8" y1="10" x2="8" y2="14"></line>
    <circle cx="15.5" cy="11" r="1"></circle>
    <circle cx="17.5" cy="13" r="1"></circle>
  `,
  clipboard: `
    <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"></path>
    <rect x="8" y="2" width="8" height="4" rx="1"></rect>
    <line x1="8" y1="11" x2="16" y2="11"></line>
    <line x1="8" y1="15" x2="14" y2="15"></line>
  `,
  notebook: `
    <path d="M4 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H4V4z"></path>
    <line x1="8" y1="4" x2="8" y2="22"></line>
    <line x1="12" y1="9" x2="16" y2="9"></line>
    <line x1="12" y1="13" x2="16" y2="13"></line>
  `,
  trophy: `
    <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"></path>
    <path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"></path>
    <path d="M4 22h16"></path>
    <path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"></path>
    <path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"></path>
    <path d="M18 2H6v7a6 6 0 0 0 12 0V2z"></path>
  `,
  award: `
    <circle cx="12" cy="8" r="6"></circle>
    <polyline points="8.21 13.89 7 23 12 20 17 23 15.79 13.88"></polyline>
  `,
  zap: `
    <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polygon>
  `,
  layers: `
    <polygon points="12 2 2 7 12 12 22 7 12 2"></polygon>
    <polyline points="2 17 12 22 22 17"></polyline>
    <polyline points="2 12 12 17 22 12"></polyline>
  `,
  checkCircle: `
    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
    <polyline points="22 4 12 14.01 9 11.01"></polyline>
  `,
  alertTriangle: `
    <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path>
    <line x1="12" y1="9" x2="12" y2="13"></line>
    <line x1="12" y1="17" x2="12.01" y2="17"></line>
  `,
  clock: `
    <circle cx="12" cy="12" r="9"></circle>
    <polyline points="12 7 12 12 15.5 14"></polyline>
  `,
  flag: `
    <path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"></path>
    <line x1="4" y1="22" x2="4" y2="15"></line>
  `,
  arrowLeft: `
    <line x1="19" y1="12" x2="5" y2="12"></line>
    <polyline points="12 19 5 12 12 5"></polyline>
  `,
  arrowRight: `
    <line x1="5" y1="12" x2="19" y2="12"></line>
    <polyline points="12 5 19 12 12 19"></polyline>
  `,
  lightbulb: `
    <path d="M9 18h6"></path>
    <path d="M10 22h4"></path>
    <path d="M12 2a7 7 0 0 0-4 12.75c.64.54 1 1.33 1 2.17V18h6v-1.08c0-.84.36-1.63 1-2.17A7 7 0 0 0 12 2z"></path>
  `,
  radar: `
    <polygon points="12 2 20.66 7 20.66 17 12 22 3.34 17 3.34 7 12 2"></polygon>
    <polygon points="12 7 16.33 9.5 16.33 14.5 12 17 7.67 14.5 7.67 9.5 12 7"></polygon>
  `,
  refresh: `
    <polyline points="23 4 23 10 17 10"></polyline>
    <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"></path>
  `,
  flame: `
    <path d="M12 2c1 4 5 6 5 11a5 5 0 1 1-10 0c0-2.5 1.2-4.7 2.5-6.5.2 1.8 1.2 2.8 2.2 3.2C11.4 7.5 11.4 4.8 12 2z"></path>
  `,
  eyeOff: `
    <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"></path>
    <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"></path>
    <line x1="1" y1="1" x2="23" y2="23"></line>
  `,
  eye: `
    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
    <circle cx="12" cy="12" r="3"></circle>
  `,
  sword: `
    <polyline points="14.5 17.5 3 6 3 3 6 3 17.5 14.5"></polyline>
    <line x1="13" y1="19" x2="19" y2="13"></line>
    <line x1="16" y1="16" x2="20" y2="20"></line>
    <line x1="19" y1="21" x2="21" y2="19"></line>
  `,
  chest: `
    <rect x="3" y="8" width="18" height="12" rx="2"></rect>
    <path d="M3 12h18"></path>
    <path d="M12 10v4"></path>
    <path d="M5 8V6a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v2"></path>
  `
};

export function getIconSvg(name, size = 20, className = '') {
  const inner = ICON_PATHS[name] || ICON_PATHS.book;
  const clsAttr = className ? ` class="${className}"` : '';
  return `<svg${clsAttr} width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${inner}</svg>`;
}

export const icons = {
  get: getIconSvg,
  getSvg: getIconSvg
};
