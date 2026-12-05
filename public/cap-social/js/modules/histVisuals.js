/**
 * 歷史互動視覺化引擎
 * 匯出：HistTimelineWidget, CausalGraphWidget, SourceCardViewer
 * 規範：純靜態 ES6 模組、零 Inline CSS、純 SVG 與語意化 DOM、繁體中文（台灣）
 */

const SVG_NS = "http://www.w3.org/2000/svg";

function createSvgEl(tag, attrs = {}) {
  const el = document.createElementNS(SVG_NS, tag);
  for (const [key, val] of Object.entries(attrs)) {
    if (val !== undefined && val !== null) {
      el.setAttribute(key, String(val));
    }
  }
  return el;
}

function createHtmlEl(tag, className = "", text = "") {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (text !== "") el.textContent = text;
  return el;
}

const DOMAIN_META = {
  taiwan: { id: "taiwan", label: "台灣史", order: 0 },
  east_asia: { id: "east_asia", label: "中國與東亞史", order: 1 },
  world: { id: "world", label: "世界史", order: 2 }
};

const DEFAULT_SYNC_EVENTS = [
  {
    id: "sync-1492-columbus",
    year: 1492,
    yearLabel: "1492年",
    domain: "world",
    category: "大航海與交流",
    title: "哥倫布橫渡大西洋抵達美洲",
    summary: "開啟歐洲海外探險與哥倫布大交換，促成跨大西洋貿易與世界體系連結。",
    causedBy: ["鄂圖曼土耳其控制傳統歐亞商道", "航海技術與地圓說傳播"],
    leadsTo: ["美洲白銀大量流入歐亞", "歐洲重商主義與殖民擴張"],
    syncGroup: "age-of-discovery"
  },
  {
    id: "sync-1624-voc",
    year: 1624,
    yearLabel: "1624年",
    domain: "taiwan",
    category: "貿易與殖民",
    title: "荷蘭聯合東印度公司入據大員",
    summary: "荷蘭在台南安平興建熱蘭遮城，將台灣納入東亞轉口貿易與甘蔗鹿皮外銷網絡。",
    causedBy: ["明朝要求荷軍撤離澎湖", "歐洲競逐東亞香料與絲瓷貿易"],
    leadsTo: ["引進漢人開墾", "實施贌社制度與王田制"],
    syncGroup: "1620s-maritime"
  },
  {
    id: "sync-1644-qing",
    year: 1644,
    yearLabel: "1644年",
    domain: "east_asia",
    category: "政權更迭",
    title: "明亡清入關",
    summary: "李自成攻陷北京後清軍入關，東南沿海鄭氏勢力持續抗清，間接促成1661年鄭成功攻台。",
    causedBy: ["明末財政危機與民變", "滿洲八旗崛起"],
    leadsTo: ["清帝國推行遷界令與海禁", "鄭成功轉進台灣建立政權"],
    syncGroup: "1620s-maritime"
  },
  {
    id: "sync-1842-nanjing",
    year: 1842,
    yearLabel: "1842年",
    domain: "east_asia",
    category: "條約與外交",
    title: "鴉片戰爭後簽訂《南京條約》（含1843附約）",
    summary: "清帝國戰敗開放五口通商並協定關稅，1843年附約確立領事裁判權與片面最惠國待遇。",
    causedBy: ["英國工業革命後尋求商品市場", "林則徐虎門銷煙引發衝突"],
    leadsTo: ["清朝傳統朝貢體制動搖", "後續英法聯軍與台灣開港"],
    syncGroup: "1840s-1860s-opening"
  },
  {
    id: "sync-1860-tw-ports",
    year: 1860,
    yearLabel: "1860年",
    domain: "taiwan",
    category: "經濟與貿易",
    title: "《北京條約》後台灣開港通商",
    summary: "淡水、雞籠、安平、打狗相繼開港，茶葉、樟腦與蔗糖成為台灣三大出口商品，經濟重心北移。",
    causedBy: ["英法聯軍戰敗簽訂天津與北京條約"],
    leadsTo: ["洋行林立與外貿順差", "基督長老教會醫療教育傳入"],
    syncGroup: "1840s-1860s-opening"
  },
  {
    id: "sync-1868-meiji",
    year: 1868,
    yearLabel: "1868年",
    domain: "east_asia",
    category: "政治改革",
    title: "日本明治維新",
    summary: "日本廢藩置縣並推動殖產興業與富國強兵，迅速轉型為東亞近代工業與軍事強權。",
    causedBy: ["黑船來航迫使開港", "倒幕運動推翻德川幕府"],
    leadsTo: ["1874年牡丹社事件", "1894年甲午戰爭與東亞秩序重組"],
    syncGroup: "1860s-modernization"
  },
  {
    id: "sync-1895-shimonoseki",
    year: 1895,
    yearLabel: "1895年",
    domain: "taiwan",
    category: "條約與外交",
    title: "《馬關條約》簽訂與台灣進入日治時期",
    summary: "清廷甲午戰敗割讓台灣與澎湖予日本，台灣民主國抗日失敗後展開五十年殖民統治與基礎建設。",
    causedBy: ["甲午戰爭清軍海陸皆敗", "日本明治維新後對外擴張"],
    leadsTo: ["總督府專賣制度與嘉南大圳建設", "1920年代台灣議會設置請願運動"],
    syncGroup: "1895-imperialism"
  },
  {
    id: "sync-1914-ww1",
    year: 1914,
    yearLabel: "1914年",
    domain: "world",
    category: "戰爭與國際秩序",
    title: "第一次世界大戰爆發",
    summary: "塞拉耶佛事件引爆三國同盟與三國協約大戰，戰後威爾遜提出民族自決原則影響全球殖民地思潮。",
    causedBy: ["帝國主義殖民競逐", "歐洲軍事同盟對立與巴爾幹火藥庫"],
    leadsTo: ["國際聯盟成立", "民族自決思潮刺激台灣非武裝抗日與五四運動"],
    syncGroup: "1914-1930s-crisis"
  },
  {
    id: "sync-1945-ww2-end",
    year: 1945,
    yearLabel: "1945年",
    domain: "world",
    category: "戰爭與國際秩序",
    title: "第二次世界大戰結束與聯合國成立",
    summary: "軸心國戰敗投降，聯合國取代國聯成立，美蘇兩大陣營隨即進入冷戰對峙。",
    causedBy: ["1930年代極權侵略擴張", "同盟國聯合作戰"],
    leadsTo: ["冷戰兩極格局與亞非殖民地獨立潮", "中華民國政府接收台灣"],
    syncGroup: "1945-cold-war"
  },
  {
    id: "sync-1987-martial-law",
    year: 1987,
    yearLabel: "1987年",
    domain: "taiwan",
    category: "政治與民主化",
    title: "台灣解除戒嚴令",
    summary: "開放黨禁、報禁與兩岸探親，台灣逐步邁向國會全面改選與總統直接民選的民主體制。",
    causedBy: ["美麗島事件等民主運動累積", "經濟起飛帶動中產階級公民意識"],
    leadsTo: ["動員戡亂時期終止與修憲", "台灣多元社會與政黨政治常態化"],
    syncGroup: "1980s-democratization"
  }
];

