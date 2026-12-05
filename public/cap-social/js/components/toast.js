/**
 * 非阻斷式學習回饋與徽章解鎖通知元件（toast.js）
 * 零表情符號、零 Inline CSS
 */

import { getIconSvg } from './icons.js';

export class ToastService {
  constructor(containerElement) {
    this._container = containerElement;
  }

  show({ title = '系統提示', message = '', variant = 'info', durationMs = 3800 } = {}) {
    if (!this._container) return;

    const iconMap = {
      info: 'lightbulb',
      success: 'checkCircle',
      achievement: 'trophy',
      warning: 'alertTriangle',
      danger: 'alertTriangle'
    };

    const item = document.createElement('div');
    item.className = 'toast-item';
    item.setAttribute('data-variant', variant);

    const safeTitle = String(title).replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const safeMsg = String(message).replace(/</g, '&lt;').replace(/>/g, '&gt;');

    item.innerHTML = `
      <div>${getIconSvg(iconMap[variant] || 'lightbulb', 22)}</div>
      <div>
        <strong>${safeTitle}</strong>
        ${safeMsg ? `<div>${safeMsg}</div>` : ''}
      </div>
    `;

    this._container.appendChild(item);

    window.setTimeout(() => {
      if (item.parentNode === this._container) {
        this._container.removeChild(item);
      }
    }, durationMs);
  }
}
