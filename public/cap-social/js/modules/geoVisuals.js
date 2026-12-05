/**
 * 地理互動視覺化引擎
 * 匯出：GeoMapExplorer, ClimateChartWidget, GeoDiagramWidget
 * 規範：純靜態 ES6 模組、零 Inline CSS、純 SVG 幾何渲染、繁體中文（台灣）
 */

const SVG_NS = "http://www.w3.org/2000/svg";

/**
 * 建立具命名空間之 SVG 元素並設定屬性
 * @param {string} tag
 * @param {Record<string, string|number>} attrs
 * @returns {SVGElement}
 */
function createSvgEl(tag, attrs = {}) {
  const el = document.createElementNS(SVG_NS, tag);
  for (const [key, val] of Object.entries(attrs)) {
    if (val !== undefined && val !== null) {
      el.setAttribute(key, String(val));
    }
  }
  return el;
}

/**
 * 建立一般 HTML 元素
 * @param {string} tag
 * @param {string} className
 * @param {string} [text]
 * @returns {HTMLElement}
 */
function createHtmlEl(tag, className = "", text = "") {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (text !== "") el.textContent = text;
  return el;
}

/**
 * 內建區域基底輪廓路徑（viewBox 0 0 800 520）
 * 確保即使教材 JSON 未攜帶完整 svgPath，地圖仍具備清晰精準之地理輪廓
 */
const BASE_MAP_PATHS = {
  taiwan: {
    viewBox: "0 0 800 520",
    graticule: [
      { type: "line", x1: 80, y1: 270, x2: 720, y2: 270, label: "北回歸線 23.5°N" },
      { type: "line", x1: 390, y1: 20, x2: 390, y2: 500, label: "121°E 經線參考" }
    ],
    landmasses: [
      // 台灣本島
      {
        id: "base-taiwan-main",
        label: "台灣本島",
        d: "M 420 55 C 448 64 468 88 472 118 C 474 156 462 204 452 252 C 443 298 432 346 416 392 C 403 426 393 456 384 470 C 374 464 363 440 352 414 C 335 376 312 342 302 296 C 294 258 308 216 322 178 C 338 134 362 96 392 66 Z"
      },
      // 澎湖群島
      {
        id: "base-penghu",
        label: "澎湖群島",
        d: "M 228 248 L 244 244 L 249 262 L 235 270 Z M 224 275 L 236 274 L 234 286 L 222 284 Z"
      },
      // 金門
      {
        id: "base-kinmen",
        label: "金門",
        d: "M 118 168 L 146 164 L 152 180 L 122 184 Z"
      },
      // 馬祖
      {
        id: "base-matsu",
        label: "馬祖",
        d: "M 188 76 L 204 72 L 208 86 L 190 88 Z"
      },
      // 綠島與蘭嶼
      {
        id: "base-green-orchid",
        label: "綠島與蘭嶼",
        d: "M 498 362 L 510 360 L 512 372 L 500 374 Z M 492 422 L 508 420 L 510 436 L 494 438 Z"
      }
    ],
    defaultRegions: [
      {
        id: "tw-north",
        name: "北部區域（台北盆地／大屯火山群）",
        category: "區域與地形",
        pin: { x: 422, y: 102 },
        summary: "涵蓋基隆、雙北、桃園、新竹與宜蘭，受冬季東北季風與火山地形影響顯著。",
        examTip: "基隆位於東北季風迎風坡，冬季多地形雨；台北盆地夏熱冬濕。"
      },
      {
        id: "tw-central-range",
        name: "中央山脈與雪山山脈（台灣脊梁）",
        category: "地形與氣候",
        pin: { x: 406, y: 218 },
        summary: "呈東北－西南走向，為台灣東西部河川主要分水嶺，阻擋季風造成東西氣候差異。",
        examTip: "東部河川短急，西部河川較長且多形成沖積扇與平原。"
      },
      {
        id: "tw-west-plain",
        name: "嘉南平原與西部沿海",
        category: "農業與地形",
        pin: { x: 332, y: 288 },
        summary: "台灣面積最廣的沖積平原，嘉南大圳灌溉系統發達，為重要糧倉與沙洲潟湖海岸區。",
        examTip: "冬季處背風面呈乾燥少雨，農業須仰賴水庫與埤塘調節。"
      },
      {
        id: "tw-east-rift",
        name: "花東縱谷與東部斷層海岸",
        category: "板塊與海岸",
        pin: { x: 438, y: 286 },
        summary: "歐亞板塊與菲律賓海板塊擠壓縫合帶，東臨太平洋呈現陡峭的清水斷崖地形。",
        examTip: "板塊交界帶地震頻仍，海岸平直水深，不利天然良港闢建但具觀光價值。"
      },
      {
        id: "tw-south",
        name: "高屏地區與恆春半島",
        category: "氣候與產業",
        pin: { x: 368, y: 396 },
        summary: "位居北回歸線以南屬熱帶季風氣候，夏雨冬乾明顯，高雄為台灣重要重工業與港埠樞紐。",
        examTip: "恆春半島冬季受落山風影響，形成特殊洋蔥種植與乾燥氣候景觀。"
      }
    ]
  },
  east_asia: {
    viewBox: "0 0 800 520",
    graticule: [
      { type: "line", x1: 60, y1: 350, x2: 760, y2: 350, label: "北回歸線 23.5°N" },
      { type: "line", x1: 60, y1: 160, x2: 760, y2: 160, label: "北緯 40°N 參考" }
    ],
    landmasses: [
      // 中國大陸與中南半島北緣輪廓
      {
        id: "base-china-mainland",
        label: "中國與東亞大陸",
        d: "M 95 160 L 180 110 L 310 95 L 430 65 L 510 105 L 475 165 L 520 205 L 500 265 L 535 320 L 470 375 L 395 390 L 340 435 L 265 405 L 185 350 L 115 280 Z"
      },
      // 朝鮮半島
      {
        id: "base-korea",
        label: "朝鮮半島",
        d: "M 535 162 L 568 166 L 575 224 L 552 246 L 536 218 Z"
      },
      // 日本列島
      {
        id: "base-japan",
        label: "日本列島",
        d: "M 635 110 L 675 95 L 685 135 L 652 152 Z M 638 165 L 668 175 L 652 245 L 598 265 L 585 245 L 626 210 Z M 574 268 L 594 268 L 592 292 L 574 288 Z"
      },
      // 台灣
      {
        id: "base-eastasia-taiwan",
        label: "台灣",
        d: "M 516 346 C 528 352 528 380 518 394 C 508 382 508 358 516 346 Z"
      }
    ],
    defaultRegions: [
      {
        id: "ea-tibet",
        name: "青藏高原（第一級階梯）",
        category: "地形與氣候",
        pin: { x: 210, y: 270 },
        summary: "平均海拔四千公尺以上的高地氣候區，為長江、黃河與印度河等多條大河發源地。",
        examTip: "海拔高導致氣溫低、日夜溫差大，以犛牛等高寒牧業為主。"
      },
      {
        id: "ea-qinling-huai",
        name: "秦嶺－淮河界線",
        category: "氣候與農業",
        pin: { x: 395, y: 245 },
        summary: "中國南稻北麥、一月均溫零度等溫線與年降水量約七百五十毫米的重要地理分界。",
        examTip: "此線以南多水田與常綠闊葉林，以北多旱作與溫帶落葉闊葉林。"
      },
      {
        id: "ea-japan",
        name: "日本群島（火山島弧）",
        category: "區域特色",
        pin: { x: 642, y: 215 },
        summary: "位居板塊交界帶多地震與溫泉，受海洋調節與黑潮、親潮影響，漁業與高科技工業發達。",
        examTip: "日本工業帶主要集中於太平洋沿岸與瀨戶內海沿岸，便於進口原料與出口商品。"
      }
    ]
  },
  world: {
    viewBox: "0 0 800 520",
    graticule: [
      { type: "line", x1: 40, y1: 270, x2: 760, y2: 270, label: "赤道 0°" },
      { type: "line", x1: 40, y1: 195, x2: 760, y2: 195, label: "北回歸線 23.5°N" },
      { type: "line", x1: 40, y1: 345, x2: 760, y2: 345, label: "南回歸線 23.5°S" },
      { type: "line", x1: 390, y1: 30, x2: 390, y2: 490, label: "本初經線 0°" }
    ],
    landmasses: [
      // 北美洲
      { id: "base-na", label: "北美洲", d: "M 70 85 L 255 70 L 285 125 L 235 190 L 205 245 L 165 235 L 125 180 L 75 130 Z" },
      // 南美洲
      { id: "base-sa", label: "南美洲", d: "M 215 260 L 285 280 L 305 340 L 260 445 L 228 460 L 218 360 L 198 295 Z" },
      // 歐洲
      { id: "base-eu", label: "歐洲", d: "M 365 85 L 475 75 L 495 140 L 445 170 L 372 165 L 352 125 Z" },
      // 非洲
      { id: "base-af", label: "非洲", d: "M 365 185 L 465 185 L 505 245 L 475 360 L 430 415 L 395 335 L 352 250 Z" },
      // 亞洲
      { id: "base-as", label: "亞洲", d: "M 485 75 L 710 85 L 725 175 L 650 250 L 585 270 L 520 235 L 478 180 Z" },
      // 大洋洲
      { id: "base-oc", label: "大洋洲", d: "M 625 325 L 715 330 L 725 395 L 645 405 L 615 365 Z" }
    ],
    defaultRegions: [
      {
        id: "wd-west-eu",
        name: "西歐溫帶海洋性氣候區",
        category: "氣候與洋流",
        pin: { x: 392, y: 122 },
        summary: "全年受西風與北大西洋暖流調節，年溫差小、全年有雨，適合酪農業與精密工業。",
        examTip: "高緯度港口冬季不結冰，關鍵即為暖流增溫增濕效應。"
      },
      {
        id: "wd-wana",
        name: "西亞與北非（副熱帶高壓乾燥區）",
        category: "資源與文化",
        pin: { x: 455, y: 205 },
        summary: "北回歸線經過且受副熱帶高氣壓籠罩，形成廣大沙漠；波斯灣周邊蘊藏豐富石油資源。",
        examTip: "傳統綠洲灌溉（如坎兒井）與海水淡化反映水資源匱乏課題。"
      },
      {
        id: "wd-se-asia",
        name: "東南亞熱帶季風與熱帶雨林區",
        category: "區域互動",
        pin: { x: 618, y: 262 },
        summary: "扼麻六甲海峽航運咽喉，熱帶栽培業（橡膠、油棕）與東協新興製造業蓬勃發展。",
        examTip: "印尼等國位於赤道附近屬終年高溫多雨之熱帶雨林氣候。"
      },
      {
        id: "wd-americas",
        name: "美洲科迪勒拉山系與大平原",
        category: "地形與農業",
        pin: { x: 170, y: 155 },
        summary: "南北走向的洛磯與安第斯山脈阻擋西風水氣，中部大平原採商業性大規模機械耕作。",
        examTip: "安第斯山脈垂直氣候帶顯著，從山麓熱帶雨林至高地寒帶呈階梯分布。"
      }
    ]
  }
};

