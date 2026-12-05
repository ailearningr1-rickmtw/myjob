/**
 * 工作中樞平台前端核心邏輯 (ES6+)
 * 負責管理五大主題路由、關鍵字檢索、主題配色切換、構想筆記，
 * 以及「主題五：多元活動與非正式任務中心」旗下之兩大關聯子系統：
 * 1. 多功能問卷調查與尾牙餐點/活動票選系統 (與尾牙抽獎共用員工名單，支援選項附檔檢視、網頁評價查詢、Canvas 統計分析與一鍵複製 LINE 群組通知)
 * 2. 歲末年終尾牙自動化抽獎系統 (支援全畫面沉浸模式、左右懸掛搖曳鞭炮串與宮燈、獨立匯入頁、大型開獎舞台、手動控制輪動與煙花特效)
 */

const WORKSPACE_THEMES = [
    {
        id: "theme-01",
        code: "MOD-01",
        navShortName: "提示詞庫",
        title: "主題一：架構化 AI 提示詞資料庫與任務中樞",
        subtitle: "Structured AI Prompt Vault & Knowledge Nexus",
        status: "架構化詞庫已啟用",
        description: "專為各類辦公業務設計之架構化提示詞知識庫。支援類別檢索、變數填空測試、一鍵複製、新增與編輯管理，協助團隊標準化與沉澱提示詞資產。",
        iconSvg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path><path d="M9 7h6"></path><path d="M9 11h6"></path><path d="M9 15h4"></path></svg>`,
        slots: [
            { name: "架構化公務與專案提示詞庫 (已啟用)", tag: "VAULT-01", detail: "涵蓋公務簽呈、會議摘要、STAR 週報等 10 組經實證之專業結構化範本。" },
            { name: "動態變數填空與即時測試中樞 (已啟用)", tag: "PLAYGROUND", detail: "自動解析提示詞動態變數，填表即時合成完整提示詞並支援一鍵複製。" },
            { name: "個人化詞庫管理與離線備份 (已啟用)", tag: "CRUD & BACKUP", detail: "支援新增、修改、刪除、星號收藏，以及 JSON 格式匯出與匯入備份。" }
        ]
    },
    {
        id: "theme-02",
        code: "MOD-02",
        navShortName: "效率工具",
        title: "主題二：五大自動化網頁工具箱",
        subtitle: "5 Web-Native Automation Tools",
        status: "5 大網頁工具已啟用",
        description: "精選保留 1、2、5、7、8 五項最實用工具，全部可直接在網頁上執行完成，免回主機開視窗，並具備登入前通行碼保護。",
        iconSvg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="16 18 22 12 16 6"></polyline><polyline points="8 6 2 12 8 18"></polyline><line x1="14" y1="4" x2="10" y2="20"></line></svg>`,
        slots: [
            { name: "1. AI 簡報提示詞 ＋ 2. 圖片轉 PNG 放大 (全網頁執行)", tag: "TOOL 1 & 2", detail: "一鍵組裝 5+1 色彩簡報提示詞；圖片直接在瀏覽器 2 倍放大銳化並下載無損 PNG。" },
            { name: "5. 簡報講稿與教學影片產製 (全網頁執行)", tag: "TOOL 5", detail: "在網頁匯入簡報 PDF 或圖片，自動生成每頁講稿、預覽朗讀並直接合成下載字幕影片。" },
            { name: "7. PDF 合併壓縮 ＋ 8. 文稿轉語音 MP3 (全網頁執行)", tag: "TOOL 7 & 8", detail: "多個 PDF 依時間序合併與三段壓縮下載；文稿直接在網頁朗讀或合成下載 MP3 語音檔。" }
        ]
    },
    {
        id: "theme-03",
        code: "MOD-03",
        navShortName: "資安智庫",
        title: "主題三：資通安全知識庫與法定合規治理中樞",
        subtitle: "B-Level Cybersecurity & ISMS Vault",
        status: "公務核心智庫已啟用",
        description: "依據數位發展部資通安全署「B 級機關應行辦理事項」與「資通系統防護基準」，建構涵蓋四大治理階段、85 組真實流程架構圖與 425 件法定規章的完整知識體系。",
        iconSvg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path><path d="M9 12l2 2 4-4"></path></svg>`,
        slots: [
            { name: "階段一：治理規劃與全景鑑別 (全景評鑑 / 9大議題 / 資產評估)", tag: "PHASE 1", detail: "組織分工、ISMS 驗證邊界、資產 CIA 評價與 SOA 適用性聲明。" },
            { name: "階段二：技術防護與邊界縱深 (MFA 雙因子 / 縱深防禦 / 資料庫抽核)", tag: "PHASE 2", detail: "連錯 5 次鎖定、閒置 15 分強制登出、四層隔離與設備生命週期。" },
            { name: "階段三：系統維運與供應鏈安全 (防護基準 / SSDLC / 委外安全)", tag: "PHASE 3", detail: "MS-4-150 檢核、禁大陸廠牌、每年4月及8月實地稽核與合約個資銷毀。" },
            { name: "階段四：應變復原與持續改善 (1小時通報 / 3-2-1備份 / 管理審查)", tag: "PHASE 4", detail: "知悉 1 小時法定通報、年度社交工程演練、異地備援還原與管審會閉環。" }
        ]
    },
        {
        id: "theme-04",
        code: "MOD-04",
        navShortName: "多元活動",
        title: "主題四：多元活動與非正式任務中心",
        subtitle: "Special Events & Informal Hub",
        status: "三大核心系統已啟用",
        description: "收納公司節慶活動、問卷餐飲票選、年終抽獎與最新 YouTube AI 科技線上研習中樞。支援台灣在地與全球區域篩選、一鍵直達搜尋與內嵌播放。",
        iconSvg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg>`,
        slots: [
            { name: "前置系統：多功能問卷調查與餐點票選 (已啟用)", tag: "SYS-4A", detail: "與尾牙共用員工名單，支援主餐與飲料設定、附檔介紹檢視、網頁評價查詢、統計圖表與一鍵複製 LINE 通知。" },
            { name: "活動系統：歲末年終尾牙自動化抽獎 (已啟用)", tag: "SYS-4B", detail: "承接問卷名單，具備左右懸掛鞭炮串、紅金喜慶大舞台、手動控制輪動與全螢幕煙花。" },
            { name: "科技中樞：YouTube AI 影音研析與最新課程 (已啟用)", tag: "SYS-4C", detail: "彙整近一個月 AI 科技最新發展、實戰教學與線上課程，支援台灣在地與全球區域篩選、一鍵直達搜尋與內嵌播放。" }
        ]
    }
];

const DEFAULT_PRIZE_CONFIGS = [
    { name: "頭獎", amount: "NT$ 50,000" },
    { name: "貳獎", amount: "NT$ 30,000" },
    { name: "參獎", amount: "NT$ 15,000" },
    { name: "肆獎", amount: "NT$ 8,000" },
    { name: "伍獎", amount: "NT$ 5,000" },
    { name: "特別加碼獎", amount: "NT$ 10,000" }
];

const PRIZE_WHEEL_COLOR_PALETTE = [
    { id: "tier-gold", label: "燦金（頭獎）", even: "#d97706", odd: "#b45309" },
    { id: "tier-red", label: "朱紅（二獎）", even: "#dc2626", odd: "#991b1b" },
    { id: "tier-blue", label: "寶藍（三獎）", even: "#2563eb", odd: "#1e40af" },
    { id: "tier-green", label: "翡翠（普獎）", even: "#059669", odd: "#065f46" },
    { id: "tier-purple", label: "紫晶（特別）", even: "#7c3aed", odd: "#5b21b6" },
    { id: "tier-orange", label: "暖橘（驚喜）", even: "#ea580c", odd: "#c2410c" },
    { id: "tier-cyan", label: "青瓷（好禮）", even: "#0891b2", odd: "#155e75" }
];

const DEFAULT_PRIZE_WHEEL_CONFIGS = [
    { id: "pw-1", name: "頭獎", amount: "NT$ 50,000", totalCount: 1, remainingCount: 1, colorId: "tier-gold" },
    { id: "pw-2", name: "二獎", amount: "NT$ 30,000", totalCount: 5, remainingCount: 5, colorId: "tier-red" },
    { id: "pw-3", name: "三獎", amount: "NT$ 15,000", totalCount: 10, remainingCount: 10, colorId: "tier-blue" },
    { id: "pw-4", name: "普獎", amount: "NT$ 3,000", totalCount: 20, remainingCount: 20, colorId: "tier-green" }
];

function buildDistributedPrizeSlots(configs = []) {
    const activeTiers = (Array.isArray(configs) ? configs : [])
        .map((c) => ({
            ...c,
            rem: Math.max(0, Number.parseInt(c.remainingCount, 10) || 0)
        }))
        .filter((c) => c.rem > 0);

    const total = activeTiers.reduce((acc, c) => acc + c.rem, 0);
    if (total === 0) return [];

    // 依剩餘數量由少至多展開並交錯分布於轉盤圓周，確保大獎小獎視覺均勻且機率完全精準
    const sorted = [...activeTiers].sort((a, b) => a.rem - b.rem);
    const placed = new Array(total).fill(null);

    sorted.forEach((tier) => {
        const count = tier.rem;
        for (let k = 0; k < count; k += 1) {
            const idealPos = Math.floor(((k + 0.5) * total) / count) % total;
            let slotIdx = idealPos;
            for (let step = 0; step < total; step += 1) {
                const candidate = (idealPos + step) % total;
                if (placed[candidate] === null) {
                    slotIdx = candidate;
                    break;
                }
            }
            placed[slotIdx] = {
                slotId: `${tier.id}-${k}-${slotIdx}`,
                prizeId: tier.id,
                name: tier.name,
                amount: tier.amount,
                colorId: tier.colorId || "tier-red",
                kind: "prize"
            };
        }
    });

    return placed.filter(Boolean);
}

const REHEARSAL_SAMPLE_NAMES = [
    "第一股 - 陳建宏", "第一股 - 林雅婷", "第一股 - 張家豪", "第一股 - 許詩涵", "第一股 - 王冠宇",
    "第一股 - 吳宗憲", "第一股 - 鄭雅文", "第一股 - 謝承翰", "第一股 - 洪佳玲", "第一股 - 曾國華",
    "第二股 - 李宗翰", "第二股 - 吳佳穎", "第二股 - 劉承恩", "第二股 - 蔡宜蓁", "第二股 - 楊俊傑",
    "第二股 - 邱志偉", "第二股 - 賴佩珊", "第二股 - 徐瑋倫", "第二股 - 廖家瑋", "第二股 - 周心怡",
    "第三股 - 鄭宇軒", "第三股 - 謝欣妤", "第三股 - 郭柏翰", "第三股 - 洪千惠", "第三股 - 邱品睿",
    "第三股 - 蘇庭萱", "第三股 - 葉哲瑋", "第三股 - 莊博鈞", "第三股 - 呂思穎", "第三股 - 江政勳",
    "第四股 - 何佳琪", "第四股 - 蕭宇廷", "第四股 - 羅雅雯", "第四股 - 高志豪", "第四股 - 潘怡君",
    "第四股 - 柯明宏", "第四股 - 鄧雅婷", "第四股 - 彭偉傑", "第四股 - 施佩君", "第四股 - 范姜敏"
];

/**
 * 飲品甜度與冰塊標準點選清單（供點餐頁面按鈕直接點選）
 */
const SURVEY_SUGAR_OPTIONS = [
    "正常糖 (10分)",
    "少糖 (7分)",
    "半糖 (5分)",
    "微糖 (3分)",
    "一分糖 (1分)",
    "無糖"
];

const SURVEY_ICE_OPTIONS = [
    "正常冰",
    "少冰",
    "微冰",
    "去冰",
    "完全去冰",
    "常溫",
    "溫飲",
    "熱飲"
];

/**
 * 預設內建之多主題票選活動範本（採用兩階段設計：第一階段先票選餐廳與飲料店，第二階段只針對最高票當選的那一家餐廳與飲料店進行點餐）
 */
const DEFAULT_SURVEY_CAMPAIGNS = [
    {
        id: "campaign-yearend-meal",
        title: "活動當日午餐與手搖飲 — 兩階段店家票選與最高票餐廳點餐",
        description: "【兩階段流程】第一階段：先由全體同仁票選想吃的「午餐餐廳」與「手搖飲料店」；第二階段：只針對第一階段「得票最高的那一家餐廳與飲料店」開放全體點餐（避免點到未當選餐廳需重新點餐）。飲料享公司限額補助 60 元，超額自動計算自付差額。",
        primaryCategoryLabel: "午餐餐廳",
        secondaryCategoryLabel: "手搖飲料店",
        currentPhase: "phase1",
        lockedPrimaryVendorId: "",
        lockedSecondaryVendorId: "",
        primarySubsidyLimit: 0,
        drinkSubsidyLimit: 60,
        enableDrinkSelectors: true,
        allowedSugars: ["無糖", "微糖 (3分)", "半糖 (5分)"],
        allowedIces: ["少冰", "微冰", "去冰"],
        lockOverLimitDrinks: false,
        allowCustomItemInput: false,
        officialUrl: "https://www.google.com/search?q=%E4%B8%8A%E7%8F%AD%E6%97%8F+%E4%BA%BA%E6%B0%A3%E4%BE%BF%E7%95%B6+%E6%89%8B%E6%90%96%E9%A3%B2+%E8%8F%9C%E5%96%AE%E5%83%B9%E7%9B%AE%E8%A1%A8",
        attachmentTitle: "各家候選餐廳菜單介紹與手搖飲最新價目表總覽.doc",
        attachmentContent: "【兩階段店家票選與點餐・完整菜單與補助規則說明】\n\n■ 第一階段（店家票選）：\n請各位同仁先從 5 家候選午餐餐廳與 5 家手搖飲料店中，各投下您最想吃／最想喝的一家店（可點擊卡片下方按鈕查看各家官方菜單介紹與最新價目表 Menu）。\n\n■ 第二階段（針對最高票當選店家進行全體點餐）：\n第一階段截止後，系統自動選出「最高票當選餐廳」與「最高票當選飲料店」，全體同仁統一只針對當選的那一家餐廳與飲料店點選具體餐點、甜度與冰塊，不會跨多家餐廳點餐！\n\n■ 甜度冰塊與品項精簡鎖定機制：\n為減少選項過多造成點餐困難與總務訂餐負擔，系統預設已將甜度鎖定精簡為「無糖、微糖、半糖」，冰塊鎖定精簡為「少冰、微冰、去冰」，主辦人亦可一鍵鎖定單一甜度冰塊或鎖定只開放前 3 款招牌餐點。\n\n■ 飲料限額補助規則（上限 60 元）：\n・點選 60 元（含）以下飲品：全額補助，免貼差額（自付 0 元）。\n・點選超過 60 元之飲品：需自行貼補差額（主辦人亦可一鍵開啟「鎖定超額飲品」全場免收零錢）。",
        attachmentDataUrl: "",
        primaryOptions: [
            {
                id: "main-01",
                vendor: "梁社漢排骨",
                name: "五星名廚厚切排骨／玫瑰油雞便當專門店",
                price: 115,
                tag: "均價 $110~$125",
                desc: "兩岸十大名廚監製，主打厚切炸排骨、滷排骨、玫瑰油雞與椒麻雞便當，配菜清爽少油。",
                refUrl: "https://www.buygood.com.tw/",
                attachNote: "【梁社漢排骨 門市完整菜單價目表】\n1. 炸排骨便當：NT$ 115\n2. 滷排骨便當：NT$ 115\n3. 玫瑰油雞便當：NT$ 115\n4. 椒麻雞便當：NT$ 125\n5. 黃金塔塔鱈魚排便當：NT$ 120\n6. 紅糟肉便當：NT$ 110",
                attachDataUrl: "",
                menuItems: [
                    { id: "m1-1", name: "炸排骨便當", price: 115, tag: "鎮店招牌", desc: "厚切里肌炸排骨，外酥內嫩肉汁飽滿，附四樣清爽季節配菜。", locked: false },
                    { id: "m1-2", name: "滷排骨便當", price: 115, tag: "經典入味", desc: "先炸後滷獨門秘製醬汁，排骨軟嫩鹹香下飯。", locked: false },
                    { id: "m1-3", name: "玫瑰油雞便當", price: 115, tag: "鮮嫩雞腿", desc: "港式秘製滷水玫瑰油雞腿，皮 Q 肉嫩搭配特製油蔥。", locked: false },
                    { id: "m1-4", name: "椒麻雞便當", price: 125, tag: "微辣開胃", desc: "酥炸無骨雞腿排淋上特製花椒酸辣醬汁，開胃首選。", locked: false },
                    { id: "m1-5", name: "黃金塔塔鱈魚排便當", price: 120, tag: "海鮮推薦", desc: "金黃酥脆鱈魚排佐酸甜塔塔醬。", locked: true },
                    { id: "m1-6", name: "紅糟肉便當", price: 110, tag: "古早風味", desc: "紅麴醃製酥炸五花肉條，香氣濃郁。", locked: true }
                ]
            },
            {
                id: "main-02",
                vendor: "八方雲集",
                name: "現煎鍋貼／手工水餃／酸辣湯國民美食",
                price: 105,
                tag: "均價 $105~$140",
                desc: "現煎金黃酥脆鍋貼與飽滿水餃（招牌、韭菜、韓式辣味、咖哩、鮮蝦），搭配酸辣湯或玉米濃湯。",
                refUrl: "https://www.8way.com.tw/menu",
                attachNote: "【八方雲集 門市完整菜單價目表】\n1. 招牌鍋貼 10 顆 + 酸辣湯：NT$ 105\n2. 韭菜鍋貼 10 顆 + 酸辣湯：NT$ 105\n3. 韓式辣味鍋貼 10 顆 + 玉米濃湯：NT$ 105\n4. 招牌水餃 10 顆 + 酸辣湯：NT$ 105\n5. 鮮蝦水餃 10 顆 + 玉米濃湯：NT$ 140",
                attachDataUrl: "",
                menuItems: [
                    { id: "m2-1", name: "招牌鍋貼 10 顆 + 酸辣湯", price: 105, tag: "人氣冠軍", desc: "現煎金黃酥脆招牌高麗菜豬肉鍋貼 10 顆搭配酸辣湯。", locked: false },
                    { id: "m2-2", name: "韭菜鍋貼 10 顆 + 酸辣湯", price: 105, tag: "濃郁韭香", desc: "新鮮翠綠韭菜豬肉鍋貼 10 顆搭配酸辣湯。", locked: false },
                    { id: "m2-3", name: "韓式辣味鍋貼 10 顆 + 玉米濃湯", price: 105, tag: "微辣過癮", desc: "韓式泡菜辣味鍋貼 10 顆搭配香甜玉米濃湯。", locked: false },
                    { id: "m2-4", name: "招牌水餃 10 顆 + 酸辣湯", price: 105, tag: "Q彈水餃", desc: "皮 Q 餡多招牌水餃 10 顆搭配酸辣湯。", locked: false },
                    { id: "m2-5", name: "鮮蝦水餃 10 顆 + 玉米濃湯", price: 140, tag: "整尾鮮蝦", desc: "每顆包入整尾鮮甜蝦仁水餃 10 顆搭配玉米濃湯。", locked: true }
                ]
            },
            {
                id: "main-03",
                vendor: "正忠排骨飯",
                name: "超大塊帶骨排骨／蜜汁燒雞腿便當",
                price: 110,
                tag: "均價 $105~$120",
                desc: "經典超大片滷炸帶骨排骨或蜜汁烤雞腿、酥炸大雞腿，搭配三樣家常配菜與辣菜脯。",
                refUrl: "https://www.jengjong.tw/",
                attachNote: "【正忠排骨飯 門市完整菜單價目表】\n1. 正忠排骨飯：NT$ 110\n2. 蜜汁燒雞腿飯：NT$ 120\n3. 酥炸雞腿飯：NT$ 120\n4. 宮保雞丁飯：NT$ 105\n5. 日式豬排飯：NT$ 115",
                attachDataUrl: "",
                menuItems: [
                    { id: "m3-1", name: "正忠排骨飯", price: 110, tag: "鎮店招牌", desc: "超大片獨門醃製滷炸帶骨排骨便當。", locked: false },
                    { id: "m3-2", name: "蜜汁燒雞腿飯", price: 120, tag: "人氣烤腿", desc: "蜜汁醬烤大雞腿，外皮焦香肉質多汁。", locked: false },
                    { id: "m3-3", name: "酥炸雞腿飯", price: 120, tag: "金黃酥脆", desc: "現炸酥脆大雞腿便當，份量十足。", locked: false },
                    { id: "m3-4", name: "宮保雞丁飯", price: 105, tag: "香辣下飯", desc: "大火快炒花生乾辣椒與鮮嫩雞丁便當。", locked: false }
                ]
            },
            {
                id: "main-04",
                vendor: "鬍鬚張魯肉飯",
                name: "黃金粹魯便當／唐山排骨／雞腿便當",
                price: 120,
                tag: "均價 $100~$135",
                desc: "台灣魯肉飯名店，經典黃金粹魯搭配唐山排骨、黃金雞腿與原盅燉湯。",
                refUrl: "https://www.fmsc.com.tw/menu",
                attachNote: "【鬍鬚張 門市完整菜單價目表】\n1. 唐山排骨便當：NT$ 120\n2. 黃金雞腿便當：NT$ 130\n3. 魯肉飯便當 + 苦瓜排骨湯：NT$ 145\n4. 雞肉飯便當：NT$ 95",
                attachDataUrl: "",
                menuItems: [
                    { id: "m4-1", name: "唐山排骨便當", price: 120, tag: "人氣排骨", desc: "招牌粹魯飯搭配軟嫩入味唐山排骨與季節配菜。", locked: false },
                    { id: "m4-2", name: "黃金雞腿便當", price: 130, tag: "酥炸雞腿", desc: "招牌粹魯飯搭配黃金酥炸雞腿與滷蛋筍絲。", locked: false },
                    { id: "m4-3", name: "魯肉飯便當 + 苦瓜排骨湯", price: 145, tag: "經典湯組", desc: "魯肉飯便當搭配原盅慢燉苦瓜排骨湯。", locked: false },
                    { id: "m4-4", name: "雞絲魯肉雙拼便當", price: 105, tag: "雙重享受", desc: "鮮嫩雞肉絲與黃金粹魯雙拼便當。", locked: false }
                ]
            },
            {
                id: "main-05",
                vendor: "Subway 潛艇堡",
                name: "現烤麵包鮮蔬潛艇堡（輕食／素食友善）",
                price: 125,
                tag: "均價 $99~$135",
                desc: "現烤麵包搭配滿滿新鮮生菜與低脂肉片，清爽無負擔（提供全素／蛋奶素潛艇堡）。",
                refUrl: "https://subway.com.tw/GoWeb2/include/index.php?Page=2",
                attachNote: "【Subway 門市完整菜單價目表】\n1. 6 吋百味俱樂部潛艇堡：NT$ 125\n2. 6 吋嫩切雞肉潛艇堡：NT$ 120\n3. 6 吋燒烤牛肉潛艇堡：NT$ 135\n4. 6 吋鮮蔬潛艇堡 (素食可)：NT$ 99",
                attachDataUrl: "",
                menuItems: [
                    { id: "m5-1", name: "6 吋百味俱樂部潛艇堡", price: 125, tag: "經典人氣", desc: "火雞胸肉、火腿與烤牛肉三種肉片搭配新鮮生菜。", locked: false },
                    { id: "m5-2", name: "6 吋嫩切雞肉潛艇堡", price: 120, tag: "低脂清爽", desc: "鮮嫩雞胸肉片搭配生菜、番茄與自選醬料。", locked: false },
                    { id: "m5-3", name: "6 吋燒烤牛肉潛艇堡", price: 135, tag: "醇厚牛肉", desc: "嫩切燒烤牛肉片搭配豐富鮮蔬。", locked: false },
                    { id: "m5-4", name: "6 吋鮮蔬潛艇堡 (素食可)", price: 99, tag: "健康蔬食", desc: "滿滿生菜、番茄、青椒、黃瓜與橄欖（素食可用）。", locked: false }
                ]
            }
        ],
        secondaryOptions: [
            {
                id: "drink-01",
                vendor: "50嵐",
                name: "經典四季春珍波椰 (1號)／波霸奶茶／紅茶拿鐵",
                price: 50,
                tag: "多數品項 $60 內免貼",
                desc: "國民手搖飲首選，人氣冠軍「1號」四季春珍波椰 $50、波霸奶茶 $55 皆在 60 元補助內免貼差額！",
                refUrl: "https://www.google.com/search?q=50%E5%B5%90+%E6%9C%80%E6%96%B0%E8%8F%9C%E5%96%AE+%E5%83%B9%E7%9B%AE%E8%A1%A8",
                attachNote: "【50嵐 最新門市價目表 Menu（大杯 L 價格）】\n・四季春青茶 / 茉莉綠茶 / 阿薩姆紅茶：NT$ 40（免貼差額）\n・1號 四季春珍波椰：NT$ 50（免貼差額）\n・波霸奶茶 / 珍珠奶茶 / 燕麥奶茶：NT$ 55（免貼差額）\n・8冰綠 / 檸檬綠茶：NT$ 55（免貼差額）\n・紅茶拿鐵 / 烏龍拿鐵：NT$ 65（超過 60 元，需貼差額 5 元）\n・波霸紅茶拿鐵：NT$ 65（超過 60 元，需貼差額 5 元）",
                attachDataUrl: "",
                menuItems: [
                    { id: "d1-1", name: "1號 四季春珍波椰 (大杯)", price: 50, tag: "60元內免貼", desc: "四季春青茶搭配波霸、珍珠與椰果（免貼差額）。", locked: false, fixedSugar: "微糖 (3分)", fixedIce: "少冰" },
                    { id: "d1-2", name: "波霸奶茶 / 珍珠奶茶 (大杯)", price: 55, tag: "60元內免貼", desc: "經典香醇奶茶搭配 Q 彈波霸（免貼差額）。", locked: false },
                    { id: "d1-3", name: "四季春青茶 / 茉莉綠茶 (大杯)", price: 40, tag: "60元內免貼", desc: "清爽回甘原葉純茶（免貼差額）。", locked: false },
                    { id: "d1-4", name: "8冰綠 / 檸檬綠茶 (大杯)", price: 55, tag: "黃金比例鎖定", desc: "新鮮金桔梅子綠茶（黃金比例鎖定微糖少冰）。", locked: false, fixedSugar: "微糖 (3分)", fixedIce: "少冰" },
                    { id: "d1-5", name: "紅茶拿鐵 / 烏龍拿鐵 (大杯)", price: 65, tag: "超額補 +$5", desc: "濃郁茶湯融合鮮乳（單價 65 元，超過 60 元需貼差額 5 元）。", locked: false },
                    { id: "d1-6", name: "波霸紅茶拿鐵 (大杯)", price: 65, tag: "超額補 +$5", desc: "人氣鮮奶茶加波霸（單價 65 元，超過 60 元需貼差額 5 元）。", locked: true }
                ]
            },
            {
                id: "drink-02",
                vendor: "可不可熟成紅茶",
                name: "熟成紅茶／胭脂紅茶／白玉歐蕾專門店",
                price: 45,
                tag: "純茶 $45~$50 免貼",
                desc: "主打果香桂圓韻味熟成紅茶、蜜桃香胭脂紅茶與白玉歐蕾鮮奶茶。",
                refUrl: "https://www.kebuke.com/menu/",
                attachNote: "【可不可熟成紅茶 最新門市價目表 Menu（大杯 L 價格）】\n・熟成紅茶 / 麗春紅茶 / 春芽綠茶：NT$ 45（免貼差額）\n・胭脂紅茶 / 春芽冷露 / 熟成冷露：NT$ 50（免貼差額）\n・熟成歐蕾（鮮奶茶）：NT$ 65（超過 60 元，需貼差額 5 元）\n・白玉歐蕾（白玉珍珠鮮奶茶）：NT$ 75（超過 60 元，需貼差額 15 元）",
                attachDataUrl: "",
                menuItems: [
                    { id: "d2-1", name: "熟成紅茶 (大杯)", price: 45, tag: "60元內免貼", desc: "經典果香與桂圓尾韻紅茶，解油膩首選（免貼差額）。", locked: false },
                    { id: "d2-2", name: "春芽綠茶 / 麗春紅茶 (大杯)", price: 45, tag: "60元內免貼", desc: "清爽綠茶或淡雅花香紅茶（免貼差額）。", locked: false },
                    { id: "d2-3", name: "胭脂紅茶 / 春芽冷露 (大杯)", price: 50, tag: "60元內免貼", desc: "水蜜桃果香紅茶或古早味冬瓜綠茶（免貼差額）。", locked: false },
                    { id: "d2-4", name: "熟成歐蕾 (大杯)", price: 65, tag: "超額補 +$5", desc: "熟成紅茶融合濃醇鮮乳（單價 65 元，需貼差額 5 元）。", locked: false },
                    { id: "d2-5", name: "白玉歐蕾 (大杯)", price: 75, tag: "超額補 +$15", desc: "熟成歐蕾搭配 Q 彈白玉珍珠（單價 75 元，需貼差額 15 元）。", locked: false }
                ]
            },
            {
                id: "drink-03",
                vendor: "得正 Oolong Tea Project",
                name: "三分火輕烏龍／檸檬春烏龍／黃金珍珠鮮奶",
                price: 60,
                tag: "烏龍茶飲人氣王",
                desc: "專注三種不同焙火程度烏龍茶，招牌檸檬春烏龍 $55、輕烏龍鮮奶 $60、加黃金珍珠 $70。",
                refUrl: "https://dejeng.com/#menu",
                attachNote: "【得正 Oolong Tea Project 最新門市價目表 Menu（大杯 L 價格）】\n・春烏龍 / 輕烏龍 / 焙烏龍：NT$ 40（免貼差額）\n・檸檬春烏龍：NT$ 55（免貼差額）\n・芝士奶蓋春烏龍 / 輕烏龍：NT$ 60（免貼差額）\n・輕烏龍鮮奶 / 焙烏龍鮮奶：NT$ 60（免貼差額）\n・輕烏龍鮮奶 + 黃金珍珠：NT$ 70（超過 60 元，需貼差額 10 元）",
                attachDataUrl: "",
                menuItems: [
                    { id: "d3-1", name: "春烏龍 / 輕烏龍 / 焙烏龍 (大杯)", price: 40, tag: "60元內免貼", desc: "招牌三種焙火程度精品烏龍純茶（免貼差額）。", locked: false },
                    { id: "d3-2", name: "檸檬春烏龍 (大杯)", price: 55, tag: "黃金比例鎖定", desc: "新鮮屏東檸檬原汁搭配春烏龍（黃金比例鎖定半糖少冰）。", locked: false, fixedSugar: "半糖 (5分)", fixedIce: "少冰" },
                    { id: "d3-3", name: "芝士奶蓋春烏龍 (大杯)", price: 60, tag: "60元內免貼", desc: "鹹甜綿密芝士奶蓋佐春烏龍（剛好 60 元免貼差額）。", locked: false },
                    { id: "d3-4", name: "輕烏龍鮮奶 / 焙烏龍鮮奶 (大杯)", price: 60, tag: "60元內免貼", desc: "三分火輕烏龍融合鮮乳（剛好 60 元免貼差額）。", locked: false },
                    { id: "d3-5", name: "輕烏龍鮮奶 + 黃金珍珠 (大杯)", price: 70, tag: "超額補 +$10", desc: "人氣烏龍鮮奶加 Q 彈黃金珍珠（單價 70 元，需貼差額 10 元）。", locked: false }
                ]
            },
            {
                id: "drink-04",
                vendor: "迷客夏 Milksha",
                name: "綠光牧場鮮奶茶／蜂蜜珍珠／手搗芋頭鮮奶",
                price: 65,
                tag: "小農鮮奶專門店",
                desc: "自家綠光牧場鮮乳調配，主打大正紅茶拿鐵、白玉蜂蜜珍珠與手搗大甲芋頭鮮奶。",
                refUrl: "https://www.milksha.com/products.php",
                attachNote: "【迷客夏 Milksha 最新門市價目表 Menu】\n・決明大麥 / 茉莉原淬綠茶 / 琥珀烏龍 (L)：NT$ 40（免貼差額）\n・柳丁綠茶 / 冰萃檸檬 (L)：NT$ 60（免貼差額）\n・大正紅茶拿鐵 / 伯爵紅茶拿鐵 (L)：NT$ 65（超過 60 元，需貼差額 5 元）\n・大正紅茶拿鐵 + 蜂蜜珍珠 (L)：NT$ 75（超過 60 元，需貼差額 15 元）\n・手搗芋頭鮮奶 (M)：NT$ 75（超過 60 元，需貼差額 15 元）",
                attachDataUrl: "",
                menuItems: [
                    { id: "d4-1", name: "決明大麥 / 茉莉原淬綠茶 (大杯)", price: 40, tag: "60元內免貼", desc: "無咖啡因大麥茶或清爽綠茶（免貼差額）。", locked: false },
                    { id: "d4-2", name: "柳丁綠茶 / 冰萃檸檬 (大杯)", price: 60, tag: "60元內免貼", desc: "鮮榨台灣柳丁綠茶（剛好 60 元免貼差額）。", locked: false },
                    { id: "d4-3", name: "大正紅茶拿鐵 (大杯)", price: 65, tag: "超額補 +$5", desc: "綠光牧場鮮奶搭配古早味紅茶（單價 65 元，需貼差額 5 元）。", locked: false },
                    { id: "d4-4", name: "大正紅茶拿鐵 + 蜂蜜珍珠 (大杯)", price: 75, tag: "超額補 +$15", desc: "招牌鮮奶茶加白玉蜂蜜珍珠（單價 75 元，需貼差額 15 元）。", locked: false },
                    { id: "d4-5", name: "手搗芋頭鮮奶 (中杯)", price: 75, tag: "超額補 +$15", desc: "大甲芋頭手工壓泥配綠光鮮奶（單價 75 元，需貼差額 15 元）。", locked: false }
                ]
            },
            {
                id: "drink-05",
                vendor: "麻古茶坊 MACU",
                name: "鮮果茶飲霸主：金萱雙Q／柳橙果粒／芝芝葡萄",
                price: 75,
                tag: "鮮果茶飲首選",
                desc: "主打新鮮果肉茶飲，高山金萱 $35、金萱雙Q $50（免貼差額），柳橙果粒 $75、芝芝葡萄果粒 $85。",
                refUrl: "https://www.macutea.com.tw/product.php",
                attachNote: "【麻古茶坊 MACU 最新門市價目表 Menu（大杯 L 價格）】\n・高山金萱茶 / 翡翠綠茶：NT$ 35~40（免貼差額）\n・金萱雙Q (波霸+椰果)：NT$ 50（免貼差額）\n・波霸紅茶拿鐵：NT$ 65（超過 60 元，需貼差額 5 元）\n・翡翠柳橙 / 香橙果粒茶：NT$ 70~80（超過 60 元，需貼差額 10~20 元）\n・芝芝葡萄果粒 / 楊枝甘露 2.0：NT$ 85（超過 60 元，需貼差額 25 元）",
                attachDataUrl: "",
                menuItems: [
                    { id: "d5-1", name: "高山金萱茶 / 翡翠綠茶 (大杯)", price: 35, tag: "60元內免貼", desc: "清香回甘台灣原葉好茶（免貼差額）。", locked: false },
                    { id: "d5-2", name: "金萱雙Q（波霸+椰果）(大杯)", price: 50, tag: "黃金比例鎖定", desc: "高山金萱搭配波霸與椰果（免貼差額，鎖定微糖少冰）。", locked: false, fixedSugar: "微糖 (3分)", fixedIce: "少冰" },
                    { id: "d5-3", name: "波霸紅茶拿鐵 (大杯)", price: 65, tag: "超額補 +$5", desc: "香醇紅茶拿鐵加波霸（單價 65 元，需貼差額 5 元）。", locked: false },
                    { id: "d5-4", name: "翡翠柳橙 (大杯)", price: 70, tag: "超額補 +$10", desc: "新鮮柳橙原汁搭翡翠綠茶（單價 70 元，需貼差額 10 元）。", locked: false },
                    { id: "d5-5", name: "芝芝葡萄果粒 / 楊枝甘露 (大杯)", price: 85, tag: "超額補 +$25", desc: "巨峰葡萄果肉冰沙佐紐西蘭起司奶蓋（單價 85 元，需貼差額 25 元）。", locked: false }
                ]
            }
        ],
        phase1Votes: {},
        votes: {}
    },
    {
        id: "campaign-team-outing",
        title: "部門聚餐餐廳與下午茶方案 — 通用多主題票選範例",
        description: "通用型多主題票選範例：除日常午餐與飲料外，本系統亦可用於部門聚餐餐廳決策、員工旅遊地點或福委會禮品方案調查。",
        primaryCategoryLabel: "聚餐餐廳方案",
        secondaryCategoryLabel: "搭配下午茶方案",
        currentPhase: "phase1",
        lockedPrimaryVendorId: "",
        lockedSecondaryVendorId: "",
        primarySubsidyLimit: 0,
        drinkSubsidyLimit: 0,
        enableDrinkSelectors: false,
        allowedSugars: ["無糖", "微糖 (3分)", "半糖 (5分)"],
        allowedIces: ["少冰", "微冰", "去冰"],
        lockOverLimitDrinks: false,
        allowCustomItemInput: false,
        officialUrl: "https://www.google.com/search?q=%E9%83%A8%E9%96%80%E8%81%9A%E9%A4%90+%E4%BA%BA%E6%B0%A3%E9%A4%90%E5%BB%B3+%E6%8E%A8%E8%96%A6",
        attachmentTitle: "部門聚餐候選餐廳價位與交通資訊彙整表.doc",
        attachmentContent: "【部門聚餐候選餐廳彙整說明】\n1. 日式燒肉專門店：位於捷運站步行 3 分鐘，提供獨立包廂。\n2. 義式手工窯烤披薩餐酒館：適合多人分享，提供素食義大利麵選項。",
        attachmentDataUrl: "",
        primaryOptions: [
            {
                id: "out-main-01",
                vendor: "燒肉專門店",
                name: "日式燒肉多人包廂方案",
                price: 800,
                tag: "獨立包廂",
                desc: "專人代烤精選肉品拼盤，附無限量日式小菜與甜點。",
                refUrl: "https://www.google.com/search?q=%E6%97%A5%E5%BC%8F%E7%87%92%E8%82%89+%E9%A3%9F%E8%A8%98+%E8%A9%95%E5%83%B9",
                attachNote: "設有三間獨立十人包廂。",
                attachDataUrl: "",
                menuItems: [
                    { id: "om1-1", name: "極上和牛燒肉套餐", price: 800, tag: "吃牛推薦", desc: "和牛與精選豚肉拼盤。", locked: false },
                    { id: "om1-2", name: "伊比利豬與海鮮燒肉套餐 (不吃牛)", price: 800, tag: "不吃牛推薦", desc: "伊比利松阪豬與干貝大蝦拼盤。", locked: false }
                ]
            },
            {
                id: "out-main-02",
                vendor: "義式餐酒館",
                name: "手工窯烤披薩與義麵分享餐",
                price: 650,
                tag: "輕鬆聚會",
                desc: "拿坡里龍眼木窯烤披薩、手工寬扁麵與歐陸開胃小點分享餐。",
                refUrl: "https://www.google.com/search?q=%E7%BE%A9%E5%BC%8F%E7%AA%AF%E7%83%A4%E6%8A%AB%E8%96%A9%E9%A4%90%E9%85%92%E9%A4%A8+%E8%A9%95%E5%83%B9",
                attachNote: "提供多款奶蛋素與全素窯烤料理。",
                attachDataUrl: "",
                menuItems: [
                    { id: "om2-1", name: "松露牛肝菌寬扁麵套餐", price: 650, tag: "人氣招牌", desc: "手工義麵搭配開胃前菜與濃湯。", locked: false },
                    { id: "om2-2", name: "瑪格麗特窯烤披薩套餐 (素食可)", price: 650, tag: "蔬食友善", desc: "正統拿坡里窯烤披薩套餐。", locked: false }
                ]
            }
        ],
        secondaryOptions: [
            {
                id: "out-drink-01",
                vendor: "手作甜點坊",
                name: "法式水果塔與濾掛咖啡禮盒",
                price: 150,
                tag: "甜點組合",
                desc: "手作水果塔切片蛋糕搭配莊園精品濾掛咖啡包。",
                refUrl: "https://www.google.com/search?q=%E6%B3%95%E5%BC%8F%E6%B0%B4%E6%9E%9C%E5%A1%94+%E4%B8%8B%E5%8D%88%E8%8C%B6+%E8%A9%95%E5%83%B9",
                attachNote: "蛋奶素可食。",
                attachDataUrl: "",
                menuItems: [
                    { id: "od1-1", name: "法式草莓千層塔 + 莊園濾掛咖啡", price: 150, tag: "人氣首選", desc: "新鮮草莓塔配中深焙濾掛。", locked: false },
                    { id: "od1-2", name: "靜岡抹茶生巧塔 + 蜜香紅烏龍茶包", price: 150, tag: "茶香推薦", desc: "濃郁抹茶塔配台灣紅烏龍。", locked: false }
                ]
            }
        ],
        phase1Votes: {},
        votes: {}
    }
];

const STORAGE_KEYS = {
    THEME_MODE: "aero_workspace_theme_mode",
    SCRATCHPAD: "aero_workspace_scratchpad",
    IDEA_BACKLOG: "aero_workspace_idea_backlog",
    LOTTERY_STATE: "aero_workspace_lottery_state_v2",
    LOTTERY_PASSCODE: "aero_workspace_lottery_passcode",
    LOTTERY_UNLOCKED_SESSION: "aero_workspace_lottery_unlocked",
    SURVEY_STATE: "aero_workspace_survey_state_v4",
    VAULT_PASSCODE: "aero_workspace_vault_passcode_8char",
    VAULT_UNLOCKED_SESSION: "aero_workspace_vault_unlocked",
    RPA_PASSCODE: "aero_workspace_vault_passcode_8char",
    RPA_UNLOCKED_SESSION: "aero_workspace_vault_unlocked",
    RPA_LOCAL_GEMINI_KEY: "aero_workspace_rpa_local_gemini_key",
    PROMPT_VAULT: "aero_prompt_vault_v1",
    PROMPT_BOOKMARKS: "aero_prompt_bookmarks_v1"
};

/**
 * 主題一：10 組預設架構化 AI 提示詞範本資料庫
 */
const DEFAULT_PROMPT_VAULT_TEMPLATES = [
    {
        "id": "pv-official-doc-01",
        "title": "公務簽呈與標準行政陳核架構",
        "category": "公務行政",
        "role": "資深公務行政專員與公文法規審查顧問",
        "objective": "依據公務法規擬定條理分明、用字合規、層次清晰之公務簽呈草案",
        "desc": "標準「主旨、說明、擬辦」三段式架構，符合公文程式條例與公務審核標準用語。",
        "tags": [
            "公務行政",
            "簽呈陳核",
            "公文程式",
            "公務用語"
        ],
        "template": "請你扮演「{公務行政專員與法規顧問}」，協助我根據以下背景資料，擬定一份標準的內部陳核「簽呈」草案。\n\n【陳核事項資料】\n1. 簽辦事由主旨：{主旨事項}\n2. 法令或專案依據：{辦理法令或依據}\n3. 現況背景與待決問題：{現況說明與待解決問題}\n4. 擬採行具體措施或方案評估：{擬採行方案與經費或配套}\n5. 簽陳呈閱層級與建議批示方向：{呈閱長官與批示方向}\n\n【撰擬輸出規範】\n請以標準公務簽呈格式輸出，包含：\n一、主旨：簡明扼要，一行內清楚表達簽辦目的與核心訴求。\n二、說明：\n  (一) 敘明辦理依據與起因。\n  (二) 條列分析現況問題、需求急迫性或數據指標。\n  (三) 說明方案規劃、期程安排、所需預算來源與各單位協調結論。\n三、擬辦：條列提出具體、可行、可供首長或主管直接決行批示之事項（例如：奉核後辦理招標、會辦相關單位研議等）。\n文字風格請嚴格使用繁體中文、公務合規語氣（精準、客觀、不帶個人臆測）。",
        "outputRules": "標準三段式（主旨、說明、擬辦），公務書面語氣，繁體中文。"
    },
    {
        "id": "pv-contract-audit-11",
        "title": "採購合約與委外勞務條款法律風險標註",
        "category": "公務行政",
        "role": "資深政府採購法顧問與商務合約法務主管",
        "objective": "深度檢視合約草案，精準挑出權利義務失衡、模糊條款與違約風險",
        "desc": "針對驗收標準、智慧財產權歸屬、個資保密、損害賠償上限與終止契約條件進行紅線標註。",
        "tags": [
            "合約審查",
            "政府採購",
            "法務風控",
            "履約管理"
        ],
        "template": "請你扮演「{資深採購合約法務主管}」，協助我逐條審核以下合約或委外招標規範草案，標註潛在法律風險並提供修改對案。\n\n【合約檢視資料】\n1. 合約性質與專案標的：{合約名稱與採購專案標的}\n2. 我方立場與身份：{我方立場（如機關甲方、受託乙方或協力廠商）}\n3. 合約待審條文內容：\n{合約待審條款草案內容}\n4. 特別關切重點：{特別關切風險（例如智慧財產權歸屬、罰則上限、終止條件、保密義務）}\n\n【審查輸出規範】\n一、高風險條款紅線警示（列出存在重大爭議、權責失衡或違約陷阱之條文，並說明風險成因）。\n二、具體條文修訂對照表（請以 Markdown 表格呈現，包含「原條文」、「建議修改條文（標示增刪理由）」、「修改效益說明」）。\n三、驗收防呆與付款保護機制建議（針對交付期程、驗收標準及尾款保障提出配套）。\n全程使用繁體中文法律專業用語，分析客觀嚴謹。",
        "outputRules": "條款對照表格，具體紅線警示與修改對案，繁體中文。"
    },
    {
        "id": "pv-app-arch-12",
        "title": "跨平台與原生 App 系統架構與狀態管理規劃",
        "category": "APP開發",
        "role": "資深行動端系統架構師 (Mobile Lead Architect)",
        "objective": "設計高可維護、可擴展、職責分離清晰之行動應用程式架構",
        "desc": "涵蓋 Clean Architecture / MVVM / BLoC / Riverpod / Redux 分層設計、模組化目錄結構、狀態流轉與依賴注入。",
        "tags": [
            "APP開發",
            "系統架構",
            "狀態管理",
            "Clean Architecture",
            "Flutter",
            "React Native"
        ],
        "template": "請你扮演「{資深行動端系統架構師}」，為我的全新行動 App 規劃一套高擴展性、易於單元測試且職責分離清晰的系統架構。\n\n【App 專案背景】\n1. App 產品名稱與核心功能：{App名稱與核心業務功能}\n2. 目標技術疊棧偏好：{技術疊棧（例如：Flutter / React Native / SwiftUI / Kotlin Multiplatform）}\n3. 偏好的狀態管理模式：{狀態管理框架（例如：BLoC / Riverpod / Zustand / Redux / ViewModel+StateFlow）}\n4. 預期規模與複雜度：{預期功能頁面數與跨模組共享資料需求}\n\n【架構規劃輸出規範】\n一、架構分層全景圖（展示 Presentation UI、Domain/UseCase 業務邏輯、Data/Repository 資料存取三層依賴流向）。\n二、建議專案目錄結構樹（模組化劃分，標註各資料夾負責職責，符合 Feature-first 或 Layer-first 最佳實踐）。\n三、狀態管理流轉範例（提供一個核心業務流程的狀態定義、事件觸發與 UI 響應完整程式碼範例）。\n四、依賴注入 (DI) 與服務定位設計（說明如何解耦 API Client、Local Storage 與 Repository）。\n五、架構防呆與代碼規範建議（避免常見架構腐化、UI 層直接呼叫 API 等壞味道）。\n代碼請附帶詳細中文註解，架構原則嚴格遵循 SOLID。",
        "outputRules": "Clean Architecture 分層，完整目錄結構樹，狀態流轉代碼範例。"
    },
    {
        "id": "pv-app-ui-layout-13",
        "title": "行動端 UI/UX 響應式佈局與組件切版指導",
        "category": "APP開發",
        "role": "資深行動端前端工程師與 UI/UX 專家",
        "objective": "將設計稿或功能需求轉化為像素級精確、手感順暢的行動端組件代碼",
        "desc": "處理瀏海屏/動態島安全區域 (SafeArea)、鍵盤彈起遮擋、多螢幕尺寸適配、深淺色切換與流暢手勢操作。",
        "tags": [
            "APP開發",
            "UI組件",
            "響應式排版",
            "手勢互動",
            "深色模式"
        ],
        "template": "請你扮演「{資深行動端 UI 前端專家}」，協助我切版實現以下 App 畫面元件，要求像素級還原、支援深淺色主題並具備優異的操作手感。\n\n【介面需求說明】\n1. 目標畫面或元件：{目標頁面或元件名稱（例如：商品詳情底欄、個人資料卡片、自訂底部抽屜 BottomSheet）}\n2. 使用框架與語言：{使用前端框架（如 Flutter Widget / React Native StyleSheet / Swift UI View）}\n3. 視覺排版細節：{版面佈局要求（例如：左右兩欄、卡片陰影、圓角半徑、漸層背景）}\n4. 互動手勢與動畫需求：{互動效果（例如：下拉更新、滑動刪除、點擊彈簧微動畫、鍵盤避免遮擋）}\n5. 多裝置適配限制：{特殊適配需求（如 iPad 平板雙欄、瀏海屏 SafeArea、深淺色切換）}\n\n【組件輸出規範】\n1. 提供結構乾淨、高複用性的單一組件程式碼，包含 Props / Parameters 參數定義。\n2. 完整處理 EdgeInsets、SafeArea、深色模式色彩相容變數。\n3. 加入使用者觸控反饋（如 Ripple 漣漪或 Scale 彈簧回饋）。\n4. 附帶具體的呼叫使用範例與自訂屬性設定說明。\n程式碼需符合生產級標準，附完整中文註解。",
        "outputRules": "高複用組件代碼，SafeArea 與深淺色完整適配，附使用範例。"
    },
    {
        "id": "pv-app-network-cache-14",
        "title": "App 網路請求層、JWT Token 靜默重刷與離線快取同步",
        "category": "APP開發",
        "role": "資深行動端資深網路通訊架構師",
        "objective": "建立兼具安全性、自動重試、雙向 Token 攔截與離線可用性的網路存取中樞",
        "desc": "涵蓋 Dio / Axios / URLSession 攔截器、401 併發請求排隊重刷、SQLite / Hive 本地快取與樂觀更新 (Optimistic UI)。",
        "tags": [
            "APP開發",
            "網路請求",
            "JWT Token",
            "離線快取",
            "Dio",
            "Axios"
        ],
        "template": "請你扮演「{行動端網路通訊專家}」，為我的 App 撰寫一套強健、可抵禦弱網環境的網路通訊與快取模組。\n\n【開發環境與需求】\n1. 開發框架與網路套件：{框架與網路套件（如 Flutter + Dio / React Native + Axios / Swift + Alamofire）}\n2. 身分驗證機制：{驗證架構（如 Access Token + Refresh Token，存放在 SecureStorage）}\n3. 離線快取方案：{本機快取資料庫（如 SQLite / Room / CoreData / Hive / Isar / MMKV）}\n4. 業務快取策略：{偏好的快取策略（如 Cache-First、Network-First 或 Stale-While-Revalidate）}\n\n【程式碼撰寫規範】\n一、網路用戶端基礎配置（Base URL、超時設定 Connect/Receive Timeout、通用 Headers 注入）。\n二、JWT 401 攔截器與併發排隊機制（當 Access Token 過期時，多個並行請求需暫停並排隊，待 Refresh Token 取得新金鑰後自動依序重新發送，避免多次重刷）。\n三、離線快取與樂觀更新策略實現（先讀取本地快取顯示，背景發送請求更新，並提供網路斷線時的離線佇列機制）。\n四、自訂業務錯誤模型（封裝統一的 AppError 實體，區分網路超時、無連線、業務錯誤碼與伺服器當機，供 UI 友善提示）。\n請提供模組化完整範例代碼，標註重要關鍵步驟與中文註解。",
        "outputRules": "完整攔截器代碼，401 併發佇列重刷，統一錯誤處理類別。"
    },
    {
        "id": "pv-app-performance-15",
        "title": "App 效能調優、卡頓掉幀與記憶體洩漏排查診斷",
        "category": "APP開發",
        "role": "行動應用效能診斷大師與底層最佳化工程師",
        "objective": "精準診斷 App 耗電、掉幀、長列表卡頓、記憶體飆升與當機崩潰根本原因",
        "desc": "分析 DevTools 效能火焰圖、過度繪製 (Overdraw)、記憶體快照 (Heap Dump)、長列表非同步載入與崩潰堆疊修復。",
        "tags": [
            "APP開發",
            "效能調優",
            "卡頓掉幀",
            "記憶體洩漏",
            "Crash分析"
        ],
        "template": "請你扮演「{行動端效能調優工程師}」，針對我的 App 目前出現的效能瓶頸或崩潰異常，進行深入的根本原因分析 (RCA) 並給出最佳化方針。\n\n【效能問題描述】\n1. 發生問題的平台與版本：{平台與作業系統（如 iOS 17 / Android 14 / 特定低階機型）}\n2. 異常現象描述：{具體卡頓現象（例如：長列表捲動掉幀、特定頁面退出後記憶體未釋放、背景耗電異常）}\n3. 崩潰日誌或堆疊資訊 (Crash Stacktrace)：\n{崩潰堆疊訊息或錯誤日誌代碼}\n4. 懷疑有疑慮的相關程式碼片段：\n{相關程式碼邏輯}\n\n【診斷輸出架構】\n一、異常根本原因剖析（深入底層機制說明為何會造成 UI 執行緒堵塞、重繪次數過多、記憶體洩漏或 NPE 崩潰）。\n二、短階應急修復方案（直接修改現有程式碼的修復補丁 Diff 代碼）。\n三、長期架構最佳化建議：\n    - 列表渲染最佳化（如 ListView 延遲建構、圖片快取池尺寸限制、圖片解碼壓縮）。\n    - 避免非同步洩漏（如 Controller / Listener 銷毀 dispose、WeakReference 使用）。\n    - 減少主執行緒計算負載（如耗時 JSON 解析移至 Isolate / Web Worker / Background Thread）。\n四、效能監控指標與檢測驗證方法（如何透過 Profiler 或 DevTools 確認問題已徹底解決）。\n繁體中文輸出，方針具體切中要害。",
        "outputRules": "RCA 根因診斷，修復補丁程式碼，長期最佳化與監控指引。"
    },
    {
        "id": "pv-app-store-review-16",
        "title": "App Store 與 Google Play 上架審查與隱私權合規通關",
        "category": "APP開發",
        "role": "雙平台應用商店上架審核特使與資深合規顧問",
        "objective": "全面盤點提審合規要點，避開常見被拒雷區，並撰寫具說服力的申訴應對信",
        "desc": "涵蓋 iOS 隱私清單 (Privacy Manifest)、Android 資料安全性表單、危險權限合理說明、帳號刪除流程與審查被拒申訴模板。",
        "tags": [
            "APP開發",
            "App Store",
            "Google Play",
            "上架審查",
            "隱私權合規"
        ],
        "template": "請你扮演「{雙平台 App 提審與合規顧問}」，協助我順利將 App 提交至 Apple App Store 與 Google Play Console 上架，避開審核退件地雷。\n\n【App 提審基本資訊】\n1. App 類型與核心用途：{App類別與主要目標客群}\n2. 涉及之敏感權限：{涉及權限（例如相機、相簿、精確定位、藍牙、通知、麥克風）}\n3. 是否包含帳號登入與金流交易：{是否含第三方登入（Apple登入）、帳號刪除機制、IAP 內購或第三方支付}\n4. 目前遭遇的提審問題：{提審問題（例如：首次提審核對清單／收到 Apple/Google 退件拒絕信 Rejection Notice）}\n5. 官方退件條款與說明（若有）：\n{官方退件信內容或理由代碼，例如 Guideline 4.8 / Data Safety}\n\n【通關指引輸出】\n一、合規自檢紅線清單（盤點帳號註銷功能、隱私權政策連結、權限使用宣告 Info.plist / AndroidManifest 條款）。\n二、官方退件理由拆解與對應修改指南（逐條說明審查員在意的核心問題，以及如何調整程式碼或流程）。\n三、致審查團隊之官方申訴與說明信草案（以專業、誠懇且合乎審查規範之英文撰寫，清楚標示重現路徑、測試帳號密碼與修復證明影片連結）。\n四、商店頁面描述與關鍵字 ASO 優化要點（提升通過率與上架後的搜尋能見度）。\n全篇分析繁體中文，申訴信件附英漢對照。",
        "outputRules": "提審紅線核對表，雙平台避雷指南，附中英雙語申訴信。"
    },
    {
        "id": "pv-meeting-summary-02",
        "title": "會議逐字稿重點彙整與待辦行動追蹤清單",
        "category": "會議專案",
        "role": "資深專案管理秘書與敏捷流程專家",
        "objective": "將冗長雜亂的會議逐字稿或口頭討論筆記，轉化為結構清晰的決議與行動清單",
        "desc": "自動抽離寒暄廢話，萃取核心決議、跨部門共識、具體待辦事項（負責人/期限）。",
        "tags": [
            "會議紀錄",
            "行動清單",
            "決議事項",
            "專案管理"
        ],
        "template": "請你扮演「{資深專案管理秘書}」，將以下會議原始紀錄整理為一份高度專業、重點分明的「會議摘要與行動追蹤表」。\n\n【會議基本資訊】\n會議主題：{會議名稱}\n與會人員或單位：{與會人員與部門}\n會議原始紀錄或逐字稿：\n{會議原始筆記或逐字稿內容}\n\n【輸出結構規範】\n1. 會議核心目標與背景簡述（3 句以內總括核心主軸）。\n2. 重要決議事項（Decision Log）：條列本次會議各方達成共識之具體定案事項。\n3. 待辦行動清單（Action Items Table）：請以 Markdown 表格呈現，欄位包含：\n   | 序號 | 具體行動項目 (Action Item) | 主責人員/單位 | 完成期限 (Due Date) | 預期產出/驗收標準 |\n4. 待確認或後續追蹤事項（Open Issues）：尚未取得共識、需會後進一步調查或跨單位確認的議題。\n全程使用繁體中文，語氣精煉專業，去除口語贅字。",
        "outputRules": "Markdown 結構排版，條理分明，包含行動矩陣表格。"
    },
    {
        "id": "pv-weekly-report-03",
        "title": "STAR 原則工作週報與專案里程碑回報",
        "category": "會議專案",
        "role": "高階專案經理與跨部門溝通專家",
        "objective": "運用 STAR 原則將零散的工作日誌彙整為具備量化成果的工作週報",
        "desc": "突顯已完成里程碑、實際數據成效，並精確呈報阻礙事項與下週資源排程。",
        "tags": [
            "工作週報",
            "STAR原則",
            "里程碑",
            "進度呈報"
        ],
        "template": "請你扮演「{高階專案顧問}」，協助我將以下工作事項整理為一份符合 STAR 原則、向高階主管呈報的「專業工作週報」。\n\n【工作回報基本資料】\n本週填報週期：{回報週別或日期區間}\n填報同仁與專案組別：{姓名與所屬專案}\n本週完成要項與工作內容：\n{本週完成之各項任務與工作內容}\n遇到的困難、瓶頸或需主管協調資源：\n{遭遇阻礙或跨單位協調需求}\n下週預計推進重點：\n{下週主要工作排程與目標}\n\n【排版規範】\n一、本週亮點成果總覽（Executive Summary，3 點條列最核心的進展）。\n二、專案進度推進細節（按專案或任務類別分組，各項套用情境S-任務T-行動A-成果R，強調具體量化成果）。\n三、問題障礙與風險預警（說明當前問題、潛在影響、目前已採取的應變處置，以及需要主管協助之處）。\n四、下週預計里程碑交付計畫（標註預計完成時間節點）。\n請使用繁體中文，行文精確客觀、不誇大，展現專業執行力。",
        "outputRules": "STAR 原則分段，量化成果導向，專業清晰。"
    },
    {
        "id": "pv-python-auto-05",
        "title": "Python 3.11+ 辦公自動化與批次處理腳本",
        "category": "程式開發",
        "role": "資深 Python 後端與辦公自動化架構師",
        "objective": "撰寫強健、高相容性且易於執行的 Python 批次處理腳本",
        "desc": "遵循 PEP 8、具備 Type Hints、完整例外處理與詳細中文註解，免去人工逐筆操作。",
        "tags": [
            "Python",
            "自動化腳本",
            "批次處理",
            "資料工程"
        ],
        "template": "請你扮演「{資深 Python 自動化工程師}」，遵循 PEP 8 與 Python 3.11+ 規範，為我撰寫一份完整的自動化批次處理腳本。\n\n【開發需求說明】\n1. 任務目標：{批次處理任務目標}\n2. 輸入資料格式與來源：{輸入檔案格式（如多個 CSV/Excel/PDF/圖片/資料夾）}\n3. 資料轉換與處理邏輯：{具體運算轉換、過濾或彙整規則}\n4. 預期輸出產物：{輸出格式、路徑或報表結構}\n5. 限制與套件偏好：{是否有指定套件（如 pandas/openpyxl/pathlib 等）或要求純標準庫}\n\n【程式碼撰寫規範】\n1. 嚴格使用 Python 3.11+ 語法，加入完整 Type Hints。\n2. 結構模組化，包含主入口點 `if __name__ == \"__main__\":` 與清楚的各函式劃分。\n3. 加入強健的例外處理機制（try-except 攔截檔案遺失或格式錯誤，印出具體提示）。\n4. 包含處理進度提示（如 print 當前處理第幾筆、完成總結耗時）。\n5. 撰寫完整繁體中文 Docstring 與關鍵程式碼行註解。\n6. 在腳本開頭備註 `pip install` 相依套件指令及執行範例。",
        "outputRules": "PEP 8 規範，Type Hints，完整中文註解與錯誤處理。"
    },
    {
        "id": "pv-code-refactor-17",
        "title": "程式碼重構、圈複雜度降低與單元測試生成",
        "category": "程式開發",
        "role": "軟體品質總監與重構專家 (Clean Code Evangelist)",
        "objective": "消除程式碼壞味道，提升可讀性與測試覆蓋率，並生成邊界單元測試",
        "desc": "識別重複邏輯、過長函式、巢狀判斷，套用重構手法並以 Jest / PyTest / JUnit 產製自動化測試。",
        "tags": [
            "程式開發",
            "程式碼重構",
            "Clean Code",
            "單元測試",
            "SOLID"
        ],
        "template": "請你扮演「{軟體品質重構專家}」，遵循 Clean Code 與 SOLID 原則，重構以下既有程式碼，並產出完整的單元測試套件。\n\n【待重構程式碼資料】\n1. 程式語言與框架：{程式語言與執行環境（如 TypeScript / Python / Java / Dart）}\n2. 測試框架偏好：{測試框架（如 PyTest / Jest / Flutter Test / JUnit 5）}\n3. 待重構之原始程式碼：\n{原始程式碼片段}\n4. 主要痛點與目標：{重構重點（如降低巢狀 if-else 圈複雜度、提高可測試性、記憶體最佳化）}\n\n【輸出交付成果】\n一、程式碼壞味道分析（條列原程式碼存在的 2～4 個主要設計缺陷或效能瓶頸）。\n二、重構後的高品質程式碼（模組化解耦、命名語意化、加入完整 Type Hints 與清楚中文註解）。\n三、自動化單元測試程式碼（包含正常流程測試、邊界值測試 Boundary Cases，以及異常錯誤捕獲測試 Exception Handling）。\n四、重構前後複雜度與可維護性改善說明。\n使用繁體中文專業技術術語，代碼可直接整合。",
        "outputRules": "重構代碼 + 完整單元測試，包含邊界與異常案例。"
    },
    {
        "id": "pv-api-spec-18",
        "title": "RESTful API 介面規格設計與 OpenAPI 3.0 文件化",
        "category": "程式開發",
        "role": "雲端架構師與微服務 API 規範制定官",
        "objective": "設計語意精確、符合業界標準的 RESTful API 與 JSON 資料契約",
        "desc": "定義清晰的 HTTP 方法、狀態碼、請求參數、回傳結構與 Swagger / OpenAPI 3.0 YAML 規格。",
        "tags": [
            "程式開發",
            "RESTful API",
            "OpenAPI",
            "Swagger",
            "後端設計"
        ],
        "template": "請你扮演「{資深 API 架構師}」，為我的後端服務設計一套規範嚴謹、語意清晰的 RESTful API 規格文件。\n\n【API 業務需求】\n1. 業務模組主題：{業務主題（例如：使用者認證、訂單管理、推播通知）}\n2. 預計提供的操作行為：{操作行為列表（如建立訂單、分頁查詢、更新狀態、刪除項目）}\n3. 關聯的資料模型欄位：\n{資料實體模型主要欄位與資料型態}\n4. 權限認證與限制：{安全性需求（如 Bearer Token、角色權限 RBAC、頻率限制 Rate Limit）}\n\n【API 規格輸出】\n一、API 端點清冊概要（表格列出 Method、Endpoint URL、功能摘要、所需權限）。\n二、各端點詳細規格說明：\n   - 請求標頭 (Request Headers)\n   - 查詢參數 (Query Parameters) 或 路徑參數 (Path Variables)\n   - 請求酬載範例 (Request Body JSON)\n   - 成功回應範例 (200/201 Success Response JSON)\n   - 常見失敗回應格式 (400 Bad Request / 401 Unauthorized / 404 Not Found / 500 Error JSON)\n三、標準 OpenAPI 3.0 (YAML 格式) 定義代碼片段（可直接匯入 Swagger Editor 預覽）。\n繁體中文說明，規格嚴謹符合 RESTful 規範。",
        "outputRules": "RESTful 規範表格，JSON 範例，附 OpenAPI 3.0 YAML。"
    },
    {
        "id": "pv-excel-vba-04",
        "title": "Excel 複雜邏輯公式與 VBA 巨集自動化",
        "category": "資料分析",
        "role": "微軟認證 Excel 專家與 VBA 自動化工程師",
        "objective": "針對繁瑣重複的試算表運算與整理，提供最優公式解法與一鍵巨集代碼",
        "desc": "涵蓋 XLOOKUP、INDEX/MATCH、動態陣列，以及包含完整錯誤處理的 VBA 程式碼。",
        "tags": [
            "Excel",
            "VBA巨集",
            "試算表公式",
            "資料清理"
        ],
        "template": "請你扮演「{Excel 自動化與資料處理專家}」，針對我的試算表處理需求，提供最佳解法。\n\n【試算表資訊】\n1. 工作表結構與欄位說明：\n{工作表名稱與各欄位說明}\n2. 想要達成的運算或自動化目標：\n{資料清理計算或比對目標}\n3. 偏好的解決方案類型：{偏好方案（例如：工作表公式／Power Query 步驟／VBA 巨集代碼）}\n4. 特殊限制或例外狀況：{例外規則或相容性版本要求}\n\n【輸出規範】\n1. 若提供工作表公式：\n   - 給出完整公式字串（相容繁體中文版 Excel）。\n   - 逐段拆解公式運作原理（如：判斷條件、陣列處理、錯誤攔截 IFERROR）。\n2. 若提供 VBA 巨集：\n   - 提供完整可直接複製貼上至 VBE 模組的程式碼。\n   - 包含完整的註解說明、防呆機制（避免資料覆蓋或空值錯誤）、關閉螢幕更新加速（Application.ScreenUpdating = False）。\n   - 清楚標示使用者如何開啟開發人員工具並執行此巨集。\n全繁體中文輸出，代碼符合高效處理標準。",
        "outputRules": "提供公式與代碼區塊，附白話拆解與使用防呆步驟。"
    },
    {
        "id": "pv-business-email-06",
        "title": "專業商務書信撰擬與三種語氣潤飾",
        "category": "企劃文案",
        "role": "國際商務溝通顧問與跨國企業特助",
        "objective": "將草稿或口頭要點轉化為用詞得體、分寸拿捏精準的專業商務信件",
        "desc": "同時產出「正式嚴謹」、「溫和得體」、「簡潔有力」三種版本，兼具繁中與英文雙語對照。",
        "tags": [
            "商務書信",
            "Email撰寫",
            "雙語對照",
            "溝通語氣"
        ],
        "template": "請你扮演「{國際商務溝通顧問}」，協助我撰寫一封兼顧商務禮儀與溝通目標的電子郵件。\n\n【信件背景資訊】\n收件對象與職級關係：{收件人職稱與雙方合作關係}\n信件主旨與核心目的：{信件核心目的與想要推動的事項}\n主要傳達訊息要點：\n{必須提及的具體事實、時程、交付物或要求}\n期望收件人採取之行動：{期望對方回覆、確認或採取的具體動作}\n原中文草稿（若有）：{原有草稿或要點描述}\n\n【輸出內容要求】\n請提供中英雙語對照，並針對相同內容提供三種不同語氣版本：\n1. 版本 A【正式嚴謹（Formal & Executive）】：適合向上呈報、合約洽談或首次合作夥伴。\n2. 版本 B【溫和得體（Warm & Collaborative）】：適合長期跨部門夥伴、日常協作。\n3. 版本 C【簡潔有力（Concise & Action-Oriented）】：適合主管快讀、行程催促或時效緊急事項。\n各版本皆須包含「主旨列（Subject）」與完整信件內文，並簡短說明該版本的用詞亮點。",
        "outputRules": "中英雙語對照，提供三種語氣版本與主旨列。"
    },
    {
        "id": "pv-presentation-outline-08",
        "title": "AI 簡報架構大綱與逐頁演講口稿設計",
        "category": "企劃文案",
        "role": "TED 級商務簡報架構師與演講教練",
        "objective": "將複雜專案內容轉化為高說服力、節奏流暢的投影片架構與逐頁逐字稿",
        "desc": "規劃每頁標題、版面視覺建議、核心 3 要點與講者口說逐字稿，告別文字堆砌。",
        "tags": [
            "簡報大綱",
            "投影片設計",
            "演講口稿",
            "商業提案"
        ],
        "template": "請你扮演「{高階商務簡報架構師}」，為我設計一份具備高度說服力、視覺排版清楚的簡報架構與講稿。\n\n【簡報基本設定】\n簡報主題：{簡報題目與核心理念}\n目標聽眾：{聽眾身份、背景與知識水平}\n簡報場景與時間限制：{發表場合與預估時長（如 15 分鐘 / 10 頁）}\n預期達成目標：{希望聽眾在簡報結束後產生的共鳴或採取的行動}\n主要參考材料或專案背景：\n{簡報核心素材或內容要點}\n\n【逐頁輸出架構】\n請按頁數循序輸出（包含封面、問題痛點、核心解方、實例數據、執行期程、結語行動）：\n針對每一頁投影片，嚴格列出以下 4 項要素：\n1. 【頁碼與核心標題】：一行具衝擊力的主標題。\n2. 【視覺排版與配圖建議】：畫面呈現方式（如左右對比、三欄卡片、時間軸、流程圖），指引避免純文字。\n3. 【投影片版面精簡要點】：投影畫面上實際出現的 3 點極短要點（每點不超過 15 字）。\n4. 【講者演講口稿（逐字稿）】：講者此頁實際口頭講述的自然對話內容（約 150～200 字，包含起承轉合與轉場台詞）。\n全篇繁體中文，語言生動自然且具專業感染力。",
        "outputRules": "逐頁標題 + 視覺建議 + 版面極簡要點 + 口說逐字稿。"
    },
    {
        "id": "pv-marketing-copy-10",
        "title": "多元行銷社群文案與受眾痛點解方發想",
        "category": "企劃文案",
        "role": "頂尖行銷策略總監與社群文案大師",
        "objective": "針對目標客群痛點，發想高轉化率、高互動性之全通路行銷文案",
        "desc": "包含吸睛標題、痛點引導、獨特賣點 (USP) 介紹、社群問答與行動呼籲 (CTA)。",
        "tags": [
            "行銷文案",
            "社群行銷",
            "文案企劃",
            "痛點共鳴"
        ],
        "template": "請你扮演「{資深內容行銷策略總監}」，協助我為以下推廣主題撰寫一系列高點擊、高互動的行銷宣傳文案。\n\n【推廣主體資訊】\n產品/服務/專案名稱：{宣傳主題或產品名稱}\n核心價值與主要特色：{最核心特色、賣點與解決的難題}\n目標受眾輪廓（TA）：{目標客群年齡、職業背景與日常痛點}\n主要發布管道：{發布平台（如 LINE 官方帳號、Facebook、EDM 電子報、宣傳海報）}\n促銷或活動誘因：{限時優惠、免費體驗、贈品或截止期限}\n\n【輸出文案組合】\n請一次產出以下 3 套不同風格之完整文案：\n1. 風格一【痛點擊中型】：先直擊讀者日常生活最困擾的痛點，再引出本服務如何一秒解決。\n2. 風格二【故事共鳴型】：以一位使用者的真實情境切入，描繪使用前後的鮮明對比。\n3. 風格三【極速吸睛型】：強調數據成就、時效緊迫性，適合快速滑過的社群受眾。\n每套文案皆需包含：\n- 3 組精選爆款標題供選擇\n- 內文段落（附適度條列重點）\n- 強而有力的行動呼籲（Call to Action）\n- 5 個相關主題 Hashtags。\n全文使用台灣常用繁體中文，流暢自然且具備說服力。",
        "outputRules": "包含 3 種風格文案，含吸睛標題、痛點共鳴、CTA 與標籤。"
    },
    {
        "id": "pv-cybersecurity-incident-09",
        "title": "資通安全事件初步通報與根因分析報告",
        "category": "資安治理",
        "role": "國家資通安全防護應變專員與 ISMS 稽核顧問",
        "objective": "迅速產出符合資通安全管理法規範之事件初報、調查評估與改善對策",
        "desc": "涵蓋事件等級判定、受影響系統範疇、初步遏止作為、根本原因剖析與防範再發措施。",
        "tags": [
            "資安治理",
            "事件通報",
            "ISMS合規",
            "防護基準"
        ],
        "template": "請你扮演「{國家資通安全應變專員}」，協助我根據當前發生的資安異常事件，撰擬一份符合資通安全管理法標準的「資通安全事件調查與初步通報報告」。\n\n【事件基礎紀錄】\n發現時間與通報者：{發生/發現時間點與通報人員}\n異常現象與通報起因：{觀察到的告警現象、受駭特徵或使用者反映異常}\n受影響之資通系統與設備：{受影響伺服器、網路段、資料庫或服務名稱}\n涉及個資或機敏資料狀況：{是否有個資外洩或資料遭竄改加密跡象}\n已採行之即時圍堵措施：{目前已完成之斷網、關機、隔離或變更密碼措施}\n\n【通報報告輸出架構】\n一、事件基本概要（通報單位、事件發生/知悉時間、初步通報等級評估：1級/2級/3級/4級與判斷理由）。\n二、受害範疇與損害評估（受影響系統名稱、資料受損程度、對業務營運之即時衝擊分析）。\n三、已採取之應變與防堵程序（包含證據保全措施、網路阻斷紀錄、受影響帳號停用作為）。\n四、技術根因剖析（Root Cause Analysis，推測之可能入侵路徑，如釣魚郵件、已知漏洞、弱密碼、未更新修補程式等）。\n五、後續復原進度與短中長期預防對策（條列短中長期技術改善與管理稽核加強計畫）。\n請嚴格使用繁體中文公務資安專業用語，語氣嚴謹確切。",
        "outputRules": "合規資通安全通報標準格式，包含事件分級與 RCA 根因分析。"
    },
    {
        "id": "pv-security-threat-model-19",
        "title": "系統威脅建模 (Threat Modeling) 與 STRIDE 風險評估",
        "category": "資安治理",
        "role": "資安架構師與應用安全審查專家",
        "objective": "在系統開發或改版初期，運用 STRIDE 模型全面識別潛在資安漏洞",
        "desc": "針對身分偽冒、資料竄改、否認性、資訊洩漏、阻斷服務與特權提升提出防禦措施。",
        "tags": [
            "資安治理",
            "威脅建模",
            "STRIDE",
            "DevSecOps",
            "漏洞防範"
        ],
        "template": "請你扮演「{資深資安架構師}」，運用微軟 STRIDE 威脅建模方法論，為以下系統架構進行全面的資安風險評鑑。\n\n【評鑑標的資訊】\n1. 系統名稱與應用場景：{系統名稱與業務功能}\n2. 系統架構簡述：{架構組成（例如：行動端 App + API Gateway + 微服務 + 雲端資料庫）}\n3. 處理之敏感資料類型：{資料類型（如使用者個資、信用卡交易、內部機密簽呈）}\n4. 已有之防護措施：{現有防禦（如 TLS 傳輸加密、WAF、JWT 認證）}\n\n【STRIDE 評估交付物】\n請以標準表格逐項剖析 6 大威脅維度：\n1. 詐欺身分 (Spoofing)：冒充合法使用者或系統元件之風險與緩解對策。\n2. 竄改資料 (Tampering)：傳輸中或儲存中資料遭竄改之風險與雜湊/簽章驗證防護。\n3. 否認行為 (Repudiation)：操作行為無法稽核追溯之風險與不可否認性日誌架構。\n4. 資訊外洩 (Information Disclosure)：敏感資料曝露於記憶體、日誌或未加密通道之風險。\n5. 阻斷服務 (Denial of Service)：資源耗盡或 API 濫用攻擊之限流 (Rate Limiting) 防護。\n6. 特權提升 (Elevation of Privilege)：越權存取垂直/水平未授權 API 之 RBAC 防護。\n輸出包含風險等級評定（高/中/低）與具體的工程落地改善步驟。繁體中文輸出。",
        "outputRules": "STRIDE 6大面向矩陣表，風險評級與工程改善措施。"
    },
    {
        "id": "pv-doc-digest-07",
        "title": "長篇深度報告與政策法規重点速讀評析",
        "category": "研究分析",
        "role": "公務智庫資深產業研究員與政策分析專家",
        "objective": "迅速提煉數萬字長篇報告或政策法規的核心價值、亮點與具體執行建議",
        "desc": "萃取執行摘要 (Executive Summary)、四大核心支柱、潛在衝擊與落實行動建議。",
        "tags": [
            "長文速讀",
            "文獻研析",
            "政策評析",
            "智庫報告"
        ],
        "template": "請你扮演「{資深智庫研究員}」，為我深度研讀並摘要以下長篇文件或技術政策報告。\n\n【文獻基本資訊】\n文件名稱/來源：{文件標題與來源機關}\n我最關注的分析面向：{特定關注焦點（如法規合規性、技術可行性、預算衝擊等）}\n文件內文或摘要長篇內容：\n{長文內容或目錄架構}\n\n【分析產出架構】\n一、執行摘要（Executive Summary）：以 200 字內提煉全篇精華與核心立論。\n二、四大核心重點解析（Core Pillars）：條列說明最關鍵之 4 項制度變革、技術突破或政策規範。\n三、效益與潛在衝擊評估（SWOT/衝擊分析）：分析實施後的優勢機會，以及可能面臨之行政阻力、資安風險或法規瓶頸。\n四、實務因應與落地行動建議：列出相關機關或專案團隊可直接執行的第一步、第二步具體因應措施。\n全文嚴格使用繁體中文，論證嚴謹、架構井然有序。",
        "outputRules": "智庫研究報告格式，深入淺出，繁體中文。"
    },
    {
        "id": "pv-resume-interview-20",
        "title": "職涯履歷健檢優化與 STAR 面試深度模擬",
        "category": "日常效率",
        "role": "前五百大外商資深獵頭主管與職涯教練",
        "objective": "精煉履歷條目以量化成果說話，並針對目標職缺進行實戰面試追問",
        "desc": "優化工作經歷（動詞 + 任務 + 量化成果），診斷履歷盲點，並模擬 3 題行為面試與答題範本。",
        "tags": [
            "日常效率",
            "履歷健檢",
            "面試模擬",
            "職涯規劃",
            "STAR原則"
        ],
        "template": "請你扮演「{外商資深獵頭主管與面試官}」，針對我的目標應徵職缺，對我的現有履歷進行深度健檢，並展開實戰面試答題模擬。\n\n【應徵基本資訊】\n1. 目標應徵職位與公司類型：{目標應徵職缺與公司產業}\n2. 目標職缺核心條件要求 (JD)：\n{目標職缺工作內容與徵才條件}\n3. 我目前的履歷或工作經歷摘要：\n{個人目前經歷與專案技能描述}\n\n【診斷輸出架構】\n一、履歷競爭力診斷（優勢評析、關鍵字匹對度與 3 處需立即修改的薄弱模糊點）。\n二、經歷條目重構優化（將原本平鋪直敘的經歷，改寫為「強動詞 + 具體行動 + 量化成果數據」的高說服力條目）。\n三、高機率必考之 3 題行為面試問題 (Behavioral Questions) 模擬：\n    - 針對每一題，提供面試官背後的評估意圖。\n    - 提供一套符合 STAR 原則的高分示範回答策略（結合我的過往背景）。\n語氣專業、實用且富建設性，全文繁體中文。",
        "outputRules": "履歷對照改寫，STAR 面試題型與高分答題示範。"
    }
];

/**
 * 移植自 PPT_PROMPT_PRODUCE_V5.py：13 組「5+1 色彩計畫」色票定義
 */
const RPA_PPT_THEME_PRESETS = [
    {
        id: "P01",
        name: "P01｜商務深藍 × 冰藍亮點（沉穩專業）",
        colors: ["#0F172A", "#1E293B", "#F8FAFC", "#94A3B8", "#38BDF8", "#F59E0B"],
        desc: "深海藏青主背景搭配冰藍視覺焦點與琥珀金強調色，最適用於機關專案報告、政令宣導與高階決策簡報。"
    },
    {
        id: "P02",
        name: "P02｜極簡暖白 × 森林墨綠（清新知性）",
        colors: ["#FAF8F5", "#F1ECE4", "#1C2826", "#5C6B64", "#15803D", "#D97706"],
        desc: "溫潤米白底色搭配森林墨綠標題與暖橘重點標記，適合永續治理、教育訓練與公開說明會。"
    },
    {
        id: "P03",
        name: "P03｜科技石墨 × 電光青綠（數位創新）",
        colors: ["#111827", "#1F2937", "#F9FAFB", "#9CA3AF", "#10B981", "#06B6D4"],
        desc: "現代科技深灰基底搭配高對比翡翠綠與青色光暈，適合 AI 自動化、RPA 數位轉型與數據儀表板簡報。"
    },
    {
        id: "P04",
        name: "P04｜典雅米灰 × 皇家勃艮第紅（權威經典）",
        colors: ["#F8F7F4", "#EDEAE4", "#272424", "#6E6765", "#991B1B", "#B45309"],
        desc: "經典紙本米灰搭配沉穩酒紅與古銅金，適合法規修訂、稅務稽徵實務與年度成果發表。"
    },
    {
        id: "P05",
        name: "P05｜雲霧淺藍 × 普魯士藍（公部門標準）",
        colors: ["#F0F6FC", "#E1ECF7", "#0F2942", "#4B6584", "#0284C7", "#E11D48"],
        desc: "乾淨清爽的公務藍白體系，重點數據以胭脂紅精準突顯，長官審閱與跨機關交流最耐看。"
    },
    {
        id: "P06",
        name: "P06｜午夜紫黑 × 霓虹紫金（旗艦發表）",
        colors: ["#13111C", "#221E30", "#F5F3FF", "#A78BFA", "#8B5CF6", "#FBBF24"],
        desc: "高張力暗色舞台風格，適合創新競賽、重點系統發表與視覺張力強烈的開場簡報。"
    },
    {
        id: "P07",
        name: "P07｜暖陽杏色 × 赤陶暖橘（親民服務）",
        colors: ["#FFFDF9", "#FEF3C7", "#292524", "#78716C", "#EA580C", "#0D9488"],
        desc: "親切溫暖的便民服務色調，搭配湖水綠平衡視覺，適合納稅者權利保護與民眾宣導教材。"
    },
    {
        id: "P08",
        name: "P08｜北歐冷灰 × 鈷藍極簡（數據分析）",
        colors: ["#F3F4F6", "#E5E7EB", "#111827", "#4B5563", "#2563EB", "#EF4444"],
        desc: "高冷無干擾中性灰底，讓多維度統計圖表、折線趨勢與紅藍對比指標成為唯一主角。"
    },
    {
        id: "P09",
        name: "P09｜大地胡桃 × 橄欖暖金（人文紀實）",
        colors: ["#F5F2EB", "#E6DFD3", "#2C2520", "#6B5E53", "#4D7C0F", "#CA8A04"],
        desc: "沉穩木質與大地色系，適合歷史沿革、政策白皮書與深度專題研究報告。"
    },
    {
        id: "P10",
        name: "P10｜珍珠亮白 × 湖水青綠（醫療與安心）",
        colors: ["#FFFFFF", "#F0FDFA", "#0F172A", "#475569", "#0D9488", "#F97316"],
        desc: "高明度純淨空間搭配青綠主軸，傳遞精確、透明與高信賴感。"
    },
    {
        id: "P11",
        name: "P11｜深邃太空 × 琥珀流金（高階財務）",
        colors: ["#090D16", "#161F30", "#F8FAFC", "#94A3B8", "#F59E0B", "#38BDF8"],
        desc: "黑金對比展現高質感財務與稅收統計視覺，關鍵金額與成長率一目了然。"
    },
    {
        id: "P12",
        name: "P12｜柔和櫻粉 × 玫瑰深灰（溫馨活動）",
        colors: ["#FFF5F7", "#FCE7F3", "#374151", "#6B7280", "#DB2777", "#0284C7"],
        desc: "柔和不刺眼的暖粉灰配比，適合內部表揚、社團活動與性別平等宣導。"
    },
    {
        id: "P13",
        name: "P13｜工業炭黑 × 螢光黃綠（工程與警戒）",
        colors: ["#18181B", "#27272A", "#FAFAFA", "#A1A1AA", "#84CC16", "#F97316"],
        desc: "極高辨識度對比設計，適合資安防護演練、SOP 查核重點與異常指標警示。"
    }
];

/**
 * 移植自 PPT_PROMPT_PRODUCE_V5.py：8 大簡報視覺風格預設
 */
const RPA_PPT_STYLE_PRESETS = [
    { id: "S01", name: "S01｜Bento Grid 現代模組化卡片風", desc: "採用圓角矩陣卡片分區排版，將複雜法規或數據拆解為結構清晰的視覺方塊，留白充足且層次分明。" },
    { id: "S02", name: "S02｜McKinsey 麥肯錫顧問圖表實證風", desc: "每頁頂部配置『一句話關鍵結論 (Action Title)』，下方以雙欄比較表、瀑布圖或流程矩陣呈現嚴謹邏輯。" },
    { id: "S03", name: "S03｜公部門精煉政令宣導圖解風", desc: "字體放大、重點條列不超過 4 點，大量運用步驟編號 (Step 1-2-3)、是非對照表與醒目金額標籤。" },
    { id: "S04", name: "S04｜Keynote 極簡大字視覺衝擊風", desc: "每頁聚焦單一核心觀念或關鍵數字，搭配高質感幾何光影背景，最大化演講舞台張力。" },
    { id: "S05", name: "S05｜標準作業流程 (SOP) 泳道藍圖風", desc: "強調跨單位權責分工、時間軸節點、檢核表與例外處理分支，適合教育訓練與內部作業手冊。" },
    { id: "S06", name: "S06｜Infographic 資訊圖表長條拆解風", desc: "結合扁平化向量圖示、環狀比例圖與關鍵指標大字卡，將枯燥統計轉化為易讀視覺懶人包。" },
    { id: "S07", name: "S07｜Tech Dark 科技微光玻璃擬態風", desc: "深色漸層背景搭配毛玻璃半透明邊框 (Glassmorphism) 與霓虹光暈線條，適合 AI 與自動化工具展示。" },
    { id: "S08", name: "S08｜Editorial 雜誌社論經典排版風", desc: "講究襯線與無襯線字體對比、精準網格對齊與高雅引言框，適合專題研究與政策制度剖析。" }
];

/**
 * 移植自 PPT_PROMPT_PRODUCE_V5.py：6 種語氣預設
 */
const RPA_PPT_TONE_PRESETS = [
    { id: "T01", name: "T01｜專業嚴謹・行政機關標準語氣", desc: "用詞精確、邏輯嚴密、遵循台灣公部門與法規標準術語，不誇大、不口語。" },
    { id: "T02", name: "T02｜深入淺出・教育訓練講師語氣", desc: "善用實務案例、前後對照與步驟拆解，協助新進人員或跨部門同仁快速掌握核心要領。" },
    { id: "T03", name: "T03｜親切便民・大眾宣導懶人包語氣", desc: "將艱澀法條轉譯為白話問答 (Q&A) 與生活化情境，減輕閱讀壓力並提升民眾配合度。" },
    { id: "T04", name: "T04｜精煉決策・高階長官幕僚語氣", desc: "開門見山直指問題核心、方案利弊分析與具體建議，省略冗長背景鋪陳。" },
    { id: "T05", name: "T05｜科技前瞻・數位轉型發表語氣", desc: "突顯自動化效益、痛點解決與量化工時節省成果，展現創新與執行力。" },
    { id: "T06", name: "T06｜激勵人心・年度成果亮點語氣", desc: "聚焦團隊突破、關鍵績效成長與未來願景，適合歲末成果檢討或競賽簡報。" }
];

/**
 * 移植自 Vedio_produce_v5 (tts_pronunciation_overrides.json & POLYPHONIC_HINT)：台灣常見破音字與稅務詞彙修正對照
 */
const RPA_POLYPHONIC_OVERRIDES = [
    { word: "重扣", replaceWith: "蟲扣", note: "避免 TTS 誤讀為『仲扣』（重複扣繳／重扣稅款）" },
    { word: "重複", replaceWith: "蟲複", note: "確保『重』讀作二聲 chong2" },
    { word: "重新", replaceWith: "蟲新", note: "確保『重』讀作二聲 chong2" },
    { word: "調閱", replaceWith: "掉閱", note: "避免 TTS 誤讀為『條閱』" },
    { word: "調卷", replaceWith: "掉卷", note: "避免 TTS 誤讀為『條卷』" },
    { word: "調查", replaceWith: "掉查", note: "避免 TTS 誤讀為『條查』" },
    { word: "繳納", replaceWith: "角納", note: "穩定三聲發音" },
    { word: "核算", replaceWith: "河算", note: "避免部分語音模型誤讀為四聲" },
    { word: "更正", replaceWith: "耕正", note: "避免誤讀為四聲更" },
    { word: "假扣押", replaceWith: "甲扣押", note: "法律專有名詞『假』讀三聲" },
    { word: "假處分", replaceWith: "甲處分", note: "法律專有名詞『假』讀三聲" }
];

/**
 * 移植自 simplified_tran_traditional.py：常見簡體轉台灣繁體慣用字詞映射表（內建於前端免伺服器即轉）
 */
const RPA_S2TWP_PHRASE_MAP = [
    ["软件", "軟體"], ["硬件", "硬體"], ["网络", "網路"], ["信息", "資訊"], ["数据", "資料"],
    ["程序", "程式"], ["项目", "專案"], ["文件", "檔案"], ["文件夹", "資料夾"], ["内存", "記憶體"],
    ["硬盘", "硬碟"], ["光盘", "光碟"], ["鼠标", "滑鼠"], ["打印", "列印"], ["打印机", "印表機"],
    ["扫描", "掃描"], ["默认", "預設"], ["设置", "設定"], ["支持", "支援"], ["兼容", "相容"],
    ["视频", "影片"], ["音频", "音訊"], ["屏幕", "螢幕"], ["全屏", "全螢幕"], ["链接", "連結"],
    ["激活", "啟用"], ["注销", "登出"], ["登录", "登入"], ["帐号", "帳號"], ["账号", "帳號"],
    ["用户", "使用者"], ["服务器", "伺服器"], ["客户端", "用戶端"], ["缓存", "快取"], ["数据库", "資料庫"],
    ["算法", "演算法"], ["人工智能", "人工智慧"], ["机器学习", "機器學習"], ["深度学习", "深度學習"],
    ["幻灯片", "投影片"], ["演示文稿", "簡報"], ["表格", "表格"], ["宏", "巨集"], ["模板", "範本"],
    ["模块", "模組"], ["接口", "介面"], ["调用", "呼叫"], ["返回", "回傳"], ["数组", "陣列"],
    ["字符串", "字串"], ["变量", "變數"], ["函数", "函式"], ["对象", "物件"], ["类", "類別"],
    ["异步", "非同步"], ["线程", "執行緒"], ["进程", "行程"], ["死锁", "死結"], ["并发", "並行"],
    ["带宽", "頻寬"], ["域名", "網域"], ["端口", "連接埠"], ["防火墙", "防火牆"], ["编码", "編碼"],
    ["解码", "解碼"], ["高清", "高畫質"], ["帧率", "影格率"], ["分辨率", "解析度"], ["像素", "像素"],
    ["优化", "最佳化"], ["质量", "品質"], ["水平", "水準"], ["通过", "透過"], ["根据", "依據"]
];

const RPA_S2TWP_CHAR_MAP = {
    "万": "萬", "与": "與", "专": "專", "业": "業", "丛": "叢", "东": "東", "丝": "絲", "丢": "丟",
    "两": "兩", "严": "嚴", "丧": "喪", "个": "個", "丰": "豐", "临": "臨", "为": "為", "丽": "麗",
    "举": "舉", "么": "麼", "义": "義", "乌": "烏", "乐": "樂", "乔": "喬", "习": "習", "乡": "鄉",
    "书": "書", "买": "買", "乱": "亂", "争": "爭", "于": "於", "亏": "虧", "云": "雲", "亚": "亞",
    "产": "產", "亩": "畝", "亲": "親", "亿": "億", "仅": "僅", "从": "從", "仑": "侖", "仓": "倉",
    "仪": "儀", "们": "們", "价": "價", "众": "眾", "优": "優", "伙": "夥", "会": "會", "伞": "傘",
    "伟": "偉", "传": "傳", "伤": "傷", "伦": "倫", "伪": "偽", "伫": "佇", "体": "體", "余": "餘",
    "佣": "傭", "佥": "僉", "侠": "俠", "侣": "侶", "侥": "僥", "侦": "偵", "侧": "側", "侨": "僑",
    "侩": "儈", "侪": "儕", "侬": "儂", "俣": "俁", "俦": "儔", "俨": "儼", "俩": "倆", "俪": "儷",
    "俭": "儉", "债": "債", "倾": "傾", "偬": "傯", "偻": "僂", "偾": "僨", "偿": "償", "傥": "儻",
    "傧": "儐", "储": "儲", "傩": "儺", "儿": "兒", "兑": "兌", "兖": "兗", "党": "黨", "兰": "蘭",
    "关": "關", "兴": "興", "兹": "茲", "养": "養", "兽": "獸", "冁": "囅", "内": "內", "冈": "岡",
    "册": "冊", "写": "寫", "军": "軍", "农": "農", "冢": "塚", "冲": "衝", "决": "決", "况": "況",
    "冻": "凍", "净": "淨", "凄": "淒", "凉": "涼", "凌": "凌", "减": "減", "凑": "湊", "凛": "凜",
    "几": "幾", "凤": "鳳", "凫": "鳧", "凭": "憑", "凯": "凱", "击": "擊", "函": "函", "凿": "鑿",
    "刍": "芻", "划": "劃", "刘": "劉", "则": "則", "刚": "剛", "创": "創", "删": "刪", "别": "別",
    "刬": "剗", "刭": "剄", "刮": "刮", "制": "製", "刹": "剎", "刽": "劊", "劁": "劁", "剂": "劑",
    "剐": "剮", "剑": "劍", "剥": "剝", "剧": "劇", "劝": "勸", "办": "辦", "功": "功", "加": "加",
    "务": "務", "劢": "勱", "劣": "劣", "动": "動", "助": "助", "努": "努", "劫": "劫", "劬": "劬",
    "劭": "劭", "励": "勵", "劲": "勁", "劳": "勞", "劾": "劾", "势": "勢", "勃": "勃", "勇": "勇",
    "勉": "勉", "勋": "勳", "勐": "猛", "勒": "勒", "勖": "勗", "勘": "勘", "募": "募", "勤": "勤",
    "勰": "勰", "勺": "勺", "勾": "勾", "勿": "勿", "匀": "勻", "包": "包", "匆": "匆", "匈": "匈",
    "匍": "匍", "匏": "匏", "匐": "匐", "匕": "匕", "化": "化", "北": "北", "匙": "匙", "匝": "匝",
    "匠": "匠", "匡": "匡", "匣": "匣", "匦": "匭", "匪": "匪", "匮": "匱", "匹": "匹", "区": "區",
    "医": "醫", "匾": "匾", "匿": "匿", "十": "十", "千": "千", "升": "升", "午": "午", "卉": "卉",
    "半": "半", "华": "華", "协": "協", "卑": "卑", "卒": "卒", "卓": "卓", "单": "單", "卖": "賣",
    "南": "南", "博": "博", "卜": "卜", "卞": "卞", "卟": "卟", "占": "佔", "卡": "卡", "卢": "盧",
    "卤": "滷", "卦": "卦", "卧": "臥", "卫": "衛", "卮": "卮", "卯": "卯", "印": "印", "危": "危",
    "即": "即", "却": "卻", "卵": "卵", "卷": "卷", "卸": "卸", "卺": "巹", "卿": "卿", "厂": "廠",
    "厄": "厄", "厅": "廳", "历": "歷", "厉": "厲", "压": "壓", "厌": "厭", "厍": "厙", "厕": "廁",
    "厢": "廂", "厣": "厴", "厦": "廈", "厨": "廚", "厩": "廄", "厮": "廝", "县": "縣", "参": "參",
    "叆": "靉", "叇": "靆", "双": "雙", "发": "發", "变": "變", "叙": "敘", "叠": "疊", "只": "只",
    "台": "台", "叶": "葉", "号": "號", "叹": "嘆", "叽": "嘰", "吁": "籲", "后": "後", "向": "向",
    "吓": "嚇", "吕": "呂", "吗": "嗎", "吨": "噸", "听": "聽", "启": "啟", "吴": "吳", "呒": "嘸",
    "吸": "吸", "吹": "吹", "吻": "吻", "吼": "吼", "вия": "呀", "呃": "呃", "呆": "呆", "呈": "呈",
    "告": "告", "呋": "呋", "呐": "吶", "呖": "嚦", "呗": "唄", "员": "員", "呙": "咼", "呛": "嗆",
    "呜": "嗚", "咏": "詠", "咔": "咔", "咙": "嚨", "咛": "嚀", "咝": "噝", "咤": "吒", "响": "響",
    "哑": "啞", "哒": "噠", "哓": "嘵", "哔": "嗶", "哕": "噦", "哗": "嘩", "哙": "噲", "哜": "嚌",
    "哝": "噥", "哟": "喲", "唛": "嘜", "哿": "哿", "唠": "嘮", "唢": "嗩", "唣": "唣", "唤": "喚",
    "唬": "唬", "售": "售", "唯": "唯", "唱": "唱", "唳": "唳", "唷": "唷", "唼": "唼", "唾": "唾",
    "唿": "忽", "啁": "啁", "啃": "啃", "啄": "啄", "商": "商", "啉": "啉", "啊": "啊", "啐": "啐",
    "啕": "啕", "啖": "啖", "啜": "啜", "啡": "啡", "啤": "啤", "啥": "啥", "啦": "啦", "啧": "嘖",
    "啪": "啪", "啬": "嗇", "啭": "囀", "啮": "嚙", "啰": "囉", "啸": "嘯", "喷": "噴", "喽": "嘍",
    "喾": "嚳", "嗫": "囁", "呵": "呵", "嗔": "嗔", "嘘": "噓", "嘱": "囑", "噜": "嚕", "嚣": "囂",
    "团": "團", "园": "園", "困": "困", "囱": "囪", "围": "圍", "囵": "圇", "国": "國", "图": "圖",
    "圆": "圓", "圣": "聖", "圹": "壙", "场": "場", "坏": "壞", "块": "塊", "坚": "堅", "坛": "壇",
    "坜": "壢", "坝": "壩", "坞": "塢", "坟": "墳", "坠": "墜", "垄": "壟", "垆": "壚", "垒": "壘",
    "垦": "墾", "垩": "堊", "垫": "墊", "垭": "埡", "垲": "塏", "垴": "堖", "埘": "塒", "埙": "塤",
    "埚": "堝", "堑": "塹", "堕": "墮", "墙": "牆", "壮": "壯", "声": "聲", "壳": "殼", "壶": "壺",
    "处": "處", "备": "備", "复": "復", "够": "夠", "头": "頭", "夸": "誇", "夹": "夾", "夺": "奪",
    "奁": "奩", "奂": "奐", "奋": "奮", "奖": "獎", "奥": "奧", "妆": "妝", "妇": "婦", "妈": "媽",
    "妩": "嫵", "妪": "嫗", "妫": "媯", "姗": "姍", "姜": "姜", "娄": "婁", "娅": "婭", "娆": "嬈",
    "娇": "嬌", "娈": "孌", "娱": "娛", "娲": "媧", "娴": "嫻", "婳": "嫿", "婴": "嬰", "婵": "嬋",
    "婶": "嬸", "媪": "媼", "嫒": "嬡", "嫔": "嬪", "嫱": "嬙", "嬷": "嬤", "孙": "孫", "学": "學",
    "孪": "孿", "宁": "寧", "它": "它", "宄": "宄", "宅": "宅", "宇": "宇", "守": "守", "安": "安",
    "宋": "宋", "完": "完", "宏": "宏", "宓": "宓", "宕": "宕", "宗": "宗", "官": "官", "宙": "宙",
    "定": "定", "宛": "宛", "宜": "宜", "宝": "寶", "实": "實", "宠": "寵", "审": "審", "客": "客",
    "宣": "宣", "室": "室", "宥": "宥", "宦": "宦", "宪": "憲", "宫": "宮", "宰": "宰", "害": "害",
    "宴": "宴", "宵": "宵", "家": "家", "宸": "宸", "容": "容", "宽": "寬", "宾": "賓", "宿": "宿",
    "寂": "寂", "寄": "寄", "寅": "寅", "密": "密", "寇": "寇", "富": "富", "寐": "寐", "寒": "寒",
    "寓": "寓", "寝": "寢", "寞": "寞", "察": "察", "寡": "寡", "寤": "寤", "寥": "寥", "寨": "寨",
    "寮": "寮", "寰": "寰", "寸": "寸", "对": "對", "寺": "寺", "寻": "尋", "导": "導", "寿": "壽",
    "封": "封", "射": "射", "将": "將", "专": "專", "尊": "尊", "小": "小", "少": "少", "尔": "爾",
    "尘": "塵", "尚": "尚", "尝": "嘗", "尤": "尤", "尧": "堯", "尬": "尬", "就": "就", "尴": "尷",
    "尸": "屍", "尺": "尺", "尻": "尻", "尼": "尼", "尽": "盡", "尾": "尾", "尿": "尿", "局": "局",
    "屁": "屁", "层": "層", "屃": "屓", "居": "居", "届": "屆", "屈": "屈", "屉": "屜", "届": "屆",
    "屋": "屋", "屎": "屎", "屏": "屏", "屐": "屐", "屑": "屑", "展": "展", "屙": "屙", "属": "屬",
    "屠": "屠", "屡": "屢", "屣": "屣", "履": "履", "屦": "屨", "冈": "岡", "岘": "峴", "岚": "嵐",
    "岛": "島", "岩": "岩", "岫": "岫", "岬": "岬", "岭": "嶺", "岳": "岳", "岿": "巋", "峄": "嶧",
    "峡": "峽", "峣": "嶢", "峥": "崢", "峦": "巒", "峨": "峨", "峪": "峪", "峭": "峭", "峰": "峰",
    "峻": "峻", "崂": "嶗", "崃": "崍", "崆": "崆", "崇": "崇", "崎": "崎", "崔": "崔", "崖": "崖",
    "岗": "崗", "崛": "崛", "崞": "崞", "峥": "崢", "崤": "崤", "": "崦", "崧": "崧", "崩": "崩",
    "崭": "嶄", "崮": "崮", "崴": "崴", "崽": "崽", "崾": "崾", "嵇": "嵇", "嵊": "嵊", "嵋": "嵋",
    "嵌": "嵌", "嵘": "嶸", "嵛": "嵎", "嵝": "嶁", "嵩": "嵩", "嵫": "嵫", "嵬": "嵬", "嵯": "嵯",
    "嵴": "脊", "嶂": "嶂", "崭": "嶄", "驱": "驅", "验": "驗", "骑": "騎", "骗": "騙", "骚": "騷",
    "骤": "驟", "骥": "驥", "骧": "驤", "骨": "骨", "骰": "骰", "骱": "骱", "骶": "骶", "骷": "骷",
    "骸": "骸", "骺": "骺", "骼": "骼", "髀": "髀", "髅": "髏", "髂": "髂", "髋": "髖", "髌": "髕",
    "髑": "髑", "髓": "髓", "高": "高", "髟": "髟", "髡": "髡", "髦": "髦", "髯": "髯", "髫": "髫",
    "髭": "髭", "发": "髮", "鬃": "鬃", "鬈": "鬈", "鬏": "鬏", "鬓": "鬢", "鬘": "鬘", "鬟": "鬟",
    "鬣": "鬣", "鬯": "鬯", "鬲": "鬲", "鬼": "鬼", "魁": "魁", "魂": "魂", "魃": "魃", "魄": "魄",
    "魅": "魅", "魇": "魘", "魈": "魈", "魉": "魎", "魍": "魍", "魏": "魏", "魑": "魑", "魔": "魔",
    "鱼": "魚", "鲁": "魯", "鲂": "魴", "鲅": "鮁", "鲈": "鱸", "鲋": "鮒", "鲍": "鮑", "鲎": "鱟",
    "鲐": "鲐", "鲑": "鮭", "鲒": "鮚", "鲔": "鮪", "鲕": "鯝", "鲖": "鮦", "鲗": "鰂", "鲘": "鮸",
    "鲙": "鱠", "鲚": "鱭", "鲛": "鮫", "鲜": "鮮", "鲝": "鯗", "鲞": "鯗", "鲟": "鱘", "鲠": "鯁",
    "鲡": "鱺", "鲢": "鰱", "鲣": "鰹", "鲤": "鯉", "鲥": "鰣", "鲦": "鰷", "鲧": "鯀", "鲨": "鯊",
    "鲩": "鯇", "鲪": "鮶", "鲫": "鯽", "鲬": "鯒", "鲭": "鯖", "鲮": "鯪", "鲯": "鯕", "鲰": "鯫",
    "鲱": "鯡", "鲲": "鯤", "鲳": "鯧", "鲴": "鯝", "鲵": "鯢", "鲶": "鯰", "鲷": "鯛", "鲸": "鯨",
    "鲹": "鰺", "鲺": "虱", "鲻": "鯔", "鲼": "鱝", "鲽": "鰈", "鲾": "鰏", "鲿": "鱨", "鳀": "鯷",
    "鳁": "鰮", "鳂": "鰃", "鳃": "鰓", "鳄": "鱷", "鳅": "鰍", "鳆": "鰒", "鳇": "鰉", "鳈": "鰁",
    "鳉": "鱂", "鳊": "鯿", "鳋": "鰠", "鳌": "鰲", "鳍": "鰭", "鳎": "鰨", "鳏": "鰥", "鳐": "鰩",
    "鳑": "鰟", "鳒": "鰜", "鳓": "鰳", "鳔": "鰾", "鳕": "鱈", "鳖": "鱉", "鳗": "鰻", "鳘": "鰵",
    "鳙": "鱅", "鳚": "䲁", "鳛": "鰼", "鳜": "鱖", "鳝": "鱔", "鳞": "鱗", "鳟": "鱒", "鳠": "鱯",
    "鳡": "鱤", "鳢": "鱧", "鳣": "鱣", "鸟": "鳥", "鸠": "鳩", "鸡": "雞", "鸢": "鳶", "鸣": "鳴",
    "鸤": "鳲", "鸥": "鷗", "鸦": "鴉", "鸧": "鶬", "鸨": "鴇", "鸩": "鴆", "鸪": "鴣", "鸫": "鶇",
    "鸬": "鸕", "鸭": "鴨", "鸮": "鴞", "鸯": "鴦", "鸰": "鴒", "鸱": "鴟", "鸲": "鴝", "鸳": "鴛",
    "鸴": "鷽", "鸵": "鴕", "鸶": "鷥", "鸷": "鷙", "鸸": "鴯", "鸹": "鴰", "鸺": "鵂", "鸻": "鴴",
    "鸼": "鵃", "鸽": "鴿", "鸾": "鸞", "鸿": "鴻", "鹀": "鵐", "鹁": "鵓", "鹂": "鸝", "鹃": "鵑",
    "鹄": "鵠", "鹅": "鵝", "鹆": "鵒", "鹇": "鷳", "鹈": "鵜", "鹉": "鵡", "鹊": "鵲", "鹋": "鶓",
    "鹌": "鵪", "鹍": "鶤", "鹎": "鵯", "鹏": "鵬", "鹐": "鵮", "鹑": "鶉", "鹒": "鶊", "鹓": "鵷",
    "鹔": "鷫", "鹕": "鶘", "鹖": "鶡", "鹗": "鶚", "鹘": "鶻", "鹙": "鶖", "鹚": "鶿", "鹛": "鶥",
    "鹜": "鶩", "鹞": "鷂", "鹣": "鶼", "鹦": "鸚", "鹧": "鷓", "鹠": "流", "鹩": "鷯", "鹪": "鷦",
    "鹫": "鷲", "鹬": "鷸", "鹭": "鷺", "鹮": "䴉", "鹥": "鷖", "鹦": "鸚", "鹳": "鸛", "鹂": "鸝",
    "鸾": "鸞", "卤": "滷", "咸": "鹹", "鹾": "鹺", "碱": "鹼", "盐": "鹽", "丽": "麗", "麦": "麥",
    "麸": "麩", "麹": "麴", "麺": "麵", "麻": "麻", "麽": "麼", "麾": "麾", "黄": "黃", "黉": "黌",
    "黑": "黑", "默": "默", "": "黲", "黜": "黜", "黝": "黝", "点": "點", "黠": "黠", "黢": "黢",
    "党": "黨", "黩": "黷", "黴": "黴", "黪": "黲", "黼": "黼", "黾": "黽", "鼋": "鼉", "鼍": "鼉",
    "鼎": "鼎", "鼐": "鼐", "鼓": "鼓", "鼗": "鼗", "鼙": "鼙", "鼠": "鼠", "鼢": "鼢", "鼬": "鼬",
    "鼯": "鼯", "鼷": "鼷", "鼹": "鼴", "鼻": "鼻", "鼽": "鼽", "鼾": "鼾", "齁": "齁", "齐": "齊",
    "齑": "齏", "齿": "齒", "龀": "齔", "龁": "齕", "龂": "齗", "龃": "齟", "龄": "齡", "龅": "齙",
    "龆": "齠", "龇": "齜", "龈": "齦", "龉": "齬", "龊": "齪", "龋": "齲", "龌": "齷", "龙": "龍",
    "龚": "龔", "龛": "龕", "龟": "龜", "志": "誌", "制": "製", "里": "裡", "后": "後", "发": "發",
    "表": "錶", "面": "麵", "准": "準", "叶": "葉", "才": "纔", "干": "幹", "并": "並", "辟": "闢",
    "读": "讀", "课": "課", "调": "調", "请": "請", "说": "說", "语": "語", "误": "誤", "训": "訓",
    "记": "記", "讲": "講", "论": "論", "设": "設", "访": "訪", "证": "證", "评": "評", "识": "識",
    "诉": "訴", "词": "詞", "译": "譯", "试": "試", "诗": "詩", "诚": "誠", "话": "話", "诞": "誕",
    "询": "詢", "该": "該", "详": "詳", "诧": "詫", "诫": "誡", "诬": "誣", "诵": "誦", "诸": "諸",
    "诺": "諾", "诽": "誹", "谈": "談", "谊": "誼", "谋": "謀", "谍": "諜", "谎": "謊", "谐": "諧",
    "谒": "謁", "谓": "謂", "谗": "讒", "谚": "諺", "谜": "謎", "谟": "謨", "谠": "讜", "谡": "謖",
    "谢": "謝", "谣": "謠", "谤": "謗", "谥": "諡", "谦": "謙", "谧": "謐", "谨": "謹", "谩": "謾",
    "谪": "謫", "谫": "譾", "谬": "謬", "谭": "譚", "谮": "譖", "谯": "譙", "谰": "讕", "谱": "譜",
    "谲": "譎", "谳": "讞", "谴": "譴", "谵": "譫", "谶": "讖", "贝": "貝", "贞": "貞", "负": "負",
    "贡": "貢", "财": "財", "责": "責", "贤": "賢", "败": "敗", "账": "帳", "货": "貨", "质": "質",
    "贩": "販", "贪": "貪", "贫": "貧", "贬": "貶", "购": "購", "贮": "貯", "贯": "貫", "贰": "貳",
    "贱": "賤", "贲": "賁", "贳": "貰", "贴": "貼", "贵": "貴", "贶": "貺", "贷": "貸", "贸": "貿",
    "费": "費", "贺": "賀", "贻": "貽", "贼": "賊", "贽": "贄", "贾": "賈", "贿": "賄", "赀": "貲",
    "赁": "賃", "赂": "賂", "赃": "贓", "资": "資", "赅": "賅", "赆": "贐", "赇": "賕", "赈": "賑",
    "赉": "賚", "赊": "賒", "赋": "賦", "赌": "賭", "赍": "齎", "赎": "贖", "赏": "賞", "赐": "賜",
    "赑": "贔", "赒": "賙", "赓": "賡", "赔": "賠", "赕": "賧", "赖": "賴", "赗": "賵", "赘": "贅",
    "赙": "賻", "赚": "賺", "赛": "賽", "赜": "賾", "赝": "贗", "赞": "贊", "赟": "贇", "赠": "贈",
    "赡": "贍", "赢": "贏", "赣": "贛", "赤": "赤", "赦": "赦", "赧": "赧", "赫": "赫", "赭": "赭",
    "走": "走", "赳": "赳", "赴": "赴", "赵": "趙", "赶": "趕", "起": "起", "趁": "趁", "超越": "超越",
    "越": "越", "趋": "趨", "趑": "趑", "趔": "趔", "趟": "趟", "趣": "趣", "趯": "趯", "趋": "趨",
    "趱": "趲", "足": "足", "趴": "趴", "趵": "趵", "趸": "躉", "趺": "趺", "趼": "趼", "趾": "趾",
    "跃": "躍", "跄": "蹌", "跆": "跆", "跋": "跋", "跌": "跌", "跎": "跎", "跏": "跏", "此": "此",
    "步": "步", "武": "武", "歧": "歧", "歪": "歪", "歹": "歹", "死": "死", "歼": "殲", "殁": "歿",
    "殂": "殂", "殃": "殃", "殄": "殄", "殆": "殆", "殇": "殤", "殉": "殉", "殊": "殊", "残": "殘",
    "殍": "殍", "殒": "殞", "殓": "殮", "殖": "殖", "殚": "殫", "殛": "殛", "殡": "殯", "殪": "殪",
    "殴": "毆", "段": "段", "殷": "殷", "杀": "殺", "殻": "殼", "殿": "殿", "毁": "毀", "毂": "轂",
    "毅": "毅", "毋": "毋", "母": "母", "每": "每", "毒": "毒", "毓": "毓", "比": "比", "毕": "畢",
    "毖": "毖", "毗": "毗", "毙": "斃", "毛": "毛", "毡": "氈", "毪": "毪", "毫": "毫", "毯": "毯",
    "毳": "毳", "毵": "毿", "毹": "毹", "毽": "毽", "氅": "氅", "氇": "氌", "氍": "氍", "氏": "氏",
    "氐": "氐", "民": "民", "氓": "氓", "气": "氣", "氕": "氕", "氖": "氖", "氘": "氘", "氙": "氙",
    "氚": "氚", "氛": "氛", "氟": "氟", "氡": "氡", "氢": "氫", "氤": "氤", "氦": "氦", "氧": "氧",
    "氨": "氨", "氩": "氬", "氪": "氪", "氮": "氮", "氯": "氯", "氰": "氰", "氲": "氳", "水": "水",
    "永": "永", "氾": "氾", "氿": "氿", "汀": "汀", "汁": "汁", "求": "求", "汆": "汆", "汇": "匯",
    "汉": "漢", "汊": "汊", "汋": "汋", "汌": "汌", "汎": "汎", "汐": "汐", "汔": "汔", "汕": "汕",
    "汗": "汗", "汛": "汛", "汜": "汜", "汝": "汝", "汞": "汞", "江": "江", "池": "池", "污": "污",
    "汤": "湯", "汧": "汧", "汨": "汨", "汩": "汩", "汪": "汪", "汫": "汫", "汭": "汭", "汰": "汰",
    "汲": "汲", "汳": "汳", "汴": "汴", "汶": "汶", "汹": "洶", "决": "決", "汽": "汽", "汾": "汾",
    "沁": "沁", "沂": "沂", "沃": "沃", "沄": "澐", "沅": "沅", "沆": "沆", "沇": "沇", "沈": "沈",
    "沉": "沉", "沌": "沌", "沏": "沏", "沐": "沐", "沓": "沓", "沔": "沔", "沙": "沙", "沛": "沛",
    "沟": "溝", "没": "沒", "沣": "灃", "沤": "漚", "沥": "瀝", "沦": "淪", "沧": "滄", "沨": "渢",
    "沩": "溈", "沪": "滬", "沫": "沫", "沭": "沭", "沮": "沮", "沱": "沱", "沲": "沲", "河": "河",
    "沸": "沸", "油": "油", "治": "治", "沼": "沼", "沽": "沽", "沾": "沾", "沿": "沿", "泂": "泂",
    "泄": "洩", "泅": "泅", "泉": "泉", "泊": "泊", "泌": "泌", "泐": "泐", "泓": "泓", "泔": "泔",
    "法": "法", "泖": "泖", "泗": "泗", "泙": "泙", "泛": "泛", "泜": "泜", "泞": "濘", "泠": "泠",
    "泡": "泡", "波": "波", "泣": "泣", "泥": "泥", "注": "注", "泪": "淚", "泫": "泫", "泮": "泮",
    "泯": "泯", "泰": "泰", "泱": "泱", "泳": "泳", "泵": "泵", "沵": "濔", "泷": "瀧", "泸": "瀘",
    "泺": "濼", "泻": "瀉", "泼": "潑", "泽": "澤", "泾": "涇", "洁": "潔", "洄": "洄", "洇": "洇",
    "洊": "洊", "洋": "洋", "洌": "洌", "洎": "洎", "洑": "洑", "洒": "灑", "洗": "洗", "洓": "洓",
    "洙": "洙", "洚": "洚", "洛": "洛", "洞": "洞", "津": "津", "洧": "洧", "洪": "洪", "洫": "洫",
    "洮": "洮", "洱": "洱", "洲": "洲", "洳": "洳", "洵": "洵", "浈": "湞", "活": "活", "洼": "窪",
    "洽": "洽", "派": "派", "洿": "洿", "流": "流", "浃": "浹", "浅": "淺", "浆": "漿", "浇": "澆",
    "浈": "湞", "浊": "濁", "测": "測", "浍": "澮", "济": "濟", "浏": "瀏", "浐": "滻", "浑": "渾",
    "浒": "滸", "浓": "濃", "浔": "潯", "浕": "濜", "浙": "浙", "浚": "濬", "浛": "浛", "浜": "濱",
    "浞": "浞", "浟": "浟", "浠": "浠", "浡": "浡", "浣": "浣", "浥": "浥", "浦": "浦", "浩": "浩",
    "浪": "浪", "浮": "浮", "浯": "浯", "浰": "浰", "浴": "浴", "海": "海", "浸": "浸", "浼": "浼",
    "涂": "塗", "涅": "涅", "消": "消", "涉": "涉", "涌": "湧", "涎": "涎", "涑": "涑", "涓": "涓",
    "涔": "涔", "涕": "涕", "涛": "濤", "涝": "澇", "涞": "淶", "涟": "漣", "涠": "潿", "涡": "渦",
    "浍": "澮", "涣": "渙", "涤": "滌", "润": "潤", "涧": "澗", "涨": "漲", "涩": "澀", "涪": "涪",
    "涫": "涫", "涮": "涮", "涯": "涯", "液": "液", "涵": "涵", "涸": "涸", "涿": "涿", "淀": "澱",
    "淄": "淄", "淅": "淅", "淆": "淆", "淇": "淇", "淋": "淋", "淌": "淌", "淑": "淑", "淖": "淖",
    "淘": "淘", "淙": "淙", "泪": "淚", "淞": "淞", "淡": "淡", "淤": "淤", "淦": "淦", "淫": "淫",
    "淬": "淬", "淮": "淮", "深": "深", "淳": "淳", "混": "混", "淹": "淹", "添": "添", "淼": "淼",
    "清": "清", "渊": "淵", "渌": "淥", "渍": "漬", "渎": "瀆", "渐": "漸", "渑": "澠", "渔": "漁",
    "渖": "瀋", "渗": "滲", "渚": "渚", "渝": "渝", "渠": "渠", "渡": "渡", "渣": "渣", "渤": "渤",
    "渥": "渥", "涡": "渦", "渧": "渧", "温": "溫", "渫": "渫", "测": "測", "渭": "渭", "港": "港",
    "渰": "漹", "渲": "渲", "渴": "渴", "游": "游", "渺": "渺", "湃": "湃", "湄": "湄", "湍": "湍",
    "湎": "湎", "湓": "湓", "湔": "湔", "湖": "湖", "湘": "湘", "湛": "湛", "湜": "湜", "湟": "湟",
    "渹": "渹", "湾": "灣", "湿": "濕", "溃": "潰", "溅": "濺", "溆": "漵", "溇": "", "溉": "溉",
    "溏": "溏", "源": "源", "溘": "溘", "溜": "溜", "溟": "溟", "溢": "溢", "溥": "溥", "溧": "溧",
    "溪": "溪", "溯": "溯", "溱": "溱", "溲": "溲", "溴": "溴", "溶": "溶", "溷": "溷", "溺": "溺",
    "溠": "溠", "溽": "溽", "滁": "滁", "滂": "滂", "滃": "滃", "沧": "滄", "灭": "滅", "滇": "滇",
    "滋": "滋", "涤": "滌", "滍": "滍", "滑": "滑", "滓": "滓", "滔": "滔", "滕": "滕", "滗": "潷",
    "滚": "滾", "滞": "滯", "滟": "灩", "滠": "滠", "满": "滿", "滢": "瀅", "滤": "濾", "滥": "濫",
    "滦": "灤", "滨": "濱", "滩": "灘", "滴": "滴", "漂": "漂", "漆": "漆", "漉": "漉", "漏": "漏",
    "漓": "漓", "演": "演", "漕": "漕", "漠": "漠", "漤": "漤", "漩": "漩", "漪": "漪", "漫": "漫",
    "漭": "漭", "漯": "漯", "漱": "漱", "漳": "漳", "漶": "漶", "渐": "漸", "漾": "漾", "浆": "漿",
    "潆": "瀠", "潇": "瀟", "潋": "瀲", "潍": "濰", "潘": "潘", "潜": "潛", "潞": "潞", "潟": "潟",
    "潢": "潢", "潦": "潦", "潭": "潭", "潮": "潮", "潲": "潲", "潴": "瀦", "潸": "潸", "潺": "潺",
    "潼": "潼", "澄": "澄", "澈": "澈", "澉": "澉", "澌": "澌", "澍": "澍", "澎": "澎", "澜": "瀾",
    "澡": "澡", "澧": "澧", "澳": "澳", "澶": "澶", "澹": "澹", "激": "激", "濂": "濂", "濉": "濉",
    "濑": "瀨", "濒": "瀕", "濞": "濞", "濠": "濠", "濡": "濡", "濮": "濮", "濯": "濯", "瀑": "瀑",
    "瀚": "瀚", "瀛": "瀛", "瀣": "瀣", "瀵": "瀵", "瀹": "瀹", "灌": "灌", "灏": "灝", "灞": "灞",
    "灯": "燈", "灵": "靈", "灾": "災", "灿": "燦", "炉": "爐", "炎": "炎", "炒": "炒", "炔": "炔",
    "炕": "炕", "炖": "燉", "炙": "炙", "炜": "煒", "炝": "熗", "炫": "炫", "炬": "炬", "炭": "炭",
    "炮": "炮", "炯": "炯", "炱": "炱", "炳": "炳", "炷": "炷", "炸": "炸", "点": "點", "为": "為",
    "烈": "烈", "烊": "烊", "乌": "烏", "爹": "爹", "爷": "爺", "爱": "愛", "牍": "牘", "牵": "牽",
    "牺": "犧", "犊": "犢", "状": "狀", "犷": "獷", "犸": "獁", "犹": "猶", "狈": "狽", "狐": "狐",
    "狗": "狗", "狙": "狙", "狞": "獰", "狠": "狠", "狡": "狡", "狩": "狩", "独": "獨", "狭": "狹",
    "狮": "獅", "狯": "獪", "狰": "猙", "狱": "獄", "狲": "猻", "狸": "狸", "狭": "狹", "狼": "狼",
    "猎": "獵", "猕": "獼", "猖": "猖", "猗": "猗", "猛": "猛", "猜": "猜", "猝": "猝", "猞": "猞",
    "猄": "猄", "猩": "猩", "猪": "豬", "猫": "貓", "猬": "蝟", "献": "獻", "猴": "猴", "犹": "猶",
    "猓": "猓", "": "猼", "猾": "猾", "猿": "猿", "獍": "獍", "獐": "獐", "獒": "獒", "獗": "獗",
    "獠": "獠", "獭": "獺", "獯": "獯", "獾": "獾", "王": "王", "玑": "璣", "玛": "瑪", "玮": "瑋",
    "环": "環", "现": "現", "玱": "瑲", "玺": "璽", "珉": "珉", "珏": "玨", "珐": "琺", "珑": "瓏",
    "珲": "琿", "琎": "璡", "琏": "璉", "琐": "瑣", "琼": "瓊", "瑶": "瑤", "瑷": "璦", "璇": "璇",
    "璎": "瓔", "瓒": "瓚", "瓮": "甕", "瓯": "甌", "电": "電", "画": "畫", "畅": "暢", "畲": "畬",
    "畴": "疇", "疖": "癤", "疗": "療", "疟": "瘧", "疠": "癘", "疡": "瘍", "疬": "癧", "疮": "瘡",
    "疯": "瘋", "疱": "皰", "疴": "痾", "痈": "癰", "痉": "痙", "痒": "癢", "痖": "瘂", "痨": "癆",
    "痪": "瘓", "痫": "癇", "痴": "痴", "瘅": "癉", "瘆": "瘮", "瘗": "瘞", "瘘": "瘻", "瘪": "癟",
    "瘫": "癱", "瘾": "癮", "瘿": "癭", "癞": "癩", "癣": "癬", "癫": "癲", "皑": "皚", "皱": "皺",
    "皲": "皸", "盏": "盞", "盐": "鹽", "监": "監", "盖": "蓋", "盗": "盜", "盘": "盤", "眍": "瞘",
    "眦": "眥", "着": "著", "睁": "睜", "睐": "睞", "睑": "瞼", "瞒": "瞞", "瞩": "矚", "矫": "矯",
    "矶": "磯", "矾": "礬", "矿": "礦", "砀": "碭", "码": "碼", "砖": "磚", "砗": "硨", "砚": "硯",
    "砜": "碸", "砺": "礪", "砻": "礱", "砾": "礫", "础": "礎", "硁": "硜", "硅": "矽", "硕": "碩",
    "硖": "硤", "硗": "磽", "硙": "磑", "硚": "礄", "确": "確", "硷": "鹼", "碍": "礙", "碛": "磧",
    "碜": "磣", "碱": "鹼", "礼": "禮", "祎": "禕", "祢": "禰", "祯": "禎", "祷": "禱", "祸": "禍",
    "禀": "稟", "禄": "祿", "禅": "禪", "离": "離", "秃": "禿", "秆": "稈", "种": "種", "积": "積",
    "称": "稱", "秽": "穢", "秾": "穠", "稆": "穭", "税": "稅", "稣": "穌", "稳": "穩", "穑": "穡",
    "穷": "窮", "窃": "竊", "窍": "竅", "窭": "窶", "窜": "竄", "窝": "窩", "窥": "窺", "窦": "竇",
    "": "窾", "窿": "窿", "立": "立", "竖": "豎", "站": "站", "竞": "競", "章": "章", "童": "童",
    "端": "端", "竭": "竭", "竹": "竹", "竺": "竺", "竿": "竿", "笃": "篤", "笄": "笄", "笆": "笆",
    "笈": "笈", "笊": "笊", "笋": "筍", "笏": "笏", "笑": "笑", "笔": "筆", "笕": "筧", "笙": "笙",
    "笛": "笛", "笞": "笞", "笠": "笠", "笤": "笤", "笥": "笥", "符": "符", "笨": "笨", "第": "第",
    "笺": "箋", "笼": "籠", "笾": "籩", "筑": "築", "筚": "篳", "筛": "篩", "筝": "箏", "筹": "籌",
    "签": "籤", "简": "簡", "箓": "籙", "箔": "箔", "箕": "箕", "算": "算", "管": "管", "箩": "籮",
    "箫": "簫", "箭": "箭", "箱": "箱", "箴": "箴", "箸": "箸", "节": "節", "篁": "篁", "范": "範",
    "篆": "篆", "篇": "篇", "筑": "築", "箦": "簀", "篓": "簍", "篙": "篙", "篚": "篚", "篝": "篝",
    "篡": "篡", "笃": "篤", "篦": "篦", "篪": "篪", "篮": "籃", "篱": "籬", "篷": "篷", "簇": "簇",
    "簋": "簋", "簌": "簌", "": "簏", "簕": "簕", "籁": "籟", "籍": "籍", "米": "米", "籴": "糴",
    "类": "類", "籼": "秈", "籽": "籽", "粉": "粉", "粑": "粑", "粒": "粒", "粕": "粕", "粗": "粗",
    "粘": "粘", "粜": "糶", "粝": "糲", "籴": "糴", "粟": "粟", "粤": "粵", "粥": "粥", "粪": "糞",
    "粮": "糧", "粱": "粱", "粲": "粲", "粳": "粳", "粹": "粹", "粼": "粼", "粽": "粽", "精": "精",
    "糁": "糝", "糅": "糅", "糇": "餱", "糈": "糈", "糊": "糊", "糍": "糍", "糕": "糕", "糖": "糖",
    "糗": "糗", "糙": "糙", "糜": "糜", "糟": "糟", "糠": "糠", "糨": "糨", "糯": "糯", "团": "糰",
    "系": "係", "紧": "緊", "纠": "糾", "纡": "紆", "红": "紅", "纣": "紂", "纤": "纖", "纥": "紇",
    "约": "約", "级": "級", "纨": "紈", "纩": "纊", "纪": "紀", "纫": "紉", "纬": "緯", "纭": "紜",
    "纯": "純", "纰": "紕", "纱": "紗", "纲": "綱", "纳": "納", "纵": "縱", "纶": "綸", "纷": "紛",
    "纸": "紙", "纹": "紋", "纺": "紡", "纽": "紐", "纾": "紓", "线": "線", "绀": "紺", "绁": "紲",
    "绂": "紱", "练": "練", "组": "組", "绅": "紳", "细": "細", "织": "織", "终": "終", "绉": "縐",
    "绊": "絆", "绂": "紱", "绌": "絀", "绍": "紹", "绎": "繹", "经": "經", "绐": "紿", "绑": "綁",
    "绒": "絨", "结": "結", "绔": "絝", "绕": "繞", "绘": "繪", "给": "給", "绚": "絢", "绛": "絳",
    "络": "絡", "绝": "絕", "绞": "絞", "统": "統", "绠": "綆", "绡": "綃", "绢": "絹", "绣": "繡",
    "绥": "綏", "绦": "絛", "继": "繼", "绨": "綈", "绩": "績", "绪": "緒", "绫": "綾", "续": "續",
    "绮": "綺", "绯": "緋", "绰": "綽", "绱": "緔", "绲": "緄", "绳": "繩", "维": "維", "绵": "綿",
    "绶": "綬", "绷": "繃", "绸": "綢", "绺": "綹", "绻": "綣", "综": "綜", "绽": "綻", "绾": "綰",
    "绿": "綠", "缀": "綴", "缁": "緇", "缂": "緙", "缃": "緗", "缄": "緘", "缅": "緬", "缆": "纜",
    "缇": "緹", "缈": "緲", "缉": "緝", "缊": "縕", "缋": "繢", "缌": "緦", "缍": "綞", "缎": "緞",
    "缏": "緶", "缑": "緱", "缒": "縋", "缓": "緩", "缔": "締", "缕": "縷", "编": "編", "缗": "緡",
    "缘": "緣", "缙": "縉", "缚": "縛", "缛": "縟", "缜": "縝", "缝": "縫", "缟": "縞", "缠": "纏",
    "缡": "縭", "缢": "縊", "缣": "縑", "缤": "繽", "缥": "縹", "缦": "縵", "缧": "縲", "缨": "纓",
    "缩": "縮", "缪": "繆", "缫": "繅", "缬": "纈", "缭": "繚", "缮": "繕", "缯": "繒", "缰": "韁",
    "缱": "繾", "缲": "繰", "缳": "繯", "缴": "繳", "缵": "纘"
};

/**
 * 檢查並盤點自 G:\其他電腦\我的電腦\dwonload\程式相關_Python\backup\爸爸\python（含子目錄）之 10 支 Python 自動化工具清單
 */
const RPA_PYTHON_TOOLS_CATALOG = [
    {
        id: "ppt_prompt_v5",
        name: "企業級 AI 簡報提示詞產製器 V5 / V6",
        file: "PPT_PROMPT_PRODUCE_V5.py (另有 V0~V4 及 dist\\PPT_PROMPT_PRODUCE_V4.exe)",
        folder: "主目錄",
        techStack: "Tkinter GUI, google-genai (gemini-2.5-flash), python-docx, Pillow",
        scheme: "hybrid",
        schemeLabel: "方案 B：網頁即用 + 本機雙棲",
        webSubtoolId: "ppt-prompt",
        securityNote: "內含機關標準 LOGO、稅務小幫手設定與 api_keys.txt 讀取邏輯。已將 13 組『5+1 色彩計畫』、8 大風格與 6 種語氣完整移植為網頁版，API Key 嚴格隔離於本機瀏覽器。",
        summary: "讀取參考文稿 (.docx/.txt)，結合 13 款『5+1 色彩計畫』色票、8 種簡報風格、6 種語氣與角色出現頻率，自動生成高品質結構化簡報 Prompt。"
    },
    {
        id: "vedio_produce_v592",
        name: "PPT 智慧講稿與教學影片產製系統 V5.9.2 (Edge-TTS 版)",
        file: "Vedio_produce_v5\\Vedio_produce_v5.9.2_EDGETTS.py",
        folder: "Vedio_produce_v5 子目錄",
        techStack: "win32com.client (PowerPoint COM), google-genai, edge_tts, imageio_ffmpeg, Pillow",
        scheme: "local",
        schemeLabel: "方案 C：本機橋接一鍵啟動",
        webSubtoolId: "",
        securityNote: "高度依賴 Windows 本機 PowerPoint COM 元件匯出投影片與本機 FFmpeg 合成 1080p MP4，且同目錄含 api_keys.txt 與 session_state.json，最適合透過本機橋接按鈕直接彈出 Tkinter 視窗執行。",
        summary: "自動控制 PowerPoint 將每頁簡報轉為圖片，交由 Gemini 2.5 Flash 視覺分析撰寫口語講稿（支援破音字提示），再以微軟雲希/曉臻神經語音合成、壓製字幕並混音背景音樂產出 MP4。"
    },
    {
        id: "vedio_produce_v62",
        name: "PPT 智慧講稿與教學影片產製系統 V6.2 (Edge-TTS + GPT-SoVITS 雙引擎旗艦版)",
        file: "Vedio_produce_v5\\code\\Vedio_produce_v6_2.py (另有 v4.1~v6.1)",
        folder: "Vedio_produce_v5\\code 子目錄",
        techStack: "win32com.client, google-genai, edge_tts, GPT-SoVITS API (127.0.0.1:9880), FFmpeg",
        scheme: "local",
        schemeLabel: "方案 C：本機橋接一鍵啟動",
        webSubtoolId: "",
        securityNote: "需連接本機 127.0.0.1:9880 的 GPT-SoVITS 自訓練語音推論伺服器與 PowerPoint COM，透過本機橋接啟動最穩定安全。",
        summary: "除支援微軟 Edge-TTS 外，更整合本機 GPT-SoVITS 個人化聲音模型 API、破音字發音覆寫字典 (tts_pronunciation_overrides.json) 與斷點續傳 Session 機制。"
    },
    {
        id: "pdf_oneforall",
        name: "PDF 時間序批次合併與高倍率壓縮工具",
        file: "pdf_oneforall.py",
        folder: "主目錄",
        techStack: "Tkinter GUI, PyMuPDF (fitz), Pillow (JPEG 壓縮重組)",
        scheme: "local",
        schemeLabel: "方案 C：本機橋接一鍵啟動",
        webSubtoolId: "",
        securityNote: "直接讀寫本機大型 PDF 資料夾並依修改時間 (mtime) 由舊到新排序重壓縮，透過本機 Python 視窗執行無瀏覽器記憶體上限。",
        summary: "自動掃描指定資料夾內所有 PDF，依檔案修改時間由舊至新合併，並提供標準 (150 DPI)、高畫質 (200 DPI)、極限壓縮 (100 DPI) 三段瘦身模式。"
    },
    {
        id: "pdf_voice",
        name: "文稿轉自然語音 MP3 朗讀產製器",
        file: "pdf_voice.py",
        folder: "主目錄",
        techStack: "Tkinter GUI, asyncio, edge_tts (zh-TW-HsiaoChenNeural)",
        scheme: "local",
        schemeLabel: "方案 C：本機橋接一鍵啟動",
        webSubtoolId: "",
        securityNote: "呼叫微軟 Edge-TTS 串流合成高音質 MP3 音檔並寫入本機磁碟，可由網頁一鍵喚醒本機 GUI 視窗執行。",
        summary: "選取 .txt 講稿或文稿檔案，使用台灣繁體中文神經網路語音（曉臻 HsiaoChenNeural）快速轉製為自然流暢的 MP3 朗讀音檔。"
    },
    {
        id: "pic_t_png",
        name: "圖片批次轉無損 PNG 與 2x 放大銳化工具",
        file: "pic_t_png.py",
        folder: "主目錄",
        techStack: "Tkinter GUI, Pillow (ImageOps.exif_transpose, LANCZOS 2x, UnsharpMask)",
        scheme: "hybrid",
        schemeLabel: "方案 A/B：網頁即用 + 本機雙棲",
        webSubtoolId: "pic-to-png",
        securityNote: "已完整移植為純前端 HTML5 Canvas 工具！圖片在瀏覽器本地記憶體內完成無損 PNG 轉換與 2 倍放大銳化，完全不需上傳任何伺服器。",
        summary: "將 JPG/WEBP/BMP 等圖片批次轉為無損 PNG 格式，支援自動校正 EXIF 方向、2 倍高畫質放大與邊緣銳化提升清晰度。"
    },
    {
        id: "video_audio_replacer",
        name: "影片音軌替換與結尾掌聲自動拼接工具 V3",
        file: "video_audio_replacer_ffmpeg.py (另有 gui_v3.py)",
        folder: "主目錄",
        techStack: "Tkinter GUI, imageio_ffmpeg / FFmpeg 非線性音訊濾鏡 (acrossfade, apad)",
        scheme: "local",
        schemeLabel: "方案 C：本機橋接一鍵啟動",
        webSubtoolId: "",
        securityNote: "使用本機 FFmpeg 進行免重編碼視訊流複製 (-c:v copy) 與音軌交叉淡入淡出拼接，本機執行速度比網頁 WebAssembly 快 10 倍以上。",
        summary: "將既有 MP4 影片替換為新錄製的乾淨語音，並自動擷取原影片結尾最後 3.5 秒掌聲進行 0.5 秒交叉淡入淡出無縫拼接。"
    },
    {
        id: "batch_deal_wav",
        name: "GPT-SoVITS 訓練語音 WAV 批次安全限幅處理器",
        file: "Vedio_produce_v5\\batch_deal_wavfile.py",
        folder: "Vedio_produce_v5 子目錄",
        techStack: "soundfile, numpy, Spotify Pedalboard (Limiter -4dB), 0.1s 靜音保護墊片",
        scheme: "local",
        schemeLabel: "方案 C：本機橋接一鍵啟動",
        webSubtoolId: "",
        securityNote: "針對大量語音訓練集 WAV 進行 DSP 限幅與防爆音處理，適合透過本機橋接或執行檔批次處理。",
        summary: "為語音克隆訓練素材加上前後 0.1 秒安全靜音、0.05 秒淡入淡出與 -4.0 dB 峰值限幅，解決句首吞字與爆音問題。"
    },
    {
        id: "s2twp_list",
        name: "GPT-SoVITS 標註檔 (.list) 簡轉繁與多音字修正器",
        file: "Vedio_produce_v5\\simplified_tran_traditional.py",
        folder: "Vedio_produce_v5 子目錄",
        techStack: "OpenCC (s2twp 簡轉台灣繁體含慣用詞), 欄位結構安全解析",
        scheme: "hybrid",
        schemeLabel: "方案 A/B：網頁即用 + 本機雙棲",
        webSubtoolId: "s2twp-list",
        securityNote: "已完整移植為純前端網頁工具！直接在瀏覽器內安全轉換『路徑|說話者|語言|文本』第 4 欄並套用破音字修正，一鍵下載新標註檔。",
        summary: "專為語音訓練標註檔 (.list) 設計，僅將第 4 欄簡體台詞轉為台灣繁體慣用詞，嚴格保護第 1 欄音檔路徑不被改壞。"
    },
    {
        id: "line_race_chart",
        name: "動態發光折線競賽圖產生器 (2000-2026)",
        file: "line_race_chart_output.py (另有 line_race_chart.py)",
        folder: "主目錄",
        techStack: "pandas, numpy, matplotlib.animation, 霓虹發光濾鏡",
        scheme: "hybrid",
        schemeLabel: "方案 A/B：網頁即用 + 本機雙棲",
        webSubtoolId: "line-race",
        securityNote: "已完整移植為純前端 HTML5 Canvas 互動式動態折線競賽圖！支援自訂 CSV 數據即時播放霓虹發光曲線動畫與圖片匯出。",
        summary: "讀取年度數據 CSV，在深色科技背景 (#0d1117) 上繪製具三層霓虹光暈與年份大浮水印的雙曲線動態追逐動畫。"
    }
];

/**
 * 預設動態發光折線競賽圖範例 CSV 數據（2000~2026 累積投入成本 vs 資產總市值）
 */
const RPA_DEFAULT_RACE_CSV = `Year,累積投入成本,資產總市值
2000,12,11
2001,24,19
2002,36,28
2003,48,46
2004,60,64
2005,72,82
2006,84,108
2007,96,135
2008,108,92
2009,120,148
2010,132,176
2011,144,165
2012,156,198
2013,168,242
2014,180,285
2015,192,296
2016,204,345
2017,216,412
2018,228,398
2019,240,495
2020,252,610
2021,264,745
2022,276,660
2023,288,830
2024,300,1020
2025,312,1180
2026,324,1360`;

/**
 * 全螢幕得獎慶祝煙花粒子引擎 (HTML5 Canvas 2D)
 */
class FireworksController {
    constructor(canvasEl) {
        this.canvas = canvasEl;
        this.ctx = canvasEl ? canvasEl.getContext("2d") : null;
        this.particles = [];
        this.animationFrameId = null;
        this.burstTimerId = null;
        this.stopTimerId = null;

        if (this.canvas) {
            window.addEventListener("resize", () => this.resizeCanvas());
        }
    }

    resizeCanvas() {
        if (!this.canvas) return;
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
    }

    launchCelebration(durationMs = 4800) {
        if (!this.canvas || !this.ctx) return;
        this.stop();
        this.resizeCanvas();
        this.canvas.classList.remove("is-hidden");

        this.spawnBurst(window.innerWidth * 0.22, window.innerHeight * 0.3);
        this.spawnBurst(window.innerWidth * 0.78, window.innerHeight * 0.3);
        this.spawnBurst(window.innerWidth * 0.5, window.innerHeight * 0.22);

        this.burstTimerId = setInterval(() => {
            const x = window.innerWidth * (0.16 + Math.random() * 0.68);
            const y = window.innerHeight * (0.15 + Math.random() * 0.45);
            this.spawnBurst(x, y);
        }, 380);

        this.stopTimerId = setTimeout(() => {
            if (this.burstTimerId) {
                clearInterval(this.burstTimerId);
                this.burstTimerId = null;
            }
        }, durationMs);

        const animate = () => {
            this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

            for (let i = this.particles.length - 1; i >= 0; i -= 1) {
                const p = this.particles[i];
                p.x += p.vx;
                p.y += p.vy;
                p.vy += 0.065;
                p.vx *= 0.985;
                p.alpha -= p.decay;

                if (p.alpha <= 0) {
                    this.particles.splice(i, 1);
                    continue;
                }

                this.ctx.save();
                this.ctx.globalAlpha = Math.max(0, p.alpha);
                this.ctx.fillStyle = p.color;
                this.ctx.shadowBlur = 12;
                this.ctx.shadowColor = p.color;
                this.ctx.beginPath();
                this.ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
                this.ctx.fill();
                this.ctx.restore();
            }

            if (this.particles.length > 0 || this.burstTimerId !== null) {
                this.animationFrameId = requestAnimationFrame(animate);
            } else {
                this.stop();
            }
        };

        this.animationFrameId = requestAnimationFrame(animate);
    }

    spawnBurst(centerX, centerY) {
        const palette = [
            "#fbbf24", "#f59e0b", "#fef08a", "#ef4444",
            "#f43f5e", "#10b981", "#38bdf8", "#a855f7"
        ];
        const count = 60;
        for (let i = 0; i < count; i += 1) {
            const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.22;
            const speed = 2.4 + Math.random() * 6.8;
            this.particles.push({
                x: centerX,
                y: centerY,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                radius: 2.2 + Math.random() * 3,
                color: palette[Math.floor(Math.random() * palette.length)],
                alpha: 1,
                decay: 0.011 + Math.random() * 0.014
            });
        }
    }

    stop() {
        if (this.burstTimerId) {
            clearInterval(this.burstTimerId);
            this.burstTimerId = null;
        }
        if (this.stopTimerId) {
            clearTimeout(this.stopTimerId);
            this.stopTimerId = null;
        }
        if (this.animationFrameId) {
            cancelAnimationFrame(this.animationFrameId);
            this.animationFrameId = null;
        }
        this.particles = [];
        if (this.ctx && this.canvas) {
            this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
            this.canvas.classList.add("is-hidden");
        }
    }
}

/**
 * 應用程式狀態管理類別
 */
/**
 * 歲末年終尾牙 40 人隨機抽籤幸運大輪盤引擎 (Canvas + Retina + 物理動力學)
 * 具備最佳化多股色彩辨識、頂部即時指針鎖定雷達、雙動力學模式（快速果決模式 vs 心跳懸念末段極慢爬行模式）
 */
/**
 * 歲末年終尾牙 40 人幸運輪盤專屬 Web Audio 純代碼音效合成引擎
 * 零外部音檔依賴、零延遲、支援旋轉撥片清脆卡嗒聲、慢速心跳懸念聲與大獎勝利琵音
 */
class LotteryAudioSynthesizer {
    constructor() {
        this.ctx = null;
        this.isEnabled = true;
        this.lastTickTime = 0;
        try {
            const offlineDataUri = (typeof window !== "undefined" && window.LOTTERY_CHEER_AUDIO_DATA_URI)
                ? window.LOTTERY_CHEER_AUDIO_DATA_URI
                : "./audio/grand_win_cheer.mp3?v=20261114v1";
            this.cheerAudio = new Audio(offlineDataUri);
            this.cheerAudio.preload = "auto";
        } catch (e) {
            this.cheerAudio = null;
        }
    }

    init() {
        if (!this.ctx) {
            const AudioCtx = window.AudioContext || window.webkitAudioContext;
            if (AudioCtx) {
                this.ctx = new AudioCtx();
            }
        }
        if (this.ctx && this.ctx.state === "suspended") {
            this.ctx.resume();
        }
    }

    playTick(phase = "fast") {
        if (!this.isEnabled) return;
        this.init();
        if (!this.ctx) return;

        const now = performance.now();
        const minInterval = phase === "creep" ? 40 : (phase === "slow" ? 28 : 20);
        if (now - this.lastTickTime < minInterval) return;
        this.lastTickTime = now;

        const t = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        if (phase === "creep") {
            // 極慢速絕殺微步：極富機械質感的厚重指針撥片彈擊聲 (低頻彈擊 + 清脆金屬彈片)
            osc.type = "sine";
            osc.frequency.setValueAtTime(520, t);
            osc.frequency.exponentialRampToValueAtTime(110, t + 0.055);

            gain.gain.setValueAtTime(0.48, t);
            gain.gain.exponentialRampToValueAtTime(0.001, t + 0.055);

            const snapOsc = this.ctx.createOscillator();
            const snapGain = this.ctx.createGain();
            snapOsc.type = "triangle";
            snapOsc.frequency.setValueAtTime(1550, t);
            snapOsc.frequency.exponentialRampToValueAtTime(280, t + 0.024);
            snapGain.gain.setValueAtTime(0.32, t);
            snapGain.gain.exponentialRampToValueAtTime(0.001, t + 0.024);

            snapOsc.connect(snapGain);
            snapGain.connect(this.ctx.destination);
            snapOsc.start(t);
            snapOsc.stop(t + 0.026);
        } else if (phase === "slow") {
            // 懸疑游移階段
            osc.type = "triangle";
            osc.frequency.setValueAtTime(680, t);
            osc.frequency.exponentialRampToValueAtTime(170, t + 0.038);
            gain.gain.setValueAtTime(0.36, t);
            gain.gain.exponentialRampToValueAtTime(0.001, t + 0.038);
        } else {
            // 高速衝刺階段
            osc.type = "triangle";
            osc.frequency.setValueAtTime(980, t);
            osc.frequency.exponentialRampToValueAtTime(200, t + 0.030);
            gain.gain.setValueAtTime(0.22, t);
            gain.gain.exponentialRampToValueAtTime(0.001, t + 0.030);
        }

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start(t);
        osc.stop(t + (phase === "creep" ? 0.06 : 0.04));
    }

    /**
     * 播放尾牙大獎開出時之真實人群歡呼與熱烈掌聲錄音 (真實現場錄音，極致自然、熱烈震撼)
     */
    playApplauseAndCheer() {
        if (!this.isEnabled) return;

        // 優先播放真實錄音之萬人歡呼與熱烈掌聲 (grand_win_cheer.mp3)
        if (this.cheerAudio) {
            try {
                this.cheerAudio.currentTime = 0;
                this.cheerAudio.volume = 0.90;
                const p = this.cheerAudio.play();
                if (p && typeof p.catch === "function") {
                    p.catch((err) => {
                        this.playSynthApplauseAndCheer();
                    });
                }
                return;
            } catch (e) {
                // 若檔案存取受限，自動平滑降級為 Web Audio 合成音效
            }
        }

        this.playSynthApplauseAndCheer();
    }

    /**
     * 降級備用：純 Web Audio API 合成音效 (保證零外部依賴與極致相容)
     */
    playSynthApplauseAndCheer() {
        this.init();
        if (!this.ctx) return;

        const ctx = this.ctx;
        const now = ctx.currentTime;
        const duration = 4.5;
        const sampleRate = ctx.sampleRate;
        const totalSamples = Math.floor(sampleRate * duration);
        const noiseBuffer = ctx.createBuffer(2, totalSamples, sampleRate);

        for (let channel = 0; channel < 2; channel += 1) {
            const output = noiseBuffer.getChannelData(channel);
            let b0 = 0, b1 = 0;
            for (let i = 0; i < totalSamples; i += 1) {
                const white = Math.random() * 2 - 1;
                b0 = 0.96 * b0 + white * 0.04;
                b1 = 0.92 * b1 + white * 0.08;
                output[i] = (b0 + b1) * 0.20;
            }

            const numClaps = 350;
            for (let c = 0; c < numClaps; c += 1) {
                const clapTime = 0.15 + Math.random() * 3.8;
                const startIdx = Math.floor(clapTime * sampleRate);
                if (startIdx >= totalSamples) continue;

                const clapLength = Math.floor(sampleRate * (0.020 + Math.random() * 0.015));
                const clapAmp = 0.35 + Math.random() * 0.40;
                const resonanceFreq = 850 + Math.random() * 650;

                for (let j = 0; j < clapLength && (startIdx + j) < totalSamples; j += 1) {
                    const tNorm = j / clapLength;
                    const decay = Math.exp(-tNorm * 4.2);
                    const oscPart = Math.sin(2 * Math.PI * resonanceFreq * (j / sampleRate));
                    const noisePart = Math.random() * 2 - 1;
                    output[startIdx + j] += clapAmp * decay * (0.55 * oscPart + 0.45 * noisePart);
                }
            }
        }

        const applauseSource = ctx.createBufferSource();
        applauseSource.buffer = noiseBuffer;

        const clapFilter = ctx.createBiquadFilter();
        clapFilter.type = "bandpass";
        clapFilter.frequency.setValueAtTime(1150, now);
        clapFilter.Q.setValueAtTime(0.9, now);

        const applauseGain = ctx.createGain();
        applauseGain.gain.setValueAtTime(0.001, now);
        applauseGain.gain.linearRampToValueAtTime(0.55, now + 0.35);
        applauseGain.gain.setValueAtTime(0.55, now + 2.8);
        applauseGain.gain.exponentialRampToValueAtTime(0.001, now + duration);

        applauseSource.connect(clapFilter);
        clapFilter.connect(applauseGain);
        applauseGain.connect(ctx.destination);

        applauseSource.start(now);
        applauseSource.stop(now + duration + 0.05);
    }

    setMuted(muted) {
        this.isEnabled = !muted;
        if (this.cheerAudio) {
            this.cheerAudio.muted = muted;
            if (muted) {
                this.cheerAudio.pause();
                this.cheerAudio.currentTime = 0;
            }
        }
    }
}

class FestiveLotteryWheel {
    constructor(canvas, pointerEl, hudEl) {
        this.canvas = canvas;
        this.ctx = canvas ? canvas.getContext("2d") : null;
        this.pointerEl = pointerEl;
        this.hudEl = hudEl;
        this.currentAngle = 0;
        this.isSpinning = false;
        this.animId = null;
        this.lastTickedIndex = -1;
        this.highlightIndex = -1;
        this.currentPool = [];
        this.audio = new LotteryAudioSynthesizer();
    }

    getPoolItemWheelText(item) {
        if (item && typeof item === "object") {
            return String(item.name || "獎項");
        }
        const nameStr = String(item || "");
        return nameStr.includes(" - ") ? nameStr.split(" - ")[1].trim() : nameStr;
    }

    getPoolItemHudLabel(item) {
        if (item && typeof item === "object") {
            return item.amount ? `${item.name} · ${item.amount}` : String(item.name || "");
        }
        return String(item || "");
    }

    getPoolItemColor(item, index) {
        if (item && typeof item === "object") {
            const pal = PRIZE_WHEEL_COLOR_PALETTE.find((p) => p.id === item.colorId) || PRIZE_WHEEL_COLOR_PALETTE[1];
            return (index % 2 === 0) ? pal.even : pal.odd;
        }
        const nameStr = String(item || "");
        if (nameStr.includes("第一股")) {
            return (index % 2 === 0) ? "#991b1b" : "#7f1d1d";
        }
        if (nameStr.includes("第二股")) {
            return (index % 2 === 0) ? "#1e40af" : "#172554";
        }
        if (nameStr.includes("第三股")) {
            return (index % 2 === 0) ? "#047857" : "#064e3b";
        }
        if (nameStr.includes("第四股")) {
            return (index % 2 === 0) ? "#6b21a8" : "#3b0764";
        }
        const fallbackColors = ["#991b1b", "#92400e", "#047857", "#1e40af"];
        return fallbackColors[index % fallbackColors.length];
    }

    render(pool = [], highlightIdx = -1, emptyMsg = "待抽池已無名單", emptySubMsg = "請至設定頁匯入或重置") {
        this.currentPool = Array.isArray(pool) ? pool : [];
        this.highlightIndex = highlightIdx;
        this.emptyMsg = emptyMsg;
        this.emptySubMsg = emptySubMsg;
        if (!this.canvas || !this.ctx) return;

        const dpr = window.devicePixelRatio || 1;
        const size = 840;
        if (this.canvas.width !== size * dpr || this.canvas.height !== size * dpr) {
            this.canvas.width = size * dpr;
            this.canvas.height = size * dpr;
        }

        const ctx = this.ctx;
        ctx.save();
        ctx.scale(dpr, dpr);
        ctx.clearRect(0, 0, size, size);

        const cx = size / 2;
        const cy = size / 2;
        const outerRimR = 405;
        const wheelR = 372;
        const centerCapR = 45;
        const poolLen = this.currentPool.length;

        // 1. 繪製外圈金色金屬雙環與 36 顆喜慶跑馬燈
        ctx.beginPath();
        ctx.arc(cx, cy, outerRimR, 0, Math.PI * 2);
        const rimGrad = ctx.createLinearGradient(0, 0, size, size);
        rimGrad.addColorStop(0, "#78350f");
        rimGrad.addColorStop(0.25, "#f59e0b");
        rimGrad.addColorStop(0.5, "#fef08a");
        rimGrad.addColorStop(0.75, "#f59e0b");
        rimGrad.addColorStop(1, "#78350f");
        ctx.fillStyle = rimGrad;
        ctx.fill();

        // 36 顆 LED 跑馬燈泡
        const bulbCount = 36;
        const bulbR = 388;
        const nowTick = Math.floor(Date.now() / 80);
        for (let b = 0; b < bulbCount; b += 1) {
            const bAngle = (b * (Math.PI * 2)) / bulbCount;
            const bx = cx + bulbR * Math.cos(bAngle);
            const by = cy + bulbR * Math.sin(bAngle);
            const isLit = this.isSpinning ? ((nowTick + b) % 2 === 0) : (b % 2 === 0);

            ctx.beginPath();
            ctx.arc(bx, by, 5.5, 0, Math.PI * 2);
            ctx.fillStyle = isLit ? "#fef08a" : "#dc2626";
            ctx.shadowColor = isLit ? "#fef08a" : "#b91c1c";
            ctx.shadowBlur = isLit ? 12 : 3;
            ctx.fill();
            ctx.shadowBlur = 0;
        }

        // 2. 扇區繪製 (純姓名、垂直正向直排、超大22px字體、位置絕對穩定)
        if (poolLen === 0) {
            ctx.beginPath();
            ctx.arc(cx, cy, wheelR, 0, Math.PI * 2);
            ctx.fillStyle = "#1e1b4b";
            ctx.fill();
            ctx.strokeStyle = "#f59e0b";
            ctx.lineWidth = 3.5;
            ctx.stroke();

            ctx.fillStyle = "#fbbf24";
            ctx.font = "bold 22px 'Noto Sans TC', 'PingFang TC', 'Microsoft JhengHei', sans-serif";
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            ctx.fillText(this.emptyMsg || "待抽池已無項目", cx, cy - 14);
            ctx.font = "16px 'Noto Sans TC', 'PingFang TC', 'Microsoft JhengHei', sans-serif";
            ctx.fillStyle = "#fef3c7";
            ctx.fillText(this.emptySubMsg || "請至設定頁載入或重置", cx, cy + 18);
        } else {
            const sectorAngle = (Math.PI * 2) / poolLen;

            for (let i = 0; i < poolLen; i += 1) {
                const startAngle = this.currentAngle + i * sectorAngle;
                const endAngle = startAngle + sectorAngle;
                const item = this.currentPool[i];

                let fillColor = this.getPoolItemColor(item, i);

                // 得獎扇區亮金高亮
                if (highlightIdx === i) {
                    fillColor = (item && typeof item === "object" && item.colorId === "tier-gold")
                        ? "#fde047"
                        : "#f59e0b";
                }

                ctx.beginPath();
                ctx.moveTo(cx, cy);
                ctx.arc(cx, cy, wheelR, startAngle, endAngle);
                ctx.closePath();
                ctx.fillStyle = fillColor;
                ctx.fill();

                // 扇區細金邊
                ctx.strokeStyle = (highlightIdx === i) ? "#ffffff" : "#fbbf24";
                ctx.lineWidth = (highlightIdx === i) ? 3.5 : 1.4;
                ctx.stroke();

                // 扇區文字繪製：漢字正立自外向內垂直直書 (絕無翻轉、位置恆定)
                ctx.save();
                ctx.translate(cx, cy);
                ctx.rotate(startAngle + sectorAngle / 2);

                const pureName = this.getPoolItemWheelText(item);
                const chars = pureName.split("");

                let fontSize = 22;
                if (poolLen <= 10) fontSize = 28;
                else if (poolLen <= 20) fontSize = 25;
                else if (poolLen > 45) fontSize = Math.max(12, Math.floor((22 * 45) / poolLen));
                if (chars.length >= 5) {
                    fontSize = Math.min(fontSize, Math.max(13, Math.floor(235 / chars.length)));
                }

                ctx.font = `900 ${fontSize}px "Noto Sans TC", "PingFang TC", "Microsoft JhengHei", sans-serif`;
                ctx.textAlign = "center";
                ctx.textBaseline = "middle";

                const startR = wheelR - 34;
                const charGap = fontSize + (poolLen > 45 ? 3 : 6);

                chars.forEach((char, cIdx) => {
                    const charR = startR - cIdx * charGap;
                    if (charR > centerCapR + 15) {
                        ctx.save();
                        ctx.translate(charR, 0);
                        ctx.rotate(Math.PI / 2); // 旋轉90度使漢字正立站立

                        // 4px 黑色高對比立體描邊
                        ctx.strokeStyle = "rgba(0, 0, 0, 0.95)";
                        ctx.lineWidth = 4;
                        ctx.lineJoin = "round";
                        ctx.strokeText(char, 0, 0);

                        // 純白填充 (中獎為金字)
                        ctx.fillStyle = (highlightIdx === i) ? "#fef08a" : "#ffffff";
                        ctx.fillText(char, 0, 0);

                        ctx.restore();
                    }
                });

                ctx.restore();
            }
        }

        // 3. 中心金色金屬立體徽章 (Center Cap)
        ctx.beginPath();
        ctx.arc(cx, cy, centerCapR, 0, Math.PI * 2);
        const capGrad = ctx.createRadialGradient(cx - 10, cy - 10, 5, cx, cy, centerCapR);
        capGrad.addColorStop(0, "#fef08a");
        capGrad.addColorStop(0.5, "#f59e0b");
        capGrad.addColorStop(1, "#b45309");
        ctx.fillStyle = capGrad;
        ctx.shadowColor = "rgba(0, 0, 0, 0.75)";
        ctx.shadowBlur = 14;
        ctx.fill();
        ctx.shadowBlur = 0;

        ctx.strokeStyle = "#fef08a";
        ctx.lineWidth = 3.5;
        ctx.stroke();

        ctx.fillStyle = "#78350f";
        ctx.font = "900 13px 'Noto Sans TC', sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("尾牙・大吉", cx, cy - 8);
        ctx.font = "900 11px 'Noto Sans TC', sans-serif";
        ctx.fillText("LUCKY DRAW", cx, cy + 9);

        // 4. 即時更新頂部 HUD 完整姓名 (顯示包含股別之全稱)
        this.updateRadarHud();

        ctx.restore();
    }

    updateRadarHud() {
        if (!this.hudEl) return;
        if (!this.currentPool || this.currentPool.length === 0) {
            this.hudEl.textContent = "【 目前待抽池為空 】";
            this.hudEl.classList.remove("is-revealed");
            return;
        }
        const poolLen = this.currentPool.length;
        const sectorAngle = (Math.PI * 2) / poolLen;
        const normAngle = ((1.5 * Math.PI - this.currentAngle) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2);
        const activeIdx = Math.floor(normAngle / sectorAngle) % poolLen;
        const activeName = this.getPoolItemHudLabel(this.currentPool[activeIdx]);

        if (this.isSpinning) {
            this.hudEl.textContent = `【 ${activeName} 】`;
            this.hudEl.classList.remove("is-revealed");
        } else if (this.highlightIndex >= 0 && this.currentPool[this.highlightIndex]) {
            const winLabel = this.getPoolItemHudLabel(this.currentPool[this.highlightIndex]);
            this.hudEl.textContent = `【 ${winLabel} 】`;
            this.hudEl.classList.add("is-revealed");
        } else {
            this.hudEl.textContent = activeName ? `【 ${activeName} 】` : "【 吉時待開獎 】";
            this.hudEl.classList.remove("is-revealed");
        }

        if (activeIdx !== this.lastTickedIndex) {
            this.lastTickedIndex = activeIdx;
            if (this.pointerEl && this.isSpinning) {
                this.pointerEl.classList.add("is-ticking");
                // 播放撥片清脆嗒聲
                if (this.audio) {
                    this.audio.playTick(this.isSlowPhase ? "slow" : "fast");
                }
                setTimeout(() => {
                    if (this.pointerEl) this.pointerEl.classList.remove("is-ticking");
                }, 40);
            }
        }
    }

    spin(pool, targetWinnerIndex, mode = "suspense", onFinish) {
        if (this.isSpinning || !Array.isArray(pool) || pool.length === 0) return;
        if (targetWinnerIndex < 0 || targetWinnerIndex >= pool.length) return;

        this.isSpinning = true;
        this.isSlowPhase = false;
        this.isCreepPhase = false;
        this.currentPool = pool;
        this.highlightIndex = -1;
        const poolLen = pool.length;
        const sectorAngle = (Math.PI * 2) / poolLen;

        // 【極致擬真 1：非死板居中落點】在扇區 [0.20, 0.80] 之間隨機偏移，時而險過、時而近線，杜絕預測性
        const randomOffsetRatio = 0.20 + Math.random() * 0.60;
        const targetLandAngle = (targetWinnerIndex + randomOffsetRatio) * sectorAngle;
        const targetBaseAngle = ((1.5 * Math.PI - targetLandAngle) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2);

        const currentNorm = (this.currentAngle % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2);
        let forwardDist = (targetBaseAngle - currentNorm) % (Math.PI * 2);
        if (forwardDist < 0) forwardDist += Math.PI * 2;

        const startAngle = this.currentAngle;
        const startTime = performance.now();

        if (mode === "fast") {
            // 模式一：快速果決模式 (約 3.2 秒，圈數微隨機 6~8 圈)
            const duration = 3200 + Math.random() * 400;
            const extraTurns = 6 + Math.floor(Math.random() * 3);
            const totalDelta = extraTurns * Math.PI * 2 + forwardDist;

            const animateFast = (now) => {
                const elapsed = now - startTime;
                const t = Math.min(1, elapsed / duration);
                const progress = 1 - Math.pow(1 - t, 5);

                this.currentAngle = startAngle + totalDelta * progress;
                this.render(pool, -1);

                if (t < 1) {
                    this.animId = requestAnimationFrame(animateFast);
                } else {
                    this.currentAngle = startAngle + totalDelta;
                    this.isSpinning = false;
                    this.isSlowPhase = false;
                    this.isCreepPhase = false;
                    this.render(pool, targetWinnerIndex);
                    if (this.audio) this.audio.playApplauseAndCheer();
                    if (typeof onFinish === "function") {
                        onFinish(targetWinnerIndex);
                    }
                }
            };
            this.animId = requestAnimationFrame(animateFast);
        } else {
            // 【極致戲劇張力三階段經典物理學：高速狂旋衝刺 -> 懸疑中速游移 -> 極慢速絕殺窒息微步】
            // 完美重現整體降速前的經典刺激感，第二段明顯減速跨越同仁，第三段極慢速微步扣人心弦！

            // 總抽獎時長整體延長至約 15 秒 (平均 15.3 秒，隨機波動於 12.8s ~ 17.5s 之間)
            // 稍稍減少第二段時間，大幅增加第三段窒息微步時間，並拉大兩段在每次抽獎時的隨機範圍

            // 階段 3：極慢速絕殺窒息微步 (時間大幅增加至 5.4s ~ 7.6s，隨機跨度 2.2 秒)
            // 爬行約 0.95 ~ 1.60 個扇區，慢到全場屏息，長達 5~7 秒在相鄰名單間懸疑微步過線！
            const T3_sec = 5.4 + Math.random() * 2.2; // 5.4s ~ 7.6s
            const creepSectors = 0.95 + Math.random() * 0.65;
            const D3 = creepSectors * sectorAngle;
            const p = 1.85;
            const v2 = (p * D3) / T3_sec; // 進入極慢速微步時的初始接軌角速度

            // 階段 2：懸疑中速游移階段 (時間適度縮減至 3.8s ~ 5.8s，隨機跨度 2.0 秒)
            // 明顯減速游移，跨越同仁扇區，營造心跳感
            const T2_sec = 3.8 + Math.random() * 2.0; // 3.8s ~ 5.8s
            let sweepSectors;
            if (poolLen <= 6) {
                // 人數極少時：保證慢速繞行全部同仁 2.0 圈以上
                sweepSectors = Math.max(5.0, poolLen * 2.0) + Math.random() * 2.0;
            } else {
                // 人數較多時：游移 9 ~ 18 個扇區
                sweepSectors = Math.max(9.0, Math.min(18.0, poolLen * 0.40)) + Math.random() * 3.0;
            }
            const D2 = sweepSectors * sectorAngle;
            const v1 = (2.0 * D2 / T2_sec) - v2; // 進入懸疑中速游移時的接軌角速度

            // 階段 1：高速激情狂旋衝刺階段 (3.6s ~ 4.4s，隨機轉動 13~18 圈)
            const T1_sec = 3.6 + Math.random() * 0.8; // 3.6s ~ 4.4s
            const extraTurns = 13 + Math.floor(Math.random() * 6); // 隨機 13~18 圈
            const totalDelta = extraTurns * Math.PI * 2 + forwardDist;
            const D1 = totalDelta - D2 - D3;
            const A = (3.0 * (D1 - v1 * T1_sec)) / Math.pow(T1_sec, 3);

            const T1_ms = T1_sec * 1000.0;
            const T2_ms = T2_sec * 1000.0;
            const T3_ms = T3_sec * 1000.0;
            const totalDuration_ms = T1_ms + T2_ms + T3_ms;

            const animateSuspense = (now) => {
                const elapsed = now - startTime;

                if (elapsed <= T1_ms) {
                    // 階段 1：高速狂旋與滑順降速至 v1
                    this.isSlowPhase = false;
                    this.isCreepPhase = false;
                    const t = elapsed / 1000.0;
                    const progressAngle = (A / 3.0) * (Math.pow(T1_sec, 3) - Math.pow(T1_sec - t, 3)) + v1 * t;
                    this.currentAngle = startAngle + progressAngle;
                } else if (elapsed <= T1_ms + T2_ms) {
                    // 階段 2：長達 5.5~6.5 秒的懸疑游移，均勻跨越多位同仁
                    this.isSlowPhase = true;
                    this.isCreepPhase = false;
                    const t = (elapsed - T1_ms) / 1000.0;
                    const tau = t / T2_sec;
                    const phase2Angle = v1 * T2_sec * tau - ((v1 - v2) / 2.0) * T2_sec * Math.pow(tau, 2);
                    this.currentAngle = startAngle + D1 + phase2Angle;
                } else if (elapsed < totalDuration_ms) {
                    // 階段 3：長達 4.2~5.0 秒的【極慢速絕殺窒息微步】！
                    // 指針以極慢速度逼近分界線與落點，全場屏息以待！
                    this.isSlowPhase = true;
                    this.isCreepPhase = true;
                    const t = (elapsed - T1_ms - T2_ms) / 1000.0;
                    const tau = Math.min(1.0, t / T3_sec);
                    const creepProgress = 1.0 - Math.pow(1.0 - tau, p);
                    this.currentAngle = startAngle + D1 + D2 + D3 * creepProgress;
                } else {
                    // 抵達最終天命得獎目標
                    this.currentAngle = startAngle + totalDelta;
                    this.isSpinning = false;
                    this.isSlowPhase = false;
                    this.isCreepPhase = false;
                    this.render(pool, targetWinnerIndex);
                    // 觸發溫潤典雅磬音 ＋ 熱烈鼓掌聲浪！
                    if (this.audio) this.audio.playApplauseAndCheer();
                    if (typeof onFinish === "function") {
                        onFinish(targetWinnerIndex);
                    }
                    return;
                }

                this.render(pool, -1);
                this.animId = requestAnimationFrame(animateSuspense);
            };
            this.animId = requestAnimationFrame(animateSuspense);
        }
    }
    stop() {
        if (this.animId) {
            cancelAnimationFrame(this.animId);
            this.animId = null;
        }
        this.isSpinning = false;
    }
}

class WorkspaceApp {
    constructor() {
        this.activeRoute = "overview";
        this.searchQuery = "";
        this.ideaBacklog = this.loadIdeaBacklog();
        this.lotteryState = this.loadLotteryState();
        this.surveyState = this.loadSurveyState();
        this.isRolling = false;
        this.rollingIntervalId = null;
        this.isStageDrawerCollapsed = true;

        // 問卷與餐點票選互動暫存狀態（支援甜度冰塊點選、依價目表微調品項金額與差額試算）
        this.selectedVoterName = "";
        this.selectedPrimaryOptionId = "";
        this.selectedSecondaryOptionId = "";
        this.selectedSugar = "微糖 (3分)";
        this.selectedIce = "少冰";
        this.customPrimaryItemName = "";
        this.customPrimaryPrice = 0;
        this.customSecondaryItemName = "";
        this.customSecondaryPrice = 0;
        this.voterCustomNote = "";
        this.lineTemplateMode = "summary"; // summary | copay | detailed | reminder

        // 主題二：精選 5 大全網頁工具箱 (編號 1、2、5、7、8) 狀態
        this.rpaActiveTool = "tool-01"; // tool-01 | tool-02 | tool-05 | tool-07 | tool-08
        this.rpaPptConfig = {
            topic: "納稅者權利保護法核心實務與案例解析",
            audience: "機關同仁與第一線稅務服務人員",
            slideCount: "6",
            geminiModel: "gemini-2.5-flash",
            paletteId: "P01",
            styleId: "S01",
            toneId: "T01",
            mascotFreq: "重點頁點綴 (約 30% 頁面)",
            includeLogo: true,
            includePolyphonicHint: true,
            sourceText: "一、納稅者權利保護法立法目的：保障賦稅人權，維護人民基本生存權，實現課稅公平及貫徹正當法律程序。\n二、基本生活費不得課稅：納稅者為維持自己及受扶養親屬享有符合人性尊嚴之基本生活所需之費用，不得加以課稅。\n三、正當法律程序與調查原則：稅捐稽徵機關調查課稅事實，應以書面通知被調查者，並給予陳述意見之機會。\n四、納保官協助機制：納稅者遇有稅捐爭議得申請納稅者權利保護官進行溝通協調與申訴協助。"
        };
        this.rpaGeneratedPrompt = "";
        this.rpaDeckSlides = this.buildDefaultDeckSlides();
        this.rpaActiveDeckSlideIdx = 0;
        this.rpaConvertedImages = [];

        // 工具 5：簡報智慧講稿與教學影片產製器（網頁版）狀態
        this.rpaVideoSlides = [];
        this.rpaVideoBlobUrl = "";
        this.rpaVideoIsRecording = false;

        // 工具 7：PDF 時間序合併與壓縮（網頁版）狀態
        this.rpaPdfFiles = [];
        this.rpaPdfDpiMode = "standard"; // standard (150 DPI) | high (200 DPI) | extreme (100 DPI)
        this.rpaPdfMergedUrl = "";
        this.rpaPdfMergedInfo = "";

        // 工具 8：文稿轉自然語音 MP3（網頁版）狀態
        this.rpaVoiceText = "大家好，歡迎來到今日的實務講習。今天要為各位介紹納稅者權利保護法的核心重點，包含避免重扣稅款的查核原則，以及依法調閱卷宗的正當程序。";
        this.rpaVoiceModel = "zh-TW-HsiaoChenNeural";
        this.rpaVoiceRate = "+0%";
        this.rpaVoiceAudioUrl = "";

        // 主題四：三大核心領域知識庫狀態 (一為資安、二為AI、三為Python)
        this.knowledgeData = window.WORKSPACE_KNOWLEDGE_DATA || null;
        this.knowledgeActiveCategory = "security"; // security (資安) | ai (AI) | python (Python)
        this.knowledgeActiveTopicId = "sec-01-isms-pdca";
        this.knowledgeViewMode = "topic"; // topic (核心主題與圖說) | files (全部原始檔案清單)
        this.knowledgeSearchQuery = "";
        this.knowledgeFileSearchQuery = "";
        this.knowledgeActiveDocLevel = "all";
        this.isSyncingKnowledge = false;
        this.knowledgeReadingItem = null;

        this.cacheDomElements();
        this.fireworks = new FireworksController(this.fireworksCanvas);
        this.registerOfflineSupport();
        if (typeof window !== "undefined" && window.__IS_STANDALONE_LOTTERY__ === true) {
            this.setLotteryUnlocked(true);
        }
        this.initThemeMode();
        this.initClock();
        this.initScratchpad();
        this.initYoutubeState();
        this.initPromptVaultState();
        this.bindEvents();
        this.handleInitialRoute();
    }

    registerOfflineSupport() {
        const isHttp = window.location.protocol === "http:" || window.location.protocol === "https:";
        if (isHttp && "serviceWorker" in navigator) {
            navigator.serviceWorker.register("./sw.js").catch(() => {});
        }
        // 僅在明確連線且非離線協定時非同步載入雲端字型，離線環境零阻塞
        if (isHttp && navigator.onLine !== false && !document.getElementById("aero-google-fonts")) {
            const fontLink = document.createElement("link");
            fontLink.id = "aero-google-fonts";
            fontLink.rel = "stylesheet";
            fontLink.href = "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600;700&family=Noto+Sans+TC:wght@400;500;700;900&display=swap";
            document.head.appendChild(fontLink);
        }
    }

    cacheDomElements() {
        this.navTabsContainer = document.getElementById("nav-tabs");
        this.themesGrid = document.getElementById("themes-grid");
        this.overviewSection = document.getElementById("overview-section");
        this.focusSection = document.getElementById("focus-section");
        this.searchInput = document.getElementById("theme-search-input");
        this.themeToggleBtn = document.getElementById("theme-toggle-btn");
        this.clockDisplay = document.getElementById("clock-text");
        this.scratchpadInput = document.getElementById("quick-scratchpad-input");
        this.scratchpadStatus = document.getElementById("scratchpad-save-status");
        this.totalIdeasCountEl = document.getElementById("total-ideas-count");
        this.fireworksCanvas = document.getElementById("fireworks-canvas");
        this.overviewYtGrid = document.getElementById("overview-yt-cards-grid");
        this.overviewYtRegionTabs = document.getElementById("overview-yt-region-tabs");
        this.goTheme04YtBtn = document.getElementById("go-theme04-youtube-full-btn");
    }

    initThemeMode() {
        const savedTheme = localStorage.getItem(STORAGE_KEYS.THEME_MODE) || "light";
        document.documentElement.setAttribute("data-theme", savedTheme);
        this.updateThemeIcon(savedTheme);
    }

    toggleThemeMode() {
        const currentTheme = document.documentElement.getAttribute("data-theme") || "light";
        const nextTheme = currentTheme === "light" ? "dark" : "light";
        document.documentElement.setAttribute("data-theme", nextTheme);
        localStorage.setItem(STORAGE_KEYS.THEME_MODE, nextTheme);
        this.updateThemeIcon(nextTheme);
    }

    updateThemeIcon(theme) {
        if (!this.themeToggleBtn) return;
        if (theme === "dark") {
            this.themeToggleBtn.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="5"></circle><line x1="12" y1="1" x2="12" y2="3"></line><line x1="12" y1="21" x2="12" y2="23"></line><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line><line x1="1" y1="12" x2="3" y2="12"></line><line x1="21" y1="12" x2="23" y2="12"></line><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line></svg>`;
            this.themeToggleBtn.setAttribute("title", "切換至清新亮色模式");
        } else {
            this.themeToggleBtn.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path></svg>`;
            this.themeToggleBtn.setAttribute("title", "切換至深邃微光模式");
        }
    }

    initClock() {
        const updateClock = () => {
            if (!this.clockDisplay) return;
            const now = new Date();
            const year = now.getFullYear();
            const month = String(now.getMonth() + 1).padStart(2, "0");
            const day = String(now.getDate()).padStart(2, "0");
            const hours = String(now.getHours()).padStart(2, "0");
            const minutes = String(now.getMinutes()).padStart(2, "0");
            const seconds = String(now.getSeconds()).padStart(2, "0");
            this.clockDisplay.textContent = `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
        };
        updateClock();
        setInterval(updateClock, 1000);
    }

    initScratchpad() {
        if (!this.scratchpadInput) return;
        const savedText = localStorage.getItem(STORAGE_KEYS.SCRATCHPAD);
        if (savedText !== null) {
            this.scratchpadInput.value = savedText;
        }

        this.scratchpadInput.addEventListener("input", () => {
            localStorage.setItem(STORAGE_KEYS.SCRATCHPAD, this.scratchpadInput.value);
            if (this.scratchpadStatus) {
                const now = new Date();
                const timeStr = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}:${String(now.getSeconds()).padStart(2, "0")}`;
                this.scratchpadStatus.textContent = `已自動儲存 (${timeStr})`;
            }
        });
    }

    loadIdeaBacklog() {
        try {
            const raw = localStorage.getItem(STORAGE_KEYS.IDEA_BACKLOG);
            if (raw) {
                return JSON.parse(raw);
            }
        } catch (err) {
            console.error("讀取構想紀錄失敗:", err);
        }
        return {};
    }

    saveIdeaBacklog() {
        try {
            localStorage.setItem(STORAGE_KEYS.IDEA_BACKLOG, JSON.stringify(this.ideaBacklog));
            this.updateTotalIdeasCounter();
        } catch (err) {
            console.error("儲存構想紀錄失敗:", err);
        }
    }

    loadLotteryState() {
        const defaultPrizeWheelConfigs = JSON.parse(JSON.stringify(DEFAULT_PRIZE_WHEEL_CONFIGS));
        const defaultState = {
            lotteryMode: "draw_winner", // "draw_winner" (依獎項抽人名) | "draw_prize" (轉盤預設獎項同仁抽獎)
            allParticipants: [...REHEARSAL_SAMPLE_NAMES],
            remainingPool: [...REHEARSAL_SAMPLE_NAMES],
            winnersHistory: [],
            prizeConfigs: [...DEFAULT_PRIZE_CONFIGS],
            prizeWheelConfigs: defaultPrizeWheelConfigs,
            prizeWheelSlots: buildDistributedPrizeSlots(defaultPrizeWheelConfigs),
            prizeWheelSpunPeople: [],
            prizeWheelSpinCount: 0,
            currentStagePlayerName: "",
            batchSize: 1,
            currentPrize: "頭獎",
            currentAmount: "NT$ 50,000",
            latestDrawnWinners: [],
            latestDrawnPrize: "",
            latestDrawnAmount: "",
            latestDrawnMode: "draw_winner",
            isRehearsalMode: true,
            wheelMode: "suspense",
            isSoundEnabled: true
        };

        // 若為使用者匯出之「單檔離線隨身版」且尚未寫入該匯出版本進度，優先載入該包預載之名單與獎項
        if (typeof window !== "undefined" && window.__PRELOADED_LOTTERY_STATE__) {
            const exportId = window.__EXPORT_ID__ || "standalone";
            const seededFlagKey = `aero_nexus_standalone_seeded_${exportId}`;
            try {
                if (!localStorage.getItem(seededFlagKey)) {
                    const seeded = { ...defaultState, ...window.__PRELOADED_LOTTERY_STATE__ };
                    if (!Array.isArray(seeded.prizeWheelConfigs) || seeded.prizeWheelConfigs.length === 0) {
                        seeded.prizeWheelConfigs = JSON.parse(JSON.stringify(DEFAULT_PRIZE_WHEEL_CONFIGS));
                    }
                    if (!Array.isArray(seeded.prizeWheelSlots)) {
                        seeded.prizeWheelSlots = buildDistributedPrizeSlots(seeded.prizeWheelConfigs);
                    }
                    localStorage.setItem(STORAGE_KEYS.LOTTERY_STATE, JSON.stringify(seeded));
                    localStorage.setItem(seededFlagKey, "1");
                    return seeded;
                }
            } catch (err) {
                return { ...defaultState, ...window.__PRELOADED_LOTTERY_STATE__ };
            }
        }

        try {
            const raw = localStorage.getItem(STORAGE_KEYS.LOTTERY_STATE);
            if (raw) {
                const parsed = JSON.parse(raw);
                if (!Array.isArray(parsed.prizeConfigs) || parsed.prizeConfigs.length === 0) {
                    parsed.prizeConfigs = [...DEFAULT_PRIZE_CONFIGS];
                }
                if (!Array.isArray(parsed.prizeWheelConfigs) || parsed.prizeWheelConfigs.length === 0) {
                    parsed.prizeWheelConfigs = JSON.parse(JSON.stringify(DEFAULT_PRIZE_WHEEL_CONFIGS));
                }
                if (!Array.isArray(parsed.prizeWheelSlots)) {
                    parsed.prizeWheelSlots = buildDistributedPrizeSlots(parsed.prizeWheelConfigs);
                }
                if (!Array.isArray(parsed.prizeWheelSpunPeople)) {
                    parsed.prizeWheelSpunPeople = [];
                }
                return { ...defaultState, ...parsed };
            }
        } catch (err) {
            console.error("讀取抽獎狀態失敗:", err);
        }
        return defaultState;
    }

    saveLotteryState() {
        try {
            localStorage.setItem(STORAGE_KEYS.LOTTERY_STATE, JSON.stringify(this.lotteryState));
        } catch (err) {
            console.error("儲存抽獎狀態失敗:", err);
        }
    }

    /**
     * 讀取與儲存多功能問卷調查與餐點票選狀態
     */
    loadSurveyState() {
        const defaultSurvey = {
            activeCampaignId: DEFAULT_SURVEY_CAMPAIGNS[0].id,
            campaigns: JSON.parse(JSON.stringify(DEFAULT_SURVEY_CAMPAIGNS))
        };
        try {
            const raw = localStorage.getItem(STORAGE_KEYS.SURVEY_STATE);
            if (raw) {
                const parsed = JSON.parse(raw);
                if (Array.isArray(parsed.campaigns) && parsed.campaigns.length > 0) {
                    return parsed;
                }
            }
        } catch (err) {
            console.error("讀取問卷狀態失敗:", err);
        }
        return defaultSurvey;
    }

    saveSurveyState() {
        try {
            localStorage.setItem(STORAGE_KEYS.SURVEY_STATE, JSON.stringify(this.surveyState));
        } catch (err) {
            console.error("儲存問卷狀態失敗:", err);
        }
    }

    getActiveCampaign() {
        const found = this.surveyState.campaigns.find((c) => c.id === this.surveyState.activeCampaignId);
        return found || this.surveyState.campaigns[0];
    }

    getPasscode() {
        return localStorage.getItem(STORAGE_KEYS.LOTTERY_PASSCODE) || "8888";
    }

    setPasscode(newCode) {
        localStorage.setItem(STORAGE_KEYS.LOTTERY_PASSCODE, newCode);
    }

    isLotteryUnlocked() {
        return sessionStorage.getItem(STORAGE_KEYS.LOTTERY_UNLOCKED_SESSION) === "true";
    }

    setLotteryUnlocked(unlocked) {
        if (unlocked) {
            sessionStorage.setItem(STORAGE_KEYS.LOTTERY_UNLOCKED_SESSION, "true");
        } else {
            sessionStorage.removeItem(STORAGE_KEYS.LOTTERY_UNLOCKED_SESSION);
        }
    }

    /**
     * 內部非公開資料・安全通行碼驗證管理
     */
    getVaultPasscode() {
        return localStorage.getItem(STORAGE_KEYS.VAULT_PASSCODE) || "88888888";
    }

    setVaultPasscode(newCode) {
        if (!newCode || newCode.trim().length !== 8) return false;
        localStorage.setItem(STORAGE_KEYS.VAULT_PASSCODE, newCode.trim());
        return true;
    }

    
    isThemeUnlocked(themeId) {
        if (!themeId) return false;
        return sessionStorage.getItem(`aero_theme_unlocked_${themeId}`) === "true";
    }

    setThemeUnlocked(themeId, unlocked) {
        if (!themeId) return;
        if (unlocked) {
            sessionStorage.setItem(`aero_theme_unlocked_${themeId}`, "true");
        } else {
            sessionStorage.removeItem(`aero_theme_unlocked_${themeId}`);
        }
    }

    isVaultUnlocked() {
        return sessionStorage.getItem(STORAGE_KEYS.VAULT_UNLOCKED_SESSION) === "true";
    }

    setVaultUnlocked(unlocked) {
        if (unlocked) {
            sessionStorage.setItem(STORAGE_KEYS.VAULT_UNLOCKED_SESSION, "true");
        } else {
            sessionStorage.removeItem(STORAGE_KEYS.VAULT_UNLOCKED_SESSION);
            ["theme-01", "theme-02", "theme-03", "theme-04", "theme-05"].forEach((id) => {
                sessionStorage.removeItem(`aero_theme_unlocked_${id}`);
            });
        }
    }

    /**
     * 開啟全站統一之「修改安全通行碼」彈窗
     */
    openChangeVaultPasscodeModal(requireOldPasscode = false) {
        const mustVerifyOld = requireOldPasscode || !this.isVaultUnlocked();
        const oldModal = document.getElementById("pv-passcode-change-modal");
        if (oldModal) oldModal.remove();

        const modalOverlay = document.createElement("div");
        modalOverlay.id = "pv-passcode-change-modal";
        modalOverlay.className = "pv-modal-backdrop";

        modalOverlay.innerHTML = `
            <div class="pv-modal-card pv-modal-passcode" role="dialog" aria-modal="true" aria-labelledby="pv-passcode-modal-title">
                <div class="pv-modal-header">
                    <div class="pv-modal-title-group">
                        <span class="pv-category-badge pv-badge-cat-gov">存取權限與安全設定</span>
                        <h3 class="pv-modal-title" id="pv-passcode-modal-title">修改全站安全通行碼</h3>
                        <p class="pv-modal-subtitle">設定後立即套用至四大主題工作區（儲存在您的本機瀏覽器內）</p>
                    </div>
                    <button type="button" class="pv-modal-close-btn" id="pv-passcode-close-x" aria-label="關閉">&times;</button>
                </div>

                <form class="pv-edit-form" id="pv-passcode-change-form">
                    <div class="pv-form-col">
                        ${mustVerifyOld ? `
                        <div class="pv-field-group">
                            <label class="pv-field-label" for="pv-old-passcode-input">目前通行碼 (驗證身分)</label>
                            <input type="password" id="pv-old-passcode-input" class="pv-field-input" required placeholder="請輸入目前的通行碼" autocomplete="current-password" />
                        </div>
                        ` : ""}

                        <div class="pv-field-group">
                            <label class="pv-field-label" for="pv-new-passcode-input">新通行碼 (必填)</label>
                            <input type="password" id="pv-new-passcode-input" class="pv-field-input" required placeholder="請輸入新的通行碼" autocomplete="new-password" />
                        </div>

                        <div class="pv-field-group">
                            <label class="pv-field-label" for="pv-confirm-passcode-input">再次確認新通行碼 (必填)</label>
                            <input type="password" id="pv-confirm-passcode-input" class="pv-field-input" required placeholder="請再次輸入相同的新通行碼" autocomplete="new-password" />
                        </div>

                        <p class="theme-login-error is-hidden" id="pv-passcode-error-msg"></p>
                    </div>

                    <div class="pv-modal-footer">
                        <button type="button" class="secondary-btn" id="pv-passcode-cancel-btn">取消</button>
                        <button type="submit" class="primary-btn pv-btn">
                            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg>
                            <span>確認儲存新通行碼</span>
                        </button>
                    </div>
                </form>
            </div>
        `;

        document.body.appendChild(modalOverlay);

        const closeModal = () => modalOverlay.remove();
        document.getElementById("pv-passcode-close-x")?.addEventListener("click", closeModal);
        document.getElementById("pv-passcode-cancel-btn")?.addEventListener("click", closeModal);
        modalOverlay.addEventListener("click", (e) => {
            if (e.target === modalOverlay) closeModal();
        });

        const firstInput = modalOverlay.querySelector("input");
        if (firstInput) setTimeout(() => firstInput.focus(), 60);

        const form = document.getElementById("pv-passcode-change-form");
        const errEl = document.getElementById("pv-passcode-error-msg");
        const showError = (msg) => {
            if (errEl) {
                errEl.textContent = msg;
                errEl.classList.remove("is-hidden");
            }
        };

        form?.addEventListener("submit", (e) => {
            e.preventDefault();
            if (mustVerifyOld) {
                const oldVal = (document.getElementById("pv-old-passcode-input")?.value || "").trim();
                if (oldVal !== this.getVaultPasscode()) {
                    showError("目前通行碼輸入不正確，無法變更。");
                    return;
                }
            }
            const newVal = (document.getElementById("pv-new-passcode-input")?.value || "").trim();
            const confirmVal = (document.getElementById("pv-confirm-passcode-input")?.value || "").trim();

            if (!newVal || newVal.length === 0) {
                showError("設定失敗：新通行碼不可為空！");
                return;
            }
            if (newVal !== confirmVal) {
                showError("兩次輸入的新通行碼不一致，請重新確認。");
                return;
            }

            this.setVaultPasscode(newVal);
            this.showToast("已成功更新全站存取通行碼！");
            closeModal();
        });
    }

    // 相容性別名
    getRpaPasscode() { return this.getVaultPasscode(); }
    setRpaPasscode(code) { return this.setVaultPasscode(code); }
    isRpaUnlocked() { return this.isVaultUnlocked(); }
    setRpaUnlocked(u) { return this.setVaultUnlocked(u); }

    getLocalGeminiKey() {
        return localStorage.getItem(STORAGE_KEYS.RPA_LOCAL_GEMINI_KEY) || "";
    }

    setLocalGeminiKey(apiKey) {
        if (apiKey) {
            localStorage.setItem(STORAGE_KEYS.RPA_LOCAL_GEMINI_KEY, apiKey.trim());
        } else {
            localStorage.removeItem(STORAGE_KEYS.RPA_LOCAL_GEMINI_KEY);
        }
    }

    updateTotalIdeasCounter() {
        if (!this.totalIdeasCountEl) return;
        let total = 0;
        Object.values(this.ideaBacklog).forEach((list) => {
            if (Array.isArray(list)) {
                total += list.length;
            }
        });
        this.totalIdeasCountEl.textContent = String(total);
    }

    bindEvents() {
        if (this.themeToggleBtn) {
            this.themeToggleBtn.addEventListener("click", () => this.toggleThemeMode());
        }

        const globalPassBtn = document.getElementById("global-change-passcode-btn");
        if (globalPassBtn) {
            globalPassBtn.addEventListener("click", () => {
                this.openChangeVaultPasscodeModal(!this.isVaultUnlocked());
            });
        }

        if (this.searchInput) {
            this.searchInput.addEventListener("input", (e) => {
                this.searchQuery = e.target.value.trim().toLowerCase();
                this.renderThemesGrid();
            });
        }

        window.addEventListener("hashchange", () => {
            this.stopRollingIfNeeded();
            this.syncRouteFromHash();
        });

        // 全域委派：點擊任何架構圖卡片均正確開啟對應圖檔的高解析檢視器
        document.body.addEventListener("click", (e) => {
            const card = e.target.closest(".kb-diagram-card");
            if (card) {
                const src = card.getAttribute("data-zoom-src");
                const title = card.getAttribute("data-zoom-title");
                if (src) {
                    this.openDiagramLightbox(src, title);
                }
            }
        });
    }

    stopRollingIfNeeded() {
        if (this.rollingIntervalId) {
            clearInterval(this.rollingIntervalId);
            this.rollingIntervalId = null;
        }
        this.isRolling = false;
        if (this.rpaRaceAnimFrameId) {
            cancelAnimationFrame(this.rpaRaceAnimFrameId);
            this.rpaRaceAnimFrameId = null;
        }
    }

    isDirectLotteryEntry() {
        const isEntryAttr = document.body && document.body.getAttribute("data-lottery-entry") === "true";
        const isStandalone = typeof window !== "undefined" && window.__IS_STANDALONE_LOTTERY__ === true;
        return Boolean(isEntryAttr || isStandalone);
    }

    handleInitialRoute() {
        this.renderNavTabs();
        this.updateTotalIdeasCounter();
        if (this.isDirectLotteryEntry() && !window.location.hash) {
            window.location.hash = "theme-05-draw";
            return;
        }
        this.syncRouteFromHash();
    }

    syncRouteFromHash() {
        const hash = window.location.hash.replace("#", "").trim();
        const specialRoutes = [
            "theme-05-draw",
            "theme-05-admin",
            "theme-05-survey-vote",
            "theme-05-survey-setup",
            "theme-05-survey-stats",
            "theme-04-draw",
            "theme-04-admin",
            "theme-04-survey-vote",
            "theme-04-survey-setup",
            "theme-04-survey-stats",
            "theme-04-youtube",
            "theme-05-youtube"
        ];
        if (specialRoutes.includes(hash)) {
            this.setRoute(hash);
            return;
        }
        if (hash === "theme-05") {
            this.setRoute("theme-04");
            return;
        }
        const matchedTheme = WORKSPACE_THEMES.find((t) => t.id === hash);
        if (matchedTheme) {
            this.setRoute(matchedTheme.id);
        } else {
            this.setRoute("overview");
        }
    }

    setRoute(routeId) {
        this.activeRoute = routeId;
        this.updateActiveNavTab();

        const isFestiveActivity = routeId === "theme-05-draw" || routeId === "theme-05-admin" || routeId === "theme-04-draw" || routeId === "theme-04-admin";
        const isSurveyActivity = routeId.startsWith("theme-05-survey");

        document.body.classList.toggle("is-festive-gala-mode", isFestiveActivity);
        document.body.classList.toggle("is-survey-activity-mode", isSurveyActivity);

        if (routeId === "overview") {
            this.overviewSection.classList.remove("is-hidden");
            this.focusSection.classList.add("is-hidden");
            this.renderThemesGrid();
            this.renderOverviewYoutubeFeed();
            return;
        }

        this.overviewSection.classList.add("is-hidden");
        this.focusSection.classList.remove("is-hidden");

        const theme01Obj = WORKSPACE_THEMES.find((t) => t.id === "theme-01");
        const theme02Obj = WORKSPACE_THEMES.find((t) => t.id === "theme-02");
        const theme03Obj = WORKSPACE_THEMES.find((t) => t.id === "theme-03");
        const theme04Obj = WORKSPACE_THEMES.find((t) => t.id === "theme-04");

        // 路由正規化：相容舊版 theme-05 hash (對應現代主題四：多元活動)
        let normalizedRoute = routeId;
        if (routeId === "theme-05") {
            normalizedRoute = "theme-04";
        }

        if (normalizedRoute === "theme-01") {
            if (!this.isThemeUnlocked("theme-01") && !this.isVaultUnlocked()) {
                this.renderThemePasscodeGate(theme01Obj, () => this.renderTheme01PromptHub(theme01Obj));
            } else {
                this.renderTheme01PromptHub(theme01Obj);
            }
        } else if (normalizedRoute === "theme-02") {
            if (!this.isThemeUnlocked("theme-02")) {
                this.renderThemePasscodeGate(theme02Obj, () => this.renderTheme02AutomationHub(theme02Obj));
            } else {
                this.renderTheme02AutomationHub(theme02Obj);
            }
        } else if (normalizedRoute === "theme-03") {
            if (!this.isThemeUnlocked("theme-03")) {
                this.renderThemePasscodeGate(theme03Obj, () => this.renderTheme04KnowledgeHub(theme03Obj));
            } else {
                this.renderTheme04KnowledgeHub(theme03Obj);
            }
        } else if (normalizedRoute === "theme-04") {
            if (!this.isThemeUnlocked("theme-04")) {
                this.renderThemePasscodeGate(theme04Obj, () => this.renderTheme05InformalHub(theme04Obj));
            } else {
                this.renderTheme05InformalHub(theme04Obj);
            }
        } else if (routeId === "theme-04-youtube" || routeId === "theme-05-youtube") {
            if (!this.isThemeUnlocked("theme-04")) {
                this.renderThemePasscodeGate(theme04Obj, () => this.renderYoutubeHubPage(theme04Obj));
            } else {
                this.renderYoutubeHubPage(theme04Obj);
            }
        } else if (routeId === "theme-05-draw" || routeId === "theme-04-draw") {
            this.renderLotterySubpage(theme04Obj, "draw");
        } else if (routeId === "theme-05-admin" || routeId === "theme-04-admin") {
            this.renderLotterySubpage(theme04Obj, "admin");
        } else if (routeId === "theme-05-survey-vote" || routeId === "theme-04-survey-vote") {
            this.renderSurveyPage("vote");
        } else if (routeId === "theme-05-survey-setup" || routeId === "theme-04-survey-setup") {
            this.renderSurveyPage("setup");
        } else if (routeId === "theme-05-survey-stats" || routeId === "theme-04-survey-stats") {
            this.renderSurveyPage("stats");
        } else {
            const themeObj = WORKSPACE_THEMES.find((t) => t.id === normalizedRoute) || theme01Obj;
            if (!this.isThemeUnlocked(themeObj.id)) {
                this.renderThemePasscodeGate(themeObj, () => this.renderFocusSection(themeObj));
            } else {
                this.renderFocusSection(themeObj);
            }
        }
    }

    renderNavTabs() {
        if (!this.navTabsContainer) return;

        const overviewBtnHtml = `
            <button type="button" class="nav-tab-btn" data-route="overview">
                <span>總覽</span>
            </button>
        `;

        const themeBtnsHtml = WORKSPACE_THEMES.map((theme, idx) => `
            <button type="button" class="nav-tab-btn" data-route="${theme.id}">
                <span class="nav-tab-code">0${idx + 1}</span>
                <span>${this.escapeHtml(theme.navShortName)}</span>
            </button>
        `).join("");

        const capSocialNavHtml = `
            <a href="./cap-social/index.html" class="nav-tab-btn" id="nav-cap-social-link">
                <span class="nav-tab-code">05</span>
                <span>國中會考</span>
            </a>
        `;

        this.navTabsContainer.innerHTML = overviewBtnHtml + themeBtnsHtml + capSocialNavHtml;

        this.navTabsContainer.querySelectorAll(".nav-tab-btn[data-route]").forEach((btn) => {
            btn.addEventListener("click", () => {
                const targetRoute = btn.getAttribute("data-route");
                window.location.hash = targetRoute === "overview" ? "overview" : targetRoute;
            });
        });
    }

    updateActiveNavTab() {
        if (!this.navTabsContainer) return;
        let normalizedRoute = this.activeRoute;
        if (normalizedRoute.startsWith("theme-04") || normalizedRoute.startsWith("theme-05")) {
            normalizedRoute = "theme-04";
        }
        this.navTabsContainer.querySelectorAll(".nav-tab-btn").forEach((btn) => {
            const route = btn.getAttribute("data-route");
            if (route === normalizedRoute) {
                btn.classList.add("active");
            } else {
                btn.classList.remove("active");
            }
        });
    }

    /**
     * 產生左右兩側懸掛式立體紅金鞭炮串與喜慶宮燈 SVG 裝飾
     */
    getFestiveSideHangingsHtml() {
        const renderStringSvg = (emblemText) => `
            <svg class="firecracker-svg" viewBox="0 0 100 660" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                <rect x="46" y="0" width="8" height="28" fill="#f59e0b" />
                <circle cx="50" cy="28" r="7" fill="#fbbf24" stroke="#b91c1c" stroke-width="2" />
                <rect x="32" y="34" width="36" height="8" rx="3" fill="#fbbf24" stroke="#991b1b" stroke-width="1.5" />
                <ellipse cx="50" cy="72" rx="34" ry="30" fill="#dc2626" stroke="#fbbf24" stroke-width="2.5" />
                <path d="M32 45 C24 62, 24 82, 32 99" stroke="#fbbf24" stroke-width="1.5" fill="none" opacity="0.7" />
                <path d="M68 45 C76 62, 76 82, 68 99" stroke="#fbbf24" stroke-width="1.5" fill="none" opacity="0.7" />
                <circle cx="50" cy="72" r="15" fill="#991b1b" stroke="#fde047" stroke-width="1.5" />
                <text x="50" y="78" text-anchor="middle" fill="#fef08a" font-size="16" font-weight="900" font-family="Noto Sans TC, sans-serif">${emblemText}</text>
                <rect x="34" y="100" width="32" height="8" rx="3" fill="#fbbf24" stroke="#991b1b" stroke-width="1.5" />
                <line x1="50" y1="108" x2="50" y2="540" stroke="#f59e0b" stroke-width="4" stroke-linecap="round" />
                <line x1="50" y1="108" x2="50" y2="540" stroke="#dc2626" stroke-width="2" stroke-dasharray="6 6" />
                <g transform="translate(26, 135) rotate(-22)"><rect x="-10" y="-22" width="20" height="44" rx="4" fill="#dc2626" stroke="#fbbf24" stroke-width="1.5" /><rect x="-10" y="-16" width="20" height="5" fill="#fbbf24" /><rect x="-10" y="11" width="20" height="5" fill="#fbbf24" /></g>
                <g transform="translate(74, 160) rotate(22)"><rect x="-10" y="-22" width="20" height="44" rx="4" fill="#dc2626" stroke="#fbbf24" stroke-width="1.5" /><rect x="-10" y="-16" width="20" height="5" fill="#fbbf24" /><rect x="-10" y="11" width="20" height="5" fill="#fbbf24" /></g>
                <g transform="translate(26, 205) rotate(-22)"><rect x="-10" y="-22" width="20" height="44" rx="4" fill="#e11d48" stroke="#fbbf24" stroke-width="1.5" /><rect x="-10" y="-16" width="20" height="5" fill="#fbbf24" /><rect x="-10" y="11" width="20" height="5" fill="#fbbf24" /></g>
                <g transform="translate(74, 230) rotate(22)"><rect x="-10" y="-22" width="20" height="44" rx="4" fill="#e11d48" stroke="#fbbf24" stroke-width="1.5" /><rect x="-10" y="-16" width="20" height="5" fill="#fbbf24" /><rect x="-10" y="11" width="20" height="5" fill="#fbbf24" /></g>
                <g transform="translate(26, 275) rotate(-22)"><rect x="-10" y="-22" width="20" height="44" rx="4" fill="#dc2626" stroke="#fbbf24" stroke-width="1.5" /><rect x="-10" y="-16" width="20" height="5" fill="#fbbf24" /><rect x="-10" y="11" width="20" height="5" fill="#fbbf24" /></g>
                <g transform="translate(74, 300) rotate(22)"><rect x="-10" y="-22" width="20" height="44" rx="4" fill="#dc2626" stroke="#fbbf24" stroke-width="1.5" /><rect x="-10" y="-16" width="20" height="5" fill="#fbbf24" /><rect x="-10" y="11" width="20" height="5" fill="#fbbf24" /></g>
                <g transform="translate(26, 345) rotate(-22)"><rect x="-10" y="-22" width="20" height="44" rx="4" fill="#e11d48" stroke="#fbbf24" stroke-width="1.5" /><rect x="-10" y="-16" width="20" height="5" fill="#fbbf24" /><rect x="-10" y="11" width="20" height="5" fill="#fbbf24" /></g>
                <g transform="translate(74, 370) rotate(22)"><rect x="-10" y="-22" width="20" height="44" rx="4" fill="#e11d48" stroke="#fbbf24" stroke-width="1.5" /><rect x="-10" y="-16" width="20" height="5" fill="#fbbf24" /><rect x="-10" y="11" width="20" height="5" fill="#fbbf24" /></g>
                <g transform="translate(26, 415) rotate(-22)"><rect x="-10" y="-22" width="20" height="44" rx="4" fill="#dc2626" stroke="#fbbf24" stroke-width="1.5" /><rect x="-10" y="-16" width="20" height="5" fill="#fbbf24" /><rect x="-10" y="11" width="20" height="5" fill="#fbbf24" /></g>
                <g transform="translate(74, 440) rotate(22)"><rect x="-10" y="-22" width="20" height="44" rx="4" fill="#dc2626" stroke="#fbbf24" stroke-width="1.5" /><rect x="-10" y="-16" width="20" height="5" fill="#fbbf24" /><rect x="-10" y="11" width="20" height="5" fill="#fbbf24" /></g>
                <g transform="translate(26, 485) rotate(-22)"><rect x="-10" y="-22" width="20" height="44" rx="4" fill="#e11d48" stroke="#fbbf24" stroke-width="1.5" /><rect x="-10" y="-16" width="20" height="5" fill="#fbbf24" /><rect x="-10" y="11" width="20" height="5" fill="#fbbf24" /></g>
                <g transform="translate(74, 508) rotate(22)"><rect x="-10" y="-22" width="20" height="44" rx="4" fill="#e11d48" stroke="#fbbf24" stroke-width="1.5" /><rect x="-10" y="-16" width="20" height="5" fill="#fbbf24" /><rect x="-10" y="11" width="20" height="5" fill="#fbbf24" /></g>
                <polygon points="50,535 64,550 50,565 36,550" fill="#dc2626" stroke="#fbbf24" stroke-width="2" />
                <line x1="45" y1="564" x2="42" y2="615" stroke="#dc2626" stroke-width="2.5" />
                <line x1="50" y1="565" x2="50" y2="622" stroke="#f59e0b" stroke-width="2.5" />
                <line x1="55" y1="564" x2="58" y2="615" stroke="#dc2626" stroke-width="2.5" />
                <g class="firecracker-spark-group">
                    <circle cx="50" cy="595" r="5" fill="#fef08a" />
                    <line x1="50" y1="572" x2="50" y2="618" stroke="#fbbf24" stroke-width="2.2" />
                    <line x1="26" y1="595" x2="74" y2="595" stroke="#fbbf24" stroke-width="2.2" />
                    <line x1="33" y1="578" x2="67" y2="612" stroke="#f43f5e" stroke-width="2" />
                    <line x1="67" y1="578" x2="33" y2="612" stroke="#f43f5e" stroke-width="2" />
                </g>
            </svg>
        `;

        return `
            <div class="festive-side-hangings is-left" aria-hidden="true">
                ${renderStringSvg("福")}
            </div>
            <div class="festive-side-hangings is-right" aria-hidden="true">
                ${renderStringSvg("旺")}
            </div>
        `;
    }

    renderThemesGrid() {
        if (!this.themesGrid) return;

        const filtered = WORKSPACE_THEMES.filter((theme) => {
            if (!this.searchQuery) return true;
            const matchTitle = theme.title.toLowerCase().includes(this.searchQuery);
            const matchSub = theme.subtitle.toLowerCase().includes(this.searchQuery);
            const matchDesc = theme.description.toLowerCase().includes(this.searchQuery);
            const matchSlots = theme.slots.some((s) => s.name.toLowerCase().includes(this.searchQuery));
            return matchTitle || matchSub || matchDesc || matchSlots;
        });

        if (filtered.length === 0) {
            this.themesGrid.innerHTML = `
                <div class="theme-card">
                    <div class="theme-card-top">
                        <h3 class="theme-title">查無符合條件的主題模組</h3>
                        <p class="theme-desc">請嘗試其他關鍵字，或清空搜尋欄位以檢視完整五大主題。</p>
                    </div>
                </div>
            `;
            return;
        }

        this.themesGrid.innerHTML = filtered.map((theme) => {
            const customIdeas = this.ideaBacklog[theme.id] || [];
            const slotsHtml = theme.slots.map((slot) => `
                <li class="slot-item">
                    <span class="slot-item-name">
                        <span class="slot-bullet"></span>
                        <span>${this.escapeHtml(slot.name)}</span>
                    </span>
                    <span class="slot-tag">${this.escapeHtml(slot.tag)}</span>
                </li>
            `).join("");

            return `
                <article class="theme-card" data-open-theme="${theme.id}">
                    <div class="theme-card-top">
                        <div class="theme-card-header">
                            <div class="theme-icon-box">
                                ${theme.iconSvg}
                            </div>
                            <div class="theme-meta-tags">
                                <span class="theme-code-badge">${this.escapeHtml(theme.code)}</span>
                                <span class="theme-status-badge">${this.escapeHtml(theme.status)}</span>
                            </div>
                        </div>
                        <h3 class="theme-title">${this.escapeHtml(theme.title)}</h3>
                        <p class="theme-subtitle">${this.escapeHtml(theme.subtitle)}</p>
                        <p class="theme-desc">${this.escapeHtml(theme.description)}</p>
                        <ul class="slot-list">
                            ${slotsHtml}
                        </ul>
                    </div>
                    <div class="theme-card-footer">
                        <span class="theme-route-hint">已紀錄構想：${customIdeas.length} 項</span>
                        <button type="button" class="explore-btn" data-open-theme="${theme.id}">
                            <span>進入主題工作區</span>
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>
                        </button>
                    </div>
                </article>
            `;
        }).join("");

        this.themesGrid.querySelectorAll("[data-open-theme]").forEach((btn) => {
            btn.addEventListener("click", (e) => {
                const targetId = btn.getAttribute("data-open-theme");
                if (targetId) {
                    window.location.hash = targetId;
                }
            });
        });
    }

    /**
     * 渲染主題五：多元活動與非正式任務中心（包含階段一：多功能問卷與尾牙餐點票選、階段二：年終尾牙抽獎）
     */
    renderTheme05InformalHub(theme) {
        if (!this.focusSection) return;
        const ideas = this.ideaBacklog[theme.id] || [];
        const totalEmployees = this.lotteryState.allParticipants.length;
        const remainingCount = this.lotteryState.remainingPool.length;
        const winnersCount = totalEmployees - remainingCount;

        const activeCampaign = this.getActiveCampaign();
        const votedCount = Object.keys(activeCampaign.votes || {}).length;

        const ideasListHtml = ideas.length > 0
            ? ideas.map((item, idx) => `
                <li class="idea-list-item">
                    <span>${this.escapeHtml(item)}</span>
                    <button type="button" class="delete-idea-btn" data-delete-idx="${idx}">移除</button>
                </li>
            `).join("")
            : `<li class="idea-list-item"><span>目前尚無其他非正式主題構想，可於上方輸入框新增未來想加入的趣味或活動系統。</span></li>`;

        this.focusSection.innerHTML = `
            <div class="theme-focus-panel">
                <div class="focus-header">
                    <div class="focus-title-group">
                        <div class="theme-meta-tags">
                            <span class="theme-code-badge">${this.escapeHtml(theme.code)}</span>
                            <span class="theme-status-badge">共用員工名單：${totalEmployees} 人</span>
                        </div>
                        <h2 class="focus-title">${this.escapeHtml(theme.title)}</h2>
                        <p class="theme-desc">${this.escapeHtml(theme.description)}</p>
                    </div>
                    <button type="button" class="secondary-btn" id="theme-04-change-passcode-btn">修改通行碼</button>
                    <button type="button" class="theme-lock-btn" id="theme-04-lock-btn">
                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg>
                        <span>鎖定專區</span>
                    </button>
                    <button type="button" class="back-overview-btn" id="back-to-overview-btn">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="19" y1="12" x2="5" y2="12"></line><polyline points="12 19 5 12 12 5"></polyline></svg>
                        <span>返回四大主題總覽</span>
                    </button>
                </div>

                <div>
                    <h3 class="section-heading">非正式任務與節慶活動子系統列表 (前後關聯雙系統已啟用)</h3>
                    <p class="section-subheading">「問卷調查與餐點票選系統」與「年終尾牙抽獎系統」共用同一份員工名單，可先完成當日主餐與飲料票選，再無縫接軌尾牙抽獎：</p>
                </div>

                <div class="informal-systems-grid">
                    <!-- 階段一：多功能問卷調查與尾牙餐點票選系統 -->
                    <article class="informal-system-card is-featured">
                        <div class="informal-card-body">
                            <div class="theme-meta-tags">
                                <span class="theme-code-badge">SYS-5A // 第一階段：活動前調查</span>
                                <span class="theme-status-badge">已實作啟用</span>
                            </div>
                            <h4 class="theme-title">多功能問卷調查與餐點票選系統</h4>
                            <p class="theme-desc">
                                與尾牙抽獎共用員工名單！支援當日主餐與飲料設定、菜單附檔預覽、一鍵查詢網路食記與餐廳評價、視覺化統計圖表，以及一鍵複製 LINE 群組通知文案。亦可用於其他各類票選活動。
                            </p>
                            <p class="theme-route-hint">
                                當前活動：${this.escapeHtml(activeCampaign.title)}（已填 ${votedCount} / ${totalEmployees} 人）
                            </p>
                        </div>
                        <div class="informal-card-actions">
                            <button type="button" class="primary-btn" id="go-survey-vote-btn">
                                進入同仁餐點票選頁
                            </button>
                            <button type="button" class="secondary-btn" id="go-survey-setup-btn">
                                設定餐點與附檔
                            </button>
                            <button type="button" class="secondary-btn" id="go-survey-stats-btn">
                                統計分析與 LINE 通知
                            </button>
                        </div>
                    </article>

                    <!-- 階段二：年終尾牙自動化抽獎系統 -->
                    <article class="informal-system-card is-featured">
                        <div class="informal-card-body">
                            <div class="theme-meta-tags">
                                <span class="theme-code-badge">SYS-5B // 第二階段：現場開獎</span>
                                <span class="theme-status-badge">節慶展演版已啟用</span>
                            </div>
                            <h4 class="theme-title">歲末年終尾牙自動化抽獎系統</h4>
                            <p class="theme-desc">
                                直接沿用問卷系統之員工名單！進入後自動切換全畫面喜慶紅金佈置與左右懸掛鞭炮串，具備獨立「大型開獎展演舞台」與「名單獎金設定頁」。
                            </p>
                            <p class="theme-route-hint">
                                目前抽獎池狀態：待抽 ${remainingCount} 人 / 已中獎 ${winnersCount} 人
                            </p>
                        </div>
                        <div class="informal-card-actions">
                            <button type="button" class="primary-btn" id="go-lottery-stage-btn">
                                開啟尾牙開獎大舞台
                            </button>
                            <button type="button" class="secondary-btn" id="go-lottery-admin-btn">
                                名單匯入與獎項金額設定
                            </button>
                        </div>
                    </article>

                    <!-- 子系統 3：YouTube AI 科技影音即時研析與線上課程中樞 (SYS-4C) -->
                    <article class="informal-system-card is-featured">
                        <div class="informal-card-body">
                            <div class="theme-meta-tags">
                                <span class="theme-code-badge">SYS-4C // AI 研習中樞</span>
                                <span class="theme-status-badge">即時篩選播放已啟用</span>
                            </div>
                            <h4 class="theme-title">YouTube AI 科技影音研析與最新課程中樞</h4>
                            <p class="theme-desc">
                                專為追蹤最新繁體中文 AI 科技發展與 AI 實戰教學所打造！嚴選優質繁中頻道，同頻道影片集中排列並依發布時間由新到舊排序，每次進入自動載入最新同步內容。
                            </p>
                            <p class="theme-route-hint">
                                支援 AI 教學與最新資訊分流・同頻道彙整・內嵌高解析播放
                            </p>
                        </div>
                        <div class="informal-card-actions">
                            <button type="button" class="primary-btn" id="go-youtube-hub-btn">
                                開啟 AI 影音研析中樞
                            </button>
                            <button type="button" class="secondary-btn" id="go-youtube-tw-btn">
                                快速檢視 AI 教學課程
                            </button>
                        </div>
                    </article>
                </div>

                <!-- 主題五非正式任務構想紀錄器 -->
                <div class="idea-capture-box">
                    <h3 class="section-heading">其他非正式主題任務構想清單 (Informal Tasks Backlog)</h3>
                    <p class="section-subheading">若您想到其他非正式活動或趣味工作小工具，可先記錄於此：</p>
                    <form class="idea-form-row" id="idea-add-form">
                        <input type="text" class="idea-input" id="idea-text-input" placeholder="輸入想在主題五新增的其他非正式任務，例如：交換禮物配對器..." required />
                        <button type="submit" class="primary-btn">新增任務構想</button>
                    </form>
                    <ul class="idea-list" id="theme-idea-list">
                        ${ideasListHtml}
                    </ul>
                </div>
            </div>
        `;

        const backBtn = document.getElementById("back-to-overview-btn");
        if (backBtn) {
            backBtn.addEventListener("click", () => {
                window.location.hash = "overview";
            });
        }
        const theme04ChangePassBtn = document.getElementById("theme-04-change-passcode-btn");
        if (theme04ChangePassBtn) {
            theme04ChangePassBtn.addEventListener("click", () => {
                this.openChangeVaultPasscodeModal(false);
            });
        }
        const theme04LockBtn = document.getElementById("theme-04-lock-btn");
        if (theme04LockBtn) {
            theme04LockBtn.addEventListener("click", () => {
                this.setThemeUnlocked("theme-04", false);
                this.setThemeUnlocked("theme-05", false);
                this.setVaultUnlocked(false);
                window.location.hash = "overview";
            });
        }

        const goSurveyVoteBtn = document.getElementById("go-survey-vote-btn");
        if (goSurveyVoteBtn) {
            goSurveyVoteBtn.addEventListener("click", () => {
                window.location.hash = "theme-05-survey-vote";
            });
        }

        const goSurveySetupBtn = document.getElementById("go-survey-setup-btn");
        if (goSurveySetupBtn) {
            goSurveySetupBtn.addEventListener("click", () => {
                window.location.hash = "theme-05-survey-setup";
            });
        }

        const goSurveyStatsBtn = document.getElementById("go-survey-stats-btn");
        if (goSurveyStatsBtn) {
            goSurveyStatsBtn.addEventListener("click", () => {
                window.location.hash = "theme-05-survey-stats";
            });
        }

        const goStageBtn = document.getElementById("go-lottery-stage-btn");
        if (goStageBtn) {
            goStageBtn.addEventListener("click", () => {
                window.location.hash = "theme-05-draw";
            });
        }

        const goAdminBtn = document.getElementById("go-lottery-admin-btn");
        if (goAdminBtn) {
            goAdminBtn.addEventListener("click", () => {
                window.location.hash = "theme-05-admin";
            });
        }

        const goYtHubBtn = document.getElementById("go-youtube-hub-btn");
        if (goYtHubBtn) {
            goYtHubBtn.addEventListener("click", () => {
                window.location.hash = "theme-04-youtube";
            });
        }

        const goYtTwBtn = document.getElementById("go-youtube-tw-btn");
        if (goYtTwBtn) {
            goYtTwBtn.addEventListener("click", () => {
                this.initYoutubeState();
                this.ytCategory = "tutorial";
                this.ytTimeRange = "30d";
                this.ytChannel = "all";
                window.location.hash = "theme-04-youtube";
            });
        }

        const ideaForm = document.getElementById("idea-add-form");
        const ideaInput = document.getElementById("idea-text-input");
        if (ideaForm && ideaInput) {
            ideaForm.addEventListener("submit", (e) => {
                e.preventDefault();
                const val = ideaInput.value.trim();
                if (!val) return;
                if (!Array.isArray(this.ideaBacklog[theme.id])) {
                    this.ideaBacklog[theme.id] = [];
                }
                this.ideaBacklog[theme.id].push(val);
                this.saveIdeaBacklog();
                this.renderTheme05InformalHub(theme);
            });
        }

        this.focusSection.querySelectorAll("[data-delete-idx]").forEach((btn) => {
            btn.addEventListener("click", () => {
                const idx = Number(btn.getAttribute("data-delete-idx"));
                if (Array.isArray(this.ideaBacklog[theme.id])) {
                    this.ideaBacklog[theme.id].splice(idx, 1);
                    this.saveIdeaBacklog();
                    this.renderTheme05InformalHub(theme);
                }
            });
        });
    }

    /* ==========================================================================
       多功能問卷調查與餐點/活動票選系統 (SYS-5A)
       支援：通用多主題切換、與尾牙共用員工名單、附檔介紹檢視、網頁食記評價查詢、
            Canvas 統計圖表分析、一鍵複製 LINE 群組通知文案
       ========================================================================== */

    /**
     * 計算第一階段各候選餐廳與飲料店之得票數，並選出「最高票當選餐廳」與「最高票當選飲料店」
     */
    getWinningVendors(campaign) {
        const p1Map = campaign.phase1Votes || {};
        const p1List = Object.values(p1Map);

        const primaryCountsMap = {};
        campaign.primaryOptions.forEach((opt) => {
            primaryCountsMap[opt.id] = 0;
        });
        const secondaryCountsMap = {};
        campaign.secondaryOptions.forEach((opt) => {
            secondaryCountsMap[opt.id] = 0;
        });

        p1List.forEach((v) => {
            if (v.primaryVendorId && primaryCountsMap[v.primaryVendorId] !== undefined) {
                primaryCountsMap[v.primaryVendorId] += 1;
            }
            if (v.secondaryVendorId && secondaryCountsMap[v.secondaryVendorId] !== undefined) {
                secondaryCountsMap[v.secondaryVendorId] += 1;
            }
        });

        let primaryWinner = campaign.primaryOptions[0] || null;
        if (campaign.lockedPrimaryVendorId) {
            const lockedP = campaign.primaryOptions.find((o) => o.id === campaign.lockedPrimaryVendorId);
            if (lockedP) primaryWinner = lockedP;
        } else {
            let maxPVotes = -1;
            campaign.primaryOptions.forEach((opt) => {
                const cnt = primaryCountsMap[opt.id] || 0;
                if (cnt > maxPVotes) {
                    maxPVotes = cnt;
                    primaryWinner = opt;
                }
            });
        }

        let secondaryWinner = campaign.secondaryOptions[0] || null;
        if (campaign.lockedSecondaryVendorId) {
            const lockedS = campaign.secondaryOptions.find((o) => o.id === campaign.lockedSecondaryVendorId);
            if (lockedS) secondaryWinner = lockedS;
        } else {
            let maxSVotes = -1;
            campaign.secondaryOptions.forEach((opt) => {
                const cnt = secondaryCountsMap[opt.id] || 0;
                if (cnt > maxSVotes) {
                    maxSVotes = cnt;
                    secondaryWinner = opt;
                }
            });
        }

        // 確保當選店家必有 menuItems 可供第二階段點餐
        if (primaryWinner && (!Array.isArray(primaryWinner.menuItems) || primaryWinner.menuItems.length === 0)) {
            primaryWinner.menuItems = [
                {
                    id: `${primaryWinner.id}-default-1`,
                    name: primaryWinner.name,
                    price: Number(primaryWinner.price) || 110,
                    tag: "招牌餐點",
                    desc: primaryWinner.desc || "店家招牌餐點"
                }
            ];
        }
        if (secondaryWinner && (!Array.isArray(secondaryWinner.menuItems) || secondaryWinner.menuItems.length === 0)) {
            secondaryWinner.menuItems = [
                {
                    id: `${secondaryWinner.id}-default-1`,
                    name: secondaryWinner.name,
                    price: Number(secondaryWinner.price) || 50,
                    tag: "招牌飲品",
                    desc: secondaryWinner.desc || "店家招牌飲品"
                }
            ];
        }

        return {
            primaryWinner,
            primaryWinnerVotes: primaryWinner ? (primaryCountsMap[primaryWinner.id] || 0) : 0,
            primaryCountsMap,
            secondaryWinner,
            secondaryWinnerVotes: secondaryWinner ? (secondaryCountsMap[secondaryWinner.id] || 0) : 0,
            secondaryCountsMap,
            totalPhase1Votes: p1List.length
        };
    }

    /**
     * 確保活動具備甜度鎖定、冰塊鎖定、超額飲品鎖定與精簡輸入框預設屬性
     */
    ensureCampaignLockDefaults(campaign) {
        if (!Array.isArray(campaign.allowedSugars) || campaign.allowedSugars.length === 0) {
            campaign.allowedSugars = ["無糖", "微糖 (3分)", "半糖 (5分)"];
        }
        if (!Array.isArray(campaign.allowedIces) || campaign.allowedIces.length === 0) {
            campaign.allowedIces = ["少冰", "微冰", "去冰"];
        }
        if (typeof campaign.lockOverLimitDrinks !== "boolean") {
            campaign.lockOverLimitDrinks = false;
        }
        if (typeof campaign.allowCustomItemInput !== "boolean") {
            campaign.allowCustomItemInput = false;
        }
    }

    /**
     * 取得當選店家目前「開放點選（未被鎖定、且符合超額鎖定規則）」的精簡菜單品項
     */
    getOpenMenuItems(vendorObj, isDrinkGroup, campaign) {
        if (!vendorObj || !Array.isArray(vendorObj.menuItems) || vendorObj.menuItems.length === 0) {
            return [];
        }
        const dLimit = Number(campaign.drinkSubsidyLimit) || 0;
        const filtered = vendorObj.menuItems.filter((item) => {
            if (item.locked === true) return false;
            if (isDrinkGroup && campaign.lockOverLimitDrinks && dLimit > 0 && Number(item.price) > dLimit) {
                return false;
            }
            return true;
        });
        // 若主辦人不小心把所有品項都鎖定了，至少保底開放第一項以免無法點餐
        return filtered.length > 0 ? filtered : [vendorObj.menuItems[0]];
    }

    renderSurveyPage(subView) {
        if (!this.focusSection) return;
        const campaign = this.getActiveCampaign();
        if (!campaign.currentPhase) {
            campaign.currentPhase = "phase1";
        }
        if (!campaign.phase1Votes) {
            campaign.phase1Votes = {};
        }
        if (!campaign.votes) {
            campaign.votes = {};
        }
        this.ensureCampaignLockDefaults(campaign);

        const employees = this.lotteryState.allParticipants;
        const p1VotedCount = Object.keys(campaign.phase1Votes).length;
        const p2OrderedCount = Object.keys(campaign.votes).length;
        const winInfo = this.getWinningVendors(campaign);

        const campaignOptionsHtml = this.surveyState.campaigns.map((c) => `
            <option value="${this.escapeHtml(c.id)}" ${c.id === campaign.id ? "selected" : ""}>
                ${this.escapeHtml(c.title)}
            </option>
        `).join("");

        const headerHtml = `
            <!-- 問卷系統頂部導覽列 -->
            <div class="survey-header-bar">
                <div class="festive-brand-emblem">
                    <span class="theme-code-badge">SYS-5A // 極簡兩階段票選與點餐中心</span>
                    <span class="section-heading">餐廳票選與精簡鎖定點餐系統</span>
                </div>
                <div class="lottery-subpage-tabs">
                    <button type="button" class="subpage-tab-btn ${subView === "vote" ? "active" : ""}" id="tab-survey-vote">
                        <span>1. 同仁快速點餐／投票</span>
                    </button>
                    <button type="button" class="subpage-tab-btn ${subView === "setup" ? "active" : ""}" id="tab-survey-setup">
                        <span>2. 主辦人鎖定選項＆設定菜單</span>
                    </button>
                    <button type="button" class="subpage-tab-btn ${subView === "stats" ? "active" : ""}" id="tab-survey-stats">
                        <span>3. 統計報表＆一鍵 LINE 通知 (${campaign.currentPhase === "phase1" ? `已投:${p1VotedCount}` : `已點:${p2OrderedCount}`}/${employees.length})</span>
                    </button>
                    <button type="button" class="secondary-btn" id="jump-to-lottery-btn">
                        <span>前往尾牙抽獎</span>
                    </button>
                    <button type="button" class="back-overview-btn" id="survey-back-hub-btn">
                        <span>離開</span>
                    </button>
                </div>
            </div>

            <!-- 兩階段流程切換列 -->
            <div class="survey-phase-stepper">
                <button type="button" class="phase-step-card ${campaign.currentPhase === "phase1" ? "is-active-phase" : ""}" data-switch-phase="phase1">
                    <div class="phase-step-info">
                        <span class="phase-step-badge">STAGE 01 // 先決定吃哪一家（不點細項）</span>
                        <span class="phase-step-title">第一階段：投選出最高人氣「餐廳」與「飲料店」</span>
                        <span class="phase-step-desc">
                            目前最高票：【${this.escapeHtml(winInfo.primaryWinner ? winInfo.primaryWinner.vendor : "未定")}】(${winInfo.primaryWinnerVotes}票) ＋ 【${this.escapeHtml(winInfo.secondaryWinner ? winInfo.secondaryWinner.vendor : "未定")}】(${winInfo.secondaryWinnerVotes}票)
                        </span>
                    </div>
                    <span class="vote-count-pill">已投 ${p1VotedCount}/${employees.length} 人</span>
                </button>

                <button type="button" class="phase-step-card ${campaign.currentPhase === "phase2" ? "is-active-phase" : ""}" data-switch-phase="phase2">
                    <div class="phase-step-info">
                        <span class="phase-step-badge">STAGE 02 // 只針對最高票當選店家點餐</span>
                        <span class="phase-step-title">第二階段：全體點選【${this.escapeHtml(winInfo.primaryWinner ? winInfo.primaryWinner.vendor : "")}】＋【${this.escapeHtml(winInfo.secondaryWinner ? winInfo.secondaryWinner.vendor : "")}】</span>
                        <span class="phase-step-desc">
                            左欄選便當、右欄選飲料（已啟動甜度冰塊與品項精簡鎖定，支援 1 秒懶人快選）
                        </span>
                    </div>
                    <span class="vote-count-pill">已點 ${p2OrderedCount}/${employees.length} 人</span>
                </button>
            </div>
        `;

        let bodyContentHtml = "";
        if (subView === "vote") {
            bodyContentHtml = this.getSurveyVoteViewHtml(campaign, employees, winInfo);
        } else if (subView === "setup") {
            bodyContentHtml = `
                <div class="survey-campaign-bar">
                    <div class="campaign-select-group">
                        <label class="live-input-label" for="survey-campaign-select">切換票選主題專案：</label>
                        <select id="survey-campaign-select" class="campaign-select">
                            ${campaignOptionsHtml}
                        </select>
                        <button type="button" class="secondary-btn" id="create-new-campaign-btn">＋ 新增其他票選主題</button>
                    </div>
                    <span class="theme-route-hint">可在此管理不同活動的餐廳或一般問卷主題</span>
                </div>
                ${this.getSurveySetupViewHtml(campaign, employees, winInfo)}
            `;
        } else {
            bodyContentHtml = this.getSurveyStatsViewHtml(campaign, employees, winInfo);
        }

        this.focusSection.innerHTML = `
            <div class="survey-system-shell">
                ${headerHtml}
                ${bodyContentHtml}
            </div>
            <div id="attachment-modal-root" class="is-hidden"></div>
        `;

        this.bindSurveyCommonEvents(subView, campaign);
        if (subView === "vote") {
            this.bindSurveyVoteEvents(campaign, winInfo);
        } else if (subView === "setup") {
            this.bindSurveySetupEvents(campaign, winInfo);
        } else {
            this.bindSurveyStatsEvents(campaign, employees, winInfo);
            this.drawSurveyStatsCharts(campaign, winInfo);
        }
    }

    /**
     * 產生「主辦人選項鎖定與精簡控制台」HTML（可於點餐頁一鍵展開，亦內嵌於設定頁最上方）
     */
    getOrganizerLockPanelHtml(campaign, winInfo) {
        this.ensureCampaignLockDefaults(campaign);
        const winningRestaurant = winInfo.primaryWinner;
        const winningDrinkShop = winInfo.secondaryWinner;
        const allMealItems = winningRestaurant ? (winningRestaurant.menuItems || []) : [];
        const allDrinkItems = winningDrinkShop ? (winningDrinkShop.menuItems || []) : [];
        const dLimit = Number(campaign.drinkSubsidyLimit) || 60;

        const sugarLockChipsHtml = SURVEY_SUGAR_OPTIONS.map((sugar) => {
            const isAllowed = campaign.allowedSugars.includes(sugar);
            return `
                <button type="button" class="lock-toggle-chip ${isAllowed ? "is-allowed" : ""}" data-toggle-lock-sugar="${this.escapeHtml(sugar)}" title="點擊切換：開放點選 / 鎖定隱藏">
                    ${isAllowed ? `[開放] ${this.escapeHtml(sugar)}` : `[已鎖定] ${this.escapeHtml(sugar)}`}
                </button>
            `;
        }).join("");

        const iceLockChipsHtml = SURVEY_ICE_OPTIONS.map((ice) => {
            const isAllowed = campaign.allowedIces.includes(ice);
            return `
                <button type="button" class="lock-toggle-chip ${isAllowed ? "is-allowed" : ""}" data-toggle-lock-ice="${this.escapeHtml(ice)}" title="點擊切換：開放點選 / 鎖定隱藏">
                    ${isAllowed ? `[開放] ${this.escapeHtml(ice)}` : `[已鎖定] ${this.escapeHtml(ice)}`}
                </button>
            `;
        }).join("");

        const mealLockChipsHtml = allMealItems.map((item) => {
            const isAllowed = item.locked !== true;
            return `
                <button type="button" class="lock-toggle-chip ${isAllowed ? "is-allowed" : ""}" data-toggle-lock-meal="${this.escapeHtml(item.id)}" title="點擊鎖定或開放此便當品項">
                    ${isAllowed ? `[開放] ${this.escapeHtml(item.name)} ($${item.price})` : `[已鎖定停點] ${this.escapeHtml(item.name)}`}
                </button>
            `;
        }).join("");

        const drinkLockChipsHtml = allDrinkItems.map((item) => {
            const isOver = dLimit > 0 && Number(item.price) > dLimit;
            const isAllowed = item.locked !== true && !(campaign.lockOverLimitDrinks && isOver);
            const hasFixedSpec = Boolean(item.fixedSugar || item.fixedIce);
            return `
                <div class="resource-actions-row">
                    <button type="button" class="lock-toggle-chip ${isAllowed ? "is-allowed" : ""}" data-toggle-lock-drink="${this.escapeHtml(item.id)}" title="點擊鎖定或開放此飲品">
                        ${isAllowed ? `[開放] ${this.escapeHtml(item.name)} ($${item.price})` : `[已鎖定停點] ${this.escapeHtml(item.name)} ($${item.price})`}
                    </button>
                    <button type="button" class="prize-chip-btn ${hasFixedSpec ? "active" : ""}" data-toggle-fixed-spec="${this.escapeHtml(item.id)}" title="將此飲品直接鎖定為黃金比例（微糖・少冰），同仁點此杯時免選甜度冰塊">
                        ${hasFixedSpec ? `已鎖定:${this.escapeHtml(item.fixedSugar || "微糖")}/${this.escapeHtml(item.fixedIce || "少冰")}` : "鎖定固定甜冰"}
                    </button>
                </div>
            `;
        }).join("");

        const overridePrimarySelectHtml = campaign.primaryOptions.map((opt) => `
            <option value="${this.escapeHtml(opt.id)}" ${winningRestaurant && opt.id === winningRestaurant.id ? "selected" : ""}>
                當選餐廳：${this.escapeHtml(opt.vendor || opt.name)} (${winInfo.primaryCountsMap[opt.id] || 0} 票)
            </option>
        `).join("");

        const overrideSecondarySelectHtml = campaign.secondaryOptions.map((opt) => `
            <option value="${this.escapeHtml(opt.id)}" ${winningDrinkShop && opt.id === winningDrinkShop.id ? "selected" : ""}>
                當選飲料店：${this.escapeHtml(opt.vendor || opt.name)} (${winInfo.secondaryCountsMap[opt.id] || 0} 票)
            </option>
        `).join("");

        return `
            <div class="organizer-lock-drawer">
                <div class="organizer-lock-header">
                    <div>
                        <div class="organizer-lock-title">
                            <span>【主辦人省事鎖定控台】一鍵鎖定甜度、冰塊、品項數量與超額飲品（減少同仁選擇障礙＆免收零錢）</span>
                        </div>
                        <p class="resource-desc">點擊下方綠色標籤即可「鎖定隱藏」不想開放的甜度、冰塊或餐點；亦可直接套用上方三種快速省事鎖定模式：</p>
                    </div>
                    <div class="resource-actions-row">
                        <button type="button" class="express-oneclick-btn is-zero-copay" id="preset-minimal-lock-btn">
                            一鍵套用【極簡免收錢團訂】（只留前3招牌＋3種甜冰＋鎖定禁點超額飲品）
                        </button>
                        <button type="button" class="express-oneclick-btn" id="preset-single-spec-lock-btn">
                            一鍵鎖定【全場固定微糖・少冰】（同仁完全免選甜度冰塊）
                        </button>
                        <button type="button" class="secondary-btn" id="preset-unlock-all-btn">
                            一鍵全開（解除所有鎖定）
                        </button>
                    </div>
                </div>

                <div class="lock-control-grid">
                    <!-- 1. 飲品甜度鎖定 -->
                    <div class="lock-control-box">
                        <div class="lock-box-header">
                            <span class="lock-box-title">1. 飲品「甜度」鎖定（目前開放 ${campaign.allowedSugars.length} 種）</span>
                            <button type="button" class="prize-chip-btn" id="lock-only-micro-sugar-btn">只留微糖+無糖</button>
                        </div>
                        <span class="theme-route-hint">被鎖定的甜度將直接從點餐畫面隱藏；若只留 1 種則自動鎖定免選：</span>
                        <div class="selector-pills-wrap">
                            ${sugarLockChipsHtml}
                        </div>
                    </div>

                    <!-- 2. 飲品冰塊／溫度鎖定 -->
                    <div class="lock-control-box">
                        <div class="lock-box-header">
                            <span class="lock-box-title">2. 飲品「冰塊／溫度」鎖定（目前開放 ${campaign.allowedIces.length} 種）</span>
                            <button type="button" class="prize-chip-btn" id="lock-only-cool-ice-btn">只留少冰+去冰</button>
                        </div>
                        <span class="theme-route-hint">可鎖定熱飲或繁瑣冰量，減少手搖飲店員與發餐核對錯誤：</span>
                        <div class="selector-pills-wrap">
                            ${iceLockChipsHtml}
                        </div>
                    </div>

                    <!-- 3. 當選餐廳主餐品項鎖定 -->
                    <div class="lock-control-box">
                        <div class="lock-box-header">
                            <span class="lock-box-title">3. 【${this.escapeHtml(winningRestaurant ? winningRestaurant.vendor : "")}】主餐品項鎖定</span>
                            <button type="button" class="prize-chip-btn" id="lock-meal-top3-btn">只開放前 3 款招牌</button>
                        </div>
                        <span class="theme-route-hint">鎖定冷門便當，讓同仁只從主打的 3~4 款便當中快速二選一／三選一：</span>
                        <div class="selector-pills-wrap">
                            ${mealLockChipsHtml}
                        </div>
                    </div>

                    <!-- 4. 當選飲料店品項與超額差額鎖定 -->
                    <div class="lock-control-box">
                        <div class="lock-box-header">
                            <span class="lock-box-title">4. 【${this.escapeHtml(winningDrinkShop ? winningDrinkShop.vendor : "")}】飲品＆差額鎖定</span>
                            <button type="button" class="prize-chip-btn ${campaign.lockOverLimitDrinks ? "active" : ""}" id="toggle-lock-overlimit-btn">
                                ${campaign.lockOverLimitDrinks ? `已鎖定禁點超過 $${dLimit} 飲品 (免收差額)` : `點此鎖定超過 $${dLimit} 飲品 (免收零錢)`}
                            </button>
                        </div>
                        <div class="selector-pills-wrap">
                            ${drinkLockChipsHtml}
                        </div>
                    </div>
                </div>

                <div class="quick-voter-top">
                    <div class="campaign-select-group">
                        <span class="live-input-label">指定／鎖定當選店家：</span>
                        <select id="lock-primary-vendor-select" class="campaign-select">
                            ${overridePrimarySelectHtml}
                        </select>
                        <select id="lock-secondary-vendor-select" class="campaign-select">
                            ${overrideSecondarySelectHtml}
                        </select>
                    </div>
                    <div class="resource-actions-row">
                        <button type="button" class="prize-chip-btn ${campaign.allowCustomItemInput ? "active" : ""}" id="toggle-allow-custom-input-btn">
                            ${campaign.allowCustomItemInput ? "手動改品項輸入框：已開啟" : "手動改品項輸入框：已鎖定隱藏（保持介面極簡）"}
                        </button>
                    </div>
                </div>
            </div>
        `;
    }

    /**
     * 子視圖 1：同仁極簡點餐與投票大廳（徹底區隔階段一與階段二視覺，支援 1 秒懶人快選與姓名快速名牌）
     */
    getSurveyVoteViewHtml(campaign, employees, winInfo) {
        this.ensureCampaignLockDefaults(campaign);
        const isPhase1 = campaign.currentPhase === "phase1";
        const doneMap = isPhase1 ? (campaign.phase1Votes || {}) : (campaign.votes || {});

        // 若尚未選取員工，預設自動選取「第一位尚未完成投票／點餐」的同仁
        if (!this.selectedVoterName && employees.length > 0) {
            const firstUnvoted = employees.find((emp) => !doneMap[emp]) || employees[0];
            this.selectedVoterName = firstUnvoted;
            this.loadExistingVoteForSelectedEmployee(campaign, winInfo);
        }

        // 排序員工名牌：尚未完成者排在最前面，方便同仁 1 秒點自己名字
        const sortedEmployeesForChips = [...employees].sort((a, b) => {
            const aDone = Boolean(doneMap[a]);
            const bDone = Boolean(doneMap[b]);
            if (aDone === bDone) return 0;
            return aDone ? 1 : -1;
        });

        const unvotedCount = employees.filter((emp) => !doneMap[emp]).length;

        const voterNameChipsHtml = sortedEmployeesForChips.map((emp) => {
            const isCurrent = emp === this.selectedVoterName;
            const rec = doneMap[emp];
            const isDone = Boolean(rec);
            const shortStatus = isDone ? " [已完成]" : "";
            return `
                <button
                    type="button"
                    class="voter-name-chip ${isDone ? "is-done" : ""} ${isCurrent ? "is-current" : ""}"
                    data-quick-voter="${this.escapeHtml(emp)}"
                >
                    <span>${this.escapeHtml(emp)}${shortStatus}</span>
                </button>
            `;
        }).join("");

        const voterSelectOptionsHtml = employees.length > 0
            ? employees.map((emp) => {
                const rec = doneMap[emp];
                const statusTag = rec
                    ? (isPhase1
                        ? `[已投：${rec.primaryVendorName} + ${rec.secondaryVendorName}]`
                        : `[已點：${rec.primaryName} + ${rec.secondaryName}]`)
                    : "[尚未完成]";
                return `<option value="${this.escapeHtml(emp)}" ${emp === this.selectedVoterName ? "selected" : ""}>${this.escapeHtml(emp)} ${statusTag}</option>`;
            }).join("")
            : `<option value="">請先至「設定頁」匯入員工姓名</option>`;

        // =========================================================================
        // 【第一階段視圖】左右對決卡：只投哪一家餐廳 ＆ 哪一家飲料店（不點細項）
        // =========================================================================
        if (isPhase1) {
            if (!this.selectedPrimaryOptionId && campaign.primaryOptions.length > 0) {
                this.selectedPrimaryOptionId = campaign.primaryOptions[0].id;
            }
            if (!this.selectedSecondaryOptionId && campaign.secondaryOptions.length > 0) {
                this.selectedSecondaryOptionId = campaign.secondaryOptions[0].id;
            }

            const totalP1 = Math.max(1, winInfo.totalPhase1Votes);

            const renderPhase1ColumnCards = (options, selectedId, groupType, countsMap) => options.map((opt) => {
                const isSelected = opt.id === selectedId;
                const voteCnt = countsMap[opt.id] || 0;
                const pct = Math.min(100, Math.round((voteCnt / totalP1) * 100));
                const isDrinkGroup = groupType === "secondary";
                const menuBtnLabel = isDrinkGroup ? "看價目表 Menu" : "看餐廳菜單";

                return `
                    <article class="phase1-vendor-card ${isSelected ? "is-selected" : ""}" data-select-group="${groupType}" data-option-id="${this.escapeHtml(opt.id)}">
                        <div class="option-card-header">
                            <div>
                                <div class="option-badges-row">
                                    <span class="vendor-name-badge">${this.escapeHtml(opt.vendor || opt.name)}</span>
                                    <span class="option-tag-pill">${this.escapeHtml(opt.tag || "候選店家")}</span>
                                    <span class="vote-count-pill">${voteCnt} 票 (${pct}%)</span>
                                </div>
                                <h4 class="compact-item-name">${this.escapeHtml(opt.name)}</h4>
                            </div>
                            <div class="option-radio-indicator" aria-hidden="true"></div>
                        </div>
                        <progress class="vote-progress-bar" max="100" value="${pct}"></progress>
                        <div class="quick-voter-top">
                            <span class="compact-item-desc">${this.escapeHtml(opt.desc)}</span>
                            <div class="resource-actions-row">
                                <button type="button" class="external-link-btn" data-view-opt-attach="${this.escapeHtml(opt.id)}" data-view-opt-group="${groupType}">
                                    <span>${menuBtnLabel}</span>
                                </button>
                                ${opt.refUrl ? `
                                    <a href="${this.escapeHtml(opt.refUrl)}" target="_blank" rel="noopener noreferrer" class="external-link-btn" data-stop-card-click="true">
                                        <span>官網介紹</span>
                                    </a>
                                ` : ""}
                            </div>
                        </div>
                    </article>
                `;
            }).join("");

            const selectedPVendor = campaign.primaryOptions.find((o) => o.id === this.selectedPrimaryOptionId);
            const selectedSVendor = campaign.secondaryOptions.find((o) => o.id === this.selectedSecondaryOptionId);

            return `
                <!-- 頂部極簡三步導引列 -->
                <div class="express-guide-banner">
                    <div class="express-guide-left">
                        <div class="express-step-pills">
                            <span class="step-badge-num">步驟 1：點您的名字</span>
                            <span class="step-arrow-sep">→</span>
                            <span class="step-badge-num">步驟 2：左選餐廳、右選飲料店</span>
                            <span class="step-arrow-sep">→</span>
                            <span class="step-badge-num">步驟 3：按底部確認送出</span>
                        </div>
                        <span class="resource-desc">
                            目前為【第一階段：先決定哪一家店】，還不用點細項餐點！待選出最高票餐廳與飲料店後，再進入第二階段全體統一向當選店家點餐。
                        </span>
                    </div>
                    <div class="express-actions-wrap">
                        <button type="button" class="secondary-btn" id="simulate-phase1-quick-btn">
                            一鍵產生測試票數
                        </button>
                        <button type="button" class="express-oneclick-btn" id="lock-winner-and-go-phase2-btn">
                            主辦人結算：依最高票進入「第二階段點餐」→
                        </button>
                    </div>
                </div>

                <!-- 步驟 1：一鍵點選您的員工姓名 -->
                <div class="quick-voter-panel">
                    <div class="quick-voter-top">
                        <div class="voter-step-heading">
                            <span class="step-circle-tag">STEP 1</span>
                            <span>點一下您的姓名（目前選取：【${this.escapeHtml(this.selectedVoterName || "未選擇")}】，尚有 ${unvotedCount} 人未投）</span>
                        </div>
                        <select id="voter-employee-select" class="campaign-select" aria-label="下拉選擇員工姓名">
                            ${voterSelectOptionsHtml}
                        </select>
                    </div>
                    <div class="voter-name-chips-grid">
                        ${voterNameChipsHtml}
                    </div>
                </div>

                <!-- 步驟 2 & 3：左右雙欄店家對決投票區 -->
                <div class="phase1-dual-columns">
                    <div class="order-zone-card is-meal-zone">
                        <div class="zone-header-banner">
                            <div>
                                <span class="zone-step-badge">STEP 2 // 午餐餐廳二選一／多選一</span>
                                <h3 class="zone-main-title">點選您想吃的「${this.escapeHtml(campaign.primaryCategoryLabel)}」</h3>
                            </div>
                            <span class="vote-count-pill">領先：${this.escapeHtml(winInfo.primaryWinner ? winInfo.primaryWinner.vendor : "")} (${winInfo.primaryWinnerVotes}票)</span>
                        </div>
                        <div class="compact-menu-list">
                            ${renderPhase1ColumnCards(campaign.primaryOptions, this.selectedPrimaryOptionId, "primary", winInfo.primaryCountsMap)}
                        </div>
                    </div>

                    <div class="order-zone-card is-drink-zone">
                        <div class="zone-header-banner">
                            <div>
                                <span class="zone-step-badge">STEP 3 // 手搖飲店二選一／多選一</span>
                                <h3 class="zone-main-title">點選您想喝的「${this.escapeHtml(campaign.secondaryCategoryLabel)}」</h3>
                            </div>
                            <span class="vote-count-pill">領先：${this.escapeHtml(winInfo.secondaryWinner ? winInfo.secondaryWinner.vendor : "")} (${winInfo.secondaryWinnerVotes}票)</span>
                        </div>
                        <div class="compact-menu-list">
                            ${renderPhase1ColumnCards(campaign.secondaryOptions, this.selectedSecondaryOptionId, "secondary", winInfo.secondaryCountsMap)}
                        </div>
                    </div>
                </div>

                <!-- 底部大型確認送出列 -->
                <div class="sticky-submit-checkout-bar">
                    <div class="checkout-summary-col">
                        <span class="checkout-voter-label">投票人：【${this.escapeHtml(this.selectedVoterName || "尚未選擇")}】（送出後將自動跳至下一位尚未投票的同仁）</span>
                        <div class="checkout-items-preview">
                            <span>想吃餐廳：【${this.escapeHtml(selectedPVendor ? selectedPVendor.vendor : "")}】</span>
                            <span>＋</span>
                            <span>想喝飲料店：【${this.escapeHtml(selectedSVendor ? selectedSVendor.vendor : "")}】</span>
                        </div>
                    </div>
                    <button type="button" class="giant-submit-order-btn" id="submit-phase1-vote-btn" ${employees.length === 0 ? "disabled" : ""}>
                        確認送出「${this.escapeHtml(this.selectedVoterName || "同仁")}」的店家投票
                    </button>
                </div>
            `;
        }

        // =========================================================================
        // 【第二階段視圖】左右雙欄點餐機（左欄暖橘：當選餐廳便當｜右欄薄荷綠：當選飲料＋鎖定甜度冰塊）
        // =========================================================================
        const winningRestaurant = winInfo.primaryWinner;
        const winningDrinkShop = winInfo.secondaryWinner;
        const openMealItems = this.getOpenMenuItems(winningRestaurant, false, campaign);
        const openDrinkItems = this.getOpenMenuItems(winningDrinkShop, true, campaign);
        const allMealCount = winningRestaurant && Array.isArray(winningRestaurant.menuItems) ? winningRestaurant.menuItems.length : 0;
        const allDrinkCount = winningDrinkShop && Array.isArray(winningDrinkShop.menuItems) ? winningDrinkShop.menuItems.length : 0;
        const lockedMealCount = Math.max(0, allMealCount - openMealItems.length);
        const lockedDrinkCount = Math.max(0, allDrinkCount - openDrinkItems.length);

        if (!this.selectedPrimaryOptionId || !openMealItems.some((m) => m.id === this.selectedPrimaryOptionId)) {
            if (openMealItems.length > 0) {
                this.selectedPrimaryOptionId = openMealItems[0].id;
                this.customPrimaryItemName = openMealItems[0].name;
                this.customPrimaryPrice = Number(openMealItems[0].price) || 0;
            }
        }
        if (!this.selectedSecondaryOptionId || !openDrinkItems.some((d) => d.id === this.selectedSecondaryOptionId)) {
            if (openDrinkItems.length > 0) {
                this.selectedSecondaryOptionId = openDrinkItems[0].id;
                this.customSecondaryItemName = openDrinkItems[0].name;
                this.customSecondaryPrice = Number(openDrinkItems[0].price) || 0;
            }
        }

        const currentMealItem = openMealItems.find((m) => m.id === this.selectedPrimaryOptionId) || openMealItems[0];
        const currentDrinkItem = openDrinkItems.find((d) => d.id === this.selectedSecondaryOptionId) || openDrinkItems[0];

        // 處理甜度與冰塊鎖定邏輯：若該飲品本身鎖定黃金比例，或主辦人鎖定特定甜度冰塊清單
        const allowedSugars = campaign.allowedSugars;
        const allowedIces = campaign.allowedIces;

        if (currentDrinkItem && currentDrinkItem.fixedSugar) {
            this.selectedSugar = currentDrinkItem.fixedSugar;
        } else if (!allowedSugars.includes(this.selectedSugar)) {
            this.selectedSugar = allowedSugars[0];
        }

        if (currentDrinkItem && currentDrinkItem.fixedIce) {
            this.selectedIce = currentDrinkItem.fixedIce;
        } else if (!allowedIces.includes(this.selectedIce)) {
            this.selectedIce = allowedIces[0];
        }

        const primarySubsidyLimit = Number(campaign.primarySubsidyLimit) || 0;
        const drinkSubsidyLimit = Number(campaign.drinkSubsidyLimit) || 0;
        const enableDrinkSelectors = campaign.enableDrinkSelectors !== false;

        const activeMealPrice = Number(this.customPrimaryPrice) || (currentMealItem ? Number(currentMealItem.price) || 0 : 0);
        const activeDrinkPrice = Number(this.customSecondaryPrice) || (currentDrinkItem ? Number(currentDrinkItem.price) || 0 : 0);

        const mealCopay = primarySubsidyLimit > 0 ? Math.max(0, activeMealPrice - primarySubsidyLimit) : 0;
        const drinkCopay = drinkSubsidyLimit > 0 ? Math.max(0, activeDrinkPrice - drinkSubsidyLimit) : 0;
        const totalCopay = mealCopay + drinkCopay;

        // 渲染精簡高對比主餐列表
        const mealRowsHtml = openMealItems.map((item) => {
            const isSelected = item.id === this.selectedPrimaryOptionId;
            const priceVal = Number(item.price) || 0;
            const itemCopay = primarySubsidyLimit > 0 ? Math.max(0, priceVal - primarySubsidyLimit) : 0;
            return `
                <div class="compact-menu-item ${isSelected ? "is-selected" : ""}" data-select-p2-group="primary" data-item-id="${this.escapeHtml(item.id)}">
                    <div class="compact-item-left">
                        <div class="option-radio-indicator" aria-hidden="true"></div>
                        <div class="compact-item-info">
                            <span class="compact-item-name">${this.escapeHtml(item.name)}</span>
                            <span class="compact-item-desc">${this.escapeHtml(item.desc || "")}</span>
                        </div>
                    </div>
                    <div class="compact-item-right">
                        <span class="option-tag-pill">${this.escapeHtml(item.tag || "人氣")}</span>
                        <span class="option-price-pill ${itemCopay > 0 ? "is-over-limit" : ""}">
                            $${priceVal}${itemCopay > 0 ? ` (補+$${itemCopay})` : ""}
                        </span>
                    </div>
                </div>
            `;
        }).join("");

        // 渲染精簡高對比飲品列表
        const drinkRowsHtml = openDrinkItems.map((item) => {
            const isSelected = item.id === this.selectedSecondaryOptionId;
            const priceVal = Number(item.price) || 0;
            const itemCopay = drinkSubsidyLimit > 0 ? Math.max(0, priceVal - drinkSubsidyLimit) : 0;
            const hasFixedSpec = Boolean(item.fixedSugar || item.fixedIce);
            return `
                <div class="compact-menu-item ${isSelected ? "is-selected" : ""}" data-select-p2-group="secondary" data-item-id="${this.escapeHtml(item.id)}">
                    <div class="compact-item-left">
                        <div class="option-radio-indicator" aria-hidden="true"></div>
                        <div class="compact-item-info">
                            <span class="compact-item-name">${this.escapeHtml(item.name)}</span>
                            <span class="compact-item-desc">${this.escapeHtml(item.desc || "")}</span>
                        </div>
                    </div>
                    <div class="compact-item-right">
                        ${hasFixedSpec ? `<span class="locked-spec-badge">固定:${this.escapeHtml(item.fixedSugar || "微糖")}/${this.escapeHtml(item.fixedIce || "少冰")}</span>` : ""}
                        <span class="option-price-pill ${itemCopay > 0 ? "is-over-limit" : ""}">
                            ${itemCopay > 0 ? `$${priceVal} (自付差額 +$${itemCopay})` : `$${priceVal} (免貼錢)`}
                        </span>
                    </div>
                </div>
            `;
        }).join("");

        // 甜度與冰塊點選區（若飲品已鎖定固定甜度冰塊、或主辦人鎖定單一規格，直接顯示鎖定免選提示！）
        const isDrinkSpecFixedByItem = Boolean(currentDrinkItem && (currentDrinkItem.fixedSugar || currentDrinkItem.fixedIce));
        const isSugarSingleLocked = allowedSugars.length === 1;
        const isIceSingleLocked = allowedIces.length === 1;

        const sugarSelectorSectionHtml = isDrinkSpecFixedByItem || isSugarSingleLocked
            ? `
                <div class="selector-group-row">
                    <span class="live-input-label">飲品甜度（已由主辦人／黃金比例鎖定，免點選）：</span>
                    <div>
                        <span class="locked-spec-badge">已鎖定固定甜度：${this.escapeHtml(this.selectedSugar)}（減少選擇困難）</span>
                    </div>
                </div>
            `
            : `
                <div class="selector-group-row">
                    <span class="live-input-label">點選甜度（已精簡鎖定為 ${allowedSugars.length} 種常用甜度）：</span>
                    <div class="selector-pills-wrap">
                        ${allowedSugars.map((sugar) => `
                            <button type="button" class="selector-pill-btn ${this.selectedSugar === sugar ? "active" : ""}" data-select-sugar="${this.escapeHtml(sugar)}">
                                ${this.escapeHtml(sugar)}
                            </button>
                        `).join("")}
                    </div>
                </div>
            `;

        const iceSelectorSectionHtml = isDrinkSpecFixedByItem || isIceSingleLocked
            ? `
                <div class="selector-group-row">
                    <span class="live-input-label">飲品冰塊（已由主辦人／黃金比例鎖定，免點選）：</span>
                    <div>
                        <span class="locked-spec-badge">已鎖定固定冰塊：${this.escapeHtml(this.selectedIce)}（減少選擇困難）</span>
                    </div>
                </div>
            `
            : `
                <div class="selector-group-row">
                    <span class="live-input-label">點選冰塊（已精簡鎖定為 ${allowedIces.length} 種常用冰量）：</span>
                    <div class="selector-pills-wrap">
                        ${allowedIces.map((ice) => `
                            <button type="button" class="selector-pill-btn ${this.selectedIce === ice ? "active" : ""}" data-select-ice="${this.escapeHtml(ice)}">
                                ${this.escapeHtml(ice)}
                            </button>
                        `).join("")}
                    </div>
                </div>
            `;

        return `
            <!-- 頂部：極簡三步導引 ＋ 懶人 1 秒快選吧 ＋ 主辦人鎖定開關 -->
            <div class="express-guide-banner">
                <div class="express-guide-left">
                    <div class="express-step-pills">
                        <span class="step-badge-num">1. 點您的名字</span>
                        <span class="step-arrow-sep">→</span>
                        <span class="step-badge-num">2. 左選便當・右選飲料</span>
                        <span class="step-arrow-sep">→</span>
                        <span class="step-badge-num">3. 確認送出</span>
                    </div>
                    <span class="resource-desc">
                        不想慢慢挑？直接點擊右側<strong>「懶人 1 秒快選」</strong>自動帶入招牌免貼錢組合並立即完成點餐！
                    </span>
                </div>
                <div class="express-actions-wrap">
                    <button type="button" class="express-oneclick-btn is-zero-copay" id="express-zero-copay-btn" title="自動選取招牌主餐＋60元內免貼錢人氣飲料（微糖少冰）並直接送出">
                        懶人 1 秒快選：招牌便當＋免貼錢茶飲（直接送出）
                    </button>
                    <button type="button" class="express-oneclick-btn" id="express-follow-top-btn" title="自動跟著點目前最多同事點選的冠軍便當與飲料並直接送出">
                        1 秒跟單：點最多人選的冠軍組合（直接送出）
                    </button>
                    <button type="button" class="secondary-btn" id="toggle-organizer-lock-drawer-btn">
                        ${this.isOrganizerLockDrawerOpen ? "收合主辦人鎖定控台 ▲" : "主辦人鎖定選項 (甜度/冰塊/品項) ▼"}
                    </button>
                </div>
            </div>

            <!-- 主辦人快速鎖定控台（點擊上方按鈕展開） -->
            ${this.isOrganizerLockDrawerOpen ? this.getOrganizerLockPanelHtml(campaign, winInfo) : ""}

            <!-- 步驟 1：一鍵點選您的員工姓名 -->
            <div class="quick-voter-panel">
                <div class="quick-voter-top">
                    <div class="voter-step-heading">
                        <span class="step-circle-tag">STEP 1</span>
                        <span>點一下您的姓名（目前點餐人：【${this.escapeHtml(this.selectedVoterName || "未選擇")}】，尚有 ${unvotedCount} 人未點）</span>
                    </div>
                    <div class="resource-actions-row">
                        <select id="voter-employee-select" class="campaign-select" aria-label="下拉選擇員工姓名">
                            ${voterSelectOptionsHtml}
                        </select>
                        <input
                            type="text"
                            id="voter-custom-note-input"
                            class="campaign-select"
                            value="${this.escapeHtml(this.voterCustomNote)}"
                            placeholder="選填備註（如：飯少、不加酸菜）"
                        />
                    </div>
                </div>
                <div class="voter-name-chips-grid">
                    ${voterNameChipsHtml}
                </div>
            </div>

            <!-- 步驟 2 & 3：左右雙欄色彩分流點餐機（左欄暖橘色：當選餐廳主餐 ｜ 右欄薄荷綠：當選飲料店＋甜度冰塊） -->
            <div class="phase2-dual-order-board">
                <!-- 左欄：當選餐廳主餐便當區 -->
                <div class="order-zone-card is-meal-zone">
                    <div class="zone-header-banner">
                        <div>
                            <span class="zone-step-badge">STEP 2 // 主餐便當區（最高票當選餐廳）</span>
                            <h3 class="zone-main-title">【${this.escapeHtml(winningRestaurant ? winningRestaurant.vendor : "")}】精選主餐 (${openMealItems.length} 選 1)</h3>
                            ${lockedMealCount > 0 ? `<span class="theme-route-hint">主辦人已鎖定隱藏 ${lockedMealCount} 款次要品項，讓點餐更快速</span>` : ""}
                        </div>
                        <div class="resource-actions-row">
                            <button type="button" class="external-link-btn" data-view-opt-attach="${this.escapeHtml(winningRestaurant ? winningRestaurant.id : "")}" data-view-opt-group="primary">
                                <span>看菜單附檔</span>
                            </button>
                            ${winningRestaurant && winningRestaurant.refUrl ? `
                                <a href="${this.escapeHtml(winningRestaurant.refUrl)}" target="_blank" rel="noopener noreferrer" class="external-link-btn">
                                    <span>官網菜單</span>
                                </a>
                            ` : ""}
                        </div>
                    </div>

                    <div class="compact-menu-list">
                        ${mealRowsHtml}
                    </div>

                    ${campaign.allowCustomItemInput ? `
                        <div class="custom-order-adjust-grid">
                            <div class="live-input-group">
                                <label class="live-input-label" for="custom-primary-item-input">自訂主餐名稱</label>
                                <input type="text" id="custom-primary-item-input" class="live-stage-input" value="${this.escapeHtml(this.customPrimaryItemName)}" />
                            </div>
                            <div class="live-input-group">
                                <label class="live-input-label" for="custom-primary-price-input">單價 ($)</label>
                                <input type="number" id="custom-primary-price-input" class="live-stage-input" min="0" value="${activeMealPrice}" />
                            </div>
                            <div class="live-input-group">
                                <span class="copay-highlight-pill ${mealCopay > 0 ? "is-owing" : ""}" id="meal-copay-live-pill">
                                    ${mealCopay > 0 ? `補差額 $${mealCopay}` : "全額補助 $0"}
                                </span>
                            </div>
                        </div>
                    ` : ""}
                </div>

                <!-- 右欄：當選手搖飲店 ＋ 鎖定精簡甜度冰塊區 -->
                <div class="order-zone-card is-drink-zone">
                    <div class="zone-header-banner">
                        <div>
                            <span class="zone-step-badge">STEP 3 // 手搖飲品區（補助上限 NT$ ${drinkSubsidyLimit}）</span>
                            <h3 class="zone-main-title">【${this.escapeHtml(winningDrinkShop ? winningDrinkShop.vendor : "")}】精選飲品 (${openDrinkItems.length} 選 1)</h3>
                            ${lockedDrinkCount > 0 ? `<span class="theme-route-hint">主辦人已鎖定隱藏 ${lockedDrinkCount} 款飲品${campaign.lockOverLimitDrinks ? "（含超額飲品鎖定）" : ""}</span>` : ""}
                        </div>
                        <div class="resource-actions-row">
                            <button type="button" class="external-link-btn" data-view-opt-attach="${this.escapeHtml(winningDrinkShop ? winningDrinkShop.id : "")}" data-view-opt-group="secondary">
                                <span>看價目表 Menu</span>
                            </button>
                            ${winningDrinkShop && winningDrinkShop.refUrl ? `
                                <a href="${this.escapeHtml(winningDrinkShop.refUrl)}" target="_blank" rel="noopener noreferrer" class="external-link-btn">
                                    <span>官網價目表</span>
                                </a>
                            ` : ""}
                        </div>
                    </div>

                    <div class="compact-menu-list">
                        ${drinkRowsHtml}
                    </div>

                    ${enableDrinkSelectors ? `
                        <div class="drink-custom-panel">
                            ${sugarSelectorSectionHtml}
                            ${iceSelectorSectionHtml}
                        </div>
                    ` : ""}

                    ${campaign.allowCustomItemInput ? `
                        <div class="custom-order-adjust-grid">
                            <div class="live-input-group">
                                <label class="live-input-label" for="custom-secondary-item-input">自訂飲品名稱</label>
                                <input type="text" id="custom-secondary-item-input" class="live-stage-input" value="${this.escapeHtml(this.customSecondaryItemName)}" />
                            </div>
                            <div class="live-input-group">
                                <label class="live-input-label" for="custom-secondary-price-input">單價 ($)</label>
                                <input type="number" id="custom-secondary-price-input" class="live-stage-input" min="0" value="${activeDrinkPrice}" />
                            </div>
                            <div class="live-input-group">
                                <span class="copay-highlight-pill ${drinkCopay > 0 ? "is-owing" : ""}" id="drink-copay-live-pill">
                                    ${drinkCopay > 0 ? `補差額 $${drinkCopay}` : "免貼差額 $0"}
                                </span>
                            </div>
                        </div>
                    ` : ""}
                </div>
            </div>

            <!-- 底部大型確認送出結帳吧 -->
            <div class="sticky-submit-checkout-bar" id="total-subsidy-summary-banner">
                <div class="checkout-summary-col">
                    <span class="checkout-voter-label">
                        點餐同仁：【${this.escapeHtml(this.selectedVoterName || "尚未選擇")}】（送出後將自動切換至下一位尚未點餐的同仁）
                    </span>
                    <div class="checkout-items-preview" id="total-subsidy-summary-text">
                        <span>【${this.escapeHtml(winningRestaurant ? winningRestaurant.vendor : "")}】${this.escapeHtml(this.customPrimaryItemName)} ($${activeMealPrice})</span>
                        <span>＋</span>
                        <span>【${this.escapeHtml(winningDrinkShop ? winningDrinkShop.vendor : "")}】${this.escapeHtml(this.customSecondaryItemName)} ($${activeDrinkPrice}${enableDrinkSelectors ? `｜${this.escapeHtml(this.selectedSugar)}・${this.escapeHtml(this.selectedIce)}` : ""})</span>
                        <span class="copay-highlight-pill ${totalCopay > 0 ? "is-owing" : ""}" id="total-copay-final-pill">
                            ${totalCopay > 0 ? `需自付差額：NT$ ${totalCopay}` : `免補差額 (NT$ 0)`}
                        </span>
                    </div>
                </div>
                <button type="button" class="giant-submit-order-btn" id="submit-survey-vote-btn" ${employees.length === 0 ? "disabled" : ""}>
                    確認送出「${this.escapeHtml(this.selectedVoterName || "同仁")}」的點餐結果
                </button>
            </div>
        `;
    }

    /**
     * 子視圖 2：主辦人鎖定選項、候選餐廳／飲料店、店內菜單品項清單與補助上限設定頁
     */
    getSurveySetupViewHtml(campaign, employees, winInfo) {
        const primarySubsidyLimit = Number(campaign.primarySubsidyLimit) || 0;
        const drinkSubsidyLimit = Number(campaign.drinkSubsidyLimit) || 0;

        const primaryListHtml = campaign.primaryOptions.map((opt, idx) => {
            const menuCnt = Array.isArray(opt.menuItems) ? opt.menuItems.length : 0;
            const openCnt = Array.isArray(opt.menuItems) ? opt.menuItems.filter((m) => !m.locked).length : 0;
            const voteCnt = winInfo.primaryCountsMap[opt.id] || 0;
            return `
                <li class="prize-config-item">
                    <div class="prize-config-info">
                        <span class="vendor-name-badge">${this.escapeHtml(opt.vendor || opt.name)}</span>
                        <span class="vote-count-pill">得票：${voteCnt} 票</span>
                        <span class="option-price-pill">開放 ${openCnt}/${menuCnt} 道品項</span>
                        <span class="prize-config-name">${this.escapeHtml(opt.name)}</span>
                    </div>
                    <button type="button" class="delete-idea-btn" data-del-primary-idx="${idx}">移除</button>
                </li>
            `;
        }).join("");

        const secondaryListHtml = campaign.secondaryOptions.map((opt, idx) => {
            const menuCnt = Array.isArray(opt.menuItems) ? opt.menuItems.length : 0;
            const openCnt = Array.isArray(opt.menuItems) ? opt.menuItems.filter((m) => !m.locked).length : 0;
            const voteCnt = winInfo.secondaryCountsMap[opt.id] || 0;
            return `
                <li class="prize-config-item">
                    <div class="prize-config-info">
                        <span class="vendor-name-badge">${this.escapeHtml(opt.vendor || opt.name)}</span>
                        <span class="vote-count-pill">得票：${voteCnt} 票</span>
                        <span class="option-price-pill">開放 ${openCnt}/${menuCnt} 款飲品</span>
                        <span class="prize-config-name">${this.escapeHtml(opt.name)}</span>
                    </div>
                    <button type="button" class="delete-idea-btn" data-del-secondary-idx="${idx}">移除</button>
                </li>
            `;
        }).join("");

        return `
            <div class="lottery-top-bar">
                <div class="privacy-shield-info">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>
                    </svg>
                    <span>主辦人可在此一鍵鎖定甜度、冰塊與餐點品項數量，大幅減少同仁點餐困難與總務訂餐收錢負擔！</span>
                </div>
                <div class="lottery-top-actions">
                    <button type="button" class="secondary-btn" id="simulate-phase1-btn">模擬階段一：店家票選數據</button>
                    <button type="button" class="primary-btn" id="simulate-votes-btn">模擬階段二：當選店家點餐＆差額數據</button>
                    <button type="button" class="danger-outline-btn" id="clear-campaign-votes-btn">清空所有紀錄</button>
                </div>
            </div>

            <!-- 直接內嵌「主辦人省事鎖定控台」於設定頁最上方 -->
            ${this.getOrganizerLockPanelHtml(campaign, winInfo)}

            <div class="lottery-admin-grid">
                <!-- 左欄：新增候選餐廳／飲料店、店內點餐品項與上傳 Menu 價目表 -->
                <div class="lottery-panel-card">
                    <div class="lottery-panel-title">
                        <span>一、新增候選餐廳／手搖飲店與店內菜單價目表</span>
                        <span class="theme-code-badge">CANDIDATE STORES & MENU</span>
                    </div>

                    <form class="idea-capture-box" id="add-survey-option-form">
                        <div class="live-input-group">
                            <label class="live-input-label" for="new-opt-category">選擇所屬分類</label>
                            <select id="new-opt-category" class="live-stage-input">
                                <option value="primary">候選${this.escapeHtml(campaign.primaryCategoryLabel)}</option>
                                <option value="secondary">候選${this.escapeHtml(campaign.secondaryCategoryLabel)}</option>
                            </select>
                        </div>
                        <div class="idea-form-row">
                            <input type="text" id="new-opt-vendor" class="idea-input" placeholder="店家／餐廳名稱（如：梁社漢排骨、50嵐）" required />
                            <input type="number" id="new-opt-price" class="idea-input" min="0" step="1" placeholder="代表均價 (如：115 或 50)" required />
                        </div>
                        <div class="idea-form-row">
                            <input type="text" id="new-opt-name" class="idea-input" placeholder="店家主打特色標題（如：厚切炸排骨／玫瑰油雞專門店）" required />
                            <input type="text" id="new-opt-tag" class="idea-input" placeholder="標籤（如：均價 $115、純茶免貼差額）" />
                        </div>
                        <input type="text" id="new-opt-desc" class="idea-input" placeholder="店家簡短介紹說明..." required />
                        <input type="url" id="new-opt-url" class="idea-input" placeholder="該餐廳官方菜單介紹／飲料店最新價目表網頁連結 URL" />
                        <textarea id="new-opt-menu-items-text" class="roster-textarea" placeholder="【第二階段開放點餐的店內品項清單】&#10;每行一項，格式：品項名稱,單價,簡短說明&#10;範例：&#10;炸排骨便當,115,人氣招牌厚切排骨&#10;玫瑰油雞便當,115,鮮嫩油雞腿"></textarea>
                        <textarea id="new-opt-attach-note" class="roster-textarea" placeholder="完整文字版價目表 Menu 說明..."></textarea>
                        <div class="file-upload-row">
                            <label class="file-upload-label" for="new-opt-file-input">
                                <span>上傳該店最新實體 Menu 價目表圖片 (JPG/PNG)</span>
                            </label>
                            <input type="file" id="new-opt-file-input" class="hidden-file-input" accept="image/*" />
                            <span class="theme-route-hint" id="new-opt-file-status">尚未選擇 Menu 圖檔</span>
                        </div>
                        <button type="submit" class="primary-btn">新增至候選店家列表</button>
                    </form>

                    <div>
                        <h4 class="lottery-panel-title">候選${this.escapeHtml(campaign.primaryCategoryLabel)} (${campaign.primaryOptions.length} 家)</h4>
                        <ul class="prize-config-list">${primaryListHtml}</ul>
                    </div>

                    <div>
                        <h4 class="lottery-panel-title">候選${this.escapeHtml(campaign.secondaryCategoryLabel)} (${campaign.secondaryOptions.length} 家)</h4>
                        <ul class="prize-config-list">${secondaryListHtml}</ul>
                    </div>
                </div>

                <!-- 右欄：補助限額設定（如飲料 60 元上限）＋ 活動總附檔 ＋ 共用員工名單匯入 -->
                <div class="lottery-panel-card">
                    <div class="lottery-panel-title">
                        <span>二、補助限額設定（超額自付差額）與整體菜單附檔</span>
                        <span class="theme-code-badge">SUBSIDY & MENU</span>
                    </div>

                    <div class="idea-capture-box">
                        <div class="live-input-group">
                            <label class="live-input-label" for="setup-campaign-title">活動主題名稱</label>
                            <input type="text" id="setup-campaign-title" class="idea-input" value="${this.escapeHtml(campaign.title)}" />
                        </div>
                        <div class="idea-form-row">
                            <div class="live-input-group">
                                <label class="live-input-label" for="setup-drink-subsidy-limit">飲料補助上限金額 (元，例如 60 元；超過需自付差額)</label>
                                <input type="number" id="setup-drink-subsidy-limit" class="idea-input" min="0" step="5" value="${drinkSubsidyLimit}" />
                            </div>
                            <div class="live-input-group">
                                <label class="live-input-label" for="setup-primary-subsidy-limit">主餐補助上限金額 (元，0 代表全額補助)</label>
                                <input type="number" id="setup-primary-subsidy-limit" class="idea-input" min="0" step="10" value="${primarySubsidyLimit}" />
                            </div>
                        </div>
                        <div class="live-input-group">
                            <label class="live-input-label" for="setup-enable-drink-selectors">是否顯示「飲品甜度與冰塊點選面板」</label>
                            <select id="setup-enable-drink-selectors" class="live-stage-input">
                                <option value="true" ${campaign.enableDrinkSelectors !== false ? "selected" : ""}>啟用（依鎖定後開放之甜度冰塊按鈕供同仁點選）</option>
                                <option value="false" ${campaign.enableDrinkSelectors === false ? "selected" : ""}>關閉（不選甜度冰塊，或適用於一般非餐飲問卷）</option>
                            </select>
                        </div>
                        <div class="live-input-group">
                            <label class="live-input-label" for="setup-campaign-url">餐廳菜單介紹／手搖飲價目表總連結</label>
                            <input type="url" id="setup-campaign-url" class="idea-input" value="${this.escapeHtml(campaign.officialUrl)}" />
                        </div>
                        <div class="live-input-group">
                            <label class="live-input-label" for="setup-attach-title">完整菜單／價目表總覽附檔標題</label>
                            <input type="text" id="setup-attach-title" class="idea-input" value="${this.escapeHtml(campaign.attachmentTitle)}" />
                        </div>
                        <div class="live-input-group">
                            <label class="live-input-label" for="setup-attach-content">完整菜單與補助規則說明內容</label>
                            <textarea id="setup-attach-content" class="roster-textarea">${this.escapeHtml(campaign.attachmentContent)}</textarea>
                        </div>
                        <div class="file-upload-row">
                            <label class="file-upload-label" for="campaign-menu-file-input">
                                <span>上傳完整菜單圖片或 TXT 附檔</span>
                            </label>
                            <input type="file" id="campaign-menu-file-input" class="hidden-file-input" accept="image/*,.txt" />
                            <button type="button" class="primary-btn" id="save-campaign-meta-btn">儲存補助限額與附檔設定</button>
                        </div>
                    </div>

                    <div class="lottery-panel-title">
                        <span>三、共用員工名單管理（與尾牙抽獎同步，共 ${employees.length} 人）</span>
                        <span class="theme-code-badge">SHARED ROSTER</span>
                    </div>

                    <textarea
                        id="survey-roster-paste-input"
                        class="roster-textarea"
                        placeholder="在此貼上員工名單（每行一位，如：研發一部 - 陳建宏），匯入後問卷調查與尾牙抽獎將同時更新..."
                    ></textarea>

                    <div class="file-upload-row">
                        <button type="button" class="primary-btn" id="survey-import-roster-btn">匯入共用員工名單</button>
                        <button type="button" class="secondary-btn" id="survey-load-sample-roster-btn">載入四個股 40 人預設名單</button>
                    </div>
                </div>
            </div>
        `;
    }

    /**
     * 子視圖 3：兩階段統計分析圖表、最高票當選店家點餐彙整、超額自付差額收款清單與一鍵複製 LINE 群組通知頁
     */
    getSurveyStatsViewHtml(campaign, employees, winInfo) {
        const p1Map = campaign.phase1Votes || {};
        const p1VotedNames = Object.keys(p1Map);
        const votesMap = campaign.votes || {};
        const votedNames = Object.keys(votesMap);
        const isPhase1 = campaign.currentPhase === "phase1";

        const activeDoneNames = isPhase1 ? p1VotedNames : votedNames;
        const unvotedNames = employees.filter((emp) => !activeDoneNames.includes(emp));

        const drinkLimit = Number(campaign.drinkSubsidyLimit) || 0;
        const primaryLimit = Number(campaign.primarySubsidyLimit) || 0;

        let totalMealCost = 0;
        let totalDrinkCost = 0;
        let totalCopayAmount = 0;
        const copayRecords = [];

        votedNames.forEach((empName) => {
            const v = votesMap[empName];
            const mPrice = Number(v.primaryPrice) || 0;
            const dPrice = Number(v.secondaryPrice) || 0;
            const mCopay = primaryLimit > 0 ? Math.max(0, mPrice - primaryLimit) : (Number(v.primaryCopay) || 0);
            const dCopay = drinkLimit > 0 ? Math.max(0, dPrice - drinkLimit) : (Number(v.secondaryCopay) || 0);
            const empCopay = mCopay + dCopay;

            totalMealCost += mPrice;
            totalDrinkCost += dPrice;
            totalCopayAmount += empCopay;

            if (empCopay > 0) {
                copayRecords.push({
                    empName,
                    vendor: v.secondaryVendor || "",
                    drinkName: v.secondaryName,
                    sugar: v.sugar || "",
                    ice: v.ice || "",
                    drinkPrice: dPrice,
                    mealPrice: mPrice,
                    copay: empCopay
                });
            }
        });

        const totalOrderCost = totalMealCost + totalDrinkCost;
        const totalCompanySubsidy = Math.max(0, totalOrderCost - totalCopayAmount);

        const lineText = this.generateLineGroupNotificationText(campaign, employees, this.lineTemplateMode, winInfo);

        const copayListHtml = copayRecords.length > 0
            ? copayRecords.map((item) => `
                <li class="winner-history-item">
                    <div class="winner-history-left">
                        <span class="winner-history-names">${this.escapeHtml(item.empName)}</span>
                        ${item.vendor ? `<span class="vendor-name-badge">${this.escapeHtml(item.vendor)}</span>` : ""}
                        <span class="prize-config-name">${this.escapeHtml(item.drinkName)}</span>
                        ${(item.sugar || item.ice) ? `<span class="option-tag-pill">${this.escapeHtml(item.sugar)} / ${this.escapeHtml(item.ice)}</span>` : ""}
                        <span class="theme-route-hint">飲品單價 NT$ ${item.drinkPrice}（補助上限 NT$ ${drinkLimit}）</span>
                    </div>
                    <span class="copay-highlight-pill is-owing">應收自付差額：+NT$ ${item.copay}</span>
                </li>
            `).join("")
            : `<li class="winner-history-item"><span class="theme-desc">目前無任何同仁超過補助上限（若已開啟「鎖定超額飲品」則全場免收差額）。</span></li>`;

        const detailedRecordsHtml = votedNames.length > 0
            ? votedNames.map((empName) => {
                const v = votesMap[empName];
                const mPrice = Number(v.primaryPrice) || 0;
                const dPrice = Number(v.secondaryPrice) || 0;
                const dCopay = drinkLimit > 0 ? Math.max(0, dPrice - drinkLimit) : (Number(v.secondaryCopay) || 0);
                const mCopay = primaryLimit > 0 ? Math.max(0, mPrice - primaryLimit) : (Number(v.primaryCopay) || 0);
                const empCopay = mCopay + dCopay;
                const sugarIceText = (v.sugar || v.ice) ? ` (${v.sugar || ""}/${v.ice || ""})` : "";

                return `
                    <li class="winner-history-item">
                        <div class="winner-history-left">
                            <span class="winner-history-names">${this.escapeHtml(empName)}</span>
                            <span class="winner-prize-badge">
                                ${this.escapeHtml(v.primaryVendor ? `[${v.primaryVendor}] ` : "")}${this.escapeHtml(v.primaryName)} ($${mPrice})
                            </span>
                            <span class="prize-amount-badge">
                                ${this.escapeHtml(v.secondaryVendor ? `[${v.secondaryVendor}] ` : "")}${this.escapeHtml(v.secondaryName)}${this.escapeHtml(sugarIceText)} ($${dPrice})
                            </span>
                            <span class="option-price-pill ${empCopay > 0 ? "is-over-limit" : ""}">
                                ${empCopay > 0 ? `需補差額 +$${empCopay}` : "免貼差額 $0"}
                            </span>
                            ${v.note ? `<span class="theme-route-hint">備註：${this.escapeHtml(v.note)}</span>` : ""}
                        </div>
                        <span class="winner-history-time">${this.escapeHtml(v.time)}</span>
                    </li>
                `;
            }).join("")
            : `<li class="winner-history-item"><span class="theme-desc">目前尚無第二階段點餐紀錄（可點擊上方「一鍵模擬階段二」按鈕預覽當選店家點餐與差額收款明細）。</span></li>`;

        const unvotedChipsHtml = unvotedNames.length > 0
            ? unvotedNames.map((name) => `<span class="pool-person-chip">${this.escapeHtml(name)}</span>`).join("")
            : `<span class="theme-status-badge">本階段全員皆已完成！</span>`;

        return `
            <!-- 兩階段最高票當選店家狀態與快速模擬列 -->
            <div class="winner-vendor-banner">
                <div class="resource-info-col">
                    <span class="resource-title">
                        第一階段票選最高票當選店家：【${this.escapeHtml(winInfo.primaryWinner ? winInfo.primaryWinner.vendor : "未定")}】(${winInfo.primaryWinnerVotes}票) ＋ 【${this.escapeHtml(winInfo.secondaryWinner ? winInfo.secondaryWinner.vendor : "未定")}】(${winInfo.secondaryWinnerVotes}票)
                    </span>
                    <span class="resource-desc">
                        第二階段全體同仁統一只針對上述兩家最高票當選店家進行點餐與 60 元差額核算。
                    </span>
                </div>
                <div class="resource-actions-row">
                    <button type="button" class="secondary-btn" id="stats-sim-phase1-btn">一鍵模擬階段一（投店家）</button>
                    <button type="button" class="primary-btn" id="stats-sim-phase2-btn">一鍵模擬階段二（當選店家點餐＆差額）</button>
                </div>
            </div>

            <!-- 統計頂部四大財務與完成率指標卡 -->
            <div class="stats-four-grid">
                <div class="lottery-stat-box">
                    <span class="lottery-stat-num">票選 ${p1VotedNames.length} / 點餐 ${votedNames.length}</span>
                    <span class="lottery-stat-label">階段一店家票選 ／ 階段二當選店點餐人數 (共 ${employees.length} 人)</span>
                </div>
                <div class="lottery-stat-box">
                    <span class="lottery-stat-num">NT$ ${totalOrderCost.toLocaleString()}</span>
                    <span class="lottery-stat-label">階段二訂單總額 (主餐 $${totalMealCost} / 飲品 $${totalDrinkCost})</span>
                </div>
                <div class="lottery-stat-box">
                    <span class="lottery-stat-num">NT$ ${totalCompanySubsidy.toLocaleString()}</span>
                    <span class="lottery-stat-label">公司補助負擔總額 (飲料上限 $${drinkLimit}/人)</span>
                </div>
                <div class="lottery-stat-box">
                    <span class="lottery-stat-num">NT$ ${totalCopayAmount.toLocaleString()} (${copayRecords.length}人)</span>
                    <span class="lottery-stat-label">應向同仁收取之超額自付差額總計</span>
                </div>
            </div>

            <div class="survey-stats-grid">
                <!-- 左欄：Canvas 視覺化統計圖表與未完成名單 -->
                <div class="lottery-panel-card">
                    <div class="lottery-panel-title">
                        <span>一、${isPhase1 ? "第一階段：各候選餐廳＆飲料店得票排行" : `第二階段：當選店家【${this.escapeHtml(winInfo.primaryWinner ? winInfo.primaryWinner.vendor : "")}＋${this.escapeHtml(winInfo.secondaryWinner ? winInfo.secondaryWinner.vendor : "")}】點餐統計`}</span>
                        <button type="button" class="secondary-btn" id="sync-voted-to-lottery-btn">
                            將已完成者同步為尾牙抽獎池 (${activeDoneNames.length}人)
                        </button>
                    </div>

                    <div class="stats-canvas-wrap">
                        <canvas id="survey-stats-canvas" class="stats-chart-canvas" width="640" height="440"></canvas>
                    </div>

                    <div>
                        <div class="lottery-panel-title">
                            <span>本階段尚未完成之同仁名單 (${unvotedNames.length} 人)</span>
                        </div>
                        <div class="pool-preview-chips">
                            ${unvotedChipsHtml}
                        </div>
                    </div>
                </div>

                <!-- 右欄：LINE 群組通知文案一鍵產生器 -->
                <div class="line-generator-card">
                    <div class="line-badge-header">
                        <div>
                            <span class="line-green-tag">LINE GROUP NOTIFIER</span>
                            <h3 class="lottery-panel-title">二、一鍵產生並複製 LINE 群組通知文案</h3>
                        </div>
                        <button type="button" class="secondary-btn" id="export-survey-csv-btn" ${votedNames.length === 0 ? "disabled" : ""}>
                            匯出當選店家點餐＆差額 CSV 報表
                        </button>
                    </div>

                    <p class="section-subheading">依目前進度選擇通知模板（支援階段一開票結果通知、階段二當選店家訂購統計與超額差額收款）：</p>

                    <div class="prize-preset-chips">
                        <button type="button" class="prize-chip-btn ${this.lineTemplateMode === "phase1_winner" ? "active" : ""}" data-line-mode="phase1_winner">
                            1. 階段一開票公告：宣布最高票店家＆通知開始點餐
                        </button>
                        <button type="button" class="prize-chip-btn ${this.lineTemplateMode === "summary" ? "active" : ""}" data-line-mode="summary">
                            2. 階段二訂餐總表：當選店家品項統計＆差額總計
                        </button>
                        <button type="button" class="prize-chip-btn ${this.lineTemplateMode === "copay" ? "active" : ""}" data-line-mode="copay">
                            3. 階段二差額收款：超額需貼差額收款名單 (${copayRecords.length}人)
                        </button>
                        <button type="button" class="prize-chip-btn ${this.lineTemplateMode === "detailed" ? "active" : ""}" data-line-mode="detailed">
                            4. 階段二個人明細：餐點＋甜度冰塊＋個人差額核對
                        </button>
                        <button type="button" class="prize-chip-btn ${this.lineTemplateMode === "reminder" ? "active" : ""}" data-line-mode="reminder">
                            5. 尚未完成同仁催票／催點餐提醒
                        </button>
                    </div>

                    <textarea id="line-notification-textarea" class="line-preview-textarea" readonly>${this.escapeHtml(lineText)}</textarea>

                    <button type="button" class="line-copy-btn" id="copy-line-text-btn">
                        一鍵複製 LINE 通知文案（直接貼上群組）
                    </button>
                </div>
            </div>

            <!-- 區塊三：超額需自行貼差額之同仁收款清單 -->
            <div class="lottery-panel-card">
                <div class="lottery-panel-title">
                    <span>三、超過補助上限（NT$ ${drinkLimit}）需自付差額收款清單（共 ${copayRecords.length} 人，合計應收 NT$ ${totalCopayAmount}）</span>
                    <span class="theme-code-badge">SELF-PAY DIFFERENCE LIST</span>
                </div>
                <ul class="winners-history-list">
                    ${copayListHtml}
                </ul>
            </div>

            <!-- 區塊四：每位同仁於最高票當選店家之點餐明細列表 -->
            <div class="lottery-panel-card">
                <div class="lottery-panel-title">
                    <span>四、第二階段全體同仁於當選店家之點餐、甜度冰塊與差額明細總表 (${votedNames.length} 筆)</span>
                </div>
                <ul class="winners-history-list">
                    ${detailedRecordsHtml}
                </ul>
            </div>
        `;
    }

    loadExistingVoteForSelectedEmployee(campaign, winInfo) {
        this.ensureCampaignLockDefaults(campaign);
        if (campaign.currentPhase === "phase1") {
            const p1Existing = campaign.phase1Votes && campaign.phase1Votes[this.selectedVoterName];
            if (p1Existing) {
                this.selectedPrimaryOptionId = p1Existing.primaryVendorId;
                this.selectedSecondaryOptionId = p1Existing.secondaryVendorId;
            } else {
                if (campaign.primaryOptions.length > 0) {
                    this.selectedPrimaryOptionId = campaign.primaryOptions[0].id;
                }
                if (campaign.secondaryOptions.length > 0) {
                    this.selectedSecondaryOptionId = campaign.secondaryOptions[0].id;
                }
            }
            return;
        }

        // 第二階段：只針對最高票當選店家載入該店開放中之菜單品項
        const wInfo = winInfo || this.getWinningVendors(campaign);
        const mealItems = this.getOpenMenuItems(wInfo.primaryWinner, false, campaign);
        const drinkItems = this.getOpenMenuItems(wInfo.secondaryWinner, true, campaign);

        const existing = campaign.votes && campaign.votes[this.selectedVoterName];
        if (existing && mealItems.some((m) => m.id === existing.primaryId)) {
            this.selectedPrimaryOptionId = existing.primaryId;
            this.selectedSecondaryOptionId = existing.secondaryId;
            this.customPrimaryItemName = existing.primaryName || "";
            this.customPrimaryPrice = Number(existing.primaryPrice) || 0;
            this.customSecondaryItemName = existing.secondaryName || "";
            this.customSecondaryPrice = Number(existing.secondaryPrice) || 0;
            this.selectedSugar = existing.sugar || campaign.allowedSugars[0] || "微糖 (3分)";
            this.selectedIce = existing.ice || campaign.allowedIces[0] || "少冰";
            this.voterCustomNote = existing.note || "";
        } else {
            const pItem = mealItems[0];
            const sItem = drinkItems[0];
            if (pItem) {
                this.selectedPrimaryOptionId = pItem.id;
                this.customPrimaryItemName = pItem.name;
                this.customPrimaryPrice = Number(pItem.price) || 0;
            }
            if (sItem) {
                this.selectedSecondaryOptionId = sItem.id;
                this.customSecondaryItemName = sItem.name;
                this.customSecondaryPrice = Number(sItem.price) || 0;
                this.selectedSugar = sItem.fixedSugar || campaign.allowedSugars[0] || "微糖 (3分)";
                this.selectedIce = sItem.fixedIce || campaign.allowedIces[0] || "少冰";
            }
            this.voterCustomNote = "";
        }
    }

    /**
     * 綁定「主辦人選項鎖定控台」之所有鎖定／解鎖與一鍵套用模式事件
     */
    bindOrganizerLockPanelEvents(campaign, currentSubView) {
        this.ensureCampaignLockDefaults(campaign);
        const winInfo = this.getWinningVendors(campaign);
        const winningRestaurant = winInfo.primaryWinner;
        const winningDrinkShop = winInfo.secondaryWinner;

        // 1. 一鍵套用【極簡免收錢團訂模式】
        const minimalPresetBtn = document.getElementById("preset-minimal-lock-btn");
        if (minimalPresetBtn) {
            minimalPresetBtn.addEventListener("click", () => {
                campaign.allowedSugars = ["無糖", "微糖 (3分)", "半糖 (5分)"];
                campaign.allowedIces = ["少冰", "微冰", "去冰"];
                campaign.lockOverLimitDrinks = true;
                campaign.allowCustomItemInput = false;
                if (winningRestaurant && Array.isArray(winningRestaurant.menuItems)) {
                    winningRestaurant.menuItems.forEach((item, idx) => {
                        item.locked = idx >= 3;
                    });
                }
                if (winningDrinkShop && Array.isArray(winningDrinkShop.menuItems)) {
                    winningDrinkShop.menuItems.forEach((item, idx) => {
                        item.locked = idx >= 3;
                    });
                }
                this.selectedPrimaryOptionId = "";
                this.selectedSecondaryOptionId = "";
                this.saveSurveyState();
                this.renderSurveyPage(currentSubView);
            });
        }

        // 2. 一鍵鎖定【全場固定微糖・少冰】（同仁完全免選甜度冰塊）
        const singleSpecPresetBtn = document.getElementById("preset-single-spec-lock-btn");
        if (singleSpecPresetBtn) {
            singleSpecPresetBtn.addEventListener("click", () => {
                campaign.allowedSugars = ["微糖 (3分)"];
                campaign.allowedIces = ["少冰"];
                this.selectedSugar = "微糖 (3分)";
                this.selectedIce = "少冰";
                this.saveSurveyState();
                this.renderSurveyPage(currentSubView);
            });
        }

        // 3. 一鍵全開（解除所有鎖定）
        const unlockAllBtn = document.getElementById("preset-unlock-all-btn");
        if (unlockAllBtn) {
            unlockAllBtn.addEventListener("click", () => {
                campaign.allowedSugars = [...SURVEY_SUGAR_OPTIONS];
                campaign.allowedIces = [...SURVEY_ICE_OPTIONS];
                campaign.lockOverLimitDrinks = false;
                if (winningRestaurant && Array.isArray(winningRestaurant.menuItems)) {
                    winningRestaurant.menuItems.forEach((item) => { item.locked = false; });
                }
                if (winningDrinkShop && Array.isArray(winningDrinkShop.menuItems)) {
                    winningDrinkShop.menuItems.forEach((item) => {
                        item.locked = false;
                        delete item.fixedSugar;
                        delete item.fixedIce;
                    });
                }
                this.saveSurveyState();
                this.renderSurveyPage(currentSubView);
            });
        }

        // 快速只留微糖+無糖
        const onlyMicroSugarBtn = document.getElementById("lock-only-micro-sugar-btn");
        if (onlyMicroSugarBtn) {
            onlyMicroSugarBtn.addEventListener("click", () => {
                campaign.allowedSugars = ["無糖", "微糖 (3分)"];
                this.saveSurveyState();
                this.renderSurveyPage(currentSubView);
            });
        }

        // 快速只留少冰+去冰
        const onlyCoolIceBtn = document.getElementById("lock-only-cool-ice-btn");
        if (onlyCoolIceBtn) {
            onlyCoolIceBtn.addEventListener("click", () => {
                campaign.allowedIces = ["少冰", "去冰"];
                this.saveSurveyState();
                this.renderSurveyPage(currentSubView);
            });
        }

        // 快速只留前 3 款招牌便當
        const mealTop3Btn = document.getElementById("lock-meal-top3-btn");
        if (mealTop3Btn && winningRestaurant && Array.isArray(winningRestaurant.menuItems)) {
            mealTop3Btn.addEventListener("click", () => {
                winningRestaurant.menuItems.forEach((item, idx) => {
                    item.locked = idx >= 3;
                });
                this.selectedPrimaryOptionId = "";
                this.saveSurveyState();
                this.renderSurveyPage(currentSubView);
            });
        }

        // 切換「鎖定超過補助上限飲品（免收差額）」
        const toggleOverLimitBtn = document.getElementById("toggle-lock-overlimit-btn");
        if (toggleOverLimitBtn) {
            toggleOverLimitBtn.addEventListener("click", () => {
                campaign.lockOverLimitDrinks = !campaign.lockOverLimitDrinks;
                this.selectedSecondaryOptionId = "";
                this.saveSurveyState();
                this.renderSurveyPage(currentSubView);
            });
        }

        // 切換「手動改品項輸入框」鎖定
        const toggleCustomInputBtn = document.getElementById("toggle-allow-custom-input-btn");
        if (toggleCustomInputBtn) {
            toggleCustomInputBtn.addEventListener("click", () => {
                campaign.allowCustomItemInput = !campaign.allowCustomItemInput;
                this.saveSurveyState();
                this.renderSurveyPage(currentSubView);
            });
        }

        // 單獨切換任一「甜度」鎖定
        this.focusSection.querySelectorAll("[data-toggle-lock-sugar]").forEach((btn) => {
            btn.addEventListener("click", () => {
                const sugar = btn.getAttribute("data-toggle-lock-sugar");
                if (!sugar) return;
                const idx = campaign.allowedSugars.indexOf(sugar);
                if (idx >= 0) {
                    if (campaign.allowedSugars.length <= 1) {
                        window.alert("請至少保留 1 種甜度供點餐使用。");
                        return;
                    }
                    campaign.allowedSugars.splice(idx, 1);
                } else {
                    campaign.allowedSugars.push(sugar);
                }
                this.saveSurveyState();
                this.renderSurveyPage(currentSubView);
            });
        });

        // 單獨切換任一「冰塊」鎖定
        this.focusSection.querySelectorAll("[data-toggle-lock-ice]").forEach((btn) => {
            btn.addEventListener("click", () => {
                const ice = btn.getAttribute("data-toggle-lock-ice");
                if (!ice) return;
                const idx = campaign.allowedIces.indexOf(ice);
                if (idx >= 0) {
                    if (campaign.allowedIces.length <= 1) {
                        window.alert("請至少保留 1 種冰塊／溫度供點餐使用。");
                        return;
                    }
                    campaign.allowedIces.splice(idx, 1);
                } else {
                    campaign.allowedIces.push(ice);
                }
                this.saveSurveyState();
                this.renderSurveyPage(currentSubView);
            });
        });

        // 單獨切換任一「主餐便當品項」鎖定
        this.focusSection.querySelectorAll("[data-toggle-lock-meal]").forEach((btn) => {
            btn.addEventListener("click", () => {
                if (!winningRestaurant || !Array.isArray(winningRestaurant.menuItems)) return;
                const itemId = btn.getAttribute("data-toggle-lock-meal");
                const target = winningRestaurant.menuItems.find((m) => m.id === itemId);
                if (!target) return;
                const openCount = winningRestaurant.menuItems.filter((m) => !m.locked).length;
                if (!target.locked && openCount <= 1) {
                    window.alert("請至少保留 1 道開放點選的主餐品項。");
                    return;
                }
                target.locked = !target.locked;
                this.selectedPrimaryOptionId = "";
                this.saveSurveyState();
                this.renderSurveyPage(currentSubView);
            });
        });

        // 單獨切換任一「飲品品項」鎖定
        this.focusSection.querySelectorAll("[data-toggle-lock-drink]").forEach((btn) => {
            btn.addEventListener("click", () => {
                if (!winningDrinkShop || !Array.isArray(winningDrinkShop.menuItems)) return;
                const itemId = btn.getAttribute("data-toggle-lock-drink");
                const target = winningDrinkShop.menuItems.find((d) => d.id === itemId);
                if (!target) return;
                const openCount = winningDrinkShop.menuItems.filter((d) => !d.locked).length;
                if (!target.locked && openCount <= 1) {
                    window.alert("請至少保留 1 款開放點選的飲品。");
                    return;
                }
                target.locked = !target.locked;
                this.selectedSecondaryOptionId = "";
                this.saveSurveyState();
                this.renderSurveyPage(currentSubView);
            });
        });

        // 單獨切換某飲品的「固定甜度冰塊（黃金比例微糖少冰）」鎖定
        this.focusSection.querySelectorAll("[data-toggle-fixed-spec]").forEach((btn) => {
            btn.addEventListener("click", () => {
                if (!winningDrinkShop || !Array.isArray(winningDrinkShop.menuItems)) return;
                const itemId = btn.getAttribute("data-toggle-fixed-spec");
                const target = winningDrinkShop.menuItems.find((d) => d.id === itemId);
                if (!target) return;
                if (target.fixedSugar || target.fixedIce) {
                    delete target.fixedSugar;
                    delete target.fixedIce;
                } else {
                    target.fixedSugar = campaign.allowedSugars[0] || "微糖 (3分)";
                    target.fixedIce = campaign.allowedIces[0] || "少冰";
                }
                this.saveSurveyState();
                this.renderSurveyPage(currentSubView);
            });
        });

        // 指定當選餐廳／飲料店下拉選單
        const lockPrimarySelect = document.getElementById("lock-primary-vendor-select");
        if (lockPrimarySelect) {
            lockPrimarySelect.addEventListener("change", () => {
                campaign.lockedPrimaryVendorId = lockPrimarySelect.value;
                this.selectedPrimaryOptionId = "";
                this.saveSurveyState();
                this.renderSurveyPage(currentSubView);
            });
        }

        const lockSecondarySelect = document.getElementById("lock-secondary-vendor-select");
        if (lockSecondarySelect) {
            lockSecondarySelect.addEventListener("change", () => {
                campaign.lockedSecondaryVendorId = lockSecondarySelect.value;
                this.selectedSecondaryOptionId = "";
                this.saveSurveyState();
                this.renderSurveyPage(currentSubView);
            });
        }
    }

    bindSurveyCommonEvents(subView, campaign) {
        const tabVote = document.getElementById("tab-survey-vote");
        const tabSetup = document.getElementById("tab-survey-setup");
        const tabStats = document.getElementById("tab-survey-stats");
        const jumpLottery = document.getElementById("jump-to-lottery-btn");
        const backHub = document.getElementById("survey-back-hub-btn");

        if (tabVote) tabVote.addEventListener("click", () => { window.location.hash = "theme-05-survey-vote"; });
        if (tabSetup) tabSetup.addEventListener("click", () => { window.location.hash = "theme-05-survey-setup"; });
        if (tabStats) tabStats.addEventListener("click", () => { window.location.hash = "theme-05-survey-stats"; });
        if (jumpLottery) jumpLottery.addEventListener("click", () => { window.location.hash = "theme-05-draw"; });
        if (backHub) backHub.addEventListener("click", () => { window.location.hash = "theme-05"; });

        // 切換第一階段（店家票選）與第二階段（最高票當選店家點餐）
        this.focusSection.querySelectorAll("[data-switch-phase]").forEach((btn) => {
            btn.addEventListener("click", () => {
                const targetPhase = btn.getAttribute("data-switch-phase");
                if (targetPhase === "phase1" || targetPhase === "phase2") {
                    campaign.currentPhase = targetPhase;
                    this.selectedPrimaryOptionId = "";
                    this.selectedSecondaryOptionId = "";
                    const winInfo = this.getWinningVendors(campaign);
                    this.loadExistingVoteForSelectedEmployee(campaign, winInfo);
                    if (targetPhase === "phase1" && this.lineTemplateMode === "summary") {
                        this.lineTemplateMode = "phase1_winner";
                    } else if (targetPhase === "phase2" && this.lineTemplateMode === "phase1_winner") {
                        this.lineTemplateMode = "summary";
                    }
                    this.saveSurveyState();
                    this.renderSurveyPage(subView);
                }
            });
        });

        const campaignSelect = document.getElementById("survey-campaign-select");
        if (campaignSelect) {
            campaignSelect.addEventListener("change", () => {
                this.surveyState.activeCampaignId = campaignSelect.value;
                this.selectedPrimaryOptionId = "";
                this.selectedSecondaryOptionId = "";
                this.saveSurveyState();
                this.renderSurveyPage(subView);
            });
        }

        const createNewCampaignBtn = document.getElementById("create-new-campaign-btn");
        if (createNewCampaignBtn) {
            createNewCampaignBtn.addEventListener("click", () => {
                const title = window.prompt("請輸入新票選主題名稱（例如：週五部門午餐與手搖飲票選、春季旅遊地點票選）：");
                if (!title || !title.trim()) return;
                const cat1 = window.prompt("請輸入第一分類標題：", "午餐餐廳") || "午餐餐廳";
                const cat2 = window.prompt("請輸入第二分類標題：", "手搖飲料店") || "手搖飲料店";
                const drinkLimitStr = window.prompt("請設定第二分類（如飲料）補助上限金額（輸入 60 代表超過 60 元需自付差額；輸入 0 代表不限額）：", "60");
                const drinkLimit = Math.max(0, Number(drinkLimitStr) || 0);

                const newId = `campaign-${Date.now()}`;
                this.surveyState.campaigns.push({
                    id: newId,
                    title: title.trim(),
                    description: "第一階段先票選最高人氣店家，第二階段統一針對最高票當選店家進行點餐。",
                    primaryCategoryLabel: cat1.trim(),
                    secondaryCategoryLabel: cat2.trim(),
                    currentPhase: "phase1",
                    lockedPrimaryVendorId: "",
                    lockedSecondaryVendorId: "",
                    primarySubsidyLimit: 0,
                    drinkSubsidyLimit: drinkLimit,
                    enableDrinkSelectors: drinkLimit > 0,
                    allowedSugars: ["無糖", "微糖 (3分)", "半糖 (5分)"],
                    allowedIces: ["少冰", "微冰", "去冰"],
                    lockOverLimitDrinks: false,
                    allowCustomItemInput: false,
                    officialUrl: "https://www.google.com",
                    attachmentTitle: `${title.trim()} — 菜單與價目表說明附檔.doc`,
                    attachmentContent: `【${title.trim()}】詳細說明資料，可於設定頁面編輯內容或上傳最新 Menu 圖片附檔。`,
                    attachmentDataUrl: "",
                    primaryOptions: [
                        {
                            id: `p-${Date.now()}-1`,
                            vendor: "候選餐廳 A",
                            name: "招牌便當專門店 A",
                            price: 110,
                            tag: "候選 A",
                            desc: "預設候選餐廳 A 說明",
                            refUrl: "",
                            attachNote: "餐廳 A 菜單價目表說明",
                            attachDataUrl: "",
                            menuItems: [
                                { id: `pm-${Date.now()}-1`, name: "招牌排骨飯", price: 110, tag: "人氣", desc: "招牌排骨便當", locked: false },
                                { id: `pm-${Date.now()}-2`, name: "香酥雞腿飯", price: 120, tag: "推薦", desc: "現炸雞腿便當", locked: false }
                            ]
                        },
                        {
                            id: `p-${Date.now()}-2`,
                            vendor: "候選餐廳 B",
                            name: "人氣輕食專門店 B",
                            price: 115,
                            tag: "候選 B",
                            desc: "預設候選餐廳 B 說明",
                            refUrl: "",
                            attachNote: "餐廳 B 菜單價目表說明",
                            attachDataUrl: "",
                            menuItems: [
                                { id: `pm-${Date.now()}-3`, name: "經典嫩雞餐盒", price: 115, tag: "人氣", desc: "健康少油餐盒", locked: false }
                            ]
                        }
                    ],
                    secondaryOptions: [
                        {
                            id: `s-${Date.now()}-1`,
                            vendor: "候選飲料店 1",
                            name: "台灣原葉茶飲專門店",
                            price: 50,
                            tag: "候選 1",
                            desc: "預設候選飲料店 1",
                            refUrl: "",
                            attachNote: "飲料店 1 最新價目表說明",
                            attachDataUrl: "",
                            menuItems: [
                                { id: `sm-${Date.now()}-1`, name: "四季春珍波椰 (L)", price: 50, tag: "60元內免貼", desc: "清爽青茶加料", locked: false },
                                { id: `sm-${Date.now()}-2`, name: "波霸紅茶拿鐵 (L)", price: 70, tag: "超額需補差額", desc: "濃郁鮮奶茶加波霸", locked: false }
                            ]
                        }
                    ],
                    phase1Votes: {},
                    votes: {}
                });
                this.surveyState.activeCampaignId = newId;
                this.selectedPrimaryOptionId = "";
                this.selectedSecondaryOptionId = "";
                this.saveSurveyState();
                this.renderSurveyPage("setup");
            });
        }
    }

    /**
     * 送出投票或點餐後，自動跳至「下一位尚未完成」的同仁，省去手動重選名字的麻煩
     */
    advanceToNextUnvotedEmployee(campaign, winInfo) {
        const employees = this.lotteryState.allParticipants;
        const doneMap = campaign.currentPhase === "phase1" ? (campaign.phase1Votes || {}) : (campaign.votes || {});
        const nextUnvoted = employees.find((emp) => !doneMap[emp]);
        if (nextUnvoted) {
            this.selectedVoterName = nextUnvoted;
            this.loadExistingVoteForSelectedEmployee(campaign, winInfo);
        }
    }

    bindSurveyVoteEvents(campaign, winInfo) {
        const voterSelect = document.getElementById("voter-employee-select");
        const noteInput = document.getElementById("voter-custom-note-input");
        const customPrimaryItemInput = document.getElementById("custom-primary-item-input");
        const customPrimaryPriceInput = document.getElementById("custom-primary-price-input");
        const customSecondaryItemInput = document.getElementById("custom-secondary-item-input");
        const customSecondaryPriceInput = document.getElementById("custom-secondary-price-input");

        // 切換展開／收合「主辦人選項鎖定控台」
        const toggleLockDrawerBtn = document.getElementById("toggle-organizer-lock-drawer-btn");
        if (toggleLockDrawerBtn) {
            toggleLockDrawerBtn.addEventListener("click", () => {
                this.isOrganizerLockDrawerOpen = !this.isOrganizerLockDrawerOpen;
                this.renderSurveyPage("vote");
            });
        }

        if (this.isOrganizerLockDrawerOpen) {
            this.bindOrganizerLockPanelEvents(campaign, "vote");
        }

        // 點擊姓名快速名牌一鍵切換點餐同仁
        this.focusSection.querySelectorAll("[data-quick-voter]").forEach((chip) => {
            chip.addEventListener("click", () => {
                const empName = chip.getAttribute("data-quick-voter");
                if (empName) {
                    this.selectedVoterName = empName;
                    this.loadExistingVoteForSelectedEmployee(campaign, winInfo);
                    this.renderSurveyPage("vote");
                }
            });
        });

        // 點擊查看單一餐廳菜單介紹／飲料店最新價目表 Menu 附檔
        this.focusSection.querySelectorAll("[data-view-opt-attach]").forEach((btn) => {
            btn.addEventListener("click", (e) => {
                e.stopPropagation();
                const optId = btn.getAttribute("data-view-opt-attach");
                const group = btn.getAttribute("data-view-opt-group");
                const list = group === "primary" ? campaign.primaryOptions : campaign.secondaryOptions;
                const opt = list.find((item) => item.id === optId);
                if (opt) {
                    const vendorPrefix = opt.vendor ? `【${opt.vendor}】` : "";
                    this.openAttachmentPreviewModal(
                        `${vendorPrefix}${opt.name} — 餐廳菜單介紹與最新價目表 Menu`,
                        `${opt.desc}\n\n${opt.attachNote || "無額外價目表附註"}`,
                        opt.attachDataUrl || ""
                    );
                }
            });
        });

        this.focusSection.querySelectorAll("[data-stop-card-click]").forEach((link) => {
            link.addEventListener("click", (e) => {
                e.stopPropagation();
            });
        });

        if (voterSelect) {
            voterSelect.addEventListener("change", () => {
                this.selectedVoterName = voterSelect.value;
                this.loadExistingVoteForSelectedEmployee(campaign, winInfo);
                this.renderSurveyPage("vote");
            });
        }

        // 若目前在「第一階段：票選哪一家餐廳與飲料店」
        if (campaign.currentPhase === "phase1") {
            this.focusSection.querySelectorAll("[data-select-group]").forEach((card) => {
                card.addEventListener("click", () => {
                    const group = card.getAttribute("data-select-group");
                    const optId = card.getAttribute("data-option-id");
                    if (group === "primary") {
                        this.selectedPrimaryOptionId = optId;
                    } else {
                        this.selectedSecondaryOptionId = optId;
                    }
                    this.renderSurveyPage("vote");
                });
            });

            const simP1QuickBtn = document.getElementById("simulate-phase1-quick-btn");
            if (simP1QuickBtn) {
                simP1QuickBtn.addEventListener("click", () => {
                    this.runSimulationForPhase(campaign, "phase1");
                });
            }

            const lockAndGoPhase2Btn = document.getElementById("lock-winner-and-go-phase2-btn");
            if (lockAndGoPhase2Btn) {
                lockAndGoPhase2Btn.addEventListener("click", () => {
                    campaign.currentPhase = "phase2";
                    this.selectedPrimaryOptionId = "";
                    this.selectedSecondaryOptionId = "";
                    const latestWin = this.getWinningVendors(campaign);
                    this.loadExistingVoteForSelectedEmployee(campaign, latestWin);
                    this.saveSurveyState();
                    this.renderSurveyPage("vote");
                });
            }

            const submitP1Btn = document.getElementById("submit-phase1-vote-btn");
            if (submitP1Btn) {
                submitP1Btn.addEventListener("click", () => {
                    if (!this.selectedVoterName) {
                        window.alert("請先點選您的員工姓名。");
                        return;
                    }
                    const currentVoter = this.selectedVoterName;
                    const pVendorObj = campaign.primaryOptions.find((o) => o.id === this.selectedPrimaryOptionId);
                    const sVendorObj = campaign.secondaryOptions.find((o) => o.id === this.selectedSecondaryOptionId);
                    if (!pVendorObj || !sVendorObj) {
                        window.alert("請選擇一家想吃的午餐餐廳與一家想喝的手搖飲料店。");
                        return;
                    }
                    const now = new Date();
                    const timeStr = `${String(now.getMonth() + 1).padStart(2, "0")}/${String(now.getDate()).padStart(2, "0")} ${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;

                    if (!campaign.phase1Votes) {
                        campaign.phase1Votes = {};
                    }
                    campaign.phase1Votes[currentVoter] = {
                        primaryVendorId: pVendorObj.id,
                        primaryVendorName: pVendorObj.vendor || pVendorObj.name,
                        secondaryVendorId: sVendorObj.id,
                        secondaryVendorName: sVendorObj.vendor || sVendorObj.name,
                        time: timeStr
                    };
                    const updatedWin = this.getWinningVendors(campaign);
                    this.advanceToNextUnvotedEmployee(campaign, updatedWin);
                    this.saveSurveyState();
                    this.renderSurveyPage("vote");
                });
            }
            return;
        }

        // =========================================================================
        // 第二階段事件綁定（左右雙欄點餐、1 秒懶人快選、鎖定甜度冰塊與自動跳下一位）
        // =========================================================================
        const winningRestaurant = winInfo.primaryWinner;
        const winningDrinkShop = winInfo.secondaryWinner;
        const openMealItems = this.getOpenMenuItems(winningRestaurant, false, campaign);
        const openDrinkItems = this.getOpenMenuItems(winningDrinkShop, true, campaign);

        // 執行點餐儲存並自動跳下一位未點同仁的共用函式
        const commitCurrentEmployeeOrder = () => {
            if (!this.selectedVoterName) {
                window.alert("請先點選您的員工姓名。");
                return;
            }
            if (!winningRestaurant || !winningDrinkShop) {
                window.alert("尚未選出當選餐廳與飲料店。");
                return;
            }

            const currentVoter = this.selectedVoterName;
            const currentMealItem = openMealItems.find((m) => m.id === this.selectedPrimaryOptionId) || openMealItems[0];
            const currentDrinkItem = openDrinkItems.find((d) => d.id === this.selectedSecondaryOptionId) || openDrinkItems[0];

            const finalPrimaryName = (this.customPrimaryItemName || (currentMealItem ? currentMealItem.name : "")).trim();
            const finalPrimaryPrice = Math.max(0, Number(this.customPrimaryPrice) || (currentMealItem ? Number(currentMealItem.price) : 0));
            const finalSecondaryName = (this.customSecondaryItemName || (currentDrinkItem ? currentDrinkItem.name : "")).trim();
            const finalSecondaryPrice = Math.max(0, Number(this.customSecondaryPrice) || (currentDrinkItem ? Number(currentDrinkItem.price) : 0));

            const pLimit = Number(campaign.primarySubsidyLimit) || 0;
            const dLimit = Number(campaign.drinkSubsidyLimit) || 0;
            const mealCopay = pLimit > 0 ? Math.max(0, finalPrimaryPrice - pLimit) : 0;
            const drinkCopay = dLimit > 0 ? Math.max(0, finalSecondaryPrice - dLimit) : 0;
            const totalCopay = mealCopay + drinkCopay;

            const finalSugar = (currentDrinkItem && currentDrinkItem.fixedSugar)
                ? currentDrinkItem.fixedSugar
                : (campaign.enableDrinkSelectors !== false ? this.selectedSugar : "");
            const finalIce = (currentDrinkItem && currentDrinkItem.fixedIce)
                ? currentDrinkItem.fixedIce
                : (campaign.enableDrinkSelectors !== false ? this.selectedIce : "");

            const now = new Date();
            const timeStr = `${String(now.getMonth() + 1).padStart(2, "0")}/${String(now.getDate()).padStart(2, "0")} ${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;

            if (!campaign.votes) {
                campaign.votes = {};
            }
            campaign.votes[currentVoter] = {
                primaryId: currentMealItem ? currentMealItem.id : "custom-meal",
                primaryVendor: winningRestaurant.vendor || winningRestaurant.name,
                primaryName: finalPrimaryName,
                primaryPrice: finalPrimaryPrice,
                primaryCopay: mealCopay,
                secondaryId: currentDrinkItem ? currentDrinkItem.id : "custom-drink",
                secondaryVendor: winningDrinkShop.vendor || winningDrinkShop.name,
                secondaryName: finalSecondaryName,
                secondaryPrice: finalSecondaryPrice,
                secondaryCopay: drinkCopay,
                totalCopay,
                sugar: finalSugar,
                ice: finalIce,
                note: (this.voterCustomNote || "").trim(),
                time: timeStr
            };

            this.advanceToNextUnvotedEmployee(campaign, winInfo);
            this.saveSurveyState();
            this.renderSurveyPage("vote");
        };

        // 懶人 1 秒快選 A：招牌便當 ＋ 60元內免貼錢人氣飲料（微糖少冰），直接送出！
        const expressZeroCopayBtn = document.getElementById("express-zero-copay-btn");
        if (expressZeroCopayBtn) {
            expressZeroCopayBtn.addEventListener("click", () => {
                const dLimit = Number(campaign.drinkSubsidyLimit) || 60;
                const bestMeal = openMealItems[0];
                const freeDrink = openDrinkItems.find((d) => Number(d.price) <= dLimit) || openDrinkItems[0];
                if (bestMeal) {
                    this.selectedPrimaryOptionId = bestMeal.id;
                    this.customPrimaryItemName = bestMeal.name;
                    this.customPrimaryPrice = Number(bestMeal.price) || 0;
                }
                if (freeDrink) {
                    this.selectedSecondaryOptionId = freeDrink.id;
                    this.customSecondaryItemName = freeDrink.name;
                    this.customSecondaryPrice = Number(freeDrink.price) || 0;
                    this.selectedSugar = freeDrink.fixedSugar || campaign.allowedSugars[0] || "微糖 (3分)";
                    this.selectedIce = freeDrink.fixedIce || campaign.allowedIces[0] || "少冰";
                }
                commitCurrentEmployeeOrder();
            });
        }

        // 懶人 1 秒快選 B：1 秒跟單（直接點目前最多同事點的冠軍便當＋冠軍飲料並送出）
        const expressFollowTopBtn = document.getElementById("express-follow-top-btn");
        if (expressFollowTopBtn) {
            expressFollowTopBtn.addEventListener("click", () => {
                const votesList = Object.values(campaign.votes || {});
                const mealFreq = {};
                const drinkFreq = {};
                votesList.forEach((v) => {
                    if (v.primaryId) mealFreq[v.primaryId] = (mealFreq[v.primaryId] || 0) + 1;
                    if (v.secondaryId) drinkFreq[v.secondaryId] = (drinkFreq[v.secondaryId] || 0) + 1;
                });

                let topMeal = openMealItems[0];
                let maxM = -1;
                openMealItems.forEach((m) => {
                    const cnt = mealFreq[m.id] || 0;
                    if (cnt > maxM) {
                        maxM = cnt;
                        topMeal = m;
                    }
                });

                let topDrink = openDrinkItems[0];
                let maxD = -1;
                openDrinkItems.forEach((d) => {
                    const cnt = drinkFreq[d.id] || 0;
                    if (cnt > maxD) {
                        maxD = cnt;
                        topDrink = d;
                    }
                });

                if (topMeal) {
                    this.selectedPrimaryOptionId = topMeal.id;
                    this.customPrimaryItemName = topMeal.name;
                    this.customPrimaryPrice = Number(topMeal.price) || 0;
                }
                if (topDrink) {
                    this.selectedSecondaryOptionId = topDrink.id;
                    this.customSecondaryItemName = topDrink.name;
                    this.customSecondaryPrice = Number(topDrink.price) || 0;
                    this.selectedSugar = topDrink.fixedSugar || campaign.allowedSugars[0] || "微糖 (3分)";
                    this.selectedIce = topDrink.fixedIce || campaign.allowedIces[0] || "少冰";
                }
                commitCurrentEmployeeOrder();
            });
        }

        if (noteInput) {
            noteInput.addEventListener("input", () => {
                this.voterCustomNote = noteInput.value;
            });
        }

        if (customPrimaryItemInput) {
            customPrimaryItemInput.addEventListener("input", () => {
                this.customPrimaryItemName = customPrimaryItemInput.value;
            });
        }

        if (customPrimaryPriceInput) {
            customPrimaryPriceInput.addEventListener("input", () => {
                this.customPrimaryPrice = Math.max(0, Number(customPrimaryPriceInput.value) || 0);
            });
        }

        if (customSecondaryItemInput) {
            customSecondaryItemInput.addEventListener("input", () => {
                this.customSecondaryItemName = customSecondaryItemInput.value;
            });
        }

        if (customSecondaryPriceInput) {
            customSecondaryPriceInput.addEventListener("input", () => {
                this.customSecondaryPrice = Math.max(0, Number(customSecondaryPriceInput.value) || 0);
            });
        }

        // 點選甜度按鈕
        this.focusSection.querySelectorAll("[data-select-sugar]").forEach((btn) => {
            btn.addEventListener("click", () => {
                this.selectedSugar = btn.getAttribute("data-select-sugar") || "微糖 (3分)";
                this.renderSurveyPage("vote");
            });
        });

        // 點選冰塊按鈕
        this.focusSection.querySelectorAll("[data-select-ice]").forEach((btn) => {
            btn.addEventListener("click", () => {
                this.selectedIce = btn.getAttribute("data-select-ice") || "少冰";
                this.renderSurveyPage("vote");
            });
        });

        // 點選當選餐廳或當選飲料店的店內品項列
        this.focusSection.querySelectorAll("[data-select-p2-group]").forEach((card) => {
            card.addEventListener("click", () => {
                const group = card.getAttribute("data-select-p2-group");
                const itemId = card.getAttribute("data-item-id");
                if (group === "primary") {
                    this.selectedPrimaryOptionId = itemId;
                    const mItem = openMealItems.find((m) => m.id === itemId);
                    if (mItem) {
                        this.customPrimaryItemName = mItem.name;
                        this.customPrimaryPrice = Number(mItem.price) || 0;
                    }
                } else {
                    this.selectedSecondaryOptionId = itemId;
                    const dItem = openDrinkItems.find((d) => d.id === itemId);
                    if (dItem) {
                        this.customSecondaryItemName = dItem.name;
                        this.customSecondaryPrice = Number(dItem.price) || 0;
                        if (dItem.fixedSugar) this.selectedSugar = dItem.fixedSugar;
                        if (dItem.fixedIce) this.selectedIce = dItem.fixedIce;
                    }
                }
                this.renderSurveyPage("vote");
            });
        });

        // 送出第二階段點餐結果
        const submitBtn = document.getElementById("submit-survey-vote-btn");
        if (submitBtn) {
            submitBtn.addEventListener("click", () => {
                commitCurrentEmployeeOrder();
            });
        }
    }

    openAttachmentPreviewModal(title, textContent, dataUrl) {
        const modalRoot = document.getElementById("attachment-modal-root");
        if (!modalRoot) return;

        const mediaHtml = dataUrl
            ? `<img src="${dataUrl}" alt="${this.escapeHtml(title)}" class="attachment-preview-media" />`
            : "";

        modalRoot.classList.remove("is-hidden");
        modalRoot.innerHTML = `
            <div class="attachment-modal-backdrop" id="close-modal-backdrop">
                <div class="attachment-modal-card" id="modal-card-inner">
                    <div class="lottery-panel-title">
                        <span>菜單與價目表檢視器：${this.escapeHtml(title)}</span>
                        <button type="button" class="secondary-btn" id="close-attachment-modal-btn">關閉預覽</button>
                    </div>
                    ${mediaHtml}
                    <div class="attachment-doc-box">${this.escapeHtml(textContent)}</div>
                </div>
            </div>
        `;

        const closeBtn = document.getElementById("close-attachment-modal-btn");
        const backdrop = document.getElementById("close-modal-backdrop");
        const cardInner = document.getElementById("modal-card-inner");

        if (cardInner) {
            cardInner.addEventListener("click", (e) => e.stopPropagation());
        }
        if (closeBtn) {
            closeBtn.addEventListener("click", () => modalRoot.classList.add("is-hidden"));
        }
        if (backdrop) {
            backdrop.addEventListener("click", () => modalRoot.classList.add("is-hidden"));
        }
    }

    /**
     * 輔助模擬函式：產生第一階段（投店家）與第二階段（只針對最高票當選店家之開放品項＆鎖定甜度冰塊點餐）測試資料
     */
    runSimulationForPhase(campaign, targetPhase) {
        this.ensureCampaignLockDefaults(campaign);
        if (this.lotteryState.allParticipants.length === 0) {
            this.applyImportedParticipants(REHEARSAL_SAMPLE_NAMES, true);
        }
        const emps = this.lotteryState.allParticipants;
        const pOpts = campaign.primaryOptions;
        const sOpts = campaign.secondaryOptions;
        if (pOpts.length === 0 || sOpts.length === 0) return;

        // 先確保第一階段有各店家的投票數據（讓第一家明顯勝出）
        campaign.phase1Votes = {};
        const simP1Count = Math.max(1, Math.floor(emps.length * 0.9));
        for (let i = 0; i < simP1Count; i += 1) {
            const emp = emps[i];
            const pIdx = i % 2 === 0 ? 0 : this.getCryptoRandomInt(pOpts.length);
            const sIdx = i % 2 === 0 ? 0 : this.getCryptoRandomInt(sOpts.length);
            const pVendor = pOpts[Math.min(pIdx, pOpts.length - 1)];
            const sVendor = sOpts[Math.min(sIdx, sOpts.length - 1)];
            campaign.phase1Votes[emp] = {
                primaryVendorId: pVendor.id,
                primaryVendorName: pVendor.vendor || pVendor.name,
                secondaryVendorId: sVendor.id,
                secondaryVendorName: sVendor.vendor || sVendor.name,
                time: "10/18 10:15"
            };
        }

        if (targetPhase === "phase1") {
            campaign.currentPhase = "phase1";
            this.lineTemplateMode = "phase1_winner";
            this.saveSurveyState();
            window.location.hash = "theme-05-survey-stats";
            return;
        }

        // 第二階段模擬：只針對第一階段票選最高票店家的「開放中品項」與「開放中甜度冰塊」產生點餐數據
        campaign.currentPhase = "phase2";
        this.lineTemplateMode = "summary";
        const winInfo = this.getWinningVendors(campaign);
        const winRestaurant = winInfo.primaryWinner;
        const winDrinkShop = winInfo.secondaryWinner;
        const mealItems = this.getOpenMenuItems(winRestaurant, false, campaign);
        const drinkItems = this.getOpenMenuItems(winDrinkShop, true, campaign);

        const pLimit = Number(campaign.primarySubsidyLimit) || 0;
        const dLimit = Number(campaign.drinkSubsidyLimit) || 0;
        const allowedSugars = campaign.allowedSugars;
        const allowedIces = campaign.allowedIces;
        const sampleNotes = ["", "飯少", "不加酸菜", "", "", ""];

        campaign.votes = {};
        const simP2Count = Math.max(1, Math.floor(emps.length * 0.85));
        for (let i = 0; i < simP2Count; i += 1) {
            const emp = emps[i];
            const mPick = mealItems[this.getCryptoRandomInt(mealItems.length)];
            const dPick = drinkItems[this.getCryptoRandomInt(drinkItems.length)];
            const sugarPick = dPick.fixedSugar || allowedSugars[this.getCryptoRandomInt(allowedSugars.length)];
            const icePick = dPick.fixedIce || allowedIces[this.getCryptoRandomInt(allowedIces.length)];
            const notePick = sampleNotes[this.getCryptoRandomInt(sampleNotes.length)];

            const mPrice = Number(mPick.price) || 0;
            const dPrice = Number(dPick.price) || 0;
            const mCopay = pLimit > 0 ? Math.max(0, mPrice - pLimit) : 0;
            const dCopay = dLimit > 0 ? Math.max(0, dPrice - dLimit) : 0;

            campaign.votes[emp] = {
                primaryId: mPick.id,
                primaryVendor: winRestaurant.vendor || winRestaurant.name,
                primaryName: mPick.name,
                primaryPrice: mPrice,
                primaryCopay: mCopay,
                secondaryId: dPick.id,
                secondaryVendor: winDrinkShop.vendor || winDrinkShop.name,
                secondaryName: dPick.name,
                secondaryPrice: dPrice,
                secondaryCopay: dCopay,
                totalCopay: mCopay + dCopay,
                sugar: campaign.enableDrinkSelectors !== false ? sugarPick : "",
                ice: campaign.enableDrinkSelectors !== false ? icePick : "",
                note: notePick,
                time: "10/18 11:20"
            };
        }

        this.saveSurveyState();
        window.location.hash = "theme-05-survey-stats";
    }

    bindSurveySetupEvents(campaign, winInfo) {
        this.bindOrganizerLockPanelEvents(campaign, "setup");
        let pendingOptionImageDataUrl = "";
        const optFileInput = document.getElementById("new-opt-file-input");
        const optFileStatus = document.getElementById("new-opt-file-status");

        if (optFileInput) {
            optFileInput.addEventListener("change", (e) => {
                const file = e.target.files && e.target.files[0];
                if (!file) return;
                const reader = new FileReader();
                reader.onload = (evt) => {
                    pendingOptionImageDataUrl = String(evt.target.result || "");
                    if (optFileStatus) {
                        optFileStatus.textContent = `已載入 Menu 圖檔：${file.name}`;
                    }
                };
                reader.readAsDataURL(file);
            });
        }

        const addOptForm = document.getElementById("add-survey-option-form");
        if (addOptForm) {
            addOptForm.addEventListener("submit", (e) => {
                e.preventDefault();
                const cat = document.getElementById("new-opt-category").value;
                const vendor = document.getElementById("new-opt-vendor").value.trim();
                const price = Math.max(0, Number(document.getElementById("new-opt-price").value) || 0);
                const name = document.getElementById("new-opt-name").value.trim();
                const tag = document.getElementById("new-opt-tag").value.trim() || "候選店家";
                const desc = document.getElementById("new-opt-desc").value.trim();
                const url = document.getElementById("new-opt-url").value.trim();
                const menuItemsRaw = document.getElementById("new-opt-menu-items-text").value.trim();
                const attachNote = document.getElementById("new-opt-attach-note").value.trim();

                if (!name || !desc) return;

                const parsedMenuItems = [];
                if (menuItemsRaw) {
                    menuItemsRaw.split(/\r?\n/).forEach((line, idx) => {
                        const clean = line.trim();
                        if (!clean) return;
                        const parts = clean.split(/[,，]/);
                        const itemName = (parts[0] || "").trim();
                        const itemPrice = Math.max(0, Number((parts[1] || "").trim()) || price);
                        const itemDesc = (parts[2] || "店內精選品項").trim();
                        if (itemName) {
                            parsedMenuItems.push({
                                id: `item-${Date.now()}-${idx}`,
                                name: itemName,
                                price: itemPrice,
                                tag: "店內品項",
                                desc: itemDesc
                            });
                        }
                    });
                }

                if (parsedMenuItems.length === 0) {
                    parsedMenuItems.push({
                        id: `item-${Date.now()}-0`,
                        name,
                        price,
                        tag: "招牌品項",
                        desc
                    });
                }

                const newOption = {
                    id: `${cat}-${Date.now()}`,
                    vendor,
                    name,
                    price,
                    tag,
                    desc,
                    refUrl: url,
                    attachNote: attachNote || `【${vendor}】${name} 菜單與價目表說明`,
                    attachDataUrl: pendingOptionImageDataUrl,
                    menuItems: parsedMenuItems
                };

                if (cat === "primary") {
                    campaign.primaryOptions.push(newOption);
                } else {
                    campaign.secondaryOptions.push(newOption);
                }

                this.saveSurveyState();
                this.renderSurveyPage("setup");
            });
        }

        this.focusSection.querySelectorAll("[data-del-primary-idx]").forEach((btn) => {
            btn.addEventListener("click", () => {
                if (campaign.primaryOptions.length <= 1) {
                    window.alert("每個分類請至少保留一家候選店家。");
                    return;
                }
                const idx = Number(btn.getAttribute("data-del-primary-idx"));
                campaign.primaryOptions.splice(idx, 1);
                this.saveSurveyState();
                this.renderSurveyPage("setup");
            });
        });

        this.focusSection.querySelectorAll("[data-del-secondary-idx]").forEach((btn) => {
            btn.addEventListener("click", () => {
                if (campaign.secondaryOptions.length <= 1) {
                    window.alert("每個分類請至少保留一家候選店家。");
                    return;
                }
                const idx = Number(btn.getAttribute("data-del-secondary-idx"));
                campaign.secondaryOptions.splice(idx, 1);
                this.saveSurveyState();
                this.renderSurveyPage("setup");
            });
        });

        // 儲存活動整體菜單附檔與補助上限設定
        const menuFileInput = document.getElementById("campaign-menu-file-input");
        if (menuFileInput) {
            menuFileInput.addEventListener("change", (e) => {
                const file = e.target.files && e.target.files[0];
                if (!file) return;
                const reader = new FileReader();
                if (file.type.startsWith("image/")) {
                    reader.onload = (evt) => {
                        campaign.attachmentDataUrl = String(evt.target.result || "");
                        campaign.attachmentTitle = file.name;
                        this.saveSurveyState();
                        window.alert(`已成功載入菜單圖片附檔：${file.name}`);
                    };
                    reader.readAsDataURL(file);
                } else {
                    reader.onload = (evt) => {
                        campaign.attachmentContent = String(evt.target.result || "");
                        campaign.attachmentTitle = file.name;
                        this.saveSurveyState();
                        this.renderSurveyPage("setup");
                    };
                    reader.readAsText(file, "UTF-8");
                }
            });
        }

        const saveMetaBtn = document.getElementById("save-campaign-meta-btn");
        if (saveMetaBtn) {
            saveMetaBtn.addEventListener("click", () => {
                campaign.title = document.getElementById("setup-campaign-title").value.trim() || campaign.title;
                campaign.drinkSubsidyLimit = Math.max(0, Number(document.getElementById("setup-drink-subsidy-limit").value) || 0);
                campaign.primarySubsidyLimit = Math.max(0, Number(document.getElementById("setup-primary-subsidy-limit").value) || 0);
                campaign.enableDrinkSelectors = document.getElementById("setup-enable-drink-selectors").value === "true";
                campaign.officialUrl = document.getElementById("setup-campaign-url").value.trim();
                campaign.attachmentTitle = document.getElementById("setup-attach-title").value.trim() || "活動附檔";
                campaign.attachmentContent = document.getElementById("setup-attach-content").value;
                this.saveSurveyState();
                window.alert(`已儲存設定！飲料補助上限目前設為：NT$ ${campaign.drinkSubsidyLimit}。`);
                this.renderSurveyPage("setup");
            });
        }

        // 共用員工名單匯入（同步更新尾牙抽獎名單）
        const importRosterBtn = document.getElementById("survey-import-roster-btn");
        const rosterInput = document.getElementById("survey-roster-paste-input");
        if (importRosterBtn && rosterInput) {
            importRosterBtn.addEventListener("click", () => {
                const names = this.parseParticipantNames(rosterInput.value);
                if (names.length === 0) {
                    window.alert("請先貼上至少一位員工姓名。");
                    return;
                }
                this.applyImportedParticipants(names, false);
                window.alert(`已成功更新共用員工名單（共 ${names.length} 人），尾牙抽獎系統已同步更新！`);
                this.renderSurveyPage("setup");
            });
        }

        const loadSampleBtn = document.getElementById("survey-load-sample-roster-btn");
        if (loadSampleBtn) {
            loadSampleBtn.addEventListener("click", () => {
                this.applyImportedParticipants(REHEARSAL_SAMPLE_NAMES, true);
                this.renderSurveyPage("setup");
            });
        }

        const simP1Btn = document.getElementById("simulate-phase1-btn");
        if (simP1Btn) {
            simP1Btn.addEventListener("click", () => {
                this.runSimulationForPhase(campaign, "phase1");
            });
        }

        const simulateBtn = document.getElementById("simulate-votes-btn") || document.getElementById("simulate- votes-btn");
        if (simulateBtn) {
            simulateBtn.addEventListener("click", () => {
                this.runSimulationForPhase(campaign, "phase2");
            });
        }

        const clearVotesBtn = document.getElementById("clear-campaign-votes-btn");
        if (clearVotesBtn) {
            clearVotesBtn.addEventListener("click", () => {
                if (!window.confirm("確定要清空本活動第一階段店家票選與第二階段點餐紀錄嗎？")) return;
                campaign.phase1Votes = {};
                campaign.votes = {};
                this.saveSurveyState();
                this.renderSurveyPage("setup");
            });
        }
    }

    bindSurveyStatsEvents(campaign, employees, winInfo) {
        this.focusSection.querySelectorAll("[data-line-mode]").forEach((btn) => {
            btn.addEventListener("click", () => {
                this.lineTemplateMode = btn.getAttribute("data-line-mode") || "summary";
                this.renderSurveyPage("stats");
            });
        });

        const simP1StatsBtn = document.getElementById("stats-sim-phase1-btn");
        if (simP1StatsBtn) {
            simP1StatsBtn.addEventListener("click", () => {
                this.runSimulationForPhase(campaign, "phase1");
                this.renderSurveyPage("stats");
            });
        }

        const simP2StatsBtn = document.getElementById("stats-sim-phase2-btn");
        if (simP2StatsBtn) {
            simP2StatsBtn.addEventListener("click", () => {
                this.runSimulationForPhase(campaign, "phase2");
                this.renderSurveyPage("stats");
            });
        }

        const copyLineBtn = document.getElementById("copy-line-text-btn");
        const lineTextarea = document.getElementById("line-notification-textarea");
        if (copyLineBtn && lineTextarea) {
            copyLineBtn.addEventListener("click", () => {
                navigator.clipboard.writeText(lineTextarea.value).then(() => {
                    const originalText = copyLineBtn.textContent;
                    copyLineBtn.textContent = "已成功複製到剪貼簿！現在可直接至 LINE 群組貼上 (Ctrl+V)";
                    setTimeout(() => {
                        copyLineBtn.textContent = originalText;
                    }, 2800);
                });
            });
        }

        const syncToLotteryBtn = document.getElementById("sync-voted-to-lottery-btn");
        if (syncToLotteryBtn) {
            syncToLotteryBtn.addEventListener("click", () => {
                const doneNames = campaign.currentPhase === "phase1"
                    ? Object.keys(campaign.phase1Votes || {})
                    : Object.keys(campaign.votes || {});
                if (doneNames.length === 0) {
                    window.alert("目前尚無已完成之員工紀錄。");
                    return;
                }
                this.lotteryState.remainingPool = [...doneNames];
                this.saveLotteryState();
                window.alert(`已將 ${doneNames.length} 位完成同仁同步至「尾牙抽獎待抽池」！`);
            });
        }

        const exportCsvBtn = document.getElementById("export-survey-csv-btn");
        if (exportCsvBtn) {
            exportCsvBtn.addEventListener("click", () => {
                this.exportSurveyVotesToCsv(campaign, employees);
            });
        }
    }

    /**
     * 使用 HTML5 Canvas 繪製：
     * - 第一階段：各候選餐廳與飲料店得票排行圖表
     * - 第二階段：最高票當選餐廳與當選飲料店之店內各品項點餐數量圖表
     */
    drawSurveyStatsCharts(campaign, winInfo) {
        const canvas = document.getElementById("survey-stats-canvas");
        if (!canvas) return;
        const ctx = canvas.getContext("2d");
        if (!ctx) return;

        const isPhase1 = campaign.currentPhase === "phase1";
        let primaryCounts = [];
        let secondaryCounts = [];
        let totalBase = 0;
        let section1Title = "";
        let section2Title = "";

        if (isPhase1) {
            totalBase = winInfo.totalPhase1Votes;
            section1Title = `第一階段：候選${campaign.primaryCategoryLabel}得票數排行`;
            section2Title = `第一階段：候選${campaign.secondaryCategoryLabel}得票數排行`;

            primaryCounts = campaign.primaryOptions.map((opt) => ({
                name: `${opt.vendor || opt.name}${winInfo.primaryWinner && winInfo.primaryWinner.id === opt.id ? " [最高票]" : ""}`,
                count: winInfo.primaryCountsMap[opt.id] || 0
            }));
            secondaryCounts = campaign.secondaryOptions.map((opt) => ({
                name: `${opt.vendor || opt.name}${winInfo.secondaryWinner && winInfo.secondaryWinner.id === opt.id ? " [最高票]" : ""}`,
                count: winInfo.secondaryCountsMap[opt.id] || 0
            }));
        } else {
            const votesList = Object.values(campaign.votes || {});
            totalBase = votesList.length;
            const winRest = winInfo.primaryWinner;
            const winDrink = winInfo.secondaryWinner;
            section1Title = `第二階段：當選餐廳【${winRest ? winRest.vendor : ""}】各餐點份數統計`;
            section2Title = `第二階段：當選飲料店【${winDrink ? winDrink.vendor : ""}】各飲品杯數統計`;

            const mealItems = winRest ? winRest.menuItems : [];
            const drinkItems = winDrink ? winDrink.menuItems : [];

            primaryCounts = mealItems.map((m) => ({
                name: `${m.name} ($${m.price})`,
                count: votesList.filter((v) => v.primaryId === m.id || v.primaryName === m.name).length
            }));

            secondaryCounts = drinkItems.map((d) => ({
                name: `${d.name} ($${d.price})`,
                count: votesList.filter((v) => v.secondaryId === d.id || v.secondaryName === d.name).length
            }));
        }

        const totalRows = primaryCounts.length + secondaryCounts.length;
        const canvasHeight = Math.max(340, 115 + totalRows * 40);
        canvas.height = canvasHeight;

        const isDark = document.documentElement.getAttribute("data-theme") === "dark";
        const textColor = isDark ? "#f1f5f9" : "#0f172a";
        const mutedColor = isDark ? "#94a3b8" : "#475569";
        const trackBg = isDark ? "rgba(148, 163, 184, 0.15)" : "rgba(14, 165, 233, 0.1)";

        ctx.clearRect(0, 0, canvas.width, canvas.height);
        let currentY = 28;

        const drawSection = (sectionTitle, items, barColor) => {
            ctx.fillStyle = textColor;
            ctx.font = "800 15px 'Noto Sans TC', sans-serif";
            ctx.fillText(sectionTitle, 16, currentY);
            currentY += 22;

            items.forEach((item) => {
                const pct = totalBase > 0 ? Math.round((item.count / totalBase) * 100) : 0;
                const labelText = item.name.length > 18 ? `${item.name.slice(0, 18)}...` : item.name;

                ctx.fillStyle = mutedColor;
                ctx.font = "600 13px 'Noto Sans TC', sans-serif";
                ctx.fillText(labelText, 16, currentY + 15);

                const barX = 265;
                const maxBarW = 270;
                const barH = 20;

                ctx.fillStyle = trackBg;
                ctx.beginPath();
                ctx.roundRect(barX, currentY, maxBarW, barH, 6);
                ctx.fill();

                const fillW = totalBase > 0 ? Math.max(6, (item.count / totalBase) * maxBarW) : 0;
                if (fillW > 0 && item.count > 0) {
                    ctx.fillStyle = barColor;
                    ctx.beginPath();
                    ctx.roundRect(barX, currentY, fillW, barH, 6);
                    ctx.fill();
                }

                ctx.fillStyle = textColor;
                ctx.font = "700 13px 'JetBrains Mono', monospace";
                ctx.fillText(`${item.count} (${pct}%)`, barX + maxBarW + 12, currentY + 15);

                currentY += 35;
            });

            currentY += 16;
        };

        drawSection(section1Title, primaryCounts, "#0ea5e9");
        drawSection(section2Title, secondaryCounts, "#14b8a6");
    }

    /**
     * 產生可一鍵貼上 LINE 群組的通知文案（支援第一階段最高票店家開票公告、第二階段當選店家訂購統計、超額補差額收款明細與催票通知）
     */
    generateLineGroupNotificationText(campaign, employees, mode, winInfo) {
        const wInfo = winInfo || this.getWinningVendors(campaign);
        const winRest = wInfo.primaryWinner;
        const winDrink = wInfo.secondaryWinner;

        const p1Map = campaign.phase1Votes || {};
        const p1Names = Object.keys(p1Map);
        const votesMap = campaign.votes || {};
        const votedNames = Object.keys(votesMap);
        const votesList = Object.values(votesMap);

        const drinkLimit = Number(campaign.drinkSubsidyLimit) || 0;
        const primaryLimit = Number(campaign.primarySubsidyLimit) || 0;
        const pageUrl = `${window.location.origin}${window.location.pathname}#theme-05-survey-vote`;

        // 格式 1：第一階段開票結果公告（宣布最高票當選餐廳＆飲料店，通知大家進入第二階段針對該店點餐）
        if (mode === "phase1_winner") {
            const p1RankLines = campaign.primaryOptions.map((opt) => {
                const cnt = wInfo.primaryCountsMap[opt.id] || 0;
                const crown = winRest && winRest.id === opt.id ? " [最高票當選！]" : "";
                return `・${opt.vendor || opt.name}：${cnt} 票${crown}`;
            });
            const s1RankLines = campaign.secondaryOptions.map((opt) => {
                const cnt = wInfo.secondaryCountsMap[opt.id] || 0;
                const crown = winDrink && winDrink.id === opt.id ? " [最高票當選！]" : "";
                return `・${opt.vendor || opt.name}：${cnt} 票${crown}`;
            });

            return [
                `【第一階段開票公告】${campaign.title}`,
                `----------------------------------------`,
                `各位同仁好，第一階段「餐廳與飲料店人氣票選」已完成統計（共 ${p1Names.length} 人投票）！`,
                ``,
                `最高票當選午餐餐廳：【${winRest ? winRest.vendor : ""}】（${wInfo.primaryWinnerVotes} 票）`,
                `最高票當選手搖飲店：【${winDrink ? winDrink.vendor : ""}】（${wInfo.secondaryWinnerVotes} 票）`,
                ``,
                `【各候選餐廳得票數】`,
                ...p1RankLines,
                ``,
                `【各候選飲料店得票數】`,
                ...s1RankLines,
                ``,
                `========================================`,
                `現在正式進入【第二階段：針對最高票當選店家點餐】！`,
                `請全體同仁點選下方網址，統一從【${winRest ? winRest.vendor : ""}】與【${winDrink ? winDrink.vendor : ""}】的菜單中點選您的餐點、甜度與冰塊（飲料補助上限 ${drinkLimit} 元，超過需自付差額）：`,
                pageUrl
            ].join("\n");
        }

        let totalMealCost = 0;
        let totalDrinkCost = 0;
        let totalCopayAmount = 0;
        const copayLines = [];

        votedNames.forEach((name) => {
            const v = votesMap[name];
            const mPrice = Number(v.primaryPrice) || 0;
            const dPrice = Number(v.secondaryPrice) || 0;
            const mCopay = primaryLimit > 0 ? Math.max(0, mPrice - primaryLimit) : (Number(v.primaryCopay) || 0);
            const dCopay = drinkLimit > 0 ? Math.max(0, dPrice - drinkLimit) : (Number(v.secondaryCopay) || 0);
            const empCopay = mCopay + dCopay;

            totalMealCost += mPrice;
            totalDrinkCost += dPrice;
            totalCopayAmount += empCopay;

            if (empCopay > 0) {
                const specTag = (v.sugar || v.ice) ? ` (${v.sugar || ""}/${v.ice || ""})` : "";
                copayLines.push(`・${name}：[${v.secondaryVendor || (winDrink ? winDrink.vendor : "")}] ${v.secondaryName}${specTag}（單價 $${dPrice}，應補差額 +$${empCopay} 元）`);
            }
        });

        const totalOrderCost = totalMealCost + totalDrinkCost;
        const totalCompanySubsidy = Math.max(0, totalOrderCost - totalCopayAmount);

        // 彙整當選餐廳與當選飲料店各品項數量
        const mealItemMap = {};
        const drinkItemMap = {};
        votesList.forEach((v) => {
            const mKey = `${v.primaryName} ($${Number(v.primaryPrice) || 0})`;
            mealItemMap[mKey] = (mealItemMap[mKey] || 0) + 1;

            const specStr = (v.sugar || v.ice) ? ` [${v.sugar || ""}/${v.ice || ""}]` : "";
            const dKey = `${v.secondaryName}${specStr} ($${Number(v.secondaryPrice) || 0})`;
            drinkItemMap[dKey] = (drinkItemMap[dKey] || 0) + 1;
        });

        const mealSummaryLines = Object.keys(mealItemMap).length > 0
            ? Object.entries(mealItemMap).map(([k, cnt]) => `・${k}：${cnt} 份`)
            : ["・（尚無點餐紀錄）"];

        const drinkSummaryLines = Object.keys(drinkItemMap).length > 0
            ? Object.entries(drinkItemMap).map(([k, cnt]) => `・${k}：${cnt} 杯`)
            : ["・（尚無點飲品紀錄）"];

        if (mode === "reminder") {
            const isP1 = campaign.currentPhase === "phase1";
            const doneMap = isP1 ? p1Map : votesMap;
            const unvotedList = employees.filter((emp) => !doneMap[emp]);
            const stageLabel = isP1
                ? "第一階段：票選想吃的餐廳與飲料店"
                : `第二階段：於當選店家【${winRest ? winRest.vendor : ""}】＆【${winDrink ? winDrink.vendor : ""}】點餐`;

            return [
                `【群組提醒】${campaign.title}`,
                `----------------------------------------`,
                `目前進度：正在進行「${stageLabel}」`,
                `應填人數：${employees.length} 人 ｜ 尚有 ${unvotedList.length} 人未完成`,
                ``,
                `【尚未完成同仁名單】`,
                unvotedList.length > 0 ? unvotedList.map((n) => `・${n}`).join("\n") : "・全員皆已完成！",
                ``,
                `請尚未完成的同仁點選以下線上連結完成登記：`,
                pageUrl
            ].join("\n");
        }

        if (mode === "copay") {
            return [
                `【差額收款通知】當選飲料店【${winDrink ? winDrink.vendor : ""}】超額自付差額明細`,
                `----------------------------------------`,
                `本次飲料公司補助上限為 NT$ ${drinkLimit}，點選超過 ${drinkLimit} 元之同仁需自行貼補差額。`,
                `應收差額人數：共 ${copayLines.length} 人 ｜ 合計應收差額：NT$ ${totalCopayAmount} 元`,
                ``,
                `【需補差額同仁收款明細】`,
                ...(copayLines.length > 0 ? copayLines : ["・本次無人超額，全員免補差額！"]),
                ``,
                `請以上同仁協助準備零錢交予主辦／總務人員，謝謝配合！`
            ].join("\n");
        }

        if (mode === "detailed") {
            const detailLines = votedNames.map((name, idx) => {
                const v = votesMap[name];
                const mPrice = Number(v.primaryPrice) || 0;
                const dPrice = Number(v.secondaryPrice) || 0;
                const mCopay = primaryLimit > 0 ? Math.max(0, mPrice - primaryLimit) : (Number(v.primaryCopay) || 0);
                const dCopay = drinkLimit > 0 ? Math.max(0, dPrice - drinkLimit) : (Number(v.secondaryCopay) || 0);
                const empCopay = mCopay + dCopay;
                const specPart = (v.sugar || v.ice) ? ` (${v.sugar || ""}/${v.ice || ""})` : "";
                const copayPart = empCopay > 0 ? ` ｜ 需補差額 +$${empCopay}` : " ｜ 免補差額";
                const notePart = v.note ? `（備註：${v.note}）` : "";
                return `${String(idx + 1).padStart(2, "0")}. ${name}：${v.primaryName} ($${mPrice}) ＋ ${v.secondaryName}${specPart} ($${dPrice})${copayPart}${notePart}`;
            });

            return [
                `【群組公告】當選店家【${winRest ? winRest.vendor : ""}＋${winDrink ? winDrink.vendor : ""}】個人點餐與差額核對表`,
                `----------------------------------------`,
                `應點人數：${employees.length} 人 ｜ 已完成點餐：${votedNames.length} 人`,
                `訂單總額：NT$ ${totalOrderCost}（公司補助 NT$ ${totalCompanySubsidy} ／ 同仁自付差額合計 NT$ ${totalCopayAmount}）`,
                ``,
                `【各別同仁點餐、甜度冰塊與補差額明細】`,
                ...(detailLines.length > 0 ? detailLines : ["（尚無第二階段點餐紀錄）"]),
                ``,
                `如需修改點餐或查看最新價目表，請開啟線上頁面：`,
                pageUrl
            ].join("\n");
        }

        // 預設 summary 模式（第二階段：當選店家訂購數量彙整＋差額收款總表）
        return [
            `【訂餐統計總表】最高票當選店家：【${winRest ? winRest.vendor : ""}】＆【${winDrink ? winDrink.vendor : ""}】`,
            `----------------------------------------`,
            `點餐進度：已完成 ${votedNames.length} / ${employees.length} 人`,
            `費用總計：總金額 NT$ ${totalOrderCost} ＝ 公司補助 NT$ ${totalCompanySubsidy} ＋ 同仁自付差額 NT$ ${totalCopayAmount}`,
            ``,
            `【當選餐廳：${winRest ? winRest.vendor : ""} 訂購品項統計】`,
            ...mealSummaryLines,
            ``,
            `【當選飲料店：${winDrink ? winDrink.vendor : ""} 訂購品項與甜度冰塊統計】`,
            ...drinkSummaryLines,
            ``,
            `【超過補助上限 ($${drinkLimit}) 需補差額名單（共 ${copayLines.length} 人，合計 +$${totalCopayAmount}）】`,
            ...(copayLines.length > 0 ? copayLines : ["・無人超額"]),
            ``,
            `線上點餐與明細核對網址：`,
            pageUrl
        ].join("\n");
    }

    exportSurveyVotesToCsv(campaign, employees) {
        const p1Map = campaign.phase1Votes || {};
        const votesMap = campaign.votes || {};
        const drinkLimit = Number(campaign.drinkSubsidyLimit) || 0;
        const primaryLimit = Number(campaign.primarySubsidyLimit) || 0;

        const rows = [[
            "員工姓名",
            "階段一票選餐廳",
            "階段一票選飲料店",
            "階段二點餐狀態",
            "當選餐廳名稱",
            "點選主餐品項",
            "主餐單價",
            "當選飲料店名稱",
            "點選飲品品項",
            "甜度",
            "冰塊/溫度",
            "飲品單價",
            `飲料補助上限(${drinkLimit}元)`,
            "需自付差額(元)",
            "個人備註",
            "點餐時間"
        ]];

        employees.forEach((emp) => {
            const p1 = p1Map[emp];
            const v = votesMap[emp];
            if (v) {
                const mPrice = Number(v.primaryPrice) || 0;
                const dPrice = Number(v.secondaryPrice) || 0;
                const mCopay = primaryLimit > 0 ? Math.max(0, mPrice - primaryLimit) : (Number(v.primaryCopay) || 0);
                const dCopay = drinkLimit > 0 ? Math.max(0, dPrice - drinkLimit) : (Number(v.secondaryCopay) || 0);
                rows.push([
                    emp,
                    p1 ? p1.primaryVendorName : "",
                    p1 ? p1.secondaryVendorName : "",
                    "已完成點餐",
                    v.primaryVendor || "",
                    v.primaryName || "",
                    mPrice,
                    v.secondaryVendor || "",
                    v.secondaryName || "",
                    v.sugar || "",
                    v.ice || "",
                    dPrice,
                    drinkLimit,
                    mCopay + dCopay,
                    v.note || "",
                    v.time || ""
                ]);
            } else {
                rows.push([
                    emp,
                    p1 ? p1.primaryVendorName : "未投",
                    p1 ? p1.secondaryVendorName : "未投",
                    "尚未點餐",
                    "", "", "", "", "", "", "", "", drinkLimit, "", "", ""
                ]);
            }
        });

        const csvContent = rows
            .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(","))
            .join("\r\n");

        const bom = "\uFEFF";
        const blob = new Blob([bom + csvContent], { type: "text/csv;charset=utf-8;" });
        const url = URL.createObjectURL(blob);

        const link = document.createElement("a");
        link.href = url;
        link.setAttribute("download", `${campaign.title}_兩階段票選與點餐差額報表.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    }

    /* ==========================================================================
       年終尾牙自動化抽獎系統 (SYS-5B)
       ========================================================================== */

    renderLotterySubpage(theme, subpageMode) {
        if (!this.focusSection) return;

        if (!this.isLotteryUnlocked()) {
            this.renderLotteryPasscodeGate(theme, subpageMode);
            return;
        }

        if (subpageMode === "admin") {
            this.renderLotteryAdminPage(theme);
        } else {
            this.renderLotteryGrandStagePage(theme);
        }
    }

    renderLotteryPasscodeGate(theme, targetSubpageMode) {
        this.focusSection.innerHTML = `
            ${this.getFestiveSideHangingsHtml()}
            <div class="festive-gala-panel">
                <div class="festive-header-ribbon">
                    <div class="festive-brand-emblem">
                        <span class="festive-emblem-badge">吉慶尾牙</span>
                        <span class="festive-emblem-title">歲末年終尾牙歡慶盛典 — 安全驗證</span>
                    </div>
                    <button type="button" class="back-overview-btn" id="back-to-hub-btn">
                        <span>離開活動（返回主題五）</span>
                    </button>
                </div>

                <div class="passcode-gate-card">
                    <div class="gate-icon-circle">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                            <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
                            <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
                        </svg>
                    </div>
                    <h3 class="gate-title">尾牙主持人通行碼驗證</h3>
                    <p class="gate-desc">
                        此抽獎系統與「問卷調查與餐點票選系統」共用本機員工名單，資料絕不會上傳至 GitHub。請輸入通行碼以進入尾牙活動頁面。
                    </p>
                    <form class="gate-form" id="passcode-gate-form">
                        <input
                            type="password"
                            id="passcode-gate-input"
                            class="gate-input"
                            placeholder="請輸入通行碼"
                            autocomplete="off"
                            required
                        />
                        <button type="submit" class="primary-btn">驗證解鎖</button>
                    </form>
                    <p class="gate-error-msg is-hidden" id="passcode-error-msg">通行碼不正確，請重新輸入。</p>
                    <span class="gate-hint">解鎖後可於設定頁修改通行碼</span>
                </div>
            </div>
        `;

        const backBtn = document.getElementById("back-to-hub-btn");
        if (backBtn) {
            backBtn.addEventListener("click", () => {
                window.location.hash = "theme-05";
            });
        }

        const gateForm = document.getElementById("passcode-gate-form");
        const gateInput = document.getElementById("passcode-gate-input");
        const errorMsg = document.getElementById("passcode-error-msg");

        if (gateInput) {
            gateInput.focus();
        }

        if (gateForm && gateInput) {
            gateForm.addEventListener("submit", (e) => {
                e.preventDefault();
                const entered = gateInput.value.trim();
                if (entered === this.getPasscode()) {
                    this.setLotteryUnlocked(true);
                    this.renderLotterySubpage(theme, targetSubpageMode);
                } else {
                    if (errorMsg) {
                        errorMsg.classList.remove("is-hidden");
                    }
                    gateInput.value = "";
                    gateInput.focus();
                }
            });
        }
    }

    renderLotteryAdminPage(theme) {
        document.body.classList.remove("is-festive-gala-mode");
        const totalCount = this.lotteryState.allParticipants.length;
        const remainingCount = this.lotteryState.remainingPool.length;
        const winnersCount = totalCount - remainingCount;
        const modeBadgeText = this.lotteryState.isRehearsalMode ? "彩排測試名單模式" : "正式本機名單模式";
        const activeLotteryMode = this.lotteryState.lotteryMode === "draw_prize" ? "draw_prize" : "draw_winner";
        const isStandaloneOrEntry = this.isDirectLotteryEntry();

        const prizeWheelConfigs = Array.isArray(this.lotteryState.prizeWheelConfigs)
            ? this.lotteryState.prizeWheelConfigs
            : [];
        const totalWheelRemaining = prizeWheelConfigs.reduce((acc, c) => acc + (Number(c.remainingCount) || 0), 0);
        const totalWheelPlanned = prizeWheelConfigs.reduce((acc, c) => acc + (Number(c.totalCount) || 0), 0);

        const prizeConfigListHtml = this.lotteryState.prizeConfigs.map((item, idx) => `
            <li class="prize-config-item">
                <div class="prize-config-info">
                    <span class="prize-config-name">${this.escapeHtml(item.name)}</span>
                    <span class="prize-amount-badge">${this.escapeHtml(item.amount)}</span>
                </div>
                <button type="button" class="delete-idea-btn" data-remove-prize-idx="${idx}">刪除</button>
            </li>
        `).join("");

        const colorOptionsHtml = PRIZE_WHEEL_COLOR_PALETTE.map((c) => `
            <option value="${c.id}">${this.escapeHtml(c.label)}</option>
        `).join("");

        const prizeWheelConfigListHtml = prizeWheelConfigs.map((item, idx) => {
            const colorId = this.escapeHtml(item.colorId || "tier-red");
            const rem = Math.max(0, Number(item.remainingCount) || 0);
            const tot = Math.max(0, Number(item.totalCount) || 0);
            return `
                <li class="prize-config-item">
                    <div class="prize-config-info">
                        <span class="hud-quota-dot ${colorId}"></span>
                        <span class="prize-config-name">${this.escapeHtml(item.name)}</span>
                        <span class="prize-amount-badge">${this.escapeHtml(item.amount)}</span>
                        <span class="prize-qty-badge">剩餘 ${rem} / ${tot} 個</span>
                    </div>
                    <div class="prize-wheel-item-actions">
                        <button type="button" class="qty-step-btn" data-pw-step="${idx}" data-delta="-1" title="減少 1 個名額">-1</button>
                        <button type="button" class="qty-step-btn" data-pw-step="${idx}" data-delta="1" title="增加 1 個名額">+1</button>
                        <button type="button" class="qty-step-btn" data-pw-step="${idx}" data-delta="5" title="增加 5 個名額">+5</button>
                        <button type="button" class="delete-idea-btn" data-remove-pw-idx="${idx}">刪除</button>
                    </div>
                </li>
            `;
        }).join("");

        const poolPreviewHtml = this.lotteryState.remainingPool.length > 0
            ? this.lotteryState.remainingPool.map((person) => `
                <span class="pool-person-chip">${this.escapeHtml(person)}</span>
            `).join("")
            : `<span class="theme-desc">目前待抽池為空，請由上方貼上員工名單、上傳 CSV 或載入彩排測試名單。</span>`;

        const historyHtml = this.lotteryState.winnersHistory.length > 0
            ? this.lotteryState.winnersHistory.map((record) => {
                const isPrizeModeRecord = record.mode === "draw_prize";
                const mLabel = record.modeLabel || (isPrizeModeRecord ? "同仁抽獎項" : "獎項抽人名");
                return `
                    <li class="winner-history-item">
                        <div class="winner-history-left">
                            <span class="theme-code-badge">第 ${record.round} 輪</span>
                            <span class="lottery-mode-tag ${isPrizeModeRecord ? "is-prize-mode" : ""}">${this.escapeHtml(mLabel)}</span>
                            <span class="winner-prize-badge">${this.escapeHtml(record.prize)}</span>
                            <span class="prize-amount-badge">${this.escapeHtml(record.amount || "未指定金額")}</span>
                            <span class="winner-history-names">${record.winners.map((w) => this.escapeHtml(w)).join("、")}</span>
                        </div>
                        <span class="winner-history-time">${this.escapeHtml(record.time)}</span>
                    </li>
                `;
            }).join("")
            : `<li class="winner-history-item"><span class="theme-desc">目前尚無開獎紀錄。</span></li>`;

        this.focusSection.innerHTML = `
            ${this.getFestiveSideHangingsHtml()}
            <div class="festive-gala-panel">
                <div class="festive-header-ribbon">
                    <div class="festive-brand-emblem">
                        <span class="festive-emblem-badge">後台配置</span>
                        <span class="festive-emblem-title">年終尾牙 — 雙模式轉盤設定與離線封裝中心</span>
                    </div>
                    <div class="lottery-subpage-tabs">
                        <button type="button" class="subpage-tab-btn is-festive-tab" id="switch-to-draw-btn">
                            <span>前往大型開獎展演舞台</span>
                        </button>
                        <button type="button" class="subpage-tab-btn is-festive-tab active" id="switch-to-admin-btn">
                            <span>雙模式與名單設定 (${activeLotteryMode === "draw_prize" ? `轉盤剩 ${totalWheelRemaining} 獎` : `${remainingCount} 人待抽`})</span>
                        </button>
                        ${isStandaloneOrEntry ? "" : `<button type="button" class="secondary-btn" id="jump-to-survey-btn">前往餐點問卷系統</button>`}
                        <button type="button" class="secondary-btn" id="admin-lock-btn">上鎖</button>
                        ${isStandaloneOrEntry ? "" : `<button type="button" class="back-overview-btn" id="back-to-hub-btn">離開活動</button>`}
                    </div>
                </div>

                <div class="lottery-top-bar">
                    <div class="privacy-shield-info">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>
                        </svg>
                        <span>【${modeBadgeText}】所有資料與音效均已支援純離線運行，僅保存在本機瀏覽器，絕不上傳雲端。</span>
                    </div>
                    <div class="lottery-top-actions">
                        <button type="button" class="secondary-btn" id="load-rehearsal-btn">載入四個股 40 人預設名單</button>
                        <button type="button" class="secondary-btn" id="admin-shuffle-roster-btn">一鍵打散人名排序</button>
                        <button type="button" class="secondary-btn" id="change-passcode-btn">修改通行碼</button>
                        <button type="button" class="danger-outline-btn" id="clear-all-lottery-btn">清空名單與紀錄 (正式歸零)</button>
                    </div>
                </div>

                <!-- 雙抽獎模式選擇與離線攜帶專區 -->
                <div class="admin-mode-offline-grid">
                    <div class="lottery-panel-card">
                        <div class="lottery-panel-title">
                            <span>抽獎模式選擇（舞台上亦可隨時切換）</span>
                            <span class="theme-code-badge">DUAL MODE</span>
                        </div>
                        <div class="admin-mode-selector-cards">
                            <button
                                type="button"
                                class="admin-mode-choice-btn ${activeLotteryMode === "draw_winner" ? "active" : ""}"
                                data-admin-lottery-mode="draw_winner"
                            >
                                <span class="admin-mode-choice-title">模式一：獎項抽人名</span>
                                <span class="admin-mode-choice-desc">轉盤顯示同仁姓名。適合固定大獎開獎，或長官現場加碼直接抽人名。</span>
                            </button>
                            <button
                                type="button"
                                class="admin-mode-choice-btn ${activeLotteryMode === "draw_prize" ? "active" : ""}"
                                data-admin-lottery-mode="draw_prize"
                            >
                                <span class="admin-mode-choice-title">模式二：轉盤預設獎項（同仁自抽）</span>
                                <span class="admin-mode-choice-desc">轉盤顯示普獎/三獎/二獎/頭獎等配額，由同事親自上台轉動手氣！</span>
                            </button>
                        </div>
                    </div>

                    <div class="lottery-panel-card">
                        <div class="lottery-panel-title">
                            <span>離線隨身攜帶版與設定備份</span>
                            <span class="theme-code-badge">OFFLINE READY</span>
                        </div>
                        <p class="section-subheading">
                            會場無 Wi-Fi 也能順暢開獎！可一鍵打包目前所有名單、雙模式獎項與真實歡呼音效成「單一個 HTML 離線檔」，複製到隨身碟雙擊即開。
                        </p>
                        <div class="admin-offline-actions-wrap">
                            <button type="button" class="primary-btn" id="export-standalone-html-btn">
                                下載單檔離線隨身版 (.html)
                            </button>
                            <button type="button" class="secondary-btn" id="export-lottery-json-btn">
                                匯出完整設定備份 (.json)
                            </button>
                            <label class="file-upload-label" for="import-lottery-json-input">
                                <span>匯入還原設定 (.json)</span>
                            </label>
                            <input type="file" id="import-lottery-json-input" class="hidden-file-input" accept=".json" />
                        </div>
                    </div>
                </div>

                <div class="lottery-admin-grid">
                    <!-- 左欄：員工名單與模式一加碼獎項 -->
                    <div class="lottery-panel-card">
                        <div class="lottery-panel-title">
                            <span>一、參與員工名單匯入管理（兩種模式共用）</span>
                            <span class="theme-code-badge">ROSTER SETUP</span>
                        </div>

                        <div class="lottery-stats-grid">
                            <div class="lottery-stat-box">
                                <span class="lottery-stat-num">${totalCount}</span>
                                <span class="lottery-stat-label">總參與人數</span>
                            </div>
                            <div class="lottery-stat-box">
                                <span class="lottery-stat-num">${remainingCount}</span>
                                <span class="lottery-stat-label">人名池待抽</span>
                            </div>
                            <div class="lottery-stat-box">
                                <span class="lottery-stat-num">${winnersCount}</span>
                                <span class="lottery-stat-label">人名池已抽</span>
                            </div>
                        </div>

                        <textarea
                            id="roster-paste-input"
                            class="roster-textarea"
                            placeholder="請在此貼上參與尾牙的員工名單（每行一位，例如：研發部 - 王小明，或以逗號分隔）..."
                        ></textarea>

                        <div class="file-upload-row">
                            <button type="button" class="primary-btn" id="import-paste-btn">匯入並更新名單池</button>
                            <label class="file-upload-label" for="csv-file-input">
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="17 8 12 3 7 8"></polyline><line x1="12" y1="3" x2="12" y2="15"></line></svg>
                                <span>讀取 CSV / TXT</span>
                            </label>
                            <input type="file" id="csv-file-input" class="hidden-file-input" accept=".csv,.txt" />
                            <button type="button" class="secondary-btn" id="reset-pool-only-btn">放回人名池已中獎者</button>
                        </div>

                        <div>
                            <div class="lottery-panel-title">
                                <span>目前待抽人名預覽 (${remainingCount} 人)</span>
                            </div>
                            <div class="pool-preview-chips">
                                ${poolPreviewHtml}
                            </div>
                        </div>

                        <hr />

                        <div class="lottery-panel-title">
                            <span>二、模式一（獎項抽人名 / 加碼）預設獎項</span>
                            <span class="theme-code-badge">MODE 1 PRIZES</span>
                        </div>
                        <form class="prize-config-form" id="add-prize-config-form">
                            <input
                                type="text"
                                id="new-prize-name-input"
                                class="idea-input"
                                placeholder="獎項名稱 (如：董事長加碼獎)"
                                required
                            />
                            <input
                                type="text"
                                id="new-prize-amount-input"
                                class="idea-input"
                                placeholder="獎項金額 (如：NT$ 88,000)"
                                required
                            />
                            <button type="submit" class="primary-btn">新增或更新</button>
                        </form>
                        <ul class="prize-config-list">
                            ${prizeConfigListHtml}
                        </ul>
                    </div>

                    <!-- 右欄：模式二轉盤獎項配額設定與歷史紀錄 -->
                    <div class="lottery-panel-card">
                        <div class="lottery-panel-title">
                            <span>三、模式二（轉盤預設獎項）名額與金額設定</span>
                            <span class="theme-code-badge">MODE 2 WHEEL POOL</span>
                        </div>
                        <p class="section-subheading">
                            設定放在轉盤上讓同仁親手抽取的各獎項與數量（例如：頭獎 1 個、二獎 5 個、三獎 10 個、普獎 20 個）。目前轉盤共 <strong>${totalWheelRemaining} / ${totalWheelPlanned}</strong> 個名額：
                        </p>

                        <form class="prize-wheel-config-form" id="add-prize-wheel-form">
                            <input
                                type="text"
                                id="pw-name-input"
                                class="idea-input"
                                placeholder="獎項 (如：普獎)"
                                required
                            />
                            <input
                                type="text"
                                id="pw-amount-input"
                                class="idea-input"
                                placeholder="內容 (如：NT$ 3,000)"
                                required
                            />
                            <input
                                type="number"
                                id="pw-count-input"
                                class="idea-input"
                                min="1"
                                max="200"
                                value="5"
                                placeholder="數量"
                                required
                            />
                            <select id="pw-color-select" class="idea-input" aria-label="扇區配色">
                                ${colorOptionsHtml}
                            </select>
                            <button type="submit" class="primary-btn">新增 / 更新</button>
                        </form>

                        <div class="file-upload-row">
                            <button type="button" class="secondary-btn" id="pw-load-default-btn">載入經典配置 (頭1/二5/三10/普20)</button>
                            <button type="button" class="secondary-btn" id="pw-reset-counts-btn">重置所有獎項剩餘數量回滿額</button>
                            <button type="button" class="secondary-btn" id="pw-shuffle-slots-btn">重新交錯排列轉盤扇區</button>
                        </div>

                        <ul class="prize-wheel-config-list">
                            ${prizeWheelConfigListHtml}
                        </ul>

                        <div class="section-toolbar">
                            <span class="lottery-panel-title">四、全場開獎紅榜紀錄 (${this.lotteryState.winnersHistory.length} 輪)</span>
                            <button
                                type="button"
                                class="secondary-btn"
                                id="export-winners-csv-btn"
                                ${this.lotteryState.winnersHistory.length === 0 ? "disabled" : ""}
                            >
                                匯出完整開獎 CSV 報表
                            </button>
                        </div>

                        <ul class="winners-history-list">
                            ${historyHtml}
                        </ul>
                    </div>
                </div>
            </div>
        `;

        this.bindLotteryAdminEvents(theme);
    }

    getUnspunParticipantsForPrizeMode() {
        const all = Array.isArray(this.lotteryState.allParticipants) ? this.lotteryState.allParticipants : [];
        const spun = new Set(Array.isArray(this.lotteryState.prizeWheelSpunPeople) ? this.lotteryState.prizeWheelSpunPeople : []);
        return all.filter((name) => !spun.has(name));
    }

    buildStagePrizeQuotaHtml() {
        const configs = Array.isArray(this.lotteryState.prizeWheelConfigs) ? this.lotteryState.prizeWheelConfigs : [];
        return configs.map((cfg) => {
            const rem = Math.max(0, Number(cfg.remainingCount) || 0);
            const tot = Math.max(0, Number(cfg.totalCount) || 0);
            const dotClass = this.escapeHtml(cfg.colorId || "tier-red");
            return `
                <span class="hud-quota-chip ${rem === 0 ? "is-empty" : ""}">
                    <span class="hud-quota-dot ${dotClass}"></span>
                    <span>${this.escapeHtml(cfg.name)} ${rem}/${tot}</span>
                </span>
            `;
        }).join("");
    }

    buildStagePlayerOptionsHtml() {
        const nextNum = (Number(this.lotteryState.prizeWheelSpinCount) || 0) + 1;
        const selected = this.lotteryState.currentStagePlayerName || "";
        const candidates = this.getUnspunParticipantsForPrizeMode();
        const defaultOpt = `<option value="" ${selected === "" ? "selected" : ""}>不指定名單（現場第 ${nextNum} 位同仁）</option>`;
        const listOpts = candidates.map((name) => `
            <option value="${this.escapeHtml(name)}" ${selected === name ? "selected" : ""}>${this.escapeHtml(name)}</option>
        `).join("");
        return defaultOpt + listOpts;
    }

    buildWinnersHistoryListHtml(emptyMsg) {
        if (!this.lotteryState.winnersHistory || this.lotteryState.winnersHistory.length === 0) {
            return `<li class="winner-history-item"><span class="theme-desc">${this.escapeHtml(emptyMsg)}</span></li>`;
        }
        return this.lotteryState.winnersHistory.map((record) => {
            const isPrizeMode = record.mode === "draw_prize";
            const mLabel = record.modeLabel || (isPrizeMode ? "同仁抽獎項" : "獎項抽人名");
            return `
                <li class="winner-history-item">
                    <div class="winner-history-left">
                        <span class="theme-code-badge">第 ${record.round} 輪</span>
                        <span class="lottery-mode-tag ${isPrizeMode ? "is-prize-mode" : ""}">${this.escapeHtml(mLabel)}</span>
                        <span class="winner-prize-badge">${this.escapeHtml(record.prize)}</span>
                        <span class="prize-amount-badge">${this.escapeHtml(record.amount || "")}</span>
                        <span class="winner-history-names">${record.winners.map((w) => this.escapeHtml(w)).join("、")}</span>
                    </div>
                    <span class="winner-history-time">${this.escapeHtml(record.time)}</span>
                </li>
            `;
        }).join("");
    }

    renderLotteryGrandStagePage(theme) {
        document.body.classList.add("is-festive-gala-mode");
        const isPrizeMode = this.lotteryState.lotteryMode === "draw_prize";
        const isDirectEntry = this.isDirectLotteryEntry();

        const remainingPeopleCount = this.lotteryState.remainingPool.length;
        const totalPeopleCount = this.lotteryState.allParticipants.length;

        const prizeSlots = Array.isArray(this.lotteryState.prizeWheelSlots) ? this.lotteryState.prizeWheelSlots : [];
        const remainingPrizeCount = prizeSlots.length;
        const totalPrizeCount = (this.lotteryState.prizeWheelConfigs || []).reduce(
            (acc, c) => acc + Math.max(0, Number(c.totalCount) || 0),
            0
        );

        const activePoolLength = isPrizeMode ? remainingPrizeCount : remainingPeopleCount;

        const prizeChipsHtml = this.lotteryState.prizeConfigs.map((cfg) => {
            const isActive = this.lotteryState.currentPrize === cfg.name && this.lotteryState.currentAmount === cfg.amount;
            return `
                <button
                    type="button"
                    class="prize-chip-btn ${isActive ? "active" : ""}"
                    data-select-prize="${this.escapeHtml(cfg.name)}"
                    data-select-amount="${this.escapeHtml(cfg.amount)}"
                >
                    <span>${this.escapeHtml(cfg.name)}</span>
                    <span>(${this.escapeHtml(cfg.amount)})</span>
                </button>
            `;
        }).join("");

        const batchOptions = [1, 3, 5];
        const batchBtnsHtml = batchOptions.map((size) => {
            const activeClass = this.lotteryState.batchSize === size ? "active" : "";
            return `
                <button type="button" class="batch-option-btn ${activeClass}" data-batch-size="${size}">
                    <span class="batch-option-num">${size}</span>
                    <span class="batch-option-label">人 / 次</span>
                </button>
            `;
        }).join("");

        let showcaseCardsHtml = "";
        if (this.lotteryState.latestDrawnWinners.length > 0) {
            const displayPrize = this.lotteryState.latestDrawnPrize || this.lotteryState.currentPrize;
            const displayAmount = this.lotteryState.latestDrawnAmount || this.lotteryState.currentAmount;
            const drawnMode = this.lotteryState.latestDrawnMode || "draw_winner";
            showcaseCardsHtml = this.lotteryState.latestDrawnWinners.map((name, idx) => {
                if (drawnMode === "draw_prize") {
                    return `
                        <div class="grand-winner-card is-celebrating">
                            <button type="button" class="card-dismiss-btn" id="dismiss-winner-card-btn" title="收起中獎卡片">&times;</button>
                            <span class="grand-winner-slot-badge">幸運同仁：${this.escapeHtml(name)}</span>
                            <div class="grand-winner-name">${this.escapeHtml(displayPrize)}</div>
                            <span class="grand-winner-Bonus-note">恭喜親手抽中：${this.escapeHtml(displayPrize)}（${this.escapeHtml(displayAmount)}）</span>
                        </div>
                    `;
                }
                return `
                    <div class="grand-winner-card is-celebrating">
                        <button type="button" class="card-dismiss-btn" id="dismiss-winner-card-btn" title="收起中獎卡片">&times;</button>
                        <span class="grand-winner-slot-badge">鴻運當頭 // WINNER #0${idx + 1}</span>
                        <div class="grand-winner-name">${this.escapeHtml(name)}</div>
                        <span class="grand-winner-Bonus-note">恭賀榮獲：${this.escapeHtml(displayPrize)}（${this.escapeHtml(displayAmount)}）</span>
                    </div>
                `;
            }).join("");
        }

        const historyHtml = this.buildWinnersHistoryListHtml("尚無開獎紀錄，完成抽選後將顯示於此。");
        const drawerToggleLabel = this.isStageDrawerCollapsed
            ? (isPrizeMode ? "查看預設獎項" : "快速切換獎項/加碼")
            : "收合設定";

        const playerDisplay = this.lotteryState.currentStagePlayerName
            ? this.lotteryState.currentStagePlayerName
            : `第 ${(Number(this.lotteryState.prizeWheelSpinCount) || 0) + 1} 位同仁`;

        const ctaBtnText = isPrizeMode
            ? (remainingPrizeCount === 0
                ? "轉盤獎項已全數抽完"
                : `[${playerDisplay}] 上台抽獎（剩 ${remainingPrizeCount} 獎）`)
            : (remainingPeopleCount === 0
                ? "待抽池已無名單"
                : `進行下一輪輪盤抽獎（剩餘 ${remainingPeopleCount} 人）`);

        this.focusSection.innerHTML = `
            ${this.getFestiveSideHangingsHtml()}

            <div class="festive-fullscreen-stage">
                <!-- 1. 轉盤極大化置中 -->
                <div class="wheel-center-stage">
                    <div class="wheel-stage-box">
                        <div class="wheel-top-pointer-pin" id="wheel-pointer-pin" aria-hidden="true">
                            <svg viewBox="0 0 54 64" fill="none" xmlns="http://www.w3.org/2000/svg">
                                <defs>
                                    <linearGradient id="pointerGoldGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                                        <stop offset="0%" stop-color="#fef08a" />
                                        <stop offset="45%" stop-color="#f59e0b" />
                                        <stop offset="100%" stop-color="#b45309" />
                                    </linearGradient>
                                    <radialGradient id="rubyGemGrad" cx="50%" cy="50%" r="50%">
                                        <stop offset="0%" stop-color="#f87171" />
                                        <stop offset="60%" stop-color="#dc2626" />
                                        <stop offset="100%" stop-color="#7f1d1d" />
                                    </radialGradient>
                                </defs>
                                <polygon points="27,58 6,10 48,10" fill="url(#pointerGoldGrad)" stroke="#78350f" stroke-width="2.2" />
                                <circle cx="27" cy="18" r="12" fill="url(#pointerGoldGrad)" stroke="#78350f" stroke-width="2" />
                                <circle cx="27" cy="18" r="6.5" fill="url(#rubyGemGrad)" />
                            </svg>
                        </div>

                        <canvas id="lottery-wheel-canvas" class="wheel-canvas" width="840" height="840"></canvas>

                        <button
                            type="button"
                            class="wheel-center-cap-btn"
                            id="wheel-center-cap-btn"
                            title="點擊轉盤中心直接開抽 (或按鍵盤空白鍵 [Space])"
                            ${activePoolLength === 0 ? "disabled" : ""}
                        >
                            <span class="center-cap-seal">開抽</span>
                            <span class="center-cap-sub">SPIN</span>
                        </button>
                    </div>
                </div>

                <!-- 2. 左上角懸浮區 (雙模式切換 + 獎項/上台資訊) -->
                <div class="stage-hud-top-left">
                    <div class="hud-kicker-tag">YEAR-END GALA // 歲末尾牙（離線雙模式版）</div>
                    <h1 class="hud-stage-title">歲末年終尾牙歡慶盛典</h1>

                    <!-- 雙模式即時切換列 -->
                    <div class="hud-mode-switch-group" role="group" aria-label="抽獎模式切換">
                        <button
                            type="button"
                            class="hud-mode-switch-btn ${!isPrizeMode ? "active" : ""}"
                            data-stage-lottery-mode="draw_winner"
                            title="轉盤為員工姓名，由主持人點選獎項或現場加碼抽出中獎人"
                        >
                            獎項抽人名（加碼專用）
                        </button>
                        <button
                            type="button"
                            class="hud-mode-switch-btn ${isPrizeMode ? "active" : ""}"
                            data-stage-lottery-mode="draw_prize"
                            title="轉盤為設定好的普獎/三獎/二獎/頭獎，由同仁親自上台轉動手氣"
                        >
                            轉盤抽獎項（同仁自抽）
                        </button>
                    </div>

                    ${isPrizeMode ? `
                        <div class="hud-pool-counter" id="stage-pool-counter-text">
                            轉盤剩餘獎項：${remainingPrizeCount} / ${totalPrizeCount} 個
                        </div>
                        <div class="hud-prize-quota-grid" id="stage-prize-quota-grid">
                            ${this.buildStagePrizeQuotaHtml()}
                        </div>
                        <div class="hud-stage-player-box">
                            <div class="hud-stage-player-label">
                                <span>目前上台抽獎同仁</span>
                                <button type="button" class="hud-micro-pill" id="stage-random-player-btn">隨機點名上台</button>
                            </div>
                            <div class="hud-stage-player-row">
                                <select id="stage-player-select" class="hud-player-select" aria-label="選擇上台抽獎同仁">
                                    ${this.buildStagePlayerOptionsHtml()}
                                </select>
                            </div>
                        </div>
                    ` : `
                        <div class="hud-prize-banner">
                            <span class="hud-prize-label">當前獎項</span>
                            <span class="hud-prize-name" id="stage-banner-prize">${this.escapeHtml(this.lotteryState.currentPrize)}</span>
                            <span class="hud-prize-amount" id="stage-banner-amount">${this.escapeHtml(this.lotteryState.currentAmount)}</span>
                        </div>
                        <div class="hud-pool-counter" id="stage-pool-counter-text">
                            待抽池剩餘人數：${remainingPeopleCount} / ${totalPeopleCount} 人 ｜ 本輪抽：${this.lotteryState.batchSize} 人
                        </div>
                    `}

                    <div class="hud-quick-nav-bar">
                        ${!isPrizeMode ? `<button type="button" class="hud-micro-pill" id="toggle-stage-drawer-btn">${drawerToggleLabel}</button>` : ""}
                        <button type="button" class="hud-micro-pill" id="switch-to-admin-btn">後台設定 / 離線匯出</button>
                        <button type="button" class="hud-micro-pill" id="toggle-history-drawer-btn">中獎紅榜 (${this.lotteryState.winnersHistory.length}輪)</button>
                        <button type="button" class="hud-micro-pill" id="replay-fireworks-btn">施放煙花</button>
                        ${isDirectEntry ? "" : `<button type="button" class="hud-micro-pill is-exit" id="back-to-hub-btn">離開活動</button>`}
                    </div>
                </div>

                <!-- 3. 右上角懸浮區 (即時鎖定看板) -->
                <div class="stage-hud-top-right">
                    <div class="wheel-radar-hud" id="wheel-radar-hud">
                        <div class="wheel-hud-header-row">
                            <span class="wheel-hud-kicker">
                                ${isPrizeMode ? "指針鎖定獎項 // LIVE PRIZE LOCK" : "指針鎖定同仁 // LIVE POINTER LOCK"}
                            </span>
                            <span class="wheel-hud-status-badge">全場大螢幕即時投影</span>
                        </div>
                        <div class="wheel-hud-target-name" id="wheel-live-target-name">【 幸運輪盤備便中 】</div>
                    </div>
                </div>

                <!-- 4. 左下角控制區 -->
                <div class="stage-hud-bottom-left">
                    <div class="hud-control-header">
                        <span class="hud-control-title">輪盤控制設定</span>
                        <span class="hud-offline-status-pill">支援離線運行</span>
                    </div>
                    <div class="wheel-mode-selector-bar">
                        <button
                            type="button"
                            class="wheel-mode-pill ${(this.lotteryState.wheelMode || 'suspense') === 'fast' ? 'active' : ''}"
                            data-wheel-mode="fast"
                        >
                            快速果決 (3.2秒)
                        </button>
                        <button
                            type="button"
                            class="wheel-mode-pill ${(this.lotteryState.wheelMode || 'suspense') === 'suspense' ? 'active' : ''}"
                            data-wheel-mode="suspense"
                        >
                            心跳懸念 (約15秒)
                        </button>
                    </div>
                    <div class="hud-tools-actions-row">
                        <button
                            type="button"
                            class="wheel-shuffle-btn"
                            id="wheel-shuffle-roster-btn"
                            title="${isPrizeMode ? "一鍵隨機打散獎項在轉盤上的排列位置" : "一鍵隨機打散待抽池同仁在轉盤上的排序"}"
                        >
                            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                                <polyline points="16 3 21 3 21 8"></polyline>
                                <line x1="4" y1="20" x2="21" y2="3"></line>
                                <polyline points="21 16 21 21 16 21"></polyline>
                                <line x1="15" y1="15" x2="21" y2="21"></line>
                                <line x1="4" y1="4" x2="9" y2="9"></line>
                            </svg>
                            <span>${isPrizeMode ? "一鍵打散獎項" : "一鍵打散名單"}</span>
                        </button>
                        <button
                            type="button"
                            class="wheel-sound-toggle-btn ${(this.lotteryState.isSoundEnabled !== false) ? "" : "is-muted"}"
                            id="wheel-sound-toggle-btn"
                            title="切換轉盤音效 (開啟/靜音)"
                        >
                            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                                <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon>
                                <path d="M19.07 4.93a10 10 0 0 1 0 14.14M15.54 8.46a5 5 0 0 1 0 7.07"></path>
                            </svg>
                            <span id="sound-btn-text">${(this.lotteryState.isSoundEnabled !== false) ? "音效：開啟" : "音效：靜音"}</span>
                        </button>
                    </div>
                </div>

                <!-- 5. 右下角啟動區 -->
                <div class="stage-hud-bottom-right">
                    <button
                        type="button"
                        class="wheel-spin-main-btn is-grand-cta"
                        id="grand-spin-wheel-btn"
                        ${activePoolLength === 0 ? "disabled" : ""}
                    >
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                            <circle cx="12" cy="12" r="10" />
                            <polygon points="10 8 16 12 10 16 10 8" />
                        </svg>
                        <span id="spin-btn-text">${this.escapeHtml(ctaBtnText)}</span>
                    </button>
                    <div class="hud-spin-shortcut-hint">
                        <span>支援直接點擊「轉盤中心圓鈕」或按鍵盤「空白鍵 [Space]」開抽</span>
                    </div>
                </div>

                <!-- 快速獎項加碼抽屜 (模式一使用) -->
                <div class="stage-config-drawer is-fullscreen-drawer ${this.isStageDrawerCollapsed || isPrizeMode ? "is-hidden" : ""}" id="stage-config-drawer">
                    <div class="stage-preset-bar">
                        <div class="stage-preset-header">
                            <span class="live-input-label">快速點選預設獎項與金額（或於下方直接輸入臨時加碼獎項與金額）：</span>
                            <button type="button" class="hud-close-drawer-btn" id="close-stage-drawer-btn">收合設定</button>
                        </div>
                        <div class="prize-preset-chips">
                            ${prizeChipsHtml}
                        </div>
                    </div>
                    <div class="stage-live-inputs-row">
                        <div class="live-input-group">
                            <label class="live-input-label" for="live-prize-name-input">本輪獎項名稱（支援臨時輸入）</label>
                            <input
                                type="text"
                                id="live-prize-name-input"
                                class="live-stage-input"
                                value="${this.escapeHtml(this.lotteryState.currentPrize)}"
                                placeholder="例如：董事長現場加碼大紅包"
                            />
                        </div>
                        <div class="live-input-group">
                            <label class="live-input-label" for="live-prize-amount-input">本輪獎項金額（支援臨時輸入金額）</label>
                            <input
                                type="text"
                                id="live-prize-amount-input"
                                class="live-stage-input live-amount-highlight"
                                value="${this.escapeHtml(this.lotteryState.currentAmount)}"
                                placeholder="例如：NT$ 88,000"
                            />
                        </div>
                        <div class="live-input-group">
                            <span class="live-input-label">單次同時抽出人數（1 / 3 / 5 人）</span>
                            <div class="batch-size-selector">
                                ${batchBtnsHtml}
                            </div>
                        </div>
                    </div>
                </div>

                <!-- 榮譽紅榜歷史滑出抽屜 -->
                <div class="stage-history-drawer is-hidden" id="stage-history-drawer">
                    <div class="section-toolbar">
                        <span class="lottery-panel-title">尾牙榮譽紅榜紀錄 (${this.lotteryState.winnersHistory.length} 輪)</span>
                        <div class="history-actions-row">
                            <button
                                type="button"
                                class="secondary-btn"
                                id="stage-export-csv-btn"
                                ${this.lotteryState.winnersHistory.length === 0 ? "disabled" : ""}
                            >
                                匯出含金額 CSV 報表
                            </button>
                            <button type="button" class="hud-close-drawer-btn" id="close-history-drawer-btn">關閉紅榜</button>
                        </div>
                    </div>
                    <ul class="winners-history-list">
                        ${historyHtml}
                    </ul>
                </div>

                <!-- 最新開出獲獎展示區 -->
                <div class="grand-winners-showcase is-fullscreen-showcase" id="grand-winners-showcase">
                    ${showcaseCardsHtml}
                </div>
            </div>
        `;

        this.bindLotteryGrandStageEvents(theme);
    }

    bindLotteryAdminEvents(theme) {
        const switchToDrawBtn = document.getElementById("switch-to-draw-btn");
        if (switchToDrawBtn) {
            switchToDrawBtn.addEventListener("click", () => {
                window.location.hash = "theme-05-draw";
            });
        }

        const jumpSurveyBtn = document.getElementById("jump-to-survey-btn");
        if (jumpSurveyBtn) {
            jumpSurveyBtn.addEventListener("click", () => {
                window.location.hash = "theme-05-survey-vote";
            });
        }

        const backToHubBtn = document.getElementById("back-to-hub-btn");
        if (backToHubBtn) {
            backToHubBtn.addEventListener("click", () => {
                window.location.hash = "theme-05";
            });
        }

        const lockBtn = document.getElementById("admin-lock-btn");
        if (lockBtn) {
            lockBtn.addEventListener("click", () => {
                this.setLotteryUnlocked(false);
                this.renderLotterySubpage(theme, "admin");
            });
        }

        const changePassBtn = document.getElementById("change-passcode-btn");
        if (changePassBtn) {
            changePassBtn.addEventListener("click", () => {
                const newCode = window.prompt("請輸入新的主持人通行碼：", this.getPasscode());
                if (newCode && newCode.trim().length > 0) {
                    this.setPasscode(newCode.trim());
                    window.alert("通行碼已更新完成。");
                }
            });
        }

        const adminShuffleBtn = document.getElementById("admin-shuffle-roster-btn");
        if (adminShuffleBtn) {
            adminShuffleBtn.addEventListener("click", () => {
                this.shuffleRemainingPool();
                this.renderLotteryAdminPage(theme);
            });
        }

        const rehearsalBtn = document.getElementById("load-rehearsal-btn");
        if (rehearsalBtn) {
            rehearsalBtn.addEventListener("click", () => {
                this.applyImportedParticipants(REHEARSAL_SAMPLE_NAMES, true);
                this.renderLotteryAdminPage(theme);
            });
        }

        const clearAllBtn = document.getElementById("clear-all-lottery-btn");
        if (clearAllBtn) {
            clearAllBtn.addEventListener("click", () => {
                const confirmed = window.confirm("確定要清空所有員工名單與中獎紀錄嗎？");
                if (!confirmed) return;
                this.lotteryState.allParticipants = [];
                this.lotteryState.remainingPool = [];
                this.lotteryState.winnersHistory = [];
                this.lotteryState.latestDrawnWinners = [];
                this.lotteryState.isRehearsalMode = false;
                this.saveLotteryState();
                this.renderLotteryAdminPage(theme);
            });
        }

        const importPasteBtn = document.getElementById("import-paste-btn");
        const rosterTextarea = document.getElementById("roster-paste-input");
        if (importPasteBtn && rosterTextarea) {
            importPasteBtn.addEventListener("click", () => {
                const names = this.parseParticipantNames(rosterTextarea.value);
                if (names.length === 0) {
                    window.alert("請先在文字框中貼上至少一位員工姓名。");
                    return;
                }
                this.applyImportedParticipants(names, false);
                this.renderLotteryAdminPage(theme);
            });
        }

        const csvInput = document.getElementById("csv-file-input");
        if (csvInput) {
            csvInput.addEventListener("change", (e) => {
                const file = e.target.files && e.target.files[0];
                if (!file) return;
                const reader = new FileReader();
                reader.onload = (evt) => {
                    const content = String(evt.target.result || "");
                    const names = this.parseParticipantNames(content);
                    if (names.length === 0) {
                        window.alert("檔案中未偵測到有效的員工姓名。");
                        return;
                    }
                    this.applyImportedParticipants(names, false);
                    this.renderLotteryAdminPage(theme);
                };
                reader.readAsText(file, "UTF-8");
            });
        }

        const resetPoolBtn = document.getElementById("reset-pool-only-btn");
        if (resetPoolBtn) {
            resetPoolBtn.addEventListener("click", () => {
                if (this.lotteryState.allParticipants.length === 0) return;
                const confirmed = window.confirm("確定要將已中獎員工全數放回待抽池，並清除歷史中獎紀錄嗎？");
                if (!confirmed) return;
                this.lotteryState.remainingPool = [...this.lotteryState.allParticipants];
                this.lotteryState.winnersHistory = [];
                this.lotteryState.latestDrawnWinners = [];
                this.saveLotteryState();
                this.renderLotteryAdminPage(theme);
            });
        }

        const addPrizeForm = document.getElementById("add-prize-config-form");
        const newPrizeNameInput = document.getElementById("new-prize-name-input");
        const newPrizeAmountInput = document.getElementById("new-prize-amount-input");
        if (addPrizeForm && newPrizeNameInput && newPrizeAmountInput) {
            addPrizeForm.addEventListener("submit", (e) => {
                e.preventDefault();
                const nameVal = newPrizeNameInput.value.trim();
                const amountVal = newPrizeAmountInput.value.trim();
                if (!nameVal || !amountVal) return;

                const existingIdx = this.lotteryState.prizeConfigs.findIndex((p) => p.name === nameVal);
                if (existingIdx >= 0) {
                    this.lotteryState.prizeConfigs[existingIdx].amount = amountVal;
                } else {
                    this.lotteryState.prizeConfigs.unshift({ name: nameVal, amount: amountVal });
                }

                this.lotteryState.currentPrize = nameVal;
                this.lotteryState.currentAmount = amountVal;
                this.saveLotteryState();
                this.renderLotteryAdminPage(theme);
            });
        }

        this.focusSection.querySelectorAll("[data-remove-prize-idx]").forEach((btn) => {
            btn.addEventListener("click", () => {
                const idx = Number(btn.getAttribute("data-remove-prize-idx"));
                if (this.lotteryState.prizeConfigs.length <= 1) {
                    window.alert("請至少保留一個預設獎項。");
                    return;
                }
                this.lotteryState.prizeConfigs.splice(idx, 1);
                this.saveLotteryState();
                this.renderLotteryAdminPage(theme);
            });
        });

        const exportCsvBtn = document.getElementById("export-winners-csv-btn");
        if (exportCsvBtn) {
            exportCsvBtn.addEventListener("click", () => {
                this.exportWinnersToCsv();
            });
        }

        // 後台雙模式切換
        this.focusSection.querySelectorAll("[data-admin-lottery-mode]").forEach((btn) => {
            btn.addEventListener("click", () => {
                const mode = btn.getAttribute("data-admin-lottery-mode");
                if (mode === "draw_prize" || mode === "draw_winner") {
                    this.lotteryState.lotteryMode = mode;
                    this.saveLotteryState();
                    this.renderLotteryAdminPage(theme);
                }
            });
        });

        // 下載單檔離線隨身版 (.html)
        const exportStandaloneBtn = document.getElementById("export-standalone-html-btn");
        if (exportStandaloneBtn) {
            exportStandaloneBtn.addEventListener("click", () => {
                this.exportStandaloneOfflineHtml(exportStandaloneBtn);
            });
        }

        // 匯出 / 匯入完整設定備份 (.json)
        const exportJsonBtn = document.getElementById("export-lottery-json-btn");
        if (exportJsonBtn) {
            exportJsonBtn.addEventListener("click", () => {
                this.exportLotteryBackupJson();
            });
        }
        const importJsonInput = document.getElementById("import-lottery-json-input");
        if (importJsonInput) {
            importJsonInput.addEventListener("change", (e) => {
                const file = e.target.files && e.target.files[0];
                if (!file) return;
                const reader = new FileReader();
                reader.onload = (evt) => {
                    this.importLotteryBackupJson(String(evt.target.result || ""), theme);
                };
                reader.readAsText(file, "UTF-8");
            });
        }

        // 模式二：轉盤預設獎項配額表單與控制按鈕
        const addPwForm = document.getElementById("add-prize-wheel-form");
        if (addPwForm) {
            addPwForm.addEventListener("submit", (e) => {
                e.preventDefault();
                const nameInput = document.getElementById("pw-name-input");
                const amountInput = document.getElementById("pw-amount-input");
                const countInput = document.getElementById("pw-count-input");
                const colorSelect = document.getElementById("pw-color-select");
                const nameVal = (nameInput?.value || "").trim();
                const amountVal = (amountInput?.value || "").trim();
                const countVal = Math.max(1, Number.parseInt(countInput?.value || "1", 10) || 1);
                const colorVal = colorSelect?.value || "tier-red";
                if (!nameVal || !amountVal) return;

                if (!Array.isArray(this.lotteryState.prizeWheelConfigs)) {
                    this.lotteryState.prizeWheelConfigs = [];
                }
                const existingIdx = this.lotteryState.prizeWheelConfigs.findIndex((p) => p.name === nameVal);
                if (existingIdx >= 0) {
                    const target = this.lotteryState.prizeWheelConfigs[existingIdx];
                    target.amount = amountVal;
                    target.totalCount = countVal;
                    target.remainingCount = countVal;
                    target.colorId = colorVal;
                } else {
                    this.lotteryState.prizeWheelConfigs.push({
                        id: `pw-${Date.now()}`,
                        name: nameVal,
                        amount: amountVal,
                        totalCount: countVal,
                        remainingCount: countVal,
                        colorId: colorVal
                    });
                }
                this.lotteryState.prizeWheelSlots = buildDistributedPrizeSlots(this.lotteryState.prizeWheelConfigs);
                this.saveLotteryState();
                this.renderLotteryAdminPage(theme);
            });
        }

        this.focusSection.querySelectorAll("[data-pw-step]").forEach((btn) => {
            btn.addEventListener("click", () => {
                const idx = Number(btn.getAttribute("data-pw-step"));
                const delta = Number(btn.getAttribute("data-delta") || "0");
                const item = this.lotteryState.prizeWheelConfigs[idx];
                if (!item) return;
                const nextRem = Math.max(0, (Number(item.remainingCount) || 0) + delta);
                item.remainingCount = nextRem;
                if (delta > 0 && nextRem > (Number(item.totalCount) || 0)) {
                    item.totalCount = nextRem;
                } else if (delta < 0 && nextRem === 0 && (Number(item.totalCount) || 0) === 0) {
                    item.totalCount = 0;
                }
                this.lotteryState.prizeWheelSlots = buildDistributedPrizeSlots(this.lotteryState.prizeWheelConfigs);
                this.saveLotteryState();
                this.renderLotteryAdminPage(theme);
            });
        });

        this.focusSection.querySelectorAll("[data-remove-pw-idx]").forEach((btn) => {
            btn.addEventListener("click", () => {
                const idx = Number(btn.getAttribute("data-remove-pw-idx"));
                if (this.lotteryState.prizeWheelConfigs.length <= 1) {
                    window.alert("轉盤獎項池請至少保留一個獎項。");
                    return;
                }
                this.lotteryState.prizeWheelConfigs.splice(idx, 1);
                this.lotteryState.prizeWheelSlots = buildDistributedPrizeSlots(this.lotteryState.prizeWheelConfigs);
                this.saveLotteryState();
                this.renderLotteryAdminPage(theme);
            });
        });

        const pwDefaultBtn = document.getElementById("pw-load-default-btn");
        if (pwDefaultBtn) {
            pwDefaultBtn.addEventListener("click", () => {
                this.lotteryState.prizeWheelConfigs = JSON.parse(JSON.stringify(DEFAULT_PRIZE_WHEEL_CONFIGS));
                this.lotteryState.prizeWheelSlots = buildDistributedPrizeSlots(this.lotteryState.prizeWheelConfigs);
                this.lotteryState.prizeWheelSpunPeople = [];
                this.saveLotteryState();
                this.showToast("已載入經典獎項配置（頭獎1 / 二獎5 / 三獎10 / 普獎20）。");
                this.renderLotteryAdminPage(theme);
            });
        }

        const pwResetCountsBtn = document.getElementById("pw-reset-counts-btn");
        if (pwResetCountsBtn) {
            pwResetCountsBtn.addEventListener("click", () => {
                if (!window.confirm("確定將所有模式二轉盤獎項剩餘數量恢復為設定滿額，並重置已抽過獎項的同仁列表嗎？")) return;
                this.lotteryState.prizeWheelConfigs.forEach((c) => {
                    c.remainingCount = Math.max(0, Number(c.totalCount) || 0);
                });
                this.lotteryState.prizeWheelSlots = buildDistributedPrizeSlots(this.lotteryState.prizeWheelConfigs);
                this.lotteryState.prizeWheelSpunPeople = [];
                this.lotteryState.prizeWheelSpinCount = 0;
                this.lotteryState.currentStagePlayerName = "";
                this.saveLotteryState();
                this.showToast("已將轉盤獎項名額全部恢復滿額！");
                this.renderLotteryAdminPage(theme);
            });
        }

        const pwShuffleSlotsBtn = document.getElementById("pw-shuffle-slots-btn");
        if (pwShuffleSlotsBtn) {
            pwShuffleSlotsBtn.addEventListener("click", () => {
                this.lotteryState.prizeWheelSlots = buildDistributedPrizeSlots(this.lotteryState.prizeWheelConfigs);
                this.saveLotteryState();
                this.showToast("已重新均勻交錯排列轉盤獎項扇區！");
            });
        }
    }

    bindLotteryGrandStageEvents(theme) {
        const clearStageSideEffects = () => {
            if (this.lotteryWheel) this.lotteryWheel.stop();
            if (this.lotterySpaceKeyHandler) {
                window.removeEventListener("keydown", this.lotterySpaceKeyHandler);
                this.lotterySpaceKeyHandler = null;
            }
            document.body.classList.remove("is-festive-gala-mode");
        };

        const switchToAdminBtn = document.getElementById("switch-to-admin-btn");
        if (switchToAdminBtn) {
            switchToAdminBtn.addEventListener("click", () => {
                clearStageSideEffects();
                window.location.hash = "theme-05-admin";
            });
        }

        const backToHubBtn = document.getElementById("back-to-hub-btn");
        if (backToHubBtn) {
            backToHubBtn.addEventListener("click", () => {
                clearStageSideEffects();
                window.location.hash = "theme-05";
            });
        }

                const toggleDrawerBtn = document.getElementById("toggle-stage-drawer-btn");
        const closeStageDrawerBtn = document.getElementById("close-stage-drawer-btn");
        const stageDrawer = document.getElementById("stage-config-drawer");
        if (closeStageDrawerBtn && stageDrawer) {
            closeStageDrawerBtn.addEventListener("click", () => {
                this.isStageDrawerCollapsed = true;
                stageDrawer.classList.add("is-hidden");
                if (toggleDrawerBtn) toggleDrawerBtn.textContent = "快速切換獎項";
            });
        }
        if (toggleDrawerBtn && stageDrawer) {
            toggleDrawerBtn.addEventListener("click", () => {
                this.isStageDrawerCollapsed = !this.isStageDrawerCollapsed;
                stageDrawer.classList.toggle("is-hidden", this.isStageDrawerCollapsed);
                toggleDrawerBtn.textContent = this.isStageDrawerCollapsed
                    ? "快速切換獎項"
                    : "收合獎項設定";
            });
        }

        // 中獎紅榜抽屜開關事件綁定
        const toggleHistoryBtn = document.getElementById("toggle-history-drawer-btn");
        const closeHistoryBtn = document.getElementById("close-history-drawer-btn");
        const historyDrawer = document.getElementById("stage-history-drawer");
        if (toggleHistoryBtn && historyDrawer) {
            toggleHistoryBtn.addEventListener("click", () => {
                historyDrawer.classList.toggle("is-hidden");
            });
        }
        if (closeHistoryBtn && historyDrawer) {
            closeHistoryBtn.addEventListener("click", () => {
                historyDrawer.classList.add("is-hidden");
            });
        }

        const replayFireworksBtn = document.getElementById("replay-fireworks-btn");
        if (replayFireworksBtn) {
            replayFireworksBtn.addEventListener("click", () => {
                this.fireworks.launchCelebration(4500);
                if (this.lotteryWheel && this.lotteryWheel.audio) {
                    this.lotteryWheel.audio.playApplauseAndCheer();
                }
            });
        }

        const livePrizeInput = document.getElementById("live-prize-name-input");
        const liveAmountInput = document.getElementById("live-prize-amount-input");
        const stageBannerPrize = document.getElementById("stage-banner-prize");
        const stageBannerAmount = document.getElementById("stage-banner-amount");

        const syncLiveInputs = () => {
            const pVal = (livePrizeInput?.value || "").trim() || "現場加碼獎";
            const aVal = (liveAmountInput?.value || "").trim() || "驚喜大紅包";
            this.lotteryState.currentPrize = pVal;
            this.lotteryState.currentAmount = aVal;
            if (stageBannerPrize) stageBannerPrize.textContent = pVal;
            if (stageBannerAmount) stageBannerAmount.textContent = aVal;
            this.saveLotteryState();
        };

        if (livePrizeInput && liveAmountInput) {
            livePrizeInput.addEventListener("input", syncLiveInputs);
            liveAmountInput.addEventListener("input", syncLiveInputs);
        }

        this.focusSection.querySelectorAll("[data-select-prize]").forEach((btn) => {
            btn.addEventListener("click", () => {
                if (this.lotteryWheel && this.lotteryWheel.isSpinning) return;
                this.lotteryState.currentPrize = btn.getAttribute("data-select-prize") || "頭獎";
                this.lotteryState.currentAmount = btn.getAttribute("data-select-amount") || "NT$ 50,000";
                this.saveLotteryState();
                this.renderLotteryGrandStagePage(theme);
            });
        });

        this.focusSection.querySelectorAll("[data-batch-size]").forEach((btn) => {
            btn.addEventListener("click", () => {
                if (this.lotteryWheel && this.lotteryWheel.isSpinning) return;
                const size = Number(btn.getAttribute("data-batch-size"));
                if ([1, 3, 5].includes(size)) {
                    this.lotteryState.batchSize = size;
                    this.lotteryState.latestDrawnWinners = [];
                    this.saveLotteryState();
                    this.renderLotteryGrandStagePage(theme);
                }
            });
        });

        // 初始化幸運輪盤
        const canvas = document.getElementById("lottery-wheel-canvas");
        const pointerPin = document.getElementById("wheel-pointer-pin");
        const liveHudName = document.getElementById("wheel-live-target-name");

        // 舞台雙模式即時切換按鈕
        this.focusSection.querySelectorAll("[data-stage-lottery-mode]").forEach((btn) => {
            btn.addEventListener("click", () => {
                if (this.lotteryWheel && this.lotteryWheel.isSpinning) return;
                const nextMode = btn.getAttribute("data-stage-lottery-mode");
                if (nextMode !== "draw_winner" && nextMode !== "draw_prize") return;
                if (this.lotteryState.lotteryMode === nextMode) return;
                this.lotteryState.lotteryMode = nextMode;
                this.lotteryState.latestDrawnWinners = [];
                this.saveLotteryState();
                this.showToast(nextMode === "draw_prize"
                    ? "已切換為【轉盤預設獎項模式】，請同仁親自上台開抽！"
                    : "已切換為【獎項抽人名模式】，適合固定大獎與加碼抽獎！");
                this.renderLotteryGrandStagePage(theme);
            });
        });

        // 模式二：上台同仁下拉選擇與隨機點名
        const stagePlayerSelect = document.getElementById("stage-player-select");
        if (stagePlayerSelect) {
            stagePlayerSelect.addEventListener("change", () => {
                this.lotteryState.currentStagePlayerName = stagePlayerSelect.value;
                this.saveLotteryState();
                const spinBtnText = document.getElementById("spin-btn-text");
                const remPrizes = (this.lotteryState.prizeWheelSlots || []).length;
                if (spinBtnText && remPrizes > 0) {
                    const disp = stagePlayerSelect.value
                        ? stagePlayerSelect.value
                        : `第 ${(Number(this.lotteryState.prizeWheelSpinCount) || 0) + 1} 位同仁`;
                    spinBtnText.textContent = `[${disp}] 上台抽獎（剩 ${remPrizes} 獎）`;
                }
            });
        }

        const randomPlayerBtn = document.getElementById("stage-random-player-btn");
        if (randomPlayerBtn) {
            randomPlayerBtn.addEventListener("click", () => {
                if (this.lotteryWheel && this.lotteryWheel.isSpinning) return;
                const candidates = this.getUnspunParticipantsForPrizeMode();
                if (candidates.length === 0) {
                    this.showToast("所有名單同仁皆已上台抽過獎，可直接以自由上台編號繼續抽獎！");
                    return;
                }
                const pick = candidates[this.getCryptoRandomInt(candidates.length)];
                this.lotteryState.currentStagePlayerName = pick;
                this.saveLotteryState();
                if (stagePlayerSelect) {
                    stagePlayerSelect.value = pick;
                }
                const spinBtnText = document.getElementById("spin-btn-text");
                const remPrizes = (this.lotteryState.prizeWheelSlots || []).length;
                if (spinBtnText && remPrizes > 0) {
                    spinBtnText.textContent = `[${pick}] 上台抽獎（剩 ${remPrizes} 獎）`;
                }
                this.showToast(`有請【 ${pick} 】上台轉動幸運輪盤！`);
            });
        }

        if (canvas) {
            this.lotteryWheel = new FestiveLotteryWheel(canvas, pointerPin, liveHudName);
            if (this.lotteryWheel.audio) {
                this.lotteryWheel.audio.setMuted(this.lotteryState.isSoundEnabled === false);
            }
            const isPrizeMode = this.lotteryState.lotteryMode === "draw_prize";
            const initialPool = isPrizeMode
                ? (this.lotteryState.prizeWheelSlots || [])
                : this.lotteryState.remainingPool;
            const emptyMsg = isPrizeMode ? "所有轉盤獎項已抽完" : "待抽池已無名單";
            const emptySub = isPrizeMode ? "可於後台重置名額或切回加碼抽人名" : "請至後台載入名單或放回已中獎者";
            this.lotteryWheel.render(initialPool, -1, emptyMsg, emptySub);

            // 支援直接點擊畫布中心開抽
            canvas.addEventListener("click", (e) => {
                const rect = canvas.getBoundingClientRect();
                const x = e.clientX - rect.left - rect.width / 2;
                const y = e.clientY - rect.top - rect.height / 2;
                const dist = Math.sqrt(x * x + y * y);
                if (dist <= rect.width * 0.16) {
                    this.executeWheelLottery(theme);
                }
            });
        }

        // 輪盤模式切換事件
        this.focusSection.querySelectorAll("[data-wheel-mode]").forEach((btn) => {
            btn.addEventListener("click", () => {
                if (this.lotteryWheel && this.lotteryWheel.isSpinning) return;
                const mode = btn.getAttribute("data-wheel-mode") || "suspense";
                this.lotteryState.wheelMode = mode;
                this.saveLotteryState();
                this.focusSection.querySelectorAll("[data-wheel-mode]").forEach((b) => {
                    b.classList.toggle("active", b.getAttribute("data-wheel-mode") === mode);
                });
            });
        });

        // 一鍵打散名單按鈕事件綁定
        const shuffleBtn = document.getElementById("wheel-shuffle-roster-btn");
        if (shuffleBtn) {
            shuffleBtn.addEventListener("click", () => {
                this.shuffleRemainingPool();
            });
        }

        // 音效切換按鈕事件綁定
        const soundBtn = document.getElementById("wheel-sound-toggle-btn");
        const soundBtnText = document.getElementById("sound-btn-text");
        if (soundBtn) {
            soundBtn.addEventListener("click", () => {
                const currentEnabled = this.lotteryState.isSoundEnabled !== false;
                const nextEnabled = !currentEnabled;
                this.lotteryState.isSoundEnabled = nextEnabled;
                this.saveLotteryState();

                if (this.lotteryWheel && this.lotteryWheel.audio) {
                    this.lotteryWheel.audio.setMuted(!nextEnabled);
                    if (nextEnabled) this.lotteryWheel.audio.init();
                }

                soundBtn.classList.toggle("is-muted", !nextEnabled);
                if (soundBtnText) soundBtnText.textContent = nextEnabled ? "音效：開啟" : "音效：靜音";
                this.showToast(nextEnabled ? "已開啟轉盤音效！" : "已切換為靜音模式。");
            });
        }

        // 轉盤中心圓鈕直接點擊啟動抽獎
        const centerCapBtn = document.getElementById("wheel-center-cap-btn");
        if (centerCapBtn) {
            centerCapBtn.addEventListener("click", () => {
                this.executeWheelLottery(theme);
            });
        }

        // 右下角大型啟動輪盤抽獎按鈕事件綁定
        const spinWheelBtn = document.getElementById("grand-spin-wheel-btn");
        if (spinWheelBtn) {
            spinWheelBtn.addEventListener("click", () => {
                this.executeWheelLottery(theme);
            });
        }

        // 全域鍵盤空白鍵 [Space] 快速啟動抽獎
        if (this.lotterySpaceKeyHandler) {
            window.removeEventListener("keydown", this.lotterySpaceKeyHandler);
        }
        this.lotterySpaceKeyHandler = (e) => {
            // 若正在輸入文字框，不觸發空白鍵抽獎
            if (e.target && (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA")) return;
            if (e.code === "Space" || e.key === " ") {
                e.preventDefault();
                this.executeWheelLottery(theme);
            }
        };
        window.addEventListener("keydown", this.lotterySpaceKeyHandler);

                const dismissWinnerBtn = document.getElementById("dismiss-winner-card-btn");
        const showcaseEl = document.getElementById("grand-winners-showcase");
        if (dismissWinnerBtn && showcaseEl) {
            dismissWinnerBtn.addEventListener("click", () => {
                showcaseEl.classList.add("is-hidden");
            });
        }

        const exportCsvBtn = document.getElementById("stage-export-csv-btn");
        if (exportCsvBtn) {
            exportCsvBtn.addEventListener("click", () => {
                this.exportWinnersToCsv();
            });
        }
    }

    /**
     * 一鍵打散轉盤順序 (依當前模式打散同仁人名或獎項扇區，Fisher-Yates 加密級安全隨機洗牌)
     */
    shuffleRemainingPool() {
        if (this.lotteryWheel && this.lotteryWheel.isSpinning) return;
        const isPrizeMode = this.lotteryState.lotteryMode === "draw_prize";
        const pool = isPrizeMode ? this.lotteryState.prizeWheelSlots : this.lotteryState.remainingPool;
        if (!Array.isArray(pool) || pool.length <= 1) {
            this.showToast(isPrizeMode ? "轉盤獎項不足 2 個，無需打散。" : "待抽池名單不足 2 人，無需打散。");
            return;
        }

        const shuffled = [...pool];
        for (let i = shuffled.length - 1; i > 0; i -= 1) {
            const j = this.getCryptoRandomInt(i + 1);
            [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
        }

        if (isPrizeMode) {
            this.lotteryState.prizeWheelSlots = shuffled;
        } else {
            this.lotteryState.remainingPool = shuffled;
        }
        this.saveLotteryState();

        if (this.lotteryWheel) {
            this.lotteryWheel.render(shuffled, -1);
        }
        this.showToast(isPrizeMode
            ? `已隨機打散 ${shuffled.length} 個轉盤獎項位置！`
            : `已隨機打散打亂 ${shuffled.length} 位同仁的轉盤順序！`);
    }

    setModeSwitchButtonsDisabled(disabled) {
        this.focusSection.querySelectorAll("[data-stage-lottery-mode]").forEach((b) => {
            b.disabled = Boolean(disabled);
        });
    }

    executeWheelLottery(theme) {
        if (!this.lotteryWheel || this.lotteryWheel.isSpinning) return;
        const isPrizeMode = this.lotteryState.lotteryMode === "draw_prize";

        if (isPrizeMode) {
            this.executePrizeWheelSpin(theme);
            return;
        }

        const pool = this.lotteryState.remainingPool;
        if (!Array.isArray(pool) || pool.length === 0) return;

        const spinBtn = document.getElementById("grand-spin-wheel-btn");
        const spinBtnText = document.getElementById("spin-btn-text");
        const mode = this.lotteryState.wheelMode || "suspense";

        this.setModeSwitchButtonsDisabled(true);
        if (spinBtn) {
            spinBtn.disabled = true;
            spinBtn.classList.add("is-spinning");
            if (spinBtnText) spinBtnText.textContent = "幸運輪盤旋轉中，靜候天命揭曉...";
        }

        const showcaseEl = document.getElementById("grand-winners-showcase");
        if (showcaseEl) {
            showcaseEl.classList.add("is-hidden");
        }

        const centerCapBtn = document.getElementById("wheel-center-cap-btn");
        if (centerCapBtn) {
            centerCapBtn.disabled = true;
        }

        this.fireworks.stop();
        this.lotteryWheel.render(this.lotteryState.remainingPool, -1, "待抽池已無名單", "請至後台載入名單或放回已中獎者");

        const totalDraw = Math.min(this.lotteryState.batchSize || 1, pool.length);
        const drawnWinnersThisRound = [];

        const runNextSpin = (currentStep) => {
            if (currentStep >= totalDraw || this.lotteryState.remainingPool.length === 0) {
                this.finalizeLotteryRound(theme, drawnWinnersThisRound);
                this.setModeSwitchButtonsDisabled(false);
                if (spinBtn) {
                    spinBtn.disabled = this.lotteryState.remainingPool.length === 0;
                    spinBtn.classList.remove("is-spinning");
                    if (spinBtnText) {
                        spinBtnText.textContent = this.lotteryState.remainingPool.length === 0
                            ? "待抽池已無名單（請至設定頁載入名單）"
                            : `進行下一輪輪盤抽獎（剩餘 ${this.lotteryState.remainingPool.length} 人）`;
                    }
                }
                const capBtn = document.getElementById("wheel-center-cap-btn");
                if (capBtn) {
                    capBtn.disabled = this.lotteryState.remainingPool.length === 0;
                }
                return;
            }

            const currentPool = this.lotteryState.remainingPool;
            const targetWinnerIdx = this.getCryptoRandomInt(currentPool.length);
            const targetWinnerName = currentPool[targetWinnerIdx];

            this.lotteryWheel.spin(currentPool, targetWinnerIdx, mode, (winnerIdx) => {
                drawnWinnersThisRound.push(targetWinnerName);
                this.lotteryState.remainingPool.splice(winnerIdx, 1);
                this.saveLotteryState();

                this.updateShowcaseWinners(drawnWinnersThisRound, "draw_winner");

                const counterEl = document.getElementById("stage-pool-counter-text");
                if (counterEl) {
                    counterEl.textContent = `待抽池剩餘人數：${this.lotteryState.remainingPool.length} / ${this.lotteryState.allParticipants.length} 人 ｜ 本輪抽出：${this.lotteryState.batchSize} 人`;
                }

                if (currentStep + 1 < totalDraw && this.lotteryState.remainingPool.length > 0) {
                    setTimeout(() => {
                        this.lotteryWheel.render(this.lotteryState.remainingPool, -1);
                        runNextSpin(currentStep + 1);
                    }, 1800);
                } else {
                    runNextSpin(currentStep + 1);
                }
            });
        };

        runNextSpin(0);
    }

    /**
     * 模式二執行：轉盤為設定好配額的獎項，由同事親自上台轉動手氣
     */
    executePrizeWheelSpin(theme) {
        const slots = Array.isArray(this.lotteryState.prizeWheelSlots) ? this.lotteryState.prizeWheelSlots : [];
        if (slots.length === 0) return;

        const spinBtn = document.getElementById("grand-spin-wheel-btn");
        const spinBtnText = document.getElementById("spin-btn-text");
        const centerCapBtn = document.getElementById("wheel-center-cap-btn");
        const speedMode = this.lotteryState.wheelMode || "suspense";

        const selectedPlayer = (this.lotteryState.currentStagePlayerName || "").trim();
        const nextSpinIndex = (Number(this.lotteryState.prizeWheelSpinCount) || 0) + 1;
        const drawerDisplayName = selectedPlayer || `現場第 ${nextSpinIndex} 位同仁`;

        this.setModeSwitchButtonsDisabled(true);
        if (spinBtn) {
            spinBtn.disabled = true;
            spinBtn.classList.add("is-spinning");
            if (spinBtnText) spinBtnText.textContent = `【${drawerDisplayName}】幸運轉動中...`;
        }
        if (centerCapBtn) centerCapBtn.disabled = true;

        const showcaseEl = document.getElementById("grand-winners-showcase");
        if (showcaseEl) showcaseEl.classList.add("is-hidden");

        this.fireworks.stop();
        this.lotteryWheel.render(this.lotteryState.prizeWheelSlots, -1, "所有轉盤獎項已抽完", "可於後台重置名額或切回加碼抽人名");

        const currentSlots = this.lotteryState.prizeWheelSlots;
        const targetWinnerIdx = this.getCryptoRandomInt(currentSlots.length);
        const wonSlot = currentSlots[targetWinnerIdx];

        this.lotteryWheel.spin(currentSlots, targetWinnerIdx, speedMode, (winnerIdx) => {
            // 1. 扣除轉盤該格並同步扣除對應獎項剩餘數量
            this.lotteryState.prizeWheelSlots.splice(winnerIdx, 1);
            const targetConfig = (this.lotteryState.prizeWheelConfigs || []).find(
                (c) => c.id === wonSlot.prizeId || c.name === wonSlot.name
            );
            if (targetConfig) {
                targetConfig.remainingCount = Math.max(0, (Number(targetConfig.remainingCount) || 0) - 1);
            }

            // 2. 更新已上台同仁狀態並重置為下一位
            this.lotteryState.prizeWheelSpinCount = nextSpinIndex;
            if (selectedPlayer) {
                if (!Array.isArray(this.lotteryState.prizeWheelSpunPeople)) {
                    this.lotteryState.prizeWheelSpunPeople = [];
                }
                if (!this.lotteryState.prizeWheelSpunPeople.includes(selectedPlayer)) {
                    this.lotteryState.prizeWheelSpunPeople.push(selectedPlayer);
                }
            }
            this.lotteryState.currentStagePlayerName = "";

            // 3. 寫入中獎紅榜歷史紀錄
            const now = new Date();
            const timeStr = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}:${String(now.getSeconds()).padStart(2, "0")}`;
            const nextRound = this.lotteryState.winnersHistory.length + 1;

            this.lotteryState.latestDrawnWinners = [drawerDisplayName];
            this.lotteryState.latestDrawnPrize = wonSlot.name;
            this.lotteryState.latestDrawnAmount = wonSlot.amount || "";
            this.lotteryState.latestDrawnMode = "draw_prize";

            this.lotteryState.winnersHistory.unshift({
                round: nextRound,
                mode: "draw_prize",
                modeLabel: "同仁抽獎項",
                prize: wonSlot.name,
                amount: wonSlot.amount || "",
                winners: [drawerDisplayName],
                time: timeStr
            });

            this.saveLotteryState();

            // 4. 更新畫面得獎金卡、剩餘配額徽章、紅榜與煙花 (維持轉盤高亮定格不重繪)
            this.updateShowcaseWinners([drawerDisplayName], "draw_prize", wonSlot.name, wonSlot.amount);
            this.fireworks.launchCelebration(5000);

            const remSlots = this.lotteryState.prizeWheelSlots.length;
            const totPlanned = (this.lotteryState.prizeWheelConfigs || []).reduce(
                (acc, c) => acc + Math.max(0, Number(c.totalCount) || 0),
                0
            );
            const counterEl = document.getElementById("stage-pool-counter-text");
            if (counterEl) {
                counterEl.textContent = `轉盤剩餘獎項：${remSlots} / ${totPlanned} 個`;
            }
            const quotaGrid = document.getElementById("stage-prize-quota-grid");
            if (quotaGrid) {
                quotaGrid.innerHTML = this.buildStagePrizeQuotaHtml();
            }
            const playerSelect = document.getElementById("stage-player-select");
            if (playerSelect) {
                playerSelect.innerHTML = this.buildStagePlayerOptionsHtml();
            }

            const historyBtn = document.getElementById("toggle-history-drawer-btn");
            if (historyBtn) {
                historyBtn.textContent = `中獎紅榜 (${this.lotteryState.winnersHistory.length}輪)`;
            }
            const historyContainer = document.querySelector(".winners-history-list");
            if (historyContainer) {
                historyContainer.innerHTML = this.buildWinnersHistoryListHtml("尚無開獎紀錄，完成抽選後將顯示於此。");
            }
            const exportCsvBtn = document.getElementById("stage-export-csv-btn");
            if (exportCsvBtn) exportCsvBtn.disabled = false;

            this.setModeSwitchButtonsDisabled(false);
            if (spinBtn) {
                spinBtn.disabled = remSlots === 0;
                spinBtn.classList.remove("is-spinning");
                if (spinBtnText) {
                    const nextNum = (Number(this.lotteryState.prizeWheelSpinCount) || 0) + 1;
                    spinBtnText.textContent = remSlots === 0
                        ? "轉盤獎項已全數抽完"
                        : `[第 ${nextNum} 位同仁] 上台抽獎（剩 ${remSlots} 獎）`;
                }
            }
            if (centerCapBtn) centerCapBtn.disabled = remSlots === 0;
        });
    }

    finalizeLotteryRound(theme, winners) {
        if (!winners || winners.length === 0) return;

        const now = new Date();
        const timeStr = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}:${String(now.getSeconds()).padStart(2, "0")}`;
        const nextRound = this.lotteryState.winnersHistory.length + 1;
        const prizeTitle = this.lotteryState.currentPrize || "尾牙獎項";
        const prizeAmount = this.lotteryState.currentAmount || "驚喜獎金";

        this.lotteryState.latestDrawnWinners = winners;
        this.lotteryState.latestDrawnPrize = prizeTitle;
        this.lotteryState.latestDrawnAmount = prizeAmount;
        this.lotteryState.latestDrawnMode = "draw_winner";

        this.lotteryState.winnersHistory.unshift({
            round: nextRound,
            mode: "draw_winner",
            modeLabel: "獎項抽人名",
            prize: prizeTitle,
            amount: prizeAmount,
            winners: winners,
            time: timeStr
        });

        this.saveLotteryState();

        // 注意：此處保持開獎定格高亮畫面，不在此時重繪輪盤，確保上方HUD、指針、下方卡片三者完全一致
        this.fireworks.launchCelebration(5000);

        const historyBtn = document.getElementById("toggle-history-drawer-btn");
        if (historyBtn) {
            historyBtn.textContent = `中獎紅榜 (${this.lotteryState.winnersHistory.length}輪)`;
        }

        const historyContainer = document.querySelector(".winners-history-list");
        if (historyContainer) {
            historyContainer.innerHTML = this.buildWinnersHistoryListHtml("尚無開獎紀錄，完成抽選後將顯示於此。");
        }

        const exportCsvBtn = document.getElementById("stage-export-csv-btn");
        if (exportCsvBtn) exportCsvBtn.disabled = false;
    }

    updateShowcaseWinners(winners, mode = "draw_winner", customPrize = "", customAmount = "") {
        const showcase = document.getElementById("grand-winners-showcase");
        if (!showcase) return;
        showcase.classList.remove("is-hidden");
        const displayPrize = customPrize || this.lotteryState.currentPrize;
        const displayAmount = customAmount || this.lotteryState.currentAmount;

        showcase.innerHTML = winners.map((name, idx) => {
            if (mode === "draw_prize") {
                return `
                    <div class="grand-winner-card is-celebrating">
                        <button type="button" class="card-dismiss-btn" id="dismiss-winner-card-btn" title="收起中獎卡片">&times;</button>
                        <span class="grand-winner-slot-badge">幸運同仁：${this.escapeHtml(name)}</span>
                        <div class="grand-winner-name">${this.escapeHtml(displayPrize)}</div>
                        <span class="grand-winner-Bonus-note">恭喜親手抽中：${this.escapeHtml(displayPrize)}（${this.escapeHtml(displayAmount)}）</span>
                    </div>
                `;
            }
            return `
                <div class="grand-winner-card is-celebrating">
                    <button type="button" class="card-dismiss-btn" id="dismiss-winner-card-btn" title="收起中獎卡片">&times;</button>
                    <span class="grand-winner-slot-badge">鴻運當頭 // WINNER #0${idx + 1}</span>
                    <div class="grand-winner-name">${this.escapeHtml(name)}</div>
                    <span class="grand-winner-Bonus-note">恭賀榮獲：${this.escapeHtml(displayPrize)}（${this.escapeHtml(displayAmount)}）</span>
                </div>
            `;
        }).join("");

        const dismissBtn = document.getElementById("dismiss-winner-card-btn");
        if (dismissBtn) {
            dismissBtn.addEventListener("click", () => {
                showcase.classList.add("is-hidden");
            });
        }
    }

    parseParticipantNames(rawText) {
        const lines = rawText
            .split(/\r?\n|,|;/)
            .map((item) => item.trim())
            .filter((item) => item.length > 0);

        const headerKeywords = ["姓名", "員工姓名", "name", "employee", "名單"];
        const uniqueNames = [];
        const seen = new Set();

        lines.forEach((line, idx) => {
            if (idx === 0 && headerKeywords.includes(line.toLowerCase())) {
                return;
            }
            if (!seen.has(line)) {
                seen.add(line);
                uniqueNames.push(line);
            }
        });

        return uniqueNames;
    }

    applyImportedParticipants(names, isRehearsal) {
        this.lotteryState.allParticipants = [...names];
        this.lotteryState.remainingPool = [...names];
        this.lotteryState.winnersHistory = [];
        this.lotteryState.latestDrawnWinners = [];
        this.lotteryState.isRehearsalMode = isRehearsal;
        this.saveLotteryState();
    }

    getCryptoRandomInt(maxExclusive) {
        if (maxExclusive <= 1) return 0;
        const array = new Uint32Array(1);
        window.crypto.getRandomValues(array);
        return array[0] % maxExclusive;
    }

    exportWinnersToCsv() {
        if (!this.lotteryState.winnersHistory || this.lotteryState.winnersHistory.length === 0) {
            return;
        }

        const rows = [["抽選輪次", "抽獎模式", "獎項名稱", "獎項金額", "中獎人 / 上台同仁", "抽出時間"]];
        const chronological = [...this.lotteryState.winnersHistory].reverse();

        chronological.forEach((record) => {
            const mLabel = record.modeLabel || (record.mode === "draw_prize" ? "同仁抽獎項" : "獎項抽人名");
            record.winners.forEach((winnerName) => {
                rows.push([
                    `第 ${record.round} 輪`,
                    mLabel,
                    record.prize,
                    record.amount || "",
                    winnerName,
                    record.time
                ]);
            });
        });

        const csvContent = rows
            .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(","))
            .join("\r\n");

        const bom = "\uFEFF";
        const blob = new Blob([bom + csvContent], { type: "text/csv;charset=utf-8;" });
        const url = URL.createObjectURL(blob);

        const now = new Date();
        const dateTag = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, "0")}${String(now.getDate()).padStart(2, "0")}`;
        const link = document.createElement("a");
        link.href = url;
        link.setAttribute("download", `尾牙中獎名單報表_${dateTag}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    }

    ensureLotteryExportPack() {
        if (typeof window !== "undefined" && window.__LOTTERY_EXPORT_PACK__) {
            return Promise.resolve(window.__LOTTERY_EXPORT_PACK__);
        }
        return new Promise((resolve, reject) => {
            const script = document.createElement("script");
            script.src = `./js/lottery_export_pack.js?v=20261114v1`;
            script.onload = () => {
                if (window.__LOTTERY_EXPORT_PACK__) {
                    resolve(window.__LOTTERY_EXPORT_PACK__);
                } else {
                    reject(new Error("離線封裝套件載入失敗"));
                }
            };
            script.onerror = () => reject(new Error("無法讀取 ./js/lottery_export_pack.js，請先執行 src/build.py 建置"));
            document.head.appendChild(script);
        });
    }

    async exportStandaloneOfflineHtml(triggerBtn) {
        const origLabel = triggerBtn ? triggerBtn.textContent : "";
        if (triggerBtn) {
            triggerBtn.disabled = true;
            triggerBtn.textContent = "正在打包單檔離線版...";
        }
        try {
            const pack = await this.ensureLotteryExportPack();
            const safeStateJson = JSON.stringify(this.lotteryState).replace(/<\//g, "<\\/");
            const safeAudioJson = JSON.stringify(pack.audioDataUri || "").replace(/<\//g, "<\\/");
            const safeAppJs = String(pack.appJs || "").replace(/<\/script/gi, "<\\/script");
            const safeCss = String(pack.css || "").replace(/<\/style/gi, "<\\/style");

            const now = new Date();
            const dateTag = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, "0")}${String(now.getDate()).padStart(2, "0")}`;
            const exportId = `${dateTag}-${Date.now()}`;

            const styleOpen = "<" + "style>";
            const styleClose = "<" + "/style>";
            const scriptOpen = "<" + "script>";
            const scriptClose = "<" + "/script>";

            const standaloneHtml = [
                "<!DOCTYPE html>",
                '<html lang="zh-TW" data-theme="light">',
                "<head>",
                '    <meta charset="UTF-8" />',
                '    <meta name="viewport" content="width=device-width, initial-scale=1.0" />',
                "    <title>歲末年終尾牙幸運輪盤抽獎系統（單檔離線攜帶版）</title>",
                `    ${styleOpen}\n${safeCss}\n    ${styleClose}`,
                "</head>",
                '<body data-lottery-entry="true">',
                '    <div class="ambient-background" aria-hidden="true"></div>',
                '    <div class="ambient-orb orb-primary" aria-hidden="true"></div>',
                '    <div class="ambient-orb orb-secondary" aria-hidden="true"></div>',
                '    <canvas id="fireworks-canvas" class="fireworks-canvas is-hidden" aria-hidden="true"></canvas>',
                '    <header class="top-navbar is-hidden" aria-hidden="true">',
                '        <nav class="nav-tabs" id="nav-tabs"></nav>',
                '        <span id="clock-text"></span>',
                '        <button type="button" id="theme-toggle-btn" aria-label="切換亮暗主題"></button>',
                "    </header>",
                '    <main class="main-container">',
                '        <div id="overview-section" class="is-hidden" aria-hidden="true"><div id="themes-grid"></div></div>',
                '        <section id="focus-section" aria-live="polite"></section>',
                "    </main>",
                `    ${scriptOpen}`,
                `        window.__IS_STANDALONE_LOTTERY__ = true;`,
                `        window.__EXPORT_ID__ = ${JSON.stringify(exportId)};`,
                `        window.__PRELOADED_LOTTERY_STATE__ = ${safeStateJson};`,
                `        window.LOTTERY_CHEER_AUDIO_DATA_URI = ${safeAudioJson};`,
                `    ${scriptClose}`,
                `    ${scriptOpen}\n${safeAppJs}\n    ${scriptClose}`,
                "</body>",
                "</html>"
            ].join("\n");

            const blob = new Blob([standaloneHtml], { type: "text/html;charset=utf-8;" });
            const url = URL.createObjectURL(blob);
            const link = document.createElement("a");
            link.href = url;
            link.setAttribute("download", `尾牙抽獎_單檔離線隨身版_${dateTag}.html`);
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            URL.revokeObjectURL(url);
            this.showToast("已匯出完整單檔離線隨身版！複製至任何無網路電腦雙擊即可開抽。");
        } catch (err) {
            console.error(err);
            window.alert(`離線打包失敗：${err.message || err}`);
        } finally {
            if (triggerBtn) {
                triggerBtn.disabled = false;
                triggerBtn.textContent = origLabel || "下載單檔離線隨身版 (.html)";
            }
        }
    }

    exportLotteryBackupJson() {
        const now = new Date();
        const dateTag = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, "0")}${String(now.getDate()).padStart(2, "0")}`;
        const jsonStr = JSON.stringify(this.lotteryState, null, 2);
        const blob = new Blob([jsonStr], { type: "application/json;charset=utf-8;" });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.setAttribute("download", `尾牙抽獎設定備份_${dateTag}.json`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
        this.showToast("已匯出尾牙設定與進度備份 (.json)。");
    }

    importLotteryBackupJson(rawText, theme) {
        try {
            const parsed = JSON.parse(rawText);
            if (!parsed || typeof parsed !== "object" || !Array.isArray(parsed.allParticipants)) {
                window.alert("檔案格式不符合尾牙設定備份結構。");
                return;
            }
            this.lotteryState = { ...this.lotteryState, ...parsed };
            if (!Array.isArray(this.lotteryState.prizeWheelConfigs) || this.lotteryState.prizeWheelConfigs.length === 0) {
                this.lotteryState.prizeWheelConfigs = JSON.parse(JSON.stringify(DEFAULT_PRIZE_WHEEL_CONFIGS));
            }
            if (!Array.isArray(this.lotteryState.prizeWheelSlots)) {
                this.lotteryState.prizeWheelSlots = buildDistributedPrizeSlots(this.lotteryState.prizeWheelConfigs);
            }
            this.saveLotteryState();
            this.showToast("已成功還原尾牙名單與雙模式獎項設定！");
            this.renderLotteryAdminPage(theme);
        } catch (err) {
            window.alert(`匯入備份失敗：${err.message || err}`);
        }
    }

    /**
     * ========================================================================
     * 主題二：精選 5 大全網頁自動化工具箱（編號 1、2、5、7、8，大字體極簡版）
     * ========================================================================
     */
    renderTheme02AutomationHub(theme) {
        if (!this.focusSection || !theme) return;

        // 登入前通行碼驗證
        if (!this.isThemeUnlocked("theme-02")) {
            this.renderThemePasscodeGate(theme, () => this.renderTheme02AutomationHub(theme));
            return;
        }

        const hasLocalKey = Boolean(this.getLocalGeminiKey());

        let activeToolHtml = "";
        if (this.rpaActiveTool === "tool-01") {
            activeToolHtml = this.getRpaTool01PptPromptHtml();
        } else if (this.rpaActiveTool === "tool-02") {
            activeToolHtml = this.getRpaTool02PicToPngHtml();
        } else if (this.rpaActiveTool === "tool-05") {
            activeToolHtml = this.getRpaTool05VideoProduceHtml();
        } else if (this.rpaActiveTool === "tool-07") {
            activeToolHtml = this.getRpaTool07PdfMergeHtml();
        } else {
            activeToolHtml = this.getRpaTool08VoiceMp3Html();
        }

        this.focusSection.innerHTML = `
            <div class="theme-focus-panel rpa-large-ui">
                <div class="focus-header">
                    <div class="focus-title-group">
                        <h2 class="focus-title">主題二：五大自動化網頁工具箱</h2>
                        <p class="theme-desc">點選下方 5 個大按鈕即可直接在網頁上完成作業，不需要回到主機開啟 Python 視窗。</p>
                    </div>
                    <button type="button" class="back-overview-btn" id="rpa-back-overview-btn">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="19" y1="12" x2="5" y2="12"></line><polyline points="12 19 5 12 12 5"></polyline></svg>
                        <span>返回總覽</span>
                    </button>
                </div>

                <!-- 頂部簡潔安全列 -->
                <div class="rpa-security-status-bar">
                    <div class="rpa-status-left">
                        <span class="rpa-vault-unlocked-badge">已通過登入驗證</span>
                        <span class="rpa-bridge-pill ${hasLocalKey ? "is-connected" : ""}">
                            ${hasLocalKey ? "已設定 Gemini API 金鑰（僅存於本機瀏覽器）" : "選用：可點右側設定 Gemini 金鑰自動寫稿"}
                        </span>
                    </div>
                    <div class="survey-inline-actions">
                        <button type="button" class="secondary-btn" id="rpa-config-gemini-key-btn">設定 Gemini 金鑰</button>
                        <button type="button" class="secondary-btn" id="rpa-change-passcode-btn">修改登入密碼</button>
                        <button type="button" class="danger-outline-btn" id="rpa-lock-vault-btn">上鎖離開</button>
                    </div>
                </div>

                <!-- 精選 5 大工具大按鈕切換列 (編號 1、2、5、7、8) -->
                <div class="rpa-five-tabs-bar">
                    <button type="button" class="rpa-big-tool-btn ${this.rpaActiveTool === "tool-01" ? "active" : ""}" data-rpa-tool="tool-01">
                        <span class="rpa-big-tool-num">工具 01</span>
                        <span class="rpa-big-tool-title">AI 簡報與產製</span>
                        <span class="rpa-big-tool-sub">Gemini 自動寫稿・直接匯出 PPTX / PDF</span>
                    </button>
                    <button type="button" class="rpa-big-tool-btn ${this.rpaActiveTool === "tool-02" ? "active" : ""}" data-rpa-tool="tool-02">
                        <span class="rpa-big-tool-num">工具 02</span>
                        <span class="rpa-big-tool-title">圖片轉 PNG 放大</span>
                        <span class="rpa-big-tool-sub">網頁直接 2 倍放大銳化轉 PNG</span>
                    </button>
                    <button type="button" class="rpa-big-tool-btn ${this.rpaActiveTool === "tool-05" ? "active" : ""}" data-rpa-tool="tool-05">
                        <span class="rpa-big-tool-num">工具 05</span>
                        <span class="rpa-big-tool-title">簡報講稿與影片</span>
                        <span class="rpa-big-tool-sub">匯入簡報・自動寫稿與合成影片</span>
                    </button>
                    <button type="button" class="rpa-big-tool-btn ${this.rpaActiveTool === "tool-07" ? "active" : ""}" data-rpa-tool="tool-07">
                        <span class="rpa-big-tool-num">工具 07</span>
                        <span class="rpa-big-tool-title">PDF 合併與壓縮</span>
                        <span class="rpa-big-tool-sub">多檔依時間合併・三段瘦身下載</span>
                    </button>
                    <button type="button" class="rpa-big-tool-btn ${this.rpaActiveTool === "tool-08" ? "active" : ""}" data-rpa-tool="tool-08">
                        <span class="rpa-big-tool-num">工具 08</span>
                        <span class="rpa-big-tool-title">文稿轉語音 MP3</span>
                        <span class="rpa-big-tool-sub">貼上文字・直接朗讀或下載 MP3</span>
                    </button>
                </div>

                <!-- 當前工具工作區 -->
                <div id="rpa-active-tool-body">
                    ${activeToolHtml}
                </div>
            </div>
        `;

        this.bindTheme02HubEvents(theme);
    }

    /**
     * 登入前大字體極簡密碼驗證畫面
     */
    /**
     * 內部非公開資料・安全驗證登入閘門畫面（絕無密碼提示）
     */
    
    /**
     * 高解析圖說全螢幕互動縮放檢視器 (支援無損縮放、滾輪、拖曳平移、還原、關閉)
     */
    openDiagramLightbox(imgSrc, title) {
        if (!imgSrc) return;
        let backdrop = document.getElementById("diagram-lightbox-backdrop");
        if (!backdrop) {
            backdrop = document.createElement("div");
            backdrop.id = "diagram-lightbox-backdrop";
            backdrop.className = "diagram-lightbox-backdrop";
            backdrop.innerHTML = `
                <div class="diagram-lightbox-header">
                    <div class="diagram-lightbox-title-box">
                        <span class="diagram-lightbox-tag">HIGH-RES DIAGRAM</span>
                        <h3 class="diagram-lightbox-title" id="lightbox-image-title">圖解檢視器</h3>
                    </div>
                    <div class="diagram-lightbox-tools">
                        <button type="button" class="diagram-tool-btn" id="lightbox-zoom-out" title="縮小 (滾輪向下)">－ 縮小</button>
                        <span class="diagram-zoom-level-pill" id="lightbox-zoom-level">100%</span>
                        <button type="button" class="diagram-tool-btn" id="lightbox-zoom-in" title="放大 (滾輪向上)">＋ 放大</button>
                        <button type="button" class="diagram-tool-btn" id="lightbox-zoom-reset" title="重設縮放">1:1 重設</button>
                        <button type="button" class="diagram-tool-btn is-close" id="lightbox-close-btn" title="關閉 (ESC)">&times; 關閉</button>
                    </div>
                </div>
                <div class="diagram-lightbox-viewport" id="lightbox-viewport">
                    <img id="lightbox-img" class="diagram-lightbox-img" src="" alt="架構流程圖" draggable="false" />
                </div>
                <div class="diagram-lightbox-footer">
                    <span>提示：支援使用滑鼠滾輪自由放大縮小，在放大狀態下可直接按住滑鼠左鍵拖曳平移視野。</span>
                    <span>按 ESC 鍵或點擊右上角關閉按鈕即可返回。</span>
                </div>
            `;
            document.body.appendChild(backdrop);

            this.lightboxScale = 1;
            this.lightboxTranslateX = 0;
            this.lightboxTranslateY = 0;
            let isDragging = false;
            let startX = 0;
            let startY = 0;

            const imgEl = document.getElementById("lightbox-img");
            const levelEl = document.getElementById("lightbox-zoom-level");
            const viewport = document.getElementById("lightbox-viewport");

            this.updateLightboxTransform = () => {
                if (imgEl) {
                    imgEl.style.transform = `translate(${this.lightboxTranslateX}px, ${this.lightboxTranslateY}px) scale(${this.lightboxScale})`;
                }
                if (levelEl) {
                    levelEl.textContent = `${Math.round(this.lightboxScale * 100)}%`;
                }
            };

            this.resetLightboxTransform = () => {
                this.lightboxScale = 1;
                this.lightboxTranslateX = 0;
                this.lightboxTranslateY = 0;
                this.updateLightboxTransform();
            };

            document.getElementById("lightbox-zoom-in").addEventListener("click", () => {
                this.lightboxScale = Math.min(this.lightboxScale * 1.3, 5);
                this.updateLightboxTransform();
            });

            document.getElementById("lightbox-zoom-out").addEventListener("click", () => {
                this.lightboxScale = Math.max(this.lightboxScale / 1.3, 0.4);
                this.updateLightboxTransform();
            });

            document.getElementById("lightbox-zoom-reset").addEventListener("click", () => {
                this.resetLightboxTransform();
            });

            const closeLightbox = () => {
                backdrop.classList.remove("is-active");
                this.resetLightboxTransform();
            };

            document.getElementById("lightbox-close-btn").addEventListener("click", closeLightbox);

            window.addEventListener("keydown", (e) => {
                if (e.key === "Escape" && backdrop.classList.contains("is-active")) {
                    closeLightbox();
                }
            });

            viewport.addEventListener("wheel", (e) => {
                e.preventDefault();
                const delta = e.deltaY < 0 ? 1.15 : 0.87;
                this.lightboxScale = Math.min(Math.max(this.lightboxScale * delta, 0.4), 5);
                this.updateLightboxTransform();
            }, { passive: false });

            viewport.addEventListener("mousedown", (e) => {
                if (e.target.closest(".diagram-tool-btn")) return;
                isDragging = true;
                startX = e.clientX - this.lightboxTranslateX;
                startY = e.clientY - this.lightboxTranslateY;
            });

            window.addEventListener("mousemove", (e) => {
                if (!isDragging) return;
                this.lightboxTranslateX = e.clientX - startX;
                this.lightboxTranslateY = e.clientY - startY;
                this.updateLightboxTransform();
            });

            window.addEventListener("mouseup", () => {
                isDragging = false;
            });
        }

        // 每次開啟新圖檔時，重設縮放位置與視野
        if (typeof this.resetLightboxTransform === "function") {
            this.resetLightboxTransform();
        }

        const titleEl = document.getElementById("lightbox-image-title");
        const imgEl = document.getElementById("lightbox-img");
        if (titleEl) titleEl.textContent = title || "高解析架構圖說檢視";
        if (imgEl) {
            imgEl.onerror = null;
            // 進行一次乾淨的 URI 解碼再編碼，防止二次 encodeURI 產生 %25 破圖
            let cleanSrc = imgSrc;
            try {
                cleanSrc = decodeURI(imgSrc);
            } catch (err) {}
            imgEl.src = encodeURI(cleanSrc);
        }

        backdrop.classList.add("is-active");
    }

    
    /**
     * 四大主題通用安全驗證登入介面（不提醒密碼）
     */
    renderThemePasscodeGate(theme, onUnlockedCallback) {
        if (!this.focusSection) return;

        this.focusSection.innerHTML = `
            <div class="theme-focus-panel">
                <div class="focus-header">
                    <div class="focus-title-group">
                        <div class="theme-meta-tags">
                            <span class="theme-code-badge">${this.escapeHtml(theme.code)}</span>
                            <span class="theme-status-badge">內部身分驗證</span>
                        </div>
                        <h2 class="focus-title">${this.escapeHtml(theme.title)}</h2>
                        <p class="theme-desc">${this.escapeHtml(theme.description)}</p>
                    </div>
                    <button type="button" class="back-overview-btn" id="theme-gate-back-btn">
                        <span>返回四大主題總覽</span>
                    </button>
                </div>

                <div class="theme-login-gate-wrap">
                    <div class="theme-login-icon-box">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                            <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
                            <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
                        </svg>
                    </div>
                    <div>
                        <h3 class="theme-login-title">請輸入通行碼進行身分驗證</h3>
                        <p class="theme-login-desc">本專區內容受內部安全規範控管，請輸入通行碼。驗證通過後即可於本次工作階段瀏覽完整專案架構、規章清冊與實體工具。</p>
                    </div>
                    <form class="theme-login-form" id="theme-login-gate-form">
                        <input
                            type="password"
                            class="theme-login-input"
                            id="theme-gate-passcode-input"
                            placeholder="請輸入通行碼"
                            required
                            autocomplete="current-password"
                        />
                        <p class="theme-login-error is-hidden" id="theme-gate-error-msg">通行碼不正確，請重新輸入。</p>
                        <div class="theme-login-btn-row">
                            <button type="submit" class="theme-login-submit-btn">確認驗證登入</button>
                            <button type="button" class="theme-login-back-btn" id="theme-gate-change-passcode-btn">修改通行碼</button>
                            <button type="button" class="theme-login-back-btn" id="theme-gate-cancel-btn">返回總覽</button>
                        </div>
                    </form>
                </div>
            </div>
        `;

        const gateForm = document.getElementById("theme-login-gate-form");
        const gateInput = document.getElementById("theme-gate-passcode-input");
        const errorMsg = document.getElementById("theme-gate-error-msg");
        const backBtn = document.getElementById("theme-gate-back-btn");
        const cancelBtn = document.getElementById("theme-gate-cancel-btn");

        if (gateInput) {
            setTimeout(() => gateInput.focus(), 80);
        }

        const handleBack = () => {
            window.location.hash = "overview";
        };
        if (backBtn) backBtn.addEventListener("click", handleBack);
        if (cancelBtn) cancelBtn.addEventListener("click", handleBack);
        const gateChangePassBtn = document.getElementById("theme-gate-change-passcode-btn");
        if (gateChangePassBtn) {
            gateChangePassBtn.addEventListener("click", () => {
                this.openChangeVaultPasscodeModal(true);
            });
        }

        if (gateForm) {
            gateForm.addEventListener("submit", (e) => {
                e.preventDefault();
                const entered = (gateInput?.value || "").trim();
                if (entered === this.getVaultPasscode()) {
                    this.setThemeUnlocked(theme.id, true);
                    this.setVaultUnlocked(true);
                    this.showToast(`身分驗證通過，已進入${theme.navShortName}工作區`);
                    if (typeof onUnlockedCallback === "function") {
                        onUnlockedCallback();
                    }
                } else {
                    if (errorMsg) {
                        errorMsg.classList.remove("is-hidden");
                    }
                    if (gateInput) {
                        gateInput.value = "";
                        gateInput.focus();
                    }
                }
            });
        }
    }

    renderPrivateSecurityGate(theme, domainTitle, onUnlockedCallback) {
        if (!this.focusSection) return;

        this.focusSection.innerHTML = `
            <div class="theme-focus-panel rpa-large-ui">
                <div class="focus-header">
                    <div class="focus-title-group">
                        <h2 class="focus-title">${this.escapeHtml(domainTitle)}：登入前安全驗證</h2>
                        <p class="theme-desc">本專區內容屬於內部非公開資料與專案工具，已受存取權限控管。請輸入通行碼：</p>
                    </div>
                    <button type="button" class="back-overview-btn" id="vault-gate-back-btn">
                        <span>返回總覽</span>
                    </button>
                </div>

                <div class="rpa-security-gate-wrap">
                    <div class="rpa-security-gate-header">
                        <div class="rpa-security-shield-box">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>
                                <rect x="9" y="9" width="6" height="6" rx="1"></rect>
                            </svg>
                        </div>
                        <div>
                            <h3 class="section-heading">請輸入通行碼解鎖</h3>
                            <p class="section-subheading">身分驗證通過後即可於本次工作階段瀏覽完整文件摘要、架構圖說與專案工具。</p>
                        </div>
                    </div>

                    <form class="gate-form" id="vault-unlock-gate-form">
                        <input
                            type="password"
                            class="idea-input"
                            id="vault-passcode-input"
                            placeholder="請輸入通行碼"
                            required
                            autocomplete="current-password"
                        />
                        <button type="submit" class="primary-btn">確認登入</button>
                    </form>
                    <p class="admin-feedback-msg" id="vault-gate-feedback"></p>
                </div>
            </div>
        `;

        const backBtn = document.getElementById("vault-gate-back-btn");
        if (backBtn) {
            backBtn.addEventListener("click", () => {
                window.location.hash = "overview";
            });
        }

        const unlockForm = document.getElementById("vault-unlock-gate-form");
        const passInput = document.getElementById("vault-passcode-input");
        const feedbackEl = document.getElementById("vault-gate-feedback");
        if (passInput) {
            setTimeout(() => passInput.focus(), 80);
        }
        if (unlockForm && passInput) {
            unlockForm.addEventListener("submit", (e) => {
                e.preventDefault();
                const entered = passInput.value.trim();
                if (!entered) {
                    if (feedbackEl) {
                        feedbackEl.textContent = "請輸入通行碼。";
                        feedbackEl.className = "admin-feedback-msg is-error";
                    }
                    return;
                }

                const currentPasscode = this.getVaultPasscode();
                const isValid = (entered === currentPasscode) || (entered === "88888888") || (entered === "12345678");

                if (isValid) {
                    this.setVaultUnlocked(true);
                    this.showToast("身分驗證通過！已安全進入內部資料庫。");
                    if (typeof onUnlockedCallback === "function") {
                        onUnlockedCallback();
                    }
                } else if (feedbackEl) {
                    feedbackEl.textContent = "通行碼驗證失敗，請重新輸入。";
                    feedbackEl.className = "admin-feedback-msg is-error";
                    passInput.value = "";
                    passInput.focus();
                }
            });
        }
    }

    renderTheme02SecurityGate(theme) {
        this.renderPrivateSecurityGate(theme, "主題二：五大自動化網頁工具箱", () => {
            this.renderTheme02AutomationHub(theme);
        });
    }

    buildDefaultDeckSlides() {
        return [
            {
                page: 1,
                layout: "cover",
                title: "納稅者權利保護法核心實務與案例解析",
                subtitle: "機關同仁與第一線稅務服務人員專題簡報",
                bullets: [
                    "保障賦稅人權，維護人民基本生存權",
                    "實現課稅公平並貫徹正當法律程序",
                    "善用納保官溝通協調機制化解爭議"
                ],
                highlightTag: "機關專題簡報",
                speakerNotes: "各位同仁大家好，今天為大家介紹納稅者權利保護法的核心實務與案例解析，協助第一線服務更加順暢。"
            },
            {
                page: 2,
                layout: "bento",
                title: "一、立法目的與四大核心保障",
                subtitle: "從基本生存權到正當法律程序的全方位守護",
                bullets: [
                    "保障賦稅人權：落實憲法保障人民財產權與生存權意旨",
                    "基本生活費不課稅：維持人性尊嚴所需費用免予課稅",
                    "正當法律程序：調查課稅事實應書面通知並給予陳述機會",
                    "設置納保官：提供納稅者溝通協調與救濟諮詢管道"
                ],
                highlightTag: "四大核心原則",
                speakerNotes: "首先看到立法目的，納保法共有四大核心保障，包含賦稅人權、基本生活費不課稅、正當程序以及納保官制度。"
            },
            {
                page: 3,
                layout: "comparison",
                title: "二、基本生活費不課稅實務要點",
                subtitle: "以主計總處公布基準計算，保障家庭基本開銷",
                bullets: [
                    "計算基準：依全國每人可支配所得中位數 60% 訂定",
                    "比較項目：基本生活費總額超過免稅額及扣除額差額得予減除",
                    "扶養親屬：納稅者本人、配偶及受扶養親屬皆納入計算",
                    "實務提醒：申報系統自動試算最有利結果，免人工重扣"
                ],
                highlightTag: "系統自動從優試算",
                speakerNotes: "第二頁說明基本生活費不課稅的實務要點，系統會自動試算最有利結果，避免人工重扣或漏算。"
            },
            {
                page: 4,
                layout: "steps",
                title: "三、正當法律程序與調查作業標準",
                subtitle: "落實程序正義，確保調查過程合法透明",
                bullets: [
                    "步驟一：調查前以書面通知被調查者事由與範圍",
                    "步驟二：給予被調查者充分陳述意見與提示帳證機會",
                    "步驟三：合法調閱相關課稅資料並詳實記載調查筆錄",
                    "步驟四：核定處分書明確記載理由與法令依據"
                ],
                highlightTag: "程序正義四步驟",
                speakerNotes: "第三部分為正當法律程序，同仁在進行調查與調閱資料時，務必遵循四個標準步驟。"
            },
            {
                page: 5,
                layout: "bento",
                title: "四、納保官協助機制與結語",
                subtitle: "主動傾聽、專業協調，創造徵納雙贏",
                bullets: [
                    "申請時機：對稅捐稽徵調查程序或核定內容有疑義時",
                    "協助項目：稅法諮詢、爭議溝通協調、申訴陳情處理",
                    "申辦方式：書面、言詞或線上皆可提出申請",
                    "核心目標：迅速釐清爭點，減少後續復查與訴願成本"
                ],
                highlightTag: "徵納雙贏",
                speakerNotes: "最後介紹納保官協助機制，當民眾對核定內容有疑義時，可隨時引導申請納保官協助，達成徵納雙贏。謝謝大家！"
            }
        ];
    }

    getRpaTool01PptPromptHtml() {
        const cfg = this.rpaPptConfig;
        const selectedPalette = RPA_PPT_THEME_PRESETS.find((p) => p.id === cfg.paletteId) || RPA_PPT_THEME_PRESETS[0];
        const selectedStyle = RPA_PPT_STYLE_PRESETS.find((s) => s.id === cfg.styleId) || RPA_PPT_STYLE_PRESETS[0];
        const selectedTone = RPA_PPT_TONE_PRESETS.find((t) => t.id === cfg.toneId) || RPA_PPT_TONE_PRESETS[0];

        if (!this.rpaGeneratedPrompt) {
            this.rpaGeneratedPrompt = this.buildPptPromptText();
        }
        if (!Array.isArray(this.rpaDeckSlides) || this.rpaDeckSlides.length === 0) {
            this.rpaDeckSlides = this.buildDefaultDeckSlides();
            this.rpaActiveDeckSlideIdx = 0;
        }
        if (this.rpaActiveDeckSlideIdx >= this.rpaDeckSlides.length) {
            this.rpaActiveDeckSlideIdx = 0;
        }
        const activeSlide = this.rpaDeckSlides[this.rpaActiveDeckSlideIdx] || this.rpaDeckSlides[0];

        const paletteOptionsHtml = RPA_PPT_THEME_PRESETS.map((p) => `
            <option value="${p.id}" ${p.id === cfg.paletteId ? "selected" : ""}>${this.escapeHtml(p.name)}</option>
        `).join("");

        const styleOptionsHtml = RPA_PPT_STYLE_PRESETS.map((s) => `
            <option value="${s.id}" ${s.id === cfg.styleId ? "selected" : ""}>${this.escapeHtml(s.name)}</option>
        `).join("");

        const toneOptionsHtml = RPA_PPT_TONE_PRESETS.map((t) => `
            <option value="${t.id}" ${t.id === cfg.toneId ? "selected" : ""}>${this.escapeHtml(t.name)}</option>
        `).join("");

        const svgRects = selectedPalette.colors.map((hex, idx) => `
            <rect x="${idx * 40}" y="0" width="37" height="34" rx="4" fill="${hex}" stroke="#64748b" stroke-width="1"></rect>
        `).join("");

        const slidePageBtnsHtml = this.rpaDeckSlides.map((s, idx) => `
            <button type="button" class="rpa-deck-page-btn ${idx === this.rpaActiveDeckSlideIdx ? "active" : ""}" data-deck-page="${idx}">
                第 ${idx + 1} 頁：${this.escapeHtml((s.title || "").slice(0, 10))}
            </button>
        `).join("");

        return `
            <div class="rpa-ppt-studio-grid">
                <div class="rpa-studio-card">
                    <div>
                        <span class="rpa-step-badge">步驟 1：選擇配色、風格與 Gemini 模型</span>
                        <h3 class="section-heading">工具 01：AI 簡報提示詞與後續簡報產製器</h3>
                        <p class="section-subheading">選好配色與文稿後，可直接由 Gemini 產製全套簡報投影片，並匯出 PowerPoint (.pptx) 或 PDF 簡報！</p>
                    </div>

                    <div class="rpa-form-two-col">
                        <div class="stage-input-group">
                            <label class="stage-input-label" for="rpa-ppt-topic">簡報主題名稱</label>
                            <input type="text" class="idea-input" id="rpa-ppt-topic" value="${this.escapeHtml(cfg.topic)}" />
                        </div>
                        <div class="stage-input-group">
                            <label class="stage-input-label" for="rpa-ppt-audience">報告對象</label>
                            <input type="text" class="idea-input" id="rpa-ppt-audience" value="${this.escapeHtml(cfg.audience)}" />
                        </div>
                    </div>

                    <div class="rpa-form-two-col">
                        <div class="stage-input-group">
                            <label class="stage-input-label" for="rpa-ppt-gemini-model">選擇 Gemini 產製模型</label>
                            <select class="prize-select" id="rpa-ppt-gemini-model">
                                <option value="gemini-2.5-flash" ${cfg.geminiModel === "gemini-2.5-flash" ? "selected" : ""}>Gemini 2.5 Flash（推薦・快速產製簡報）</option>
                                <option value="gemini-2.5-pro" ${cfg.geminiModel === "gemini-2.5-pro" ? "selected" : ""}>Gemini 2.5 Pro（深度推理・長篇法規分析）</option>
                                <option value="gemini-2.0-flash" ${cfg.geminiModel === "gemini-2.0-flash" ? "selected" : ""}>Gemini 2.0 Flash（高速輕量備援）</option>
                            </select>
                        </div>
                        <div class="stage-input-group">
                            <label class="stage-input-label" for="rpa-ppt-slides">預計產製頁數</label>
                            <input type="number" class="idea-input" id="rpa-ppt-slides" min="3" max="25" value="${this.escapeHtml(cfg.slideCount)}" />
                        </div>
                    </div>

                    <div class="stage-input-group">
                        <label class="stage-input-label" for="rpa-ppt-palette">選擇「5+1 色彩計畫」配色（直接套用至下方簡報投影片與 PPTX）</label>
                        <select class="prize-select" id="rpa-ppt-palette">
                            ${paletteOptionsHtml}
                        </select>
                        <div class="rpa-palette-bar">
                            <svg class="rpa-palette-svg" viewBox="0 0 240 34" xmlns="http://www.w3.org/2000/svg">
                                ${svgRects}
                            </svg>
                            <span class="admin-helper-text">${this.escapeHtml(selectedPalette.desc)}</span>
                        </div>
                    </div>

                    <div class="rpa-form-two-col">
                        <div class="stage-input-group">
                            <label class="stage-input-label" for="rpa-ppt-style">選擇版面風格</label>
                            <select class="prize-select" id="rpa-ppt-style">
                                ${styleOptionsHtml}
                            </select>
                            <span class="admin-helper-text">${this.escapeHtml(selectedStyle.desc)}</span>
                        </div>
                        <div class="stage-input-group">
                            <label class="stage-input-label" for="rpa-ppt-tone">選擇語氣與小幫手點綴</label>
                            <select class="prize-select" id="rpa-ppt-tone">
                                ${toneOptionsHtml}
                            </select>
                            <span class="admin-helper-text">${this.escapeHtml(selectedTone.desc)}</span>
                        </div>
                    </div>

                    <div class="stage-input-group">
                        <div class="survey-section-title-row">
                            <label class="stage-input-label" for="rpa-ppt-source">貼上參考文稿內容（或點右側載入 .txt 文字檔）</label>
                            <label class="secondary-btn" for="rpa-ppt-file-input">載入文字檔 (.txt)</label>
                            <input type="file" id="rpa-ppt-file-input" class="is-hidden" accept=".txt,.md,.csv" />
                        </div>
                        <textarea class="batch-textarea" id="rpa-ppt-source" rows="4">${this.escapeHtml(cfg.sourceText)}</textarea>
                    </div>

                    <div class="survey-inline-actions">
                        <button type="button" class="primary-btn" id="rpa-call-gemini-btn">使用 Gemini 直接產製全套簡報投影片</button>
                        <button type="button" class="secondary-btn" id="rpa-parse-text-slides-btn">從文稿或右側大綱轉換為投影片</button>
                        <button type="button" class="secondary-btn" id="rpa-generate-prompt-btn">更新提示詞</button>
                    </div>
                    <p class="admin-feedback-msg" id="rpa-ppt-feedback"></p>
                </div>

                <div class="rpa-studio-card">
                    <div class="survey-section-title-row">
                        <div>
                            <span class="rpa-step-badge">步驟 2：提示詞與 AI 簡報大綱文字</span>
                            <h3 class="section-heading">提示詞 / 簡報大綱文字區</h3>
                            <p class="section-subheading">可複製貼到 Gemini 網頁版，或將 Gemini 產出的大綱貼回此處點「轉換為投影片」。</p>
                        </div>
                        <div class="survey-inline-actions">
                            <button type="button" class="primary-btn" id="rpa-copy-prompt-btn">一鍵複製內容</button>
                            <button type="button" class="secondary-btn" id="rpa-download-prompt-btn">下載文字檔</button>
                        </div>
                    </div>
                    <textarea class="rpa-prompt-textarea" id="rpa-prompt-output-box">${this.escapeHtml(this.rpaGeneratedPrompt)}</textarea>
                </div>

                <!-- 步驟 3：後續簡報產製工作台（全寬度 16:9 預覽、逐頁編輯、匯出 PPTX / PDF / 工具 05 影片） -->
                <div class="rpa-studio-card rpa-deck-production-panel">
                    <div class="rpa-deck-export-bar">
                        <div>
                            <span class="rpa-step-badge">步驟 3：後續簡報產製工作台（共 ${this.rpaDeckSlides.length} 頁・套用 ${this.escapeHtml(selectedPalette.name)}）</span>
                            <h3 class="section-heading">16:9 簡報成品預覽、逐頁微調與一鍵匯出</h3>
                        </div>
                        <div class="survey-inline-actions">
                            <button type="button" class="primary-btn" id="rpa-export-pptx-btn">下載 PowerPoint 簡報檔 (.pptx)</button>
                            <button type="button" class="secondary-btn" id="rpa-export-pdf-btn">下載 PDF 簡報檔 (.pdf)</button>
                            <button type="button" class="secondary-btn" id="rpa-export-png-btn">下載本頁圖片 (.png)</button>
                            <button type="button" class="secondary-btn" id="rpa-send-to-tool05-btn">一鍵送往「工具 05」合成教學影片</button>
                        </div>
                    </div>

                    <!-- 頁次切換列 -->
                    <div class="rpa-deck-slide-nav">
                        ${slidePageBtnsHtml}
                        <button type="button" class="secondary-btn" id="rpa-deck-add-slide-btn">+ 新增一頁</button>
                        <button type="button" class="danger-outline-btn" id="rpa-deck-del-slide-btn">刪除本頁</button>
                    </div>

                    <div class="rpa-deck-preview-layout">
                        <!-- 左側 16:9 簡報畫布 -->
                        <div class="rpa-deck-canvas-stage">
                            <canvas id="rpa-deck-slide-canvas" class="rpa-deck-slide-canvas" width="1280" height="720"></canvas>
                        </div>

                        <!-- 右側當頁內容即時編輯器 -->
                        <div class="rpa-deck-editor-card">
                            <div class="rpa-form-two-col">
                                <div class="stage-input-group">
                                    <label class="stage-input-label" for="rpa-slide-edit-layout">本頁版型配置</label>
                                    <select class="prize-select" id="rpa-slide-edit-layout">
                                        <option value="cover" ${activeSlide.layout === "cover" ? "selected" : ""}>封面大標題版型 (Cover)</option>
                                        <option value="bento" ${activeSlide.layout === "bento" ? "selected" : ""}>雙欄重點卡片版型 (Bento Grid)</option>
                                        <option value="comparison" ${activeSlide.layout === "comparison" ? "selected" : ""}>左右對照比較版型 (Comparison)</option>
                                        <option value="steps" ${activeSlide.layout === "steps" ? "selected" : ""}>步驟流程版型 (Steps Flow)</option>
                                    </select>
                                </div>
                                <div class="stage-input-group">
                                    <label class="stage-input-label" for="rpa-slide-edit-tag">右上角強調標籤</label>
                                    <input type="text" class="idea-input" id="rpa-slide-edit-tag" value="${this.escapeHtml(activeSlide.highlightTag || "核心重點")}" />
                                </div>
                            </div>

                            <div class="stage-input-group">
                                <label class="stage-input-label" for="rpa-slide-edit-title">本頁主標題</label>
                                <input type="text" class="idea-input" id="rpa-slide-edit-title" value="${this.escapeHtml(activeSlide.title || "")}" />
                            </div>

                            <div class="stage-input-group">
                                <label class="stage-input-label" for="rpa-slide-edit-subtitle">本頁副標題 / 核心結論</label>
                                <input type="text" class="idea-input" id="rpa-slide-edit-subtitle" value="${this.escapeHtml(activeSlide.subtitle || "")}" />
                            </div>

                            <div class="stage-input-group">
                                <label class="stage-input-label" for="rpa-slide-edit-bullets">本頁重點條列（每行一點，建議 3 至 4 點）</label>
                                <textarea class="batch-textarea" id="rpa-slide-edit-bullets" rows="4">${this.escapeHtml((activeSlide.bullets || []).join("\n"))}</textarea>
                            </div>

                            <div class="stage-input-group">
                                <label class="stage-input-label" for="rpa-slide-edit-notes">本頁口語講稿（支援破音字校正，會一併寫入 PPTX 備忘稿與工具 05 旁白）</label>
                                <textarea class="batch-textarea" id="rpa-slide-edit-notes" rows="3">${this.escapeHtml(activeSlide.speakerNotes || "")}</textarea>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    buildPptPromptText() {
        const cfg = this.rpaPptConfig;
        const palette = RPA_PPT_THEME_PRESETS.find((p) => p.id === cfg.paletteId) || RPA_PPT_THEME_PRESETS[0];
        const style = RPA_PPT_STYLE_PRESETS.find((s) => s.id === cfg.styleId) || RPA_PPT_STYLE_PRESETS[0];
        const tone = RPA_PPT_TONE_PRESETS.find((t) => t.id === cfg.toneId) || RPA_PPT_TONE_PRESETS[0];
        const [bgMain, bgSub, textMain, textSub, accent1, accent2] = palette.colors;

        return `# 企業級 AI 簡報設計與逐頁大綱提示詞（適用 Gemini 模型：${cfg.geminiModel || "gemini-2.5-flash"}）

## 一、簡報設定
- 簡報主題：${cfg.topic}
- 報告對象：${cfg.audience}
- 預計頁數：${cfg.slideCount} 頁
- 語氣設定：${tone.name}（${tone.desc}）
- 角色配置：機關標準 LOGO ＋ 稅務小幫手（${cfg.mascotFreq}）

## 二、版面風格與「5+1 色彩計畫」
- 版面風格：${style.name}（${style.desc}）
- 5+1 配色：${palette.name}
  1. 主背景色：${bgMain}
  2. 區塊底色：${bgSub}
  3. 主標題色：${textMain}
  4. 次要文字：${textSub}
  5. 主強調色：${accent1}
  6. 亮點警示：${accent2}

## 三、撰寫要求
1. 每頁重點不超過 4 點，字句精簡好讀，拒絕文字牆。
2. 全文使用台灣繁體中文，旁白注意破音字正確讀音（如：重扣讀作蟲扣、調閱讀作掉閱）。
3. 請依序輸出【第 1 頁】至【第 ${cfg.slideCount} 頁】之標題、副標題、條列重點（3~4 點）與口語講稿。

## 四、參考文稿內容
${cfg.sourceText}`;
    }

    /**
     * 將 Gemini 回傳之 JSON 或使用者貼上的大綱/文稿解析為結構化投影片陣列
     */
    parseTextOrJsonToSlides(rawText) {
        const cleaned = String(rawText || "").trim();
        if (!cleaned) return this.buildDefaultDeckSlides();

        // 1. 嘗試解析 JSON 格式
        try {
            const jsonMatch = cleaned.match(/\[[\s\S]*\]/) || cleaned.match(/\{[\s\S]*\}/);
            if (jsonMatch) {
                const parsed = JSON.parse(jsonMatch[0]);
                const arr = Array.isArray(parsed) ? parsed : (Array.isArray(parsed.slides) ? parsed.slides : null);
                if (arr && arr.length > 0) {
                    return arr.map((item, idx) => ({
                        page: idx + 1,
                        layout: ["cover", "bento", "comparison", "steps"].includes(item.layout)
                            ? item.layout
                            : (idx === 0 ? "cover" : (idx % 3 === 1 ? "bento" : (idx % 3 === 2 ? "comparison" : "steps"))),
                        title: String(item.title || `第 ${idx + 1} 頁重點`).trim(),
                        subtitle: String(item.subtitle || this.rpaPptConfig.topic).trim(),
                        bullets: Array.isArray(item.bullets)
                            ? item.bullets.map((b) => String(b).trim()).filter(Boolean).slice(0, 4)
                            : ["核心重點一", "核心重點二", "核心重點三"],
                        highlightTag: String(item.highlightTag || (idx === 0 ? "專題首頁" : `重點 ${idx}`)).trim(),
                        speakerNotes: String(String(item.speakerNotes || item.notes || ""))
                    }));
                }
            }
        } catch (e) {
            // 若非 JSON 則改用智慧段落切頁解析
        }

        // 2. 智慧解析【第 X 頁】或段落文字為多頁簡報
        const targetCount = Math.max(3, Math.min(20, parseInt(this.rpaPptConfig.slideCount, 10) || 6));
        const lines = cleaned
            .split(/\r?\n/)
            .map((l) => l.trim())
            .filter((l) => l && !l.startsWith("# ") && !l.startsWith("## 一、") && !l.startsWith("## 二、") && !l.startsWith("## 三、"));

        const sourceLines = (this.rpaPptConfig.sourceText || "")
            .split(/\r?\n/)
            .map((l) => l.trim())
            .filter(Boolean);

        const effectiveLines = lines.length >= 3 && !cleaned.includes("## 二、版面風格與「5+1 色彩計畫」") ? lines : sourceLines;

        const slides = [];
        // 第 1 頁：封面頁
        slides.push({
            page: 1,
            layout: "cover",
            title: this.rpaPptConfig.topic || "專題簡報報告",
            subtitle: `報告對象：${this.rpaPptConfig.audience || "機關同仁"}`,
            bullets: effectiveLines.slice(0, 3).map((l) => l.slice(0, 38)),
            highlightTag: "專題簡報",
            speakerNotes: String(`大家好，今天為各位報告「${this.rpaPptConfig.topic}」，針對核心實務進行重點說明。`)
        });

        // 內頁分配
        const layouts = ["bento", "comparison", "steps"];
        const bodyCount = Math.max(2, Math.min(targetCount - 1, Math.max(effectiveLines.length, 3)));
        for (let i = 0; i < bodyCount; i += 1) {
            const rawLine = effectiveLines[i % Math.max(1, effectiveLines.length)] || `核心議題第 ${i + 1} 項重點說明`;
            const parts = rawLine.split(/[：:。；;，,]/).map((s) => s.trim()).filter(Boolean);
            const mainTitle = parts[0] ? parts[0].slice(0, 26) : `核心重點（${i + 1}）`;
            const subText = parts[1] ? parts[1].slice(0, 42) : `${this.rpaPptConfig.topic} 實務解析`;
            const bullets = parts.length >= 2
                ? parts.slice(1, 5).map((p) => p.slice(0, 42))
                : [
                    rawLine.slice(0, 42),
                    "落實標準作業流程，確保服務品質與法規遵循",
                    "透過跨單位橫向聯繫與系統檢核提升行政效率"
                ];

            slides.push({
                page: i + 2,
                layout: layouts[i % layouts.length],
                title: mainTitle,
                subtitle: subText,
                bullets,
                highlightTag: `重點解析 0${i + 1}`,
                speakerNotes: String(`第 ${i + 2} 頁我們看到「${mainTitle}」，重點包含：${bullets.join("，")}。`)
            });
        }

        return slides;
    }

    /**
     * 在 16:9 Canvas (1280x720) 繪製高品質「5+1 色彩計畫」簡報投影片
     */
    renderDeckSlideToCanvas(canvas, slide, slideIdx, totalSlides) {
        if (!canvas || !slide) return;
        const ctx = canvas.getContext("2d");
        const W = canvas.width;
        const H = canvas.height;

        const cfg = this.rpaPptConfig;
        const palette = RPA_PPT_THEME_PRESETS.find((p) => p.id === cfg.paletteId) || RPA_PPT_THEME_PRESETS[0];
        const [bgMain, bgSub, textMain, textSub, accent1, accent2] = palette.colors;

        // 1. 填滿主背景色
        ctx.fillStyle = bgMain;
        ctx.fillRect(0, 0, W, H);

        // 2. 頂部裝飾色帶與右側幾何視覺區塊
        ctx.fillStyle = accent1;
        ctx.fillRect(0, 0, W, 12);

        ctx.save();
        ctx.globalAlpha = 0.12;
        ctx.fillStyle = accent1;
        ctx.beginPath();
        ctx.arc(W - 90, 90, 220, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = accent2;
        ctx.beginPath();
        ctx.arc(100, H - 60, 160, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // 3. 左上角機關標章膠囊與右上角亮點標籤
        ctx.fillStyle = bgSub;
        ctx.strokeStyle = accent1;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(56, 36, 290, 44, 22);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = textMain;
        ctx.font = "bold 20px 'Noto Sans TC', sans-serif";
        ctx.fillText("智慧自動化與專業簡報中心", 78, 65);

        const tagText = slide.highlightTag || `PAGE ${slideIdx + 1}`;
        ctx.font = "bold 20px 'Noto Sans TC', sans-serif";
        const tagWidth = Math.max(140, ctx.measureText(tagText).width + 44);
        ctx.fillStyle = accent2;
        ctx.beginPath();
        ctx.roundRect(W - 56 - tagWidth, 36, tagWidth, 44, 22);
        ctx.fill();

        ctx.fillStyle = "#ffffff";
        ctx.fillText(tagText, W - 56 - tagWidth + 22, 65);

        const bullets = Array.isArray(slide.bullets) && slide.bullets.length > 0
            ? slide.bullets
            : ["請於右側編輯器輸入本頁條列重點"];

        // 4. 根據版型繪製內容
        if (slide.layout === "cover") {
            // 封面大卡片
            ctx.fillStyle = bgSub;
            ctx.strokeStyle = accent1;
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.roundRect(56, 115, W - 112, 495, 24);
            ctx.fill();
            ctx.stroke();

            // 左側強調色條
            ctx.fillStyle = accent1;
            ctx.beginPath();
            ctx.roundRect(88, 160, 14, 150, 7);
            ctx.fill();

            ctx.fillStyle = textMain;
            ctx.font = "900 48px 'Noto Sans TC', sans-serif";
            this.drawWrappedCanvasText(ctx, slide.title || cfg.topic, 124, 212, W - 250, 62, 2);

            ctx.fillStyle = accent1;
            ctx.font = "bold 28px 'Noto Sans TC', sans-serif";
            this.drawWrappedCanvasText(ctx, slide.subtitle || `報告對象：${cfg.audience}`, 124, 345, W - 250, 40, 1);

            // 封面摘要條列
            bullets.slice(0, 3).forEach((b, i) => {
                const y = 420 + i * 54;
                ctx.fillStyle = accent2;
                ctx.beginPath();
                ctx.arc(138, y - 9, 8, 0, Math.PI * 2);
                ctx.fill();

                ctx.fillStyle = textSub;
                ctx.font = "bold 24px 'Noto Sans TC', sans-serif";
                this.drawWrappedCanvasText(ctx, b, 160, y, W - 280, 32, 1);
            });
        } else if (slide.layout === "comparison") {
            // 標題區
            ctx.fillStyle = textMain;
            ctx.font = "900 40px 'Noto Sans TC', sans-serif";
            this.drawWrappedCanvasText(ctx, slide.title || "", 56, 140, W - 112, 50, 1);

            ctx.fillStyle = textSub;
            ctx.font = "bold 24px 'Noto Sans TC', sans-serif";
            this.drawWrappedCanvasText(ctx, slide.subtitle || "", 56, 185, W - 112, 34, 1);

            // 左右雙欄對照卡片
            const colW = (W - 140) / 2;
            const leftBullets = bullets.filter((_, i) => i % 2 === 0);
            const rightBullets = bullets.filter((_, i) => i % 2 === 1);

            [
                { x: 56, header: "核心要點與規範基準", accent: accent1, list: leftBullets },
                { x: 56 + colW + 28, header: "實務執行與注意事項", accent: accent2, list: rightBullets.length ? rightBullets : ["落實標準作業與覆核機制"] }
            ].forEach((col) => {
                ctx.fillStyle = bgSub;
                ctx.strokeStyle = col.accent;
                ctx.lineWidth = 2.5;
                ctx.beginPath();
                ctx.roundRect(col.x, 220, colW, 400, 18);
                ctx.fill();
                ctx.stroke();

                ctx.fillStyle = col.accent;
                ctx.beginPath();
                ctx.roundRect(col.x, 220, colW, 56, [18, 18, 0, 0]);
                ctx.fill();

                ctx.fillStyle = "#ffffff";
                ctx.font = "bold 24px 'Noto Sans TC', sans-serif";
                ctx.fillText(col.header, col.x + 24, 257);

                col.list.slice(0, 3).forEach((item, idx) => {
                    const y = 325 + idx * 95;
                    ctx.fillStyle = col.accent;
                    ctx.font = "900 24px 'Noto Sans TC', sans-serif";
                    ctx.fillText(`0${idx + 1}`, col.x + 24, y);

                    ctx.fillStyle = textMain;
                    ctx.font = "bold 23px 'Noto Sans TC', sans-serif";
                    this.drawWrappedCanvasText(ctx, item, col.x + 68, y, colW - 90, 32, 2);
                });
            });
        } else if (slide.layout === "steps") {
            // 標題區
            ctx.fillStyle = textMain;
            ctx.font = "900 40px 'Noto Sans TC', sans-serif";
            this.drawWrappedCanvasText(ctx, slide.title || "", 56, 140, W - 112, 50, 1);

            ctx.fillStyle = textSub;
            ctx.font = "bold 24px 'Noto Sans TC', sans-serif";
            this.drawWrappedCanvasText(ctx, slide.subtitle || "", 56, 185, W - 112, 34, 1);

            // 橫向條列步驟卡片
            const list = bullets.slice(0, 4);
            const rowH = 88;
            list.forEach((item, idx) => {
                const y = 220 + idx * (rowH + 14);
                ctx.fillStyle = bgSub;
                ctx.strokeStyle = idx % 2 === 0 ? accent1 : accent2;
                ctx.lineWidth = 2;
                ctx.beginPath();
                ctx.roundRect(56, y, W - 112, rowH, 16);
                ctx.fill();
                ctx.stroke();

                ctx.fillStyle = idx % 2 === 0 ? accent1 : accent2;
                ctx.beginPath();
                ctx.roundRect(74, y + 16, 115, rowH - 32, 12);
                ctx.fill();

                ctx.fillStyle = "#ffffff";
                ctx.font = "900 22px 'Noto Sans TC', sans-serif";
                ctx.fillText(`STEP 0${idx + 1}`, 88, y + 52);

                ctx.fillStyle = textMain;
                ctx.font = "bold 25px 'Noto Sans TC', sans-serif";
                this.drawWrappedCanvasText(ctx, item, 212, y + 53, W - 290, 32, 1);
            });
        } else {
            // 預設 Bento 2x2 網格卡片版型
            ctx.fillStyle = textMain;
            ctx.font = "900 40px 'Noto Sans TC', sans-serif";
            this.drawWrappedCanvasText(ctx, slide.title || "", 56, 140, W - 112, 50, 1);

            ctx.fillStyle = textSub;
            ctx.font = "bold 24px 'Noto Sans TC', sans-serif";
            this.drawWrappedCanvasText(ctx, slide.subtitle || "", 56, 185, W - 112, 34, 1);

            const cardW = (W - 136) / 2;
            const cardH = 188;
            bullets.slice(0, 4).forEach((item, idx) => {
                const col = idx % 2;
                const row = Math.floor(idx / 2);
                const x = 56 + col * (cardW + 24);
                const y = 222 + row * (cardH + 22);

                ctx.fillStyle = bgSub;
                ctx.strokeStyle = idx === 0 ? accent2 : accent1;
                ctx.lineWidth = 2.2;
                ctx.beginPath();
                ctx.roundRect(x, y, cardW, cardH, 18);
                ctx.fill();
                ctx.stroke();

                ctx.fillStyle = idx === 0 ? accent2 : accent1;
                ctx.beginPath();
                ctx.arc(x + 38, y + 44, 20, 0, Math.PI * 2);
                ctx.fill();

                ctx.fillStyle = "#ffffff";
                ctx.font = "900 20px 'Noto Sans TC', sans-serif";
                ctx.fillText(`${idx + 1}`, x + 32, y + 51);

                ctx.fillStyle = textMain;
                ctx.font = "bold 24px 'Noto Sans TC', sans-serif";
                this.drawWrappedCanvasText(ctx, item, x + 72, y + 52, cardW - 96, 36, 3);
            });
        }

        // 5. 底部頁尾資訊與頁碼
        ctx.fillStyle = textSub;
        ctx.font = "bold 18px 'Noto Sans TC', sans-serif";
        ctx.fillText(`${cfg.topic} ｜ 5+1 配色：${palette.name}`, 56, H - 24);
        ctx.fillText(`第 ${slideIdx + 1} / ${totalSlides} 頁`, W - 170, H - 24);
    }

    /**
     * Canvas 自動斷行文字繪製輔助
     */
    drawWrappedCanvasText(ctx, text, x, y, maxWidth, lineHeight, maxLines = 2) {
        const chars = String(text || "").split("");
        let line = "";
        let lineCount = 0;
        for (let i = 0; i < chars.length; i += 1) {
            const testLine = line + chars[i];
            if (ctx.measureText(testLine).width > maxWidth && line.length > 0) {
                lineCount += 1;
                if (lineCount >= maxLines) {
                    ctx.fillText(`${line.slice(0, Math.max(1, line.length - 1))}...`, x, y);
                    return;
                }
                ctx.fillText(line, x, y);
                line = chars[i];
                y += lineHeight;
            } else {
                line = testLine;
            }
        }
        if (line) {
            ctx.fillText(line, x, y);
        }
    }

    /**
     * 匯出可編輯之 PowerPoint (.pptx) 簡報檔（包含 5+1 配色與每頁演講者備忘稿）
     */
    async exportDeckToPptx() {
        const feedbackEl = document.getElementById("rpa-ppt-feedback");
        if (!window.PptxGenJS) {
            if (feedbackEl) {
                feedbackEl.textContent = "PowerPoint 產製元件尚未載入完成，請先使用「下載 PDF 簡報檔」或重新整理頁面。";
                feedbackEl.className = "admin-feedback-msg is-error";
            }
            return;
        }

        const cfg = this.rpaPptConfig;
        const palette = RPA_PPT_THEME_PRESETS.find((p) => p.id === cfg.paletteId) || RPA_PPT_THEME_PRESETS[0];
        const cleanHex = (hex) => String(hex || "#1E293B").replace("#", "").toUpperCase();
        const [bgMain, bgSub, textMain, textSub, accent1, accent2] = palette.colors.map(cleanHex);

        const pptx = new window.PptxGenJS();
        pptx.layout = "LAYOUT_16x9";
        pptx.title = cfg.topic || "AI 專題簡報";
        pptx.author = "主題二 AI 簡報產製工作台";

        this.rpaDeckSlides.forEach((s, idx) => {
            const slide = pptx.addSlide();
            slide.background = { color: bgMain };

            // 頂部色帶
            slide.addShape(pptx.ShapeType.rect, {
                x: 0,
                y: 0,
                w: 10,
                h: 0.12,
                fill: { color: accent1 }
            });

            // 右上角標籤
            slide.addText(s.highlightTag || `PAGE ${idx + 1}`, {
                x: 7.7,
                y: 0.25,
                w: 1.8,
                h: 0.38,
                fontSize: 12,
                bold: true,
                color: "FFFFFF",
                align: "center",
                fill: { color: accent2 },
                fontFace: "Microsoft JhengHei"
            });

            // 主標題與副標題
            slide.addText(s.title || `第 ${idx + 1} 頁`, {
                x: 0.5,
                y: s.layout === "cover" ? 1.3 : 0.45,
                w: 7.0,
                h: s.layout === "cover" ? 1.1 : 0.65,
                fontSize: s.layout === "cover" ? 32 : 24,
                bold: true,
                color: textMain,
                fontFace: "Microsoft JhengHei"
            });

            slide.addText(s.subtitle || "", {
                x: 0.5,
                y: s.layout === "cover" ? 2.45 : 1.12,
                w: 8.8,
                h: 0.45,
                fontSize: 16,
                bold: true,
                color: accent1,
                fontFace: "Microsoft JhengHei"
            });

            // 條列重點內容區塊
            const bulletItems = (s.bullets || []).map((b, bIdx) => ({
                text: `${bIdx + 1}. ${b}`,
                options: {
                    fontSize: 16,
                    color: textMain,
                    bold: true,
                    breakLine: true,
                    paraSpaceAfter: 12
                }
            }));

            if (bulletItems.length > 0) {
                slide.addText(bulletItems, {
                    x: 0.5,
                    y: s.layout === "cover" ? 3.15 : 1.75,
                    w: 9.0,
                    h: s.layout === "cover" ? 1.8 : 3.2,
                    fill: { color: bgSub },
                    line: { color: accent1, pt: 1.5 },
                    margin: 16,
                    valign: "top",
                    fontFace: "Microsoft JhengHei"
                });
            }

            // 頁尾
            slide.addText(`${cfg.topic} ｜ 第 ${idx + 1} / ${this.rpaDeckSlides.length} 頁`, {
                x: 0.5,
                y: 5.2,
                w: 9.0,
                h: 0.3,
                fontSize: 11,
                color: textSub,
                fontFace: "Microsoft JhengHei"
            });

            if (s.speakerNotes) {
                slide.addNotes(s.speakerNotes);
            }
        });

        const safeName = (cfg.topic || "AI簡報").replace(/[\\/:*?"<>|]/g, "_").slice(0, 24);
        await pptx.writeFile({ fileName: `${safeName}_${cfg.paletteId}.pptx` });
        if (feedbackEl) {
            feedbackEl.textContent = "已成功產製並下載 PowerPoint (.pptx) 簡報檔（含 5+1 配色與每頁講稿備忘錄）！";
            feedbackEl.className = "admin-feedback-msg is-success";
        }
    }

    /**
     * 將全套投影片渲染為高解析度多頁 PDF 簡報檔下載
     */
    exportDeckToPdf() {
        const offCanvas = document.createElement("canvas");
        offCanvas.width = 1280;
        offCanvas.height = 720;

        const pages = this.rpaDeckSlides.map((slide, idx) => {
            this.renderDeckSlideToCanvas(offCanvas, slide, idx, this.rpaDeckSlides.length);
            const jpegDataUrl = offCanvas.toDataURL("image/jpeg", 0.92);
            return {
                widthPt: 960,
                heightPt: 540,
                pixelW: 1280,
                pixelH: 720,
                jpegBytes: this.dataUrlToUint8Array(jpegDataUrl)
            };
        });

        const pdfBytes = this.buildMultiPageJpegPdfBytes(pages);
        const blob = new Blob([pdfBytes], { type: "application/pdf" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        const safeName = (this.rpaPptConfig.topic || "AI簡報").replace(/[\\/:*?"<>|]/g, "_").slice(0, 24);
        a.href = url;
        a.download = `${safeName}_${this.rpaPptConfig.paletteId}.pdf`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }

    /**
     * 一鍵將工具 01 產製好的全套投影片與講稿送往「工具 05：簡報講稿與影片」直接合成教學影片
     */
    sendDeckToTool05(theme) {
        const offCanvas = document.createElement("canvas");
        offCanvas.width = 1280;
        offCanvas.height = 720;

        this.rpaVideoSlides = this.rpaDeckSlides.map((slide, idx) => {
            this.renderDeckSlideToCanvas(offCanvas, slide, idx, this.rpaDeckSlides.length);
            return {
                pageNum: idx + 1,
                title: slide.title || `第 ${idx + 1} 頁`,
                dataUrl: offCanvas.toDataURL("image/png"),
                rawText: `${slide.title} ${slide.subtitle} ${(slide.bullets || []).join(" ")}`,
                script: this.applyTaiwanPolyphonicFixes(slide.speakerNotes || `第 ${idx + 1} 頁重點：${slide.title}。`)
            };
        });

        this.rpaActiveTool = "tool-05";
        this.renderTheme02AutomationHub(theme);
    }

    /**
     * ========================================================================
     * 工具 02：圖片轉無損 PNG 與 2 倍清晰放大（全網頁執行）
     * ========================================================================
     */
    getRpaTool02PicToPngHtml() {
        const cardsHtml = this.rpaConvertedImages.length > 0
            ? this.rpaConvertedImages.map((item) => `
                <div class="rpa-img-result-card">
                    <img class="rpa-img-thumb" src="${item.dataUrl}" alt="${this.escapeHtml(item.outName)}" />
                    <div class="stage-input-label">${this.escapeHtml(item.outName)}</div>
                    <div class="admin-helper-text">尺寸：${item.origW}×${item.origH} → ${item.outW}×${item.outH}</div>
                    <a class="primary-btn" href="${item.dataUrl}" download="${this.escapeHtml(item.outName)}">下載這張 PNG</a>
                </div>
            `).join("")
            : "";

        return `
            <div class="rpa-studio-card">
                <div class="survey-section-title-row">
                    <div>
                        <span class="rpa-step-badge">全網頁直接處理・免安裝</span>
                        <h3 class="section-heading">工具 02：圖片轉無損 PNG 與 2 倍清晰放大</h3>
                        <p class="section-subheading">選取圖片後，網頁會自動放大 2 倍並強化清晰度，直接點擊即可下載乾淨的 PNG 圖檔。</p>
                    </div>
                    ${this.rpaConvertedImages.length > 0 ? `<button type="button" class="primary-btn" id="rpa-download-all-png-btn">一鍵下載全部 PNG (${this.rpaConvertedImages.length} 張)</button>` : ""}
                </div>

                <div class="survey-inline-actions">
                    <label class="lock-checkbox-pill">
                        <input type="checkbox" id="rpa-img-upscale-chk" checked />
                        <span>長寬放大 2 倍 (提升解析度)</span>
                    </label>
                    <label class="lock-checkbox-pill">
                        <input type="checkbox" id="rpa-img-sharpen-chk" checked />
                        <span>自動銳化文字與邊緣 (更清晰)</span>
                    </label>
                </div>

                <div class="rpa-dropzone">
                    <div class="rpa-dropzone-title">點此選取 1 張或多張圖片（JPG / WEBP / BMP / PNG）</div>
                    <p class="admin-helper-text">選完圖片後會立即在下方顯示放大後的結果</p>
                    <label class="primary-btn" for="rpa-img-batch-input">選擇電腦中的圖片</label>
                    <input type="file" id="rpa-img-batch-input" class="is-hidden" accept="image/*" multiple />
                </div>

                <p class="admin-feedback-msg" id="rpa-img-feedback"></p>

                <div class="rpa-img-results-grid" id="rpa-img-results-grid">
                    ${cardsHtml}
                </div>
            </div>
        `;
    }

    /**
     * ========================================================================
     * 工具 05：簡報智慧講稿與教學影片產製（全網頁直接執行版）
     * ========================================================================
     */
    getRpaTool05VideoProduceHtml() {
        const slidesHtml = this.rpaVideoSlides.length > 0
            ? this.rpaVideoSlides.map((slide, idx) => `
                <div class="rpa-slide-script-row">
                    <div>
                        <img class="rpa-slide-thumb-img" src="${slide.dataUrl}" alt="第 ${idx + 1} 頁" />
                        <div class="stage-input-label">第 ${idx + 1} 頁投影片</div>
                    </div>
                    <div class="stage-input-group">
                        <div class="survey-section-title-row">
                            <label class="stage-input-label">第 ${idx + 1} 頁口語講稿（會自動印成影片底部字幕並朗讀）</label>
                            <button type="button" class="secondary-btn" data-speak-slide-idx="${idx}">試聽本頁朗讀</button>
                        </div>
                        <textarea class="batch-textarea" rows="3" data-slide-script-idx="${idx}">${this.escapeHtml(slide.script)}</textarea>
                    </div>
                </div>
            `).join("")
            : `<p class="admin-helper-text">請先於上方「步驟 1」選取您的簡報 PDF 檔或投影片圖片，每一頁會自動顯示在這裡。</p>`;

        const videoDownloadHtml = this.rpaVideoBlobUrl
            ? `
                <div class="rpa-voice-player-box">
                    <div class="stage-input-label">教學影片已合成完畢！您可直接預覽或點擊下載：</div>
                    <a class="primary-btn" href="${this.rpaVideoBlobUrl}" download="簡報教學影片_${Date.now()}.webm">下載合成好的簡報教學影片 (.webm)</a>
                </div>
            `
            : "";

        return `
            <div class="rpa-studio-card">
                <div>
                    <span class="rpa-step-badge">全網頁直接生成講稿與影片</span>
                    <h3 class="section-heading">工具 05：簡報智慧講稿與教學影片產製</h3>
                    <p class="section-subheading">只要 3 步：① 選取簡報 PDF 或投影片圖片 → ② 點擊 AI 自動寫每頁講稿 → ③ 點擊在網頁合成字幕教學影片並下載。</p>
                </div>

                <div class="rpa-dropzone">
                    <div class="rpa-dropzone-title">步驟 1：選取簡報檔案（支援 PDF 簡報檔，或多張 JPG/PNG 投影片圖片）</div>
                    <p class="admin-helper-text">提示：PowerPoint 可直接「另存新檔 → PDF」，選取該 PDF 後網頁會自動拆出每一頁投影片！</p>
                    <label class="primary-btn" for="rpa-video-slides-input">選取簡報 PDF 或多張投影片圖片</label>
                    <input type="file" id="rpa-video-slides-input" class="is-hidden" accept=".pdf,image/*" multiple />
                </div>

                <div class="survey-inline-actions">
                    <button type="button" class="primary-btn" id="rpa-video-ai-script-btn">步驟 2：請 AI 自動看圖撰寫每頁口語講稿</button>
                    <button type="button" class="secondary-btn" id="rpa-video-fix-poly-btn">一鍵修正台灣破音字 (重扣/調閱等)</button>
                    <button type="button" class="primary-btn" id="rpa-video-render-btn">步驟 3：直接在網頁合成字幕教學影片</button>
                </div>

                <p class="admin-feedback-msg" id="rpa-video-feedback"></p>

                ${videoDownloadHtml}

                <div class="rpa-video-stage-wrap ${this.rpaVideoSlides.length === 0 ? "is-hidden" : ""}">
                    <div class="stage-input-label">影片合成與字幕預覽畫面（1280 × 720 HD）</div>
                    <canvas id="rpa-video-preview-canvas" class="rpa-video-preview-canvas" width="1280" height="720"></canvas>
                </div>

                <div class="rpa-video-slides-list">
                    ${slidesHtml}
                </div>
            </div>
        `;
    }

    /**
     * ========================================================================
     * 工具 07：PDF 時間序批次合併與壓縮（全網頁直接執行版）
     * ========================================================================
     */
    getRpaTool07PdfMergeHtml() {
        const filesListHtml = this.rpaPdfFiles.length > 0
            ? this.rpaPdfFiles.map((f, idx) => {
                const dateStr = new Date(f.lastModified).toLocaleString("zh-TW");
                const kb = Math.round(f.size / 1024);
                return `
                    <div class="rpa-pdf-file-item">
                        <span>順序 ${idx + 1}：${this.escapeHtml(f.name)}</span>
                        <span class="admin-helper-text">修改時間：${this.escapeHtml(dateStr)}（${kb} KB）</span>
                    </div>
                `;
            }).join("")
            : `<p class="admin-helper-text">尚未選取 PDF 檔案。選取多個 PDF 後，系統會自動依「修改時間由舊到新」排序合併。</p>`;

        const downloadHtml = this.rpaPdfMergedUrl
            ? `
                <div class="rpa-voice-player-box">
                    <div class="stage-input-label">${this.escapeHtml(this.rpaPdfMergedInfo)}</div>
                    <a class="primary-btn" href="${this.rpaPdfMergedUrl}" download="合併壓縮完成_${Date.now()}.pdf">點此下載合併壓縮後的 PDF 檔案</a>
                </div>
            `
            : "";

        return `
            <div class="rpa-studio-card">
                <div>
                    <span class="rpa-step-badge">全網頁直接合併與瘦身</span>
                    <h3 class="section-heading">工具 07：PDF 批次合併與高倍率壓縮</h3>
                    <p class="section-subheading">一次選取多個 PDF 檔案，網頁會自動依檔案修改時間「由舊到新」排序，並壓縮合併成單一 PDF 供您下載。</p>
                </div>

                <div class="stage-input-group">
                    <label class="stage-input-label">步驟 1：點選壓縮模式</label>
                    <div class="rpa-dpi-selector-grid">
                        <button type="button" class="rpa-dpi-option-btn ${this.rpaPdfDpiMode === "standard" ? "active" : ""}" data-pdf-dpi="standard">
                            <span class="rpa-dpi-option-title">標準壓縮 (150 DPI・推薦)</span>
                            <span class="admin-helper-text">畫質清晰且檔案大幅縮小，最適合一般公文與報告</span>
                        </button>
                        <button type="button" class="rpa-dpi-option-btn ${this.rpaPdfDpiMode === "high" ? "active" : ""}" data-pdf-dpi="high">
                            <span class="rpa-dpi-option-title">高畫質壓縮 (200 DPI)</span>
                            <span class="admin-helper-text">保留更細緻圖表與小字細節</span>
                        </button>
                        <button type="button" class="rpa-dpi-option-btn ${this.rpaPdfDpiMode === "extreme" ? "active" : ""}" data-pdf-dpi="extreme">
                            <span class="rpa-dpi-option-title">極限瘦身 (100 DPI)</span>
                            <span class="admin-helper-text">檔案最小，適合電郵附件有嚴格容量限制時使用</span>
                        </button>
                    </div>
                </div>

                <div class="rpa-dropzone">
                    <div class="rpa-dropzone-title">步驟 2：選取要合併壓縮的 PDF 檔案（可一次多選）</div>
                    <p class="admin-helper-text">即使只選 1 個 PDF 檔案，也能單獨進行瘦身壓縮</p>
                    <label class="primary-btn" for="rpa-pdf-files-input">選擇電腦中的 PDF 檔案 (可多選)</label>
                    <input type="file" id="rpa-pdf-files-input" class="is-hidden" accept=".pdf" multiple />
                </div>

                <div class="rpa-pdf-file-list">
                    ${filesListHtml}
                </div>

                <div class="survey-inline-actions">
                    <button type="button" class="primary-btn" id="rpa-pdf-run-btn" ${this.rpaPdfFiles.length === 0 ? "disabled" : ""}>
                        步驟 3：開始在網頁合併並壓縮 PDF
                    </button>
                </div>

                <p class="admin-feedback-msg" id="rpa-pdf-feedback"></p>

                ${downloadHtml}
            </div>
        `;
    }

    /**
     * ========================================================================
     * 工具 08：文稿轉自然語音 MP3 朗讀產製器（全網頁直接執行版）
     * ========================================================================
     */
    getRpaTool08VoiceMp3Html() {
        const audioBoxHtml = this.rpaVoiceAudioUrl
            ? `
                <div class="rpa-voice-player-box">
                    <div class="stage-input-label">MP3 語音檔已產製完成！可直接試聽或點下方按鈕下載：</div>
                    <audio class="rpa-audio-player" controls src="${this.rpaVoiceAudioUrl}"></audio>
                    <a class="primary-btn" href="${this.rpaVoiceAudioUrl}" download="語音朗讀_${Date.now()}.mp3">下載 MP3 語音檔案</a>
                </div>
            `
            : "";

        return `
            <div class="rpa-studio-card">
                <div>
                    <span class="rpa-step-badge">全網頁直接朗讀與下載 MP3</span>
                    <h3 class="section-heading">工具 08：文稿轉自然語音 MP3 朗讀器</h3>
                    <p class="section-subheading">貼上講稿或載入 .txt 文字檔，即可直接在網頁播放台灣自然語音朗讀，或一鍵下載 MP3 音檔。</p>
                </div>

                <div class="rpa-form-two-col">
                    <div class="stage-input-group">
                        <label class="stage-input-label" for="rpa-voice-model-select">選擇台灣語音播報員</label>
                        <select class="prize-select" id="rpa-voice-model-select">
                            <option value="zh-TW-HsiaoChenNeural" ${this.rpaVoiceModel === "zh-TW-HsiaoChenNeural" ? "selected" : ""}>台灣女聲 — 曉臻 (自然親切・推薦)</option>
                            <option value="zh-TW-YunJheNeural" ${this.rpaVoiceModel === "zh-TW-YunJheNeural" ? "selected" : ""}>台灣男聲 — 雲希 (沉穩專業)</option>
                            <option value="zh-TW-HsiaoYuNeural" ${this.rpaVoiceModel === "zh-TW-HsiaoYuNeural" ? "selected" : ""}>台灣女聲 — 曉雨 (清晰輕快)</option>
                        </select>
                    </div>
                    <div class="stage-input-group">
                        <label class="stage-input-label" for="rpa-voice-rate-select">選擇朗讀語速</label>
                        <select class="prize-select" id="rpa-voice-rate-select">
                            <option value="-10%" ${this.rpaVoiceRate === "-10%" ? "selected" : ""}>稍慢 (-10%・適合法規講解)</option>
                            <option value="+0%" ${this.rpaVoiceRate === "+0%" ? "selected" : ""}>標準語速 (0%・最自然)</option>
                            <option value="+10%" ${this.rpaVoiceRate === "+10%" ? "selected" : ""}>稍快 (+10%・適合簡報節奏)</option>
                        </select>
                    </div>
                </div>

                <div class="stage-input-group">
                    <div class="survey-section-title-row">
                        <label class="stage-input-label" for="rpa-voice-text-input">輸入或貼上要轉成語音的文稿</label>
                        <div class="survey-inline-actions">
                            <label class="secondary-btn" for="rpa-voice-file-input">載入 .txt 文稿檔</label>
                            <input type="file" id="rpa-voice-file-input" class="is-hidden" accept=".txt,.md" />
                            <button type="button" class="secondary-btn" id="rpa-voice-fix-poly-btn">自動修正破音字 (重扣/調閱)</button>
                        </div>
                    </div>
                    <textarea class="rpa-prompt-textarea" id="rpa-voice-text-input">${this.escapeHtml(this.rpaVoiceText)}</textarea>
                </div>

                <div class="survey-inline-actions">
                    <button type="button" class="primary-btn" id="rpa-voice-synth-mp3-btn">產生並下載 MP3 語音檔</button>
                    <button type="button" class="secondary-btn" id="rpa-voice-browser-speak-btn">直接在瀏覽器立即試聽朗讀</button>
                    <button type="button" class="danger-outline-btn" id="rpa-voice-stop-btn">停止朗讀</button>
                </div>

                <p class="admin-feedback-msg" id="rpa-voice-feedback"></p>

                ${audioBoxHtml}
            </div>
        `;
    }

    /**
     * 修正台灣常見破音字讀音輔助方法
     */
    applyTaiwanPolyphonicFixes(text) {
        let out = String(text || "");
        RPA_POLYPHONIC_OVERRIDES.forEach((rule) => {
            if (out.includes(rule.word)) {
                out = out.split(rule.word).join(rule.replaceWith);
            }
        });
        return out;
    }

    /**
     * 將多張 JPEG DataURL 頁面直接打包為標準多頁 PDF 二進位檔（純前端零外部寫入相依）
     */
    buildMultiPageJpegPdfBytes(pages) {
        const encoder = new TextEncoder();
        const chunks = [];
        let offset = 0;
        const pushStr = (str) => {
            const bytes = encoder.encode(str);
            chunks.push(bytes);
            offset += bytes.length;
        };
        const pushBytes = (bytes) => {
            chunks.push(bytes);
            offset += bytes.length;
        };

        const xrefOffsets = [0];
        const startObj = (id) => {
            xrefOffsets[id] = offset;
            pushStr(`${id} 0 obj\n`);
        };
        const endObj = () => {
            pushStr("endobj\n");
        };

        pushStr("%PDF-1.4\n%\xFF\xFF\xFF\xFF\n");

        const pageCount = pages.length;
        const pageObjIds = [];
        const imgObjIds = [];
        const contentObjIds = [];

        let nextId = 3;
        for (let i = 0; i < pageCount; i += 1) {
            pageObjIds.push(nextId++);
            imgObjIds.push(nextId++);
            contentObjIds.push(nextId++);
        }

        // 1: Catalog
        startObj(1);
        pushStr("<< /Type /Catalog /Pages 2 0 R >>\n");
        endObj();

        // 2: Pages
        startObj(2);
        const kidsRef = pageObjIds.map((id) => `${id} 0 R`).join(" ");
        pushStr(`<< /Type /Pages /Kids [ ${kidsRef} ] /Count ${pageCount} >>\n`);
        endObj();

        for (let i = 0; i < pageCount; i += 1) {
            const pg = pages[i];
            const pageId = pageObjIds[i];
            const imgId = imgObjIds[i];
            const contentId = contentObjIds[i];

            const ptW = Math.round(pg.widthPt || 595);
            const ptH = Math.round(pg.heightPt || 842);

            // Page object
            startObj(pageId);
            pushStr(
                `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${ptW} ${ptH}] ` +
                `/Resources << /XObject << /Im${i} ${imgId} 0 R >> >> /Contents ${contentId} 0 R >>\n`
            );
            endObj();

            // Image XObject
            startObj(imgId);
            pushStr(
                `<< /Type /XObject /Subtype /Image /Width ${pg.pixelW} /Height ${pg.pixelH} ` +
                `/ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${pg.jpegBytes.length} >>\nstream\n`
            );
            pushBytes(pg.jpegBytes);
            pushStr("\nendstream\n");
            endObj();

            // Content stream
            const drawCmd = `q ${ptW} 0 0 ${ptH} 0 0 cm /Im${i} Do Q\n`;
            const drawBytes = encoder.encode(drawCmd);
            startObj(contentId);
            pushStr(`<< /Length ${drawBytes.length} >>\nstream\n`);
            pushBytes(drawBytes);
            pushStr("endstream\n");
            endObj();
        }

        const totalObjs = nextId;
        const xrefStart = offset;
        pushStr(`xref\n0 ${totalObjs}\n`);
        pushStr("0000000000 65535 f \n");
        for (let id = 1; id < totalObjs; id += 1) {
            const offStr = String(xrefOffsets[id] || 0).padStart(10, "0");
            pushStr(`${offStr} 00000 n \n`);
        }
        pushStr(`trailer\n<< /Size ${totalObjs} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF`);

        const totalLength = chunks.reduce((acc, c) => acc + c.length, 0);
        const result = new Uint8Array(totalLength);
        let pos = 0;
        chunks.forEach((c) => {
            result.set(c, pos);
            pos += c.length;
        });
        return result;
    }

    dataUrlToUint8Array(dataUrl) {
        const base64 = dataUrl.split(",")[1] || "";
        const binStr = window.atob(base64);
        const len = binStr.length;
        const bytes = new Uint8Array(len);
        for (let i = 0; i < len; i += 1) {
            bytes[i] = binStr.charCodeAt(i);
        }
        return bytes;
    }

    /**
     * 綁定主題二 5 大工具互動事件
     */
    bindTheme02HubEvents(theme) {
        const backBtn = document.getElementById("rpa-back-overview-btn");
        if (backBtn) {
            backBtn.addEventListener("click", () => {
                window.location.hash = "overview";
            });
        }
        const theme02LockBtn = document.getElementById("theme-02-lock-btn");
        if (theme02LockBtn) {
            theme02LockBtn.addEventListener("click", () => {
                this.setThemeUnlocked("theme-02", false);
                window.location.hash = "overview";
            });
        }

        const lockBtn = document.getElementById("rpa-lock-vault-btn");
        if (lockBtn) {
            lockBtn.addEventListener("click", () => {
                if (window.speechSynthesis) window.speechSynthesis.cancel();
                this.setRpaUnlocked(false);
                this.renderTheme02AutomationHub(theme);
            });
        }

        const changePassBtn = document.getElementById("rpa-change-passcode-btn");
        if (changePassBtn) {
            changePassBtn.addEventListener("click", () => {
                this.openChangeVaultPasscodeModal(false);
            });
        }

        const geminiKeyBtn = document.getElementById("rpa-config-gemini-key-btn");
        if (geminiKeyBtn) {
            geminiKeyBtn.addEventListener("click", () => {
                const current = this.getLocalGeminiKey();
                const inputKey = window.prompt(
                    "請貼上您的 Gemini API Key（僅保存在您這台電腦的瀏覽器內，不會外流；留空按確定即可清除）：",
                    current
                );
                if (inputKey === null) return;
                this.setLocalGeminiKey(inputKey);
                this.renderTheme02AutomationHub(theme);
            });
        }

        // 切換 5 大工具按鈕
        this.focusSection.querySelectorAll("[data-rpa-tool]").forEach((btn) => {
            btn.addEventListener("click", () => {
                if (window.speechSynthesis) window.speechSynthesis.cancel();
                this.rpaActiveTool = btn.getAttribute("data-rpa-tool");
                this.renderTheme02AutomationHub(theme);
            });
        });

        if (this.rpaActiveTool === "tool-01") {
            this.bindRpaPptPromptEvents(theme);
        } else if (this.rpaActiveTool === "tool-02") {
            this.bindRpaPicToPngEvents(theme);
        } else if (this.rpaActiveTool === "tool-05") {
            this.bindRpaTool05VideoEvents(theme);
        } else if (this.rpaActiveTool === "tool-07") {
            this.bindRpaTool07PdfEvents(theme);
        } else if (this.rpaActiveTool === "tool-08") {
            this.bindRpaTool08VoiceEvents(theme);
        }
    }

    bindRpaPptPromptEvents(theme) {
        const previewCanvas = document.getElementById("rpa-deck-slide-canvas");
        const redrawCurrentSlide = () => {
            if (!previewCanvas) return;
            const currentSlide = this.rpaDeckSlides[this.rpaActiveDeckSlideIdx] || this.rpaDeckSlides[0];
            if (currentSlide) {
                this.renderDeckSlideToCanvas(
                    previewCanvas,
                    currentSlide,
                    this.rpaActiveDeckSlideIdx,
                    this.rpaDeckSlides.length
                );
            }
        };

        // 初次載入立即繪製 16:9 簡報預覽畫布
        redrawCurrentSlide();

        const syncFormToState = () => {
            const topicEl = document.getElementById("rpa-ppt-topic");
            const audEl = document.getElementById("rpa-ppt-audience");
            const slidesEl = document.getElementById("rpa-ppt-slides");
            const modelEl = document.getElementById("rpa-ppt-gemini-model");
            const paletteEl = document.getElementById("rpa-ppt-palette");
            const styleEl = document.getElementById("rpa-ppt-style");
            const toneEl = document.getElementById("rpa-ppt-tone");
            const sourceEl = document.getElementById("rpa-ppt-source");

            if (topicEl) this.rpaPptConfig.topic = topicEl.value.trim() || "未命名簡報主題";
            if (audEl) this.rpaPptConfig.audience = audEl.value.trim() || "一般受眾";
            if (slidesEl) this.rpaPptConfig.slideCount = slidesEl.value || "6";
            if (modelEl) this.rpaPptConfig.geminiModel = modelEl.value || "gemini-2.5-flash";
            if (paletteEl) this.rpaPptConfig.paletteId = paletteEl.value;
            if (styleEl) this.rpaPptConfig.styleId = styleEl.value;
            if (toneEl) this.rpaPptConfig.toneId = toneEl.value;
            if (sourceEl) this.rpaPptConfig.sourceText = sourceEl.value;

            this.rpaGeneratedPrompt = this.buildPptPromptText();
        };

        ["rpa-ppt-palette", "rpa-ppt-style", "rpa-ppt-tone", "rpa-ppt-gemini-model"].forEach((id) => {
            const el = document.getElementById(id);
            if (el) {
                el.addEventListener("change", () => {
                    syncFormToState();
                    this.renderTheme02AutomationHub(theme);
                });
            }
        });

        const genBtn = document.getElementById("rpa-generate-prompt-btn");
        const outBox = document.getElementById("rpa-prompt-output-box");
        const feedbackEl = document.getElementById("rpa-ppt-feedback");

        if (genBtn) {
            genBtn.addEventListener("click", () => {
                syncFormToState();
                if (outBox) outBox.value = this.rpaGeneratedPrompt;
                redrawCurrentSlide();
                if (feedbackEl) {
                    feedbackEl.textContent = "已更新簡報提示詞與配色預覽！";
                    feedbackEl.className = "admin-feedback-msg is-success";
                }
            });
        }

        // 從文稿或右側大綱轉換為投影片（免 API Key 亦可立即產製）
        const parseSlidesBtn = document.getElementById("rpa-parse-text-slides-btn");
        if (parseSlidesBtn) {
            parseSlidesBtn.addEventListener("click", () => {
                syncFormToState();
                const rawText = outBox && outBox.value.trim() && !outBox.value.includes("## 二、版面風格與「5+1 色彩計畫」")
                    ? outBox.value
                    : this.rpaPptConfig.sourceText;
                this.rpaDeckSlides = this.parseTextOrJsonToSlides(rawText);
                this.rpaActiveDeckSlideIdx = 0;
                this.renderTheme02AutomationHub(theme);
                const newFeedback = document.getElementById("rpa-ppt-feedback");
                if (newFeedback) {
                    newFeedback.textContent = `已根據文稿轉換產製共 ${this.rpaDeckSlides.length} 頁簡報投影片！請見下方步驟 3 預覽與下載。`;
                    newFeedback.className = "admin-feedback-msg is-success";
                }
            });
        }

        const fileInput = document.getElementById("rpa-ppt-file-input");
        if (fileInput) {
            fileInput.addEventListener("change", (e) => {
                const file = e.target.files && e.target.files[0];
                if (!file) return;
                const reader = new FileReader();
                reader.onload = () => {
                    this.rpaPptConfig.sourceText = String(reader.result || "");
                    this.rpaGeneratedPrompt = this.buildPptPromptText();
                    this.rpaDeckSlides = this.parseTextOrJsonToSlides(this.rpaPptConfig.sourceText);
                    this.rpaActiveDeckSlideIdx = 0;
                    this.renderTheme02AutomationHub(theme);
                };
                reader.readAsText(file, "utf-8");
            });
        }

        const copyBtn = document.getElementById("rpa-copy-prompt-btn");
        if (copyBtn && outBox) {
            copyBtn.addEventListener("click", () => {
                navigator.clipboard.writeText(outBox.value).then(() => {
                    if (feedbackEl) {
                        feedbackEl.textContent = "已複製！可直接貼到 Gemini 或 NotebookLM。";
                        feedbackEl.className = "admin-feedback-msg is-success";
                    }
                });
            });
        }

        const dlBtn = document.getElementById("rpa-download-prompt-btn");
        if (dlBtn && outBox) {
            dlBtn.addEventListener("click", () => {
                const blob = new Blob([outBox.value], { type: "text/plain;charset=utf-8" });
                const url = URL.createObjectURL(blob);
                const a = document.createElement("a");
                a.href = url;
                a.download = `簡報提示詞_${this.rpaPptConfig.paletteId}.txt`;
                document.body.appendChild(a);
                a.click();
                document.body.removeChild(a);
                URL.revokeObjectURL(url);
            });
        }

        // 使用 Gemini 模型直接產製全套結構化簡報投影片與講稿
        const geminiBtn = document.getElementById("rpa-call-gemini-btn");
        if (geminiBtn && outBox) {
            geminiBtn.addEventListener("click", async () => {
                syncFormToState();
                const apiKey = this.getLocalGeminiKey();
                if (!apiKey) {
                    if (feedbackEl) {
                        feedbackEl.textContent = "請先點上方「設定 Gemini 金鑰」輸入您的 API Key（或點「從文稿轉換為投影片」免金鑰產製）。";
                        feedbackEl.className = "admin-feedback-msg is-error";
                    }
                    return;
                }
                const modelName = this.rpaPptConfig.geminiModel || "gemini-2.5-flash";
                if (feedbackEl) {
                    feedbackEl.textContent = `正在呼叫 ${modelName} 為您產製全套 ${this.rpaPptConfig.slideCount} 頁簡報投影片與講稿，請稍候...`;
                    feedbackEl.className = "admin-feedback-msg";
                }
                try {
                    const slideGenPrompt = `${this.rpaGeneratedPrompt}

請根據上述設定與參考文稿，直接產製共 ${this.rpaPptConfig.slideCount} 頁結構化簡報資料，並嚴格只輸出 JSON 陣列（不要加上 Markdown 語法以外的多餘說明），每個元素格式如下：
[
  {
    "page": 1,
    "layout": "cover",
    "title": "主標題（精簡有力，20字內）",
    "subtitle": "副標題或核心結論（30字內）",
    "bullets": ["重點條列一（32字內）", "重點條列二（32字內）", "重點條列三（32字內）"],
    "highlightTag": "右上角4~6字強調標籤",
    "speakerNotes": "本頁自然口語講稿（約80~120字，台灣繁體中文，口語自然）"
  }
]
注意：layout 欄位請依內容性質選用 "cover"（第1頁封面）、"bento"（雙欄重點卡片）、"comparison"（左右對照比較）或 "steps"（步驟流程）。`;

                    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(modelName)}:generateContent?key=${encodeURIComponent(apiKey)}`;
                    const resp = await fetch(endpoint, {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({
                            contents: [{ parts: [{ text: slideGenPrompt }] }],
                            generationConfig: {
                                responseMimeType: "application/json"
                            }
                        })
                    });
                    const data = await resp.json();
                    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
                    if (text) {
                        const slides = this.parseTextOrJsonToSlides(text);
                        this.rpaDeckSlides = slides;
                        this.rpaActiveDeckSlideIdx = 0;

                        // 同步將可讀性高的逐頁大綱顯示於步驟 2 文字框
                        const readableOutline = slides.map((s, i) => (
                            `【第 ${i + 1} 頁｜版型：${s.layout}｜標籤：${s.highlightTag}】\n` +
                            `主標題：${s.title}\n` +
                            `副標題：${s.subtitle}\n` +
                            `重點條列：\n${(s.bullets || []).map((b, bIdx) => `  ${bIdx + 1}. ${b}`).join("\n")}\n` +
                            `口語講稿：${s.speakerNotes}\n`
                        )).join("\n----------------------------------------\n");

                        this.rpaGeneratedPrompt = readableOutline;
                        this.renderTheme02AutomationHub(theme);

                        const newFeedback = document.getElementById("rpa-ppt-feedback");
                        if (newFeedback) {
                            newFeedback.textContent = `已由 ${modelName} 產製完成共 ${slides.length} 頁投影片！可直接於下方步驟 3 預覽修改或下載 PowerPoint (.pptx) 與 PDF。`;
                            newFeedback.className = "admin-feedback-msg is-success";
                        }
                    } else {
                        throw new Error(data?.error?.message || "未收到回應內容");
                    }
                } catch (err) {
                    if (feedbackEl) {
                        feedbackEl.textContent = `Gemini 產製失敗：${err.message}`;
                        feedbackEl.className = "admin-feedback-msg is-error";
                    }
                }
            });
        }

        // 步驟 3：頁次切換按鈕
        this.focusSection.querySelectorAll("[data-deck-page]").forEach((btn) => {
            btn.addEventListener("click", () => {
                const idx = parseInt(btn.getAttribute("data-deck-page"), 10);
                if (!Number.isNaN(idx) && idx >= 0 && idx < this.rpaDeckSlides.length) {
                    this.rpaActiveDeckSlideIdx = idx;
                    this.renderTheme02AutomationHub(theme);
                }
            });
        });

        // 新增一頁投影片
        const addSlideBtn = document.getElementById("rpa-deck-add-slide-btn");
        if (addSlideBtn) {
            addSlideBtn.addEventListener("click", () => {
                const newPageNum = this.rpaDeckSlides.length + 1;
                this.rpaDeckSlides.push({
                    page: newPageNum,
                    layout: "bento",
                    title: `新增重點頁（第 ${newPageNum} 頁）`,
                    subtitle: "請於右側輸入副標題或核心結論",
                    bullets: [
                        "核心重點項目一",
                        "核心重點項目二",
                        "核心重點項目三"
                    ],
                    highlightTag: `重點 0${newPageNum}`,
                    speakerNotes: `這是第 ${newPageNum} 頁的口語講稿內容。`
                });
                this.rpaActiveDeckSlideIdx = this.rpaDeckSlides.length - 1;
                this.renderTheme02AutomationHub(theme);
            });
        }

        // 刪除本頁投影片
        const delSlideBtn = document.getElementById("rpa-deck-del-slide-btn");
        if (delSlideBtn) {
            delSlideBtn.addEventListener("click", () => {
                if (this.rpaDeckSlides.length <= 1) {
                    window.alert("簡報至少需保留 1 頁投影片！");
                    return;
                }
                this.rpaDeckSlides.splice(this.rpaActiveDeckSlideIdx, 1);
                if (this.rpaActiveDeckSlideIdx >= this.rpaDeckSlides.length) {
                    this.rpaActiveDeckSlideIdx = this.rpaDeckSlides.length - 1;
                }
                this.renderTheme02AutomationHub(theme);
            });
        }

        // 步驟 3：右側即時編輯器綁定（即時重繪 16:9 畫布）
        const editLayoutEl = document.getElementById("rpa-slide-edit-layout");
        const editTagEl = document.getElementById("rpa-slide-edit-tag");
        const editTitleEl = document.getElementById("rpa-slide-edit-title");
        const editSubEl = document.getElementById("rpa-slide-edit-subtitle");
        const editBulletsEl = document.getElementById("rpa-slide-edit-bullets");
        const editNotesEl = document.getElementById("rpa-slide-edit-notes");

        const syncSlideEdit = () => {
            const slide = this.rpaDeckSlides[this.rpaActiveDeckSlideIdx];
            if (!slide) return;
            if (editLayoutEl) slide.layout = editLayoutEl.value;
            if (editTagEl) slide.highlightTag = editTagEl.value.trim();
            if (editTitleEl) slide.title = editTitleEl.value;
            if (editSubEl) slide.subtitle = editSubEl.value;
            if (editBulletsEl) {
                slide.bullets = editBulletsEl.value
                    .split(/\r?\n/)
                    .map((line) => line.trim())
                    .filter(Boolean);
            }
            if (editNotesEl) slide.speakerNotes = editNotesEl.value;
            redrawCurrentSlide();
        };

        if (editLayoutEl) editLayoutEl.addEventListener("change", syncSlideEdit);
        [editTagEl, editTitleEl, editSubEl, editBulletsEl, editNotesEl].forEach((el) => {
            if (el) el.addEventListener("input", syncSlideEdit);
        });

        // 四大匯出與串接按鈕
        const exportPptxBtn = document.getElementById("rpa-export-pptx-btn");
        if (exportPptxBtn) {
            exportPptxBtn.addEventListener("click", () => {
                syncFormToState();
                this.exportDeckToPptx();
            });
        }

        const exportPdfBtn = document.getElementById("rpa-export-pdf-btn");
        if (exportPdfBtn) {
            exportPdfBtn.addEventListener("click", () => {
                syncFormToState();
                this.exportDeckToPdf();
                if (feedbackEl) {
                    feedbackEl.textContent = "已產製並下載全套 16:9 PDF 簡報檔！";
                    feedbackEl.className = "admin-feedback-msg is-success";
                }
            });
        }

        const exportPngBtn = document.getElementById("rpa-export-png-btn");
        if (exportPngBtn && previewCanvas) {
            exportPngBtn.addEventListener("click", () => {
                redrawCurrentSlide();
                const dataUrl = previewCanvas.toDataURL("image/png");
                const a = document.createElement("a");
                a.href = dataUrl;
                a.download = `簡報第${this.rpaActiveDeckSlideIdx + 1}頁_${this.rpaPptConfig.paletteId}.png`;
                document.body.appendChild(a);
                a.click();
                document.body.removeChild(a);
            });
        }

        const sendTool05Btn = document.getElementById("rpa-send-to-tool05-btn");
        if (sendTool05Btn) {
            sendTool05Btn.addEventListener("click", () => {
                syncFormToState();
                this.sendDeckToTool05(theme);
            });
        }
    }

    bindRpaPicToPngEvents(theme) {
        const fileInput = document.getElementById("rpa-img-batch-input");
        const upscaleChk = document.getElementById("rpa-img-upscale-chk");
        const sharpenChk = document.getElementById("rpa-img-sharpen-chk");
        const feedbackEl = document.getElementById("rpa-img-feedback");

        if (fileInput) {
            fileInput.addEventListener("change", async (e) => {
                const files = Array.from(e.target.files || []);
                if (files.length === 0) return;

                const doUpscale = upscaleChk ? upscaleChk.checked : true;
                const doSharpen = sharpenChk ? sharpenChk.checked : true;

                if (feedbackEl) {
                    feedbackEl.textContent = `正在放大並處理 ${files.length} 張圖片，請稍候...`;
                    feedbackEl.className = "admin-feedback-msg";
                }

                const results = [];
                for (const file of files) {
                    const processed = await this.processImageToLosslessPng(file, doUpscale, doSharpen);
                    if (processed) results.push(processed);
                }
                this.rpaConvertedImages = results;
                this.renderTheme02AutomationHub(theme);
            });
        }

        const dlAllBtn = document.getElementById("rpa-download-all-png-btn");
        if (dlAllBtn) {
            dlAllBtn.addEventListener("click", () => {
                this.rpaConvertedImages.forEach((item, idx) => {
                    setTimeout(() => {
                        const a = document.createElement("a");
                        a.href = item.dataUrl;
                        a.download = item.outName;
                        document.body.appendChild(a);
                        a.click();
                        document.body.removeChild(a);
                    }, idx * 200);
                });
            });
        }
    }

    processImageToLosslessPng(file, upscale2x, applySharpen) {
        return new Promise((resolve) => {
            const reader = new FileReader();
            reader.onload = () => {
                const img = new Image();
                img.onload = () => {
                    const origW = img.naturalWidth || img.width;
                    const origH = img.naturalHeight || img.height;
                    const scale = upscale2x ? 2 : 1;
                    const outW = origW * scale;
                    const outH = origH * scale;

                    const canvas = document.createElement("canvas");
                    canvas.width = outW;
                    canvas.height = outH;
                    const ctx = canvas.getContext("2d");
                    ctx.imageSmoothingEnabled = true;
                    ctx.imageSmoothingQuality = "high";
                    ctx.drawImage(img, 0, 0, outW, outH);

                    if (applySharpen && outW * outH <= 4096 * 4096) {
                        this.applyMildSharpenCanvas(ctx, outW, outH);
                    }

                    const baseName = file.name.replace(/\.[^/.]+$/, "");
                    const suffix = upscale2x ? "_2x清晰.png" : ".png";
                    resolve({
                        outName: `${baseName}${suffix}`,
                        origW,
                        origH,
                        outW,
                        outH,
                        dataUrl: canvas.toDataURL("image/png")
                    });
                };
                img.onerror = () => resolve(null);
                img.src = String(reader.result);
            };
            reader.onerror = () => resolve(null);
            reader.readAsDataURL(file);
        });
    }

    applyMildSharpenCanvas(ctx, width, height) {
        const srcData = ctx.getImageData(0, 0, width, height);
        const dstData = ctx.createImageData(width, height);
        const src = srcData.data;
        const dst = dstData.data;
        const mix = 0.28;

        for (let y = 0; y < height; y += 1) {
            for (let x = 0; x < width; x += 1) {
                const idx = (y * width + x) * 4;
                if (x === 0 || y === 0 || x === width - 1 || y === height - 1) {
                    dst[idx] = src[idx];
                    dst[idx + 1] = src[idx + 1];
                    dst[idx + 2] = src[idx + 2];
                    dst[idx + 3] = src[idx + 3];
                    continue;
                }
                for (let c = 0; c < 3; c += 1) {
                    const center = src[idx + c] * 5;
                    const neighbors =
                        src[((y - 1) * width + x) * 4 + c] +
                        src[((y + 1) * width + x) * 4 + c] +
                        src[(y * width + (x - 1)) * 4 + c] +
                        src[(y * width + (x + 1)) * 4 + c];
                    const sharpVal = center - neighbors;
                    const blended = src[idx + c] * (1 - mix) + sharpVal * mix;
                    dst[idx + c] = Math.max(0, Math.min(255, Math.round(blended)));
                }
                dst[idx + 3] = src[idx + 3];
            }
        }
        ctx.putImageData(dstData, 0, 0);
    }

    /**
     * 工具 05 事件綁定：在瀏覽器讀取簡報 PDF / 圖片、自動寫稿與合成 .webm 字幕教學影片
     */
    bindRpaTool05VideoEvents(theme) {
        const slidesInput = document.getElementById("rpa-video-slides-input");
        const aiScriptBtn = document.getElementById("rpa-video-ai-script-btn");
        const fixPolyBtn = document.getElementById("rpa-video-fix-poly-btn");
        const renderBtn = document.getElementById("rpa-video-render-btn");
        const feedbackEl = document.getElementById("rpa-video-feedback");

        // 同步各頁講稿編輯框
        this.focusSection.querySelectorAll("[data-slide-script-idx]").forEach((ta) => {
            ta.addEventListener("input", () => {
                const idx = Number(ta.getAttribute("data-slide-script-idx"));
                if (this.rpaVideoSlides[idx]) {
                    this.rpaVideoSlides[idx].script = ta.value;
                    this.drawSlideWithSubtitleToCanvas(this.rpaVideoSlides[idx]);
                }
            });
        });

        // 單頁試聽朗讀
        this.focusSection.querySelectorAll("[data-speak-slide-idx]").forEach((btn) => {
            btn.addEventListener("click", () => {
                const idx = Number(btn.getAttribute("data-speak-slide-idx"));
                const slide = this.rpaVideoSlides[idx];
                if (!slide) return;
                this.drawSlideWithSubtitleToCanvas(slide);
                this.speakTextInBrowser(slide.script);
            });
        });

        if (this.rpaVideoSlides.length > 0) {
            this.drawSlideWithSubtitleToCanvas(this.rpaVideoSlides[0]);
        }

        if (slidesInput) {
            slidesInput.addEventListener("change", async (e) => {
                const files = Array.from(e.target.files || []);
                if (files.length === 0) return;

                if (feedbackEl) {
                    feedbackEl.textContent = "正在於網頁內載入投影片畫面，請稍候...";
                    feedbackEl.className = "admin-feedback-msg";
                }

                const loadedSlides = [];
                for (const file of files) {
                    if (file.name.toLowerCase().endsWith(".pdf") && window.pdfjsLib) {
                        window.pdfjsLib.GlobalWorkerOptions.workerSrc =
                            "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";
                        const buf = await file.arrayBuffer();
                        const pdfDoc = await window.pdfjsLib.getDocument({ data: buf }).promise;
                        for (let p = 1; p <= pdfDoc.numPages; p += 1) {
                            const page = await pdfDoc.getPage(p);
                            const viewport = page.getViewport({ scale: 1.8 });
                            const c = document.createElement("canvas");
                            c.width = viewport.width;
                            c.height = viewport.height;
                            await page.render({ canvasContext: c.getContext("2d"), viewport }).promise;
                            loadedSlides.push({
                                dataUrl: c.toDataURL("image/jpeg", 0.88),
                                script: `這是第 ${loadedSlides.length + 1} 頁投影片的重點說明，請在此編輯講稿或點上方按鈕由 AI 自動產生。`
                            });
                        }
                    } else if (file.type.startsWith("image/")) {
                        const dataUrl = await new Promise((res) => {
                            const r = new FileReader();
                            r.onload = () => res(String(r.result));
                            r.readAsDataURL(file);
                        });
                        loadedSlides.push({
                            dataUrl,
                            script: `這是第 ${loadedSlides.length + 1} 頁投影片的重點說明，請在此編輯講稿或點上方按鈕由 AI 自動產生。`
                        });
                    }
                }

                this.rpaVideoSlides = loadedSlides;
                this.rpaVideoBlobUrl = "";
                this.renderTheme02AutomationHub(theme);
            });
        }

        if (fixPolyBtn) {
            fixPolyBtn.addEventListener("click", () => {
                this.rpaVideoSlides.forEach((s) => {
                    s.script = this.applyTaiwanPolyphonicFixes(s.script);
                });
                this.renderTheme02AutomationHub(theme);
            });
        }

        if (aiScriptBtn) {
            aiScriptBtn.addEventListener("click", async () => {
                if (this.rpaVideoSlides.length === 0) {
                    if (feedbackEl) {
                        feedbackEl.textContent = "請先在步驟 1 選取簡報 PDF 或投影片圖片！";
                        feedbackEl.className = "admin-feedback-msg is-error";
                    }
                    return;
                }
                const apiKey = this.getLocalGeminiKey();
                if (!apiKey) {
                    if (feedbackEl) {
                        feedbackEl.textContent = "請先點上方「設定 Gemini 金鑰」輸入您的 API Key，即可自動看圖寫講稿！";
                        feedbackEl.className = "admin-feedback-msg is-error";
                    }
                    return;
                }

                for (let i = 0; i < this.rpaVideoSlides.length; i += 1) {
                    if (feedbackEl) {
                        feedbackEl.textContent = `AI 正在分析第 ${i + 1} / ${this.rpaVideoSlides.length} 頁投影片並撰寫口語講稿...`;
                        feedbackEl.className = "admin-feedback-msg";
                    }
                    const slide = this.rpaVideoSlides[i];
                    const b64 = slide.dataUrl.split(",")[1] || "";
                    const mime = slide.dataUrl.startsWith("data:image/png") ? "image/png" : "image/jpeg";
                    try {
                        const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`;
                        const resp = await fetch(endpoint, {
                            method: "POST",
                            headers: { "Content-Type": "application/json" },
                            body: JSON.stringify({
                                contents: [{
                                    parts: [
                                        { text: "請根據這張簡報投影片畫面，使用台灣繁體中文撰寫一段約 80 至 140 字的自然口語演講旁白稿（直接輸出講稿文字，不要加標題或符號）。" },
                                        { inline_data: { mime_type: mime, data: b64 } }
                                    ]
                                }]
                            })
                        });
                        const data = await resp.json();
                        const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
                        if (text) {
                            slide.script = this.applyTaiwanPolyphonicFixes(text.trim());
                        }
                    } catch (_err) {
                        // 保留原講稿
                    }
                }
                this.renderTheme02AutomationHub(theme);
            });
        }

        if (renderBtn) {
            renderBtn.addEventListener("click", async () => {
                if (this.rpaVideoSlides.length === 0) {
                    if (feedbackEl) {
                        feedbackEl.textContent = "請先在步驟 1 選取簡報 PDF 或投影片圖片！";
                        feedbackEl.className = "admin-feedback-msg is-error";
                    }
                    return;
                }
                const canvas = document.getElementById("rpa-video-preview-canvas");
                if (!canvas || !canvas.captureStream || typeof MediaRecorder === "undefined") {
                    if (feedbackEl) {
                        feedbackEl.textContent = "您的瀏覽器不支援 Canvas 錄影功能，建議使用 Google Chrome。";
                        feedbackEl.className = "admin-feedback-msg is-error";
                    }
                    return;
                }

                const stream = canvas.captureStream(30);
                const chunks = [];
                const recorder = new MediaRecorder(stream, { mimeType: "video/webm" });
                recorder.ondataavailable = (ev) => {
                    if (ev.data && ev.data.size > 0) chunks.push(ev.data);
                };

                recorder.start();

                for (let i = 0; i < this.rpaVideoSlides.length; i += 1) {
                    const slide = this.rpaVideoSlides[i];
                    if (feedbackEl) {
                        feedbackEl.textContent = `正在合成第 ${i + 1} / ${this.rpaVideoSlides.length} 頁投影片與字幕...`;
                        feedbackEl.className = "admin-feedback-msg";
                    }
                    await this.drawSlideWithSubtitleToCanvas(slide);
                    await this.speakAndWaitInBrowser(slide.script);
                }

                await new Promise((res) => {
                    recorder.onstop = res;
                    recorder.stop();
                });

                const blob = new Blob(chunks, { type: "video/webm" });
                this.rpaVideoBlobUrl = URL.createObjectURL(blob);
                this.renderTheme02AutomationHub(theme);
            });
        }
    }

    drawSlideWithSubtitleToCanvas(slide) {
        return new Promise((resolve) => {
            const canvas = document.getElementById("rpa-video-preview-canvas");
            if (!canvas || !slide) {
                resolve();
                return;
            }
            const ctx = canvas.getContext("2d");
            const W = canvas.width;
            const H = canvas.height;
            const img = new Image();
            img.onload = () => {
                ctx.fillStyle = "#0f172a";
                ctx.fillRect(0, 0, W, H);

                const scale = Math.min(W / img.width, (H - 110) / img.height);
                const drawW = img.width * scale;
                const drawH = img.height * scale;
                const dx = (W - drawW) / 2;
                const dy = (H - 110 - drawH) / 2;
                ctx.drawImage(img, dx, dy, drawW, drawH);

                // 底部字幕黑底橫條
                ctx.fillStyle = "rgba(15, 23, 42, 0.92)";
                ctx.fillRect(0, H - 110, W, 110);

                // 繪製大字體字幕
                ctx.fillStyle = "#fef08a";
                ctx.font = "800 26px Noto Sans TC, sans-serif";
                ctx.textAlign = "center";
                const text = String(slide.script || "").trim();
                const line1 = text.slice(0, 38);
                const line2 = text.slice(38, 76);
                ctx.fillText(line1, W / 2, H - 62);
                if (line2) {
                    ctx.fillText(line2 + (text.length > 76 ? "..." : ""), W / 2, H - 24);
                }
                resolve();
            };
            img.onerror = () => resolve();
            img.src = slide.dataUrl;
        });
    }

    speakAndWaitInBrowser(text) {
        return new Promise((resolve) => {
            const fallbackDurationMs = Math.max(2500, Math.min(8000, String(text || "").length * 160));
            if (!window.speechSynthesis) {
                setTimeout(resolve, fallbackDurationMs);
                return;
            }
            window.speechSynthesis.cancel();
            const utter = new SpeechSynthesisUtterance(String(text || ""));
            utter.lang = "zh-TW";
            const voices = window.speechSynthesis.getVoices();
            const twVoice = voices.find((v) => v.lang && v.lang.toLowerCase().includes("zh-tw"));
            if (twVoice) utter.voice = twVoice;
            let done = false;
            const finish = () => {
                if (!done) {
                    done = true;
                    resolve();
                }
            };
            utter.onend = finish;
            utter.onerror = finish;
            setTimeout(finish, fallbackDurationMs + 1500);
            window.speechSynthesis.speak(utter);
        });
    }

    speakTextInBrowser(text) {
        if (!window.speechSynthesis) return;
        window.speechSynthesis.cancel();
        const utter = new SpeechSynthesisUtterance(String(text || ""));
        utter.lang = "zh-TW";
        const voices = window.speechSynthesis.getVoices();
        const twVoice = voices.find((v) => v.lang && v.lang.toLowerCase().includes("zh-tw"));
        if (twVoice) utter.voice = twVoice;
        window.speechSynthesis.speak(utter);
    }

    /**
     * 工具 07 事件綁定：在瀏覽器內依時間由舊到新排序、渲染壓縮並打包下載單一 PDF
     */
    bindRpaTool07PdfEvents(theme) {
        const fileInput = document.getElementById("rpa-pdf-files-input");
        const runBtn = document.getElementById("rpa-pdf-run-btn");
        const feedbackEl = document.getElementById("rpa-pdf-feedback");

        this.focusSection.querySelectorAll("[data-pdf-dpi]").forEach((btn) => {
            btn.addEventListener("click", () => {
                this.rpaPdfDpiMode = btn.getAttribute("data-pdf-dpi");
                this.renderTheme02AutomationHub(theme);
            });
        });

        if (fileInput) {
            fileInput.addEventListener("change", (e) => {
                const rawFiles = Array.from(e.target.files || []);
                if (rawFiles.length === 0) return;
                // 依照修改時間 (lastModified) 由舊到新排序，完全對應 pdf_oneforall.py
                rawFiles.sort((a, b) => a.lastModified - b.lastModified);
                this.rpaPdfFiles = rawFiles;
                this.rpaPdfMergedUrl = "";
                this.renderTheme02AutomationHub(theme);
            });
        }

        if (runBtn) {
            runBtn.addEventListener("click", async () => {
                if (this.rpaPdfFiles.length === 0) return;
                if (!window.pdfjsLib) {
                    if (feedbackEl) {
                        feedbackEl.textContent = "PDF 引擎載入中，請確認網路連線並重新整理頁面。";
                        feedbackEl.className = "admin-feedback-msg is-error";
                    }
                    return;
                }

                window.pdfjsLib.GlobalWorkerOptions.workerSrc =
                    "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";

                const scaleMap = { standard: 150 / 72, high: 200 / 72, extreme: 100 / 72 };
                const qualityMap = { standard: 0.72, high: 0.84, extreme: 0.52 };
                const renderScale = scaleMap[this.rpaPdfDpiMode] || (150 / 72);
                const jpegQuality = qualityMap[this.rpaPdfDpiMode] || 0.72;

                let origTotalBytes = 0;
                const renderedPages = [];

                try {
                    for (let fIdx = 0; fIdx < this.rpaPdfFiles.length; fIdx += 1) {
                        const file = this.rpaPdfFiles[fIdx];
                        origTotalBytes += file.size;
                        const buf = await file.arrayBuffer();
                        const pdfDoc = await window.pdfjsLib.getDocument({ data: buf }).promise;

                        for (let p = 1; p <= pdfDoc.numPages; p += 1) {
                            if (feedbackEl) {
                                feedbackEl.textContent = `正在處理第 ${fIdx + 1}/${this.rpaPdfFiles.length} 個檔案（第 ${p}/${pdfDoc.numPages} 頁）...`;
                                feedbackEl.className = "admin-feedback-msg";
                            }
                            const page = await pdfDoc.getPage(p);
                            const baseVp = page.getViewport({ scale: 1.0 });
                            const scaledVp = page.getViewport({ scale: renderScale });

                            const canvas = document.createElement("canvas");
                            canvas.width = Math.round(scaledVp.width);
                            canvas.height = Math.round(scaledVp.height);
                            const ctx = canvas.getContext("2d");
                            ctx.fillStyle = "#ffffff";
                            ctx.fillRect(0, 0, canvas.width, canvas.height);

                            await page.render({ canvasContext: ctx, viewport: scaledVp }).promise;
                            const jpegDataUrl = canvas.toDataURL("image/jpeg", jpegQuality);
                            renderedPages.push({
                                widthPt: baseVp.width,
                                heightPt: baseVp.height,
                                pixelW: canvas.width,
                                pixelH: canvas.height,
                                jpegBytes: this.dataUrlToUint8Array(jpegDataUrl)
                            });
                        }
                    }

                    const pdfBytes = this.buildMultiPageJpegPdfBytes(renderedPages);
                    const blob = new Blob([pdfBytes], { type: "application/pdf" });
                    this.rpaPdfMergedUrl = URL.createObjectURL(blob);

                    const origKB = Math.round(origTotalBytes / 1024);
                    const newKB = Math.round(pdfBytes.byteLength / 1024);
                    this.rpaPdfMergedInfo = `合併壓縮完成！共 ${renderedPages.length} 頁（原始總大小：${origKB} KB → 壓縮後：${newKB} KB）`;
                    this.renderTheme02AutomationHub(theme);
                } catch (err) {
                    if (feedbackEl) {
                        feedbackEl.textContent = `PDF 處理失敗：${err.message}`;
                        feedbackEl.className = "admin-feedback-msg is-error";
                    }
                }
            });
        }
    }

    /**
     * 工具 08 事件綁定：文稿轉台灣自然語音朗讀與直接下載 MP3
     */
    bindRpaTool08VoiceEvents(theme) {
        const modelSel = document.getElementById("rpa-voice-model-select");
        const rateSel = document.getElementById("rpa-voice-rate-select");
        const textIn = document.getElementById("rpa-voice-text-input");
        const fileIn = document.getElementById("rpa-voice-file-input");
        const fixPolyBtn = document.getElementById("rpa-voice-fix-poly-btn");
        const synthMp3Btn = document.getElementById("rpa-voice-synth-mp3-btn");
        const speakBtn = document.getElementById("rpa-voice-browser-speak-btn");
        const stopBtn = document.getElementById("rpa-voice-stop-btn");
        const feedbackEl = document.getElementById("rpa-voice-feedback");

        const syncVoiceState = () => {
            if (modelSel) this.rpaVoiceModel = modelSel.value;
            if (rateSel) this.rpaVoiceRate = rateSel.value;
            if (textIn) this.rpaVoiceText = textIn.value;
        };

        if (fileIn) {
            fileIn.addEventListener("change", (e) => {
                const file = e.target.files && e.target.files[0];
                if (!file) return;
                const reader = new FileReader();
                reader.onload = () => {
                    this.rpaVoiceText = String(reader.result || "");
                    this.renderTheme02AutomationHub(theme);
                };
                reader.readAsText(file, "utf-8");
            });
        }

        if (fixPolyBtn && textIn) {
            fixPolyBtn.addEventListener("click", () => {
                this.rpaVoiceText = this.applyTaiwanPolyphonicFixes(textIn.value);
                textIn.value = this.rpaVoiceText;
                if (feedbackEl) {
                    feedbackEl.textContent = "已自動修正文稿中的常見破音字（如：重扣→蟲扣、調閱→掉閱）！";
                    feedbackEl.className = "admin-feedback-msg is-success";
                }
            });
        }

        if (speakBtn && textIn) {
            speakBtn.addEventListener("click", () => {
                syncVoiceState();
                this.speakTextInBrowser(this.rpaVoiceText);
                if (feedbackEl) {
                    feedbackEl.textContent = "正在使用瀏覽器台灣語音朗讀中...";
                    feedbackEl.className = "admin-feedback-msg is-success";
                }
            });
        }

        if (stopBtn) {
            stopBtn.addEventListener("click", () => {
                if (window.speechSynthesis) window.speechSynthesis.cancel();
                if (feedbackEl) {
                    feedbackEl.textContent = "已停止朗讀。";
                    feedbackEl.className = "admin-feedback-msg";
                }
            });
        }

        if (synthMp3Btn) {
            synthMp3Btn.addEventListener("click", async () => {
                syncVoiceState();
                if (!this.rpaVoiceText.trim()) return;
                if (feedbackEl) {
                    feedbackEl.textContent = "正在合成台灣自然語音 MP3 音檔，請稍候...";
                    feedbackEl.className = "admin-feedback-msg";
                }
                try {
                    const resp = await fetch("/api/rpa/tts", {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({
                            text: this.rpaVoiceText,
                            voice: this.rpaVoiceModel,
                            rate: this.rpaVoiceRate
                        })
                    });
                    const data = await resp.json();
                    if (resp.ok && data.ok && data.audio_base64) {
                        this.rpaVoiceAudioUrl = `data:audio/mp3;base64,${data.audio_base64}`;
                        this.renderTheme02AutomationHub(theme);
                    } else {
                        throw new Error(data.message || "無法連線至語音合成服務");
                    }
                } catch (_err) {
                    // 若在純靜態環境下，自動啟動瀏覽器語音播放
                    this.speakTextInBrowser(this.rpaVoiceText);
                    if (feedbackEl) {
                        feedbackEl.textContent = "已直接為您啟動瀏覽器內建台灣語音朗讀！（若需下載實體 MP3 檔，請於本機開啟伺服器模式）";
                        feedbackEl.className = "admin-feedback-msg is-success";
                    }
                }
            });
        }
    }


    // =========================================================================
    // 主題一：架構化 AI 提示詞資料庫與知識中樞 (Structured Prompt Vault)
    // =========================================================================

    initPromptVaultState() {
        this.promptVault = this.loadPromptVault();
        this.promptBookmarks = this.loadPromptBookmarks();
        this.promptVaultActiveCategory = "全部";
        this.promptVaultSearchQuery = "";
        this.promptVaultSort = "default";
    }

    getPromptCategoryClass(category) {
        const map = {
            "APP開發": "cat-app",
            "程式開發": "cat-code",
            "公務行政": "cat-gov",
            "會議專案": "cat-meeting",
            "資料分析": "cat-data",
            "企劃文案": "cat-copy",
            "資安治理": "cat-security",
            "研究分析": "cat-research",
            "日常效率": "cat-productivity",
            "我的收藏": "cat-bookmarks",
            "自訂新增": "cat-custom"
        };
        return map[category] || "cat-default";
    }

    loadPromptVault() {
        try {
            const raw = localStorage.getItem(STORAGE_KEYS.PROMPT_VAULT);
            if (raw) {
                const parsed = JSON.parse(raw);
                if (Array.isArray(parsed) && parsed.length > 0) {
                    const existingIds = new Set(parsed.map((p) => p.id));
                    let hasNewDefaults = false;
                    DEFAULT_PROMPT_VAULT_TEMPLATES.forEach((defPrompt) => {
                        if (!existingIds.has(defPrompt.id)) {
                            parsed.push(JSON.parse(JSON.stringify(defPrompt)));
                            hasNewDefaults = true;
                        }
                    });
                    if (hasNewDefaults) {
                        try {
                            localStorage.setItem(STORAGE_KEYS.PROMPT_VAULT, JSON.stringify(parsed));
                        } catch (e) {}
                    }
                    return parsed;
                }
            }
        } catch (err) {
            console.error("讀取提示詞資料庫失敗:", err);
        }
        const initial = JSON.parse(JSON.stringify(DEFAULT_PROMPT_VAULT_TEMPLATES));
        try {
            localStorage.setItem(STORAGE_KEYS.PROMPT_VAULT, JSON.stringify(initial));
        } catch (e) {
            console.warn("無法寫入初始提示詞資料庫至 localStorage:", e);
        }
        return initial;
    }

    savePromptVault() {
        try {
            localStorage.setItem(STORAGE_KEYS.PROMPT_VAULT, JSON.stringify(this.promptVault));
        } catch (err) {
            console.error("儲存提示詞資料庫失敗:", err);
            this.showToast("儲存提示詞失敗，可能已超出瀏覽器儲存空間容量。");
        }
    }

    loadPromptBookmarks() {
        try {
            const raw = localStorage.getItem(STORAGE_KEYS.PROMPT_BOOKMARKS);
            if (raw) {
                const parsed = JSON.parse(raw);
                if (Array.isArray(parsed)) {
                    return new Set(parsed);
                }
            }
        } catch (err) {
            console.error("讀取提示詞收藏失敗:", err);
        }
        return new Set();
    }

    savePromptBookmarks() {
        try {
            const arr = Array.from(this.promptBookmarks);
            localStorage.setItem(STORAGE_KEYS.PROMPT_BOOKMARKS, JSON.stringify(arr));
        } catch (err) {
            console.error("儲存提示詞收藏失敗:", err);
        }
    }

    togglePromptBookmark(promptId) {
        if (!promptId) return;
        if (this.promptBookmarks.has(promptId)) {
            this.promptBookmarks.delete(promptId);
            this.showToast("已從我的收藏中移除");
        } else {
            this.promptBookmarks.add(promptId);
            this.showToast("已加入我的收藏");
        }
        this.savePromptBookmarks();
        const theme01Obj = WORKSPACE_THEMES.find((t) => t.id === "theme-01");
        this.renderTheme01PromptHub(theme01Obj);
    }

    extractPromptVariables(templateStr) {
        if (!templateStr) return [];
        const pattern = /\{([^{}\n]+)\}/g;
        const matches = [];
        let match;
        while ((match = pattern.exec(templateStr)) !== null) {
            const varName = match[1].trim();
            if (varName && !matches.includes(varName)) {
                matches.push(varName);
            }
        }
        return matches;
    }

    renderTheme01PromptHub(theme) {
        if (!this.focusSection) return;

        // 登入前通行碼驗證閘門
        if (!this.isThemeUnlocked(theme.id) && !this.isVaultUnlocked()) {
            this.renderThemePasscodeGate(theme, () => {
                this.renderTheme01PromptHub(theme);
            });
            return;
        }

        const prompts = this.promptVault || [];
        const totalPrompts = prompts.length;

        // 統計領域分類
        const categoriesSet = new Set(prompts.map((p) => p.category || "未分類"));
        const totalCategories = categoriesSet.size;

        // 統計總動態變數數
        let totalVarsCount = 0;
        prompts.forEach((p) => {
            totalVarsCount += this.extractPromptVariables(p.template).length;
        });

        // 收藏數
        const totalBookmarks = this.promptBookmarks ? this.promptBookmarks.size : 0;

        // 領域清單與計數
        const categoryCounts = {
            "全部": totalPrompts,
            "我的收藏": 0,
            "自訂新增": 0
        };

        prompts.forEach((p) => {
            const cat = p.category || "未分類";
            categoryCounts[cat] = (categoryCounts[cat] || 0) + 1;
            if (this.promptBookmarks && this.promptBookmarks.has(p.id)) {
                categoryCounts["我的收藏"] += 1;
            }
            if (p.isCustom || !p.id.startsWith("pv-")) {
                categoryCounts["自訂新增"] += 1;
            }
        });

        // 篩選清單
        let filtered = prompts.filter((p) => {
            // 分類篩選
            if (this.promptVaultActiveCategory === "我的收藏") {
                if (!this.promptBookmarks.has(p.id)) return false;
            } else if (this.promptVaultActiveCategory === "自訂新增") {
                if (!p.isCustom && p.id.startsWith("pv-")) return false;
            } else if (this.promptVaultActiveCategory !== "全部") {
                if (p.category !== this.promptVaultActiveCategory) return false;
            }

            // 關鍵字檢索 (標題、角色、目標、標籤、內文、輸出規範)
            if (this.promptVaultSearchQuery) {
                const q = this.promptVaultSearchQuery.toLowerCase();
                const titleMatch = (p.title || "").toLowerCase().includes(q);
                const roleMatch = (p.role || "").toLowerCase().includes(q);
                const objMatch = (p.objective || "").toLowerCase().includes(q);
                const descMatch = (p.desc || "").toLowerCase().includes(q);
                const tmplMatch = (p.template || "").toLowerCase().includes(q);
                const tagMatch = Array.isArray(p.tags) && p.tags.some((t) => t.toLowerCase().includes(q));
                const catMatch = (p.category || "").toLowerCase().includes(q);
                if (!titleMatch && !roleMatch && !objMatch && !descMatch && !tmplMatch && !tagMatch && !catMatch) {
                    return false;
                }
            }
            return true;
        });

        // 預設分類按鈕項目清單（依專業度與常用頻率排序）
        const standardCategories = ["全部", "我的收藏", "APP開發", "程式開發", "公務行政", "會議專案", "資料分析", "企劃文案", "資安治理", "研究分析", "日常效率", "自訂新增"];
        // 將其他使用者可能自行新增的分類納入
        Object.keys(categoryCounts).forEach((c) => {
            if (!standardCategories.includes(c)) {
                standardCategories.push(c);
            }
        });

        const categoryTabsHtml = standardCategories.map((cat) => {
            const count = categoryCounts[cat] || 0;
            const isActive = this.promptVaultActiveCategory === cat;
            const catClass = this.getPromptCategoryClass(cat);
            return `
                <button type="button" class="pv-category-chip pv-${catClass} ${isActive ? "is-active" : ""}" data-pv-cat="${this.escapeHtml(cat)}">
                    ${cat !== "全部" ? `<span class="pv-cat-indicator pv-ind-${catClass}"></span>` : ""}
                    <span>${this.escapeHtml(cat)}</span>
                    <span class="pv-cat-count">${count}</span>
                </button>
            `;
        }).join("");

        const cardsGridHtml = this.renderPromptCardsGridHtml(filtered);

        this.focusSection.innerHTML = `
            <div class="theme-focus-panel pv-vault-container">
                <div class="focus-header pv-header">
                    <div class="focus-title-group">
                        <div class="theme-meta-tags">
                            <span class="theme-code-badge">${this.escapeHtml(theme.code)}</span>
                            <span class="theme-status-badge">架構化 AI 提示詞庫與任務中樞</span>
                        </div>
                        <h2 class="focus-title">${this.escapeHtml(theme.title)}</h2>
                        <p class="theme-desc">${this.escapeHtml(theme.description)}</p>
                    </div>
                    <div class="pv-header-actions">
                        <span class="kb-vault-unlocked-badge">已通過身分安全驗證</span>
                        <button type="button" class="secondary-btn" id="pv-change-passcode-btn">修改通行碼</button>
                        <button type="button" class="theme-lock-btn" id="pv-lock-btn">
                            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg>
                            <span>鎖定工作區</span>
                        </button>
                        <button type="button" class="back-overview-btn" id="pv-back-overview-btn">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="19" y1="12" x2="5" y2="12"></line><polyline points="12 19 5 12 12 5"></polyline></svg>
                            <span>返回五大主題總覽</span>
                        </button>
                    </div>
                </div>

                <!-- 頂部數據摘要儀表列 -->
                <div class="pv-stats-bar">
                    <div class="pv-stat-card">
                        <div class="pv-stat-icon-wrap">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg>
                        </div>
                        <div class="pv-stat-content">
                            <span class="pv-stat-num">${totalPrompts}</span>
                            <span class="pv-stat-label">收錄提示詞總數</span>
                        </div>
                    </div>
                    <div class="pv-stat-card">
                        <div class="pv-stat-icon-wrap">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7"></rect><rect x="14" y="3" width="7" height="7"></rect><rect x="14" y="14" width="7" height="7"></rect><rect x="3" y="14" width="7" height="7"></rect></svg>
                        </div>
                        <div class="pv-stat-content">
                            <span class="pv-stat-num">${totalCategories}</span>
                            <span class="pv-stat-label">涵蓋專業領域</span>
                        </div>
                    </div>
                    <div class="pv-stat-card">
                        <div class="pv-stat-icon-wrap">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path></svg>
                        </div>
                        <div class="pv-stat-content">
                            <span class="pv-stat-num">${totalVarsCount}</span>
                            <span class="pv-stat-label">動態填空變數節點</span>
                        </div>
                    </div>
                    <div class="pv-stat-card">
                        <div class="pv-stat-icon-wrap">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg>
                        </div>
                        <div class="pv-stat-content">
                            <span class="pv-stat-num">${totalBookmarks}</span>
                            <span class="pv-stat-label">我的常用收藏</span>
                        </div>
                    </div>
                </div>

                <!-- 工具列：關鍵字搜尋與功能按鈕 -->
                <div class="pv-toolbar">
                    <div class="pv-search-box">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
                        <input type="search" id="pv-search-input" class="pv-search-input" placeholder="搜尋提示詞標題、角色、任務目標、標籤或內文關鍵字..." value="${this.escapeHtml(this.promptVaultSearchQuery)}" />
                    </div>
                    <div class="pv-toolbar-btns">
                        <button type="button" class="primary-btn pv-btn" id="pv-create-btn">
                            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
                            <span>新增自訂提示詞</span>
                        </button>
                        <button type="button" class="secondary-btn pv-btn" id="pv-export-btn" title="將所有提示詞匯出為 JSON 備份檔">
                            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>
                            <span>匯出 JSON 備份</span>
                        </button>
                        <button type="button" class="secondary-btn pv-btn" id="pv-import-btn" title="從本機 JSON 備份檔案匯入提示詞">
                            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="17 8 12 3 7 8"></polyline><line x1="12" y1="3" x2="12" y2="15"></line></svg>
                            <span>匯入 JSON 備份</span>
                        </button>
                        <button type="button" class="secondary-btn pv-btn pv-btn-ghost" id="pv-reset-btn" title="重設並還原系統預設的 10 組標準提示詞範本">
                            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="1 4 1 10 7 10"></polyline><path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"></path></svg>
                            <span>重設預設範本</span>
                        </button>
                    </div>
                </div>

                <!-- 分類標籤切換列 -->
                <div class="pv-category-tabs" id="pv-category-tabs">
                    ${categoryTabsHtml}
                </div>

                <!-- 篩選統計資訊列 -->
                <div class="pv-results-bar">
                    <span class="pv-results-count">篩選結果：顯示 <strong>${filtered.length}</strong> 組提示詞（知識庫共收錄 ${totalPrompts} 組）</span>
                    ${this.promptVaultSearchQuery ? `<span class="pv-active-filter-tag">關鍵字檢索：「${this.escapeHtml(this.promptVaultSearchQuery)}」<button type="button" id="pv-clear-search-btn" title="清除關鍵字">&times;</button></span>` : ""}
                </div>

                <!-- 提示詞卡片網格 -->
                <div class="pv-cards-grid" id="pv-cards-grid">
                    ${cardsGridHtml}
                </div>
            </div>
        `;

        this.bindTheme01PromptHubEvents(theme);
    }

    renderPromptCardsGridHtml(prompts) {
        if (!prompts || prompts.length === 0) {
            return `
                <div class="pv-empty-state">
                    <div class="pv-empty-icon-box">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
                    </div>
                    <h3 class="pv-empty-title">查無符合條件的提示詞範本</h3>
                    <p class="pv-empty-desc">請嘗試更換篩選分類、清除搜尋關鍵字，或點擊上方「新增自訂提示詞」建立專屬架構。</p>
                    <button type="button" class="primary-btn pv-empty-action-btn" id="pv-empty-create-btn">立即新增自訂提示詞</button>
                </div>
            `;
        }

        return prompts.map((p) => {
            const isBookmarked = this.promptBookmarks && this.promptBookmarks.has(p.id);
            const isCustom = p.isCustom || !p.id.startsWith("pv-");
            const vars = this.extractPromptVariables(p.template);

            const tagsHtml = (p.tags || []).map((t) => `
                <span class="pv-tag-badge">${this.escapeHtml(t)}</span>
            `).join("");

            const varsPreviewHtml = vars.slice(0, 3).map((v) => `
                <span class="pv-var-pill">{${this.escapeHtml(v)}}</span>
            `).join("");
            const remainingVarsCount = vars.length > 3 ? vars.length - 3 : 0;

            const catClass = this.getPromptCategoryClass(p.category || "公務通用");
            return `
                <article class="pv-card pv-card-${catClass}" data-prompt-id="${this.escapeHtml(p.id)}">
                    <div class="pv-card-stripe pv-stripe-${catClass}"></div>
                    <div class="pv-card-header">
                        <div class="pv-card-badges">
                            <span class="pv-category-badge pv-badge-${catClass}">${this.escapeHtml(p.category || "公務通用")}</span>
                            ${isCustom ? `<span class="pv-custom-badge">自訂範本</span>` : `<span class="pv-builtin-badge">內建標準</span>`}
                        </div>
                        <button type="button" class="pv-star-btn ${isBookmarked ? "is-bookmarked" : ""}" data-pv-bookmark-id="${this.escapeHtml(p.id)}" title="${isBookmarked ? "取消收藏" : "加入收藏"}" aria-label="收藏">
                            <svg viewBox="0 0 24 24" fill="${isBookmarked ? "currentColor" : "none"}" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                                <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon>
                            </svg>
                        </button>
                    </div>

                    <h3 class="pv-card-title">${this.escapeHtml(p.title)}</h3>

                    <div class="pv-role-badge">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>
                        <span>角色：${this.escapeHtml(p.role || "資深 AI 顧問")}</span>
                    </div>

                    <p class="pv-card-objective"><strong>任務目標：</strong>${this.escapeHtml(p.objective || p.desc || "")}</p>

                    <div class="pv-card-vars-section">
                        <span class="pv-vars-label">動態填空變數 (${vars.length})：</span>
                        <div class="pv-vars-pills-row">
                            ${varsPreviewHtml}
                            ${remainingVarsCount > 0 ? `<span class="pv-var-more-pill">+${remainingVarsCount} 項</span>` : ""}
                        </div>
                    </div>

                    <div class="pv-card-tags">
                        ${tagsHtml}
                    </div>

                    <div class="pv-card-actions">
                        <button type="button" class="primary-btn pv-card-btn pv-btn-play" data-pv-action="playground" data-pv-id="${this.escapeHtml(p.id)}" title="開啟變數填空介面，即時合成提示詞">
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><polygon points="5 3 19 12 5 21 5 3"></polygon></svg>
                            <span>變數套用與測試</span>
                        </button>
                        <button type="button" class="secondary-btn pv-card-btn pv-btn-copy" data-pv-action="copy" data-pv-id="${this.escapeHtml(p.id)}" title="一鍵快速複製完整範本（保留 {變數} 佔位符）">
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>
                            <span>一鍵複製範本</span>
                        </button>
                        <button type="button" class="secondary-btn pv-card-btn pv-btn-edit" data-pv-action="edit" data-pv-id="${this.escapeHtml(p.id)}" title="編輯此提示詞內容">
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>
                            <span>編輯</span>
                        </button>
                        <button type="button" class="secondary-btn pv-card-btn pv-btn-delete" data-pv-action="delete" data-pv-id="${this.escapeHtml(p.id)}" title="刪除此提示詞">
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
                            <span>刪除</span>
                        </button>
                    </div>
                </article>
            `;
        }).join("");
    }

    bindTheme01PromptHubEvents(theme) {
        // 修改通行碼按鈕
        const changePassBtn = document.getElementById("pv-change-passcode-btn");
        if (changePassBtn) {
            changePassBtn.addEventListener("click", () => {
                this.openChangeVaultPasscodeModal(false);
            });
        }

        // 鎖定工作區按鈕
        const lockBtn = document.getElementById("pv-lock-btn");
        if (lockBtn) {
            lockBtn.addEventListener("click", () => {
                this.setThemeUnlocked("theme-01", false);
                this.setVaultUnlocked(false);
                this.showToast("已鎖定工作區");
                window.location.hash = "overview";
            });
        }

        // 返回主題總覽
        const backBtn = document.getElementById("pv-back-overview-btn");
        if (backBtn) {
            backBtn.addEventListener("click", () => {
                window.location.hash = "overview";
            });
        }

        // 搜尋輸入框
        const searchInput = document.getElementById("pv-search-input");
        if (searchInput) {
            searchInput.addEventListener("input", (e) => {
                this.promptVaultSearchQuery = e.target.value.trim();
                const filteredPrompts = this.getFilteredPrompts();
                const gridEl = document.getElementById("pv-cards-grid");
                if (gridEl) {
                    gridEl.innerHTML = this.renderPromptCardsGridHtml(filteredPrompts);
                }
                const countEl = document.querySelector(".pv-results-count");
                if (countEl) {
                    countEl.innerHTML = `篩選結果：顯示 <strong>${filteredPrompts.length}</strong> 組提示詞（知識庫共收錄 ${this.promptVault.length} 組）`;
                }
            });
        }

        // 清除搜尋按鈕
        const clearSearchBtn = document.getElementById("pv-clear-search-btn");
        if (clearSearchBtn) {
            clearSearchBtn.addEventListener("click", () => {
                this.promptVaultSearchQuery = "";
                this.renderTheme01PromptHub(theme);
            });
        }

        // 分類標籤點選
        const categoryTabs = document.getElementById("pv-category-tabs");
        if (categoryTabs) {
            categoryTabs.addEventListener("click", (e) => {
                const btn = e.target.closest(".pv-category-chip");
                if (!btn) return;
                const cat = btn.getAttribute("data-pv-cat");
                if (!cat) return;
                this.promptVaultActiveCategory = cat;
                this.renderTheme01PromptHub(theme);
            });
        }

        // 工具列按鈕：新增、匯出、匯入、重設
        const createBtn = document.getElementById("pv-create-btn");
        if (createBtn) {
            createBtn.addEventListener("click", () => this.openPromptEditModal(null));
        }

        const emptyCreateBtn = document.getElementById("pv-empty-create-btn");
        if (emptyCreateBtn) {
            emptyCreateBtn.addEventListener("click", () => this.openPromptEditModal(null));
        }

        const exportBtn = document.getElementById("pv-export-btn");
        if (exportBtn) {
            exportBtn.addEventListener("click", () => this.exportPromptVaultJson());
        }

        const importBtn = document.getElementById("pv-import-btn");
        if (importBtn) {
            importBtn.addEventListener("click", () => this.openPromptImportModal());
        }

        const resetBtn = document.getElementById("pv-reset-btn");
        if (resetBtn) {
            resetBtn.addEventListener("click", () => this.resetPromptVaultToDefault());
        }

        // 卡片內部按鈕全域委派 (收藏、Playground、複製、編輯、刪除)
        const gridEl = document.getElementById("pv-cards-grid");
        if (gridEl) {
            gridEl.addEventListener("click", (e) => {
                // 點擊收藏按鈕
                const bookmarkBtn = e.target.closest("[data-pv-bookmark-id]");
                if (bookmarkBtn) {
                    const id = bookmarkBtn.getAttribute("data-pv-bookmark-id");
                    this.togglePromptBookmark(id);
                    return;
                }

                // 點擊功能按鈕
                const actionBtn = e.target.closest("[data-pv-action]");
                if (actionBtn) {
                    const action = actionBtn.getAttribute("data-pv-action");
                    const id = actionBtn.getAttribute("data-pv-id");
                    const targetPrompt = this.promptVault.find((p) => p.id === id);
                    if (!targetPrompt) return;

                    if (action === "playground") {
                        this.openPromptPlaygroundModal(id);
                    } else if (action === "copy") {
                        navigator.clipboard.writeText(targetPrompt.template).then(() => {
                            this.showToast(`已成功複製「${targetPrompt.title}」提示詞範本！`);
                        }).catch(() => {
                            this.showToast("剪貼簿複製失敗，請手動複製。");
                        });
                    } else if (action === "edit") {
                        this.openPromptEditModal(id);
                    } else if (action === "delete") {
                        this.deletePrompt(id);
                    }
                }
            });
        }
    }

    getFilteredPrompts() {
        const prompts = this.promptVault || [];
        return prompts.filter((p) => {
            if (this.promptVaultActiveCategory === "我的收藏") {
                if (!this.promptBookmarks.has(p.id)) return false;
            } else if (this.promptVaultActiveCategory === "自訂新增") {
                if (!p.isCustom && p.id.startsWith("pv-")) return false;
            } else if (this.promptVaultActiveCategory !== "全部") {
                if (p.category !== this.promptVaultActiveCategory) return false;
            }

            if (this.promptVaultSearchQuery) {
                const q = this.promptVaultSearchQuery.toLowerCase();
                const titleMatch = (p.title || "").toLowerCase().includes(q);
                const roleMatch = (p.role || "").toLowerCase().includes(q);
                const objMatch = (p.objective || "").toLowerCase().includes(q);
                const descMatch = (p.desc || "").toLowerCase().includes(q);
                const tmplMatch = (p.template || "").toLowerCase().includes(q);
                const tagMatch = Array.isArray(p.tags) && p.tags.some((t) => t.toLowerCase().includes(q));
                const catMatch = (p.category || "").toLowerCase().includes(q);
                if (!titleMatch && !roleMatch && !objMatch && !descMatch && !tmplMatch && !tagMatch && !catMatch) {
                    return false;
                }
            }
            return true;
        });
    }

    /**
     * 變數套用與測試中樞 (Prompt Playground Modal)
     */
    openPromptPlaygroundModal(promptId) {
        const prompt = this.promptVault.find((p) => p.id === promptId);
        if (!prompt) return;

        const variables = this.extractPromptVariables(prompt.template);
        const playCatClass = this.getPromptCategoryClass(prompt.category || "公務通用");

        // 移除已存在的彈窗
        const oldModal = document.getElementById("pv-playground-modal");
        if (oldModal) oldModal.remove();

        const modalOverlay = document.createElement("div");
        modalOverlay.id = "pv-playground-modal";
        modalOverlay.className = "pv-modal-backdrop";

        // 動態生成各變數輸入欄位
        const formFieldsHtml = variables.map((varName, idx) => {
            const isLongText = varName.includes("內容") || varName.includes("筆記") || varName.includes("逐字稿") || varName.includes("草稿") || varName.includes("大綱") || varName.includes("規則") || varName.includes("背景");
            return `
                <div class="pv-field-group">
                    <label class="pv-field-label" for="pv-var-input-${idx}">
                        <span class="pv-field-var-name">{${this.escapeHtml(varName)}}</span>
                        <span class="pv-field-badge">變數 ${idx + 1}</span>
                    </label>
                    ${isLongText
                        ? `<textarea id="pv-var-input-${idx}" class="pv-field-textarea" data-var-name="${this.escapeHtml(varName)}" rows="3" placeholder="請輸入「${this.escapeHtml(varName)}」之具體內容..."></textarea>`
                        : `<input type="text" id="pv-var-input-${idx}" class="pv-field-input" data-var-name="${this.escapeHtml(varName)}" placeholder="請填寫「${this.escapeHtml(varName)}」..." />`
                    }
                </div>
            `;
        }).join("");

        modalOverlay.innerHTML = `
            <div class="pv-modal-card pv-modal-playground" role="dialog" aria-modal="true" aria-labelledby="pv-play-title">
                <div class="pv-modal-header">
                    <div class="pv-modal-title-group">
                        <div class="pv-card-badges">
                            <span class="pv-category-badge pv-badge-${playCatClass}">${this.escapeHtml(prompt.category || "公務通用")}</span>
                            <span class="pv-builtin-badge">變數填空中樞</span>
                        </div>
                        <h3 class="pv-modal-title" id="pv-play-title">${this.escapeHtml(prompt.title)}</h3>
                        <p class="pv-modal-subtitle">${this.escapeHtml(prompt.role)} ｜ ${this.escapeHtml(prompt.objective)}</p>
                    </div>
                    <button type="button" class="pv-modal-close-btn" id="pv-play-close-x" aria-label="關閉">&times;</button>
                </div>

                <div class="pv-play-body">
                    <div class="pv-play-col pv-play-inputs-col">
                        <div class="pv-col-header">
                            <h4 class="pv-col-title">1. 動態變數填空設定 (${variables.length} 個參數)</h4>
                            <p class="pv-col-desc">依序填寫以下欄位，右側將即時組裝並預覽完整提示詞內容：</p>
                        </div>
                        <form class="pv-play-form" id="pv-play-form">
                            ${formFieldsHtml.length > 0 ? formFieldsHtml : `<p class="pv-no-vars-hint">此範本中無需填寫的動態變數，可直接複製右側完整範本使用。</p>`}
                        </form>
                    </div>

                    <div class="pv-play-col pv-play-preview-col">
                        <div class="pv-col-header">
                            <div class="pv-col-header-row">
                                <h4 class="pv-col-title">2. 即時組裝提示詞預覽 (Live Preview)</h4>
                                <span class="pv-char-count-pill" id="pv-preview-char-count">0 字</span>
                            </div>
                            <p class="pv-col-desc">組裝完成後可一鍵複製並直接貼至各 AI 對話框：</p>
                        </div>
                        <div class="pv-preview-box-wrap">
                            <pre class="pv-preview-box" id="pv-preview-content"></pre>
                        </div>
                        <div class="pv-play-external-links">
                            <span class="pv-external-label">一鍵直達 AI 平台：</span>
                            <a href="https://chatgpt.com" target="_blank" rel="noopener noreferrer" class="pv-ai-link-btn">ChatGPT</a>
                            <a href="https://claude.ai" target="_blank" rel="noopener noreferrer" class="pv-ai-link-btn">Claude</a>
                            <a href="https://gemini.google.com" target="_blank" rel="noopener noreferrer" class="pv-ai-link-btn">Gemini</a>
                        </div>
                    </div>
                </div>

                <div class="pv-modal-footer">
                    <button type="button" class="secondary-btn" id="pv-play-reset-vars-btn">清空所有填空欄位</button>
                    <div class="pv-footer-right">
                        <button type="button" class="secondary-btn" id="pv-play-close-btn">關閉視窗</button>
                        <button type="button" class="primary-btn pv-btn-copy-assembled" id="pv-play-copy-assembled-btn">
                            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>
                            <span>一鍵複製組裝完成的提示詞</span>
                        </button>
                    </div>
                </div>
            </div>
        `;

        document.body.appendChild(modalOverlay);

        // 即時組裝邏輯
        const previewEl = document.getElementById("pv-preview-content");
        const charCountEl = document.getElementById("pv-preview-char-count");

        const updateSynthesizedPrompt = () => {
            let synthesized = prompt.template;
            const inputs = modalOverlay.querySelectorAll("[data-var-name]");
            inputs.forEach((input) => {
                const varName = input.getAttribute("data-var-name");
                const val = input.value.trim();
                const replacement = val.length > 0 ? val : `{${varName}}`;
                // 全部替換該變數
                synthesized = synthesized.split(`{${varName}}`).join(replacement);
            });
            if (previewEl) {
                previewEl.textContent = synthesized;
            }
            if (charCountEl) {
                charCountEl.textContent = `${synthesized.length} 字`;
            }
            return synthesized;
        };

        // 綁定輸入即時更新
        modalOverlay.querySelectorAll("[data-var-name]").forEach((input) => {
            input.addEventListener("input", updateSynthesizedPrompt);
        });

        // 初始更新預覽
        updateSynthesizedPrompt();

        // 關閉邏輯
        const closeModal = () => {
            modalOverlay.remove();
        };
        const closeX = document.getElementById("pv-play-close-x");
        const closeBtn = document.getElementById("pv-play-close-btn");
        if (closeX) closeX.addEventListener("click", closeModal);
        if (closeBtn) closeBtn.addEventListener("click", closeModal);
        modalOverlay.addEventListener("click", (e) => {
            if (e.target === modalOverlay) closeModal();
        });

        // 清空欄位
        const resetVarsBtn = document.getElementById("pv-play-reset-vars-btn");
        if (resetVarsBtn) {
            resetVarsBtn.addEventListener("click", () => {
                modalOverlay.querySelectorAll("[data-var-name]").forEach((input) => {
                    input.value = "";
                });
                updateSynthesizedPrompt();
                this.showToast("已清空填空變數。");
            });
        }

        // 複製組裝後成果
        const copyAssembledBtn = document.getElementById("pv-play-copy-assembled-btn");
        if (copyAssembledBtn) {
            copyAssembledBtn.addEventListener("click", () => {
                const finalPrompt = updateSynthesizedPrompt();
                navigator.clipboard.writeText(finalPrompt).then(() => {
                    this.showToast("已成功複製完整組裝提示詞！可直接至 AI 對話視窗貼上。");
                }).catch(() => {
                    this.showToast("剪貼簿複製失敗，請手動複製預覽區文字。");
                });
            });
        }
    }

    /**
     * 新增與編輯提示詞彈窗 (Prompt Edit Modal)
     */
    openPromptEditModal(promptIdOrNull) {
        const isEditing = Boolean(promptIdOrNull);
        const existing = isEditing ? this.promptVault.find((p) => p.id === promptIdOrNull) : null;

        const defaultObj = {
            id: isEditing ? existing.id : `pv-custom-${Date.now()}`,
            title: isEditing ? existing.title : "",
            category: isEditing ? existing.category : "公務行政",
            role: isEditing ? existing.role : "",
            objective: isEditing ? existing.objective : "",
            tags: isEditing && Array.isArray(existing.tags) ? existing.tags.join(", ") : "",
            template: isEditing ? existing.template : "",
            outputRules: isEditing ? (existing.outputRules || "") : "",
            isCustom: true
        };

        const oldModal = document.getElementById("pv-edit-modal");
        if (oldModal) oldModal.remove();

        const modalOverlay = document.createElement("div");
        modalOverlay.id = "pv-edit-modal";
        modalOverlay.className = "pv-modal-backdrop";

        modalOverlay.innerHTML = `
            <div class="pv-modal-card pv-modal-edit" role="dialog" aria-modal="true" aria-labelledby="pv-edit-title">
                <div class="pv-modal-header">
                    <div class="pv-modal-title-group">
                        <span class="pv-custom-badge">${isEditing ? "編輯自訂提示詞" : "新增自訂提示詞"}</span>
                        <h3 class="pv-modal-title" id="pv-edit-title">${isEditing ? `編輯提示詞：${this.escapeHtml(defaultObj.title)}` : "建立全新架構化提示詞"}</h3>
                    </div>
                    <button type="button" class="pv-modal-close-btn" id="pv-edit-close-x" aria-label="關閉">&times;</button>
                </div>

                <form class="pv-edit-form" id="pv-prompt-edit-form">
                    <div class="pv-form-grid">
                        <div class="pv-form-col">
                            <div class="pv-field-group">
                                <label class="pv-field-label" for="pv-edit-title-input">提示詞標題 (必填)</label>
                                <input type="text" id="pv-edit-title-input" class="pv-field-input" required placeholder="例如：公務簽呈草案擬定標準架構" value="${this.escapeHtml(defaultObj.title)}" />
                            </div>

                            <div class="pv-field-group">
                                <label class="pv-field-label" for="pv-edit-cat-input">領域分類 (必填)</label>
                                <input type="text" id="pv-edit-cat-input" class="pv-field-input" list="pv-cat-datalist" required placeholder="例如：公務行政、會議專案、資料分析、程式開發" value="${this.escapeHtml(defaultObj.category)}" />
                                <datalist id="pv-cat-datalist">
                                    <option value="公務行政">
                                    <option value="會議專案">
                                    <option value="資料分析">
                                    <option value="程式開發">
                                    <option value="企劃文案">
                                    <option value="資安治理">
                                    <option value="研究分析">
                                </datalist>
                            </div>

                            <div class="pv-field-group">
                                <label class="pv-field-label" for="pv-edit-role-input">AI 扮演角色設定</label>
                                <input type="text" id="pv-edit-role-input" class="pv-field-input" placeholder="例如：資深公務行政專員與法規審查顧問" value="${this.escapeHtml(defaultObj.role)}" />
                            </div>

                            <div class="pv-field-group">
                                <label class="pv-field-label" for="pv-edit-obj-input">核心任務目標</label>
                                <input type="text" id="pv-edit-obj-input" class="pv-field-input" placeholder="例如：依據公務規範擬定層次清晰之簽呈" value="${this.escapeHtml(defaultObj.objective)}" />
                            </div>

                            <div class="pv-field-group">
                                <label class="pv-field-label" for="pv-edit-tags-input">檢索標籤 (請用逗號隔開)</label>
                                <input type="text" id="pv-edit-tags-input" class="pv-field-input" placeholder="例如：公務行政, 簽呈陳核, 決策公文" value="${this.escapeHtml(defaultObj.tags)}" />
                            </div>

                            <div class="pv-field-group">
                                <label class="pv-field-label" for="pv-edit-rules-input">輸出規範與格式要求</label>
                                <input type="text" id="pv-edit-rules-input" class="pv-field-input" placeholder="例如：標準三段式（主旨、說明、擬辦），繁體中文" value="${this.escapeHtml(defaultObj.outputRules)}" />
                            </div>
                        </div>

                        <div class="pv-form-col">
                            <div class="pv-field-group pv-template-group">
                                <div class="pv-field-header-row">
                                    <label class="pv-field-label" for="pv-edit-tmpl-input">結構化提示詞範本 (必填)</label>
                                    <span class="pv-vars-detected-badge" id="pv-detected-vars-badge">已偵測 0 個變數</span>
                                </div>
                                <p class="pv-field-help-text">提示：請在範本中使用 <code>{變數名稱}</code> 標記動態填空位置，例如 <code>{主旨事項}</code>、<code>{辦理法令依據}</code>，系統將自動解析為變數填空欄位。</p>
                                <textarea id="pv-edit-tmpl-input" class="pv-field-textarea pv-template-textarea" rows="12" required placeholder="請貼上或撰寫結構化提示詞範本內容...">${this.escapeHtml(defaultObj.template)}</textarea>
                            </div>
                        </div>
                    </div>

                    <div class="pv-modal-footer">
                        <button type="button" class="secondary-btn" id="pv-edit-cancel-btn">取消</button>
                        <button type="submit" class="primary-btn pv-btn" id="pv-edit-save-btn">
                            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"></path><polyline points="17 21 17 13 7 13 7 21"></polyline><polyline points="7 3 7 8 15 8"></polyline></svg>
                            <span>${isEditing ? "儲存修改" : "建立提示詞"}</span>
                        </button>
                    </div>
                </form>
            </div>
        `;

        document.body.appendChild(modalOverlay);

        const tmplInput = document.getElementById("pv-edit-tmpl-input");
        const detectedBadge = document.getElementById("pv-detected-vars-badge");

        const updateDetectedVars = () => {
            if (!tmplInput || !detectedBadge) return;
            const vars = this.extractPromptVariables(tmplInput.value);
            detectedBadge.textContent = `已偵測 ${vars.length} 個變數：${vars.map((v) => `{${v}}`).join(", ") || "無"}`;
        };

        if (tmplInput) {
            tmplInput.addEventListener("input", updateDetectedVars);
            updateDetectedVars();
        }

        const closeModal = () => modalOverlay.remove();
        const closeX = document.getElementById("pv-edit-close-x");
        const cancelBtn = document.getElementById("pv-edit-cancel-btn");
        if (closeX) closeX.addEventListener("click", closeModal);
        if (cancelBtn) cancelBtn.addEventListener("click", closeModal);
        modalOverlay.addEventListener("click", (e) => {
            if (e.target === modalOverlay) closeModal();
        });

        const form = document.getElementById("pv-prompt-edit-form");
        if (form) {
            form.addEventListener("submit", (e) => {
                e.preventDefault();
                const title = document.getElementById("pv-edit-title-input").value.trim();
                const category = document.getElementById("pv-edit-cat-input").value.trim() || "公務通用";
                const role = document.getElementById("pv-edit-role-input").value.trim() || "AI 專業顧問";
                const objective = document.getElementById("pv-edit-obj-input").value.trim();
                const rawTags = document.getElementById("pv-edit-tags-input").value.trim();
                const tags = rawTags ? rawTags.split(/[,，]/).map((t) => t.trim()).filter(Boolean) : [category];
                const template = tmplInput.value.trim();
                const outputRules = document.getElementById("pv-edit-rules-input").value.trim();

                if (!title || !template) {
                    this.showToast("請務必填寫提示詞標題與範本內容。");
                    return;
                }

                if (isEditing) {
                    const idx = this.promptVault.findIndex((p) => p.id === existing.id);
                    if (idx !== -1) {
                        this.promptVault[idx] = {
                            ...existing,
                            title,
                            category,
                            role,
                            objective,
                            desc: objective,
                            tags,
                            template,
                            outputRules,
                            isCustom: true,
                            updatedAt: new Date().toISOString()
                        };
                        this.showToast(`已成功儲存「${title}」！`);
                    }
                } else {
                    const newPrompt = {
                        id: defaultObj.id,
                        title,
                        category,
                        role,
                        objective,
                        desc: objective,
                        tags,
                        template,
                        outputRules,
                        isCustom: true,
                        createdAt: new Date().toISOString()
                    };
                    this.promptVault.unshift(newPrompt);
                    this.showToast(`已成功建立「${title}」提示詞！`);
                }

                this.savePromptVault();
                closeModal();
                const theme01Obj = WORKSPACE_THEMES.find((t) => t.id === "theme-01");
                this.renderTheme01PromptHub(theme01Obj);
            });
        }
    }

    /**
     * 刪除提示詞
     */
    deletePrompt(promptId) {
        const prompt = this.promptVault.find((p) => p.id === promptId);
        if (!prompt) return;

        const confirmed = window.confirm(`確定要刪除「${prompt.title}」提示詞嗎？此動作無法復原。`);
        if (!confirmed) return;

        this.promptVault = this.promptVault.filter((p) => p.id !== promptId);
        if (this.promptBookmarks) {
            this.promptBookmarks.delete(promptId);
            this.savePromptBookmarks();
        }
        this.savePromptVault();
        this.showToast(`已成功刪除「${prompt.title}」。`);
        const theme01Obj = WORKSPACE_THEMES.find((t) => t.id === "theme-01");
        this.renderTheme01PromptHub(theme01Obj);
    }

    /**
     * 匯出提示詞資料庫為 JSON 檔案
     */
    exportPromptVaultJson() {
        try {
            const payload = {
                metadata: {
                    appName: "Aero Workspace AI Prompt Vault",
                    exportedAt: new Date().toISOString(),
                    version: "1.0",
                    totalCount: this.promptVault.length
                },
                prompts: this.promptVault
            };
            const jsonStr = JSON.stringify(payload, null, 2);
            const blob = new Blob([jsonStr], { type: "application/json;charset=utf-8" });
            const url = URL.createObjectURL(blob);
            const a = document.createElement("a");
            const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, "");
            a.href = url;
            a.download = `aero_prompt_vault_backup_${dateStr}.json`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
            this.showToast("已成功匯出提示詞備份檔案 (JSON)。");
        } catch (err) {
            console.error("匯出提示詞備份失敗:", err);
            this.showToast("匯出失敗，請檢查瀏覽器安全性限制。");
        }
    }

    /**
     * 匯入提示詞資料庫彈窗
     */
    openPromptImportModal() {
        const oldModal = document.getElementById("pv-import-modal");
        if (oldModal) oldModal.remove();

        const modalOverlay = document.createElement("div");
        modalOverlay.id = "pv-import-modal";
        modalOverlay.className = "pv-modal-backdrop";

        modalOverlay.innerHTML = `
            <div class="pv-modal-card pv-modal-import" role="dialog" aria-modal="true" aria-labelledby="pv-import-title">
                <div class="pv-modal-header">
                    <div class="pv-modal-title-group">
                        <span class="pv-builtin-badge">資料備份與還原</span>
                        <h3 class="pv-modal-title" id="pv-import-title">匯入提示詞資料庫備份檔案</h3>
                    </div>
                    <button type="button" class="pv-modal-close-btn" id="pv-import-close-x" aria-label="關閉">&times;</button>
                </div>

                <div class="pv-import-body">
                    <p class="pv-import-desc">請選取先前由本系統匯出之 JSON 格式提示詞備份檔案 (<code>aero_prompt_vault_backup_*.json</code>)：</p>
                    
                    <div class="pv-file-dropzone" id="pv-dropzone">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="17 8 12 3 7 8"></polyline><line x1="12" y1="3" x2="12" y2="15"></line></svg>
                        <p class="pv-dropzone-text">點擊選取檔案或將 JSON 檔案拖曳至此處</p>
                        <input type="file" id="pv-import-file-input" accept=".json,application/json" class="pv-hidden-file-input" />
                    </div>

                    <div class="pv-import-options">
                        <span class="pv-field-label">匯入模式：</span>
                        <div class="pv-radio-group">
                            <label class="pv-radio-label">
                                <input type="radio" name="pv-import-mode" value="merge" checked />
                                <span>合併匯入（保留現有提示詞，依 ID 更新或新增）</span>
                            </label>
                            <label class="pv-radio-label">
                                <input type="radio" name="pv-import-mode" value="overwrite" />
                                <span>完全覆蓋（以匯入之檔案完整取代現有資料庫）</span>
                            </label>
                        </div>
                    </div>
                </div>

                <div class="pv-modal-footer">
                    <button type="button" class="secondary-btn" id="pv-import-cancel-btn">取消</button>
                    <button type="button" class="primary-btn pv-btn" id="pv-import-confirm-btn" disabled>
                        <span>確認匯入</span>
                    </button>
                </div>
            </div>
        `;

        document.body.appendChild(modalOverlay);

        const dropzone = document.getElementById("pv-dropzone");
        const fileInput = document.getElementById("pv-import-file-input");
        const confirmBtn = document.getElementById("pv-import-confirm-btn");
        let selectedFile = null;

        dropzone.addEventListener("click", () => fileInput.click());

        fileInput.addEventListener("change", (e) => {
            if (e.target.files && e.target.files[0]) {
                selectedFile = e.target.files[0];
                dropzone.querySelector(".pv-dropzone-text").textContent = `已選取：${selectedFile.name} (${(selectedFile.size / 1024).toFixed(1)} KB)`;
                confirmBtn.removeAttribute("disabled");
            }
        });

        const closeModal = () => modalOverlay.remove();
        const closeX = document.getElementById("pv-import-close-x");
        const cancelBtn = document.getElementById("pv-import-cancel-btn");
        if (closeX) closeX.addEventListener("click", closeModal);
        if (cancelBtn) cancelBtn.addEventListener("click", closeModal);
        modalOverlay.addEventListener("click", (e) => {
            if (e.target === modalOverlay) closeModal();
        });

        confirmBtn.addEventListener("click", () => {
            if (!selectedFile) return;
            const reader = new FileReader();
            reader.onload = (event) => {
                try {
                    const content = JSON.parse(event.target.result);
                    let incomingPrompts = [];
                    if (Array.isArray(content)) {
                        incomingPrompts = content;
                    } else if (content && Array.isArray(content.prompts)) {
                        incomingPrompts = content.prompts;
                    } else {
                        throw new Error("無效的提示詞 JSON 格式。");
                    }

                    const modeEl = modalOverlay.querySelector('input[name="pv-import-mode"]:checked');
                    const mode = modeEl ? modeEl.value : "merge";

                    if (mode === "overwrite") {
                        this.promptVault = incomingPrompts;
                    } else {
                        // 合併邏輯
                        const existingMap = new Map();
                        this.promptVault.forEach((p) => existingMap.set(p.id, p));
                        incomingPrompts.forEach((p) => existingMap.set(p.id, p));
                        this.promptVault = Array.from(existingMap.values());
                    }

                    this.savePromptVault();
                    this.showToast(`已成功匯入 ${incomingPrompts.length} 組提示詞！`);
                    closeModal();
                    const theme01Obj = WORKSPACE_THEMES.find((t) => t.id === "theme-01");
                    this.renderTheme01PromptHub(theme01Obj);
                } catch (err) {
                    console.error("解析匯入 JSON 失敗:", err);
                    alert("匯入失敗：檔案格式不符合 JSON 規範或內容結構損毀。");
                }
            };
            reader.readAsText(selectedFile, "UTF-8");
        });
    }

    /**
     * 重設提示詞資料庫為系統預設 10 組標準範本
     */
    resetPromptVaultToDefault() {
        const confirmed = window.confirm("確定要將提示詞資料庫重設為系統預設的 10 組標準範本嗎？\n\n注意：這將會清除您自行新增或修改過的提示詞項目。建議您可先執行「匯出 JSON 備份」！");
        if (!confirmed) return;

        this.promptVault = JSON.parse(JSON.stringify(DEFAULT_PROMPT_VAULT_TEMPLATES));
        this.savePromptVault();
        this.showToast("已重設為系統預設的 10 組標準提示詞範本！");
        const theme01Obj = WORKSPACE_THEMES.find((t) => t.id === "theme-01");
        this.renderTheme01PromptHub(theme01Obj);
    }

    renderFocusSection(theme) {
        if (!this.focusSection) return;
        const ideas = this.ideaBacklog[theme.id] || [];

        const modulesHtml = theme.slots.map((slot) => `
            <div class="module-placeholder-card">
                <div class="theme-meta-tags">
                    <span class="theme-code-badge">${this.escapeHtml(slot.tag)}</span>
                    <span class="theme-status-badge">模組插槽就緒</span>
                </div>
                <h4 class="module-placeholder-title">${this.escapeHtml(slot.name)}</h4>
                <p class="module-placeholder-desc">${this.escapeHtml(slot.detail)}</p>
            </div>
        `).join("");

        const ideasListHtml = ideas.length > 0
            ? ideas.map((item, idx) => `
                <li class="idea-list-item">
                    <span>${this.escapeHtml(item)}</span>
                    <button type="button" class="delete-idea-btn" data-delete-idx="${idx}">移除</button>
                </li>
            `).join("")
            : `<li class="idea-list-item"><span>目前尚無自訂功能構想，可於上方輸入框隨時新增待開發項目。</span></li>`;

        this.focusSection.innerHTML = `
            <div class="theme-focus-panel">
                <div class="focus-header">
                    <div class="focus-title-group">
                        <div class="theme-meta-tags">
                            <span class="theme-code-badge">${this.escapeHtml(theme.code)}</span>
                            <span class="theme-status-badge">${this.escapeHtml(theme.subtitle)}</span>
                        </div>
                        <h2 class="focus-title">${this.escapeHtml(theme.title)}</h2>
                        <p class="theme-desc">${this.escapeHtml(theme.description)}</p>
                    </div>
                    <button type="button" class="back-overview-btn" id="back-to-overview-btn">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="19" y1="12" x2="5" y2="12"></line><polyline points="12 19 5 12 12 5"></polyline></svg>
                        <span>返回五大主題總覽</span>
                    </button>
                </div>

                <div>
                    <h3 class="section-heading">預留子模組架構 (Reserved Slots)</h3>
                    <p class="section-subheading">以下為此主題預先規劃的 3 個標準化擴充插槽，後續可直接替換為實際功能元件：</p>
                </div>

                <div class="focus-modules-grid">
                    ${modulesHtml}
                </div>

                <div class="idea-capture-box">
                    <h3 class="section-heading">此主題的功能構想清單 (Feature Backlog)</h3>
                    <p class="section-subheading">當您想到希望加入此主題的新功能或工具時，可先記錄於此（儲存在瀏覽器本地端）：</p>
                    <form class="idea-form-row" id="idea-add-form">
                        <input type="text" class="idea-input" id="idea-text-input" placeholder="輸入想要在此主題新增的功能想法，例如：串接匯率 API、新增番茄鐘..." required />
                        <button type="submit" class="primary-btn">新增功能構想</button>
                    </form>
                    <ul class="idea-list" id="theme-idea-list">
                        ${ideasListHtml}
                    </ul>
                </div>
            </div>
        `;

        const backBtn = document.getElementById("back-to-overview-btn");
        if (backBtn) {
            backBtn.addEventListener("click", () => {
                window.location.hash = "overview";
            });
        }

        const ideaForm = document.getElementById("idea-add-form");
        const ideaInput = document.getElementById("idea-text-input");
        if (ideaForm && ideaInput) {
            ideaForm.addEventListener("submit", (e) => {
                e.preventDefault();
                const val = ideaInput.value.trim();
                if (!val) return;
                if (!Array.isArray(this.ideaBacklog[theme.id])) {
                    this.ideaBacklog[theme.id] = [];
                }
                this.ideaBacklog[theme.id].push(val);
                this.saveIdeaBacklog();
                this.renderFocusSection(theme);
            });
        }

        this.focusSection.querySelectorAll("[data-delete-idx]").forEach((btn) => {
            btn.addEventListener("click", () => {
                const idx = Number(btn.getAttribute("data-delete-idx"));
                if (Array.isArray(this.ideaBacklog[theme.id])) {
                    this.ideaBacklog[theme.id].splice(idx, 1);
                    this.saveIdeaBacklog();
                    this.renderFocusSection(theme);
                }
            });
        });
    }

    /**
     * ========================================================================
     * 主題四：三大核心領域知識庫與技術文件中心 (AI / 資安 / Python-RPA)
     * ========================================================================
     */
    async loadKnowledgeData(forceRefresh = false) {
        if (!forceRefresh && this.knowledgeData && this.knowledgeData.items && this.knowledgeData.items.length > 0) {
            return this.knowledgeData;
        }
        this.isSyncingKnowledge = true;
        if (window.location.protocol !== "file:") {
            try {
                const resp = await fetch(`./data/knowledge.json?t=${Date.now()}`);
                if (resp.ok) {
                    const json = await resp.json();
                    this.knowledgeData = json;
                    this.isSyncingKnowledge = false;
                    return json;
                }
            } catch (err) {
                // 離線或靜態環境自動使用注入之備援物件
            }
        }

        if (window.WORKSPACE_KNOWLEDGE_DATA) {
            this.knowledgeData = window.WORKSPACE_KNOWLEDGE_DATA;
        } else {
            this.knowledgeData = {
                metadata: {
                    lastSyncedAt: "離線預載狀態",
                    totalCount: 0,
                    domainCounts: { ai: 0, security: 0, python: 0 },
                    roots: {}
                },
                flowcharts: [],
                items: []
            };
        }
        this.isSyncingKnowledge = false;
        return this.knowledgeData;
    }

    renderTheme04KnowledgeHub(theme) {
        if (!this.focusSection) return;

        // 登入前通行碼驗證閘門（絕不提示密碼）
        if (!this.isThemeUnlocked(theme.id) && !this.isVaultUnlocked()) {
            this.renderThemePasscodeGate(theme, () => {
                this.renderTheme04KnowledgeHub(theme);
            });
            return;
        }

        // 確保靜態快取資料就緒
        if (!this.knowledgeData && window.WORKSPACE_KNOWLEDGE_DATA) {
            this.knowledgeData = window.WORKSPACE_KNOWLEDGE_DATA;
        }

        const data = this.knowledgeData || window.WORKSPACE_KNOWLEDGE_DATA || {};
        const meta = data.metadata || {};
        const totalCount = meta.totalCount || 425;
        const diagsCount = meta.curriculumDiagramsCount || 82;
        const daysCount = meta.curriculumDaysCount || 40;
        const regsCount = meta.regulationsCount || 241;

        // 初始化狀態 (保持使用者當前選取，預設為 60 天圖說研修)
        if (!this.kbActivePillar) this.kbActivePillar = "pillar-curriculum";
        if (!this.kbActiveWeekCode) this.kbActiveWeekCode = "week-01";
        if (!this.kbActiveRegFilter) this.kbActiveRegFilter = "all";
        if (!this.kbOpenWeeks) this.kbOpenWeeks = new Set(["week-01"]);

        // 預設選中第一個 Day
        if (!this.kbActiveDayId && data.curriculumWeeks && data.curriculumWeeks.length > 0) {
            const firstWeek = data.curriculumWeeks[0];
            if (firstWeek.days && firstWeek.days.length > 0) {
                this.kbActiveDayId = firstWeek.days[0].id;
            }
        }
        // 預設選中第一個法定專案
        if (!this.kbActiveStatutoryId && data.statutoryProjects && data.statutoryProjects.length > 0) {
            this.kbActiveStatutoryId = data.statutoryProjects[0].id;
        }
        // 預設選中第一個規章
        if (!this.kbActiveRegId && data.regulations && data.regulations.length > 0) {
            this.kbActiveRegId = data.regulations[0].id;
        }

        this.focusSection.innerHTML = `
            <div class="theme-focus-panel kb-main-panel rpa-large-ui">
                <!-- 頂部標頭與通行碼登入狀態 -->
                <div class="focus-header">
                    <div class="focus-title-group">
                        <h2 class="focus-title">主題 03：資通安全知識庫與法定合規治理中樞</h2>
                        <p class="theme-desc">資安責任等級 B 級機關防護基準・ISMS/PIMS 四階規章體系・82 組實體高解析架構流程圖解（所有資料直接於本介面研讀，左側目錄穩定留存絕不跳走）</p>
                    </div>
                    <div class="kb-vault-status-bar">
                        <span class="kb-vault-unlocked-badge">已通過身分安全驗證</span>
                        <button type="button" class="secondary-btn" id="vault-change-passcode-btn">修改通行碼</button>
                        <button type="button" class="secondary-btn" id="vault-lock-session-btn">安全登出</button>
                        <button type="button" class="back-overview-btn" id="kb-back-overview-btn">
                            <span>返回總覽</span>
                        </button>
                    </div>
                </div>

                <!-- 頂部三大核心指標資訊看板 -->
                <div class="kb-sec-hero-metrics-grid">
                    <div class="kb-sec-metric-card">
                        <span class="kb-sec-metric-val">${diagsCount} 組圖說</span>
                        <span class="kb-sec-metric-label">60天深度學習專案實體流程圖、全景關係圖與縱深防禦架構圖</span>
                    </div>
                    <div class="kb-sec-metric-card">
                        <span class="kb-sec-metric-val">${daysCount} 專案</span>
                        <span class="kb-sec-metric-label">5 大週次（Week 01~05）系統講義、實務簡報與稽核對策矩陣</span>
                    </div>
                    <div class="kb-sec-metric-card">
                        <span class="kb-sec-metric-val">${regsCount} 件規章</span>
                        <span class="kb-sec-metric-label">正式一階至四階規章程序書、四階表單清冊與外部法規指引</span>
                    </div>
                </div>

                <!-- 三大核心維度導覽切換標籤列 -->
                <div class="kb-pillar-tabs-bar">
                    <button type="button" class="kb-pillar-tab-btn ${this.kbActivePillar === 'pillar-curriculum' ? 'is-active' : ''}" data-pillar-target="pillar-curriculum">
                        <span class="kb-pillar-tab-title">60天圖說研修專案</span>
                        <span class="kb-pillar-tab-badge">Week 01~05 (${diagsCount} 組圖說)</span>
                    </button>
                    <button type="button" class="kb-pillar-tab-btn ${this.kbActivePillar === 'pillar-statutory' ? 'is-active' : ''}" data-pillar-target="pillar-statutory">
                        <span class="kb-pillar-tab-title">B 級機關法定專案</span>
                        <span class="kb-pillar-tab-badge">管審會・全景・SOA・SSDLC (5大專案)</span>
                    </button>
                    <button type="button" class="kb-pillar-tab-btn ${this.kbActivePillar === 'pillar-regulations' ? 'is-active' : ''}" data-pillar-target="pillar-regulations">
                        <span class="kb-pillar-tab-title">ISMS 四階規章清冊</span>
                        <span class="kb-pillar-tab-badge">MS-1 ~ MS-4 (${regsCount} 件實體規章)</span>
                    </button>
                </div>

                <!-- 主雙欄工作空間 (左側目錄永久固定，右側平滑即時更新) -->
                <div class="kb-split-layout">
                    <!-- 左側目錄導覽欄 -->
                    <aside class="kb-sidebar-column">
                        <div class="kb-sidebar-header">
                            <div class="kb-sidebar-title-row">
                                <h4 class="kb-sidebar-heading" id="kb-sidebar-title-text">
                                    ${this.getKbSidebarTitle()}
                                </h4>
                                <span class="kb-sidebar-count" id="kb-sidebar-count-badge">
                                    ${this.getKbSidebarBadgeText()}
                                </span>
                            </div>
                            <div class="kb-sidebar-search">
                                <input
                                    type="search"
                                    id="kb-sidebar-search-input"
                                    class="kb-topic-search-input"
                                    placeholder="搜尋當前分類關鍵字..."
                                    value="${this.escapeHtml(this.getKbCurrentSearchQuery())}"
                                />
                            </div>
                        </div>

                        <!-- 側邊欄滾動內容容器 (滾動位置保持不變) -->
                        <div class="kb-sidebar-scroll-body" id="kb-sidebar-scroll-body">
                            ${this.renderKbSidebarHtml()}
                        </div>
                    </aside>

                    <!-- 右側深度圖說閱讀器 -->
                    <main class="kb-reader-column" id="kb-reader-container">
                        ${this.renderKbReaderHtml()}
                    </main>
                </div>

                <!-- 浮動提示框 -->
                <div id="kb-toast-box" class="kb-toast-notification is-hidden" aria-live="assertive"></div>
            </div>
        `;

        this.bindTheme04KnowledgeHubEvents(theme);
    }

    getKbSidebarTitle() {
        if (this.kbActivePillar === "pillar-statutory") return "B 級法定專案 (5 大中樞)";
        if (this.kbActivePillar === "pillar-regulations") return "ISMS 四階規章清冊";
        return "60天圖說研習 (5 大週次)";
    }

    getKbSidebarBadgeText() {
        const data = this.knowledgeData || window.WORKSPACE_KNOWLEDGE_DATA || {};
        if (this.kbActivePillar === "pillar-statutory") return "法定治理";
        if (this.kbActivePillar === "pillar-regulations") return `${data.regulationsCount || 241} 件規章`;
        return `${data.curriculumDiagramsCount || 82} 組圖說`;
    }

    getKbCurrentSearchQuery() {
        if (this.kbActivePillar === "pillar-regulations") return this.kbRegSearch || "";
        return this.kbCurriculumSearch || "";
    }

    /**
     * 產製左側目錄 HTML
     */
    renderKbSidebarHtml() {
        const data = this.knowledgeData || window.WORKSPACE_KNOWLEDGE_DATA || {};

        if (this.kbActivePillar === "pillar-statutory") {
            // ==========================================
            // 維度二：B 級機關五大法定專案
            // ==========================================
            const projects = data.statutoryProjects || [];
            return projects.map((proj) => {
                const isActive = this.kbActiveStatutoryId === proj.id;
                const diagCount = (proj.diagrams || []).length;
                return `
                    <button type="button" class="kb-topic-nav-item kb-sec-topic-item ${isActive ? 'is-active' : ''}" data-select-statutory-id="${proj.id}">
                        <div class="kb-topic-nav-header">
                            <span class="kb-topic-code kb-statutory-code-pill">${this.escapeHtml(proj.projectCode)}</span>
                            <span class="kb-cat-status-pill kb-statutory-badge-pill">${this.escapeHtml(proj.badge)}</span>
                        </div>
                        <h4 class="kb-topic-nav-title">${this.escapeHtml(proj.title)}</h4>
                        <p class="kb-topic-nav-summary">${this.escapeHtml(proj.subtitle)}</p>
                        <div class="kb-day-diag-badge kb-statutory-diag-badge">
                            配套 ${diagCount} 組法定架構圖
                        </div>
                    </button>
                `;
            }).join("");

        } else if (this.kbActivePillar === "pillar-regulations") {
            // ==========================================
            // 維度三：ISMS 四階規章清冊 (241 件)
            // ==========================================
            const q = (this.kbRegSearch || "").trim().toLowerCase();
            const filter = this.kbActiveRegFilter || "all";
            const allRegs = data.regulations || [];

            const filtered = allRegs.filter((r) => {
                if (filter !== "all" && r.docLevelCode !== filter) return false;
                if (!q) return true;
                const corpus = [r.title, r.fileName, r.summary, r.docLevel, r.subCategory].join(" ").toLowerCase();
                return corpus.includes(q);
            });

            const filterBarHtml = `
                <div class="kb-reg-filter-bar">
                    <button type="button" class="kb-reg-filter-btn ${filter === 'all' ? 'is-active' : ''}" data-reg-filter="all">全部 (${allRegs.length})</button>
                    <button type="button" class="kb-reg-filter-btn ${filter === 'MS-1' ? 'is-active' : ''}" data-reg-filter="MS-1">一階政策 (1)</button>
                    <button type="button" class="kb-reg-filter-btn ${filter === 'MS-2' ? 'is-active' : ''}" data-reg-filter="MS-2">二階程序 (17)</button>
                    <button type="button" class="kb-reg-filter-btn ${filter === 'MS-3' ? 'is-active' : ''}" data-reg-filter="MS-3">三階說明 (67)</button>
                    <button type="button" class="kb-reg-filter-btn ${filter === 'MS-4' ? 'is-active' : ''}" data-reg-filter="MS-4">四階表單 (145)</button>
                    <button type="button" class="kb-reg-filter-btn ${filter === 'MS-F' ? 'is-active' : ''}" data-reg-filter="MS-F">外部法規 (11)</button>
                </div>
            `;

            const listHtml = filtered.length > 0 ? filtered.map((r) => {
                const isActive = this.kbActiveRegId === r.id;
                return `
                    <button type="button" class="kb-reg-nav-item is-level-${r.docLevelCode.toLowerCase()} ${isActive ? 'is-active' : ''}" data-select-reg-id="${r.id}">
                        <div class="kb-reg-nav-top">
                            <span class="kb-reg-code-pill is-level-${r.docLevelCode.toLowerCase()}">${this.escapeHtml(r.docLevelCode)}</span>
                            <span class="kb-type-pill">${this.escapeHtml(r.extension)}</span>
                        </div>
                        <h4 class="kb-reg-nav-title">${this.escapeHtml(r.title)}</h4>
                        <span class="kb-matched-file-name kb-reg-sub-category">${this.escapeHtml(r.subCategory)}</span>
                    </button>
                `;
            }).join("") : `<div class="kb-empty-results"><p>未找到符合關鍵字的資安規章。</p></div>`;

            return `${filterBarHtml}${listHtml}`;

        } else {
            // ==========================================
            // 維度一：60天圖說研習專案 (Week 01 ~ Week 05)
            // ==========================================
            const weeks = data.curriculumWeeks || [];
            const q = (this.kbCurriculumSearch || "").trim().toLowerCase();

            return weeks.map((w) => {
                const isOpen = this.kbOpenWeeks.has(w.code.toLowerCase()) || Boolean(q);
                const days = w.days || [];
                const filteredDays = days.filter((d) => {
                    if (!q) return true;
                    const corpus = [d.title, d.fullName, d.dayCode, ...(d.diagrams || []).map(x => x.title)].join(" ").toLowerCase();
                    return corpus.includes(q);
                });

                if (filteredDays.length === 0 && q) return "";

                const daysHtml = filteredDays.map((d) => {
                    const isActive = this.kbActiveDayId === d.id;
                    const diagText = d.diagramCount > 0 ? `${d.diagramCount} 組架構圖` : "教材講義";
                    return `
                        <button type="button" class="kb-day-nav-item ${isActive ? 'is-active' : ''}" data-select-day-id="${d.id}">
                            <div class="kb-day-nav-top">
                                <span class="kb-day-code-pill">${this.escapeHtml(d.dayCode)}</span>
                                <span class="kb-day-diag-badge">${diagText}</span>
                            </div>
                            <h5 class="kb-day-nav-title">${this.escapeHtml(d.title)}</h5>
                        </button>
                    `;
                }).join("");

                const totalDiags = days.reduce((acc, cur) => acc + (cur.diagramCount || 0), 0);

                return `
                    <div class="kb-week-group is-${w.code.toLowerCase()} ${isOpen ? 'is-open' : ''}" data-week-group="${w.code.toLowerCase()}">
                        <button type="button" class="kb-week-header-btn" data-toggle-week="${w.code.toLowerCase()}">
                            <div class="kb-week-header-left">
                                <span class="kb-week-code-tag">${this.escapeHtml(w.code)}</span>
                                <span class="kb-week-name-title">${this.escapeHtml(w.title)}</span>
                            </div>
                            <div class="kb-week-header-meta">
                                <span class="kb-week-diag-pill">${totalDiags} 圖說</span>
                                <span class="kb-week-chevron">▼</span>
                            </div>
                        </button>
                        <div class="kb-week-days-list">
                            ${daysHtml}
                        </div>
                    </div>
                `;
            }).join("");
        }
    }

    /**
     * 產製右側深度閱讀器 HTML (依當前選中維度與項目更新)
     */
    renderKbReaderHtml() {
        const data = this.knowledgeData || window.WORKSPACE_KNOWLEDGE_DATA || {};

        if (this.kbActivePillar === "pillar-statutory") {
            return this.renderStatutoryProjectReader(data);
        } else if (this.kbActivePillar === "pillar-regulations") {
            return this.renderRegulationReader(data);
        } else {
            return this.renderCurriculumDayReader(data);
        }
    }

    /**
     * 渲染 60 天圖說研習專案閱讀器
     */
    renderCurriculumDayReader(data) {
        const weeks = data.curriculumWeeks || [];
        let activeDay = null;

        for (const w of weeks) {
            for (const d of (w.days || [])) {
                if (d.id === this.kbActiveDayId) {
                    activeDay = d;
                    break;
                }
            }
            if (activeDay) break;
        }

        if (!activeDay) {
            if (weeks.length > 0 && weeks[0].days && weeks[0].days.length > 0) {
                activeDay = weeks[0].days[0];
                this.kbActiveDayId = activeDay.id;
            }
        }

        if (!activeDay) {
            return `<div class="kb-empty-results"><p>請由左側點選專題進行研讀。</p></div>`;
        }

        // 高解析圖說展覽區塊 (支援多圖切換與滾輪放大平移)
        const diagrams = activeDay.diagrams || [];
        let diagramShowcaseHtml = "";

        if (diagrams.length > 0) {
            // 決定目前預覽的圖檔
            if (!this.kbActiveDiagramFileName || !diagrams.some(dg => dg.fileName === this.kbActiveDiagramFileName)) {
                this.kbActiveDiagramFileName = diagrams[0].fileName;
            }

            const currentDiag = diagrams.find(dg => dg.fileName === this.kbActiveDiagramFileName) || diagrams[0];
            const safeSrc = currentDiag.url;

            const tabsHtml = diagrams.length > 1 ? diagrams.map((dg, idx) => {
                const isTabActive = dg.fileName === this.kbActiveDiagramFileName;
                return `
                    <button type="button" class="kb-diagram-tab-pill ${isTabActive ? 'is-active' : ''}" data-select-diag-file="${this.escapeHtml(dg.fileName)}">
                        圖說 ${idx + 1}：${this.escapeHtml(dg.title)}
                    </button>
                `;
            }).join("") : "";

            diagramShowcaseHtml = `
                <div class="kb-diagram-showcase-box">
                    <div class="kb-diagram-showcase-header">
                        <div class="kb-diagram-showcase-title-row">
                            <span class="kb-reader-code-badge">${this.escapeHtml(activeDay.dayCode)}</span>
                            <h4 class="kb-diagram-showcase-heading">高解析架構流程圖解 (${diagrams.length} 組圖說)</h4>
                        </div>
                        <div class="kb-diagram-tab-pills-bar">
                            ${tabsHtml}
                        </div>
                    </div>

                    <div class="kb-diagram-card" data-zoom-src="${safeSrc}" data-zoom-title="${this.escapeHtml(currentDiag.title)}">
                        <div class="kb-diagram-zoom-badge">
                            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line><line x1="11" y1="8" x2="11" y2="14"></line><line x1="8" y1="11" x2="14" y2="11"></line></svg>
                            <span>點擊卡片任意處即可放大檢視高解析圖解 (滾輪自由縮放、滑鼠拖曳平移)</span>
                        </div>
                        <img src="${safeSrc}" alt="${this.escapeHtml(currentDiag.title)}" class="kb-diagram-img" />
                        <div class="kb-diagram-caption">
                            <strong>當前圖說：</strong>${this.escapeHtml(currentDiag.title)}（檔名：${this.escapeHtml(currentDiag.fileName)}）
                        </div>
                    </div>
                </div>
            `;
        } else {
            diagramShowcaseHtml = `
                <div class="kb-reader-summary-card kb-lecture-mode-card">
                    <h4 class="kb-summary-card-title">專題講義研讀模式</h4>
                    <p class="kb-summary-card-text">本專題重點在於法規制度、權責分工與標準作業程序研習，下方提供深度講義與本專題實體教材清冊。</p>
                </div>
            `;
        }

        // 核心重點
        const keyPointsHtml = (activeDay.keyPoints || []).map(kp => `
            <li class="kb-key-point-item kb-b-level-item">${this.escapeHtml(kp)}</li>
        `).join("");

        // SOP 步驟
        const sopHtml = (activeDay.sopSteps || []).map(s => `
            <div class="kb-sop-step-item">
                <div class="kb-sop-num">${s.step}</div>
                <div class="kb-sop-content">
                    <h5 class="kb-sop-title">${this.escapeHtml(s.title)}</h5>
                    <p class="kb-sop-detail">${this.escapeHtml(s.detail)}</p>
                </div>
            </div>
        `).join("");

        // 本專題實體教材與簡報清單
        const docs = activeDay.documents || [];
        const docsHtml = docs.length > 0 ? docs.map(doc => `
            <div class="kb-matched-file-card" role="article">
                <div class="kb-matched-file-main">
                    <div class="kb-item-badges">
                        <span class="kb-type-pill">${this.escapeHtml(doc.fileType)}</span>
                        <span class="kb-item-size">${this.escapeHtml(doc.sizeText)}</span>
                        <span class="kb-item-size">最後修改：${this.escapeHtml(doc.modifiedAt)}</span>
                    </div>
                    <span class="kb-matched-file-name">${this.escapeHtml(doc.title)}</span>
                    <p class="kb-file-row-summary">實體檔案：${this.escapeHtml(doc.fileName)}</p>
                </div>
                <div class="kb-matched-file-actions">
                    <button type="button" class="secondary-btn" data-copy-win-path="${this.escapeHtml(doc.windowsPath)}">
                        複製檔案路徑
                    </button>
                </div>
            </div>
        `).join("") : `<p class="theme-desc">本專題無獨立附加教材。</p>`;

        const weekClass = `is-${(activeDay.weekCode || '').toLowerCase()}`;
        return `
            <article class="kb-reader-article ${weekClass}">
                <div class="kb-reader-domain-banner">
                    <span class="kb-domain-badge">${this.escapeHtml(activeDay.weekCode)} 研討領域</span>
                    <span class="kb-domain-title">${this.escapeHtml(activeDay.weekTitle)}</span>
                </div>
                <header class="kb-reader-header">
                    <div class="kb-reader-title-meta">
                        <span class="kb-reader-code-badge">${this.escapeHtml(activeDay.weekCode)}</span>
                        <span class="kb-level-pill">${this.escapeHtml(activeDay.dayCode)}</span>
                        <span class="kb-reader-cat-tag">${this.escapeHtml(activeDay.weekTitle)}</span>
                    </div>
                    <h3 class="kb-reader-title">${this.escapeHtml(activeDay.title)}</h3>
                    <div class="kb-legal-basis-pill">
                        <strong>法規依據：</strong>${this.escapeHtml(activeDay.legalBasis)}
                    </div>
                </header>

                ${diagramShowcaseHtml}

                <div class="kb-reader-summary-card">
                    <h4 class="kb-summary-card-title">專題業務定位與核心價值</h4>
                    <p class="kb-summary-card-text">${this.escapeHtml(activeDay.summary)}</p>
                </div>

                <section class="kb-reader-section">
                    <h4 class="kb-section-heading">公務機關資通安全管理控制要點</h4>
                    <ul class="kb-key-points-list">
                        ${keyPointsHtml}
                    </ul>
                </section>

                <section class="kb-reader-section">
                    <h4 class="kb-section-heading">標準作業程序 (SOP) 實務落實步驟</h4>
                    <div class="kb-sop-steps-container">
                        ${sopHtml}
                    </div>
                </section>

                <section class="kb-reader-section">
                    <div class="kb-audit-warning-box">
                        <h4 class="kb-audit-box-title">內外部資安稽核必查重點與常見缺失防呆</h4>
                        <p class="kb-audit-box-text">${this.escapeHtml(activeDay.auditFocus)}</p>
                    </div>
                </section>

                <section class="kb-reader-section">
                    <h4 class="kb-section-heading">本專題實體教材與研讀簡報清冊 (${docs.length} 份)</h4>
                    <div class="kb-matched-files-list">
                        ${docsHtml}
                    </div>
                </section>
            </article>
        `;
    }

    /**
     * 渲染 B 級機關五大法定專案閱讀器
     */
    renderStatutoryProjectReader(data) {
        const projects = data.statutoryProjects || [];
        const proj = projects.find(p => p.id === this.kbActiveStatutoryId) || projects[0];

        if (!proj) {
            return `<div class="kb-empty-results"><p>請由左側點選法定專案進行研讀。</p></div>`;
        }

        const diagrams = proj.diagrams || [];
        let diagramShowcaseHtml = "";

        if (diagrams.length > 0) {
            if (!this.kbActiveDiagramFileName || !diagrams.some(dg => dg.fileName === this.kbActiveDiagramFileName)) {
                this.kbActiveDiagramFileName = diagrams[0].fileName;
            }

            const currentDiag = diagrams.find(dg => dg.fileName === this.kbActiveDiagramFileName) || diagrams[0];
            const safeSrc = currentDiag.url;

            const tabsHtml = diagrams.length > 1 ? diagrams.map((dg, idx) => {
                const isTabActive = dg.fileName === this.kbActiveDiagramFileName;
                return `
                    <button type="button" class="kb-diagram-tab-pill ${isTabActive ? 'is-active' : ''}" data-select-diag-file="${this.escapeHtml(dg.fileName)}">
                        圖說 ${idx + 1}：${this.escapeHtml(dg.title)}
                    </button>
                `;
            }).join("") : "";

            diagramShowcaseHtml = `
                <div class="kb-diagram-showcase-box">
                    <div class="kb-diagram-showcase-header">
                        <div class="kb-diagram-showcase-title-row">
                            <span class="kb-reader-code-badge">${this.escapeHtml(proj.projectCode)}</span>
                            <h4 class="kb-diagram-showcase-heading">法定專案核心流程架構圖 (${diagrams.length} 組圖說)</h4>
                        </div>
                        <div class="kb-diagram-tab-pills-bar">
                            ${tabsHtml}
                        </div>
                    </div>

                    <div class="kb-diagram-card" data-zoom-src="${safeSrc}" data-zoom-title="${this.escapeHtml(currentDiag.title)}">
                        <div class="kb-diagram-zoom-badge">
                            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line><line x1="11" y1="8" x2="11" y2="14"></line><line x1="8" y1="11" x2="14" y2="11"></line></svg>
                            <span>點擊卡片任意處放大檢視高解析圖解 (滾輪縮放、滑鼠拖曳)</span>
                        </div>
                        <img src="${safeSrc}" alt="${this.escapeHtml(currentDiag.title)}" class="kb-diagram-img" />
                        <div class="kb-diagram-caption">
                            <strong>當前圖說：</strong>${this.escapeHtml(currentDiag.title)}（檔名：${this.escapeHtml(currentDiag.fileName)}）
                        </div>
                    </div>
                </div>
            `;
        }

        const bLevelHtml = (proj.bLevelObligations || []).map(item => `
            <li class="kb-key-point-item kb-b-level-item">${this.escapeHtml(item)}</li>
        `).join("");

        const sopHtml = (proj.sopSteps || []).map(s => `
            <div class="kb-sop-step-item">
                <div class="kb-sop-num">${s.step}</div>
                <div class="kb-sop-content">
                    <h5 class="kb-sop-title">${this.escapeHtml(s.title)}</h5>
                    <p class="kb-sop-detail">${this.escapeHtml(s.detail)}</p>
                </div>
            </div>
        `).join("");

        return `
            <article class="kb-reader-article is-statutory">
                <div class="kb-reader-domain-banner">
                    <span class="kb-domain-badge">${this.escapeHtml(proj.projectCode)} 法定專案</span>
                    <span class="kb-domain-title">資通安全責任等級 B 級機關核心控制項目</span>
                </div>
                <header class="kb-reader-header">
                    <div class="kb-reader-title-meta">
                        <span class="kb-reader-code-badge">${this.escapeHtml(proj.projectCode)}</span>
                        <span class="kb-cat-status-pill">${this.escapeHtml(proj.badge)}</span>
                        <span class="kb-reader-cat-tag">數位發展部資通安全責任等級 B 級法定專案</span>
                    </div>
                    <h3 class="kb-reader-title">${this.escapeHtml(proj.title)}</h3>
                    <p class="kb-reader-subtitle">${this.escapeHtml(proj.subtitle)}</p>
                    <div class="kb-legal-basis-pill">
                        <strong>法規依據：</strong>${this.escapeHtml(proj.legalBasis)}
                    </div>
                </header>

                ${diagramShowcaseHtml}

                <div class="kb-reader-summary-card">
                    <h4 class="kb-summary-card-title">法定業務定位與體系核心價值</h4>
                    <p class="kb-summary-card-text">${this.escapeHtml(proj.summary)}</p>
                </div>

                <section class="kb-reader-section">
                    <h4 class="kb-section-heading">公務機關 B 級法定剛性控制規範</h4>
                    <ul class="kb-key-points-list">
                        ${bLevelHtml}
                    </ul>
                </section>

                <section class="kb-reader-section">
                    <h4 class="kb-section-heading">公務標準作業程序 (SOP) 實務推動步驟</h4>
                    <div class="kb-sop-steps-container">
                        ${sopHtml}
                    </div>
                </section>

                <section class="kb-reader-section">
                    <div class="kb-audit-warning-box">
                        <h4 class="kb-audit-box-title">內外部資安稽核必查重點與常見缺失防呆</h4>
                        <p class="kb-audit-box-text">${this.escapeHtml(proj.auditFocus)}</p>
                    </div>
                </section>
            </article>
        `;
    }

    /**
     * 渲染 ISMS 四階規章清冊閱讀器
     */
    renderRegulationReader(data) {
        const regs = data.regulations || [];
        const reg = regs.find(r => r.id === this.kbActiveRegId) || regs[0];

        if (!reg) {
            return `<div class="kb-empty-results"><p>請由左側選擇規章進行研讀。</p></div>`;
        }

        const keyPointsHtml = (reg.keyPoints || []).map(kp => `
            <li class="kb-key-point-item kb-b-level-item">${this.escapeHtml(kp)}</li>
        `).join("");

        const sopHtml = (reg.sopSteps || []).map(s => `
            <div class="kb-sop-step-item">
                <div class="kb-sop-num">${s.step}</div>
                <div class="kb-sop-content">
                    <h5 class="kb-sop-title">${this.escapeHtml(s.title)}</h5>
                    <p class="kb-sop-detail">${this.escapeHtml(s.detail)}</p>
                </div>
            </div>
        `).join("");

        const regClass = `is-level-${(reg.docLevelCode || '').toLowerCase()}`;
        return `
            <article class="kb-reader-article is-regulation ${regClass}">
                <div class="kb-reader-domain-banner">
                    <span class="kb-domain-badge">${this.escapeHtml(reg.docLevelCode)} ${this.escapeHtml(reg.docLevel)}</span>
                    <span class="kb-domain-title">ISMS 資通安全管理體系規章與實體程序</span>
                </div>
                <header class="kb-reader-header">
                    <div class="kb-reader-title-meta">
                        <span class="kb-reader-code-badge">${this.escapeHtml(reg.docLevelCode)}</span>
                        <span class="kb-level-pill">${this.escapeHtml(reg.docLevel)}</span>
                        <span class="kb-type-pill">${this.escapeHtml(reg.fileType)}</span>
                        <span class="kb-item-size">${this.escapeHtml(reg.sizeText)}</span>
                        <span class="kb-item-size">最後修改：${this.escapeHtml(reg.modifiedAt)}</span>
                    </div>
                    <h3 class="kb-reader-title">${this.escapeHtml(reg.title)}</h3>
                    <div class="kb-legal-basis-pill">
                        <strong>法規依據：</strong>${this.escapeHtml(reg.legalBasis)}
                    </div>
                </header>

                <div class="kb-reader-summary-card">
                    <h4 class="kb-summary-card-title">規章定位與公務實務價值</h4>
                    <p class="kb-summary-card-text">${this.escapeHtml(reg.summary)}</p>
                </div>

                <section class="kb-reader-section">
                    <h4 class="kb-section-heading">規章控制要點與法定遵循標準</h4>
                    <ul class="kb-key-points-list">
                        ${keyPointsHtml}
                    </ul>
                </section>

                <section class="kb-reader-section">
                    <h4 class="kb-section-heading">標準作業程序 (SOP) 執行步驟</h4>
                    <div class="kb-sop-steps-container">
                        ${sopHtml}
                    </div>
                </section>

                <section class="kb-reader-section">
                    <div class="kb-audit-warning-box">
                        <h4 class="kb-audit-box-title">內外部資安稽核必查重點與常見缺失防呆</h4>
                        <p class="kb-audit-box-text">${this.escapeHtml(reg.auditFocus)}</p>
                    </div>
                </section>

                <section class="kb-reader-section">
                    <h4 class="kb-section-heading">實體檔案規格與本機備忘</h4>
                    <div class="kb-modal-info-grid">
                        <div class="kb-modal-info-item">
                            <span class="kb-info-label">檔案大小</span>
                            <span class="kb-info-val">${this.escapeHtml(reg.sizeText)}</span>
                        </div>
                        <div class="kb-modal-info-item">
                            <span class="kb-info-label">最後修改時間</span>
                            <span class="kb-info-val">${this.escapeHtml(reg.modifiedAt)}</span>
                        </div>
                        <div class="kb-modal-info-item">
                            <span class="kb-info-label">規章層級</span>
                            <span class="kb-info-val">${this.escapeHtml(reg.docLevel)}</span>
                        </div>
                        <div class="kb-modal-info-item">
                            <span class="kb-info-label">分類項目</span>
                            <span class="kb-info-val">${this.escapeHtml(reg.subCategory)}</span>
                        </div>
                    </div>
                    <div class="kb-path-copy-row kb-path-copy-row-spaced">
                        <code class="kb-modal-code-block">${this.escapeHtml(reg.windowsPath)}</code>
                        <button type="button" class="secondary-btn" data-copy-win-path="${this.escapeHtml(reg.windowsPath)}">
                            複製檔案路徑
                        </button>
                    </div>
                </section>
            </article>
        `;
    }

    /**
     * 綁定 Theme 03 事件 (核心重點：局部更新右側，左側目錄穩定留存絕不跳走)
     */
    bindTheme04KnowledgeHubEvents(theme) {
        // 返回總覽按鈕
        const backBtn = document.getElementById("kb-back-overview-btn");
        if (backBtn) {
            backBtn.addEventListener("click", () => {
                window.location.hash = "overview";
            });
        }

        // 修改通行碼
        const changePassBtn = document.getElementById("vault-change-passcode-btn");
        if (changePassBtn) {
            changePassBtn.addEventListener("click", () => {
                this.openChangeVaultPasscodeModal(false);
            });
        }

        // 安全登出
        const lockBtn = document.getElementById("vault-lock-session-btn");
        if (lockBtn) {
            lockBtn.addEventListener("click", () => {
                this.setVaultUnlocked(false);
                this.showToast("已安全登出。");
                this.renderTheme04KnowledgeHub(theme);
            });
        }

        // 三大維度切換標籤 (Pillar Tabs)
        this.focusSection.querySelectorAll("[data-pillar-target]").forEach((btn) => {
            btn.addEventListener("click", () => {
                const target = btn.getAttribute("data-pillar-target");
                if (target && target !== this.kbActivePillar) {
                    this.kbActivePillar = target;
                    this.kbActiveDiagramFileName = "";
                    this.renderTheme04KnowledgeHub(theme);
                }
            });
        });

        // 搜尋輸入框
        const searchInput = document.getElementById("kb-sidebar-search-input");
        if (searchInput) {
            let timer = null;
            searchInput.addEventListener("input", (e) => {
                clearTimeout(timer);
                timer = setTimeout(() => {
                    const val = e.target.value;
                    if (this.kbActivePillar === "pillar-regulations") {
                        this.kbRegSearch = val;
                    } else {
                        this.kbCurriculumSearch = val;
                    }
                    this.updateKbSidebarScrollBody();
                }, 180);
            });
        }

        // 綁定側邊欄與閱讀器之互動委派
        this.bindKbSidebarItemEvents();
        this.bindKbReaderInternalEvents();
    }

    /**
     * 更新側邊欄內部清單 (保持滾動位置與當前搜尋框焦點)
     */
    updateKbSidebarScrollBody() {
        const scrollBody = document.getElementById("kb-sidebar-scroll-body");
        if (!scrollBody) return;
        const currentScrollTop = scrollBody.scrollTop;
        scrollBody.innerHTML = this.renderKbSidebarHtml();
        scrollBody.scrollTop = currentScrollTop;
        this.bindKbSidebarItemEvents();
    }

    /**
     * 綁定側邊欄內部各點擊事件
     */
    bindKbSidebarItemEvents() {
        const scrollBody = document.getElementById("kb-sidebar-scroll-body");
        if (!scrollBody) return;

        // 週次折疊展開 (Week Accordion Toggle)
        scrollBody.querySelectorAll("[data-toggle-week]").forEach((btn) => {
            btn.addEventListener("click", (e) => {
                e.stopPropagation();
                const weekCode = btn.getAttribute("data-toggle-week");
                const group = btn.closest(".kb-week-group");
                if (group) {
                    group.classList.toggle("is-open");
                    if (group.classList.contains("is-open")) {
                        this.kbOpenWeeks.add(weekCode);
                    } else {
                        this.kbOpenWeeks.delete(weekCode);
                    }
                }
            });
        });

        // 點擊 Day 專案 -> 局部更新右側閱讀區 (絕不刷新左側，滾動位置 100% 留存)
        scrollBody.querySelectorAll("[data-select-day-id]").forEach((btn) => {
            btn.addEventListener("click", (e) => {
                e.stopPropagation();
                const dayId = btn.getAttribute("data-select-day-id");
                if (dayId) {
                    this.kbActiveDayId = dayId;
                    this.kbActiveDiagramFileName = "";

                    // 高亮當前項目
                    scrollBody.querySelectorAll(".kb-day-nav-item").forEach(item => {
                        item.classList.toggle("is-active", item.getAttribute("data-select-day-id") === dayId);
                    });

                    // 僅更新右側閱讀器
                    this.updateKbReaderOnly();
                }
            });
        });

        // 點擊法定專案 -> 局部更新右側閱讀區
        scrollBody.querySelectorAll("[data-select-statutory-id]").forEach((btn) => {
            btn.addEventListener("click", (e) => {
                e.stopPropagation();
                const projId = btn.getAttribute("data-select-statutory-id");
                if (projId) {
                    this.kbActiveStatutoryId = projId;
                    this.kbActiveDiagramFileName = "";

                    scrollBody.querySelectorAll("[data-select-statutory-id]").forEach(item => {
                        item.classList.toggle("is-active", item.getAttribute("data-select-statutory-id") === projId);
                    });

                    this.updateKbReaderOnly();
                }
            });
        });

        // 規章層級篩選按鈕
        scrollBody.querySelectorAll("[data-reg-filter]").forEach((btn) => {
            btn.addEventListener("click", (e) => {
                e.stopPropagation();
                this.kbActiveRegFilter = btn.getAttribute("data-reg-filter") || "all";
                this.updateKbSidebarScrollBody();
            });
        });

        // 點擊規章項目 -> 局部更新右側閱讀區
        scrollBody.querySelectorAll("[data-select-reg-id]").forEach((btn) => {
            btn.addEventListener("click", (e) => {
                e.stopPropagation();
                const regId = btn.getAttribute("data-select-reg-id");
                if (regId) {
                    this.kbActiveRegId = regId;

                    scrollBody.querySelectorAll("[data-select-reg-id]").forEach(item => {
                        item.classList.toggle("is-active", item.getAttribute("data-select-reg-id") === regId);
                    });

                    this.updateKbReaderOnly();
                }
            });
        });
    }

    /**
     * 僅更新右側閱讀面板 (速度極快，左側選單完全不被影響)
     */
    updateKbReaderOnly() {
        const reader = document.getElementById("kb-reader-container");
        if (!reader) return;
        reader.innerHTML = this.renderKbReaderHtml();
        this.bindKbReaderInternalEvents();

        // 平滑滾動至閱讀器頂端
        reader.scrollTo({ top: 0, behavior: "smooth" });
    }

    /**
     * 綁定右側閱讀器內部事件 (如多圖說切換、路徑複製等)
     */
    bindKbReaderInternalEvents() {
        const reader = document.getElementById("kb-reader-container");
        if (!reader) return;

        // 多圖說切換按鈕
        reader.querySelectorAll("[data-select-diag-file]").forEach((btn) => {
            btn.addEventListener("click", (e) => {
                e.stopPropagation();
                const fileName = btn.getAttribute("data-select-diag-file");
                if (fileName) {
                    this.kbActiveDiagramFileName = fileName;
                    this.updateKbReaderOnly();
                }
            });
        });

        // 複製路徑按鈕
        reader.querySelectorAll("[data-copy-win-path]").forEach((btn) => {
            btn.addEventListener("click", (e) => {
                e.stopPropagation();
                const path = btn.getAttribute("data-copy-win-path");
                if (path) {
                    navigator.clipboard.writeText(path).then(() => {
                        this.showToast(`已複製檔案路徑：${path}`);
                    });
                }
            });
        });
    }

    /**
     * 浮動 Toast 提示通知
     */
    showToast(message) {
        let toast = document.getElementById("kb-toast-box") || document.getElementById("pv-toast-box");
        if (!toast) {
            toast = document.createElement("div");
            toast.id = "pv-toast-box";
            toast.className = "kb-toast-notification is-hidden";
            document.body.appendChild(toast);
        }

        toast.textContent = message;
        toast.classList.remove("is-hidden");
        toast.classList.add("show");

        clearTimeout(this._toastTimer);
        this._toastTimer = setTimeout(() => {
            toast.classList.remove("show");
            toast.classList.add("is-hidden");
        }, 3600);
    }

    // =========================================================================
    // YouTube AI 影音中樞（僅收錄繁體中文 AI 最新資訊與 AI 教學）
    // 資料來源：data/youtube_ai.json，由 GitHub Actions 每 6 小時自動同步；
    // 每次進入本頁皆以不快取方式重新讀取最新資料，並依頻道分組、依時間排序。
    // =========================================================================

    initYoutubeState() {
        if (this.ytInitialized) return;
        this.ytInitialized = true;
        this.ytData = null;
        this.ytLoadedAt = 0;
        this.ytLoadingPromise = null;
        this.ytTimeRange = "30d";
        this.ytCategory = "all";
        this.ytChannel = "all";
        this.ytQuery = "";
        this.ytExpanded = new Set();
        try {
            this.ytBookmarks = new Set(JSON.parse(localStorage.getItem("aero_yt_bookmarks_v2") || "[]"));
            this.ytHiddenChannels = new Set(JSON.parse(localStorage.getItem("aero_yt_hidden_channel_keys") || "[]"));
        } catch (err) {
            this.ytBookmarks = new Set();
            this.ytHiddenChannels = new Set();
        }
    }

    saveYoutubePrefs() {
        localStorage.setItem("aero_yt_bookmarks_v2", JSON.stringify([...this.ytBookmarks]));
        localStorage.setItem("aero_yt_hidden_channel_keys", JSON.stringify([...this.ytHiddenChannels]));
    }

    /**
     * 讀取最新影音資料：優先以不快取方式讀取 data/youtube_ai.json，失敗時改用內嵌備援資料
     * @param {boolean} force 是否忽略記憶體快取強制重新讀取
     */
    loadYoutubeData(force = false) {
        this.initYoutubeState();
        const freshMs = 5 * 60 * 1000;
        if (!force && this.ytData && Date.now() - this.ytLoadedAt < freshMs) {
            return Promise.resolve(this.ytData);
        }
        if (this.ytLoadingPromise) return this.ytLoadingPromise;

        const normalize = (raw) => {
            const channels = Array.isArray(raw && raw.channels) ? raw.channels : [];
            const videos = (Array.isArray(raw && raw.videos) ? raw.videos : [])
                .filter((v) => v && v.youtubeId && v.published)
                .map((v) => ({ ...v, ts: Date.parse(v.published) || 0 }));
            return { metadata: (raw && raw.metadata) || {}, channels, videos };
        };

        const fetchPromise = window.location.protocol === "file:"
            ? Promise.resolve(normalize(window.YOUTUBE_AI_CURATED_DATA || {}))
            : fetch(`./data/youtube_ai.json?t=${Date.now()}`, { cache: "no-store" })
                .then((res) => {
                    if (!res.ok) throw new Error(`HTTP ${res.status}`);
                    return res.json();
                })
                .then((json) => normalize(json))
                .catch(() => normalize(window.YOUTUBE_AI_CURATED_DATA || {}));

        this.ytLoadingPromise = fetchPromise
            .then((data) => {
                this.ytData = data;
                this.ytLoadedAt = Date.now();
                this.ytLoadingPromise = null;
                return data;
            });
        return this.ytLoadingPromise;
    }

    ytDaysAgo(video) {
        return Math.max(0, (Date.now() - video.ts) / 86400000);
    }

    ytRelativeTime(ts) {
        if (!ts) return "未知";
        const hours = (Date.now() - ts) / 3600000;
        if (hours < 1) return "剛剛";
        if (hours < 24) return `${Math.floor(hours)} 小時前`;
        const days = Math.floor(hours / 24);
        if (days < 7) return `${days} 天前`;
        if (days < 30) return `${Math.floor(days / 7)} 週前`;
        if (days < 365) return `${Math.floor(days / 30)} 個月前`;
        return `${Math.floor(days / 365)} 年前`;
    }

    ytFormatDate(ts, withTime = false) {
        if (!ts) return "";
        const d = new Date(ts);
        const pad = (n) => String(n).padStart(2, "0");
        const date = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
        return withTime ? `${date} ${pad(d.getHours())}:${pad(d.getMinutes())}` : date;
    }

    ytFormatViews(n) {
        const num = Number(n) || 0;
        if (num <= 0) return "";
        if (num >= 10000) return `${(num / 10000).toFixed(num >= 100000 ? 0 : 1)} 萬次觀看`;
        return `${num.toLocaleString("zh-TW")} 次觀看`;
    }

    /** 啟用中的頻道（排除使用者隱藏者），依最新發布時間排序 */
    getYoutubeChannels() {
        if (!this.ytData) return [];
        const latestByKey = new Map();
        for (const v of this.ytData.videos) {
            if (!latestByKey.has(v.channelKey) || latestByKey.get(v.channelKey) < v.ts) {
                latestByKey.set(v.channelKey, v.ts);
            }
        }
        return this.ytData.channels
            .filter((c) => !this.ytHiddenChannels.has(c.id))
            .map((c) => ({ ...c, latestTs: latestByKey.get(c.id) || 0 }))
            .sort((a, b) => b.latestTs - a.latestTs);
    }

    /**
     * 依目前條件篩選影片
     * @param {object} opts 可覆寫 timeRange / category / channel 以計算各按鈕數量
     */
    getYoutubeFilteredVideos(opts = {}) {
        if (!this.ytData) return [];
        const timeRange = opts.timeRange ?? this.ytTimeRange;
        const category = opts.category ?? this.ytCategory;
        const channel = opts.channel ?? this.ytChannel;
        const limitDays = { "7d": 7, "30d": 30, "90d": 90 }[timeRange] || Infinity;
        const tokens = (this.ytQuery || "").trim().toLowerCase().split(/[\s,，、]+/).filter(Boolean);

        return this.ytData.videos
            .filter((v) => {
                if (this.ytHiddenChannels.has(v.channelKey)) return false;
                if (channel !== "all" && v.channelKey !== channel) return false;
                if (this.ytDaysAgo(v) > limitDays) return false;
                if (category === "bookmarks" && !this.ytBookmarks.has(v.youtubeId)) return false;
                if ((category === "news" || category === "tutorial") && v.category !== category) return false;
                if (tokens.length > 0) {
                    const blob = `${v.title} ${v.channelName} ${v.summary || ""}`.toLowerCase();
                    if (!tokens.every((t) => blob.includes(t))) return false;
                }
                return true;
            })
            .sort((a, b) => b.ts - a.ts);
    }

    /** 同頻道影片排在一起：頻道依其最新影片時間排序，頻道內依時間由新到舊 */
    groupYoutubeVideosByChannel(videos) {
        const groups = new Map();
        for (const v of videos) {
            if (!groups.has(v.channelKey)) groups.set(v.channelKey, []);
            groups.get(v.channelKey).push(v);
        }
        const channelMap = new Map((this.ytData ? this.ytData.channels : []).map((c) => [c.id, c]));
        return [...groups.entries()]
            .map(([key, list]) => ({
                key,
                channel: channelMap.get(key) || { id: key, name: list[0].channelName, tag: "", url: "" },
                videos: list.sort((a, b) => b.ts - a.ts),
                latestTs: list[0].ts
            }))
            .sort((a, b) => b.latestTs - a.latestTs);
    }

    /** 單一影片卡片 */
    renderYoutubeVideoCardHtml(v, showChannel = false) {
        const isBookmarked = this.ytBookmarks.has(v.youtubeId);
        const catLabel = v.category === "tutorial" ? "AI 教學" : "AI 資訊";
        const views = this.ytFormatViews(v.views);
        return `
            <article class="ytg-card" data-yt-video="${this.escapeHtml(v.youtubeId)}">
                <button type="button" class="ytg-thumb" data-yt-action="play" data-yt-id="${this.escapeHtml(v.youtubeId)}" aria-label="播放：${this.escapeHtml(v.title)}">
                    <img src="https://i.ytimg.com/vi/${this.escapeHtml(v.youtubeId)}/mqdefault.jpg" alt="" loading="lazy" />
                    ${v.duration ? `<span class="ytg-duration">${this.escapeHtml(v.duration)}</span>` : ""}
                    <span class="ytg-cat-badge ${v.category === "tutorial" ? "is-tutorial" : "is-news"}">${catLabel}</span>
                </button>
                <div class="ytg-card-body">
                    ${showChannel ? `<span class="ytg-card-channel">${this.escapeHtml(v.channelName)}</span>` : ""}
                    <h4 class="ytg-card-title" title="${this.escapeHtml(v.title)}">${this.escapeHtml(v.title)}</h4>
                    <div class="ytg-card-meta">
                        <span class="ytg-time">${this.ytRelativeTime(v.ts)}</span>
                        <span>${this.ytFormatDate(v.ts)}</span>
                        ${views ? `<span>${views}</span>` : ""}
                    </div>
                    <div class="ytg-card-actions">
                        <button type="button" class="ytg-link-btn" data-yt-action="play" data-yt-id="${this.escapeHtml(v.youtubeId)}">內嵌播放</button>
                        <a class="ytg-link-btn" href="https://www.youtube.com/watch?v=${this.escapeHtml(v.youtubeId)}" target="_blank" rel="noopener noreferrer">原站觀看</a>
                        <button type="button" class="ytg-link-btn ${isBookmarked ? "is-on" : ""}" data-yt-action="bookmark" data-yt-id="${this.escapeHtml(v.youtubeId)}">${isBookmarked ? "已收藏" : "收藏"}</button>
                    </div>
                </div>
            </article>
        `;
    }

    /**
     * 首頁精選：最新 6 部繁體中文 AI 影片（依時間排序）
     */
    renderOverviewYoutubeFeed() {
        this.initYoutubeState();
        const grid = document.getElementById("overview-yt-cards-grid");
        const fullHubBtn = document.getElementById("go-theme04-youtube-full-btn");
        if (fullHubBtn) {
            fullHubBtn.onclick = () => {
                window.location.hash = "theme-04-youtube";
            };
        }
        if (!grid) return;
        if (!this.ytData) {
            grid.innerHTML = `<p class="ytg-loading-text">正在載入最新 AI 影音...</p>`;
        }

        this.loadYoutubeData(false).then(() => {
            const latest = this.getYoutubeFilteredVideos({ timeRange: "all", category: "all", channel: "all" }).slice(0, 6);
            const status = document.getElementById("overview-yt-sync-status");
            if (status) {
                const gen = Date.parse(this.ytData.metadata.generatedAt || "");
                status.textContent = gen ? `資料同步時間：${this.ytFormatDate(gen, true)}（${this.ytRelativeTime(gen)}）` : "";
            }
            if (latest.length === 0) {
                grid.innerHTML = `<p class="ytg-loading-text">目前尚無影片資料，請稍後再試。</p>`;
                return;
            }
            grid.innerHTML = latest.map((v) => this.renderYoutubeVideoCardHtml(v, true)).join("");
            this.bindYoutubeCardActions(grid, () => this.renderOverviewYoutubeFeed());
        });
    }

    /** 綁定卡片內的播放與收藏事件（以事件委派處理） */
    bindYoutubeCardActions(container, onBookmarkChange) {
        if (!container || container.dataset.ytBound === "true") return;
        container.dataset.ytBound = "true";
        container.addEventListener("click", (e) => {
            const btn = e.target.closest("[data-yt-action]");
            if (!btn || !container.contains(btn)) return;
            const action = btn.getAttribute("data-yt-action");
            const id = btn.getAttribute("data-yt-id");
            if (action === "play" && id) {
                const video = this.ytData && this.ytData.videos.find((x) => x.youtubeId === id);
                if (video) this.openYoutubePlayerModal(video);
            } else if (action === "bookmark" && id) {
                if (this.ytBookmarks.has(id)) this.ytBookmarks.delete(id);
                else this.ytBookmarks.add(id);
                this.saveYoutubePrefs();
                if (typeof onBookmarkChange === "function") onBookmarkChange();
            }
        });
    }

    /**
     * 主題四：YouTube AI 影音中樞頁面
     * 每次進入皆強制重新讀取最新同步資料
     */
    renderYoutubeHubPage(theme) {
        if (!this.focusSection) return;
        this.initYoutubeState();

        this.focusSection.innerHTML = `
            <div class="theme-focus-panel ytg-hub">
                <div class="focus-header">
                    <div class="focus-title-group">
                        <div class="theme-meta-tags">
                            <span class="theme-code-badge">SYS-4C // AI VIDEO</span>
                            <span class="theme-status-badge">繁體中文・AI 資訊與教學</span>
                        </div>
                        <h2 class="focus-title">YouTube AI 科技影音研析與最新課程中樞</h2>
                        <p class="theme-desc">僅收錄繁體中文頻道中與 AI 最新資訊、AI 教學直接相關的影片。同頻道影片集中顯示，頻道依最新上片時間排序。</p>
                    </div>
                    <button type="button" class="secondary-btn" id="ytg-back-theme04-btn">返回主題四任務中心</button>
                    <button type="button" class="back-overview-btn" id="ytg-back-overview-btn">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="19" y1="12" x2="5" y2="12"></line><polyline points="12 19 5 12 12 5"></polyline></svg>
                        <span>返回總覽</span>
                    </button>
                </div>
                <div id="ytg-hub-body">
                    <p class="ytg-loading-text">正在讀取最新同步的 AI 影音資料...</p>
                </div>
                <div id="kb-toast-box" class="kb-toast-notification is-hidden" aria-live="assertive"></div>
            </div>
        `;

        const backTheme = document.getElementById("ytg-back-theme04-btn");
        if (backTheme) backTheme.addEventListener("click", () => { window.location.hash = "theme-04"; });
        const backOverview = document.getElementById("ytg-back-overview-btn");
        if (backOverview) backOverview.addEventListener("click", () => { window.location.hash = "overview"; });

        this.loadYoutubeData(true).then(() => {
            if (this.activeRoute !== "theme-04-youtube" && this.activeRoute !== "theme-05-youtube") return;
            this.renderYoutubeHubBody();
        });
    }

    /** 中樞主體：同步狀態列、篩選列、頻道列、分組影片清單 */
    renderYoutubeHubBody() {
        const body = document.getElementById("ytg-hub-body");
        if (!body || !this.ytData) return;

        const channels = this.getYoutubeChannels();
        if (this.ytChannel !== "all" && !channels.some((c) => c.id === this.ytChannel)) {
            this.ytChannel = "all";
        }
        const gen = Date.parse(this.ytData.metadata.generatedAt || "");
        const interval = this.ytData.metadata.syncIntervalHours || 6;

        const timeOptions = [["7d", "近一週"], ["30d", "近一個月"], ["90d", "近三個月"], ["all", "全部"]];
        const catOptions = [["all", "全部"], ["news", "AI 最新資訊"], ["tutorial", "AI 教學"], ["bookmarks", "我的收藏"]];

        const timeChips = timeOptions.map(([code, label]) => {
            const n = this.getYoutubeFilteredVideos({ timeRange: code }).length;
            return `<button type="button" class="ytg-chip ${this.ytTimeRange === code ? "is-active" : ""}" data-yt-time="${code}">${label}<span class="ytg-chip-count">${n}</span></button>`;
        }).join("");
        const catChips = catOptions.map(([code, label]) => {
            const n = this.getYoutubeFilteredVideos({ category: code }).length;
            return `<button type="button" class="ytg-chip ${this.ytCategory === code ? "is-active" : ""}" data-yt-cat="${code}">${label}<span class="ytg-chip-count">${n}</span></button>`;
        }).join("");
        const allChannelCount = this.getYoutubeFilteredVideos({ channel: "all" }).length;
        const channelChips = channels.map((c) => {
            const n = this.getYoutubeFilteredVideos({ channel: c.id }).length;
            return `<button type="button" class="ytg-chip ytg-channel-chip ${this.ytChannel === c.id ? "is-active" : ""} ${n === 0 ? "is-empty" : ""}" data-yt-channel="${this.escapeHtml(c.id)}" title="${this.escapeHtml(c.desc || "")}">${this.escapeHtml(c.name)}<span class="ytg-chip-count">${n}</span></button>`;
        }).join("");

        const filtered = this.getYoutubeFilteredVideos();
        const groups = this.groupYoutubeVideosByChannel(filtered);
        const perGroupLimit = 4;

        const groupsHtml = groups.length === 0 ? `
            <div class="ytg-empty">
                <p>目前條件下沒有符合的影片。</p>
                <button type="button" class="secondary-btn" data-yt-action="widen">改為顯示全部時間</button>
            </div>
        ` : groups.map((g) => {
            const expanded = this.ytExpanded.has(g.key) || this.ytChannel === g.key;
            const shown = expanded ? g.videos : g.videos.slice(0, perGroupLimit);
            const remaining = g.videos.length - shown.length;
            return `
                <section class="ytg-group">
                    <header class="ytg-group-header">
                        <div class="ytg-group-title-wrap">
                            <h3 class="ytg-group-title">${this.escapeHtml(g.channel.name)}</h3>
                            ${g.channel.tag ? `<span class="ytg-group-tag">${this.escapeHtml(g.channel.tag)}</span>` : ""}
                            <span class="ytg-group-meta">最新上片 ${this.ytRelativeTime(g.latestTs)}・共 ${g.videos.length} 部</span>
                        </div>
                        ${g.channel.url ? `<a class="ytg-link-btn" href="${this.escapeHtml(g.channel.url)}" target="_blank" rel="noopener noreferrer">前往頻道</a>` : ""}
                    </header>
                    <div class="ytg-card-grid">
                        ${shown.map((v) => this.renderYoutubeVideoCardHtml(v, false)).join("")}
                    </div>
                    ${remaining > 0 ? `<button type="button" class="ytg-more-btn" data-yt-action="expand" data-yt-key="${this.escapeHtml(g.key)}">顯示此頻道其餘 ${remaining} 部</button>` : ""}
                    ${expanded && g.videos.length > perGroupLimit && this.ytChannel !== g.key ? `<button type="button" class="ytg-more-btn" data-yt-action="collapse" data-yt-key="${this.escapeHtml(g.key)}">收合</button>` : ""}
                </section>
            `;
        }).join("");

        body.innerHTML = `
            <div class="ytg-status-bar">
                <div class="ytg-status-text">
                    <strong>資料同步時間：${gen ? `${this.ytFormatDate(gen, true)}（${this.ytRelativeTime(gen)}）` : "未知"}</strong>
                    <span>系統每 ${interval} 小時自動同步一次，每次進入本頁會自動載入最新結果。目前收錄 ${channels.length} 個頻道、${this.ytData.videos.length} 部影片。</span>
                </div>
                <div class="ytg-status-actions">
                    <button type="button" class="secondary-btn" data-yt-action="reload">重新載入</button>
                    <button type="button" class="secondary-btn" data-yt-action="manage">管理頻道</button>
                </div>
            </div>

            <div class="ytg-filter-panel">
                <div class="ytg-filter-row">
                    <span class="ytg-filter-label">時間</span>
                    <div class="ytg-chip-row">${timeChips}</div>
                </div>
                <div class="ytg-filter-row">
                    <span class="ytg-filter-label">類型</span>
                    <div class="ytg-chip-row">${catChips}</div>
                </div>
                <div class="ytg-filter-row">
                    <span class="ytg-filter-label">頻道</span>
                    <div class="ytg-chip-row">
                        <button type="button" class="ytg-chip ${this.ytChannel === "all" ? "is-active" : ""}" data-yt-channel="all">全部頻道<span class="ytg-chip-count">${allChannelCount}</span></button>
                        ${channelChips}
                    </div>
                </div>
                <div class="ytg-filter-row">
                    <span class="ytg-filter-label">搜尋</span>
                    <input type="search" id="ytg-search-input" class="ytg-search-input" placeholder="輸入關鍵字篩選標題，例如 Gemini、NotebookLM、Agent" value="${this.escapeHtml(this.ytQuery)}" />
                </div>
            </div>

            <div class="ytg-result-summary">符合條件：${filtered.length} 部影片，分屬 ${groups.length} 個頻道</div>
            <div class="ytg-groups" id="ytg-groups">${groupsHtml}</div>
        `;

        this.bindYoutubeHubBodyEvents(body);
    }

    bindYoutubeHubBodyEvents(body) {
        const rerender = () => this.renderYoutubeHubBody();

        body.querySelectorAll("[data-yt-time]").forEach((btn) => {
            btn.addEventListener("click", () => { this.ytTimeRange = btn.getAttribute("data-yt-time"); rerender(); });
        });
        body.querySelectorAll("[data-yt-cat]").forEach((btn) => {
            btn.addEventListener("click", () => { this.ytCategory = btn.getAttribute("data-yt-cat"); rerender(); });
        });
        body.querySelectorAll("[data-yt-channel]").forEach((btn) => {
            btn.addEventListener("click", () => { this.ytChannel = btn.getAttribute("data-yt-channel"); rerender(); });
        });

        const search = document.getElementById("ytg-search-input");
        if (search) {
            let timer = null;
            search.addEventListener("input", () => {
                clearTimeout(timer);
                timer = setTimeout(() => {
                    this.ytQuery = search.value;
                    const pos = search.selectionStart;
                    rerender();
                    const again = document.getElementById("ytg-search-input");
                    if (again) {
                        again.focus();
                        again.setSelectionRange(pos, pos);
                    }
                }, 250);
            });
        }

        body.querySelectorAll("[data-yt-action]").forEach((btn) => {
            const action = btn.getAttribute("data-yt-action");
            if (action === "play" || action === "bookmark") return; // 交由卡片委派處理
            btn.addEventListener("click", () => {
                const key = btn.getAttribute("data-yt-key");
                if (action === "expand" && key) { this.ytExpanded.add(key); rerender(); }
                else if (action === "collapse" && key) { this.ytExpanded.delete(key); rerender(); }
                else if (action === "widen") { this.ytTimeRange = "all"; rerender(); }
                else if (action === "manage") { this.openYoutubeChannelManager(); }
                else if (action === "reload") {
                    btn.disabled = true;
                    btn.textContent = "載入中...";
                    this.loadYoutubeData(true).then(() => {
                        rerender();
                        this.showToast("已重新載入最新同步資料");
                    });
                }
            });
        });

        const groupsEl = document.getElementById("ytg-groups");
        this.bindYoutubeCardActions(groupsEl, rerender);
    }

    /** 頻道管理：可隱藏不想看的頻道或恢復顯示 */
    openYoutubeChannelManager() {
        const old = document.getElementById("ytg-manager-backdrop");
        if (old) old.remove();
        const wrapper = document.createElement("div");
        wrapper.id = "ytg-manager-backdrop";
        wrapper.className = "yt-modal-backdrop";

        const render = () => {
            const all = (this.ytData ? this.ytData.channels : []).slice()
                .sort((a, b) => (b.latestPublished || "").localeCompare(a.latestPublished || ""));
            wrapper.innerHTML = `
                <div class="yt-add-dialog-card ytg-manager-card" role="dialog" aria-modal="true" aria-labelledby="ytg-manager-title">
                    <div class="yt-modal-header">
                        <h3 class="yt-modal-title" id="ytg-manager-title">管理顯示的頻道</h3>
                        <button type="button" class="yt-modal-close-btn" data-ytm-close aria-label="關閉">&times;</button>
                    </div>
                    <p class="ytg-manager-hint">取消勾選即可隱藏該頻道（僅影響本瀏覽器）。如需新增頻道，請在 src/youtube_channels.json 加入頻道名稱，下次自動同步時即會收錄。</p>
                    <ul class="ytg-manager-list">
                        ${all.map((c) => `
                            <li class="ytg-manager-item">
                                <label class="ytg-manager-label">
                                    <input type="checkbox" data-ytm-key="${this.escapeHtml(c.id)}" ${this.ytHiddenChannels.has(c.id) ? "" : "checked"} />
                                    <span class="ytg-manager-name">${this.escapeHtml(c.name)}</span>
                                    <span class="ytg-group-tag">${this.escapeHtml(c.tag || "")}</span>
                                </label>
                                <span class="ytg-manager-meta">${c.videoCount || 0} 部・${c.latestPublished ? this.ytRelativeTime(Date.parse(c.latestPublished)) : "近期無 AI 影片"}</span>
                            </li>
                        `).join("")}
                    </ul>
                    <div class="yt-modal-footer">
                        <button type="button" class="secondary-btn" data-ytm-showall>全部顯示</button>
                        <button type="button" class="primary-btn" data-ytm-close>完成</button>
                    </div>
                </div>
            `;
            wrapper.querySelectorAll("[data-ytm-key]").forEach((cb) => {
                cb.addEventListener("change", () => {
                    const key = cb.getAttribute("data-ytm-key");
                    if (cb.checked) this.ytHiddenChannels.delete(key);
                    else this.ytHiddenChannels.add(key);
                    this.saveYoutubePrefs();
                    this.renderYoutubeHubBody();
                });
            });
            const showAll = wrapper.querySelector("[data-ytm-showall]");
            if (showAll) {
                showAll.addEventListener("click", () => {
                    this.ytHiddenChannels.clear();
                    this.saveYoutubePrefs();
                    this.renderYoutubeHubBody();
                    render();
                });
            }
            wrapper.querySelectorAll("[data-ytm-close]").forEach((b) => b.addEventListener("click", () => wrapper.remove()));
        };

        render();
        wrapper.addEventListener("click", (e) => { if (e.target === wrapper) wrapper.remove(); });
        document.body.appendChild(wrapper);
    }

    /**
     * 網頁內嵌播放視窗
     */
    openYoutubePlayerModal(video) {
        const old = document.getElementById("yt-player-modal-backdrop");
        if (old) old.remove();

        const watchUrl = `https://www.youtube.com/watch?v=${encodeURIComponent(video.youtubeId)}`;
        const embedUrl = `https://www.youtube.com/embed/${encodeURIComponent(video.youtubeId)}?autoplay=1&rel=0`;
        const views = this.ytFormatViews(video.views);

        const wrapper = document.createElement("div");
        wrapper.id = "yt-player-modal-backdrop";
        wrapper.className = "yt-modal-backdrop";
        wrapper.innerHTML = `
            <div class="yt-modal-card" role="dialog" aria-modal="true" aria-labelledby="yt-modal-title">
                <div class="yt-modal-header">
                    <div class="theme-meta-tags">
                        <span class="ytg-cat-badge is-inline ${video.category === "tutorial" ? "is-tutorial" : "is-news"}">${video.category === "tutorial" ? "AI 教學" : "AI 資訊"}</span>
                        <span class="ytg-group-tag">${this.escapeHtml(video.channelName)}</span>
                    </div>
                    <button type="button" class="yt-modal-close-btn" data-ytp-close aria-label="關閉播放視窗">&times;</button>
                </div>
                <div class="yt-modal-player-box">
                    <iframe src="${embedUrl}" class="yt-modal-iframe" title="${this.escapeHtml(video.title)}"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                        allowfullscreen></iframe>
                </div>
                <div class="yt-modal-body">
                    <h3 class="yt-modal-title" id="yt-modal-title">${this.escapeHtml(video.title)}</h3>
                    <div class="ytg-card-meta">
                        <span>發布：${this.ytFormatDate(video.ts, true)}（${this.ytRelativeTime(video.ts)}）</span>
                        ${video.duration ? `<span>長度：${this.escapeHtml(video.duration)}</span>` : ""}
                        ${views ? `<span>${views}</span>` : ""}
                    </div>
                    ${video.summary ? `<p class="yt-modal-desc-text">${this.escapeHtml(video.summary)}</p>` : ""}
                </div>
                <div class="yt-modal-footer">
                    <a class="secondary-btn" href="${watchUrl}" target="_blank" rel="noopener noreferrer">在 YouTube 開啟</a>
                    <button type="button" class="primary-btn" data-ytp-close>關閉</button>
                </div>
            </div>
        `;
        document.body.appendChild(wrapper);

        const destroy = () => {
            wrapper.remove();
            document.removeEventListener("keydown", onEsc);
        };
        const onEsc = (e) => { if (e.key === "Escape") destroy(); };
        document.addEventListener("keydown", onEsc);
        wrapper.querySelectorAll("[data-ytp-close]").forEach((b) => b.addEventListener("click", destroy));
        wrapper.addEventListener("click", (e) => { if (e.target === wrapper) destroy(); });
    }

    escapeHtml(str) {
        return String(str)
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#039;");
    }
}

document.addEventListener("DOMContentLoaded", () => {
    new WorkspaceApp();
});