/* ==========================================================================
 * 1. HistTimelineWidget：三軌同步對照互動時間軸
 * ========================================================================== */
export class HistTimelineWidget {
  /**
   * @param {HTMLElement} container
   * @param {Object} [options]
   */
  constructor(container, options = {}) {
    this.container = container;
    this.options = options;
    this.data = options.data || {};
    this.events = this._normalizeEvents(this.data);
    this.enabledDomains = new Set(["taiwan", "east_asia", "world"]);
    this.activeEra = "all";
    this.activeCategory = "all";
    this.selectedEventId = this.events[0] ? this.events[0].id : null;
  }

  /**
   * 正規化時間軸事件（相容 track 與 domain 欄位）
   * @param {Object} data
   * @returns {Array<Object>}
   */
  _normalizeEvents(data) {
    const raw = Array.isArray(data.events) && data.events.length > 0
      ? data.events
      : Array.isArray(data) && data.length > 0
        ? data
        : DEFAULT_SYNC_EVENTS;

    return raw
      .map((ev, idx) => {
        const domainRaw = String(ev.domain || ev.track || "taiwan").toLowerCase();
        let domain = "taiwan";
        if (domainRaw.includes("east") || domainRaw.includes("china")) domain = "east_asia";
        else if (domainRaw.includes("world")) domain = "world";
        return {
          id: ev.id || `hist-ev-${idx}`,
          year: Number.isFinite(Number(ev.year)) ? Number(ev.year) : idx * 10,
          yearLabel: ev.yearLabel || ev.year_label || `${ev.year || ""}年`,
          domain,
          category: ev.category || "歷史變遷",
          title: ev.title || "歷史事件",
          summary: ev.summary || "",
          causedBy: Array.isArray(ev.causedBy) ? ev.causedBy : [],
          leadsTo: Array.isArray(ev.leadsTo) ? ev.leadsTo : [],
          syncGroup: ev.syncGroup || ""
        };
      })
      .sort((a, b) => a.year - b.year);
  }

