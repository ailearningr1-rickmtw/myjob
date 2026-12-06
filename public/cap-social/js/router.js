/**
 * 純靜態 Hash 路由器（router.js）
 * 相容 GitHub Pages 子路徑部署與 AERO-NEXUS /cap-social/ 子目錄整合
 * 支援路徑參數（如 /learn/:subjectId/:unitId）與 Query String 解析，並妥善呼叫 destroy() 清理資源
 */

function parseHashLocation(rawHash) {
  const cleaned = (rawHash || '').replace(/^#/, '').trim();
  const full = cleaned || '/home';
  const [pathPart, queryPart = ''] = full.split('?');
  const normalizedPath = pathPart.startsWith('/') ? pathPart : `/${pathPart}`;

  const query = {};
  if (queryPart) {
    const searchParams = new URLSearchParams(queryPart);
    for (const [k, v] of searchParams.entries()) {
      query[k] = v;
    }
  }

  return {
    raw: `#${normalizedPath}${queryPart ? `?${queryPart}` : ''}`,
    path: normalizedPath.replace(/\/+$/, '') || '/',
    query
  };
}

function matchPattern(pattern, path) {
  if (pattern === path) {
    return {};
  }
  const patternSegs = pattern.split('/').filter(Boolean);
  const pathSegs = path.split('/').filter(Boolean);

  if (patternSegs.length !== pathSegs.length) {
    return null;
  }

  const params = {};
  for (let i = 0; i < patternSegs.length; i += 1) {
    const pSeg = patternSegs[i];
    const actualSeg = pathSegs[i];
    if (pSeg.startsWith(':')) {
      params[pSeg.slice(1)] = decodeURIComponent(actualSeg);
    } else if (pSeg !== actualSeg) {
      return null;
    }
  }
  return params;
}

export class HashRouter {
  constructor() {
    this._routes = [];
    this._notFoundHandler = null;
    this._afterRouteHooks = [];
    this._activeCleanup = null;
    this._boundOnHashChange = () => this.resolve();
  }

  register(pattern, handler) {
    this._routes.push({ pattern, handler });
    return this;
  }

  setNotFound(handler) {
    this._notFoundHandler = handler;
    return this;
  }

  onRouteChanged(hookFn) {
    if (typeof hookFn === 'function') {
      this._afterRouteHooks.push(hookFn);
    }
    return this;
  }

  start() {
    window.removeEventListener('hashchange', this._boundOnHashChange);
    window.addEventListener('hashchange', this._boundOnHashChange);
    if (!window.location.hash) {
      window.history.replaceState(null, '', '#/home');
    }
    this.resolve();
  }

  stop() {
    window.removeEventListener('hashchange', this._boundOnHashChange);
    this._runCleanup();
  }

  navigate(targetHash) {
    const formatted = targetHash.startsWith('#') ? targetHash : `#${targetHash}`;
    if (window.location.hash === formatted) {
      this.resolve();
    } else {
      window.location.hash = formatted;
    }
  }

  _runCleanup() {
    if (!this._activeCleanup) return;
    try {
      if (typeof this._activeCleanup === 'function') {
        this._activeCleanup();
      } else if (typeof this._activeCleanup.destroy === 'function') {
        this._activeCleanup.destroy();
      }
    } catch (_err) {
      // 忽略卸載異常，確保路由順暢切換
    } finally {
      this._activeCleanup = null;
    }
  }

  async resolve() {
    this._runCleanup();
    const loc = parseHashLocation(window.location.hash);
    const targetPath = loc.path === '/' ? '/home' : loc.path;

    let matchedRoute = null;
    let params = {};

    for (const route of this._routes) {
      const matchResult = matchPattern(route.pattern, targetPath);
      if (matchResult !== null) {
        matchedRoute = route;
        params = matchResult;
        break;
      }
    }

    const routeContext = {
      path: targetPath,
      params,
      query: loc.query,
      rawHash: loc.raw
    };

    for (const hook of this._afterRouteHooks) {
      hook(routeContext);
    }

    const handler = matchedRoute ? matchedRoute.handler : this._notFoundHandler;
    if (typeof handler === 'function') {
      const cleanupOrInstance = await handler(routeContext);
      this._activeCleanup = cleanupOrInstance || null;
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }
}