/**
 * 將各種地理 scope 別名對應至基底地圖
 * @param {string} scope
 * @returns {"taiwan"|"east_asia"|"world"}
 */
function resolveBaseScope(scope) {
  if (!scope) return "taiwan";
  const s = String(scope).toLowerCase();
  if (s.includes("taiwan") || s === "tw") return "taiwan";
  if (s.includes("china") || s.includes("east_asia")) return "east_asia";
  return "world";
}

/* ==========================================================================
 * 1. GeoMapExplorer：SVG 台灣與世界區域互動地圖探索器
 * ========================================================================== */
export class GeoMapExplorer {
  /**
   * @param {HTMLElement} container
   * @param {Object} [options]
   */
  constructor(container, options = {}) {
    this.container = container;
    this.options = options;
    this.data = options.data || {};
    this.scope = resolveBaseScope(this.data.mapScope || options.scope || "taiwan");
    this.activeLayer = "all";
    this.selectedId = null;
    this.targetMode = false;
    this.targetId = null;
    this.onTargetSelect = null;
    this.itemStates = new Map();
    this._rootEl = null;
  }

  /**
   * 切換地圖探險定位題模式（供 ChallengeRunner 呼叫）
   * @param {string} targetId
   * @param {(selectedId: string, item: Object) => void} onSelect
   */
  setTargetMode(targetId, onSelect) {
    this.targetMode = true;
    this.targetId = targetId;
    this.onTargetSelect = onSelect;
    this.selectedId = null;
    this.itemStates.clear();
    this.render();
  }

  /**
   * 設定指定標記或區域之回饋狀態（correct / wrong）
   * @param {string} itemId
   * @param {"correct"|"wrong"|""} state
   */
  setItemState(itemId, state) {
    if (!state) {
      this.itemStates.delete(itemId);
    } else {
      this.itemStates.set(itemId, state);
    }
    this._syncSelectionVisuals();
  }

  /**
   * 取得標準化後的區域與標記資料
   * @returns {Array<Object>}
   */
  _getItems() {
    const base = BASE_MAP_PATHS[this.scope];
    const items = [];
    const seenIds = new Set();

    if (Array.isArray(this.data.regions)) {
      for (const r of this.data.regions) {
        if (!r || !r.id || seenIds.has(r.id)) continue;
        seenIds.add(r.id);
        items.push({
          id: r.id,
          name: r.name || r.id,
          category: r.category || "區域重點",
          layer: r.layer || r.category || "default",
          svgPath: r.svgPath || null,
          pin: r.pin || (r.x !== undefined ? { x: r.x, y: r.y } : null),
          summary: r.summary || "",
          detail: r.detail || "",
          examTip: r.examTip || ""
        });
      }
    }

    if (Array.isArray(this.data.markers)) {
      this.data.markers.forEach((m, mIdx) => {
        if (!m) return;
        const mId = m.id || m.code || `marker-${mIdx}`;
        if (seenIds.has(mId)) return;
        seenIds.add(mId);
        const displayName = m.name || (m.code && m.label ? `${m.code} ${m.label}` : m.label) || mId;
        items.push({
          id: mId,
          code: m.code || "",
          name: displayName,
          category: m.category || "重要地標",
          layer: m.layer || m.category || "default",
          svgPath: null,
          pin: { x: Number(m.x) || 400, y: Number(m.y) || 260 },
          summary: m.summary || m.label || "",
          detail: m.detail || "",
          examTip: m.examTip || ""
        });
      });
    }

    if (items.length === 0) {
      return base.defaultRegions.map((r) => ({ ...r, layer: r.category }));
    }
    return items;
  }