  /**
   * 依時期與類別篩選事件
   * @returns {Array<Object>}
   */
  _getFilteredEvents() {
    return this.events.filter((ev) => {
      if (!this.enabledDomains.has(ev.domain)) return false;
      if (this.activeCategory !== "all" && ev.category !== this.activeCategory) return false;
      if (this.activeEra === "ancient" && ev.year > 1599) return false;
      if (this.activeEra === "early_modern" && (ev.year < 1600 || ev.year > 1899)) return false;
      if (this.activeEra === "modern" && ev.year < 1900) return false;
      return true;
    });
  }

  /**
   * 判斷兩事件是否屬於同步對照關聯（同 syncGroup 或年代相差 20 年內）
   * @param {Object} baseEv
   * @param {Object} candidateEv
   * @returns {boolean}
   */
  _isRelatedEvent(baseEv, candidateEv) {
    if (!baseEv || !candidateEv || baseEv.id === candidateEv.id) return false;
    if (baseEv.syncGroup && candidateEv.syncGroup && baseEv.syncGroup === candidateEv.syncGroup) {
      return true;
    }
    return baseEv.domain !== candidateEv.domain && Math.abs(baseEv.year - candidateEv.year) <= 20;
  }

  render() {
    if (!this.container) return;
    this.container.innerHTML = "";

    const root = createHtmlEl("div", "hist-timeline");

    // 篩選工具列
    const filters = createHtmlEl("div", "timeline-filters");
    const header = createHtmlEl("div", "timeline-header");
    header.appendChild(createHtmlEl("h4", "timeline-title", this.data.title || "歷史多軌同步對照時間軸"));
    if (this.data.eraLabel || this.data.caption) {
      header.appendChild(createHtmlEl("p", "timeline-caption", this.data.caption || this.data.eraLabel));
    }
    filters.appendChild(header);

    const filterRows = createHtmlEl("div", "timeline-filter-rows");

    // 區域軌道開關
    const domainGroup = createHtmlEl("div", "timeline-filter-group");
    domainGroup.appendChild(createHtmlEl("span", "timeline-filter-label", "史域軌道："));
    for (const dom of Object.values(DOMAIN_META)) {
      const hasAny = this.events.some((e) => e.domain === dom.id);
      if (!hasAny && !this.options.showAllTracks) continue;
      const btn = createHtmlEl("button", "geo-layer-btn", dom.label);
      btn.type = "button";
      btn.dataset.active = String(this.enabledDomains.has(dom.id));
      btn.addEventListener("click", () => {
        if (this.enabledDomains.has(dom.id) && this.enabledDomains.size > 1) {
          this.enabledDomains.delete(dom.id);
        } else {
          this.enabledDomains.add(dom.id);
        }
        this.render();
      });
      domainGroup.appendChild(btn);
    }
    filterRows.appendChild(domainGroup);

    // 時期區間篩選（當時間跨度大於 120 年時顯示）
    const years = this.events.map((e) => e.year);
    const span = years.length > 1 ? Math.max(...years) - Math.min(...years) : 0;
    if (span >= 120 || this.options.showEraFilters) {
      const eraGroup = createHtmlEl("div", "timeline-filter-group");
      eraGroup.appendChild(createHtmlEl("span", "timeline-filter-label", "時期快篩："));
      const eras = [
        { id: "all", label: "全部時期" },
        { id: "ancient", label: "1600年前" },
        { id: "early_modern", label: "1600–1899年" },
        { id: "modern", label: "1900年迄今" }
      ];
      for (const er of eras) {
        const btn = createHtmlEl("button", "geo-layer-btn", er.label);
        btn.type = "button";
        btn.dataset.active = String(this.activeEra === er.id);
        btn.addEventListener("click", () => {
          this.activeEra = er.id;
          this.render();
        });
        eraGroup.appendChild(btn);
      }
      filterRows.appendChild(eraGroup);
    }

    filters.appendChild(filterRows);
    root.appendChild(filters);

    const visibleEvents = this._getFilteredEvents();
    const activeEvent = visibleEvents.find((e) => e.id === this.selectedEventId) || visibleEvents[0] || null;
    if (activeEvent) this.selectedEventId = activeEvent.id;

    // 軌道渲染區
    const tracksContainer = createHtmlEl("div", "timeline-tracks");
    const activeDomains = Object.values(DOMAIN_META).filter((dom) => {
      if (!this.enabledDomains.has(dom.id)) return false;
      return visibleEvents.some((e) => e.domain === dom.id);
    });

    if (activeDomains.length === 0) {
      tracksContainer.appendChild(createHtmlEl("p", "timeline-empty", "目前篩選條件下無符合之歷史事件，請切換時期或史域軌道。"));
    } else {
      for (const dom of activeDomains) {
        const track = createHtmlEl("section", "timeline-track");
        track.dataset.domain = dom.id;
        track.appendChild(createHtmlEl("h5", "timeline-track-heading", dom.label));

        const nodeList = createHtmlEl("div", "timeline-node-list");
        const domEvents = visibleEvents.filter((e) => e.domain === dom.id);
        for (const ev of domEvents) {
          const isAct = activeEvent && ev.id === activeEvent.id;
          const isRel = activeEvent ? this._isRelatedEvent(activeEvent, ev) : false;

          const nodeBtn = createHtmlEl("button", "timeline-node");
          nodeBtn.type = "button";
          nodeBtn.dataset.active = String(Boolean(isAct));
          nodeBtn.dataset.related = String(Boolean(isRel));
          nodeBtn.appendChild(createHtmlEl("span", "timeline-node-year", ev.yearLabel));
          nodeBtn.appendChild(createHtmlEl("span", "timeline-node-title", ev.title));
          nodeBtn.appendChild(createHtmlEl("span", "timeline-node-tag", ev.category));
          nodeBtn.addEventListener("click", () => {
            this.selectedEventId = ev.id;
            this.render();
          });
          nodeList.appendChild(nodeBtn);
        }
        track.appendChild(nodeList);
        tracksContainer.appendChild(track);
      }
    }
    root.appendChild(tracksContainer);

    // 詳細脈絡與同步對照卡
    if (activeEvent) {
      const detailCard = createHtmlEl("div", "timeline-detail-card");
      const metaRow = createHtmlEl("div", "timeline-detail-meta");
      metaRow.appendChild(createHtmlEl("span", "timeline-domain-badge", DOMAIN_META[activeEvent.domain].label));
      metaRow.appendChild(createHtmlEl("span", "timeline-year-badge", activeEvent.yearLabel));
      metaRow.appendChild(createHtmlEl("span", "timeline-cat-badge", activeEvent.category));
      detailCard.appendChild(metaRow);

      detailCard.appendChild(createHtmlEl("h5", "timeline-detail-title", activeEvent.title));
      detailCard.appendChild(createHtmlEl("p", "timeline-detail-summary", activeEvent.summary));

      if (activeEvent.causedBy.length > 0 || activeEvent.leadsTo.length > 0) {
        const causalRow = createHtmlEl("div", "timeline-causal-grid");
        if (activeEvent.causedBy.length > 0) {
          const causeBox = createHtmlEl("div", "timeline-causal-col");
          causeBox.appendChild(createHtmlEl("strong", "", "事件前因 / 背景："));
          const ul = createHtmlEl("ul", "timeline-causal-list");
          activeEvent.causedBy.forEach((c) => ul.appendChild(createHtmlEl("li", "", c)));
          causeBox.appendChild(ul);
          causalRow.appendChild(causeBox);
        }
        if (activeEvent.leadsTo.length > 0) {
          const effectBox = createHtmlEl("div", "timeline-causal-col");
          effectBox.appendChild(createHtmlEl("strong", "", "後續影響 / 轉折："));
          const ul = createHtmlEl("ul", "timeline-causal-list");
          activeEvent.leadsTo.forEach((l) => ul.appendChild(createHtmlEl("li", "", l)));
          effectBox.appendChild(ul);
          causalRow.appendChild(effectBox);
        }
        detailCard.appendChild(causalRow);
      }

      const relatedPeers = visibleEvents.filter((e) => this._isRelatedEvent(activeEvent, e));
      if (relatedPeers.length > 0) {
        const syncBox = createHtmlEl("div", "timeline-sync-box");
        syncBox.appendChild(createHtmlEl("strong", "", "同時期跨區同步對照："));
        const peerList = createHtmlEl("div", "timeline-peer-chips");
        for (const peer of relatedPeers) {
          const pBtn = createHtmlEl(
            "button",
            "geo-layer-btn",
            `[${DOMAIN_META[peer.domain].label}] ${peer.yearLabel} ${peer.title}`
          );
          pBtn.type = "button";
          pBtn.addEventListener("click", () => {
            this.selectedEventId = peer.id;
            this.render();
          });
          peerList.appendChild(pBtn);
        }
        syncBox.appendChild(peerList);
        detailCard.appendChild(syncBox);
      }

      root.appendChild(detailCard);
    }

    this.container.appendChild(root);
  }

  destroy() {
    if (this.container) {
      this.container.innerHTML = "";
    }
  }
}

/* ==========================================================================
 * 2. CausalGraphWidget：歷史事件因果脈絡互動展開圖
 * ========================================================================== */
export class CausalGraphWidget {
  /**
   * @param {HTMLElement} container
   * @param {Object} [options]
   */
  constructor(container, options = {}) {
    this.container = container;
    this.options = options;
    this.data = options.data || {};
    this.nodes = Array.isArray(this.data.nodes) && this.data.nodes.length > 0
      ? this.data.nodes
      : [
          { id: "n1", role: "cause", title: "遠因背景", detail: "政經結構或對外貿易失衡累積矛盾。" },
          { id: "n2", role: "event", title: "關鍵轉折", detail: "衝突爆發或簽署關鍵條約改變秩序。" },
          { id: "n3", role: "effect", title: "深遠影響", detail: "促使社會結構轉型與後續改革運動。" }
        ];
    this.edges = Array.isArray(this.data.edges) && this.data.edges.length > 0
      ? this.data.edges
      : [
          { from: "n1", to: "n2", label: "衝突升高" },
          { from: "n2", to: "n3", label: "秩序重組" }
        ];
    this.revealedIds = new Set(this.nodes.map((n) => n.id));
    this.stepMode = false;
    this.selectedNodeId = this.nodes[0] ? this.nodes[0].id : null;
  }