  /**
   * 取得可用圖層清單
   * @param {Array<Object>} items
   * @returns {Array<{id: string, label: string}>}
   */
  _getLayers(items) {
    if (Array.isArray(this.data.layers) && this.data.layers.length > 0) {
      return [{ id: "all", label: "全部圖層" }, ...this.data.layers];
    }
    const categories = Array.from(new Set(items.map((it) => it.layer).filter(Boolean)));
    if (categories.length <= 1) {
      return [{ id: "all", label: "全部重點" }];
    }
    return [
      { id: "all", label: "全部圖層" },
      ...categories.map((cat) => ({ id: cat, label: cat }))
    ];
  }

  render() {
    if (!this.container) return;
    this.container.innerHTML = "";

    const base = BASE_MAP_PATHS[this.scope];
    const items = this._getItems();
    const layers = this._getLayers(items);
    const viewBox = this.data.viewBox || base.viewBox;

    const root = createHtmlEl("div", "geo-explorer");
    this._rootEl = root;

    // 標題與圖層工具列
    const toolbar = createHtmlEl("div", "geo-toolbar");
    const titleBox = createHtmlEl("div", "geo-toolbar-title");
    const heading = createHtmlEl("h4", "geo-title", this.data.title || "互動地理探索地圖");
    titleBox.appendChild(heading);
    if (this.data.caption) {
      titleBox.appendChild(createHtmlEl("p", "geo-caption", this.data.caption));
    }
    toolbar.appendChild(titleBox);

    const btnGroup = createHtmlEl("div", "geo-layer-group");
    const hasCustomGeo =
      (Array.isArray(this.data.regions) && this.data.regions.length > 0) ||
      (Array.isArray(this.data.markers) && this.data.markers.length > 0);
    const showScopeSwitch =
      this.options.allowScopeSwitch !== undefined ? this.options.allowScopeSwitch : !hasCustomGeo;

    if (showScopeSwitch && !this.targetMode) {
      const scopes = [
        { id: "taiwan", label: "台灣" },
        { id: "east_asia", label: "東亞" },
        { id: "world", label: "世界" }
      ];
      for (const sc of scopes) {
        const sBtn = createHtmlEl("button", "geo-layer-btn", sc.label);
        sBtn.type = "button";
        sBtn.dataset.active = String(this.scope === sc.id);
        sBtn.addEventListener("click", () => {
          this.scope = sc.id;
          this.data = { ...this.data, mapScope: sc.id, regions: [], markers: [] };
          this.selectedId = null;
          this.activeLayer = "all";
          this.render();
        });
        btnGroup.appendChild(sBtn);
      }
    }
    if (!showScopeSwitch || layers.length > 1) {
      for (const layer of layers) {
        const lBtn = createHtmlEl("button", "geo-layer-btn", layer.label);
        lBtn.type = "button";
        lBtn.dataset.layerId = layer.id;
        lBtn.dataset.active = String(this.activeLayer === layer.id);
        lBtn.addEventListener("click", () => {
          this.activeLayer = layer.id;
          this.render();
        });
        btnGroup.appendChild(lBtn);
      }
    }
    toolbar.appendChild(btnGroup);
    root.appendChild(toolbar);

    // 主舞台：地圖 + 資訊面板
    const stage = createHtmlEl("div", "geo-map-stage");
    const svg = createSvgEl("svg", {
      class: "geo-map-svg",
      viewBox,
      role: "img",
      "aria-label": this.data.title || "地理互動地圖"
    });

    // 經緯網格線
    const gridGroup = createSvgEl("g", { class: "geo-graticule-group" });
    for (const line of base.graticule) {
      gridGroup.appendChild(
        createSvgEl("line", {
          class: "geo-graticule-line",
          x1: line.x1,
          y1: line.y1,
          x2: line.x2,
          y2: line.y2
        })
      );
      const labelEl = createSvgEl("text", {
        class: "geo-graticule-label",
        x: Math.min(line.x1 + 12, 700),
        y: Math.max(line.y1 - 6, 18)
      });
      labelEl.textContent = line.label;
      gridGroup.appendChild(labelEl);
    }
    svg.appendChild(gridGroup);

    // 基底陸地輪廓
    const landGroup = createSvgEl("g", { class: "geo-land-group" });
    for (const land of base.landmasses) {
      const path = createSvgEl("path", {
        class: "geo-base-land",
        d: land.d,
        "aria-label": land.label
      });
      landGroup.appendChild(path);
    }
    svg.appendChild(landGroup);

    // 指北針圖示（純 SVG）
    const compassGroup = createSvgEl("g", {
      class: "geo-compass",
      transform: "translate(745, 52)"
    });
    compassGroup.appendChild(createSvgEl("circle", { cx: 0, cy: 0, r: 20, class: "geo-compass-ring" }));
    compassGroup.appendChild(createSvgEl("polygon", { points: "0,-15 5,2 0,-2 -5,2", class: "geo-compass-north" }));
    compassGroup.appendChild(createSvgEl("polygon", { points: "0,15 5,-2 0,2 -5,-2", class: "geo-compass-south" }));
    const nText = createSvgEl("text", { x: 0, y: -23, "text-anchor": "middle", class: "geo-compass-text" });
    nText.textContent = "N";
    compassGroup.appendChild(nText);
    svg.appendChild(compassGroup);

    // 季風 / 洋流箭頭（若有）
    if (Array.isArray(this.data.arrows) && this.data.arrows.length > 0) {
      const defs = createSvgEl("defs");
      const marker = createSvgEl("marker", {
        id: "geo-arrow-head",
        markerWidth: 8,
        markerHeight: 8,
        refX: 6,
        refY: 4,
        orient: "auto"
      });
      marker.appendChild(createSvgEl("path", { d: "M 0 1 L 7 4 L 0 7 Z", class: "geo-arrow-head-path" }));
      defs.appendChild(marker);
      svg.appendChild(defs);

      const arrowGroup = createSvgEl("g", { class: "geo-arrows-group" });
      for (const arr of this.data.arrows) {
        if (!Array.isArray(arr.from) || !Array.isArray(arr.to)) continue;
        if (this.activeLayer !== "all" && arr.layer && arr.layer !== this.activeLayer) continue;
        const line = createSvgEl("line", {
          class: "geo-flow-arrow",
          x1: arr.from[0],
          y1: arr.from[1],
          x2: arr.to[0],
          y2: arr.to[1],
          "marker-end": "url(#geo-arrow-head)"
        });
        arrowGroup.appendChild(line);
        if (arr.label) {
          const midX = (Number(arr.from[0]) + Number(arr.to[0])) / 2;
          const midY = (Number(arr.from[1]) + Number(arr.to[1])) / 2 - 8;
          const t = createSvgEl("text", { class: "geo-arrow-label", x: midX, y: midY, "text-anchor": "middle" });
          t.textContent = arr.label;
          arrowGroup.appendChild(t);
        }
      }
      svg.appendChild(arrowGroup);
    }

    // 互動區域與標記點
    const filteredItems = items.filter(
      (it) => this.activeLayer === "all" || it.layer === this.activeLayer
    );

    const interactiveGroup = createSvgEl("g", { class: "geo-interactive-group" });
    for (const item of filteredItems) {
      if (item.svgPath) {
        const regPath = createSvgEl("path", {
          class: "geo-region-path",
          d: item.svgPath,
          tabindex: "0",
          role: "button",
          "aria-label": item.name,
          "data-item-id": item.id
        });
        regPath.addEventListener("click", () => this._handleItemSelect(item));
        regPath.addEventListener("keydown", (e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            this._handleItemSelect(item);
          }
        });
        interactiveGroup.appendChild(regPath);
      }

      if (item.pin) {
        const pinGroup = createSvgEl("g", {
          class: "geo-map-pin",
          transform: `translate(${item.pin.x}, ${item.pin.y})`,
          tabindex: "0",
          role: "button",
          "aria-label": item.name,
          "data-item-id": item.id
        });
        pinGroup.appendChild(createSvgEl("circle", { cx: 0, cy: 0, r: 14, class: "geo-pin-halo" }));
        pinGroup.appendChild(createSvgEl("circle", { cx: 0, cy: 0, r: 7, class: "geo-pin-dot" }));
        const label = createSvgEl("text", { x: 12, y: 5, class: "geo-pin-label" });
        label.textContent = this.targetMode ? "點擊定位" : item.name;
        if (this.targetMode && item.code) {
          label.textContent = item.code;
        }
        pinGroup.appendChild(label);
        pinGroup.addEventListener("click", () => this._handleItemSelect(item));
        pinGroup.addEventListener("keydown", (e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            this._handleItemSelect(item);
          }
        });
        interactiveGroup.appendChild(pinGroup);
      }
    }
    svg.appendChild(interactiveGroup);
    stage.appendChild(svg);

    // 右側資訊面板（非定位答題模式時提供完整重點解說）
    if (!this.targetMode) {
      const panel = createHtmlEl("aside", "geo-info-panel");
      const activeItem = filteredItems.find((it) => it.id === this.selectedId) || filteredItems[0] || null;
      if (activeItem) {
        this.selectedId = activeItem.id;
        panel.appendChild(createHtmlEl("span", "geo-info-tag", activeItem.category));
        panel.appendChild(createHtmlEl("h5", "geo-info-title", activeItem.name));
        if (activeItem.summary) {
          panel.appendChild(createHtmlEl("p", "geo-info-summary", activeItem.summary));
        }
        if (activeItem.detail) {
          panel.appendChild(createHtmlEl("p", "geo-info-detail", activeItem.detail));
        }
        if (activeItem.examTip) {
          const tipBox = createHtmlEl("div", "geo-exam-tip");
          tipBox.appendChild(createHtmlEl("strong", "geo-exam-tip-label", "會考判讀要點："));
          tipBox.appendChild(createHtmlEl("span", "", activeItem.examTip));
          panel.appendChild(tipBox);
        }
      } else {
        panel.appendChild(createHtmlEl("p", "geo-info-summary", "點選左側地圖地標即可檢視地理特徵與會考考點。"));
      }
      stage.appendChild(panel);
    }

    root.appendChild(stage);
    this.container.appendChild(root);
    this._syncSelectionVisuals();
  }

  /**
   * 處理標記或區域點擊事件
   * @param {Object} item
   */
  _handleItemSelect(item) {
    this.selectedId = item.id;
    if (this.targetMode && typeof this.onTargetSelect === "function") {
      this._syncSelectionVisuals();
      this.onTargetSelect(item.id, item);
      return;
    }
    this.render();
  }

  /**
   * 同步 SVG 元素之 data-selected 與 data-state 屬性
   */
  _syncSelectionVisuals() {
    if (!this._rootEl) return;
    const nodes = this._rootEl.querySelectorAll("[data-item-id]");
    nodes.forEach((node) => {
      const id = node.getAttribute("data-item-id");
      node.setAttribute("data-selected", String(id === this.selectedId));
      const judge = this.itemStates.get(id);
      if (judge) {
        node.setAttribute("data-state", judge);
      } else {
        node.removeAttribute("data-state");
      }
    });
  }

  destroy() {
    if (this.container) {
      this.container.innerHTML = "";
    }
    this._rootEl = null;
    this.onTargetSelect = null;
  }
}

/* ==========================================================================
 * 2. ClimateChartWidget：動態氣候圖判讀器（雨量柱＋氣溫折線＋雙站對比）
 * ========================================================================== */
export class ClimateChartWidget {
  /**
   * @param {HTMLElement} container
   * @param {Object} [options]
   */
  constructor(container, options = {}) {
    this.container = container;
    this.options = options;
    this.data = options.data || {};
    this.stations = this._normalizeStations(this.data);
    this.activeStationIndex = 0;
    this.compareMode = false;
    this.displayMode = "both"; // "both" | "temp" | "rain"
    this.activeMonthIndex = 6; // 預設高亮 7 月
    this._svgEls = [];
  }

  /**
   * 正規化單測站與多測站資料格式
   * @param {Object} data
   * @returns {Array<Object>}
   */
  _normalizeStations(data) {
    const rawList = Array.isArray(data.stations) && data.stations.length > 0 ? data.stations : [data];
    return rawList.map((st, idx) => {
      const tempC = Array.isArray(st.tempC)
        ? st.tempC
        : Array.isArray(st.monthly_temp_c)
          ? st.monthly_temp_c
          : [16, 17, 19, 22, 25, 27, 29, 28, 26, 23, 20, 17];
      const rainMm = Array.isArray(st.rainMm)
        ? st.rainMm
        : Array.isArray(st.precip_mm)
          ? st.precip_mm
          : [80, 90, 110, 140, 210, 290, 260, 280, 220, 120, 90, 75];
      return {
        stationName: st.stationName || st.station_name || `測站 ${idx + 1}`,
        hemisphere: st.hemisphere || "N",
        climateType: st.climateType || st.climate_type || "氣候觀測站",
        tempC: tempC.slice(0, 12).map(Number),
        rainMm: rainMm.slice(0, 12).map(Number),
        features: Array.isArray(st.features) ? st.features : []
      };
    });
  }

  /**
   * 計算測站統計特徵
   * @param {Object} st
   */
  _computeStats(st) {
    const temps = st.tempC;
    const rains = st.rainMm;
    const avgTemp = temps.reduce((a, b) => a + b, 0) / temps.length;
    const maxTemp = Math.max(...temps);
    const minTemp = Math.min(...temps);
    const totalRain = rains.reduce((a, b) => a + b, 0);
    const maxTempMonth = temps.indexOf(maxTemp) + 1;
    const minTempMonth = temps.indexOf(minTemp) + 1;
    return {
      avgTemp: avgTemp.toFixed(1),
      maxTemp: maxTemp.toFixed(1),
      minTemp: minTemp.toFixed(1),
      tempRange: (maxTemp - minTemp).toFixed(1),
      totalRain: Math.round(totalRain),
      maxTempMonth,
      minTempMonth
    };
  }