  _roleLabel(role) {
    const map = {
      cause: "前因背景",
      event: "關鍵事件",
      turning_point: "歷史轉折",
      effect: "直接與長遠影響"
    };
    return map[role] || "核心節點";
  }

  _roleColumn(role) {
    if (role === "cause") return 0;
    if (role === "effect") return 2;
    return 1;
  }

  render() {
    if (!this.container) return;
    this.container.innerHTML = "";

    const root = createHtmlEl("div", "causal-graph");

    // 頂部控制列
    const toolbar = createHtmlEl("div", "geo-toolbar");
    const titleBox = createHtmlEl("div", "geo-toolbar-title");
    titleBox.appendChild(createHtmlEl("h4", "geo-title", this.data.title || "歷史事件因果脈絡圖"));
    if (this.data.caption) {
      titleBox.appendChild(createHtmlEl("p", "geo-caption", this.data.caption));
    }
    toolbar.appendChild(titleBox);

    const ctrlGroup = createHtmlEl("div", "geo-layer-group");
    const stepBtn = createHtmlEl("button", "geo-layer-btn", this.stepMode ? "顯示全圖" : "逐步推演因果");
    stepBtn.type = "button";
    stepBtn.dataset.active = String(this.stepMode);
    stepBtn.addEventListener("click", () => {
      this.stepMode = !this.stepMode;
      if (this.stepMode) {
        const firstCause = this.nodes.find((n) => n.role === "cause") || this.nodes[0];
        this.revealedIds = new Set(firstCause ? [firstCause.id] : []);
        this.selectedNodeId = firstCause ? firstCause.id : null;
      } else {
        this.revealedIds = new Set(this.nodes.map((n) => n.id));
      }
      this.render();
    });
    ctrlGroup.appendChild(stepBtn);

    if (this.stepMode && this.revealedIds.size < this.nodes.length) {
      const nextBtn = createHtmlEl("button", "geo-layer-btn", "展開下一步因果");
      nextBtn.type = "button";
      nextBtn.addEventListener("click", () => {
        const nextNode = this.nodes.find((n) => !this.revealedIds.has(n.id));
        if (nextNode) {
          this.revealedIds.add(nextNode.id);
          this.selectedNodeId = nextNode.id;
        }
        this.render();
      });
      ctrlGroup.appendChild(nextBtn);
    }
    toolbar.appendChild(ctrlGroup);
    root.appendChild(toolbar);

    // 計算三欄節點座標（純 SVG 繪製）
    const cols = [[], [], []];
    this.nodes.forEach((n) => {
      cols[this._roleColumn(n.role)].push(n);
    });
    const maxPerCol = Math.max(1, ...cols.map((c) => c.length));
    const W = 760;
    const H = Math.max(240, maxPerCol * 95 + 50);
    const colXs = [130, 380, 630];
    const nodeW = 190;
    const nodeH = 62;
    const posMap = new Map();

    cols.forEach((colNodes, colIdx) => {
      const stepY = H / (colNodes.length + 1);
      colNodes.forEach((node, idx) => {
        posMap.set(node.id, {
          x: colXs[colIdx],
          y: stepY * (idx + 1)
        });
      });
    });

    const svg = createSvgEl("svg", {
      class: "causal-svg",
      viewBox: `0 0 ${W} ${H}`,
      role: "img",
      "aria-label": this.data.title || "因果脈絡圖"
    });

    const defs = createSvgEl("defs");
    const marker = createSvgEl("marker", {
      id: "causal-arrow-head",
      markerWidth: 9,
      markerHeight: 9,
      refX: 7,
      refY: 4.5,
      orient: "auto"
    });
    marker.appendChild(createSvgEl("path", { d: "M 0 1 L 8 4.5 L 0 8 Z", class: "causal-arrow-head-path" }));
    defs.appendChild(marker);
    svg.appendChild(defs);

    // 有向連線
    for (const edge of this.edges) {
      if (!this.revealedIds.has(edge.from) || !this.revealedIds.has(edge.to)) continue;
      const p1 = posMap.get(edge.from);
      const p2 = posMap.get(edge.to);
      if (!p1 || !p2) continue;

      const x1 = p1.x + (p2.x > p1.x ? nodeW / 2 : 0);
      const y1 = p1.y;
      const x2 = p2.x - (p2.x > p1.x ? nodeW / 2 + 4 : 0);
      const y2 = p2.y;
      const cx = (x1 + x2) / 2;

      const d = `M ${x1} ${y1} C ${cx} ${y1}, ${cx} ${y2}, ${x2} ${y2}`;
      svg.appendChild(createSvgEl("path", {
        class: "causal-edge",
        d,
        "marker-end": "url(#causal-arrow-head)"
      }));

      if (edge.label) {
        const lbl = createSvgEl("text", {
          class: "causal-edge-label",
          x: cx,
          y: (y1 + y2) / 2 - 8,
          "text-anchor": "middle"
        });
        lbl.textContent = edge.label;
        svg.appendChild(lbl);
      }
    }

    // 節點方塊
    for (const node of this.nodes) {
      if (!this.revealedIds.has(node.id)) continue;
      const pos = posMap.get(node.id);
      if (!pos) continue;

      const g = createSvgEl("g", {
        class: "causal-node",
        transform: `translate(${pos.x - nodeW / 2}, ${pos.y - nodeH / 2})`,
        tabindex: "0",
        role: "button",
        "aria-label": `${this._roleLabel(node.role)}：${node.title}`,
        "data-role": node.role || "event",
        "data-selected": String(node.id === this.selectedNodeId)
      });

      g.appendChild(createSvgEl("rect", { class: "causal-node-rect", x: 0, y: 0, width: nodeW, height: nodeH, rx: 8 }));
      const roleTxt = createSvgEl("text", { class: "causal-node-role", x: 12, y: 20 });
      roleTxt.textContent = this._roleLabel(node.role);
      g.appendChild(roleTxt);

      const titleTxt = createSvgEl("text", { class: "causal-node-title", x: 12, y: 44 });
      titleTxt.textContent = node.title.length > 12 ? `${node.title.slice(0, 12)}...` : node.title;
      g.appendChild(titleTxt);

      g.addEventListener("click", () => {
        this.selectedNodeId = node.id;
        this.render();
      });
      g.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          this.selectedNodeId = node.id;
          this.render();
        }
      });
      svg.appendChild(g);
    }

    root.appendChild(svg);

    // 選取節點詳情說明卡
    const activeNode = this.nodes.find((n) => n.id === this.selectedNodeId) || this.nodes[0];
    if (activeNode) {
      const detailBox = createHtmlEl("div", "diagram-info-box");
      detailBox.appendChild(createHtmlEl("span", "geo-info-tag", this._roleLabel(activeNode.role)));
      detailBox.appendChild(createHtmlEl("h5", "geo-info-title", activeNode.title));
      detailBox.appendChild(createHtmlEl("p", "geo-info-summary", activeNode.detail || ""));
      root.appendChild(detailBox);
    }

    this.container.appendChild(root);
  }

  destroy() {
    if (this.container) {
      this.container.innerHTML = "";
    }
  }
}