  render() {
    if (!this.container) return;
    this.container.innerHTML = "";
    this._svgEls = [];

    const root = createHtmlEl("div", "climate-widget");

    // 控制列
    const controls = createHtmlEl("div", "climate-controls");
    const headerInfo = createHtmlEl("div", "climate-header-info");
    headerInfo.appendChild(createHtmlEl("h4", "climate-title", this.data.title || "動態氣候圖判讀器"));
    if (this.data.caption) {
      headerInfo.appendChild(createHtmlEl("p", "climate-caption", this.data.caption));
    }
    controls.appendChild(headerInfo);

    const btnRow = createHtmlEl("div", "climate-btn-row");
    // 測站切換按鈕
    if (this.stations.length > 1) {
      this.stations.forEach((st, idx) => {
        const sBtn = createHtmlEl("button", "geo-layer-btn", st.stationName);
        sBtn.type = "button";
        sBtn.dataset.active = String(!this.compareMode && this.activeStationIndex === idx);
        sBtn.addEventListener("click", () => {
          this.compareMode = false;
          this.activeStationIndex = idx;
          this.render();
        });
        btnRow.appendChild(sBtn);
      });

      const cmpBtn = createHtmlEl("button", "geo-layer-btn", "雙站並排對比");
      cmpBtn.type = "button";
      cmpBtn.dataset.active = String(this.compareMode);
      cmpBtn.addEventListener("click", () => {
        this.compareMode = !this.compareMode;
        this.render();
      });
      btnRow.appendChild(cmpBtn);
    }

    // 圖層模式按鈕
    const displayModes = [
      { id: "both", label: "綜合圖表" },
      { id: "temp", label: "僅氣溫折線" },
      { id: "rain", label: "僅雨量柱狀" }
    ];
    for (const dm of displayModes) {
      const mBtn = createHtmlEl("button", "geo-layer-btn", dm.label);
      mBtn.type = "button";
      mBtn.dataset.active = String(this.displayMode === dm.id);
      mBtn.addEventListener("click", () => {
        this.displayMode = dm.id;
        this.render();
      });
      btnRow.appendChild(mBtn);
    }
    controls.appendChild(btnRow);
    root.appendChild(controls);

    // 圖表區（單站或雙站）
    const stationsToShow = this.compareMode
      ? this.stations.slice(0, 2)
      : [this.stations[this.activeStationIndex]];

    const maxRainScale = Math.max(
      300,
      ...stationsToShow.flatMap((s) => s.rainMm).map((v) => Math.ceil(v / 100) * 100)
    );

    const chartsGrid = createHtmlEl("div", this.compareMode ? "climate-grid is-compare" : "climate-grid");
    for (const st of stationsToShow) {
      chartsGrid.appendChild(this._buildStationPanel(st, maxRainScale));
    }
    root.appendChild(chartsGrid);

    this.container.appendChild(root);
  }

  /**
   * 建構單一測站 SVG 氣候圖與讀表
   * @param {Object} st
   * @param {number} maxRainScale
   * @returns {HTMLElement}
   */
  _buildStationPanel(st, maxRainScale) {
    const panel = createHtmlEl("div", "climate-station-panel");
    const stats = this._computeStats(st);

    const meta = createHtmlEl("div", "climate-station-meta");
    meta.appendChild(createHtmlEl("strong", "climate-station-name", `${st.stationName}（${st.climateType}）`));
    meta.appendChild(
      createHtmlEl(
        "span",
        "climate-station-brief",
        `年均溫 ${stats.avgTemp}°C ／ 年溫差 ${stats.tempRange}°C ／ 年雨量 ${stats.totalRain} mm`
      )
    );
    panel.appendChild(meta);

    // SVG 圖表設定
    const W = 620;
    const H = 330;
    const padL = 56;
    const padR = 62;
    const padT = 28;
    const padB = 46;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;
    const minTempScale = -10;
    const maxTempScale = 40;

    const svg = createSvgEl("svg", {
      class: "climate-svg",
      viewBox: `0 0 ${W} ${H}`,
      role: "img",
      "aria-label": `${st.stationName} 氣候圖`,
      "data-display-mode": this.displayMode
    });

    const tempToY = (t) => padT + ((maxTempScale - t) / (maxTempScale - minTempScale)) * plotH;
    const rainToY = (r) => padT + ((maxRainScale - r) / maxRainScale) * plotH;

    // 背景網格與雙 Y 軸刻度
    const gridGroup = createSvgEl("g", { class: "climate-grid-group" });
    for (let t = minTempScale; t <= maxTempScale; t += 10) {
      const y = tempToY(t);
      gridGroup.appendChild(
        createSvgEl("line", {
          class: t === 0 ? "climate-zero-line" : "climate-grid-line",
          x1: padL,
          y1: y,
          x2: W - padR,
          y2: y
        })
      );
      const tLbl = createSvgEl("text", { x: padL - 8, y: y + 5, "text-anchor": "end", class: "climate-axis-label" });
      tLbl.textContent = `${t}°C`;
      gridGroup.appendChild(tLbl);
    }

    const rainSteps = 5;
    for (let i = 0; i <= rainSteps; i += 1) {
      const rVal = Math.round((maxRainScale / rainSteps) * i);
      const y = rainToY(rVal);
      const rLbl = createSvgEl("text", { x: W - padR + 8, y: y + 5, "text-anchor": "start", class: "climate-axis-label" });
      rLbl.textContent = `${rVal}mm`;
      gridGroup.appendChild(rLbl);
    }
    svg.appendChild(gridGroup);

    // 12 個月雨量長條柱
    const colW = plotW / 12;
    const barW = colW * 0.56;
    const barGroup = createSvgEl("g", { class: "climate-bars-group" });

    if (this.displayMode !== "temp") {
      st.rainMm.forEach((rain, idx) => {
        const cx = padL + colW * (idx + 0.5);
        const y = rainToY(rain);
        const h = Math.max(2, padT + plotH - y);
        const rect = createSvgEl("rect", {
          class: "climate-bar",
          x: cx - barW / 2,
          y,
          width: barW,
          height: h,
          rx: 3,
          "data-month": idx,
          "data-active": String(idx === this.activeMonthIndex)
        });
        barGroup.appendChild(rect);
      });
    }
    svg.appendChild(barGroup);

    // 氣溫折線與點
    if (this.displayMode !== "rain") {
      const points = st.tempC.map((t, idx) => ({
        x: padL + colW * (idx + 0.5),
        y: tempToY(t),
        t,
        idx
      }));
      const pathD = points.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(" ");
      svg.appendChild(createSvgEl("path", { class: "climate-line", d: pathD }));

      const ptsGroup = createSvgEl("g", { class: "climate-points-group" });
      for (const pt of points) {
        const circle = createSvgEl("circle", {
          class: "climate-point",
          cx: pt.x,
          cy: pt.y,
          r: pt.idx === this.activeMonthIndex ? 6.5 : 4.5,
          "data-month": pt.idx,
          "data-active": String(pt.idx === this.activeMonthIndex)
        });
        ptsGroup.appendChild(circle);
      }
      svg.appendChild(ptsGroup);
    }

    // X 軸月份標籤與透明點擊感應區
    const hitGroup = createSvgEl("g", { class: "climate-hit-group" });
    for (let idx = 0; idx < 12; idx += 1) {
      const cx = padL + colW * (idx + 0.5);
      const mText = createSvgEl("text", {
        x: cx,
        y: H - 16,
        "text-anchor": "middle",
        class: "climate-month-label",
        "data-active": String(idx === this.activeMonthIndex)
      });
      mText.textContent = `${idx + 1}月`;
      hitGroup.appendChild(mText);

      const hitRect = createSvgEl("rect", {
        class: "climate-hit-area",
        x: padL + colW * idx,
        y: padT,
        width: colW,
        height: plotH,
        tabindex: "0",
        role: "button",
        "aria-label": `${st.stationName} ${idx + 1}月 氣溫 ${st.tempC[idx]}度 降水量 ${st.rainMm[idx]}毫米`
      });
      hitRect.addEventListener("click", () => {
        this.activeMonthIndex = idx;
        this.render();
      });
      hitRect.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          this.activeMonthIndex = idx;
          this.render();
        }
      });
      hitGroup.appendChild(hitRect);
    }
    svg.appendChild(hitGroup);
    panel.appendChild(svg);

    // 當月讀表與氣候特徵斑馬紋表
    const mIdx = this.activeMonthIndex;
    const readout = createHtmlEl("div", "climate-readout");
    readout.appendChild(
      createHtmlEl(
        "p",
        "climate-readout-active",
        `選取月份：${mIdx + 1} 月 ｜ 平均氣溫 ${st.tempC[mIdx]} °C ｜ 月降水量 ${st.rainMm[mIdx]} mm`
      )
    );

    const table = createHtmlEl("table", "zebra-table climate-summary-table");
    const thead = createHtmlEl("thead");
    const headRow = createHtmlEl("tr");
    ["判讀指標", "數值 / 特徵", "會考氣候推論線索"].forEach((h) => {
      headRow.appendChild(createHtmlEl("th", "", h));
    });
    thead.appendChild(headRow);
    table.appendChild(thead);

    const tbody = createHtmlEl("tbody");
    const rowsData = [
      ["最暖月 / 最冷月", `${stats.maxTempMonth}月 (${stats.maxTemp}°C) / ${stats.minTempMonth}月 (${stats.minTemp}°C)`, Number(stats.maxTempMonth) >= 6 && Number(stats.maxTempMonth) <= 8 ? "7月高溫，位於北半球" : "1月高溫，位於南半球"],
      ["年溫差與年雨量", `${stats.tempRange}°C / ${stats.totalRain} mm`, Number(stats.minTemp) >= 18 ? "最冷月均溫高於18°C，屬熱帶氣候" : "最冷月均溫低於18°C，具溫帶或副熱帶季節變化"]
    ];
    if (st.features.length > 0) {
      rowsData.push(["氣候特徵摘要", st.features.join("；"), st.climateType]);
    }
    for (const r of rowsData) {
      const tr = createHtmlEl("tr");
      r.forEach((cell) => tr.appendChild(createHtmlEl("td", "", cell)));
      tbody.appendChild(tr);
    }
    table.appendChild(tbody);
    readout.appendChild(table);
    panel.appendChild(readout);

    return panel;
  }

  destroy() {
    if (this.container) {
      this.container.innerHTML = "";
    }
    this._svgEls = [];
  }
}

/* ==========================================================================
 * 3. GeoDiagramWidget：地形剖面 / 時區換算 / 人口金字塔互動判讀器
 * ========================================================================== */
export class GeoDiagramWidget {
  /**
   * @param {HTMLElement} container
   * @param {Object} [options]
   */
  constructor(container, options = {}) {
    this.container = container;
    this.options = options;
    this.data = options.data || {};
    this.subType = this._normalizeType(options.subType || this.data.type || "terrain_profile");
    this.activePointIdx = 0;
    this.baseHour = 12;
    this.baseCityIdx = 0;
    this.targetCityIdx = 1;
    this.activeProfileIdx = 0;
  }

  /**
   * @param {string} raw
   * @returns {"terrain_profile"|"timezone"|"population_pyramid"}
   */
  _normalizeType(raw) {
    const s = String(raw || "").toLowerCase();
    if (s.includes("time")) return "timezone";
    if (s.includes("pop") || s.includes("pyramid")) return "population_pyramid";
    return "terrain_profile";
  }

  render() {
    if (!this.container) return;
    this.container.innerHTML = "";

    const root = createHtmlEl("div", "geo-diagram");
    const allowTypeSwitch =
      this.options.allowTypeSwitch !== undefined ? this.options.allowTypeSwitch : !this.options.lockTab;

    if (allowTypeSwitch) {
      const tabs = createHtmlEl("div", "diagram-tabs");
      const types = [
        { id: "terrain_profile", label: "地形剖面與等高線" },
        { id: "timezone", label: "經度與時區換算器" },
        { id: "population_pyramid", label: "人口金字塔判讀器" }
      ];
      for (const tp of types) {
        const btn = createHtmlEl("button", "geo-layer-btn", tp.label);
        btn.type = "button";
        btn.dataset.active = String(this.subType === tp.id);
        btn.addEventListener("click", () => {
          this.subType = tp.id;
          this.render();
        });
        tabs.appendChild(btn);
      }
      root.appendChild(tabs);
    }

    if (this.subType === "terrain_profile") {
      root.appendChild(this._renderTerrainProfile());
    } else if (this.subType === "timezone") {
      root.appendChild(this._renderTimezone());
    } else {
      root.appendChild(this._renderPopulationPyramid());
    }

    this.container.appendChild(root);
  }

  _renderTerrainProfile() {
    const wrap = createHtmlEl("div", "diagram-section");
    wrap.appendChild(createHtmlEl("h4", "diagram-title", this.data.title || "台灣東西向地形剖面互動判讀"));
    if (this.data.directionLabel) {
      wrap.appendChild(createHtmlEl("p", "diagram-caption", `剖面方向：${this.data.directionLabel}`));
    }

    const points = Array.isArray(this.data.profilePoints) && this.data.profilePoints.length > 0
      ? this.data.profilePoints
      : [
          { xPct: 8, elevationM: 15, label: "西部沿海平原", landformType: "平原", description: "地勢低平（海拔低於100公尺），河川堆積顯著，人口與農業密集。" },
          { xPct: 26, elevationM: 350, label: "西部丘陵與台地", landformType: "台地/丘陵", description: "海拔約100至1000公尺，適合茶園、果樹與梯田耕作。" },
          { xPct: 54, elevationM: 3952, label: "中央高峻山脈", landformType: "山地", description: "等高線密集代表坡度陡峭，為東西部河川主要分水嶺。" },
          { xPct: 76, elevationM: 180, label: "花東縱谷", landformType: "谷地", description: "兩側高山夾峙之狹長沖積谷地，板塊交界地帶。" },
          { xPct: 90, elevationM: 820, label: "海岸山脈與斷崖", landformType: "山地/斷層海岸", description: "坡度極陡直落太平洋，形成典型斷層海岸。" }
        ];

    const W = 640;
    const H = 260;
    const padL = 54;
    const padR = 28;
    const padT = 26;
    const padB = 40;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;
    const maxElev = Math.max(1000, ...points.map((p) => Number(p.elevationM) || 0));

    const svg = createSvgEl("svg", {
      class: "diagram-svg",
      viewBox: `0 0 ${W} ${H}`,
      role: "img",
      "aria-label": "地形剖面互動圖"
    });

    const toX = (pct) => padL + (pct / 100) * plotW;
    const toY = (elev) => padT + ((maxElev - elev) / maxElev) * plotH;

    // 高度水平參考線
    [0, 1000, 2000, 3000, 4000].filter((v) => v <= maxElev + 200).forEach((elev) => {
      const y = toY(elev);
      svg.appendChild(createSvgEl("line", { class: "climate-grid-line", x1: padL, y1: y, x2: W - padR, y2: y }));
      const txt = createSvgEl("text", { x: padL - 6, y: y + 4, "text-anchor": "end", class: "climate-axis-label" });
      txt.textContent = `${elev}m`;
      svg.appendChild(txt);
    });

    // 地形剖面填色多邊形
    const polyPts = [
      `${toX(points[0].xPct)},${padT + plotH}`,
      ...points.map((p) => `${toX(p.xPct)},${toY(p.elevationM)}`),
      `${toX(points[points.length - 1].xPct)},${padT + plotH}`
    ].join(" ");
    svg.appendChild(createSvgEl("polygon", { class: "terrain-area", points: polyPts }));

    const lineD = points
      .map((p, idx) => `${idx === 0 ? "M" : "L"} ${toX(p.xPct).toFixed(1)} ${toY(p.elevationM).toFixed(1)}`)
      .join(" ");
    svg.appendChild(createSvgEl("path", { class: "terrain-ridge-line", d: lineD }));

    points.forEach((p, idx) => {
      const cx = toX(p.xPct);
      const cy = toY(p.elevationM);
      const pt = createSvgEl("circle", {
        class: "terrain-node",
        cx,
        cy,
        r: idx === this.activePointIdx ? 8 : 5.5,
        tabindex: "0",
        role: "button",
        "aria-label": `${p.label} 海拔 ${p.elevationM} 公尺`,
        "data-active": String(idx === this.activePointIdx)
      });
      pt.addEventListener("click", () => {
        this.activePointIdx = idx;
        this.render();
      });
      svg.appendChild(pt);

      const lbl = createSvgEl("text", { x: cx, y: H - 14, "text-anchor": "middle", class: "climate-axis-label" });
      lbl.textContent = p.label.slice(0, 6);
      svg.appendChild(lbl);
    });

    wrap.appendChild(svg);

    const active = points[this.activePointIdx] || points[0];
    const info = createHtmlEl("div", "diagram-info-box");
    info.appendChild(createHtmlEl("span", "geo-info-tag", active.landformType));
    info.appendChild(createHtmlEl("h5", "geo-info-title", `${active.label}（約 ${active.elevationM} 公尺）`));
    info.appendChild(createHtmlEl("p", "geo-info-summary", active.description));
    wrap.appendChild(info);

    return wrap;
  }