/* ==========================================================================
 * 3. SourceCardViewer：史料放大判讀卡（關鍵詞高亮＋白話語譯＋放大檢視）
 * ========================================================================== */
export class SourceCardViewer {
  /**
   * @param {HTMLElement} container
   * @param {Object} [options]
   */
  constructor(container, options = {}) {
    this.container = container;
    this.options = options;
    this.data = options.data || {};
    this.sources = this._normalizeSources(this.data);
    this.activeIdx = 0;
    this.highlightKeywords = true;
    this.showTranslation = false;
    this.isZoomed = false;
    this.selectedKeyword = null;
  }

  _normalizeSources(data) {
    if (Array.isArray(data.sources) && data.sources.length > 0) {
      return data.sources;
    }
    if (data.excerpt || data.quote) {
      return [
        {
          id: data.id || "src-1",
          title: data.title || "史料閱讀判讀",
          era: data.era || data.sourceCredit || "",
          excerpt: data.excerpt || data.quote || "",
          keywords: Array.isArray(data.keywords) ? data.keywords : [],
          translation: data.translation || "",
          examInsight: data.examInsight || ""
        }
      ];
    }
    return [
      {
        id: "src-default",
        title: "歷史文獻判讀示範",
        era: "近代史料",
        excerpt: "「凡自外洋運來貨物，照值百抽五徵稅；其有涉訟事件，由各口領事官會同地方官查辦。」",
        keywords: [
          { term: "值百抽五", explanation: "協定關稅原則，喪失關稅自主權，不利本國民族工業保護。" },
          { term: "領事官", explanation: "反映領事裁判權（治外法權）侵害司法主權。" }
        ],
        translation: "外國進口商品僅能課徵百分之五的固定關稅；外國人在通商口岸發生訴訟案件，由該國領事官參與審理。",
        examInsight: "會考常見考點：從條約文字推論不平等條約對中國主權與經濟的影響。"
      }
    ];
  }