  _renderTimezone() {
    const wrap = createHtmlEl("div", "diagram-section");
    wrap.appendChild(createHtmlEl("h4", "diagram-title", this.data.title || "全球經度與時區互動換算器"));

    const cities = Array.isArray(this.data.cities) && this.data.cities.length >= 2
      ? this.data.cities
      : [
          { id: "taipei", name: "台北", utcOffset: 8, lng: 120, note: "東八區（東經120度為標準經線）" },
          { id: "london", name: "倫敦", utcOffset: 0, lng: 0, note: "零時區（本初經線通過格林威治）" },
          { id: "tokyo", name: "東京", utcOffset: 9, lng: 135, note: "東九區（較台灣快1小時）" },
          { id: "newyork", name: "紐約", utcOffset: -5, lng: -75, note: "西五區（與台北相差13小時）" },
          { id: "paris", name: "巴黎", utcOffset: 1, lng: 15, note: "東一區（中西歐標準時間）" },
          { id: "sydney", name: "雪梨", utcOffset: 10, lng: 150, note: "東十區（較台灣快2小時）" }
        ];

    const baseCity = cities[this.baseCityIdx % cities.length];
    const targetCity = cities[this.targetCityIdx % cities.length];

    // 控制選單與時間滑桿
    const ctrl = createHtmlEl("div", "timezone-controls");
    const selectRow = createHtmlEl("div", "timezone-select-row");

    const createCitySelect = (labelText, currentIdx, onChange) => {
      const box = createHtmlEl("label", "timezone-field");
      box.appendChild(createHtmlEl("span", "", labelText));
      const sel = createHtmlEl("select", "timezone-select");
      cities.forEach((c, idx) => {
        const opt = createHtmlEl("option", "", `${c.name} (UTC${c.utcOffset >= 0 ? "+" : ""}${c.utcOffset})`);
        opt.value = String(idx);
        if (idx === currentIdx) opt.selected = true;
        sel.appendChild(opt);
      });
      sel.addEventListener("change", (e) => onChange(Number(e.target.value)));
      box.appendChild(sel);
      return box;
    };

    selectRow.appendChild(
      createCitySelect("出發地（基準）：", this.baseCityIdx, (idx) => {
        this.baseCityIdx = idx;
        this.render();
      })
    );
    selectRow.appendChild(
      createCitySelect("目的地（換算）：", this.targetCityIdx, (idx) => {
        this.targetCityIdx = idx;
        this.render();
      })
    );
    ctrl.appendChild(selectRow);

    const sliderBox = createHtmlEl("label", "timezone-slider-box");
    sliderBox.appendChild(createHtmlEl("span", "", `設定 ${baseCity.name} 當地時刻：${String(this.baseHour).padStart(2, "0")}:00`));
    const slider = createHtmlEl("input", "timezone-range");
    slider.type = "range";
    slider.min = "0";
    slider.max = "23";
    slider.value = String(this.baseHour);
    slider.addEventListener("input", (e) => {
      this.baseHour = Number(e.target.value);
      this.render();
    });
    sliderBox.appendChild(slider);
    ctrl.appendChild(sliderBox);
    wrap.appendChild(ctrl);

    // SVG 25 個時區帶（UTC-12 至 UTC+12）
    const W = 650;
    const H = 120;
    const svg = createSvgEl("svg", {
      class: "diagram-svg",
      viewBox: `0 0 ${W} ${H}`,
      role: "img",
      "aria-label": "世界時區帶示意圖"
    });
    const bandW = (W - 20) / 25;
    for (let utc = -12; utc <= 12; utc += 1) {
      const idx = utc + 12;
      const x = 10 + idx * bandW;
      const isBase = utc === baseCity.utcOffset;
      const isTarget = utc === targetCity.utcOffset;
      const strip = createSvgEl("rect", {
        class: "timezone-strip",
        x,
        y: 16,
        width: bandW - 2,
        height: 68,
        rx: 3,
        "data-selected": String(isBase || isTarget),
        "data-role": isBase ? "base" : isTarget ? "target" : "normal"
      });
      svg.appendChild(strip);
      if (utc % 3 === 0 || isBase || isTarget) {
        const lbl = createSvgEl("text", { x: x + bandW / 2, y: 102, "text-anchor": "middle", class: "climate-axis-label" });
        lbl.textContent = utc >= 0 ? `+${utc}` : `${utc}`;
        svg.appendChild(lbl);
      }
    }
    wrap.appendChild(svg);

    // 推導結果計算
    const diff = targetCity.utcOffset - baseCity.utcOffset;
    const rawHour = this.baseHour + diff;
    let dayShift = "同一天";
    let targetHour = rawHour;
    if (rawHour >= 24) {
      targetHour = rawHour - 24;
      dayShift = "隔天（+1日）";
    } else if (rawHour < 0) {
      targetHour = rawHour + 24;
      dayShift = "前一天（-1日）";
    }

    const table = createHtmlEl("table", "zebra-table");
    const thead = createHtmlEl("thead");
    const hr = createHtmlEl("tr");
    ["項目", "出發地", "目的地", "會考計算推論"].forEach((t) => hr.appendChild(createHtmlEl("th", "", t)));
    thead.appendChild(hr);
    table.appendChild(thead);

    const tbody = createHtmlEl("tbody");
    const r1 = createHtmlEl("tr");
    [
      "城市與時區",
      `${baseCity.name} (UTC${baseCity.utcOffset >= 0 ? "+" : ""}${baseCity.utcOffset})`,
      `${targetCity.name} (UTC${targetCity.utcOffset >= 0 ? "+" : ""}${targetCity.utcOffset})`,
      `時差 ${diff >= 0 ? "+" : ""}${diff} 小時（每15度經度差1小時，東加西減）`
    ].forEach((c) => r1.appendChild(createHtmlEl("td", "", c)));
    tbody.appendChild(r1);

    const r2 = createHtmlEl("tr");
    [
      "換算時刻",
      `${String(this.baseHour).padStart(2, "0")}:00`,
      `${dayShift} ${String(targetHour).padStart(2, "0")}:00`,
      diff > 0 ? "目的地較偏東，時間加計" : diff < 0 ? "目的地較偏西，時間減計" : "同處相同時區"
    ].forEach((c) => r2.appendChild(createHtmlEl("td", "", c)));
    tbody.appendChild(r2);
    table.appendChild(tbody);
    wrap.appendChild(table);

    return wrap;
  }