  /**
   * 安全地將原文與關鍵字詞組合成包含 <button class="source-keyword"> 的段落
   * @param {string} excerpt
   * @param {Array<{term: string, explanation: string}>} keywords
   * @returns {HTMLElement}
   */
  _buildHighlightedExcerpt(excerpt, keywords) {
    const p = createHtmlEl("p", "source-excerpt");
    if (!this.highlightKeywords || !Array.isArray(keywords) || keywords.length === 0) {
      p.textContent = excerpt;
      return p;
    }

    const terms = keywords.filter((k) => k && k.term).sort((a, b) => b.term.length - a.term.length);
    if (terms.length === 0) {
      p.textContent = excerpt;
      return p;
    }

    // 逐字掃描切分關鍵詞，避免使用不安全之 innerHTML 替換
    let cursor = 0;
    while (cursor < excerpt.length) {
      let matched = null;
      for (const kw of terms) {
        if (excerpt.startsWith(kw.term, cursor)) {
          matched = kw;
          break;
        }
      }
      if (matched) {
        const kwBtn = createHtmlEl("button", "source-keyword", matched.term);
        kwBtn.type = "button";
        kwBtn.dataset.highlighted = "true";
        kwBtn.dataset.selected = String(this.selectedKeyword && this.selectedKeyword.term === matched.term);
        kwBtn.addEventListener("click", () => {
          this.selectedKeyword = matched;
          this.render();
        });
        p.appendChild(kwBtn);
        cursor += matched.term.length;
      } else {
        const nextIdx = terms.reduce((best, kw) => {
          const found = excerpt.indexOf(kw.term, cursor + 1);
          return found !== -1 && found < best ? found : best;
        }, excerpt.length);
        p.appendChild(document.createTextNode(excerpt.slice(cursor, nextIdx)));
        cursor = nextIdx;
      }
    }
    return p;
  }