  _renderPopulationPyramid() {
    const wrap = createHtmlEl("div", "diagram-section");
    wrap.appendChild(createHtmlEl("h4", "diagram-title", this.data.title || "人口金字塔型態與人口結構判讀"));

    const profiles = Array.isArray(this.data.profiles) && this.data.profiles.length > 0
      ? this.data.profiles
      : [
          {
            id: "expanding",
            region: "低度開發地區示意",
            year: "典型模型",
            stageLabel: "金字塔型（高出生率、高死亡率）",
            ageGroups: [
              { label: "0-14歲（幼年）", malePct: 21, femalePct: 20 },
              { label: "15-64歲（青壯年）", malePct: 27, femalePct: 27 },
              { label: "65歲以上（老年）", malePct: 2.5, femalePct: 2.5 }
            ],
            note: "底部寬闊、頂端尖細，幼年人口比例極高，扶養負擔集中於教育與基礎醫療。"
          },
          {
            id: "stationary",
            region: "台灣人口紅利期示意",
            year: "2010年脈絡",
            stageLabel: "彈頭／靜止型（少子化初期）",
            ageGroups: [
              { label: "0-14歲（幼年）", malePct: 8.2, femalePct: 7.5 },
              { label: "15-64歲（青壯年）", malePct: 37.0, femalePct: 36.6 },
              { label: "65歲以上（老年）", malePct: 5.2, femalePct: 5.5 }
            ],
            note: "青壯年勞動力比例高（人口紅利期），經濟產值與扶養能力相對充沛。"
          },
          {
            id: "contracting",
            region: "台灣超高齡社會趨勢",
            year: "2025年脈絡",
            stageLabel: "縮減／壺型（低出生率、高壽命）",
            ageGroups: [
              { label: "0-14歲（幼年）", malePct: 6.1, femalePct: 5.7 },
              { label: "15-64歲（青壯年）", malePct: 34.4, femalePct: 34.0 },
              { label: "65歲以上（老年）", malePct: 9.2, femalePct: 10.6 }
            ],
            note: "底部內縮、頂部寬大，老化指數突破 100%（高齡人數多於幼年），長期照護與勞動力短缺為核心課題。"
          }
        ];

    if (profiles.length > 1) {
      const row = createHtmlEl("div", "geo-layer-group");
      profiles.forEach((pf, idx) => {
        const b = createHtmlEl("button", "geo-layer-btn", pf.region);
        b.type = "button";
        b.dataset.active = String(idx === this.activeProfileIdx);
        b.addEventListener("click", () => {
          this.activeProfileIdx = idx;
          this.render();
        });
        row.appendChild(b);
      });
      wrap.appendChild(row);
    }

    const pf = profiles[this.activeProfileIdx % profiles.length];
    const groups = pf.ageGroups || [];
    const maxPct = Math.max(25, ...groups.flatMap((g) => [Number(g.malePct) || 0, Number(g.femalePct) || 0]));

    const W = 620;
    const rowH = 44;
    const H = Math.max(190, groups.length * rowH + 64);
    const centerX = W / 2;
    const halfMaxW = 190;

    const svg = createSvgEl("svg", {
      class: "diagram-svg",
      viewBox: `0 0 ${W} ${H}`,
      role: "img",
      "aria-label": `${pf.region} 人口金字塔`
    });

    // 標題與男女軸線
    const mTitle = createSvgEl("text", { x: centerX - 60, y: 20, "text-anchor": "end", class: "climate-axis-label" });
    mTitle.textContent = "男性比例 (%)";
    svg.appendChild(mTitle);
    const fTitle = createSvgEl("text", { x: centerX + 60, y: 20, "text-anchor": "start", class: "climate-axis-label" });
    fTitle.textContent = "女性比例 (%)";
    svg.appendChild(fTitle);

    svg.appendChild(createSvgEl("line", { class: "climate-grid-line", x1: centerX, y1: 28, x2: centerX, y2: H - 20 }));

    // 由上而下繪製（將高齡置於上方，幼年置於下方）
    const ordered = [...groups].reverse();
    ordered.forEach((g, idx) => {
      const y = 38 + idx * rowH;
      const mW = (Number(g.malePct) / maxPct) * halfMaxW;
      const fW = (Number(g.femalePct) / maxPct) * halfMaxW;

      svg.appendChild(
        createSvgEl("rect", {
          class: "pyramid-bar-male",
          x: centerX - 42 - mW,
          y,
          width: Math.max(2, mW),
          height: 26,
          rx: 3
        })
      );
      svg.appendChild(
        createSvgEl("rect", {
          class: "pyramid-bar-female",
          x: centerX + 42,
          y,
          width: Math.max(2, fW),
          height: 26,
          rx: 3
        })
      );

      const ageTxt = createSvgEl("text", { x: centerX, y: y + 17, "text-anchor": "middle", class: "climate-axis-label" });
      ageTxt.textContent = g.label.replace(/（.*）/, "");
      svg.appendChild(ageTxt);

      const mLbl = createSvgEl("text", { x: centerX - 48 - mW, y: y + 17, "text-anchor": "end", class: "climate-axis-label" });
      mLbl.textContent = `${g.malePct}%`;
      svg.appendChild(mLbl);

      const fLbl = createSvgEl("text", { x: centerX + 48 + fW, y: y + 17, "text-anchor": "start", class: "climate-axis-label" });
      fLbl.textContent = `${g.femalePct}%`;
      svg.appendChild(fLbl);
    });

    wrap.appendChild(svg);

    // 計算扶養比與老化指數（若為三段結構）
    const young = groups[0] ? Number(groups[0].malePct) + Number(groups[0].femalePct) : 0;
    const work = groups[1] ? Number(groups[1].malePct) + Number(groups[1].femalePct) : 0;
    const old = groups[2] ? Number(groups[2].malePct) + Number(groups[2].femalePct) : 0;
    const depRatio = work > 0 ? (((young + old) / work) * 100).toFixed(1) : "—";
    const agingIdx = young > 0 ? ((old / young) * 100).toFixed(1) : "—";

    const info = createHtmlEl("div", "diagram-info-box");
    info.appendChild(createHtmlEl("span", "geo-info-tag", pf.stageLabel));
    info.appendChild(createHtmlEl("h5", "geo-info-title", `${pf.region}（${pf.year}）`));
    info.appendChild(createHtmlEl("p", "geo-info-summary", pf.note));
    if (groups.length >= 3) {
      info.appendChild(
        createHtmlEl(
          "p",
          "geo-info-detail",
          `指標計算：幼年 ${young.toFixed(1)}% ／ 青壯年 ${work.toFixed(1)}% ／ 老年 ${old.toFixed(1)}% ｜ 扶養比約 ${depRatio}% ｜ 老化指數約 ${agingIdx}%`
        )
      );
    }
    wrap.appendChild(info);

    return wrap;
  }

  destroy() {
    if (this.container) {
      this.container.innerHTML = "";
    }
  }
}