  render() {
    if (!this.container) return;
    this.container.innerHTML = "";

    const src = this.sources[this.activeIdx % this.sources.length];
    const card = createHtmlEl("div", "source-card");
    card.dataset.zoomed = String(this.isZoomed);

    // 標題與控制列
    const header = createHtmlEl("div", "geo-toolbar");
    const titleBox = createHtmlEl("div", "geo-toolbar-title");
    titleBox.appendChild(createHtmlEl("h4", "geo-title", src.title));
    if (src.era) {
      titleBox.appendChild(createHtmlEl("span", "geo-info-tag", src.era));
    }
    header.appendChild(titleBox);

    const btnRow = createHtmlEl("div", "geo-layer-group");
    if (this.sources.length > 1) {
      this.sources.forEach((item, idx) => {
        const sBtn = createHtmlEl("button", "geo-layer-btn", `史料 ${idx + 1}`);
        sBtn.type = "button";
        sBtn.dataset.active = String(idx === this.activeIdx);
        sBtn.addEventListener("click", () => {
          this.activeIdx = idx;
          this.selectedKeyword = null;
          this.render();
        });
        btnRow.appendChild(sBtn);
      });
    }

    if (Array.isArray(src.keywords) && src.keywords.length > 0) {
      const kwToggle = createHtmlEl("button", "geo-layer-btn", "關鍵線索標註");
      kwToggle.type = "button";
      kwToggle.dataset.active = String(this.highlightKeywords);
      kwToggle.addEventListener("click", () => {
        this.highlightKeywords = !this.highlightKeywords;
        this.render();
      });
      btnRow.appendChild(kwToggle);
    }

    if (src.translation) {
      const trToggle = createHtmlEl("button", "geo-layer-btn", this.showTranslation ? "收合白話語譯" : "顯示白話語譯");
      trToggle.type = "button";
      trToggle.dataset.active = String(this.showTranslation);
      trToggle.addEventListener("click", () => {
        this.showTranslation = !this.showTranslation;
        this.render();
      });
      btnRow.appendChild(trToggle);
    }

    const zoomBtn = createHtmlEl("button", "geo-layer-btn", this.isZoomed ? "還原大小" : "放大判讀");
    zoomBtn.type = "button";
    zoomBtn.dataset.active = String(this.isZoomed);
    zoomBtn.addEventListener("click", () => {
      this.isZoomed = !this.isZoomed;
      this.render();
    });
    btnRow.appendChild(zoomBtn);

    header.appendChild(btnRow);
    card.appendChild(header);

    // 史料原文框
    const body = createHtmlEl("blockquote", "source-body");
    body.appendChild(this._buildHighlightedExcerpt(src.excerpt || "", src.keywords || []));
    card.appendChild(body);

    // 點選關鍵字詞解釋
    if (this.highlightKeywords && Array.isArray(src.keywords) && src.keywords.length > 0) {
      const activeKw = this.selectedKeyword || src.keywords[0];
      const kwBox = createHtmlEl("div", "source-keyword-box");
      kwBox.appendChild(createHtmlEl("strong", "", `關鍵詞線索「${activeKw.term}」：`));
      kwBox.appendChild(createHtmlEl("span", "", activeKw.explanation));
      card.appendChild(kwBox);
    }

    // 白話語譯抽屜
    if (this.showTranslation && src.translation) {
      const trBox = createHtmlEl("div", "source-translation");
      trBox.appendChild(createHtmlEl("strong", "", "白話語譯與脈絡："));
      trBox.appendChild(createHtmlEl("p", "", src.translation));
      card.appendChild(trBox);
    }

    // 會考命題洞察
    if (src.examInsight) {
      const insight = createHtmlEl("div", "geo-exam-tip");
      insight.appendChild(createHtmlEl("strong", "geo-exam-tip-label", "史料判讀焦點："));
      insight.appendChild(createHtmlEl("span", "", src.examInsight));
      card.appendChild(insight);
    }

    this.container.appendChild(card);
  }

  destroy() {
    if (this.container) {
      this.container.innerHTML = "";
    }
  }
}
